import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import { unified } from "@astrojs/markdown-remark";
import { site, desks } from "./site.config.mjs";
import { buildLastmodMap } from "./src/lib/sitemap-data.mjs";
import rehypeTableScope from "./src/lib/rehype-table-scope.mjs";
import rehypeInternalTrailingSlash from "./src/lib/rehype-internal-trailing-slash.mjs";

const rootDir = fileURLToPath(new URL(".", import.meta.url));
const lastmodMap = buildLastmodMap(rootDir, desks.map((d) => d.key));
// noindex 데스크(사이트모음)는 글·데스크 목록 모두 사이트맵에서 뺀다.
const noindexDesks = desks.filter((d) => d.noindex).map((d) => d.key);
const isNoindexDeskPage = (page) => {
  const p = new URL(page).pathname;
  return noindexDesks.some((k) => p.startsWith(`/${k}/`) || p.startsWith(`/desks/${k}/`));
};

export default defineConfig({
  site: site.url,
  image: { domains: ["images.unsplash.com"] },
  i18n: {
    locales: ["ko"],
    defaultLocale: "ko",
    routing: { prefixDefaultLocale: false },
  },
  markdown: {
    processor: unified({ rehypePlugins: [rehypeTableScope, rehypeInternalTrailingSlash] }),
  },
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    sitemap({
      filter: (page) =>
        !page.includes("/search") && !page.includes("/tags") && !isNoindexDeskPage(page),
      serialize(item) {
        const p = new URL(item.url).pathname.replace(/\/$/, "") || "/";
        const lastmod = lastmodMap.get(p);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
});
