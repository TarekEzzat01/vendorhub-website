# Shared markup pieces for the Vendor Hub site. build.py fills them with English or Arabic copy.

HEAD_SCRIPT = '<script>(function(){var d=document.documentElement;d.classList.add("js");if(document.visibilityState==="visible")d.classList.add("is-entering");try{var t=localStorage.getItem("vh-theme");if(t==="light"||t==="dark")d.setAttribute("data-theme",t);}catch(e){}})();</script>'
FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400..800&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap">'

def svg(inner, vb="0 0 24 24", sw="1.8", cls=""):
    c = f' class="{cls}"' if cls else ""
    return f'<svg{c} viewBox="{vb}" fill="none" stroke="currentColor" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{inner}</svg>'

ARROW = svg('<path d="M3 8h10M9 4l4 4-4 4"/>', "0 0 16 16", "1.7", "arrow")
CHECK = svg('<path d="M3 8.5l3 3 7-7"/>', "0 0 16 16", "1.9")
TICK = svg('<path d="M2.5 6.2l2.2 2.2 4.8-4.8"/>', "0 0 12 12", "2")
MOON = svg('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"/>', sw="1.7", cls="i-moon")
SUN = svg('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>', sw="1.7", cls="i-sun")
MENU = svg('<path d="M4 7h16M4 12h16M4 17h16"/>')
CLOSE = svg('<path d="M6 6l12 12M18 6 6 18"/>')
PHONE = svg('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/>')
MAIL = svg('<rect x="2.5" y="4.5" width="19" height="15" rx="2.5"/><path d="m3 6.5 9 6.5 9-6.5"/>')
PIN = svg('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>')
DOC = svg('<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8l6 6v12a2 2 0 0 1-2 2Z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>')
SHIELD = svg('<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>')
DOWN = svg('<path d="m22 17-8.5-8.5-5 5L2 7"/><path d="M16 17h6v-6"/>')
REPLY = svg('<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>')
PAUSE = '<svg class="i-pause" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="3.5" y="2.5" width="3" height="11" rx="1"/><rect x="9.5" y="2.5" width="3" height="11" rx="1"/></svg>'
PLAY = '<svg class="i-play" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4.5 2.8v10.4a.8.8 0 0 0 1.2.7l8.4-5.2a.8.8 0 0 0 0-1.4L5.7 2.1a.8.8 0 0 0-1.2.7Z"/></svg>'

ICONS = {
    "workflow": svg('<rect width="8" height="8" x="3" y="3" rx="2"/><path d="M7 11v4a2 2 0 0 0 2 2h4"/><rect width="8" height="8" x="13" y="13" rx="2"/>', sw="2"),
    "badge": svg('<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m9 12 2 2 4-4"/>', sw="2"),
    "network": svg('<rect width="6" height="6" x="16" y="16" rx="1"/><rect width="6" height="6" x="2" y="16" rx="1"/><rect width="6" height="6" x="9" y="2" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3m-7-4V8"/>', sw="2"),
    "sliders": svg('<path d="M10 5H3m9 14H3M14 3v4m2 10v4m5-9h-9m9 7h-5m5-14h-7m-6 5v4m0-2H3"/>', sw="2"),
    "users": svg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M16 3.13a4 4 0 0 1 0 7.75M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/>', sw="2"),
    "shield": svg('<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>', sw="2"),
    "store": svg('<path d="M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5m8.77-10.69a1.12 1.12 0 0 0-1.55 0 2.5 2.5 0 0 1-3.45 0 1.12 1.12 0 0 0-1.55 0 2.5 2.5 0 0 1-3.45 0 1.12 1.12 0 0 0-1.55 0 2.5 2.5 0 0 1-3.77-3.25l2.89-4.18A2 2 0 0 1 7 2h10a2 2 0 0 1 1.65.87l2.9 4.19a2.5 2.5 0 0 1-3.78 3.25"/><path d="M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05"/>', sw="2"),
}

