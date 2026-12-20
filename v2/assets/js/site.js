(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ic = function (n) { return '<svg class="i" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var root = document.documentElement;
  var AR = root.lang === "ar";
  var RTL = root.dir === "rtl";
  var P = AR ? "../" : "";
  var T = function (en, ar) { return AR ? ar : en; };

  /* theme */
  function themeMeta(t) { var m = $('meta[name="theme-color"]'); if (m) m.setAttribute("content", t === "light" ? "#eef3fa" : "#06152b"); }
  themeMeta(root.getAttribute("data-theme"));
  $(".theme-btn").addEventListener("click", function () {
    var t = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", t);
    try { localStorage.setItem("vh-theme", t); } catch (e) {}
    themeMeta(t);
  });

  /* mobile menu */
  var mb = $(".menu-btn"), mm = $("#mmenu");
  function setMenu(open) {
    mm.classList.toggle("open", open);
    mb.setAttribute("aria-expanded", String(open));
    mb.setAttribute("aria-label", open ? T("Close menu", "إغلاق القائمة") : T("Open menu", "فتح القائمة"));
    mb.innerHTML = ic(open ? "x" : "menu");
    document.body.style.overflow = open ? "hidden" : "";
  }
  mb.addEventListener("click", function () { setMenu(!mm.classList.contains("open")); });
  $$("a", mm).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && mm.classList.contains("open")) setMenu(false); });

  /* hero: the procurement word flips in place (fixed width, no resizing) */
  var flip = $(".flip");
  if (flip) {
    var fw = flip.getAttribute("data-words").split(",");
    flip.innerHTML = fw.map(function (w, k) { return '<span class="' + (k ? "" : "on") + '"' + (k ? ' aria-hidden="true"' : "") + ">" + esc(w) + "</span>"; }).join("");
    if (!reduce) {
      var fi = 0, fs = $$("span", flip);
      setInterval(function () {
        var cur = fs[fi]; fi = (fi + 1) % fs.length; var nx = fs[fi];
        cur.className = "out"; cur.setAttribute("aria-hidden", "true");
        nx.className = "on"; nx.removeAttribute("aria-hidden");
        setTimeout(function () { if (cur.className === "out") cur.className = ""; }, 700);
      }, 2400);
    }
  }

  /* hero pill: types one value driver at a time, erases, types the next */
  $$(".tw").forEach(function (el) {
    var ws = el.getAttribute("data-words").split("|");
    if (reduce) return;
    var wi2 = 0, c2 = ws[0].length, back = true;
    setTimeout(function tick() {
      var w = ws[wi2];
      if (back) { c2--; if (c2 <= 0) { back = false; wi2 = (wi2 + 1) % ws.length; } } else { c2++; }
      w = ws[wi2];
      el.textContent = w.slice(0, Math.max(c2, 0));
      var wait = back ? 22 : 48;
      if (!back && c2 >= w.length) { back = true; wait = 2200; }
      setTimeout(tick, wait);
    }, 2600);
  });

  /* hero: integration spokes, a mesh between the apps, and pulses on every line */
  var sp = $("#spokes"), orbit = $(".orbit");
  function drawSpokes() {
    if (!sp || !orbit) return;
    var cs = getComputedStyle(orbit), k = parseFloat(cs.getPropertyValue("--k")) || 1, ky = parseFloat(cs.getPropertyValue("--ky")) || 1;
    var pts = [], out = "";
    $$(".orbit .node").forEach(function (n, i) {
      if (getComputedStyle(n).display === "none") return;
      var x = parseFloat(n.style.getPropertyValue("--x")) * k, y = parseFloat(n.style.getPropertyValue("--y")) * ky;
      var d = "M0 0 Q" + x * 0.5 + " " + (y * 0.5 - 30 * ky) + " " + x + " " + y;
      out += '<path d="' + d + '"/><path class="pulse" d="' + d + '" style="animation-delay:' + (-i * 0.41).toFixed(2) + 's"/>';
      pts.push({ x: x, y: y, a: Math.atan2(y, x) });
    });
    pts.sort(function (a, b) { return a.a - b.a; });
    var mesh = "";
    pts.forEach(function (p, i) { var q = pts[(i + 1) % pts.length]; mesh += "M" + p.x + " " + p.y + " L" + q.x + " " + q.y + " "; });
    sp.innerHTML = '<path class="mesh" d="' + mesh + '"/>' + out;
  }
  drawSpokes();
  window.addEventListener("resize", function () { requestAnimationFrame(drawSpokes); });

  /* trusted by: client logos in two rows moving in opposite directions */
  var CLIENTS = ["gov-1-a", "gov-2-a", "gov-3-a", "gov-4-a", "pvt-1-a", "pvt-2-a", "pvt-3-a", "pvt-4-a", "pvt-5-a", "pvt-6-a", "pvt-7-a", "pvt-8-a", "pvt-9-a"];
  function row(list) { var h = list.map(function (c) { return '<span class="lg"><img src="' + P + "assets/img/clients/" + c + '.png" alt="" loading="lazy"></span>'; }).join(""); return h + h + h + h; }
  var r1 = $("#shops"), r2 = $("#miniads");
  if (r1) r1.innerHTML = row(CLIENTS.slice(0, 7));
  if (r2) r2.innerHTML = row(CLIENTS.slice(7).concat(CLIENTS.slice(0, 1)));
  var ms = $(".marquee-sec"), pb = $(".pause-btn");
  if (pb) {
    pb.addEventListener("click", function () {
      var p = !ms.classList.contains("paused");
      ms.classList.toggle("paused", p);
      pb.setAttribute("aria-pressed", String(p));
      $(".lbl", pb).textContent = p ? T("Play", "تشغيل") : T("Pause", "إيقاف");
    });
    if (reduce) pb.click();
  }

  /* cursor spotlight on panels */
  $$(".spot").forEach(function (el) {
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty("--mx", e.clientX - r.left + "px");
      el.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });

  /* counters */
  function fmt(n) { return Math.round(n).toLocaleString("en-US"); }
  function count(el) {
    var to = +el.getAttribute("data-count"), pre = el.getAttribute("data-prefix") || "", suf = el.getAttribute("data-suffix") || "", t0 = null, dur = 1300;
    if (reduce) { el.textContent = pre + fmt(to) + suf; return; }
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - k, 3);
      el.textContent = pre + fmt(to * e) + suf;
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  function onView(el, fn, th) {
    if (!el) return;
    if (!("IntersectionObserver" in window)) { fn(); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { fn(); io.disconnect(); } }); }, { threshold: th || 0.3 });
    io.observe(el);
  }
  var pg = $("#profitGrid");
  onView(pg, function () { pg.classList.add("go"); $("#wf").classList.add("go"); $$("[data-count]", pg).forEach(count); });
  var eoi = $(".eoi [data-count]");
  onView(eoi, function () { count(eoi); }, 0.6);

  /* the six modules */
  var OPS = AR ? [
    { id: "plan", name: "التخطيط والميزانية", sub: "خطط سنوية مرتبطة بميزانيات معتمدة", c: "mint", icon: "wallet", when: "الوحدة 01",
      reads: [["calendar", "الخطة السنوية"], ["sap", "ميزانية ERP"]], rule: "كل طلب يبدأ على بند ميزانية ممول.", tools: ["الخطة السنوية", "بنود الميزانية", "مسار الموافقة"],
      guard: "العقود فوق 5 ملايين ريال تمر على لجنة المشتريات.", dec: "Route", time: "08:02",
      ask: "الطلب PR-0423 يحتاج 95,000 ريال من البند FM-07. هل تحجزها؟", done: "تم الحجز على البند FM-07." },
    { id: "vendors", name: "علاقات الموردين", sub: "ملف شامل لكل مورد", c: "sky", icon: "users", when: "الوحدة 02",
      reads: [["users", "شبكة الموردين"], ["landmark", "حالة اعتماد"]], rule: "ادعُ فقط الموردين بسجل تجاري وزكاة وقوائم مالية سارية.", tools: ["السجل التجاري", "الوثائق", "التقييمات"],
      guard: "الوثيقة المنتهية تمنع الدعوة.", dec: "Alert", time: "09:15",
      ask: "شهادة الزكاة للمورد 12 تنتهي خلال 9 أيام. نطلب منه رفع الجديدة؟", done: "أُرسل الطلب للمورد 12." },
    { id: "requests", name: "طلبات الشراء", sub: "توجيه حسب مصفوفة الصلاحيات", c: "orange", icon: "file-text", when: "الوحدة 03",
      reads: [["building-2", "الإدارات"], ["wallet", "بنود الميزانية"]], rule: "وجّه كل طلب حسب الإدارة ومنشئ الطلب والقيمة.", tools: ["أنواع الطلبات", "مصفوفة الصلاحيات", "الموافقات"],
      guard: "لا يتخطى أي طلب معتمِدًا مطلوبًا.", dec: "Approve", time: "10:40",
      ask: "PR-0421: أجهزة لابتوب لـ 40 موظفًا بقيمة 280,000 ريال، ضمن صلاحيتك. هل توافق؟", done: "تمت الموافقة وأُحيل للتوريد." },
    { id: "tenders", name: "المنافسات", sub: "لجان وتقييم وتوثيق لكل قرار", c: "pink", icon: "scale", when: "الوحدة 04",
      reads: [["file-check", "العروض"], ["users", "اللجنة"]], rule: "قيّم العروض وفق معايير فنية ومالية ومعايير الجودة.", tools: ["التقييم", "اللجنة", "الترسية"],
      guard: "الترسية تحتاج تقييم كل أعضاء اللجنة.", dec: "Approve", time: "12:05",
      ask: "T-2026-114: قيّم 5 من 5 أعضاء، والمورد 07 في المقدمة بـ 89. هل توصي بالترسية؟", done: "سُجّلت توصية الترسية." },
    { id: "contracts", name: "العقود", sub: "المراحل وأوامر التغيير والمحتوى المحلي", c: "lime", icon: "file-pen-line", when: "الوحدة 05",
      reads: [["file-pen-line", "العقود"], ["sap", "نظام ERP"]], rule: "تابع كل مرحلة وأمر تغيير ونسبة المحتوى المحلي.", tools: ["المراحل", "أوامر التغيير", "المحتوى المحلي"],
      guard: "كل أمر تغيير يحتاج موافقة.", dec: "Approve", time: "14:20",
      ask: "CT-2026-031: أمر التغيير CO-02 يضيف 240,000 ريال. هل توافق؟", done: "تمت الموافقة على CO-02 وتوثيقها." },
    { id: "bi", name: "التقارير وذكاء الأعمال", sub: "لوحات لحظية لمتخذي القرار", c: "sun", icon: "chart-column", when: "الوحدة 06",
      reads: [["layers", "كل الوحدات"], ["wallet", "الإنفاق"]], rule: "اعرض الإنفاق والوفر ومدة الدورة لكل إدارة.", tools: ["اللوحات", "الإنفاق", "الوفر"],
      guard: "كل دور يرى إداراته فقط.", dec: "Alert", time: "16:00",
      ask: "متوسط الدورة في إدارة المرافق ارتفع من 21 إلى 27 يومًا. نفتح التقرير؟", done: "فُتح التقرير." }
  ] : [
    { id: "plan", name: "Planning & Budget", sub: "Annual plans tied to approved budgets", c: "mint", icon: "wallet", when: "Module 01",
      reads: [["calendar", "Annual plan"], ["sap", "ERP budget"]], rule: "Every request starts against a funded budget line.", tools: ["Annual plan", "Budget lines", "Approval workflow"],
      guard: "Contracts over SAR 5M go to the procurement committee.", dec: "Route", time: "08:02",
      ask: "PR-0423 needs SAR 95,000 from budget line FM-07. Reserve it?", done: "Reserved against FM-07." },
    { id: "vendors", name: "Vendor Relationships", sub: "A 360° profile for every vendor", c: "sky", icon: "users", when: "Module 02",
      reads: [["users", "Vendor network"], ["landmark", "Etimad status"]], rule: "Invite only vendors with valid CR, Zakat and financial documents.", tools: ["CR check", "Documents", "Evaluations"],
      guard: "An expired document blocks the invitation.", dec: "Alert", time: "09:15",
      ask: "Vendor 12's Zakat certificate expires in 9 days. Ask them to upload the new one?", done: "Request sent to Vendor 12." },
    { id: "requests", name: "Purchase Requests", sub: "Routed by your authority matrix", c: "orange", icon: "file-text", when: "Module 03",
      reads: [["building-2", "Departments"], ["wallet", "Budget lines"]], rule: "Route each request by department, requester and value.", tools: ["Request types", "Authority matrix", "Approvals"],
      guard: "No request skips a required approver.", dec: "Approve", time: "10:40",
      ask: "PR-0421: laptops for 40 staff, SAR 280,000, within your limit. Approve?", done: "Approved and sent to sourcing." },
    { id: "tenders", name: "Tendering", sub: "Committees, scoring, every decision on record", c: "pink", icon: "scale", when: "Module 04",
      reads: [["file-check", "Offers"], ["users", "Committee"]], rule: "Score offers on technical, financial and quality criteria.", tools: ["Scoring", "Committee", "Award"],
      guard: "An award needs every committee score.", dec: "Approve", time: "12:05",
      ask: "T-2026-114: 5 of 5 members scored. Vendor 07 leads with 89. Recommend the award?", done: "Award recommendation recorded." },
    { id: "contracts", name: "Contracts", sub: "Phases, change orders, local content", c: "lime", icon: "file-pen-line", when: "Module 05",
      reads: [["file-pen-line", "Contracts"], ["sap", "ERP"]], rule: "Track every phase, change order and local content share.", tools: ["Phases", "Change orders", "Local content"],
      guard: "Every change order needs an approval.", dec: "Approve", time: "14:20",
      ask: "CT-2026-031: change order CO-02 adds SAR 240,000. Approve it?", done: "CO-02 approved and logged." },
    { id: "bi", name: "BI & Reports", sub: "Real-time dashboards for decision-makers", c: "sun", icon: "chart-column", when: "Module 06",
      reads: [["layers", "All modules"], ["wallet", "Spend"]], rule: "Show spend, savings and cycle time for each department.", tools: ["Dashboards", "Spend", "Savings"],
      guard: "Each role sees only its own departments.", dec: "Alert", time: "16:00",
      ask: "Average cycle in Facilities rose from 21 to 27 days. Open the report?", done: "Report opened." }
  ];
  var TI = { plan: ["calendar", "wallet", "history"], vendors: ["file-check", "file-text", "badge-check"], requests: ["layers", "users", "check"], tenders: ["chart-column", "users", "file-pen-line"], contracts: ["layers", "refresh-cw", "map-pin"], bi: ["gauge", "wallet", "piggy-bank"] };
  var KPI = AR ? { plan: ["wallet", "بنود ميزانية ممولة", "48"], vendors: ["users", "موردون مؤهلون", "+7,000"], requests: ["clock", "متوسط وقت الموافقة", "1.8 يوم"], tenders: ["scale", "منافسات قائمة", "18"], contracts: ["file-pen-line", "المحتوى المحلي", "41%"], bi: ["trending-up", "الوفر هذا العام", "24%"] }
    : { plan: ["wallet", "Funded budget lines", "48"], vendors: ["users", "Qualified vendors", "7,000+"], requests: ["clock", "Average approval time", "1.8 days"], tenders: ["scale", "Active tenders", "18"], contracts: ["file-pen-line", "Local content", "41%"], bi: ["trending-up", "Savings this year", "24%"] };
  var DEC = { Route: T("Route", "توجيه"), Approve: T("Approve", "موافقة"), Alert: T("Alert", "تنبيه") };
  var list = $("#opList"), card = $("#opCard"), reads = $("#reads"), ask = $("#ask");
  function readPill(r) {
    if (r[0] === "sap") return '<span class="pill"><span class="brand-tile"><img src="' + P + 'assets/icons/sap.svg" alt=""></span>' + esc(r[1]) + "</span>";
    return '<span class="pill"><span class="tile c-sky">' + ic(r[0]) + "</span>" + esc(r[1]) + "</span>";
  }
  function showOp(i, focus) {
    var o = OPS[i];
    $$(".op-btn", list).forEach(function (b, j) {
      b.setAttribute("aria-selected", String(j === i)); b.tabIndex = j === i ? 0 : -1;
      if (j === i && focus) b.focus();
    });
    card.style.setProperty("--c", "var(--" + o.c + ")");
    card.innerHTML = '<div class="hd"><span class="tile c-' + o.c + '">' + ic(o.icon) + "</span><div><b>" + esc(o.name) + '</b><span class="live">' + o.when + "</span></div></div>" +
      '<div class="op-kpi"><span class="tile c-' + o.c + '">' + ic(KPI[o.id][0]) + "</span><div><small>" + esc(KPI[o.id][1]) + "</small><b>" + esc(KPI[o.id][2]) + '</b></div><span class="sample">' + T("Sample", "توضيحي") + "</span></div>" +
      "<dl><div><dt>" + T("Its rule", "القاعدة") + "</dt><dd>" + esc(o.rule) + '</dd></div><div><dt>' + T("Inside", "بداخلها") + '</dt><dd class="tools">' +
      o.tools.map(function (t, k) { return '<span class="tag ti">' + ic(TI[o.id][k]) + esc(t) + "</span>"; }).join("") + "</dd></div></dl>" +
      '<p class="guard" style="margin-top:12px">' + ic("shield-check") + "<span>" + T("Guardrail: ", "ضابط: ") + esc(o.guard) + "</span></p>";
    reads.innerHTML = "<small>" + T("Uses", "تستخدم") + "</small>" + o.reads.map(readPill).join("");
    $$("#decides .pill").forEach(function (p) { var on = p.getAttribute("data-d") === o.dec; p.classList.toggle("hi", on); p.classList.toggle("dim", !on); });
    $("#askName").textContent = o.name; $("#askTime").textContent = o.time; $("#askText").textContent = o.ask; $("#doneText").textContent = o.done;
    var ai = $("#askIcon"); ai.className = "tile c-" + o.c; ai.innerHTML = ic(o.icon);
    ask.classList.remove("approved", "skipped");
    requestAnimationFrame(drawLinks);
  }
  if (list) {
    $$("#decides .pill").forEach(function (p) { p.textContent = DEC[p.getAttribute("data-d")]; });
    list.innerHTML = OPS.map(function (o) {
      return '<button class="op-btn" type="button" role="tab" id="op-' + o.id + '" aria-controls="opCard" style="--c:var(--' + o.c + ')"><span class="tile c-' + o.c + '">' + ic(o.icon) + "</span><span><b>" + esc(o.name) + "</b><small>" + esc(o.sub) + "</small></span></button>";
    }).join("") + '<a class="op-more" href="#companions"><span class="n">+2</span>' + T("companion products: Cortex and Marketplace", "منتجان مكمّلان: كورتكس والمتجر") + " " + ic("arrow-up-right") + "</a>";
    $$(".op-btn", list).forEach(function (b, i) {
      b.addEventListener("click", function () { showOp(i); });
      b.addEventListener("keydown", function (e) {
        var k = e.key, n = OPS.length, nx = RTL ? "ArrowLeft" : "ArrowRight", pv = RTL ? "ArrowRight" : "ArrowLeft";
        if (k === "ArrowDown" || k === nx) { e.preventDefault(); showOp((i + 1) % n, true); }
        if (k === "ArrowUp" || k === pv) { e.preventDefault(); showOp((i - 1 + n) % n, true); }
      });
    });
    $("#approve").addEventListener("click", function () { ask.classList.add("approved"); $("#undo").focus(); });
    $("#skip").addEventListener("click", function () { ask.classList.add("skipped"); $("#askText").textContent = T("Saved for later. It stays in your approvals list.", "أُجّل. يبقى في قائمة الموافقات لديك."); });
    $("#undo").addEventListener("click", function () { showOp(OPS.findIndex(function (o) { return o.name === $("#askName").textContent; })); $("#approve").focus(); });
    showOp(0);
  }

  /* lines between the flow columns (mirrored for Arabic) */
  function drawLinks() {
    var flow = $("#flow"), svg = $("#links");
    if (!flow || !svg || getComputedStyle(svg).display === "none") return;
    var fr = flow.getBoundingClientRect();
    svg.setAttribute("viewBox", "0 0 " + fr.width + " " + fr.height);
    var B = function (r) { return { l: r.left - fr.left, r: r.right - fr.left, y: r.top - fr.top + r.height / 2 }; };
    var out = function (b) { return RTL ? b.l : b.r; }, inn = function (b) { return RTL ? b.r : b.l; };
    var c = B(card.getBoundingClientRect()), d = "", paths = [], hi = null;
    function curve(x1, y1, x2, y2) { var mx = (x1 + x2) / 2; return "M" + x1 + " " + y1 + " C" + mx + " " + y1 + " " + mx + " " + y2 + " " + x2 + " " + y2; }
    $$("#reads .pill").forEach(function (p) { var a = B(p.getBoundingClientRect()); paths.push(curve(out(a), a.y, inn(c), c.y)); });
    $$("#decides .pill").forEach(function (p) { var a = B(p.getBoundingClientRect()); paths.push(curve(out(c), c.y, inn(a), a.y)); if (p.classList.contains("hi")) hi = a; });
    $$("#tells .pill").forEach(function (p) { var a = B(p.getBoundingClientRect()); if (hi) paths.push(curve(out(hi), hi.y, inn(a), a.y)); });
    paths.forEach(function (p, i) { d += '<path d="' + p + '"/><path class="pulse" d="' + p + '" style="animation-delay:' + (-i * 0.4).toFixed(1) + 's"/>'; });
    svg.innerHTML = d;
  }
  window.addEventListener("resize", function () { requestAnimationFrame(drawLinks); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawLinks);

  /* Cortex: types its draft line by line, like someone writing */
  $$("[data-typer]").forEach(function (box) {
    var lines = $$("p", box), texts = lines.map(function (p) { return p.textContent; });
    var caret = document.createElement("span"); caret.className = "caret";
    var timer = null, running = false;
    function full() { lines.forEach(function (p, i) { p.textContent = texts[i]; }); if (caret.parentNode) caret.parentNode.removeChild(caret); }
    function stop() { running = false; clearTimeout(timer); full(); }
    function run() {
      if (running) return;
      running = true;
      box.style.minHeight = ""; box.style.minHeight = box.offsetHeight + "px";
      var li = 0, ci = 0;
      lines.forEach(function (p) { p.textContent = ""; });
      (function step() {
        if (!running) return;
        if (li >= lines.length) { timer = setTimeout(function () { running = false; run(); }, 2600); return; }
        var t = texts[li];
        ci += 1;
        lines[li].textContent = t.slice(0, ci);
        lines[li].appendChild(caret);
        if (ci >= t.length) { li += 1; ci = 0; timer = setTimeout(step, 380); return; }
        var ch = t.charAt(ci - 1);
        timer = setTimeout(step, (ch === " " ? 70 : 28 + Math.random() * 40) + (/[.,:،]/.test(ch) ? 160 : 0));
      })();
    }
    if (reduce || !("IntersectionObserver" in window)) return;
    new IntersectionObserver(function (es) { if (es[0].isIntersecting && !document.hidden) run(); else stop(); }, { threshold: 0.4 }).observe(box);
    document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); });
  });

  /* role views */
  var PEOPLE = AR ? [
    { n: "مدير المشتريات", w: "الوفر والدورة والقرارات", c: "mint", icon: "briefcase", lead: "الوفر ومدة الدورة والقرارات التي تنتظر قائد المشتريات.",
      title: "نظرة على المشتريات", time: "08:00", k: ["الوفر هذا العام", "24%", "+6 نقاط عن العام الماضي", "up"], k3: [["منافسات قائمة", "18"], ["متوسط الدورة", "21 يومًا"], ["طلبات مفتوحة", "37"]],
      why: "ارتفع الوفر لأن طلبات أكثر بدأت بإبداء اهتمام.", attn: "الطلب PR-0418 بقيمة 6.2 مليون ريال ينتظر اللجنة منذ 3 أيام.",
      todo: ["حدّد موعد اللجنة للطلب PR-0418.", "راجع عقدين عليهما أوامر تغيير.", "إدارة المرافق التزمت بـ 68% من ميزانيتها."] },
    { n: "المالية", w: "الميزانية والالتزامات", c: "lime", icon: "landmark", lead: "ما الملتزم به، وما الحر، وأين يقترب بند من نهايته.",
      title: "موقف الميزانية", time: "08:00", k: ["الملتزم به", "14.6 مليون", "33% من خطة 2026", "up"], k3: [["الخطة", "44.5 مليون"], ["المُرسى", "9.2 مليون"], ["الحر", "29.9 مليون"]],
      why: "بند الاستشارات استُخدم منه 74% وما زال نصف العام.", attn: "إدارة التسويق رفعت طلبًا بلا بند ميزانية ممول.",
      todo: ["موّل الطلب PR-0427 أو ارفضه.", "انقل 300 ألف من التقنية للاستشارات إن اعتُمد.", "طابق العقود المرساة مع التزامات ERP."] },
    { n: "مدير الإدارة", w: "طلبات إدارتك", c: "orange", icon: "building-2", lead: "طلبات إدارتك، وما ينتظر موافقتك، وما بقي في ميزانيتك.",
      title: "طلبات المرافق", time: "09:00", k: ["تنتظرك", "4", "اثنان منذ أكثر من 3 أيام", "dn"], k3: [["معتمدة", "11"], ["في منافسة", "3"], ["المتبقي", "4.8 مليون"]],
      why: "طلبان يحتاجان موافقتك قبل طرحهما.", attn: "الطلب PR-0423 لقطع غيار التكييف ينتظر منذ يومين.",
      todo: ["اعتمد الطلب PR-0423.", "أضف المواصفات لطلب خدمات النظافة.", "تابع تقدم العقد CT-2026-031 (60%)."] },
    { n: "العقود", w: "المراحل وأوامر التغيير", c: "pink", icon: "file-pen-line", lead: "العقود النشطة، والمراحل المتأخرة، وأوامر التغيير المنتظرة.",
      title: "متابعة العقود", time: "10:00", k: ["عقود نشطة", "26", "3 تنتهي هذا الربع", "up"], k3: [["أوامر تغيير", "4"], ["المحتوى المحلي", "41%"], ["مراحل متأخرة", "1"]],
      why: "مرحلة تنفيذ تأخرت أسبوعًا في العقد CT-2026-031.", attn: "أمر التغيير CO-02 يضيف 240,000 ريال وينتظر الموافقة.",
      todo: ["اعتمد CO-02 أو أعده.", "جهّز تجديد العقود الثلاثة المنتهية.", "حدّث المحتوى المحلي للعقد CT-2026-019."] },
    { n: "عضو اللجنة", w: "التقييم والترسية", c: "sky", icon: "scale", lead: "العروض الجاهزة للتقييم، والتوصيات التي تنتظر توقيعك.",
      title: "المنافسة T-2026-114", time: "11:00", k: ["التقييمات", "5 من 5", "جاهزة للتوصية", "up"], k3: [["العروض", "3"], ["الأعلى", "المورد 07"], ["أعلى درجة", "89"]],
      why: "المورد 07 في المقدمة ماليًا وفنيًا.", attn: "توصية الترسية تنتظر توقيعك.",
      todo: ["وقّع توصية الترسية.", "سجّل أي تحفظ في المحضر.", "أعلن النتيجة للمتنافسين."] },
    { n: "المورد", w: "الدعوات والوثائق", c: "cyan", icon: "store", lead: "الدعوات التي تناسب نشاطك ومنطقتك، والوثائق التي تحتاج تحديثًا.",
      title: "صندوق المورد", time: "08:30", k: ["دعوات جديدة", "3", "هذا الأسبوع", "up"], k3: [["إبداء اهتمام", "2"], ["طلب معلومات", "1"], ["منافسات", "1"]],
      why: "نشاطك ومنطقتك يطابقان طلبَي إبداء اهتمام جديدين.", attn: "شهادة الزكاة لديك تنتهي خلال 9 أيام.",
      todo: ["رُد على طلب إبداء الاهتمام لصيانة المرافق.", "ارفع شهادة الزكاة الجديدة.", "وقّع اتفاقية السرية للمنافسة T-2026-121."] }
  ] : [
    { n: "Procurement lead", w: "Savings, cycle, decisions", c: "mint", icon: "briefcase", lead: "Savings, cycle time and the decisions waiting on the procurement lead.",
      title: "Procurement overview", time: "08:00", k: ["Savings this year", "24%", "+6 pts vs last year", "up"], k3: [["Active tenders", "18"], ["Avg cycle", "21 days"], ["Open requests", "37"]],
      why: "Savings rose as more requests started with an expression of interest.", attn: "PR-0418 (SAR 6.2M) has waited for the committee for 3 days.",
      todo: ["Set the committee date for PR-0418.", "Review two contracts with change orders.", "Facilities has committed 68% of its budget."] },
    { n: "Finance", w: "Budget and commitments", c: "lime", icon: "landmark", lead: "What is committed, what is free, and which line is running out.",
      title: "Budget position", time: "08:00", k: ["Committed", "SAR 14.6M", "33% of the 2026 plan", "up"], k3: [["Plan", "SAR 44.5M"], ["Awarded", "SAR 9.2M"], ["Free", "SAR 29.9M"]],
      why: "Consulting has used 74% of its line with half the year left.", attn: "Marketing raised a request with no funded budget line.",
      todo: ["Fund or reject PR-0427.", "Move SAR 300K from IT to Consulting if approved.", "Match awarded contracts to ERP commitments."] },
    { n: "Department head", w: "Your department's requests", c: "orange", icon: "building-2", lead: "Your department's requests, what waits for you, and what is left in your budget.",
      title: "Facilities requests", time: "09:00", k: ["Waiting for you", "4", "2 over 3 days", "dn"], k3: [["Approved", "11"], ["In tender", "3"], ["Budget left", "SAR 4.8M"]],
      why: "Two requests need your approval before they can be tendered.", attn: "PR-0423 for HVAC spare parts has waited 2 days.",
      todo: ["Approve PR-0423.", "Add specs to the cleaning services request.", "Check progress on CT-2026-031 (60%)."] },
    { n: "Contracts", w: "Phases and change orders", c: "pink", icon: "file-pen-line", lead: "Active contracts, late phases and change orders waiting for a decision.",
      title: "Contract tracker", time: "10:00", k: ["Active contracts", "26", "3 end this quarter", "up"], k3: [["Change orders", "4"], ["Local content", "41%"], ["Late phases", "1"]],
      why: "One execution phase on CT-2026-031 slipped a week.", attn: "CO-02 adds SAR 240,000 and waits for approval.",
      todo: ["Approve or return CO-02.", "Prepare renewals for the 3 contracts ending.", "Update local content for CT-2026-019."] },
    { n: "Committee member", w: "Scoring and award", c: "sky", icon: "scale", lead: "Offers ready to score and award recommendations waiting for your signature.",
      title: "Tender T-2026-114", time: "11:00", k: ["Scores in", "5 of 5", "ready to recommend", "up"], k3: [["Offers", "3"], ["Leading", "Vendor 07"], ["Top score", "89"]],
      why: "Vendor 07 leads on both financial and technical scores.", attn: "The award recommendation needs your signature.",
      todo: ["Sign the award recommendation.", "Note any dissent in the record.", "Release the result to bidders."] },
    { n: "Supplier", w: "Invitations and documents", c: "cyan", icon: "store", lead: "Invitations that match your activity and region, and documents that need renewing.",
      title: "Supplier inbox", time: "08:30", k: ["New invitations", "3", "this week", "up"], k3: [["EOIs", "2"], ["RFIs", "1"], ["Tenders", "1"]],
      why: "Your activity and region match two new expressions of interest.", attn: "Your Zakat certificate expires in 9 days.",
      todo: ["Reply to the facilities maintenance EOI.", "Upload the new Zakat certificate.", "Sign the NDA for T-2026-121."] }
  ];
  var pl = $("#people"), body = $("#phBody"), timer = null;
  function briefHTML(p) {
    return '<div class="msg-wrap"><div class="msg"><div class="t"><span>' + esc(p.title) + "</span><small>" + p.time + "</small></div>" +
      '<div class="kpi"><small>' + esc(p.k[0]) + '</small><div class="v"><b>' + esc(p.k[1]) + '</b><span class="delta ' + p.k[3] + '">' + (p.k[3] === "dn" ? "↘ " : "↗ ") + esc(p.k[2]) + "</span></div></div>" +
      '<div class="k3">' + p.k3.map(function (k) { return "<div><small>" + esc(k[0]) + "</small><b>" + esc(k[1]) + "</b></div>"; }).join("") + "</div>" +
      "<h5>" + T("Why", "السبب") + "</h5><p>" + esc(p.why) + '</p><div class="attn"><b>' + T("Needs attention", "يحتاج انتباهك") + "</b>" + esc(p.attn) + "</div>" +
      "<h5>" + T("3 things to do today", "3 أمور اليوم") + "</h5><ol>" + p.todo.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ol>" +
      '<p class="open">' + T("Sample organisation · <b>Open in VendorHub</b>", "جهة توضيحية · <b>افتح في ڤيندور هب</b>") + "</p></div></div>";
  }
  function showPerson(i, focus) {
    var p = PEOPLE[i];
    $$(".person", pl).forEach(function (b, j) { b.setAttribute("aria-selected", String(j === i)); b.tabIndex = j === i ? 0 : -1; if (j === i && focus) b.focus(); });
    $("#briefLead").textContent = p.lead;
    clearTimeout(timer);
    if (reduce) { body.innerHTML = briefHTML(p); body.firstChild.classList.add("show"); return; }
    body.innerHTML = '<div class="typing" aria-label="' + T("Loading", "جارٍ التحميل") + '"><span></span><span></span><span></span></div>';
    timer = setTimeout(function () {
      body.innerHTML = briefHTML(p);
      requestAnimationFrame(function () { requestAnimationFrame(function () { body.firstChild.classList.add("show"); }); });
    }, 900);
  }
  if (pl) {
    pl.innerHTML = PEOPLE.map(function (p) {
      return '<button class="person" type="button" role="tab" aria-controls="phBody" style="--c:var(--' + p.c + ')"><span class="tile c-' + p.c + '">' + ic(p.icon) + "</span><span><b>" + esc(p.n) + "</b><small>" + esc(p.w) + "</small></span></button>";
    }).join("");
    $$(".person", pl).forEach(function (b, i) {
      b.addEventListener("click", function () { showPerson(i); });
      b.addEventListener("keydown", function (e) {
        var n = PEOPLE.length, nx = RTL ? "ArrowLeft" : "ArrowRight", pv = RTL ? "ArrowRight" : "ArrowLeft";
        if (e.key === "ArrowDown" || e.key === nx) { e.preventDefault(); showPerson((i + 1) % n, true); }
        if (e.key === "ArrowUp" || e.key === pv) { e.preventDefault(); showPerson((i - 1 + n) % n, true); }
      });
    });
    showPerson(0);
  }
})();
