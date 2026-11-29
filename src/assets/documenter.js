(function () {
  "use strict";

  var syncingTheme = false;
  var lastMermaidTheme = null;
  var DARK_THEMES = {
    "documenter-dark": true,
    "catppuccin-frappe": true,
    "catppuccin-macchiato": true,
    "catppuccin-mocha": true,
  };

  function isDarkClassName(cls) {
    if (!cls) return false;
    var m = cls.match(/theme--([a-z0-9-]+)/i);
    return m ? !!DARK_THEMES[m[1]] : false;
  }

  function applyStylesheetTheme(activeTheme) {
    var links = document.querySelectorAll("link.docs-theme-link[data-theme-name]");
    for (var i = 0; i < links.length; i++) {
      var name = links[i].getAttribute("data-theme-name");
      links[i].disabled = name !== activeTheme;
    }
  }

  function setDocumenterTheme(modeOrTheme) {
    if (syncingTheme) return;
    syncingTheme = true;
    try {
      var html = document.documentElement;
      var targetTheme = modeOrTheme;
      if (modeOrTheme === "dark") {
        targetTheme = "documenter-dark";
      } else if (modeOrTheme === "light") {
        targetTheme = "documenter-light";
      }
      var isDark = !!DARK_THEMES[targetTheme];
      if (targetTheme === "documenter-light") {
        html.className = "";
      } else {
        html.className = "theme--" + targetTheme;
      }
      html.setAttribute("data-theme", isDark ? "dark" : "light");
      applyStylesheetTheme(targetTheme);

      var picker = document.getElementById("documenter-themepicker");
      if (picker) {
        picker.value = targetTheme;
      }
      try {
        if (window.localStorage) {
          window.localStorage.setItem("documenter-theme", targetTheme);
        }
      } catch (_) {}
      renderMermaidDiagrams(false);
    } finally {
      syncingTheme = false;
    }
  }

  function syncInitialTheme() {
    var html = document.documentElement;
    var explicitDataTheme = html.getAttribute("data-theme");
    if (explicitDataTheme === "dark" || explicitDataTheme === "light") {
      setDocumenterTheme(explicitDataTheme);
      return;
    }
    var darkActive = isDarkClassName(html.className);
    syncingTheme = true;
    html.setAttribute("data-theme", darkActive ? "dark" : "light");
    syncingTheme = false;
  }

  function observeThemeMutations() {
    var html = document.documentElement;
    var observer = new MutationObserver(function (mutations) {
      if (syncingTheme) return;
      for (var i = 0; i < mutations.length; i++) {
        var m = mutations[i];
        if (m.attributeName === "data-theme") {
          var dt = html.getAttribute("data-theme");
          var currentlyDark = isDarkClassName(html.className);
          if (dt === "dark" && !currentlyDark) {
            setDocumenterTheme("documenter-dark");
            return;
          } else if (dt === "light" && currentlyDark) {
            setDocumenterTheme("documenter-light");
            return;
          }
        } else if (m.attributeName === "class") {
          var darkFromClass = isDarkClassName(html.className);
          var expected = darkFromClass ? "dark" : "light";
          if (html.getAttribute("data-theme") !== expected) {
            syncingTheme = true;
            html.setAttribute("data-theme", expected);
            syncingTheme = false;
          }
          renderMermaidDiagrams(false);
          return;
        }
      }
    });
    observer.observe(html, { attributes: true, attributeFilter: ["data-theme", "class"] });
  }

  function renderMath() {
    if (typeof window.renderMathInElement !== "function") return;
    window.renderMathInElement(document.body, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "\\[", right: "\\]", display: true },
        { left: "$", right: "$", display: false },
        { left: "\\(", right: "\\)", display: false },
      ],
      throwOnError: false,
    });
  }

  function prepareMermaidContainers() {
    var codeBlocks = document.querySelectorAll("pre > code.language-mermaid");
    for (var i = 0; i < codeBlocks.length; i++) {
      var codeEl = codeBlocks[i];
      var preEl = codeEl.parentElement;
      if (!preEl) continue;
      var src = (codeEl.textContent || "").trim();
      var div = document.createElement("div");
      div.className = "mermaid";
      div.setAttribute("data-mermaid-src", src);
      div.textContent = src;
      preEl.replaceWith(div);
    }
  }

  function renderMermaidDiagrams(force) {
    if (typeof window.mermaid === "undefined") return;
    prepareMermaidContainers();
    var nodes = document.querySelectorAll("div.mermaid[data-mermaid-src]");
    if (!nodes.length) return;

    var isDark = document.documentElement.getAttribute("data-theme") === "dark" ||
      isDarkClassName(document.documentElement.className);
    var themeName = isDark ? "dark" : "default";
    if (!force && lastMermaidTheme === themeName && nodes[0].querySelector("svg")) {
      return;
    }
    lastMermaidTheme = themeName;

    for (var i = 0; i < nodes.length; i++) {
      var src = nodes[i].getAttribute("data-mermaid-src") || "";
      nodes[i].removeAttribute("data-processed");
      nodes[i].textContent = src;
    }

    window.mermaid.initialize({
      startOnLoad: false,
      theme: themeName,
      securityLevel: "loose",
    });
    window.mermaid.run({ nodes: Array.from(nodes) });
  }

  function setupCopyButtons() {
    var pres = document.querySelectorAll("article pre");
    for (var i = 0; i < pres.length; i++) {
      (function (pre) {
        if (pre.querySelector(".copy-button")) return;
        var btn = document.createElement("button");
        btn.className = "copy-button fa-solid fa-copy";
        btn.setAttribute("type", "button");
        btn.setAttribute("aria-label", "Copy this code block");
        btn.setAttribute("title", "Copy");
        pre.appendChild(btn);
        btn.addEventListener("click", function () {
          var code = pre.querySelector("code");
          var text = code ? code.innerText : pre.innerText;
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(function () {
              btn.classList.remove("fa-copy");
              btn.classList.add("success", "fa-check");
              setTimeout(function () {
                btn.classList.remove("success", "fa-check");
                btn.classList.add("fa-copy");
              }, 2000);
            });
          }
        });
      })(pres[i]);
    }
  }

  function setupSidebarAndSettings() {
    var sidebar = document.querySelector("#documenter > .docs-sidebar");
    var sidebarBtn = document.getElementById("documenter-sidebar-button");
    if (sidebar && sidebarBtn) {
      sidebarBtn.addEventListener("click", function (ev) {
        ev.preventDefault();
        sidebar.classList.toggle("visible");
      });
    }

    var settings = document.getElementById("documenter-settings");
    var settingsBtn = document.getElementById("documenter-settings-button");
    if (settings && settingsBtn) {
      settingsBtn.addEventListener("click", function (ev) {
        ev.preventDefault();
        settings.classList.toggle("is-active");
      });
      var closeBtn = settings.querySelector("button.delete");
      if (closeBtn) {
        closeBtn.addEventListener("click", function () {
          settings.classList.remove("is-active");
        });
      }
      var bg = settings.querySelector(".modal-background");
      if (bg) {
        bg.addEventListener("click", function () {
          settings.classList.remove("is-active");
        });
      }
    }

    var picker = document.getElementById("documenter-themepicker");
    if (picker) {
      try {
        var saved = window.localStorage && window.localStorage.getItem("documenter-theme");
        if (saved) picker.value = saved;
      } catch (_) {}
      picker.addEventListener("change", function () {
        var val = picker.value;
        if (val === "auto") {
          try {
            window.localStorage && window.localStorage.removeItem("documenter-theme");
          } catch (_) {}
          if (typeof window.set_theme_from_local_storage === "function") {
            window.set_theme_from_local_storage();
          }
        } else {
          setDocumenterTheme(val);
        }
      });
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function resolveDocHref(locationStr) {
    var base = typeof window.documenterBaseURL === "string" ? window.documenterBaseURL : ".";
    base = base.replace(/\/+$/, "");
    var cleanLoc = String(locationStr || "").replace(/^\/+/, "");
    return (base ? base + "/" : "./") + cleanLoc;
  }

  function setupOfflineSearch() {
    var trigger = document.querySelector(".docs-search-query");
    if (!trigger) return;

    var modal = document.createElement("div");
    modal.className = "modal";
    modal.id = "search-modal";
    modal.innerHTML =
      '<div class="modal-background"></div>' +
      '<div class="modal-card" style="max-width: 720px; width: 94%;">' +
      '  <header class="modal-card-head" style="gap: 0.75rem;">' +
      '    <input class="input documenter-search-input" type="search" placeholder="搜索文档关键字（支持中文与英文，Ctrl + /）" aria-label="Search docs" />' +
      '    <button class="delete close-search-modal" type="button" aria-label="close"></button>' +
      "  </header>" +
      '  <section class="modal-card-body search-modal-card-body">' +
      '    <div class="has-text-centered my-4">输入关键字即时检索本地 <code>search_index.js</code> 索引（零外部 CDN）</div>' +
      "  </section>" +
      "</div>";
    document.body.appendChild(modal);

    var input = modal.querySelector(".documenter-search-input");
    var body = modal.querySelector(".search-modal-card-body");

    function openModal() {
      modal.classList.add("is-active");
      setTimeout(function () {
        input.focus();
      }, 20);
    }

    function closeModal() {
      modal.classList.remove("is-active");
    }

    function runQuery(raw) {
      var q = (raw || "").trim().toLowerCase();
      if (!q) {
        body.innerHTML =
          '<div class="has-text-centered my-4">输入关键字即时检索本地 <code>search_index.js</code> 索引（零外部 CDN）</div>';
        return;
      }
      var docs =
        window.documenterSearchIndex && Array.isArray(window.documenterSearchIndex.docs)
          ? window.documenterSearchIndex.docs
          : [];
      var terms = q.split(/\s+/).filter(Boolean);
      var matches = [];
      for (var i = 0; i < docs.length; i++) {
        var d = docs[i];
        var hayTitle = (d.title || "") + " " + (d.page || "");
        var hayText = d.text || "";
        var combined = (hayTitle + " " + hayText).toLowerCase();
        var ok = true;
        for (var t = 0; t < terms.length; t++) {
          if (combined.indexOf(terms[t]) === -1) {
            ok = false;
            break;
          }
        }
        if (ok) {
          var score = hayTitle.toLowerCase().indexOf(terms[0]) !== -1 ? 2 : 1;
          matches.push({ doc: d, score: score });
        }
      }
      matches.sort(function (a, b) {
        return b.score - a.score;
      });
      if (!matches.length) {
        body.innerHTML = '<div class="has-text-centered my-4">未找到匹配结果</div>';
        return;
      }
      var html = matches
        .slice(0, 30)
        .map(function (item) {
          var d = item.doc;
          var snippet = (d.text || "").replace(/\s+/g, " ").slice(0, 140);
          return (
            '<a class="documenter-offline-result search-result-link" href="' +
            escapeHtml(resolveDocHref(d.location)) +
            '">' +
            '<div class="documenter-offline-result-title">' +
            escapeHtml(d.page || "") +
            (d.title && d.title !== d.page ? " › " + escapeHtml(d.title) : "") +
            "</div>" +
            '<div class="documenter-offline-result-snippet">' +
            escapeHtml(snippet) +
            "</div>" +
            "</a>"
          );
        })
        .join("");
      body.innerHTML = html;
    }

    trigger.addEventListener("click", openModal);
    modal.querySelector(".close-search-modal").addEventListener("click", closeModal);
    modal.querySelector(".modal-background").addEventListener("click", closeModal);
    input.addEventListener("input", function () {
      runQuery(input.value);
    });
    document.addEventListener("keydown", function (ev) {
      if ((ev.ctrlKey || ev.metaKey) && ev.key === "/") {
        ev.preventDefault();
        openModal();
      } else if (ev.key === "Escape") {
        closeModal();
        var settings = document.getElementById("documenter-settings");
        if (settings) settings.classList.remove("is-active");
      }
    });
  }

  function initAll() {
    syncInitialTheme();
    observeThemeMutations();
    renderMath();
    renderMermaidDiagrams(true);
    setupCopyButtons();
    setupSidebarAndSettings();
    setupOfflineSearch();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }
})();
