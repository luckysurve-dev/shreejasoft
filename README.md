# Shreeja Soft website

Plain HTML, CSS and JavaScript. No frameworks, no build step.
Open `index.html` in a browser, or deploy the folder to Cloudflare Workers (see below).

## Pages
- `index.html` - Hero, stats and tech strip, services, featured work, process, why us, reviews, FAQ preview, call-to-action, contact
- `faq.html`, `privacy.html`, `terms.html` - inner pages (same header and footer)
- `404.html` - page not found

## Deploy to Cloudflare Workers
```
npx wrangler deploy
```
`wrangler.jsonc` publishes this folder as static assets under the Worker name `shreejasoft`.
`.assetsignore` keeps config and README files out of the public site. `_headers` sets security headers and long caching for `/assets/*`.

## Before going live
1. **Forms.** Open `assets/js/main.js` and fill `quoteEndpoint` and `contactEndpoint` (Formspree, Google Apps Script or your own API). Until then both forms open the visitor's email app with the details filled in.
2. **Domain.** Canonical links, Open Graph tags, `sitemap.xml` and `robots.txt` use `https://www.shreejasoft.com`. If the live domain differs, search and replace it.
3. **Email address.** The home page and footer use `shreejasoftwaresolutions@gmail.com`. The FAQ, Privacy, Terms and the form fallback use `shreejasoft@gmail.com`. Pick one and replace the other.

## Design system (top of `assets/css/style.css`)
| Token | Value |
|---|---|
| Ink (headings, footer, call-to-action) | `#0B1F3A` |
| Brand blue (buttons, links) | `#14409F` |
| Brand teal (accents) | `#0DB3C3` (text on light: `#07727E`) |
| Soft background | `#F4F7FB` |
| Font | Plus Jakarta Sans, self-hosted in `assets/fonts/jakarta` |
| Radii | 10 / 16 / 24 px and pill |
| Buttons | `.btn` with `.btn-primary`, `.btn-ghost`, `.btn-ghost-dark`, `.btn-light` |

Icons come from one file, `assets/images/icons.svg` (Font Awesome Free, CC BY 4.0). Use them with `<svg class="ico"><use href="./assets/images/icons.svg#i-check"/></svg>`.

## Editing content
- Reviews, services and case studies are plain HTML blocks in `index.html`. Copy an existing block to add one.
- Case-study "Result" lines should only state facts you can prove.
- Images: use WebP, set `width` and `height`, and add `loading="lazy"` below the fold.