CLIENTS = [("gov-1-a.png", 338, 167), ("gov-2-a.png", 389, 167), ("gov-3-a.png", 245, 86), ("gov-4-a.png", 350, 111),
           ("pvt-1-a.png", 194, 167), ("pvt-2-a.png", 215, 220), ("pvt-3-a.png", 150, 167), ("pvt-4-a.png", 198, 103),
           ("pvt-5-a.png", 350, 107), ("pvt-6-a.png", 350, 104), ("pvt-7-a.png", 350, 86), ("pvt-8-a.png", 350, 137),
           ("pvt-9-a.png", 350, 69)]

HUB_PATHS = [
    "M89.6 91.2 C190 91.2 190 190 280 190",
    "M89.6 288.8 C190 288.8 190 190 280 190",
    "M470.4 91.2 C370 91.2 370 190 280 190",
    "M470.4 288.8 C370 288.8 370 190 280 190",
]

def hub_svg():
    out = ['<svg class="wires" viewBox="0 0 560 380" aria-hidden="true">']
    for i, d in enumerate(HUB_PATHS):
        out.append(f'<path class="wire" d="{d}"/>')
        out.append(f'<circle class="pulse" r="4"><animateMotion dur="2.6s" begin="{-i * 0.6:.1f}s" repeatCount="indefinite" path="{d}"/></circle>')
        out.append(f'<circle class="pulse" r="3" opacity=".6"><animateMotion dur="2.6s" begin="{-i * 0.6 - 1.3:.1f}s" repeatCount="indefinite" keyPoints="1;0" keyTimes="0;1" calcMode="linear" path="{d}"/></circle>')
    out.append('</svg>')
    return "".join(out)

def routes(view="0 0 1440 820", n=14, flowing=(2, 6, 10)):
    """A field of route lines running from bottom-left to top-right; a few carry moving dashes."""
    out = []
    for k in range(n):
        y = 470 + k * 30
        e = -80 + k * 34
        d = f"M-60 {y}C{230 + k * 12} {y - 40 - k * 4} {450 + k * 10} {y - 160 - k * 5} 720 {y - 240 - k * 3}S{1180 - k * 14} {e + 130} 1500 {e}"
        if k in flowing:
            j = flowing.index(k)
            cls = f' class="flowing" style="--dur:{3.2 + j * 1.3:.1f}s;--delay:{-j * 0.9:.1f}s"'
        elif k % 3 == 2:
            cls = ' class="soft"'
        else:
            cls = ""
        out.append(f'<path{cls} vector-effect="non-scaling-stroke" d="{d}"/>')
    return f'<svg class="routes" viewBox="{view}" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true">{"".join(out)}</svg>'


SPARKLE = svg('<path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.13-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.13a.5.5 0 0 1 .96 0L14.06 8.5A2 2 0 0 0 15.5 9.94l6.13 1.58a.5.5 0 0 1 0 .96L15.5 14.06a2 2 0 0 0-1.44 1.44l-1.58 6.13a.5.5 0 0 1-.96 0z"/><path d="M20 3v4M22 5h-4"/>')

SHOP = [
    svg('<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><path d="m3.3 7 8.7 5 8.7-5"/>'),
    svg('<path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16"/>'),
    svg('<path d="M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3"/><path d="M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z"/><path d="M5 18v2M19 18v2"/>'),
    svg('<path d="M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5"/><path d="M14 6a6 6 0 0 1 6 6v3"/><path d="M4 15v-3a6 6 0 0 1 6-6"/><rect x="2" y="15" width="20" height="4" rx="1"/>'),
    svg('<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>'),
    svg('<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>'),
]

SERVICE_ICONS = [
    svg('<circle cx="12" cy="12" r="10"/><path d="m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z"/>'),
    svg('<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>'),
    svg('<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4M10 10h4M10 14h4M10 18h4"/>'),
]
