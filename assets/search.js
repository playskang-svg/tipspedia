// 통합 검색 — 빌드가 만든 /search-index.json을 받아 브라우저에서 거른다.
(function () {
  var input = document.getElementById("q");
  var note = document.getElementById("note");
  var out = document.getElementById("results");
  var q = new URLSearchParams(location.search).get("q") || "";
  input.value = q;

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  fetch("/search-index.json")
    .then(function (r) { return r.json(); })
    .then(function (idx) {
      var terms = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
      var hits = idx.items.filter(function (it) {
        if (!terms.length) return true;
        var hay = (it.title + " " + it.summary + " " + it.category + " " + it.tags.join(" ") + " " + it.desk).toLowerCase();
        return terms.every(function (t) { return hay.indexOf(t) !== -1; });
      });
      note.innerHTML = terms.length
        ? "<b>“" + esc(q) + "”</b>제목, 요약, 분류, 태그를 함께 살펴본 결과 " + hits.length + "건입니다."
        : "<b>전체 문서</b>검색어를 넣으면 다섯 데스크에서 함께 찾습니다.";
      if (!hits.length) {
        out.innerHTML = '<p class="sr-empty">찾는 글이 없습니다. 다른 낱말로 검색해 보세요.</p>';
        return;
      }
      out.innerHTML = idx.desks
        .map(function (d) {
          var items = hits.filter(function (h) { return h.deskKey === d.key; });
          if (!items.length) return "";
          return (
            '<section class="sr-desk"><header><span class="label">' + d.no + '</span><h2>' + esc(d.label) +
            '</h2><a class="more" href="/' + d.key + '">All ' + d.code + "</a></header><div class=\"sr-items\">" +
            items.map(function (it) {
              return '<a href="' + it.url + '"><span class="label">' + esc(it.category) + "</span><h3>" + esc(it.title) +
                "</h3><p>" + esc(it.summary) + '</p><span class="meta">' + esc(it.date) + "</span></a>";
            }).join("") +
            "</div></section>"
          );
        })
        .join("");
    })
    .catch(function () {
      note.textContent = "검색 색인을 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.";
    });
})();
