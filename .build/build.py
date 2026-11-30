# Builds the four pages (EN and AR, home and demo) from copy.py and parts.py.
# Run from anywhere: python3 .build/build.py
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from parts import *  # noqa
from vh_copy import EN, AR

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ACT, CUR, NUM, BEST = ' class="is-active"', ' aria-current="step"', ' class="num"', ' class="best"'
EXTRA = {"en": {"wait": "In review"}, "ar": {"wait": "قيد المراجعة"}}


def esc_attr(s):
    return s.replace("&amp;", "&").replace("&", "&amp;").replace('"', "&quot;")


def ctx(C, page):
    ar = C["lang"] == "ar"
    p = "../" if ar else ""
    home = "index.html"
    other_home = "../index.html" if ar else "ar/index.html"
    other_page = ("../" if ar else "ar/") + page
    return dict(p=p, home=home, demo="demo.html", other=other_page, other_home=other_home,
                hash_home="" if page == "index.html" else "index.html")


def head(C, X, page):
    title = C["title_home"] if page == "index.html" else C["title_demo"]
    desc = C["desc_home"] if page == "index.html" else C["desc_demo"]
    ar = C["lang"] == "ar"
    en_href = ("../" if ar else "") + page
    ar_href = page if ar else "ar/" + page
    return f'''<!doctype html>
<html lang="{C["lang"]}" dir="{C["dir"]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{esc_attr(desc)}">
<meta name="theme-color" content="#0b2545">
<meta property="og:title" content="{esc_attr(title)}">
<meta property="og:description" content="{esc_attr(desc)}">
<meta property="og:type" content="website">
<link rel="alternate" hreflang="en" href="{en_href}">
<link rel="alternate" hreflang="ar" href="{ar_href}">
<link rel="icon" href="{X["p"]}assets/img/favicon.svg" type="image/svg+xml">
{HEAD_SCRIPT}
{FONTS}
<link rel="stylesheet" href="{X["p"]}assets/css/site.css">
<script src="{X["p"]}assets/js/site.js" defer></script>
</head>
<body>
<a class="skip-link" href="#main">{C["skip"]}</a>
'''


def theme_btn(C):
    return (f'<button class="icon-btn theme-toggle" type="button" data-theme-toggle data-label-to-dark="{C["to_dark"]}" '
            f'data-label-to-light="{C["to_light"]}" aria-label="{C["theme"]}">{MOON}{SUN}</button>')


def nav_links(C, X):
    return "".join(f'<a href="{X["hash_home"]}#{i}">{t}</a>' for i, t in C["nav"])


def header(C, X):
    lang_link = f'<a class="lang-link" href="{X["other"]}" lang="{C["other_lang_code"]}" hreflang="{C["other_lang_code"]}">{C["other_lang"]}</a>'
    logo = f'<a class="logo" href="{X["home"]}" aria-label="{C["home_label"]}"><span class="logo-mark" aria-hidden="true"></span></a>'
    return f'''
<header class="site-header band">
  <div class="wrap header-row">
    {logo}
    <nav class="nav-main" aria-label="{C["nav_label"]}">{nav_links(C, X)}</nav>
    <div class="header-tools">
      {lang_link}
      {theme_btn(C)}
      <a class="signin-link" href="https://app.vendorhub.sa/login">{C["signin"]}</a>
      <a class="btn btn-primary btn-sm" href="{X["demo"]}">{C["demo"]}</a>
      <button class="icon-btn menu-toggle" type="button" data-menu-open aria-expanded="false" aria-controls="mobile-menu" aria-label="{C["menu_open"]}">{MENU}</button>
    </div>
  </div>
</header>

<div class="mobile-menu band" id="mobile-menu" aria-hidden="true" inert>
  <div class="wrap header-row">
    {logo}
    <div class="header-tools">
      <button class="icon-btn" type="button" data-menu-close aria-label="{C["menu_close"]}">{CLOSE}</button>
    </div>
  </div>
  <div class="wrap menu-body">
    <nav aria-label="{C["nav_mobile"]}">{nav_links(C, X)}</nav>
    <div class="menu-actions">
      <div class="menu-tools">{lang_link}{theme_btn(C)}</div>
      <a class="btn btn-ghost" href="https://app.vendorhub.sa/login">{C["signin"]}</a>
      <a class="btn btn-primary" href="{X["demo"]}">{C["demo"]}</a>
    </div>
  </div>
</div>
'''


