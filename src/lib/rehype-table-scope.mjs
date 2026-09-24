// 표의 <th>에 scope="col"을 붙인다 — 표는 모두 첫 행이 열 머리글인 단순 구조만 쓴다(CONTENT_GUIDE.md).
export default function rehypeTableScope() {
  const visit = (node) => {
    if (node.type === "element" && node.tagName === "th") {
      node.properties = { ...node.properties, scope: "col" };
    }
    if (node.children) node.children.forEach(visit);
  };
  return (tree) => visit(tree);
}
