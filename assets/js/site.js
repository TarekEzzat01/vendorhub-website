/* Vendor Hub website: theme, header, mobile menu, lifecycle panel. No dependencies. */
(function () {
  "use strict";

  var root = document.documentElement;
  var darkQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  var motionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

  function store(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* storage blocked: theme still works for this visit */ }
  }

  /* ---------- Theme ---------- */

  function currentTheme() {
    var set = root.getAttribute("data-theme");
    if (set === "light" || set === "dark") return set;
    return darkQuery && darkQuery.matches ? "dark" : "light";
  }

  function syncThemeUI() {
    var theme = currentTheme();
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", "#0b2545");
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      var label = theme === "dark" ? btn.getAttribute("data-label-to-light") : btn.getAttribute("data-label-to-dark");
      if (label) {
        btn.setAttribute("aria-label", label);
        btn.setAttribute("title", label);
      }
    });
  }

  document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      store("vh-theme", next);
      syncThemeUI();
    });
  });
  if (darkQuery && darkQuery.addEventListener) darkQuery.addEventListener("change", syncThemeUI);
  syncThemeUI();

  /* ---------- Header border on scroll ---------- */

  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Mobile menu ---------- */

  var menu = document.getElementById("mobile-menu");
  var openBtn = document.querySelector("[data-menu-open]");
  var closeBtn = document.querySelector("[data-menu-close]");

  function setMenu(open) {
    if (!menu || !openBtn) return;
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", open ? "false" : "true");
    if (open) { menu.removeAttribute("inert"); } else { menu.setAttribute("inert", ""); }
    openBtn.setAttribute("aria-expanded", open ? "true" : "false");
    root.style.overflow = open ? "hidden" : "";
    if (open) {
      var first = menu.querySelector("nav a");
      if (first) first.focus();
    } else {
      openBtn.focus();
    }
  }

  if (menu && openBtn && closeBtn) {
    openBtn.addEventListener("click", function () { setMenu(true); });
    closeBtn.addEventListener("click", function () { setMenu(false); });
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        menu.classList.remove("is-open");
        menu.setAttribute("aria-hidden", "true");
        menu.setAttribute("inert", "");
        openBtn.setAttribute("aria-expanded", "false");
        root.style.overflow = "";
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("is-open")) setMenu(false);
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 1080 && menu.classList.contains("is-open")) setMenu(false);
    });
  }

  /* ---------- Lifecycle panel ---------- */

  var flow = document.querySelector("[data-flow]");
  if (flow) initFlow(flow);

  function initFlow(flow) {

  var steps = Array.prototype.slice.call(flow.querySelectorAll(".rail li"));
  var screens = Array.prototype.slice.call(flow.querySelectorAll(".screen"));
  var rail = flow.querySelector(".rail-wrap");
  var playBtn = flow.querySelector("[data-flow-play]");
  var counter = flow.querySelector("[data-count-to]");
  var total = Math.min(steps.length, screens.length);
  var reduced = !!(motionQuery && motionQuery.matches);

  var index = 0;
  var timer = null;
  var userPaused = reduced;
  var inView = true;
  var countFrame = null;

  function stageTime(i) {
    var t = parseInt(screens[i].getAttribute("data-hold"), 10);
    return isNaN(t) ? 3400 : t;
  }

  function runCounter() {
    if (!counter) return;
    var end = parseInt(counter.getAttribute("data-count-to"), 10) || 0;
    if (countFrame) cancelAnimationFrame(countFrame);
    if (reduced) { counter.textContent = String(end); return; }
    var start = null;
    var dur = 1300;
    counter.textContent = "0";
    var tick = function (now) {
      if (start === null) start = now;
      var p = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      counter.textContent = String(Math.round(end * eased));
      if (p < 1) countFrame = requestAnimationFrame(tick);
    };
    countFrame = requestAnimationFrame(tick);
  }

  function show(i) {
    index = (i + total) % total;
    steps.forEach(function (li, n) {
      li.classList.toggle("is-active", n === index);
      li.classList.toggle("is-done", n < index);
      var b = li.querySelector("button");
      if (b) {
        if (n === index) { b.setAttribute("aria-current", "step"); } else { b.removeAttribute("aria-current"); }
      }
    });
    screens.forEach(function (s, n) {
      var on = n === index;
      s.classList.toggle("is-active", on);
      s.setAttribute("aria-hidden", on ? "false" : "true");
    });
    if (rail) rail.style.setProperty("--progress", total > 1 ? String(index / (total - 1)) : "0");
    if (screens[index].contains(counter)) runCounter();
  }

  function stop() {
    if (timer) { clearTimeout(timer); timer = null; }
  }

  function schedule() {
    stop();
    if (userPaused || !inView || document.hidden) return;
    timer = setTimeout(function () {
      show(index + 1);
      schedule();
    }, stageTime(index));
  }

  function syncPlayButton() {
    if (!playBtn) return;
    playBtn.setAttribute("aria-pressed", userPaused ? "true" : "false");
    var label = userPaused ? playBtn.getAttribute("data-label-play") : playBtn.getAttribute("data-label-pause");
    if (label) {
      playBtn.setAttribute("aria-label", label);
      playBtn.setAttribute("title", label);
    }
  }

  steps.forEach(function (li, n) {
    var b = li.querySelector("button");
    if (!b) return;
    b.addEventListener("click", function () {
      show(n);
      schedule();
    });
  });

  if (playBtn) {
    playBtn.addEventListener("click", function () {
      userPaused = !userPaused;
      syncPlayButton();
      if (!userPaused && index === total - 1) show(0);
      schedule();
    });
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      inView = entries[0].isIntersecting;
      schedule();
    }, { threshold: 0.15 }).observe(flow);
  }

  document.addEventListener("visibilitychange", schedule);

  if (motionQuery && motionQuery.addEventListener) {
    motionQuery.addEventListener("change", function (e) {
      reduced = e.matches;
      if (reduced) { userPaused = true; syncPlayButton(); stop(); }
    });
  }

  // Reduced motion opens on the award, the stage that carries the proof.
  show(reduced ? Math.min(4, total - 1) : 0);
  syncPlayButton();
  schedule();
  }

  var reduceMotion = !!(motionQuery && motionQuery.matches);

  /* ---------- Blocks that animate when they scroll in ---------- */

  function formatNumber(n, lang) {
    return Math.round(n).toLocaleString("en-US");
  }

  function runCount(el) {
    var end = parseFloat(el.getAttribute("data-count"));
    if (isNaN(end)) return;
    var final = el.textContent;
    if (reduceMotion) return;
    var prefix = el.getAttribute("data-prefix") || "";
    var suffix = el.getAttribute("data-suffix") || "";
    var start = null;
    var dur = 1400;
    var tick = function (now) {
      if (start === null) start = now;
      var p = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + formatNumber(end * eased) + suffix;
      if (p < 1) { requestAnimationFrame(tick); } else { el.textContent = final; }
    };
    requestAnimationFrame(tick);
  }

  var animated = Array.prototype.slice.call(document.querySelectorAll("[data-anim]"));
  if ("IntersectionObserver" in window && animated.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        io.unobserve(el);
        el.classList.add("is-in");
        el.querySelectorAll("[data-count]").forEach(runCount);
      });
    }, { threshold: 0.25, rootMargin: "0px 0px -8% 0px" });
    animated.forEach(function (el) { io.observe(el); });
  } else {
    animated.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- Platform explorer (tabs) ---------- */

  document.querySelectorAll("[data-explorer]").forEach(function (ex) {
    var tabs = Array.prototype.slice.call(ex.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
    var crumb = ex.querySelector("[data-crumb]");
    var current = 0;
    var timer = null;
    var auto = !reduceMotion;
    var visible = false;
    var DUR = 7000;
    ex.style.setProperty("--dur", DUR + "ms");

    function select(i, focus) {
      current = (i + tabs.length) % tabs.length;
      tabs.forEach(function (t, n) {
        var on = n === current;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        var p = panels[n];
        if (p) {
          p.classList.toggle("is-active", on);
          p.setAttribute("aria-hidden", on ? "false" : "true");
          if (on) { p.removeAttribute("inert"); } else { p.setAttribute("inert", ""); }
        }
      });
      if (crumb) crumb.textContent = tabs[current].querySelector(".name").textContent;
      if (focus) tabs[current].focus();
      // restart the progress bar
      ex.classList.remove("is-auto");
      if (auto && visible) { void ex.offsetWidth; ex.classList.add("is-auto"); }
      plan();
    }

    function plan() {
      if (timer) { clearTimeout(timer); timer = null; }
      if (!auto || !visible || document.hidden) { ex.classList.remove("is-auto"); return; }
      timer = setTimeout(function () { select(current + 1, false); }, DUR);
    }

    function stopAuto() {
      if (!auto) return;
      auto = false;
      ex.classList.remove("is-auto");
      plan();
    }

    tabs.forEach(function (t, n) {
      t.addEventListener("click", function () { stopAuto(); select(n, false); });
      t.addEventListener("keydown", function (e) {
        var rtl = document.documentElement.dir === "rtl";
        var next = rtl ? "ArrowLeft" : "ArrowRight";
        var prev = rtl ? "ArrowRight" : "ArrowLeft";
        var k = e.key;
        var to = null;
        if (k === "ArrowDown" || k === next) to = current + 1;
        else if (k === "ArrowUp" || k === prev) to = current - 1;
        else if (k === "Home") to = 0;
        else if (k === "End") to = tabs.length - 1;
        if (to !== null) { e.preventDefault(); stopAuto(); select(to, true); }
      });
    });
    ex.addEventListener("pointerdown", stopAuto);
    ex.addEventListener("focusin", function (e) { if (e.target && e.target.getAttribute("role") === "tab") stopAuto(); });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible && auto) { ex.classList.remove("is-auto"); void ex.offsetWidth; ex.classList.add("is-auto"); }
        plan();
      }, { threshold: 0.35 }).observe(ex);
    }
    document.addEventListener("visibilitychange", plan);
    select(0, false);
  });
  // ---------- Cortex: types its draft line by line, like someone writing ----------
  document.querySelectorAll("[data-typer]").forEach(function (box) {
    var lines = Array.prototype.slice.call(box.querySelectorAll("p"));
    var texts = lines.map(function (p) { return p.textContent; });
    var caret = document.createElement("span");
    caret.className = "caret";
    var timer = null, running = false;

    function full() { lines.forEach(function (p, i) { p.textContent = texts[i]; }); if (caret.parentNode) caret.parentNode.removeChild(caret); }
    function stop() { running = false; clearTimeout(timer); full(); }
    function run() {
      if (running) return;
      running = true;
      box.style.minHeight = "";
      box.style.minHeight = box.offsetHeight + "px";
      var li = 0, ci = 0;
      lines.forEach(function (p) { p.textContent = ""; });
      (function step() {
        if (!running) return;
        if (li >= lines.length) {
          timer = setTimeout(function () { running = false; run(); }, 2600);
          return;
        }
        var t = texts[li];
        ci += 1;
        lines[li].textContent = t.slice(0, ci);
        lines[li].appendChild(caret);
        if (ci >= t.length) { li += 1; ci = 0; timer = setTimeout(step, 380); return; }
        var ch = t.charAt(ci - 1);
        var wait = (ch === " " ? 70 : 28 + Math.random() * 40) + (/[.,:،]/.test(ch) ? 160 : 0);
        timer = setTimeout(step, wait);
      })();
    }
    if (reduceMotion || !("IntersectionObserver" in window)) return;
    new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting && !document.hidden) run(); else stop();
    }, { threshold: 0.4 }).observe(box);
    document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); });
  });
})();
