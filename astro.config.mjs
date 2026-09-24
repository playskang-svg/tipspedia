import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import { unified } from "@astrojs/markdown-remark";
import { site, desks } from "./site.config.mjs";
import { buildLastmodMap } from "./src/lib/sitemap-data.mjs";
import rehypeTableScope from "./src/lib/rehype-table-scope.mjs";

const rootDir = fileURLToPath(new URL(".", import.meta.url));
const lastmodMap = buildLastmodMap(rootDir, desks.map((d) => d.key));

export default defineConfig({
  site: site.url,
  trailingSlash: "never",
  build: { format: "file" },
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
      filter: (page) => !page.includes("/search") && !page.includes("/tags"),
      serialize(item) {
        const p = new URL(item.url).pathname.replace(/\/$/, "") || "/";
        const lastmod = lastmodMap.get(p);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
});
