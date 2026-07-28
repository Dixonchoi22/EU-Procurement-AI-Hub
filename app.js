/* ==========================================================================
   EU Procurement AI Hub — interaction layer
   ========================================================================== */
(function () {
  "use strict";

  /* ======================================================================
     LINK CONFIGURATION
     Replace each "#" with the final URL when it is supplied. Buttons
     activate themselves automatically — no other edit is required.
     ====================================================================== */
  var LINKS = {
    contractReview:       "#",
    supplierFinder:       "#",
    halalChecker:         "#",
    negotiationAssistant: "#",
    licenceRequest:       "#"
  };

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Activate launch buttons once URLs are configured ---------- */
  document.querySelectorAll("[data-link-key]").forEach(function (link) {
    var key = link.getAttribute("data-link-key");
    var url = LINKS[key];
    var configured = typeof url === "string" && url.trim() !== "" && url.trim() !== "#";
    var label = link.querySelector("span") || link;
    var note = link.parentElement && link.parentElement.querySelector(".pending-note, .licence__note");

    if (!configured) {
      link.addEventListener("click", function (e) { e.preventDefault(); });
      return;
    }

    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.removeAttribute("aria-disabled");
    link.classList.remove("pending");
    link.classList.add("cta", "btn-gold");
    link.style.cursor = "pointer";
    label.textContent = key === "licenceRequest" ? "Request an AI licence" : "Launch Agent";
    if (note) {
      note.textContent = key === "licenceRequest"
        ? "Opens the request portal in a new tab"
        : "Opens Copilot in a new tab";
    }
  });

  /* ---------- Hero status ticker ---------- */
  var tickerEl = document.getElementById("ticker");
  var TICKS = [
    "Systems nominal · 4 specialist agents standing by",
    "Contract review · supplier discovery · halal checks · negotiation prep",
    "Human judgement required on every output"
  ];

  if (tickerEl) {
    if (reduceMotion) {
      tickerEl.textContent = TICKS[0];
    } else {
      (function type(i, c) {
        var full = TICKS[i % TICKS.length];
        if (c <= full.length) {
          tickerEl.textContent = full.slice(0, c);
          setTimeout(function () { type(i, c + 1); }, 26);
        } else {
          setTimeout(function () { type(i + 1, 0); }, 2600);
        }
      })(0, 0);
    }
  }

  /* ---------- Scroll progress + hero parallax ---------- */
  var bar = document.getElementById("progress");
  var hero = document.getElementById("top");
  var heroMedia = document.getElementById("hero-video");
  /* The hero art is a still now; keep the video path alive in case it goes back. */
  var video = heroMedia && heroMedia.tagName === "VIDEO" ? heroMedia : null;

  if (video) {
    video.muted = true;
    video.defaultMuted = true;
    video.volume = 0;
    video.setAttribute("muted", "");
    video.removeAttribute("controls");
    video.addEventListener("volumechange", function () { video.muted = true; video.volume = 0; });

    if (reduceMotion) {
      video.removeAttribute("autoplay");
      video.loop = false;
      video.pause();
    } else {
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
    }
  }

  function onScroll() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    var pct = h > 0 ? (window.scrollY / h) * 100 : 0;
    if (bar) bar.style.width = Math.min(100, Math.max(0, pct)) + "%";

    if (!heroMedia || reduceMotion || !hero) return;

    var r = hero.getBoundingClientRect();
    var t = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)));

    heroMedia.style.transform = "translate3d(0," + (t * 12).toFixed(2) + "%,0) scale(" + (1 + t * 0.1).toFixed(3) + ")";
    heroMedia.style.opacity = String(1 - t * 0.4);

    if (video) {
      var d = video.duration;
      if (d && isFinite(d)) {
        var seek = Math.min(d - 0.05, t * d);
        if (Math.abs(video.currentTime - seek) > 0.1) {
          try { video.currentTime = seek; } catch (err) {}
        }
      }
    }
  }

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });

  /* ---------- Hero pointer glow ---------- */
  var glow = document.getElementById("hero-glow");
  if (hero && glow && window.matchMedia("(pointer:fine)").matches && !reduceMotion) {
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      glow.style.left = (e.clientX - r.left) + "px";
      glow.style.top = (e.clientY - r.top) + "px";
      glow.style.opacity = "1";
    });
    hero.addEventListener("pointerleave", function () { glow.style.opacity = "0"; });
  }

  /* ---------- Boot-in reveals ---------- */
  if ("IntersectionObserver" in window) {
    var bootIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("on");
          bootIo.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -50px" });

    document.querySelectorAll(".boot").forEach(function (el) { bootIo.observe(el); });
  } else {
    document.querySelectorAll(".boot").forEach(function (el) { el.classList.add("on"); });
  }

  /* ---------- Nav scrollspy ---------- */
  var navLinks = [].slice.call(document.querySelectorAll("[data-nav]"));
  if (navLinks.length && "IntersectionObserver" in window) {
    var navIo = new IntersectionObserver(function (entries) {
      var visible = entries
        .filter(function (e) { return e.isIntersecting; })
        .sort(function (a, b) { return b.intersectionRatio - a.intersectionRatio; })[0];
      if (!visible) return;
      navLinks.forEach(function (l) {
        l.classList.toggle("is-active", l.getAttribute("data-nav") === visible.target.id);
      });
    }, { rootMargin: "-25% 0px -60% 0px", threshold: [0.01, 0.2, 0.5] });

    navLinks
      .map(function (l) { return document.getElementById(l.getAttribute("data-nav")); })
      .filter(Boolean)
      .forEach(function (s) { navIo.observe(s); });
  }

  /* ---------- Task cards → matching agent card ---------- */
  function lockOn(el) {
    el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    setTimeout(function () {
      el.style.animation = "none";
      void el.offsetWidth;
      el.style.animation = "lockOn 1.5s ease";
    }, reduceMotion ? 0 : 520);
  }

  document.querySelectorAll("[data-goto]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var target = document.getElementById(btn.getAttribute("data-goto"));
      if (target) lockOn(target);
    });
  });

  /* ---------- Productivity tabs ---------- */
  var tabs = [].slice.call(document.querySelectorAll(".tab"));
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", String(on));
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (!panel) return;
        panel.hidden = !on;
        if (on && !reduceMotion) {
          panel.querySelectorAll(".panel__feature, .tip").forEach(function (el) {
            el.style.animation = "none";
            void el.offsetWidth;
            el.style.animation = "panelIn .4s ease";
          });
        }
      });
    });

    tab.addEventListener("keydown", function (e) {
      var i = tabs.indexOf(tab);
      var next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : -1;
      if (next < 0 || next >= tabs.length) return;
      e.preventDefault();
      tabs[next].focus();
      tabs[next].click();
    });
  });

  /* ---------- Use-case filters ---------- */
  var filters = [].slice.call(document.querySelectorAll(".filter"));
  var cases = [].slice.call(document.querySelectorAll(".case"));

  filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var want = btn.getAttribute("data-filter");
      filters.forEach(function (f) { f.setAttribute("aria-pressed", String(f === btn)); });
      cases.forEach(function (c) {
        var show = want === "all" || c.getAttribute("data-cat") === want;
        c.hidden = !show;
        c.setAttribute("aria-expanded", "false");
        if (show && !reduceMotion) {
          c.style.animation = "none";
          void c.offsetWidth;
          c.style.animation = "panelIn .35s ease";
        }
      });
    });
  });

  /* ---------- Use-case expand/collapse ---------- */
  cases.forEach(function (c) {
    c.addEventListener("click", function () {
      var open = c.getAttribute("aria-expanded") === "true";
      cases.forEach(function (other) { other.setAttribute("aria-expanded", "false"); });
      c.setAttribute("aria-expanded", String(!open));
    });
  });

  /* ---------- Copy the prompt-boost tip ---------- */
  var copyBtn = document.getElementById("copy-tip");
  if (copyBtn) {
    var copyTimer;
    copyBtn.addEventListener("click", function () {
      var text = "Help me create the best possible prompt for this task. Ask me the questions you need before producing the final prompt.";

      var done = function () {
        copyBtn.textContent = "Copied";
        clearTimeout(copyTimer);
        copyTimer = setTimeout(function () { copyBtn.textContent = "Copy tip"; }, 1800);
      };

      var fallback = function () {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); } catch (e) {}
        ta.remove();
        done();
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(fallback);
      } else {
        fallback();
      }
    });
  }
})();
