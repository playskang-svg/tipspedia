import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import { unified } from "@astrojs/markdown-remark";
import { site, desks } from "./site.config.mjs";
import { buildLastmodMap, buildNoindexPaths } from "./src/lib/sitemap-data.mjs";
import rehypeTableScope from "./src/lib/rehype-table-scope.mjs";

const rootDir = fileURLToPath(new URL(".", import.meta.url));
const lastmodMap = buildLastmodMap(rootDir, desks.map((d) => d.key));
const noindexPaths = buildNoindexPaths(rootDir, desks.map((d) => d.key));
// 목록 2페이지 이후(/posts/2, /desks/money/2 …)와 noindex 글·허브는 sitemap에서 뺀다.
const noindexDesks = new Set(
  [...noindexPaths].map((p) => p.split("/")[1]).filter((k) => desks.find((d) => d.key === k)),
);
const deskAllNoindex = (key) => {
  // 데스크의 글이 전부 noindex면 그 데스크 허브도 뺀다.
  const dir = path.join(rootDir, "content", key);
  if (!fs.existsSync(dir)) return false;
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".md"));
  return files.length > 0 && files.every((f) => /^noindex:\s*true\s*$/m.test(fs.readFileSync(path.join(dir, f), "utf8")));
};
const hiddenDeskHubs = new Set([...noindexDesks].filter(deskAllNoindex));

export default defineConfig({
  site: site.url,
  image: { domains: ["images.unsplash.com"] },
  i18n: {
    locales: ["ko"],
    defaultLocale: "ko",
    routing: { prefixDefaultLocale: false },
  },
  markdown: {
    processor: unified({ rehypePlugins: [rehypeTableScope] }),
  },
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    sitemap({
      filter: (page) => {
        const p = new URL(page).pathname.replace(/\/$/, "") || "/";
        if (p.includes("/search") || p.includes("/tags")) return false;
        if (/^\/posts\/\d+$/.test(p) || /^\/desks\/[^/]+\/\d+$/.test(p)) return false;
        if (noindexPaths.has(p)) return false;
        const hub = p.match(/^\/desks\/([^/]+)$/);
        if (hub && hiddenDeskHubs.has(hub[1])) return false;
        return true;
      },
      serialize(item) {
        const p = new URL(item.url).pathname.replace(/\/$/, "") || "/";
        const lastmod = lastmodMap.get(p);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
});