def eb(C, key):
    return f'<span class="eyebrow">{C["eyebrow"][key]}</span>'


def band_lines():
    return f'<div class="band-lines" aria-hidden="true">{routes(n=12, flowing=(3, 8))}</div>'


# ---------- Hero product panel (the six-stage walkthrough) ----------

def flow(C):
    st = C["stages"]
    rail = "".join(
        f'<li{ACT if i == 0 else ""}><button type="button"{CUR if i == 0 else ""}><span class="dot" aria-hidden="true"></span>{s}</button></li>'
        for i, s in enumerate(st))

    def screen(i, hold, inner):
        act = ' is-active' if i == 0 else ''
        return f'<div class="screen{act}" data-hold="{hold}" aria-hidden="{"false" if i == 0 else "true"}">{inner}</div>'

    def sh(title, chip, kind=""):
        k = f" chip-{kind}" if kind else ""
        return f'<div class="screen-head"><p class="screen-title">{title}</p><span class="chip{k}">{chip}</span></div>'

    t, chip, kv, ml = C["s1"]
    s1 = sh(t, chip, "good") + '<dl class="kv">' + "".join(f'<div><dt>{a}</dt><dd{NUM if i == 1 else ""}>{b}</dd></div>' for i, (a, b) in enumerate(kv)) + '</dl>' \
        + '<div class="meter" aria-hidden="true"><span style="--v:.36"></span></div>' \
        + f'<div class="meter-label"><span>{ml}</span><span class="num">36%</span></div>'

    t, chip, route = C["s2"]
    s2 = sh(t, chip, "good") + '<ol class="route">' + "".join(
        f'<li style="--d:{i}"><span class="tick">{TICK}</span><span class="who">{a}<span>{b}</span></span></li>' for i, (a, b) in enumerate(route)) + '</ol>'

    t, chip, lbl, rows, score = C["s3"]
    s3 = sh(t, chip) + f'<div class="counter"><strong class="num" data-count-to="42">42</strong><span>{lbl}</span></div><ul class="rows">' + "".join(
        f'<li><span class="av">{n}</span><span class="meta"><strong>{name}</strong><span>{meta}</span></span><span class="score">{score}</span></li>' for n, name, meta in rows) + '</ul>'

    t, chip, bids, note = C["s4"]
    s4 = sh(t, chip, "quiet") + '<ul class="bids">' + "".join(
        f'<li{BEST if i == len(bids) - 1 else ""} style="--d:{i}"><div class="lbl"><span>{a}</span><span class="num">{b}</span></div><div class="bar"><span style="--w:{w}"></span></div></li>'
        for i, (a, b, w) in enumerate(bids)) + f'</ul><p class="bids-note">{note}</p>'

    t, chip, big, sub, phases = C["s5"]
    s5 = sh(t, chip, "good") + f'<div class="award"><span class="big num">{big}</span><span class="sub">{sub}</span></div><ol class="phases">' + "".join(
        f'<li>{a}<span>{b}</span></li>' for a, b in phases) + '</ol>'

    t, chip, k, v = C["s6"]
    spark = "".join(f'<span style="--h:{h};--d:{i}"></span>' for i, h in enumerate([42, 55, 48, 63, 58, 71, 66, 52, 60, 74, 69])) + '<span class="now" style="--h:40;--d:11"></span>'
    s6 = sh(t, chip) + f'<dl class="kv"><div><dt>{k}</dt><dd class="num">{v}</dd></div></dl><div class="spark" aria-hidden="true">{spark}</div>'

    screens = "".join(screen(i, h, s) for i, (h, s) in enumerate([(3200, s1), (3600, s2), (3800, s3), (3800, s4), (4400, s5), (3800, s6)]))
    return f'''<div class="flow app" data-flow>
          <div class="flow-head">
            <div class="flow-title"><strong>{C["flow_title"]}</strong><span>{C["flow_sub"]}</span></div>
            <button class="icon-btn flow-play" type="button" data-flow-play aria-pressed="false" data-label-pause="{C["pause"]}" data-label-play="{C["play"]}" aria-label="{C["pause"]}">{PAUSE}{PLAY}</button>
          </div>
          <div class="rail-wrap"><span class="rail-track" aria-hidden="true"></span><span class="rail-fill" aria-hidden="true"></span>
            <ol class="rail" aria-label="{C["stages_label"]}">{rail}</ol>
          </div>
          <div class="screens">{screens}</div>
          <p class="flow-foot">{C["flow_foot"]}</p>
        </div>'''


