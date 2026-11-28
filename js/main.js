/* 站点渲染逻辑：主界面 + 查看页共用 */
(function () {
  "use strict";
  var D = window.SITE_DATA;
  if (!D) return;

  var TYPE_LABEL = { pdf: "PDF 文档", image: "图片" };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* ---------- 主界面 ---------- */
  function renderHome() {
    var s = D.site;
    document.title = s.title + " · 项目资料站";
    document.getElementById("hero-kicker").textContent = s.subtitle;
    document.getElementById("hero-title").textContent = s.title;

    var meta = document.getElementById("hero-meta");
    [ "团队：" + s.team, s.school, s.members ].forEach(function (t) {
      meta.appendChild(el("span", "chip", t));
    });

    var grid = document.getElementById("doc-grid");
    D.docs.forEach(function (doc) {
      var a = el("a", "doc-card");
      a.href = "viewer.html?id=" + encodeURIComponent(doc.id);
      a.appendChild(el("span", "doc-type", TYPE_LABEL[doc.type] || doc.type.toUpperCase()));
      a.appendChild(el("h3", null, doc.title));
      a.appendChild(el("div", "doc-desc", doc.desc));
      if (doc.summary) a.appendChild(el("div", "doc-summary", doc.summary));
      var foot = el("div", "doc-foot");
      foot.appendChild(el("span", null, "更新 " + (doc.date || "")));
      foot.appendChild(el("span", null, "查看 →"));
      a.appendChild(foot);
      grid.appendChild(a);
    });

    var ml = document.getElementById("module-list");
    (D.modules || []).forEach(function (m) {
      var card = el("div", "module-card");
      var info = el("div", "module-info");
      info.appendChild(el("h3", null, m.name));
      info.appendChild(el("p", null, m.note || ""));
      card.appendChild(info);

      if (m.status === "ready" && m.entry) {
        var badge = el("span", "badge ready", "已上线");
        card.appendChild(badge);
        var link = el("a", "module-open", "打开工具");
        link.href = m.entry;
        card.appendChild(link);
      } else {
        card.appendChild(el("span", "badge", "开发中 · 预留入口"));
      }
      ml.appendChild(card);
    });

    document.getElementById("foot-team").textContent = s.team + " 项目组";
    document.getElementById("foot-school").textContent = s.school;
  }

  /* ---------- 查看页 ---------- */
  function renderViewer() {
    var q = new URLSearchParams(location.search);
    var id = q.get("id");
    var doc = null;
    D.docs.forEach(function (d) { if (d.id === id) doc = d; });

    var head = document.getElementById("viewer-head");
    var stage = document.getElementById("viewer-stage");

    if (!doc) {
      document.title = "未找到文档";
      head.appendChild(el("h1", null, "未找到对应文档"));
      head.appendChild(el("p", "v-desc", "请从主界面选择要查看的文件。"));
      var back = el("a", "btn", "返回主界面");
      back.href = "index.html";
      head.appendChild(el("div", "viewer-actions")).appendChild(back);
      return;
    }

    document.title = doc.title + " · 项目资料站";
    head.appendChild(el("span", "doc-type", TYPE_LABEL[doc.type] || doc.type.toUpperCase()));
    head.appendChild(el("h1", null, doc.title));
    head.appendChild(el("p", "v-desc", doc.desc));
    head.appendChild(el("p", "v-meta", "更新日期 " + (doc.date || "—") + "　|　文件 " + doc.file.split("/").pop()));

    var actions = el("div", "viewer-actions");
    var back = el("a", "btn", "← 返回主界面");
    back.href = "index.html";
    actions.appendChild(back);
    if (doc.type === "pdf") {
      var open = el("a", "btn primary", "在新标签页打开 PDF");
      open.href = doc.file; open.target = "_blank"; open.rel = "noopener";
      actions.appendChild(open);
    }
    head.appendChild(actions);

    if (doc.type === "image") {
      var img = el("img");
      img.src = doc.file; img.alt = doc.title; img.loading = "lazy";
      stage.appendChild(img);
    } else {
      var f = el("iframe");
      f.src = doc.file;
      f.title = doc.title;
      f.setAttribute("allow", "fullscreen");
      stage.appendChild(f);
    }
  }

  if (document.getElementById("doc-grid")) renderHome();
  if (document.getElementById("viewer-stage")) renderViewer();
})();
