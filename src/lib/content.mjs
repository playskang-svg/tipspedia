// 글 파일(frontmatter + 마크다운) 읽기와 마크다운 → HTML 변환.
// CONTENT_GUIDE.md에 적힌 문법만 지원한다. 의존성 없이 유지하려는 것 — 문법을 늘릴 때는 가이드도 같이 고친다.

import fs from "node:fs";
import path from "node:path";

export function readDoc(file) {
  const raw = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error(`frontmatter 없음: ${file}`);
  const data = {};
  for (const line of m[1].split("\n")) {
    const kv = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (kv) data[kv[1]] = kv[2].trim().replace(/^["']|["']$/g, "");
  }
  data.tags = data.tags ? data.tags.split(",").map((t) => t.trim()).filter(Boolean) : [];
  return { data, body: m[2].trim(), file: path.resolve(file) };
}

export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function inline(text) {
  let s = esc(text);
  s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, href) => {
    const ext = /^https?:\/\//.test(href) && !href.startsWith("https://tipspedia.kr");
    return `<a href="${href}"${ext ? ' rel="noopener" target="_blank"' : ""}>${t}</a>`;
  });
  return s;
}

const slugify = (s, i) => `s${i + 1}`;

// 반환: { html, toc: [{id, text}], text } — text는 글자 수 계산용 순수 텍스트
export function renderMarkdown(md) {
  const lines = md.split("\n");
  const out = [];
  const toc = [];
  const plain = [];
  let i = 0;
  let firstPara = true;
  let section = null;

  const closeSection = () => {
    if (section) out.push("</div>");
    section = null;
  };

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) { i++; continue; }

    const h = line.match(/^(#{2,3})\s+(.+)$/);
    if (h) {
      const text = h[2].trim();
      plain.push(text);
      if (h[1] === "##") {
        closeSection();
        const id = slugify(text, toc.length);
        toc.push({ id, text });
        if (text === "확인한 출처") { out.push('<div class="sources">'); section = "sources"; }
        out.push(`<h2 id="${id}">${inline(text)}</h2>`);
      } else {
        out.push(`<h3>${inline(text)}</h3>`);
      }
      i++;
      continue;
    }

    if (/^\|.*\|\s*$/.test(line) && /^\|?\s*:?-{2,}/.test(lines[i + 1] || "")) {
      const cells = (l) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const head = cells(line);
      i += 2;
      const rows = [];
      while (i < lines.length && /^\|.*\|\s*$/.test(lines[i])) rows.push(cells(lines[i++]));
      plain.push(...head, ...rows.flat());
      out.push(
        `<div class="tbl"><table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>` +
          rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("") +
          "</tbody></table></div>",
      );
      continue;
    }

    if (/^>\s?/.test(line)) {
      const buf = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ""));
      plain.push(buf.join(" "));
      const paras = buf.join("\n").split(/\n\s*\n/).map((p) => `<p>${inline(p.replace(/\n/g, " "))}</p>`);
      out.push(`<blockquote>${paras.join("")}</blockquote>`);
      continue;
    }

    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items = [];
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) {
        let item = lines[i++].replace(/^\s*([-*]|\d+\.)\s+/, "");
        while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*([-*]|\d+\.)\s+/.test(lines[i])) item += " " + lines[i++].trim();
        items.push(item);
      }
      plain.push(...items);
      const tag = ordered ? "ol" : "ul";
      out.push(`<${tag}>${items.map((t) => `<li>${inline(t)}</li>`).join("")}</${tag}>`);
      continue;
    }

    const buf = [line];
    i++;
    while (i < lines.length && lines[i].trim() && !/^(#{2,3}\s|>|\s*([-*]|\d+\.)\s|\|)/.test(lines[i])) buf.push(lines[i++]);
    const text = buf.join(" ");
    plain.push(text);
    out.push(`<p${firstPara && !toc.length ? ' class="lede"' : ""}>${inline(text)}</p>`);
    firstPara = false;
  }
  closeSection();

  return { html: out.join("\n"), toc, text: plain.join("\n").replace(/\*\*|`|\[([^\]]+)\]\([^)]+\)/g, "$1") };
}

export function sourceCount(md) {
  const m = md.split(/^##\s+확인한 출처\s*$/m)[1];
  return m ? (m.match(/^\s*-\s+/gm) || []).length : 0;
}