def hero(C, X):
    facts = "".join(f'<li>{CHECK}<span>{f}</span></li>' for f in C["facts"])
    c1, c2, c3 = C["callouts"]
    return f'''
  <section class="hero band" aria-labelledby="hero-title">
    <div class="hero-bg" aria-hidden="true">{routes()}</div>
    <div class="wrap hero-grid">
      <div class="hero-copy">
        <h1 id="hero-title" data-enter style="--i:0">{C["h1"]}</h1>
        <p class="hero-lede" data-enter style="--i:1">{C["lede"]}</p>
        <div class="hero-actions" data-enter style="--i:2">
          <a class="btn btn-primary" href="{X["demo"]}">{C["demo"]}{ARROW}</a>
          <a class="btn btn-ghost" href="https://app.vendorhub.sa/register">{C["register"]}</a>
        </div>
        <ul class="hero-facts" data-enter style="--i:3">{facts}</ul>
      </div>
      <div class="flow-stage" data-enter style="--i:2">
        <span class="callout callout-1" aria-hidden="true">{DOWN}{c1}</span>
        <span class="callout callout-2" aria-hidden="true">{REPLY}{c2}</span>
        <span class="callout callout-3" aria-hidden="true">{SHIELD}{c3}</span>
        {flow(C)}
      </div>
    </div>
  </section>
'''


def trusted(C, X):
    def row(hidden):
        items = []
        for (f, w, h), name in zip(CLIENTS, C["clients_alt"]):
            alt = "" if hidden else name
            items.append(f'<li><img src="{X["p"]}assets/img/clients/{f}" alt="{alt}" width="{w}" height="{h}" decoding="async"></li>')
        ah = ' aria-hidden="true"' if hidden else ''
        return f'<ul class="logo-row"{ah}>{"".join(items)}</ul>'
    return f'''
  <section class="trusted" id="clients" aria-labelledby="trusted-title">
    <div class="wrap">
      <h2 class="trusted-title" id="trusted-title">{C["trusted"]}</h2>
    </div>
    <div class="marquee"><div class="marquee-track">{row(False)}{row(True)}</div></div>
  </section>
'''


# ---------- Platform explorer ----------

def mhead(h, p, tags):
    return f'<div class="m-head"><div><h3>{h}</h3><p>{p}</p></div><div class="m-tags">{tags}</div></div>'


