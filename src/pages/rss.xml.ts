import rss from "@astrojs/rss";
import { getSite } from "@/utils/getSite";
import { getPostUrl } from "@/utils/getPostPaths";
import config from "@/config";

export async function GET() {
  const { all } = await getSite();

  return rss({
    title: config.site.title,
    description: config.site.description,
    site: config.site.url,
    trailingSlash: false,
    items: all.slice(0, 30).map(post => ({
      link: getPostUrl(post),
      title: post.data.title,
      description: post.data.summary,
      pubDate: post.data.date,
    })),
  });
}
