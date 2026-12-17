# Maple Toolkit — build plan (started Dec 16, 2026)

Domain chosen by user: **mapletoolkit.ca** at Dynadot, $13.44/yr (renewal same). Purchase was waiting on wallet connection — not bought yet in this session.

## Already built
- `index.html` — working first version, 48 free in-browser tools (money, Canada, text, developer, design, health, everyday, convert, business), search + category filters, Canada dashboard snapshot (BoC 2.75% Dec 9 2026, USD/CAD 1.4412 Dec 15, TFSA $7,000 / RRSP $33,810 / FHSA $8,000 for 2026). JS syntax-checked.
- Light, clean, big type, mobile-first. No sign-up, nothing uploaded.

## Low-budget hosting
- GitHub repo (user: ndpatel286) + GitHub Pages = $0 hosting, custom domain mapletoolkit.ca via Dynadot DNS.
- Total yearly cost: domain only (~$13.44).

## Next steps after domain purchase
1. Create GitHub repo `mapletoolkit`, push this site, enable Pages, point Dynadot DNS (A records + www CNAME), verify HTTPS.
2. Split each tool to its own SEO page (e.g. /tools/hst-calculator/) with title/meta/FAQ — this is how tool sites get Google traffic.
3. Live Canada data: Bank of Canada Valet API (free, no key) for policy rate + USD/CAD; Statistics Canada for inflation/population/jobs; CRA limits updated yearly.
4. Grow tool count in batches: PDF/image tools need libraries (pdf-lib etc. via CDN, still free/static).
5. Later, only with user approval: AdSense once traffic exists. No spending without user saying so.

## Rules
- Original branding/content only — inspired by the category, not a copy of MegaKit.
- Estimates labelled; confirm with CRA/Bank of Canada.

## Update Dec 16 evening
- Dashboard now fetches live Bank of Canada Valet API rates (policy V39079, USD/CAD FXUSDCAD, prime V80691311) with Dec 16 snapshot as fallback; USD/CAD tool uses the loaded rate.
- Deploy-ready files added: CNAME (mapletoolkit.ca), robots.txt, sitemap.xml, 404.html — push folder to GitHub Pages once domain is bought.
- Provinces & territories explorer is in index.html.