def panels(C, X):
    L = C["lang"]
    S = f'<span class="chip chip-quiet">{C["sample"]}</span>'
    m = C["m1"]
    rows = "".join(
        f'<li class="m-row pop" style="--d:{i}"><strong>{a}</strong><span class="num">{b}</span><span class="m-bar{" warn" if float(v) > .7 else ""}"><span class="grow-x" style="--v:{v};--d:{i}"></span></span><span class="end num">{pct}</span></li>'
        for i, (a, b, v, pct) in enumerate(m["rows"]))
    head = "".join(f"<span>{c}</span>" for c in m["cols"])
    kp = "".join(f'<div class="m-kpi pop" style="--d:{i}"><span>{a}</span><strong class="num">{b}</strong></div>' for i, (a, b) in enumerate(m["kpis"]))
    p1 = mhead(m["h"], m["p"], S) + f'<div class="m-kpis">{kp}</div><ul class="m-rows"><li class="m-row head" aria-hidden="true">{head}</li>{rows}</ul>' \
        + '<div class="m-foot">' + "".join(f'<span class="chip chip-quiet">{f}</span>' for f in m["foot"]) + '</div>'

    m = C["m2"]
    chips = "".join(f'<span class="chip chip-good">{c}</span>' for c in m["chips"])
    kv = "".join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a, b in m["kv"])
    docs = "".join(f'<li class="pop" style="--d:{i}">{DOC}<span>{d}</span><span class="ok">{m["ok"]}</span></li>' for i, d in enumerate(m["docs"]))
    p2 = mhead(m["h"], m["p"], S) + f'''<div class="m-split">
        <div class="m-card"><div class="m-id"><span class="m-av num">07</span><div><strong>{m["name"]}</strong><span>{m["meta"]}</span></div></div>
          <div class="m-chips">{chips}</div><dl class="m-kv">{kv}</dl></div>
        <div class="m-card"><h4>{m["docs_h"]}</h4><ul class="m-docs">{docs}</ul>
          <h4 class="m-sub">{m["perf_h"]}</h4><p class="m-score"><strong class="num">{m["perf"]}</strong><span>{m["perf_of"]}</span></p>
          <span class="m-bar"><span class="grow-x" style="--v:.92;--d:2"></span></span></div>
      </div><div class="m-foot">{REPLY}<span>{m["foot"]}</span></div>'''

    m = C["m3"]
    fields = "".join(f'<div class="m-field"><span>{a}</span><strong>{b}</strong></div>' for a, b in m["fields"])
    steps = ""
    for i, (a, b, done) in enumerate(m["steps"]):
        tick = f'<span class="m-tick">{TICK}</span>' if done else '<span class="m-tick wait"></span>'
        chip = "" if done else f'<span class="chip chip-quiet">{EXTRA[L]["wait"]}</span>'
        steps += f'<li class="pop" style="--d:{i}">{tick}<span class="who">{a}<span>{b}</span></span>{chip}</li>'
    p3 = mhead(m["h"], m["p"], S) + f'<div class="m-fields">{fields}</div><ol class="m-steps">{steps}</ol><div class="m-foot">{REPLY}<span>{m["foot"]}</span></div>'

    m = C["m4"]
    th = "".join(f'<th scope="col">{c}</th>' for c in m["cols"])
    trs = "".join(
        f'<tr class="pop{" best" if best else ""}" style="--d:{i}"><td>{a}</td><td class="num">{b}</td><td class="num">{c}</td><td class="num">{d}</td>'
        f'<td class="num"><span class="m-total">{e}<span class="m-bar"><span class="grow-x" style="--v:{int(e) / 100:.2f};--d:{i}"></span></span></span></td></tr>'
        for i, (a, b, c, d, e, best) in enumerate(m["rows"]))
    stack = "".join(f'<span class="num">{n}</span>' for n in range(1, 6))
    p4 = mhead(m["h"], m["p"], S) + f'<table class="m-table"><thead><tr>{th}</tr></thead><tbody>{trs}</tbody></table>' \
        + '<div class="m-split">' \
        + f'<div class="m-card"><h4>{m["w_h"]}</h4>' + "".join(f'<div class="m-weight"><span>{a}</span><span class="m-bar"><span class="grow-x" style="--v:{v};--d:{i}"></span></span><strong class="num">{b}</strong></div>' for i, (a, b, v) in enumerate(m["weights"])) + '</div>' \
        + f'<div class="m-card"><h4>{m["rec_h"]}</h4><div class="m-line"><span>{m["rec"]}</span><span class="chip chip-good">{m["rec_chip"]}</span></div>' \
        + f'<div class="m-members"><span class="stack" aria-hidden="true">{stack}</span><span>{m["members"]}</span></div></div></div>'

    m = C["m5"]
    ph = "".join(f'<div class="m-phase pop" style="--d:{i}"><strong>{a}</strong><span class="m-bar"><span class="grow-x" style="--v:{v};--d:{i}"></span></span><span>{s}</span></div>' for i, (a, v, s) in enumerate(m["phases"]))
    f5 = "".join(f'<div class="m-field"><span>{a}</span><strong>{b}</strong></div>' for a, b in m["fields"])
    p5 = mhead(m["h"], m["p"], f'<span class="chip chip-good">{m["chip"]}</span>' + S) + f'''<div class="m-fields four">{f5}</div><div class="m-phases">{ph}</div>
      <div class="m-split">
        <div class="m-card"><h4>{m["co_h"]}</h4><div class="m-line"><span>{m["co"]}</span><strong class="num">{m["co_v"]}</strong></div><span class="chip chip-good">{m["co_chip"]}</span></div>
        <div class="m-card"><h4>{m["lc_h"]}</h4><span class="m-bar"><span class="grow-x" style="--v:{m["lc"]};--d:1"></span></span><p class="m-note">{m["lc_v"]}</p></div>
      </div><div class="m-foot">{SHIELD}<span>{m["foot"]}</span></div>'''

    m = C["m6"]
    kpis = "".join(f'<div class="m-kpi pop" style="--d:{i}"><span>{a}</span><strong class="num">{b}</strong><em>{dl}</em></div>' for i, (a, b, dl) in enumerate(m["kpis"]))
    bars = "".join(f'<div><span class="col grow-y{" hi" if hi else ""}" style="--h:{h};--d:{i}"></span><small>{a}</small></div>' for i, (a, h, hi) in enumerate(m["bars"]))
    colours = ["#46c3e9", "#2f6fd0", "#2bb39a", "#f2a541", "#9aa9bf"]
    segs, legend, off = "", "", 0
    for i, ((name, v), c) in enumerate(zip(m["cats"], colours)):
        segs += f'<circle class="seg" cx="21" cy="21" r="15.915" pathLength="100" style="--c:{c};--v:{v};--o:{-off};--d:{i}"/>'
        legend += f'<li style="--c:{c}"><i></i><span>{name}</span><b class="num">{v}%</b></li>'
        off += v
    donut = f'<div class="donut"><svg viewBox="0 0 42 42" aria-hidden="true"><circle class="track" cx="21" cy="21" r="15.915"/>{segs}</svg><ul class="legend">{legend}</ul></div>'
    p6 = (mhead(m["h"], m["p"], S) + f'<div class="m-kpis">{kpis}</div><div class="m-dash">'
          f'<div class="m-card"><h4>{m["chart_h"]}</h4><div class="m-chart" role="img" aria-label="{m["chart_h"]}">{bars}</div></div>'
          f'<div class="m-card"><h4>{m["cat_h"]}</h4>{donut}</div></div>')

    return [p1, p2, p3, p4, p5, p6]


