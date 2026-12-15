/* ============================================================
   TestCopilot 官网 · 交互脚本（零依赖）
   ============================================================ */
(function () {
  "use strict";

  var header = document.getElementById("site-header");
  var homeView = document.getElementById("home-view");
  var docsView = document.getElementById("docs-view");
  var footer = document.querySelector(".site-footer");

  /* ---------- 1. 顶部导航：滚动阴影 + 移动端菜单 ---------- */

  var onScroll = function () {
    header.classList.toggle("is-stuck", window.scrollY > 8);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var menuToggle = document.getElementById("menu-toggle");
  var mobileNav = document.getElementById("mobile-nav");

  menuToggle.addEventListener("click", function () {
    var open = mobileNav.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
  });

  var closeMobileNav = function () {
    mobileNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  };

  /* ---------- 2. 视图路由：#docs 切换文档视图 ---------- */

  var isDocs = function () {
    return location.hash.replace(/^#/, "") === "docs";
  };

  var showDocs = function (chapter) {
    homeView.hidden = true;
    docsView.hidden = false;
    footer.style.display = "none";
    closeMobileNav();
    window.scrollTo({ top: 0, behavior: "auto" });
    setActiveNav("#docs");
    if (chapter) {
      activateChapter(chapter);
    } else {
      var current = docsView.querySelector(".toc button[aria-current='true']");
      if (current) activateChapter(current.getAttribute("data-chapter"), true);
    }
  };

  var showHome = function (anchor) {
    docsView.hidden = true;
    homeView.hidden = false;
    footer.style.display = "";
    closeMobileNav();
    if (anchor && anchor !== "top") {
      var target = document.getElementById(anchor);
      if (target) {
        // 等布局恢复后再滚动
        requestAnimationFrame(function () {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  var setActiveNav = function (hash) {
    document.querySelectorAll(".nav a").forEach(function (a) {
      a.classList.toggle("is-active", a.getAttribute("href") === hash);
    });
  };

  /* 拦截站内锚点，统一处理视图切换 */
  document.addEventListener("click", function (e) {
    var link = e.target.closest("a[href^='#']");
    if (!link) return;
    var href = link.getAttribute("href");
    var anchor = href.replace(/^#/, "");
    if (!anchor) return;

    // data-goto：跳到文档指定章节
    var goto = link.getAttribute("data-goto");
    if (goto) {
      e.preventDefault();
      if (!isDocs()) {
        history.pushState(null, "", "#docs");
        showDocs(goto);
      } else {
        activateChapter(goto);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    if (anchor === "docs") {
      e.preventDefault();
      if (!isDocs()) history.pushState(null, "", "#docs");
      showDocs();
      return;
    }

    if (isDocs()) {
      e.preventDefault();
      history.pushState(null, "", "#" + anchor);
      showHome(anchor);
      return;
    }
    closeMobileNav();
    // 首页内锚点交给浏览器（CSS 有 scroll-margin-top）
  });

  window.addEventListener("hashchange", function () {
    if (isDocs()) {
      showDocs();
    } else {
      showHome(location.hash.replace(/^#/, ""));
    }
  });

  /* ---------- 3. 首屏双状态切换 ---------- */

  var screenTabs = document.querySelectorAll(".state-tabs button");
  var screenImgs = document.querySelectorAll("[data-screen-img]");
  var mockupUrl = document.getElementById("mockup-url");

  screenTabs.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var key = btn.getAttribute("data-screen");
      screenTabs.forEach(function (b) {
        b.setAttribute("aria-selected", b === btn ? "true" : "false");
      });
      screenImgs.forEach(function (img) {
        img.classList.toggle("is-active", img.getAttribute("data-screen-img") === key);
      });
      mockupUrl.textContent =
        key === "ai" ? "testcopilot.local / ai-assistant" : "testcopilot.local / dashboard";
    });
  });

  /* ---------- 4. 工作流四步 Tab ---------- */

  var stepTabs = document.querySelectorAll(".step-tab");
  var stepPanels = document.querySelectorAll("[data-panel]");

  stepTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var n = tab.getAttribute("data-step");
      stepTabs.forEach(function (t) {
        t.setAttribute("aria-selected", t === tab ? "true" : "false");
      });
      stepPanels.forEach(function (p) {
        var on = p.getAttribute("data-panel") === n;
        p.hidden = !on;
        if (on) {
          p.classList.remove("fade-in");
          // 强制重排以重放动画
          void p.offsetWidth;
          p.classList.add("fade-in");
        }
      });
    });
  });

  /* ---------- 5. 生态双 Tab ---------- */

  var ecoTabs = document.querySelectorAll(".eco-switch button");
  var ecoPanels = document.querySelectorAll("[data-eco-panel]");

  ecoTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var key = tab.getAttribute("data-eco");
      ecoTabs.forEach(function (t) {
        t.setAttribute("aria-selected", t === tab ? "true" : "false");
      });
      ecoPanels.forEach(function (p) {
        var on = p.getAttribute("data-eco-panel") === key;
        p.hidden = !on;
        if (on) {
          p.classList.remove("fade-in");
          void p.offsetWidth;
          p.classList.add("fade-in");
        }
      });
    });
  });

  /* ---------- 6. 文档：章节切换 ---------- */

  var tocButtons = document.querySelectorAll(".toc button[data-chapter]");
  var chapterPanels = document.querySelectorAll("[data-chapter-panel]");
  var tocGroups = document.querySelectorAll(".toc-group");
  var tocWrap = document.getElementById("toc-wrap");

  // 移动端默认收起目录
  if (tocWrap && window.innerWidth <= 900) tocWrap.removeAttribute("open");

  function activateChapter(n, silent) {
    n = String(n);
    chapterPanels.forEach(function (p) {
      p.hidden = p.getAttribute("data-chapter-panel") !== n;
    });
    tocButtons.forEach(function (b) {
      var on = b.getAttribute("data-chapter") === n;
      if (on) {
        b.setAttribute("aria-current", "true");
      } else {
        b.removeAttribute("aria-current");
      }
    });
    tocGroups.forEach(function (g) {
      g.classList.toggle("is-current", g.getAttribute("data-group") === n);
    });
    if (!silent) {
      document.getElementById("docs-main").scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }
  }

  tocButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activateChapter(btn.getAttribute("data-chapter"));
      // 移动端选完章节自动收起目录，把屏幕让给正文
      if (window.innerWidth <= 900 && tocWrap) tocWrap.removeAttribute("open");
    });
  });

  /* 子节跳转 */
  document.querySelectorAll(".toc button[data-anchor]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var target = document.getElementById(btn.getAttribute("data-anchor"));
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  /* ---------- 7. 文档：关键词过滤 ---------- */

  var search = document.getElementById("doc-search");
  var tocEmpty = document.getElementById("toc-empty");

  search.addEventListener("input", function () {
    var q = search.value.trim().toLowerCase();
    var visible = 0;

    tocGroups.forEach(function (group) {
      var main = group.querySelector("button[data-chapter]");
      var text = (main.textContent + " " + (main.getAttribute("data-keywords") || "")).toLowerCase();
      var subs = group.querySelectorAll(".subs button");
      var subHit = false;

      subs.forEach(function (s) {
        var hit = !q || s.textContent.toLowerCase().indexOf(q) !== -1;
        s.hidden = !hit;
        if (hit) subHit = true;
      });

      var groupHit = !q || text.indexOf(q) !== -1 || subHit;
      group.hidden = !groupHit;
      if (groupHit) visible++;
    });

    tocEmpty.hidden = visible !== 0;
  });

  /* ---------- 8. 产品演示视频：进入视口静音播放 ---------- */

  var promoVideo = document.getElementById("promo-video");
  var soundBtn = document.getElementById("promo-sound");

  if (promoVideo) {
    // 浏览器只允许静音自动播放；用户点「开启声音」后才取消静音。
    promoVideo.muted = true;

    var userUnmuted = false;
    if (soundBtn) {
      // 文案走 data 属性，中英文页共用同一份脚本
      var labelOn = soundBtn.getAttribute("data-label-on") || "关闭声音";
      var labelOff = soundBtn.getAttribute("data-label-off") || "开启声音";
      soundBtn.addEventListener("click", function () {
        userUnmuted = promoVideo.muted;
        promoVideo.muted = !userUnmuted;
        soundBtn.setAttribute("aria-pressed", userUnmuted ? "true" : "false");
        soundBtn.querySelector(".sound-label").textContent = userUnmuted ? labelOn : labelOff;
        if (userUnmuted) promoVideo.play().catch(function () {});
      });
    }

    // 用户手动操作播放器后，不再由滚动逻辑干预。
    var userControlled = false;
    promoVideo.addEventListener("play", function () {
      if (!promoVideo.muted) userControlled = true;
    });
    soundBtn && soundBtn.addEventListener("click", function () {
      userControlled = true;
    });

    if ("IntersectionObserver" in window) {
      var promoObserver = new IntersectionObserver(
        function (entries) {
          if (isDocs()) {
            promoVideo.pause();
            return;
          }
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              if (userControlled && !userUnmuted) return;
              var p = promoVideo.play();
              if (p && p.catch) p.catch(function () {});
            } else {
              promoVideo.pause();
            }
          });
        },
        { threshold: 0.35 }
      );
      promoObserver.observe(promoVideo);
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) promoVideo.pause();
    });
  }

  /* ---------- 9. 首页区块导航高亮 ---------- */

  var sections = ["workflow", "ecosystem", "hardware"]
    .map(function (id) {
      return document.getElementById(id);
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        if (isDocs()) return;
        var best = null;
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            if (!best || entry.intersectionRatio > best.intersectionRatio) best = entry;
          }
        });
        if (best) setActiveNav("#" + best.target.id);
      },
      { rootMargin: "-40% 0px -45% 0px", threshold: [0, 0.2, 0.6] }
    );
    sections.forEach(function (s) {
      observer.observe(s);
    });
  }

  /* ---------- 10. 初始路由 ---------- */

  if (isDocs()) {
    showDocs();
  } else {
    docsView.hidden = true;
    homeView.hidden = false;
    footer.style.display = "";
    var initial = location.hash.replace(/^#/, "");
    if (initial && initial !== "top") {
      var el = document.getElementById(initial);
      if (el) {
        requestAnimationFrame(function () {
          el.scrollIntoView({ behavior: "auto", block: "start" });
        });
      }
    }
  }
})();
