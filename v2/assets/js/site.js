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
      ask: "شهادة الزكاة للمورد ب تنتهي خلال 9 أيام. نطلب منه رفع الجديدة؟", done: "أُرسل الطلب للمورد ب." },
    { id: "requests", name: "طلبات الشراء", sub: "توجيه حسب مصفوفة الصلاحيات", c: "orange", icon: "file-text", when: "الوحدة 03",
      reads: [["building-2", "الإدارات"], ["wallet", "بنود الميزانية"]], rule: "وجّه كل طلب حسب الإدارة ومنشئ الطلب والقيمة.", tools: ["أنواع الطلبات", "مصفوفة الصلاحيات", "الموافقات"],
      guard: "لا يتخطى أي طلب معتمِدًا مطلوبًا.", dec: "Approve", time: "10:40",
      ask: "PR-0421: أجهزة لابتوب لـ 40 موظفًا بقيمة 280,000 ريال، ضمن صلاحيتك. هل توافق؟", done: "تمت الموافقة وأُحيل للتوريد." },
    { id: "tenders", name: "المنافسات", sub: "لجان وتقييم وتوثيق لكل قرار", c: "pink", icon: "scale", when: "الوحدة 04",
      reads: [["file-check", "العروض"], ["users", "اللجنة"]], rule: "قيّم العروض وفق معايير فنية ومالية ومعايير الجودة.", tools: ["التقييم", "اللجنة", "الترسية"],
      guard: "الترسية تحتاج تقييم كل أعضاء اللجنة.", dec: "Approve", time: "12:05",
      ask: "T-2026-114: قيّم 5 من 5 أعضاء، والمورد أ في المقدمة بـ 89. هل توصي بالترسية؟", done: "سُجّلت توصية الترسية." },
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
      ask: "Vendor B's Zakat certificate expires in 9 days. Ask them to upload the new one?", done: "Request sent to Vendor B." },
    { id: "requests", name: "Purchase Requests", sub: "Routed by your authority matrix", c: "orange", icon: "file-text", when: "Module 03",
      reads: [["building-2", "Departments"], ["wallet", "Budget lines"]], rule: "Route each request by department, requester and value.", tools: ["Request types", "Authority matrix", "Approvals"],
      guard: "No request skips a required approver.", dec: "Approve", time: "10:40",
      ask: "PR-0421: laptops for 40 staff, SAR 280,000, within your limit. Approve?", done: "Approved and sent to sourcing." },
    { id: "tenders", name: "Tendering", sub: "Committees, scoring, every decision on record", c: "pink", icon: "scale", when: "Module 04",
      reads: [["file-check", "Offers"], ["users", "Committee"]], rule: "Score offers on technical, financial and quality criteria.", tools: ["Scoring", "Committee", "Award"],
      guard: "An award needs every committee score.", dec: "Approve", time: "12:05",
      ask: "T-2026-114: 5 of 5 members scored. Vendor A leads with 89. Recommend the award?", done: "Award recommendation recorded." },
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
    var DIC = { Route: "send", Approve: "check", Alert: "bell" }; $$("#decides .pill").forEach(function (p) { var d = p.getAttribute("data-d"); p.innerHTML = ic(DIC[d]) + DEC[d]; });
    var mt = $("#ask .meta"); if (mt) mt.insertAdjacentHTML("beforeend", '<span class="via">' + T("synced to", "متزامن مع") + ' <img src="' + P + 'assets/icons/sap.svg" alt="SAP"><img src="' + P + 'assets/icons/oracle.svg" alt="Oracle"><img src="' + P + 'assets/icons/odoo.svg" alt="Odoo"></span>');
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

  /* ---------- vendors: an interactive library ---------- */
  var VCATS = [
    { ab: "CT", bg: "#1d5791", ic: "hard-hat", n: T("Contracting", "المقاولات"), cnt: "1,240", no: T("A", "أ"), city: T("Riyadh", "الرياض"), cr: "1101 •••• 42", zk: "3021 •••• 59", lc: 62, sc: [93, 90, 94, 91] },
    { ab: "FM", bg: "#0e7c86", ic: "building-2", n: T("Facilities", "المرافق"), cnt: "860", no: T("B", "ب"), city: T("Jeddah", "جدة"), cr: "1104 •••• 18", zk: "3047 •••• 35", lc: 71, sc: [88, 90, 91, 87] },
    { ab: "IT", bg: "#6b4bd1", ic: "laptop", n: T("IT services", "الخدمات التقنية"), cnt: "710", no: T("C", "ج"), city: T("Riyadh", "الرياض"), cr: "1107 •••• 77", zk: "3015 •••• 94", lc: 48, sc: [95, 84, 89, 93] },
    { ab: "CS", bg: "#c2583a", ic: "briefcase", n: T("Consulting", "الاستشارات"), cnt: "640", no: T("D", "د"), city: T("Dammam", "الدمام"), cr: "1109 •••• 09", zk: "3062 •••• 26", lc: 55, sc: [90, 86, 92, 88] },
    { ab: "LG", bg: "#2c6e57", ic: "truck", n: T("Logistics", "الخدمات اللوجستية"), cnt: "520", no: T("E", "هـ"), city: T("Jeddah", "جدة"), cr: "1112 •••• 63", zk: "3038 •••• 80", lc: 66, sc: [86, 91, 95, 85] },
    { ab: "SP", bg: "#8a6d12", ic: "package", n: T("Supplies", "التوريدات"), cnt: "1,980", no: T("F", "و"), city: T("Riyadh", "الرياض"), cr: "1115 •••• 35", zk: "3054 •••• 52", lc: 74, sc: [84, 89, 93, 86] }
  ];
  var VTABS = [["layers", T("Categories", "التصنيفات")], ["users", T("Vendors", "الموردون")], ["file-check", T("Documents", "الوثائق")], ["badge-check", T("Evaluations", "التقييمات")]];
  var vs = { tab: 0, cat: 0, hint: true }, libSide = $("#libSide"), libMain = $("#libMain");
  function sheet(tag, c) { return '<span class="sheet" style="--c:var(--' + c + ')"><span class="fold"></span><em>' + tag + "</em><i></i><i></i><i></i></span>"; }
  function vbar(v) {
    return '<div class="lib-bar"><div class="who"><span class="av" style="background:' + v.bg + '">' + v.no + "</span><div><b>" + T("Vendor ", "المورد ") + v.no + "</b><small>" + esc(v.n) + " · " + esc(v.city) + " · " + T("Etimad registered", "مسجّل في اعتماد") + '</small></div></div></div>';
  }
  function vDocs(v) {
    var D = [
      ["CR", "sky", T("Commercial registration", "السجل التجاري"), '<bdo dir="ltr">' + v.cr + "</bdo>", T("Ministry of Commerce", "وزارة التجارة"), T("Valid until", "سارٍ حتى"), T("Mar 2027", "مارس 2027"), 72],
      ["ZATCA", "lime", T("Zakat certificate", "شهادة الزكاة"), '<bdo dir="ltr">' + v.zk + "</bdo>", T("ZATCA", "هيئة الزكاة والضريبة والجمارك"), T("Valid until", "سارية حتى"), T("Apr 2027", "أبريل 2027"), 80],
      ["FS", "orange", T("Financial statements", "القوائم المالية"), T("Audited · Financial year 2026", "مدققة · السنة المالية 2026"), T("External auditor", "مراجع خارجي"), T("Next update", "التحديث القادم"), T("FY 2027", "السنة المالية 2027"), 58]
    ];
    return '<div class="dgrid">' + D.map(function (d, i) {
      return '<article class="dcard" tabindex="0" role="button" aria-expanded="false" style="--c:var(--' + d[1] + ");--n:" + i + '">' +
        '<div class="dtop">' + sheet(d[0], d[1]) + '<span class="stamp">' + ic("check") + T("Verified", "موثّقة") + '</span><span class="beam" aria-hidden="true"></span></div>' +
        "<b>" + d[2] + "</b><small>" + d[3] + "</small>" +
        '<ul class="chk"><li>' + ic("check") + T("Issuer: ", "الجهة: ") + d[4] + "</li><li>" + ic("check") + T("Number matches the vendor", "الرقم يطابق المورد") + "</li><li>" + ic("check") + d[5] + " " + d[6] + "</li></ul>" +
        '<div class="valid"><span>' + d[5] + "</span><b>" + d[6] + '</b></div><div class="life" aria-hidden="true"><i style="--v:' + d[7] + '"></i></div>' +
        '<span class="more">' + T("Tap to see the checks", "اضغط لرؤية التحقق") + "</span></article>";
    }).join("") + "</div>";
  }
  function vChips() {
    return '<div class="chips" role="group" aria-label="' + T("Pick a vendor", "اختر موردًا") + '">' + VCATS.map(function (c, i) { return '<button type="button" class="chip vchip' + (i === vs.cat ? " on" : "") + '" data-cat="' + i + '" aria-pressed="' + (i === vs.cat) + '"><span class="dot" style="background:' + c.bg + '"></span>' + T("Vendor ", "المورد ") + c.no + "</button>"; }).join("") + '<span class="chip more">' + T("+7,000 vendors", "+7,000 مورد") + "</span></div>";
  }
  function vRender(anim) {
    var v = VCATS[vs.cat], h = "";
    $$(".it", libSide).forEach(function (b, j) { b.classList.toggle("on", j === vs.tab); b.setAttribute("aria-selected", String(j === vs.tab)); });
    if (vs.tab === 1) h = vChips() + vbar(v) + vDocs(v);
    if (vs.tab === 0) h = '<p class="lib-h">' + T("Pick a category to see its vendors", "اختر تصنيفًا لترى موردِيه") + '</p><div class="cgrid">' + VCATS.map(function (c, i) {
      return '<button type="button" class="ctile' + (i === 0 && vs.hint ? " hint" : "") + '" data-cat="' + i + '" style="--bg:' + c.bg + '">' + (i === 0 && vs.hint ? '<span class="tap">' + ic("mouse-pointer-click") + T("Click to see its vendors", "اضغط لترى موردِيه") + "</span>" : "") + '<span class="ci">' + ic(c.ic) + "</span><b>" + esc(c.n) + '</b><small><span class="mono">' + c.cnt + "</span> " + T("qualified vendors", "مورد مؤهل") + "</small>" + ic("arrow-right", "go") + "</button>";
    }).join("") + "</div>";
    if (vs.tab === 2) {
      var R = [["CR", "sky", T("Commercial registration", "السجل التجاري"), T("Ministry of Commerce", "وزارة التجارة"), "ok", T("Valid · Mar 2027", "سارٍ · مارس 2027")],
        ["ZATCA", "lime", T("Zakat certificate", "شهادة الزكاة"), "ZATCA", "ok", T("Valid · Apr 2027", "سارية · أبريل 2027")],
        ["VAT", "cyan", T("VAT registration", "شهادة ضريبة القيمة المضافة"), "ZATCA", "ok", T("Active", "نشطة")],
        ["GOSI", "orange", T("GOSI certificate", "شهادة التأمينات الاجتماعية"), "GOSI", "warn", T("Expires in 9 days", "تنتهي خلال 9 أيام")],
        ["HRSD", "pink", T("Saudization (Nitaqat)", "شهادة السعودة (نطاقات)"), T("Ministry of HR", "وزارة الموارد البشرية"), "ok", T("Valid", "سارية")],
        ["FS", "sun", T("Audited financial statements", "القوائم المالية المدققة"), T("External auditor", "مراجع خارجي"), "scan", T("Checking upload…", "جارٍ فحص الملف…")]];
      h = '<p class="lib-h"><b>' + T("Prerequisite documents", "وثائق التأهيل المسبق") + "</b> · " + T("Vendor ", "المورد ") + v.no + " · " + T("checked before any invitation", "تُفحص قبل أي دعوة") + '</p><div class="dlist">' + R.map(function (r, i) {
        return '<button type="button" class="drow ' + r[4] + '" style="--n:' + i + '">' + sheet(r[0], r[1]) + '<span class="dn"><b>' + r[2] + "</b><small>" + r[3] + '</small></span><span class="dst">' + (r[4] === "warn" ? ic("triangle-alert") : r[4] === "scan" ? '<span class="spin"></span>' : ic("check")) + "<span>" + r[5] + '</span></span><span class="dx">' + T("Checked against the issuer · alert 30 days before expiry", "مُطابقة مع الجهة المصدرة · تنبيه قبل الانتهاء بـ 30 يومًا") + "</span></button>";
      }).join("") + "</div>";
    }
    if (vs.tab === 3) {
      var L = [T("Technical", "فني"), T("Financial", "مالي"), T("Delivery on time", "الالتزام بالمواعيد"), T("Quality", "الجودة")];
      h = vbar(v) + '<div class="eval"><div class="ev-score"><b class="mono">' + (v.sc.reduce(function (a, b) { return a + b; }, 0) / 80).toFixed(1) + '</b><small>/ 5</small><span class="stars">★★★★★</span><span>' + T("Overall score", "التقييم العام") + '</span></div><div class="ev-bars">' +
        L.map(function (l, i) { return '<div class="evb" style="--v:' + v.sc[i] + ";--n:" + i + '"><span>' + l + '</span><i></i><b class="mono">' + v.sc[i] + "</b></div>"; }).join("") +
        '<div class="evb lc" style="--v:' + v.lc + ';--n:4"><span>' + T("Local content", "المحتوى المحلي") + '</span><i></i><b class="mono">' + v.lc + "%</b></div></div></div>" +
        '<p class="ev-foot">' + ic("history") + T("14 past contracts · last evaluated Nov 2026", "14 عقدًا سابقًا · آخر تقييم نوفمبر 2026") + "</p>";
    }
    libMain.innerHTML = '<div class="lib-pane' + (anim ? " in" : "") + '">' + h + "</div>";
    if (vs.tab === 2) setTimeout(function () { var s = $(".drow.scan", libMain); if (s) { s.className = "drow ok"; $(".dst", s).innerHTML = ic("check") + "<span>" + T("Verified · FY 2026", "موثّقة · السنة المالية 2026") + "</span>"; } }, 2200);
  }
  if (libSide && libMain) {
    libSide.innerHTML = VTABS.map(function (t, i) { return '<button type="button" role="tab" class="it" data-tab="' + i + '">' + ic(t[0]) + t[1] + "</button>"; }).join("");
    libSide.addEventListener("click", function (e) { var b = e.target.closest(".it"); if (!b) return; vs.tab = +b.getAttribute("data-tab"); if (vs.tab) vs.hint = false; vRender(true); });
    libMain.addEventListener("click", function (e) {
      var c = e.target.closest("[data-cat]"); if (c) { vs.cat = +c.getAttribute("data-cat"); vs.tab = 1; vs.hint = false; vRender(true); return; }
      var d = e.target.closest(".dcard, .drow"); if (d) { var o = d.classList.toggle("open"); d.setAttribute("aria-expanded", String(o)); }
    });
    libMain.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("dcard")) { e.preventDefault(); e.target.click(); } });
    vRender(false);
  }

  /* ---------- budget: one card, four numbers, a column chart, a typed brief ---------- */
  var bud = $("#bud");
  if (bud) {
    var BK = [["wallet", "mint", T("Approved budget", "الميزانية المعتمدة"), 15000000, T("budget line FM-04", "بند الميزانية FM-04")],
      ["file-pen-line", "coral", T("Committed", "الملتزم به"), 10240000, T("68% of the budget", "68% من الميزانية")],
      ["banknote", "cyan", T("Estimated", "التقديري"), 8000000, T("this year's tenders", "منافسات هذا العام")],
      ["vault", "lime", T("Kept in the plan", "ما عاد للخطة"), 2000000, T("25% saved through competition", "وفر 25% بالمنافسة")]];
    var BC = [[T("Approved", "المعتمد"), "wallet", "mint", 0, 100, T("15M", "15 م")], [T("Contracts", "العقود"), "file-pen-line", "coral", 60, 40, T("−6M", "−6 م")],
      [T("Open tenders", "منافسات قائمة"), "scale", "pink", 43, 17, T("−2.6M", "−2.6 م")], [T("Requests", "طلبات"), "file-text", "orange", 34, 9, T("−1.4M", "−1.4 م")],
      [T("Change orders", "أوامر تغيير"), "refresh-cw", "sun", 32, 2, T("−0.24M", "−0.24 م")], [T("Still free", "المتبقي"), "piggy-bank", "lime", 0, 32, T("4.76M", "4.76 م")]];
    var brief = T("68% of the Facilities budget is committed by mid-year. SAR 2.6M sits in open tenders until award: reserved, not spent. PR-0418 is over SAR 5M, so it goes to the committee. At this pace FM-04 runs out in Q4. Move SAR 300K from IT-02 or delay one tender.",
      "التزمت إدارة المرافق بـ 68% من ميزانيتها في منتصف العام. 2.6 مليون ريال محجوزة في منافسات قائمة حتى الترسية، فهي محجوزة لا مصروفة. الطلب PR-0418 يتجاوز 5 ملايين فيذهب للجنة. بهذا المعدل ينفد البند FM-04 في الربع الرابع. انقل 300 ألف من IT-02 أو أجّل منافسة واحدة.");
    bud.innerHTML = '<div class="panel-top"><h3>' + ic("receipt") + T("Facilities budget", "ميزانية المرافق") + " <small>2026</small></h3><span class=\"sample\">" + ic("flask-conical") + T("Sample data", "بيانات توضيحية") + "</span></div>" +
      '<div class="bk">' + BK.map(function (k) { return '<div class="bk-i" style="--c:var(--' + k[1] + ')"><span class="tile c-' + k[1] + '">' + ic(k[0]) + "</span><small>" + k[2] + '</small><b class="mono" data-count="' + k[3] + '" data-prefix="' + T("SAR ", "") + '" data-suffix="' + T("", " ر.س") + '">' + T("SAR ", "") + fmt(k[3]) + T("", " ر.س") + "</b><em>" + k[4] + "</em></div>"; }).join("") + "</div>" +
      '<div class="bc"><div class="bc-grid" aria-hidden="true"><span>15M</span><span>10M</span><span>5M</span><span>0</span></div><div class="bc-cols">' +
      BC.map(function (c, i) { return '<div class="bcol" style="--c:var(--' + c[2] + ");--s:" + c[3] + ";--w:" + c[4] + ";--n:" + i + '"><div class="trk"><i></i><span class="amt mono">' + c[5] + '</span></div><div class="lab"><span class="tile c-' + c[2] + '">' + ic(c[1]) + "</span><small>" + c[0] + "</small></div></div>"; }).join("") + "</div></div>" +
      '<div class="bb"><span class="ai">' + ic("sparkles") + T("Budget brief", "ملخص الميزانية") + " · AI</span><p id=\"bbText\"></p></div>";
    var bbt = $("#bbText");
    onView(bud, function () {
      bud.classList.add("go"); $$("[data-count]", bud).forEach(count);
      if (reduce) { bbt.textContent = brief; return; }
      var k = 0, car = '<span class="caret"></span>';
      (function tw() { k += 2; bbt.innerHTML = esc(brief.slice(0, k)) + (k < brief.length ? car : ""); if (k < brief.length) setTimeout(tw, 22); })();
    }, 0.25);
  }

  /* ---------- purchase requests: PR -> approval -> sourcing -> PO -> GRN -> 3-way match ---------- */
  var p2p = $("#p2p");
  if (p2p) {
    var ERP = '<span class="erps"><img src="' + P + 'assets/icons/sap.svg" alt="SAP"><img src="' + P + 'assets/icons/oracle.svg" alt="Oracle"><img src="' + P + 'assets/icons/odoo.svg" alt="Odoo"></span>';
    var row = function (a, b, cls) { return '<div class="vr' + (cls ? " " + cls : "") + '"><span>' + a + "</span><b>" + b + "</b></div>"; };
    var ST = [
      { ic: "file-text", c: "mint", n: T("Purchase request", "طلب الشراء"), ab: "PR",
        d: T("Facilities asks for HVAC spare parts. Before it is sent, VendorHub checks budget line FM-07 and reserves the amount.", "تطلب إدارة المرافق قطع غيار تكييف. قبل الإرسال يتحقق ڤيندور هب من البند FM-07 ويحجز المبلغ."),
        a: [T("Budget line checked before submit", "فحص بند الميزانية قبل الإرسال"), T("Duplicate requests flagged", "تنبيه على الطلبات المكررة"), T("Routed by value and department", "توجيه حسب القيمة والإدارة")],
        v: '<div class="vh"><span class="tile c-mint">' + ic("file-text") + '</span><b dir="ltr">PR-0423</b><span class="st">' + T("Submitted", "مُرسل") + "</span></div>" + row(T("Item", "الصنف"), T("HVAC spare parts × 40", "قطع غيار تكييف × 40")) + row(T("Department", "الإدارة"), T("Facilities", "المرافق")) + row(T("Value", "القيمة"), T("SAR 95,000", "95,000 ر.س")) + row(T("Budget line", "بند الميزانية"), "FM-07 " + ic("check")) + '<div class="vok">' + ic("check") + T("SAR 95,000 reserved on FM-07", "حُجز 95,000 ر.س على البند FM-07") + "</div>" },
      { ic: "users", c: "orange", n: T("Approval", "الموافقة"), ab: T("Authority matrix", "مصفوفة الصلاحيات"),
        d: T("SAR 95,000 is under SAR 500K, so the department head approves. Higher values climb the matrix on their own.", "95,000 ريال أقل من 500 ألف، فيعتمدها مدير الإدارة. القيم الأعلى تصعد في المصفوفة تلقائيًا."),
        a: [T("Approver picked by value and department", "اختيار المعتمد حسب القيمة والإدارة"), T("Reminder after 48 hours", "تذكير بعد 48 ساعة"), T("Every decision on record", "كل قرار موثّق")],
        v: '<div class="ladder">' + [[T("Department head", "مدير الإدارة"), T("up to SAR 500K", "حتى 500 ألف"), "building-2", 1], [T("Procurement director", "مدير المشتريات"), T("up to SAR 5M", "حتى 5 ملايين"), "briefcase", 0], [T("Procurement committee", "لجنة المشتريات"), T("over SAR 5M", "أكثر من 5 ملايين"), "users", 0]].map(function (r) {
          return '<div class="rung' + (r[3] ? " hit" : "") + '"><span class="tile c-' + (r[3] ? "orange" : "sky") + '">' + ic(r[2]) + "</span><span><b>" + r[0] + "</b><small>" + r[1] + "</small></span>" + (r[3] ? '<span class="marker" dir="ltr">PR-0423 · 95K</span>' : "") + "</div>"; }).join("") + '</div><div class="vok">' + ic("check") + T("Approved by the department head · 09:14", "اعتمدها مدير الإدارة · 09:14") + "</div>" },
      { ic: "send", c: "sky", n: T("Sourcing", "الطرح"), ab: T("EOI · RFQ · Tender", "إبداء اهتمام · عروض أسعار · منافسة"),
        d: T("The request goes to qualified local vendors that match the activity and region. Offers come back side by side.", "يُرسل الطلب لموردين محليين مؤهلين يطابقون النشاط والمنطقة، وتصل العروض جنبًا إلى جنب."),
        a: [T("Vendors matched by activity, region and local content", "مطابقة الموردين بالنشاط والمنطقة والمحتوى المحلي"), T("Offers compared line by line", "مقارنة العروض بندًا بندًا"), T("Committee scoring when the value needs it", "تقييم اللجنة حين تتطلب القيمة ذلك")],
        v: '<div class="vh"><span class="tile c-sky">' + ic("send") + "</span><b>" + T("RFQ sent to 18 matched vendors", "طلب عروض أُرسل إلى 18 موردًا مطابقًا") + '</b><span class="st">' + T("7 offers", "7 عروض") + "</span></div>" +
          [[T("A", "أ"), "#1d5791", T("SAR 88,400", "88,400 ر.س"), 94, 1], [T("B", "ب"), "#0e7c86", T("SAR 91,200", "91,200 ر.س"), 86, 0], [T("D", "د"), "#c2583a", T("SAR 96,000", "96,000 ر.س"), 79, 0]].map(function (o) {
            return '<div class="offer' + (o[4] ? " best" : "") + '" style="--v:' + o[3] + '"><span class="av" style="background:' + o[1] + '">' + o[0] + "</span><span>" + T("Vendor ", "المورد ") + o[0] + '</span><i></i><b class="mono">' + o[2] + "</b>" + (o[4] ? '<em>' + T("Best value", "الأفضل") + "</em>" : "") + "</div>"; }).join("") },
      { ic: "file-check", c: "pink", n: T("Purchase order", "أمر الشراء"), ab: "PO",
        d: T("The awarded offer becomes PO-2026-0311 and is pushed to your ERP with its budget line.", "يتحول العرض المُرسى إلى أمر الشراء PO-2026-0311 ويُرسل إلى نظام ERP مع بند الميزانية."),
        a: [T("PO built from the awarded offer", "إنشاء أمر الشراء من العرض المُرسى"), T("Sent to SAP, Oracle or Odoo", "إرساله إلى SAP أو Oracle أو Odoo"), T("Supplier notified in VendorHub", "إشعار المورد داخل ڤيندور هب")],
        v: '<div class="vh"><span class="tile c-pink">' + ic("file-check") + '</span><b dir="ltr">PO-2026-0311</b><span class="st">' + T("Issued", "صادر") + "</span></div>" + row(T("Supplier", "المورد"), T("Vendor A", "المورد أ")) + row(T("Lines", "البنود"), T("40 × HVAC spare parts", "40 × قطع غيار تكييف")) + row(T("Total", "الإجمالي"), T("SAR 88,400", "88,400 ر.س")) +
          '<div class="sync"><span class="vh-mk">' + '<svg viewBox="0 0 32 32" aria-hidden="true"><use href="#mark"/></svg>' + '</span><span class="wire"><i></i></span>' + ERP + '</div><div class="vok">' + ic("check") + T("Synced to your ERP", "تمت المزامنة مع نظام ERP") + "</div>" },
      { ic: "package", c: "lime", n: T("Goods receipt", "الاستلام"), ab: "GRN",
        d: T("The warehouse records 40 of 40 items against the PO lines. Partial deliveries stay open.", "يسجّل المستودع استلام 40 من 40 قطعة على بنود أمر الشراء، والتسليم الجزئي يبقى مفتوحًا."),
        a: [T("Receipt recorded against PO lines", "تسجيل الاستلام على بنود الأمر"), T("Partial deliveries tracked", "متابعة التسليم الجزئي"), T("Quality notes attached to the receipt", "إرفاق ملاحظات الجودة")],
        v: '<div class="vh"><span class="tile c-lime">' + ic("package") + '</span><b dir="ltr">GRN-0188</b><span class="st">' + T("Warehouse 2", "المستودع 2") + "</span></div>" +
          [[T("Compressor parts", "قطع الضواغط"), 24], [T("Filters", "الفلاتر"), 16]].map(function (g) { return '<div class="grn"><span>' + g[0] + '</span><i style="--v:100"></i><b class="mono">' + g[1] + " / " + g[1] + "</b></div>"; }).join("") + '<div class="vok">' + ic("check") + T("40 of 40 received · 14 Dec", "استُلمت 40 من 40 · 14 ديسمبر") + "</div>" },
      { ic: "badge-check", c: "cyan", n: T("3-way match", "المطابقة الثلاثية"), ab: T("PO · GRN · Invoice", "الأمر · الاستلام · الفاتورة"),
        d: T("Quantity, unit price and total are compared across the PO, the receipt and the supplier's invoice. A match is posted to your ERP.", "تُقارن الكمية وسعر الوحدة والإجمالي بين أمر الشراء والاستلام وفاتورة المورد، والمطابق يُرحّل إلى نظام ERP."),
        a: [T("Line-by-line check, no manual matching", "فحص بندًا بندًا دون مطابقة يدوية"), T("Matches posted to your ERP automatically", "ترحيل المطابق إلى ERP تلقائيًا"), T("Exceptions go to the buyer with the reason", "الاستثناءات تذهب للمشتري مع السبب")],
        v: '<table class="m3"><thead><tr><th></th><th>PO</th><th>GRN</th><th>' + T("Invoice", "الفاتورة") + "</th></tr></thead><tbody>" +
          [[T("Quantity", "الكمية"), "40", "40", "40"], [T("Unit price", "سعر الوحدة"), "2,210", "—", "2,210"], [T("Total (SAR)", "الإجمالي (ر.س)"), "88,400", "—", "88,400"]].map(function (r, i) { return '<tr style="--n:' + i + '"><td>' + r[0] + '</td><td class="mono">' + r[1] + '</td><td class="mono">' + r[2] + '</td><td class="mono">' + r[3] + ic("check", "ok") + "</td></tr>"; }).join("") +
          '</tbody></table><div class="vok">' + ic("check") + T("Matched · posted to your ERP", "مطابقة · رُحّلت إلى نظام ERP") + ERP + "</div>" }
    ];
    p2p.innerHTML = '<div class="pp-steps" role="tablist" aria-label="' + T("Procurement cycle", "دورة المشتريات") + '"><span class="pp-line" aria-hidden="true"><i></i></span>' +
      ST.map(function (s, i) { return '<button type="button" role="tab" class="pp-step" style="--c:var(--' + s.c + ')"><span class="pp-dot">' + ic(s.ic) + '</span><b>' + s.n + "</b><small>" + s.ab + "</small></button>"; }).join("") +
      '</div><div class="pp-body" role="tabpanel" aria-live="polite"></div>';
    var ppb = $(".pp-body", p2p), ppi = 0, ppAuto = null;
    function ppShow(i, user) {
      ppi = i; var s = ST[i];
      $$(".pp-step", p2p).forEach(function (b, j) { b.classList.toggle("on", j === i); b.classList.toggle("done", j < i); b.setAttribute("aria-selected", String(j === i)); });
      p2p.style.setProperty("--p", (i / (ST.length - 1)).toFixed(3));
      ppb.innerHTML = '<div class="pp-txt"><span class="pp-n">' + T("Step ", "الخطوة ") + (i + 1) + " / " + ST.length + '</span><h3><span class="tile c-' + s.c + '">' + ic(s.ic) + "</span>" + s.n + " <small>" + s.ab + "</small></h3><p>" + s.d + '</p><p class="pp-ah">' + ic("zap") + T("What VendorHub automates", "ما يؤتمته ڤيندور هب") + '</p><ul class="pp-auto">' + s.a.map(function (a) { return "<li>" + ic("check") + a + "</li>"; }).join("") + "</ul>" +
        '<div class="pp-nav"><button type="button" class="btn btn-ghost" data-go="-1"' + (i ? "" : " disabled") + ">" + ic("arrow-right", "back") + T("Back", "السابق") + '</button><button type="button" class="btn btn-primary" data-go="1">' + (i < ST.length - 1 ? T("Next step", "الخطوة التالية") : T("Start again", "من البداية")) + ic("arrow-right", "arrow") + "</button></div></div>" +
        '<div class="pp-vis" style="--c:var(--' + s.c + ')">' + s.v + "</div>";
      if (user) stopAuto();
    }
    function stopAuto() { clearInterval(ppAuto); ppAuto = null; }
    $$(".pp-step", p2p).forEach(function (b, i) { b.addEventListener("click", function () { ppShow(i, true); }); });
    ppb.addEventListener("click", function (e) { var g = e.target.closest("[data-go]"); if (!g) return; ppShow((ppi + +g.getAttribute("data-go") + ST.length) % ST.length, true); });
    ppShow(0);
    if (!reduce && "IntersectionObserver" in window) {
      var stopped = false;
      p2p.addEventListener("pointerdown", function () { stopped = true; stopAuto(); });
      new IntersectionObserver(function (es) {
        if (es[0].isIntersecting && !stopped && !ppAuto) ppAuto = setInterval(function () { ppShow((ppi + 1) % ST.length); }, 5200);
        else if (!es[0].isIntersecting) stopAuto();
      }, { threshold: 0.35 }).observe(p2p);
    }
  }

  /* role views */
  var PEOPLE = AR ? [
    { q: "ما الذي ينتظر قراري اليوم؟", n: "مدير المشتريات", w: "الوفر والدورة والقرارات", c: "mint", icon: "briefcase", lead: "الوفر ومدة الدورة والقرارات التي تنتظر قائد المشتريات.",
      title: "نظرة على المشتريات", time: "08:00", k: ["الوفر هذا العام", "24%", "+6 نقاط عن العام الماضي", "up"], k3: [["منافسات قائمة", "18"], ["متوسط الدورة", "21 يومًا"], ["طلبات مفتوحة", "37"]],
      why: "ارتفع الوفر لأن طلبات أكثر بدأت بإبداء اهتمام.", attn: "الطلب PR-0418 بقيمة 6.2 مليون ريال ينتظر اللجنة منذ 3 أيام.",
      todo: ["حدّد موعد اللجنة للطلب PR-0418.", "راجع عقدين عليهما أوامر تغيير.", "إدارة المرافق التزمت بـ 68% من ميزانيتها."] },
    { q: "أين وصلت ميزانية 2026؟", n: "المالية", w: "الميزانية والالتزامات", c: "lime", icon: "landmark", lead: "ما الملتزم به، وما الحر، وأين يقترب بند من نهايته.",
      title: "موقف الميزانية", time: "08:00", k: ["الملتزم به", "14.6 مليون", "33% من خطة 2026", "up"], k3: [["الخطة", "44.5 مليون"], ["المُرسى", "9.2 مليون"], ["الحر", "29.9 مليون"]],
      why: "بند الاستشارات استُخدم منه 74% وما زال نصف العام.", attn: "إدارة التسويق رفعت طلبًا بلا بند ميزانية ممول.",
      todo: ["موّل الطلب PR-0427 أو ارفضه.", "انقل 300 ألف من التقنية للاستشارات إن اعتُمد.", "طابق العقود المرساة مع التزامات ERP."] },
    { q: "ما الذي ينتظر موافقتي؟", n: "مدير الإدارة", w: "طلبات إدارتك", c: "orange", icon: "building-2", lead: "طلبات إدارتك، وما ينتظر موافقتك، وما بقي في ميزانيتك.",
      title: "طلبات المرافق", time: "09:00", k: ["تنتظرك", "4", "اثنان منذ أكثر من 3 أيام", "dn"], k3: [["معتمدة", "11"], ["في منافسة", "3"], ["المتبقي", "4.8 مليون"]],
      why: "طلبان يحتاجان موافقتك قبل طرحهما.", attn: "الطلب PR-0423 لقطع غيار التكييف ينتظر منذ يومين.",
      todo: ["اعتمد الطلب PR-0423.", "أضف المواصفات لطلب خدمات النظافة.", "تابع تقدم العقد CT-2026-031 (60%)."] },
    { q: "هل يوجد عقد متأخر؟", n: "العقود", w: "المراحل وأوامر التغيير", c: "pink", icon: "file-pen-line", lead: "العقود النشطة، والمراحل المتأخرة، وأوامر التغيير المنتظرة.",
      title: "متابعة العقود", time: "10:00", k: ["عقود نشطة", "26", "3 تنتهي هذا الربع", "up"], k3: [["أوامر تغيير", "4"], ["المحتوى المحلي", "41%"], ["مراحل متأخرة", "1"]],
      why: "مرحلة تنفيذ تأخرت أسبوعًا في العقد CT-2026-031.", attn: "أمر التغيير CO-02 يضيف 240,000 ريال وينتظر الموافقة.",
      todo: ["اعتمد CO-02 أو أعده.", "جهّز تجديد العقود الثلاثة المنتهية.", "حدّث المحتوى المحلي للعقد CT-2026-019."] },
    { q: "هل المنافسة T-2026-114 جاهزة للترسية؟", n: "عضو اللجنة", w: "التقييم والترسية", c: "sky", icon: "scale", lead: "العروض الجاهزة للتقييم، والتوصيات التي تنتظر توقيعك.",
      title: "المنافسة T-2026-114", time: "11:00", k: ["التقييمات", "5 من 5", "جاهزة للتوصية", "up"], k3: [["العروض", "3"], ["الأعلى", "المورد أ"], ["أعلى درجة", "89"]],
      why: "المورد أ في المقدمة ماليًا وفنيًا.", attn: "توصية الترسية تنتظر توقيعك.",
      todo: ["وقّع توصية الترسية.", "سجّل أي تحفظ في المحضر.", "أعلن النتيجة للمتنافسين."] },
    { q: "هل يوجد جديد لشركتي؟", n: "المورد", w: "الدعوات والوثائق", c: "cyan", icon: "store", lead: "الدعوات التي تناسب نشاطك ومنطقتك، والوثائق التي تحتاج تحديثًا.",
      title: "صندوق المورد", time: "08:30", k: ["دعوات جديدة", "3", "هذا الأسبوع", "up"], k3: [["إبداء اهتمام", "2"], ["طلب معلومات", "1"], ["منافسات", "1"]],
      why: "نشاطك ومنطقتك يطابقان طلبَي إبداء اهتمام جديدين.", attn: "شهادة الزكاة لديك تنتهي خلال 9 أيام.",
      todo: ["رُد على طلب إبداء الاهتمام لصيانة المرافق.", "ارفع شهادة الزكاة الجديدة.", "وقّع اتفاقية السرية للمنافسة T-2026-121."] }
  ] : [
    { q: "What needs my decision today?", n: "Procurement lead", w: "Savings, cycle, decisions", c: "mint", icon: "briefcase", lead: "Savings, cycle time and the decisions waiting on the procurement lead.",
      title: "Procurement overview", time: "08:00", k: ["Savings this year", "24%", "+6 pts vs last year", "up"], k3: [["Active tenders", "18"], ["Avg cycle", "21 days"], ["Open requests", "37"]],
      why: "Savings rose as more requests started with an expression of interest.", attn: "PR-0418 (SAR 6.2M) has waited for the committee for 3 days.",
      todo: ["Set the committee date for PR-0418.", "Review two contracts with change orders.", "Facilities has committed 68% of its budget."] },
    { q: "Where does the 2026 budget stand?", n: "Finance", w: "Budget and commitments", c: "lime", icon: "landmark", lead: "What is committed, what is free, and which line is running out.",
      title: "Budget position", time: "08:00", k: ["Committed", "SAR 14.6M", "33% of the 2026 plan", "up"], k3: [["Plan", "SAR 44.5M"], ["Awarded", "SAR 9.2M"], ["Free", "SAR 29.9M"]],
      why: "Consulting has used 74% of its line with half the year left.", attn: "Marketing raised a request with no funded budget line.",
      todo: ["Fund or reject PR-0427.", "Move SAR 300K from IT to Consulting if approved.", "Match awarded contracts to ERP commitments."] },
    { q: "What is waiting for my approval?", n: "Department head", w: "Your department's requests", c: "orange", icon: "building-2", lead: "Your department's requests, what waits for you, and what is left in your budget.",
      title: "Facilities requests", time: "09:00", k: ["Waiting for you", "4", "2 over 3 days", "dn"], k3: [["Approved", "11"], ["In tender", "3"], ["Budget left", "SAR 4.8M"]],
      why: "Two requests need your approval before they can be tendered.", attn: "PR-0423 for HVAC spare parts has waited 2 days.",
      todo: ["Approve PR-0423.", "Add specs to the cleaning services request.", "Check progress on CT-2026-031 (60%)."] },
    { q: "Is any contract running late?", n: "Contracts", w: "Phases and change orders", c: "pink", icon: "file-pen-line", lead: "Active contracts, late phases and change orders waiting for a decision.",
      title: "Contract tracker", time: "10:00", k: ["Active contracts", "26", "3 end this quarter", "up"], k3: [["Change orders", "4"], ["Local content", "41%"], ["Late phases", "1"]],
      why: "One execution phase on CT-2026-031 slipped a week.", attn: "CO-02 adds SAR 240,000 and waits for approval.",
      todo: ["Approve or return CO-02.", "Prepare renewals for the 3 contracts ending.", "Update local content for CT-2026-019."] },
    { q: "Is T-2026-114 ready to award?", n: "Committee member", w: "Scoring and award", c: "sky", icon: "scale", lead: "Offers ready to score and award recommendations waiting for your signature.",
      title: "Tender T-2026-114", time: "11:00", k: ["Scores in", "5 of 5", "ready to recommend", "up"], k3: [["Offers", "3"], ["Leading", "Vendor A"], ["Top score", "89"]],
      why: "Vendor A leads on both financial and technical scores.", attn: "The award recommendation needs your signature.",
      todo: ["Sign the award recommendation.", "Note any dissent in the record.", "Release the result to bidders."] },
    { q: "Anything new for my company?", n: "Supplier", w: "Invitations and documents", c: "cyan", icon: "store", lead: "Invitations that match your activity and region, and documents that need renewing.",
      title: "Supplier inbox", time: "08:30", k: ["New invitations", "3", "this week", "up"], k3: [["EOIs", "2"], ["RFIs", "1"], ["Tenders", "1"]],
      why: "Your activity and region match two new expressions of interest.", attn: "Your Zakat certificate expires in 9 days.",
      todo: ["Reply to the facilities maintenance EOI.", "Upload the new Zakat certificate.", "Sign the NDA for T-2026-121."] }
  ];
  var pl = $("#people"), body = $("#phBody"), timer = null;
  function briefHTML(p) {
    return '<div class="msg"><div class="t"><span>' + esc(p.title) + "</span><small>" + p.time + "</small></div>" +
      '<div class="kpi"><small>' + esc(p.k[0]) + '</small><div class="v"><b>' + esc(p.k[1]) + '</b><span class="delta ' + p.k[3] + '">' + (p.k[3] === "dn" ? "↘ " : "↗ ") + esc(p.k[2]) + "</span></div></div>" +
      '<div class="k3">' + p.k3.map(function (k) { return "<div><small>" + esc(k[0]) + "</small><b>" + esc(k[1]) + "</b></div>"; }).join("") + "</div>" +
      "<h5>" + T("Why", "السبب") + "</h5><p>" + esc(p.why) + '</p><div class="attn"><b>' + T("Needs attention", "يحتاج انتباهك") + "</b><span>" + esc(p.attn) + "</span></div>" +
      "<h5>" + T("3 things to do today", "3 أمور اليوم") + "</h5><ol>" + p.todo.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ol>" +
      '<p class="open"><span>' + T("Sample organisation · ", "جهة توضيحية · ") + "</span><b>" + T("Open in VendorHub", "افتح في ڤيندور هب") + "</b></p></div>";
  }
  var run = 0, phQ = $("#phQ"), qPh = phQ ? phQ.textContent : "";
  function later(id, ms, fn) { setTimeout(function () { if (id === run) fn(); }, ms); }
  function showPerson(i, focus) {
    var p = PEOPLE[i], id = ++run;
    $$(".person", pl).forEach(function (b, j) { b.setAttribute("aria-selected", String(j === i)); b.tabIndex = j === i ? 0 : -1; if (j === i && focus) b.focus(); });
    $("#briefLead").textContent = p.lead;
    var me = '<div class="bub me">' + esc(p.q) + "</div>";
    if (reduce) { body.innerHTML = '<div class="chat">' + me + '<div class="bub bot">' + briefHTML(p) + "</div></div>"; return; }
    body.innerHTML = '<div class="chat"></div>'; var chat = body.firstChild;
    phQ.classList.add("on"); var c = 0;
    (function tq() { if (id !== run) return; c += 1; phQ.textContent = p.q.slice(0, c); if (c < p.q.length) later(id, 34, tq); else later(id, 260, send); })();
    function send() {
      phQ.classList.remove("on"); phQ.textContent = qPh;
      chat.insertAdjacentHTML("beforeend", me + '<div class="bub bot dots"><span></span><span></span><span></span></div>');
      later(id, 750, reply);
    }
    function reply() {
      var bot = $(".bub.bot", chat); bot.className = "bub bot"; bot.innerHTML = briefHTML(p);
      var msg = $(".msg", bot); msg.classList.add("typing");
      var leaves = $$("*", msg).filter(function (e) { return !e.children.length && e.textContent.trim(); });
      var texts = leaves.map(function (e) { var t = e.textContent; e.textContent = ""; return t; });
      var li = 0, ci = 0;
      (function step() {
        if (id !== run) return;
        if (li >= leaves.length) { msg.classList.remove("typing"); return; }
        var el = leaves[li], blk = el; while (blk.parentNode !== msg) blk = blk.parentNode; blk.classList.add("vis");
        ci += 3; el.textContent = texts[li].slice(0, ci);
        body.scrollTop = body.scrollHeight;
        if (ci >= texts[li].length) { li += 1; ci = 0; later(id, 90, step); } else later(id, 16, step);
      })();
    }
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