def platform(C, X):
    tabs, pans = "", ""
    for i, ((name, line), body) in enumerate(zip(C["modules"], panels(C, X))):
        n = i + 1
        on = i == 0
        tabs += (f'<button class="ex-tab" type="button" role="tab" id="tab-{n}" aria-controls="panel-{n}" aria-selected="{"true" if on else "false"}" tabindex="{0 if on else -1}">'
                 f'<span class="n num">0{n}</span><span class="name">{name}</span><span class="line">{line}</span><span class="prog" aria-hidden="true"></span></button>')
        hidden = "" if on else ' aria-hidden="true" inert'
        pans += f'<div class="ex-panel{" is-active" if on else ""}" role="tabpanel" id="panel-{n}" aria-labelledby="tab-{n}"{hidden}>{body}</div>'
    comps = ""
    typer = "".join(f"<p>{t}</p>" for t in C["cx_lines"])
    for tag, name, text, kind in C["companions"]:
        vis = (f'<div class="cx-top">{SPARKLE}<span>{C["cx_title"]}</span><span class="chip chip-good">{C["cx_chip"]}</span></div><div class="typer" data-typer>{typer}</div>') if kind == "doc" \
            else ('<div class="shop-grid">' + "".join(f'<i style="--d:{d}">{ic}</i>' for d, ic in enumerate(SHOP)) + '</div>')
        comps += f'<article class="companion"><div><span class="tag">{tag}</span><h3>{name}</h3><p>{text}</p></div><div class="cx-visual app" aria-hidden="true">{vis}</div></article>'
    return f'''
  <section class="section" id="platform" aria-labelledby="platform-title">
    <div class="wrap">
      <div class="section-head split"><div class="head-main">{eb(C, "platform")}<h2 id="platform-title">{C["platform_h2"]}</h2></div><p>{C["platform_p"]}</p></div>
      <div class="explorer" data-explorer>
        <div class="ex-tabs" role="tablist" aria-label="{C["modules_label"]}">{tabs}</div>
        <div class="ex-window app">
          <div class="ex-panels">{pans}</div>
        </div>
      </div>
      <div class="companions">{comps}</div>
    </div>
  </section>
'''


