#!/usr/bin/env node
/**
 * Firebase Hosting 커스텀 도메인 ↔ Cloudflare DNS 자동 연결 (autopub_f).
 *
 * 콘솔에서 "커스텀 도메인 추가 → 레코드 복사 → DNS 대시보드에 붙여넣기"를 하던 일을 한 번에 한다.
 * 몇 번을 돌려도 같은 결과가 나오게(멱등) 짰다 — 배포 워크플로가 매번 불러도 된다.
 *
 *   node firebase-domain.mjs --project <id> --site <id> --domain <host> [--redirect <host>] [--takeover] [--delete-worker] [--wait 600] [--dry-run]
 *   --redirect: 이 도메인을 다른 호스트로 넘긴다(예: www → 루트). 새로 추가할 때만 적용된다
 *
 * 자격증명 (값은 절대 출력하지 않는다)
 *   FIREBASE_SERVICE_ACCOUNT        서비스계정 JSON 문자열 (GitHub 시크릿 그대로)
 *   GOOGLE_APPLICATION_CREDENTIALS  또는 그 JSON 파일 경로 (로컬)
 *   CLOUDFLARE_DNS_TOKEN            Zone:Read + DNS:Edit (+ --takeover 시 Workers Scripts:Edit)
 *
 * 순서가 무중단의 핵심이다
 *   1) TXT(소유권·인증서 챌린지)부터 넣는다 — 기존 A/워커 레코드와 충돌하지 않는다
 *   2) 소유권이 확인되면 그때 기존 호스트(Cloudflare 워커 커스텀 도메인·옛 A 레코드)를 걷어내고 A/CNAME 을 넣는다
 *   걷어내기는 --takeover 가 있을 때만 한다. 없으면 무엇이 막고 있는지만 보고한다.
 *
 * 종료 코드: 0 연결 완료(HOST_ACTIVE·CERT_ACTIVE) · 2 레코드는 반영, 전파·발급 대기 중 · 1 오류
 */
import { readFileSync } from "node:fs";
import { createSign } from "node:crypto";
import { execFileSync } from "node:child_process";

const argv = process.argv.slice(2);
const arg = (n, d = null) => { const i = argv.indexOf(`--${n}`); return i === -1 ? d : (argv[i + 1] ?? true); };
const flag = (n) => argv.includes(`--${n}`);

const PROJECT = arg("project");
const SITE = arg("site", PROJECT);
const DOMAIN = String(arg("domain") || "").toLowerCase().replace(/\.$/, "");
const TAKEOVER = flag("takeover");
const DELETE_WORKER = flag("delete-worker");
const DRY = flag("dry-run");
const WAIT = Number(arg("wait", 600));
const REDIRECT = arg("redirect") ? String(arg("redirect")).toLowerCase() : null;

const die = (m) => { console.error(`✖ ${m}`); process.exit(1); };
if (!PROJECT || !DOMAIN) die("--project 와 --domain 이 필요하다");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const inCI = !!process.env.GITHUB_ACTIONS;
const notice = (m) => console.log(inCI ? `::notice::${m}` : `  · ${m}`);

/* ------------------------------------------------------------ Google 인증 */

function serviceAccount() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT
    || (process.env.GOOGLE_APPLICATION_CREDENTIALS && readFileSync(process.env.GOOGLE_APPLICATION_CREDENTIALS, "utf8"));
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { die("서비스계정 JSON 을 해석하지 못했다"); }
}

let viaCli = false;

/**
 * 서비스계정이 없는 로컬 실행 — 이미 `firebase login` 된 계정을 그대로 쓴다.
 * CLI 명령이 도는 방식과 같다: 저장된 계정을 옵션으로 넘겨 인증하고, 액세스 토큰만 받아 쓴다.
 * 사용자 OAuth 토큰은 할당량 프로젝트를 헤더로 알려야 해서 x-goog-user-project 를 붙인다.
 */
