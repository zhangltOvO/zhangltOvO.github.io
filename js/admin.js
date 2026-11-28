/* 后台管理：通过 GitHub Contents API 上传 / 替换文件、维护 data.js。
   多仓库同步：一次操作会同步推送到三个站点仓库，三个域名内容保持一致。 */
(function () {
  "use strict";
  var OWNER = "zhangltOvO";
  var CFG = {
    repos: ["zhangltOvO.github.io", "site-hurong", "site-cogreen"],
    dir: "files",
    dataFile: "data.js"
  };
  var TOKEN_KEY = "zlt_gh_token";
  var BRANCH_KEY = "zlt_gh_branch";

  var $ = function (id) { return document.getElementById(id); };

  function token() { return localStorage.getItem(TOKEN_KEY) || ""; }
  function branch() { return localStorage.getItem(BRANCH_KEY) || "main"; }

  function api(repo, path, opts) {
    opts = opts || {};
    opts.headers = Object.assign({
      "Accept": "application/vnd.github+json",
      "Authorization": "Bearer " + token()
    }, opts.headers || {});
    return fetch("https://api.github.com/repos/" + OWNER + "/" + repo + path, opts);
  }

  function status(id, msg, cls) {
    var n = $(id);
    n.textContent = msg;
    n.className = "status" + (cls ? " " + cls : "");
  }

  function toBase64(file) {
    return new Promise(function (resolve, reject) {
      var r = new FileReader();
      r.onload = function () { resolve(r.result.split(",")[1]); };
      r.onerror = reject;
      r.readAsDataURL(file);
    });
  }

  function humanSize(n) {
    if (n > 1048576) return (n / 1048576).toFixed(1) + " MB";
    if (n > 1024) return (n / 1024).toFixed(0) + " KB";
    return n + " B";
  }

  /* 串行执行异步任务队列 */
  function series(tasks, done) {
    var i = 0;
    (function step() {
      if (i >= tasks.length) return done();
      tasks[i++]().then(step);
    })();
  }

  /* ---------- 连接 ---------- */
  function initConn() {
    $("gh-token").value = token();
    $("gh-branch").value = branch();

    $("btn-save-token").addEventListener("click", function () {
      var t = $("gh-token").value.trim();
      var b = $("gh-branch").value.trim() || "main";
      if (!t) { status("conn-status", "请先粘贴令牌。", "err"); return; }
      localStorage.setItem(TOKEN_KEY, t);
      localStorage.setItem(BRANCH_KEY, b);
      verify();
    });
    $("btn-clear-token").addEventListener("click", function () {
      localStorage.removeItem(TOKEN_KEY);
      $("gh-token").value = "";
      status("conn-status", "已清除本机令牌。", "ok");
    });
  }

  function verify() {
    status("conn-status", "正在验证令牌…");
    fetch("https://api.github.com/user", {
      headers: { "Accept": "application/vnd.github+json", "Authorization": "Bearer " + token() }
    }).then(function (r) {
      if (r.ok) {
        return r.json().then(function (u) {
          status("conn-status", "连接成功：" + u.login + "，将同步管理 " + CFG.repos.length + " 个站点仓库。", "ok");
          refreshList();
          loadDataJs();
        });
      }
      r.json().then(function (j) { status("conn-status", "验证失败：" + (j.message || r.status), "err"); });
    }).catch(function (e) { status("conn-status", "网络错误：" + e.message, "err"); });
  }

  /* ---------- 文件列表（读取主仓库） ---------- */
  function refreshList() {
    status("upload-status", "读取文件列表…");
    api(CFG.repos[0], "/contents/" + CFG.dir + "?ref=" + branch())
      .then(function (r) {
        if (!r.ok) { status("upload-status", "读取失败（HTTP " + r.status + "）。", "err"); return; }
        return r.json().then(function (list) {
          if (!Array.isArray(list) || !list.length) {
            status("upload-status", "files/ 目录为空。", "ok");
            $("filelist-box").innerHTML = "";
            return;
          }
          var html = "<table class='filelist'><tr><th>文件名</th><th>大小</th></tr>";
          list.forEach(function (f) {
            html += "<tr><td>" + f.name + "</td><td class='num'>" + humanSize(f.size) + "</td></tr>";
          });
          html += "</table>";
          $("filelist-box").innerHTML = html;
          status("upload-status", "当前共 " + list.length + " 个文件（列表来自主仓库，上传时会同步到全部三个站点）。", "ok");
        });
      }).catch(function (e) { status("upload-status", "网络错误：" + e.message, "err"); });
  }

  /* ---------- 上传 / 替换：单文件推送到单个仓库 ---------- */
  function putFile(repo, path, b64) {
    return api(repo, "/contents/" + encodeURIComponent(path) + "?ref=" + branch())
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (old) {
        return api(repo, "/contents/" + encodeURIComponent(path), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: "后台更新 " + path + "（" + new Date().toISOString().slice(0, 10) + "）",
            content: b64,
            branch: branch(),
            sha: old && old.sha
          })
        });
      });
  }

  function uploadFiles() {
    var input = $("upload-input");
    var files = Array.prototype.slice.call(input.files || []);
    if (!files.length) { status("upload-status", "请先选择文件。", "err"); return; }
    if (!token()) { status("upload-status", "请先在 ① 中连接仓库。", "err"); return; }

    var tasks = [];
    var errors = [];
    var total = files.length * CFG.repos.length;
    var count = 0;

    files.forEach(function (f) {
      var path = CFG.dir + "/" + f.name;
      CFG.repos.forEach(function (repo) {
        tasks.push(function () {
          return toBase64(f).then(function (b64) {
            status("upload-status", "（" + (++count) + "/" + total + "）" + repo + " ← " + f.name + " …");
            return putFile(repo, path, b64).then(function (r) {
              if (!r || (r.status !== 200 && r.status !== 201)) {
                errors.push(repo + " / " + f.name + "（HTTP " + (r ? r.status : "?") + "）");
              }
            });
          });
        });
      });
    });

    series(tasks, function () {
      if (errors.length) {
        status("upload-status", "部分失败：" + errors.join("；"), "err");
      } else {
        status("upload-status", "全部完成：" + files.length + " 个文件已同步到 " + CFG.repos.length + " 个站点。", "ok");
        input.value = "";
        refreshList();
      }
    });
  }

  /* ---------- data.js（多仓库同步） ---------- */
  function loadDataJs() {
    status("data-status", "读取 data.js …");
    api(CFG.repos[0], "/contents/" + CFG.dataFile + "?ref=" + branch())
      .then(function (r) { return r.json().then(function (j) { return { j: j, ok: r.ok }; }); })
      .then(function (p) {
        if (!p.ok) { status("data-status", "读取失败：" + (p.j.message || ""), "err"); return; }
        $("datajs").value = decodeURIComponent(escape(atob(p.j.content.replace(/\n/g, ""))));
        status("data-status", "已加载 data.js（" + humanSize(p.j.size) + "）。保存时会同步到全部三个站点。", "ok");
      }).catch(function (e) { status("data-status", "网络错误：" + e.message, "err"); });
  }

  function saveDataJs() {
    if (!token()) { status("data-status", "请先连接仓库。", "err"); return; }
    var content = $("datajs").value;
    var b64 = btoa(unescape(encodeURIComponent(content)));
    var errors = [];
    var count = 0;
    var tasks = CFG.repos.map(function (repo) {
      return function () {
        status("data-status", "（" + (++count) + "/" + CFG.repos.length + "）保存到 " + repo + " …");
        return api(repo, "/contents/" + CFG.dataFile + "?ref=" + branch())
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (old) {
            return api(repo, "/contents/" + CFG.dataFile, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                message: "后台更新 data.js（" + new Date().toISOString().slice(0, 10) + "）",
                content: b64,
                branch: branch(),
                sha: old && old.sha
              })
            });
          }).then(function (r) {
            if (!r || (r.status !== 200 && r.status !== 201)) errors.push(repo);
          });
      };
    });
    series(tasks, function () {
      if (errors.length) status("data-status", "保存失败：" + errors.join("、"), "err");
      else status("data-status", "已同步保存到三个站点。各站点将在 1–2 分钟内自动更新。", "ok");
    });
  }

  /* ---------- 绑定 ---------- */
  initConn();
  $("btn-refresh").addEventListener("click", function () { if (token()) refreshList(); else status("upload-status", "请先连接仓库。", "err"); });
  $("btn-upload").addEventListener("click", uploadFiles);
  $("btn-reload-data").addEventListener("click", function () { if (token()) loadDataJs(); });
  $("btn-save-data").addEventListener("click", saveDataJs);

  if (token()) verify();
  else status("conn-status", "尚未配置令牌：请按上方说明创建并粘贴。");
})();