def results(C, X):
    stats = ""
    for count, pre, suf, shown, label in C["stats"]:
        attrs = f' data-count="{count}" data-prefix="{pre}" data-suffix="{suf}"' if count else ""
        stats += f'<div class="stat"><dt><span class="num"{attrs}>{shown}</span></dt><dd>{label}</dd></div>'
    steps = "".join(f'<li><span class="k num">{i + 1}</span><div><h4>{a}</h4><p>{b}</p></div></li>' for i, (a, b) in enumerate(C["case_steps"]))
    dots = "".join(f'<i style="--d:{i}"></i>' for i in range(42))
    act = ""
    for count, shown, label in C["activity"]:
        pre, suf = ("+", "") if C["lang"] == "ar" else ("", "+")
        act += f'<div><dt><span class="num" data-count="{count}" data-prefix="{pre}" data-suffix="{suf}">{shown}</span></dt><dd>{label}</dd></div>'
    return f'''
  <section class="section tint" id="results" aria-labelledby="results-title">
    <div class="wrap">
      <div class="section-head center"><div class="head-main">{eb(C, "results")}<h2 id="results-title">{C["results_h2"]}</h2></div><p>{C["results_p"]}</p></div>
      <dl class="stats" data-anim>{stats}</dl>
      <article class="case" data-anim>
        <div><h3 class="case-title">{C["case_h"]}</h3><ol class="steps">{steps}</ol></div>
        <div class="compare replies">
          <p class="pct"><span class="num" data-count="42">42</span></p><p class="pct-label">{C["replies_label"]}</p>
          <div class="dots" aria-hidden="true">{dots}</div>
          <div class="dots-axis" aria-hidden="true"><span>{C["axis"][0]}</span><span>{C["axis"][1]}</span></div>
          <p class="saved"><span>{C["time_l"]}</span><strong>{C["time_v"]}</strong></p>
        </div>
      </article>
      <div class="activity-wrap" data-anim>
        <div><h3>{C["act_h"]}</h3><p>{C["act_p"]}</p></div>
        <dl class="activity">{act}</dl>
      </div>
    </div>
  </section>
'''


def why(C, X):
    items = "".join(f'<li><span class="ico">{ICONS[k]}</span><h3>{a}</h3><p>{b}</p></li>' for k, a, b in C["why"])
    return f'''
  <section class="section" aria-labelledby="why-title">
    <div class="wrap">
      <div class="section-head center"><div class="head-main">{eb(C, "why")}<h2 id="why-title">{C["why_h2"]}</h2></div><p>{C["why_p"]}</p></div>
      <ul class="why">{items}</ul>
    </div>
  </section>
'''


def security(C, X):
    certs = "".join(f'<li><span class="seal">{a}</span><span><strong>{b}</strong><small>{c}</small></span></li>' for a, b, c in C["certs"])
    p = X["p"]
    nodes = (f'<span class="hub-node" style="left:16%;top:24%"><img src="{p}assets/icons/sap.svg" alt="" width="92" height="46"></span>'
             f'<span class="hub-node" style="left:16%;top:76%"><img src="{p}assets/icons/oracle.svg" alt="" width="120" height="16"></span>'
             f'<span class="hub-node" style="left:84%;top:24%"><img src="{p}assets/icons/odoo.svg" alt="" width="80" height="24"></span>'
             f'<span class="hub-node" style="left:84%;top:76%">{C["other_erp"]}</span>')
    return f'''
  <section class="section band" id="security" aria-labelledby="security-title">
    {band_lines()}
    <div class="wrap sec-grid">
      <div>
        {eb(C, "security")}
        <h2 class="h2" id="security-title">{C["sec_h2"]}</h2>
        <p class="lede">{C["sec_p"]}</p>
        <ul class="certs">{certs}</ul>
        <p class="sec-note">{SHIELD}<span>{C["etimad"]}</span></p>
      </div>
      <div class="hub" role="img" aria-label="{C["hub_label"]}">{hub_svg()}{nodes}<span class="hub-core"><span class="logo-full"></span></span></div>
    </div>
  </section>
'''