async function cliToken() {
  const { execFileSync } = await import("node:child_process");
  const { realpathSync } = await import("node:fs");
  const { createRequire } = await import("node:module");
  const { dirname } = await import("node:path");
  let lib;
  try { lib = dirname(dirname(realpathSync(execFileSync("which", ["firebase"], { encoding: "utf8" }).trim()))); }
  catch { die("서비스계정도 없고 firebase CLI 도 없다 — FIREBASE_SERVICE_ACCOUNT 를 주거나 firebase-tools 를 설치한다"); }
  const req = createRequire(lib + "/");
  const acct = req("./auth.js").getGlobalDefaultAccount();
  if (!acct) die("firebase CLI 에 로그인된 계정이 없다 — `firebase login`");
  await req("./requireAuth.js").requireAuth({ user: acct.user, tokens: acct.tokens });
  viaCli = true;
  console.log(`  인증: firebase CLI 로그인 계정 (${acct.user?.email || "?"})`);
  return req("./apiv2.js").getAccessToken();
}

async function googleToken() {
  const sa = serviceAccount();
  if (!sa) return inCI ? die("FIREBASE_SERVICE_ACCOUNT 가 없다 — `firebase init hosting:github` 로 등록한다") : cliToken();
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const unsigned = `${b64({ alg: "RS256", typ: "JWT" })}.${b64({
    iss: sa.client_email, scope: "https://www.googleapis.com/auth/cloud-platform",
    aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600,
  })}`;
  const sig = createSign("RSA-SHA256").update(unsigned).sign(sa.private_key).toString("base64url");
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${unsigned}.${sig}` }),
  });
  const j = await r.json();
  if (!r.ok) die(`Google 토큰 발급 실패 (${r.status} ${j.error || ""}) — 서비스계정 키가 폐기됐거나 잘못됐다`);
  return j.access_token;
}

/* -------------------------------------------------------- Firebase Hosting */

const FH = `https://firebasehosting.googleapis.com/v1beta1/projects/${PROJECT}/sites/${SITE}/customDomains`;
let gtoken;

async function fh(method, url, body) {
  const r = await fetch(url, {
    method, headers: { authorization: `Bearer ${gtoken}`, "content-type": "application/json",
                       ...(viaCli ? { "x-goog-user-project": PROJECT } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, j };
}

async function getDomain() {
  const r = await fh("GET", `${FH}/${DOMAIN}`);
  if (r.status === 404) return null;
  if (!r.ok) die(`Firebase 도메인 조회 실패 (${r.status}) ${r.j.error?.message || ""}`);
  return r.j;
}

async function ensureDomain() {
  let d = await getDomain();
  if (d) return d;
  if (DRY) { console.log(`  (dry-run) Firebase 에 ${DOMAIN} 을 추가할 차례`); return null; }
  const r = await fh("POST", `${FH}?customDomainId=${encodeURIComponent(DOMAIN)}`, REDIRECT ? { redirectTarget: REDIRECT } : {});
  if (!r.ok) die(`Firebase 도메인 추가 실패 (${r.status}) ${r.j.error?.message || ""}${r.status === 403 ? " — 서비스계정에 Firebase Hosting 관리자 권한이 필요하다" : ""}`);
  console.log(`  ✓ Firebase 에 ${DOMAIN} 추가${REDIRECT ? ` (→ ${REDIRECT} 로 넘김)` : ""}`);
  // 추가 직후엔 필요한 DNS 목록이 비어 있다. 채워질 때까지 잠깐 기다린다.
  for (let i = 0; i < 20; i++) {
    await sleep(3000);
    d = await getDomain();
    if (d?.requiredDnsUpdates?.desired?.length) return d;
  }
  return d;
}

/** Firebase 가 원하는 레코드 전부 — 호스팅(A 등)과 인증서 챌린지(TXT)를 합친다. */
function wanted(d) {
  const sets = [...(d?.requiredDnsUpdates?.desired || []), ...(d?.cert?.verification?.dns?.desired || [])];
  const seen = new Set(), out = [];
  for (const set of sets) for (const rec of set.records || []) {
    const r = { type: rec.type, name: String(rec.domainName || set.domainName).replace(/\.$/, "").toLowerCase(),
                content: String(rec.rdata || "").replace(/^"|"$/g, ""), action: rec.requiredAction || "NONE" };
    const k = `${r.action}|${r.type}|${r.name}|${r.content}`;
    if (!seen.has(k)) { seen.add(k); out.push(r); }
  }
  return out;
}

/* -------------------------------------------------------------- Cloudflare */

/**
 * CI 는 시크릿(env)으로, 맥 로컬은 키체인 항목 `cloudflare-dns-token` 으로 받는다.
 * 토큰을 .env 같은 평문 파일에 두지 않기 위해서다 (~/dev/CLAUDE.md 3절).
 *   등록: security add-generic-password -a "$USER" -s cloudflare-dns-token -w
 */
function cloudflareToken() {
  if (process.env.CLOUDFLARE_DNS_TOKEN) return process.env.CLOUDFLARE_DNS_TOKEN;
  if (inCI || process.platform !== "darwin") return null;
  try {
    return execFileSync("security", ["find-generic-password", "-s", "cloudflare-dns-token", "-w"],
                        { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim() || null;
  } catch { return null; }
}
const CFT = cloudflareToken();

async function cf(method, path, body) {
  if (!CFT) die("Cloudflare 토큰이 없다 — 맥: security add-generic-password -a \"$USER\" -s cloudflare-dns-token -w / CI: CLOUDFLARE_DNS_TOKEN 시크릿 (상태만 보려면 --status)");
  const r = await fetch(`https://api.cloudflare.com/client/v4${path}`, {
    method, headers: { authorization: `Bearer ${CFT}`, "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (!j.success) {
    const msg = (j.errors || []).map((e) => `${e.code} ${e.message}`).join("; ");
    return { ok: false, status: r.status, msg: msg || `HTTP ${r.status}`, j };
  }
  return { ok: true, j };
}

async function findZone() {
  const parts = DOMAIN.split(".");
  for (let i = 0; i < parts.length - 1; i++) {
    const name = parts.slice(i).join(".");
    const r = await cf("GET", `/zones?name=${name}`);
    if (!r.ok) die(`Cloudflare 존 조회 실패: ${r.msg} — 토큰에 Zone:Read 권한이 있는지 확인`);
    if (r.j.result?.length) return r.j.result[0];
  }
  die(`${DOMAIN} 을 담은 Cloudflare 존을 찾지 못했다`);
}

const sameContent = (a, b) => String(a).replace(/^"|"$/g, "") === String(b).replace(/^"|"$/g, "");

async function listRecords(zoneId, name) {
  const r = await cf("GET", `/zones/${zoneId}/dns_records?name=${encodeURIComponent(name)}&per_page=100`);
  if (!r.ok) die(`DNS 레코드 조회 실패: ${r.msg}`);
  return r.j.result || [];
}

async function addRecord(zoneId, rec) {
  const existing = await listRecords(zoneId, rec.name);
  if (existing.some((e) => e.type === rec.type && sameContent(e.content, rec.content))) {
    console.log(`  = ${rec.type.padEnd(4)} ${rec.name} → ${rec.content} (이미 있음)`);
    return true;
  }
  if (DRY) { console.log(`  + ${rec.type.padEnd(4)} ${rec.name} → ${rec.content} (dry-run)`); return true; }
  // Firebase 가 인증서를 발급하려면 트래픽이 Cloudflare 를 거치면 안 된다 — 항상 DNS only.
  const body = { type: rec.type, name: rec.name, content: rec.content, ttl: 300,
                 ...(["A", "AAAA", "CNAME"].includes(rec.type) ? { proxied: false } : {}),
                 comment: "autopub_f — Firebase Hosting" };
  const r = await cf("POST", `/zones/${zoneId}/dns_records`, body);
  if (!r.ok) { console.log(`  ✖ ${rec.type} ${rec.name} 추가 실패: ${r.msg}`); return false; }
  console.log(`  + ${rec.type.padEnd(4)} ${rec.name} → ${rec.content}`);
  return true;
}

/** 이 호스트명을 쥐고 있는 Cloudflare Workers 커스텀 도메인 */
async function workerDomains(accountId) {
  const r = await cf("GET", `/accounts/${accountId}/workers/domains?hostname=${encodeURIComponent(DOMAIN)}`);
  if (!r.ok) return { blocked: r.msg, list: [] };
  return { list: (r.j.result || []).filter((w) => w.hostname === DOMAIN) };
}

/**
 * 기존 호스트를 걷어낸다 — 워커 커스텀 도메인 분리, Firebase 가 REMOVE 로 표시한 레코드 삭제,
 * 그리고 같은 이름의 프록시 A/AAAA/CNAME(Firebase A 와 공존할 수 없는 것) 삭제.
 */
async function takeover(zone, removes) {
  const accountId = zone.account?.id;
  const wd = await workerDomains(accountId);
  if (wd.blocked) console.log(`  ⚠ 워커 도메인 조회 불가 (${wd.blocked}) — 토큰에 Workers Scripts:Edit 권한이 필요할 수 있다`);
  for (const w of wd.list) {
    if (DRY) { console.log(`  - 워커 커스텀 도메인 ${w.hostname} → ${w.service} 분리 (dry-run)`); continue; }
    const r = await cf("DELETE", `/accounts/${accountId}/workers/domains/${w.id}`);
    if (!r.ok) die(`워커 커스텀 도메인 분리 실패: ${r.msg} — 토큰에 Workers Scripts:Edit 권한이 필요하다`);
    console.log(`  - 워커 커스텀 도메인 분리: ${w.hostname} (워커 ${w.service})`);
    if (DELETE_WORKER) {
      const d = await cf("DELETE", `/accounts/${accountId}/workers/scripts/${w.service}`);
      console.log(d.ok ? `  - 워커 삭제: ${w.service}` : `  ⚠ 워커 ${w.service} 삭제 실패: ${d.msg}`);
    }
  }
  const existing = await listRecords(zone.id, DOMAIN);
  for (const e of existing) {
    const flagged = removes.some((x) => x.type === e.type && sameContent(x.content, e.content));
    const clashes = ["A", "AAAA", "CNAME"].includes(e.type) && !(e.comment || "").startsWith("autopub_f");
    if (!flagged && !clashes) continue;
    if (e.meta?.read_only) { console.log(`  ⚠ ${e.type} ${e.name} 는 읽기 전용(다른 서비스가 관리) — 건너뜀`); continue; }
    if (DRY) { console.log(`  - ${e.type.padEnd(4)} ${e.name} → ${e.content} 삭제 (dry-run)`); continue; }
    const r = await cf("DELETE", `/zones/${zone.id}/dns_records/${e.id}`);
    console.log(r.ok ? `  - ${e.type.padEnd(4)} ${e.name} → ${e.content}${e.proxied ? " (프록시)" : ""}` : `  ✖ ${e.type} ${e.name} 삭제 실패: ${r.msg}`);
  }
}

/* -------------------------------------------------------------------- main */

console.log(`\n▶ autopub_f 도메인 연결 — ${DOMAIN} → Firebase ${PROJECT}/${SITE}${DRY ? "  (dry-run)" : ""}\n`);
gtoken = await googleToken();

// --status: Cloudflare 없이 Firebase 쪽 상태와 넣어야 할 레코드만 본다. 사람이 DNS 를 손으로 넣을 때 쓴다.
if (flag("status")) {
  const d = await getDomain();
  if (!d) { console.log(`  Firebase 에 ${DOMAIN} 이 등록돼 있지 않다\n`); process.exit(2); }
  console.log(`  소유권 ${d.ownershipState} · 호스트 ${d.hostState} · 인증서 ${d.cert?.state}\n`);
  for (const r of wanted(d)) if (r.action !== "NONE") console.log(`  ${r.action.padEnd(6)} ${r.type.padEnd(5)} ${r.name} → ${r.content}`);
  console.log();
  process.exit(d.hostState === "HOST_ACTIVE" && d.cert?.state === "CERT_ACTIVE" ? 0 : 2);
}

const zone = await findZone();
console.log(`  Cloudflare 존 ${zone.name}`);

let d = await ensureDomain();
const status = (x) => `소유권 ${x?.ownershipState || "-"} · 호스트 ${x?.hostState || "-"} · 인증서 ${x?.cert?.state || "-"}`;
if (d) console.log(`  현재 ${status(d)}`);
if (d && d.hostState === "HOST_ACTIVE" && d.cert?.state === "CERT_ACTIVE" && !wanted(d).some((r) => r.action !== "NONE")) {
  console.log(`\n✓ 이미 연결돼 있다 — 할 일 없음\n`);
  process.exit(0);
}

// 1단계 — TXT: 기존 호스트를 건드리지 않고 소유권·인증서 챌린지를 먼저 통과시킨다.
const recs = wanted(d);
console.log(`\n  1단계 — 소유권·인증서 레코드`);
for (const r of recs.filter((r) => r.action === "ADD" && r.type === "TXT")) await addRecord(zone.id, r);

// 2단계 — 호스트 전환. 막는 것이 있으면 --takeover 일 때만 걷어낸다.
const hostAdds = recs.filter((r) => r.action === "ADD" && r.type !== "TXT");
const removes = recs.filter((r) => r.action === "REMOVE");
const wd = await workerDomains(zone.account?.id);
const blocked = removes.length > 0 || wd.list.length > 0;

if (hostAdds.length || removes.length || wd.list.length) {
  console.log(`\n  2단계 — 호스트 전환${blocked ? ` (기존 호스트: 워커 ${wd.list.length}건 · 제거 대상 레코드 ${removes.length}건)` : ""}`);
  if (blocked && !TAKEOVER) {
    notice(`${DOMAIN} 을 기존 호스트가 쥐고 있어 호스트 레코드(A/CNAME) 전환을 멈췄다. 확인 후 --takeover 로 다시 실행한다.`);
    process.exit(2);
  }
  if (blocked) {
    // 소유권이 먼저 확인돼야 전환 뒤 공백이 짧다. 기다려도 안 되면 그대로 전환한다 — 계속 기다리면 영영 안 넘어간다.
    for (let t = 0; t < Math.min(WAIT, 300) && !DRY; t += 15) {
      d = await getDomain();
      if (d?.ownershipState === "OWNERSHIP_ACTIVE") break;
      await sleep(15000);
    }
    console.log(`  전환 직전 ${status(d)}`);
    await takeover(zone, removes);
  }
  for (const r of hostAdds) await addRecord(zone.id, r);
}

if (DRY) { console.log(`\n(dry-run) 실제 변경 없음\n`); process.exit(0); }

// 3단계 — 전파·발급 대기
console.log(`\n  3단계 — 연결 확인 (최대 ${WAIT}초)`);
for (let t = 0; t <= WAIT; t += 20) {
  d = await getDomain();
  if (d?.hostState === "HOST_ACTIVE" && d?.cert?.state === "CERT_ACTIVE") {
    console.log(`\n✓ 연결 완료 — https://${DOMAIN} (${status(d)})\n`);
    process.exit(0);
  }
  if (t % 60 === 0) console.log(`  ${t}초 · ${status(d)}`);
  await sleep(20000);
}
notice(`레코드는 반영했다. 전파·인증서 발급 대기 중 (${status(d)}) — 다음 실행에서 이어서 확인한다.`);
process.exit(2);
