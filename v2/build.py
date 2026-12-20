#!/usr/bin/env python3
"""Builds the VendorHub v2 pages.

src/index.src.html    -> index.html      (English)
src/index.ar.src.html -> ar/index.html   (Arabic, right to left)

{{i:name}} or {{i:name|cls}} -> inline <svg> from the Lucide glyph sprite (src/ui/ui-<name>.svg)
{{SPRITE}}                   -> the <svg> sprite with every glyph the pages use
{{MARK}}                     -> the VendorHub "V" mark
"""
import pathlib
import re
import sys
import time

ROOT = pathlib.Path(__file__).parent
UI = ROOT / "src" / "ui"
JS = (ROOT / "assets/js/site.js").read_text(encoding="utf-8")
PAGES = [("src/index.src.html", "index.html", ""), ("src/index.ar.src.html", "ar/index.html", "../")]

MARK = (
    '<symbol id="mark" viewBox="0 0 32 32"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">'
    '<path d="M7 9.5 16 25l9-15.5" stroke-width="3.6"/></g><circle cx="16" cy="6.6" r="2.4" fill="currentColor"/></symbol>'
)
V = str(int(time.time()))


def glyph(n):
    f = UI / f"ui-{n}.svg"
    if not f.exists():
        return None
    inner = re.search(r"<svg[^>]*>(.*)</svg>", f.read_text(encoding="utf-8"), re.S).group(1)
    return f'<symbol id="i-{n}" viewBox="0 0 24 24">{inner.strip()}</symbol>'


def icon(m):
    cls = "i" + (" " + m.group(2)[1:] if m.group(2) else "")
    return f'<svg class="{cls}" aria-hidden="true"><use href="#i-{m.group(1)}"/></svg>'


for src, out, prefix in PAGES:
    html = (ROOT / src).read_text(encoding="utf-8")
    names = set(re.findall(r"\{\{i:([a-z0-9-]+)(?:\|[^}]*)?\}\}", html))
    names |= set(re.findall(r'ic\("([a-z0-9-]+)"\)', JS))
    names |= set(re.findall(r'icon: "([a-z0-9-]+)"', JS))
    names |= {n for n in re.findall(r'"([a-z0-9-]+)"', JS) if (UI / f"ui-{n}.svg").exists()}
    names |= {"menu", "x"}
    symbols, missing = [], []
    for n in sorted(names):
        s = glyph(n)
        (symbols.append(s) if s else missing.append(n))
    if missing:
        sys.exit(f"{src}: missing glyphs {missing}")
    sprite = '<svg width="0" height="0" style="position:absolute" aria-hidden="true">' + MARK + "".join(symbols) + "</svg>"
    html = re.sub(r"\{\{i:([a-z0-9-]+)(\|[^}]*)?\}\}", icon, html)
    html = html.replace("{{SPRITE}}", sprite)
    html = html.replace("{{MARK}}", '<svg aria-hidden="true"><use href="#mark"/></svg>')
    html = html.replace("{{P}}", prefix)
    html = html.replace("?v=1", "?v=" + V)
    dest = ROOT / out
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(html, encoding="utf-8")
    print(f"built {out}: {len(html):,} bytes, {len(symbols)} glyphs")