def services(C, X):
    svc = "".join(f'<li><span class="ico">{SERVICE_ICONS[i]}</span><h3>{a}</h3><p>{b}</p></li>' for i, (a, b) in enumerate(C["services"]))
    eng = "".join(f'<li><span class="k">{k}</span><h4>{a}</h4><p>{b}</p></li>' for k, a, b in C["engage"])
    return f'''
  <section class="section" id="services" aria-labelledby="services-title">
    <div class="wrap">
      <div class="experts">
        <div>
          {eb(C, "services")}
          <h2 class="h2" id="services-title">{C["svc_h2"]}</h2>
          <p class="lede">{C["svc_p"]}</p>
          <a class="sarh" href="https://procurementhub.sa" aria-label="{C["sarh_label"]}"><span class="sarh-mark" aria-hidden="true"></span><span class="sarh-text"><span>{C["sarh_co"]}</span><span class="text-link">procurementhub.sa</span></span></a>
        </div>
        <ul class="services">{svc}</ul>
      </div>
      <div class="engage-head"><h3>{C["engage_h"]}</h3><p>{C["engage_p"]}</p></div>
      <ul class="engage">{eng}</ul>
    </div>
  </section>
'''


def contact_dl(C):
    return (f'<dl class="contact">'
            f'<div><dt>{C["phone_l"]}</dt><dd><a href="tel:+966531000142" dir="ltr" class="num">+966 53 100 0142</a></dd></div>'
            f'<div><dt>{C["email_l"]}</dt><dd><a href="mailto:info@vendorhub.sa">info@vendorhub.sa</a></dd></div>'
            f'<div><dt>{C["office_l"]}</dt><dd>{C["office"]}</dd></div></dl>')


def cta(C, X, h2, p, demo_page=False):
    first = (f'<a class="btn btn-primary" href="https://vendorhub.sa/demo/">{C["d_buyer"][4]}{ARROW}</a>' if demo_page
             else f'<a class="btn btn-primary" href="{X["demo"]}">{C["demo"]}{ARROW}</a>')
    return f'''
  <section class="cta-section" aria-labelledby="cta-title">
    <div class="wrap">
      <div class="cta-card band">
        {band_lines()}
        <div>
          <h2 id="cta-title">{h2}</h2>
          <p class="lede">{p}</p>
          <div class="hero-actions">{first}<a class="btn btn-ghost" href="https://app.vendorhub.sa/register">{C["register"]}</a></div>
        </div>
        {contact_dl(C)}
      </div>
    </div>
  </section>
'''


def faq(C, X):
    qas = "".join(
        f'<details class="qa"{" open" if i == 0 else ""}><summary>{q}<span class="plus" aria-hidden="true"></span></summary><div class="answer"><p>{a}</p></div></details>'
        for i, (q, a) in enumerate(C["faq"]))
    return f'''
  <section class="section tint" id="faq" aria-labelledby="faq-title">
    <div class="wrap faq">
      <div class="faq-intro">
        <h2 class="h2" id="faq-title">{C["faq_h2"]}</h2>
        <p>{C["faq_p"]}</p>
        <a class="text-link" href="mailto:info@vendorhub.sa">{C["faq_more"]}</a>
      </div>
      <div class="qa-list">{qas}</div>
    </div>
  </section>
'''


