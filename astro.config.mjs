import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { unified } from "@astrojs/markdown-remark";
import { site, desks } from "./site.config.mjs";
import { buildLastmodMap } from "./src/lib/sitemap-data.mjs";
import rehypeSources from "./src/lib/rehype-sources.mjs";
import rehypeTableScope from "./src/lib/rehype-table-scope.mjs";

const rootDir = fileURLToPath(new URL(".", import.meta.url));
const lastmodMap = buildLastmodMap(rootDir, desks.map((d) => d.key));

export default defineConfig({
  site: site.url,
  trailingSlash: "never",
  build: { format: "file" },
  image: { domains: ["images.unsplash.com"] },
  markdown: {
    processor: unified({ rehypePlugins: [rehypeSources, rehypeTableScope] }),
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes("/search"),
      serialize(item) {
        const p = new URL(item.url).pathname.replace(/\/$/, "") || "/";
        const lastmod = lastmodMap.get(p);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
});
