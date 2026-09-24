import rss from "@astrojs/rss";
import { getSite, deskOf, urlOf } from "../lib/posts.mjs";
import { site } from "../../site.config.mjs";

export async function GET(context) {
  const { all } = await getSite();
  const items = all.slice(0, 30);
  return rss({
    title: site.name,
    description: site.description,
    site: context.site,
    trailingSlash: false,
    customData: "<language>ko</language>",
    items: items.map((p) => ({
      title: p.data.title,
      description: p.data.summary,
      link: urlOf(p),
      pubDate: new Date(`${p.data.date.toISOString().slice(0, 10)}T09:00:00+09:00`),
      categories: [deskOf(p.data.desk).label],
    })),
  });
}