def footer(C, X):
    hh = X["hash_home"]
    plat = "".join(f'<li><a href="{hh}#platform">{name}</a></li>' for name, _ in C["modules"])
    comp = "".join(f'<li><a href="{(hh + h) if h.startswith("#") else h}">{t}</a></li>' for h, t in C["f_company_links"])
    start = (f'<li><a href="{X["demo"]}">{C["demo"]}</a></li>'
             f'<li><a href="https://app.vendorhub.sa/login">{C["signin"]}</a></li>'
             f'<li><a href="https://app.vendorhub.sa/register">{C["register"]}</a></li>'
             f'<li><a href="{X["other"]}" lang="{C["other_lang_code"]}" hreflang="{C["other_lang_code"]}">{C["other_lang"]}</a></li>')
    return f'''
<footer class="site-footer band">
  {band_lines()}
  <div class="wrap">
    <div class="footer-top">
      <div class="footer-about">
        <a class="logo" href="{X["home"]}" aria-label="{C["home_label"]}"><span class="logo-full" aria-hidden="true"></span></a>
        <p>{C["footer_about"]}</p>
        <ul class="footer-contact">
          <li>{PHONE}<a href="tel:+966531000142" dir="ltr" class="num">+966 53 100 0142</a></li>
          <li>{MAIL}<a href="mailto:info@vendorhub.sa">info@vendorhub.sa</a></li>
          <li>{PIN}<span>{C["office"]}</span></li>
        </ul>
        <a class="btn btn-primary" href="{X["demo"]}">{C["demo"]}{ARROW}</a>
      </div>
      <nav aria-labelledby="f-platform"><h2 id="f-platform">{C["f_platform"]}</h2><ul class="links">{plat}</ul></nav>
      <nav aria-labelledby="f-company"><h2 id="f-company">{C["f_company"]}</h2><ul class="links">{comp}</ul></nav>
      <nav aria-labelledby="f-start"><h2 id="f-start">{C["f_start"]}</h2><ul class="links">{start}</ul></nav>
    </div>
    <div class="footer-base">
      <p>{C["rights"]}</p>
      <div class="base-links"><span>{C["sarh_co"]}</span><span>ISO 27001 · ISO 22301 · ISO 9001</span></div>
    </div>
  </div>
</footer>
</body>
</html>
'''


def home(C):
    X = ctx(C, "index.html")
    return (head(C, X, "index.html") + header(C, X) + '\n<main id="main">\n' + hero(C, X) + trusted(C, X) + platform(C, X)
            + results(C, X) + why(C, X) + security(C, X) + services(C, X)
            + faq(C, X) + cta(C, X, C["cta_h2"], C["cta_p"]) + '\n</main>\n' + footer(C, X))


def demo(C):
    X = ctx(C, "demo.html")
    ico, h, p, items, btn = C["d_buyer"]
    lis = "".join(f'<li>{CHECK}<span>{t}</span></li>' for t in items)
    buyer = f'<article class="track"><span class="ico">{ICONS[ico]}</span><h2>{h}</h2><p>{p}</p><ul>{lis}</ul><a class="btn btn-primary" href="https://vendorhub.sa/demo/">{btn}{ARROW}</a></article>'
    ico, h, p, items = C["d_supplier"]
    lis = "".join(f'<li>{CHECK}<span>{t}</span></li>' for t in items)
    supplier = f'<article class="track"><span class="ico">{ICONS[ico]}</span><h2>{h}</h2><p>{p}</p><ul>{lis}</ul><a class="btn btn-tonal" href="https://app.vendorhub.sa/register">{C["register"]}{ARROW}</a></article>'
    body = f'''
  <section class="page-hero band" aria-labelledby="hero-title">
    <div class="hero-bg" aria-hidden="true">{routes()}</div>
    <div class="wrap">
      <h1 id="hero-title" data-enter style="--i:0">{C["d_h1"]}</h1>
      <p class="hero-lede" data-enter style="--i:1">{C["d_lede"]}</p>
    </div>
  </section>

  <section class="tracks-section" aria-label="{C["d_tracks_label"]}">
    <div class="wrap tracks" data-enter style="--i:2">{buyer}{supplier}</div>
  </section>

'''
    return (head(C, X, "demo.html") + header(C, X) + '\n<main id="main">\n' + body
            + cta(C, X, C["d_cta_h"], C["d_cta_p"], demo_page=True) + '\n</main>\n' + footer(C, X))


if __name__ == "__main__":
    for C, folder in ((EN, ""), (AR, "ar")):
        for name, fn in (("index.html", home), ("demo.html", demo)):
            path = os.path.join(SITE, folder, name)
            with open(path, "w", encoding="utf-8") as f:
                f.write(fn(C))
            print("wrote", os.path.relpath(path, SITE))
