# VendorHub website (redesign draft)

A static website for VendorHub in English and Arabic. Each language has a home page and a demo page, and each page has light and dark mode.

| Page | English | Arabic |
| --- | --- | --- |
| Home | `index.html` | `ar/index.html` |
| Book a demo | `demo.html` | `ar/demo.html` |

## Stack

Plain HTML, CSS and JavaScript, with no framework and no build step needed to host it. Copy the files to any web server.

- `assets/css/site.css` holds every style, with light and dark colours set as tokens at the top.
- `assets/js/site.js` runs the theme switch, mobile menu, product walkthrough, platform tabs, counters and the Cortex typing.
- `assets/img/` holds the logos (English, Arabic and full lockup as SVG), the Sarh mark and client logos.
- `assets/icons/` holds the SAP, Oracle and Odoo logos.

## Editing the text

All copy lives in `.build/vh_copy.py` (English and Arabic). The page markup is in `.build/build.py` and `.build/parts.py`. After a change, rebuild the four pages:

```bash
python3 .build/build.py
```

## Notes

- Numbers inside the platform screens are sample data and are labelled as such on the page.
- This draft is hidden from search engines (`robots.txt` and a `noindex` tag on each page). Remove both before going live on vendorhub.sa.
- Sign in, supplier sign-up and demo booking link to the live VendorHub addresses.
