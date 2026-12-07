# enchant.design — static site

Plain HTML/CSS/JS rebuild of the Webflow site. No build step.

## Structure
- `*.html` — one file per page (Home, Contact, 3 case studies, 404)
- `css/webflow.css` — your original Webflow stylesheet, unchanged except local image paths
- `css/custom.css` — small overrides
- `js/main.js` — all GSAP interactions, ported from your Webflow interactions
- `js/site.js` — mobile nav, contact form, number counter, marquee, case-study horizontal scroll, videos
- `js/vendor/` — GSAP 3.15 + ScrollTrigger + SplitText (free for commercial use)
- `assets/` — images and videos

## Run locally
`npx serve .` (or `python3 -m http.server`) in this folder, then open the printed URL.

## Before going live
1. **Contact form:** get a free access key at web3forms.com and replace `YOUR_WEB3FORMS_ACCESS_KEY` in `contact.html`.
2. **Adobe Fonts:** in fonts.adobe.com, open kit `rss8itf` and make sure `enchant.design` and your new preview domain (for example `*.pages.dev`) are in the kit's domain list.
3. **OG image:** add the social share image as `assets/images/og-image.png`.

## Deploy to Cloudflare Pages
Pages, Create, Upload assets, drop this folder (or connect a GitHub repo). Build command: none. Output folder: `/`.
Clean URLs like `/contact` work automatically. Add the custom domain only when you're ready to switch DNS.
