// 본문 마크다운의 내부 링크(/privacy, /money/card-point-cash 등) 끝에 슬래시를 붙인다.
// 배포(Cloudflare 정적 에셋)가 슬래시 없는 주소를 301로 넘기므로, 크롤러가 리다이렉트를 거치지 않게 한다.
// 파일 확장자가 있는 주소(/rss.xml, /ads.txt)와 #앵커·?쿼리는 건드리지 않는다.
export default function rehypeInternalTrailingSlash() {
  const fix = (href) => {
    const m = href.match(/^(\/[^?#]*?)([?#].*)?$/);
    if (!m || href.startsWith("//")) return href;
    const [, path, rest = ""] = m;
    if (path.endsWith("/") || /\.[a-z0-9]+$/i.test(path)) return href;
    return `${path}/${rest}`;
  };
  const visit = (node) => {
    if (node.type === "element" && node.tagName === "a" && typeof node.properties?.href === "string") {
      node.properties = { ...node.properties, href: fix(node.properties.href) };
    }
    if (node.children) node.children.forEach(visit);
  };
  return (tree) => visit(tree);
}
