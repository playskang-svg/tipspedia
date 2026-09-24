// "## 확인한 출처" 절을 <div class="sources">로 감싼다 — 원본 content.mjs의 동작을 재현.
// 그 h2부터 다음 h2(또는 문서 끝) 전까지의 형제 노드를 모두 옮겨 담는다.

function headingText(node) {
  let text = "";
  const walk = (n) => {
    if (n.type === "text") text += n.value;
    else if (n.children) n.children.forEach(walk);
  };
  walk(node);
  return text.trim();
}

export default function rehypeSources() {
  return (tree) => {
    const children = tree.children;
    const start = children.findIndex(
      (n) => n.type === "element" && n.tagName === "h2" && headingText(n) === "확인한 출처",
    );
    if (start === -1) return;
    let end = children.length;
    for (let i = start + 1; i < children.length; i++) {
      if (children[i].type === "element" && children[i].tagName === "h2") {
        end = i;
        break;
      }
    }
    const section = children.slice(start, end);
    const wrapper = { type: "element", tagName: "div", properties: { className: ["sources"] }, children: section };
    children.splice(start, end - start, wrapper);
  };
}
