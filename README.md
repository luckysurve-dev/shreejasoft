# Shreeja Soft website

Static website (HTML + CSS + JS). No build step - open `index.html` in a browser, or upload the folder to any hosting / VPS.

## Pages
- `index.html` - home page (hero, about, services, why us, process, tech, projects, testimonials, team, contact)
- `faq.html`, `privacy.html`, `terms.html` - inner pages (same header/footer/theme)

## Brand
Logo: `assets/images/brand/`
- `shreeja-soft-logo.svg` - full logo with tagline (use on white backgrounds)
- `shreeja-soft-logo-no-tagline.svg` - compact logo used in the header
- `shreeja-soft-logo-white.svg` - for dark backgrounds (footer)
- `shreeja-soft-mark.svg` - the double-S icon only
- PNG versions: `assets/images/logonew.png`, `favicon-512.png`, `icon-192.png`, `apple-touch-icon.png`, `og-image.png` (social share image)

Colours (change them in one place: `:root` at the top of `assets/css/style.css`):
| Use | Colour |
|---|---|
| Logo teal | `#0DB3C3` |
| Logo navy | `#14409F` / `#0B3C73` |
| Headings | `#0A2540` |
| Call-to-action buttons | `#FF6B57` (coral) |
| Light section background | `#F3F8FD` |

Font: Plus Jakarta Sans (bundled in `assets/fonts/jakarta`, works offline).

## Things to finish before going live
1. **Contact form** - open `index.html`, find `<form id="contactForm" data-endpoint="">` and put your form URL in `data-endpoint` (Formspree, or your own PHP/Node API that accepts a POST). While it is empty, the form opens the visitor's email app with the message pre-filled to shreejasoft@gmail.com.
2. **Social links** - the LinkedIn / GitHub / Twitter / Instagram icons still point to `#` (same as the old site). Replace with your real profile URLs (search for `aria-label="LinkedIn"` etc. in `index.html`; the footer is repeated in every page).
3. **Social share image** - `og:image` uses `https://www.shreejasoft.com/assets/images/og-image.png`. Change the domain in the `<head>` of each page if your site lives elsewhere.
4. **Team** - the four team cards show initials. Add photos by replacing the `.team-avatar` div with an `<img>`.

## Changes from the old version
- New theme, logo and colours taken from the Shreeja Soft logo (teal + navy) with coral buttons
- Fully responsive (phone, tablet, desktop); mobile menu; no horizontal scroll
- One shared stylesheet (`assets/css/style.css`) and one script (`assets/js/main.js`) instead of CSS/JS repeated inside every page
- Images optimized: the whole site folder went from about 19 MB to about 3 MB (team photo 10 MB -> 140 KB, project screenshots cropped to the visible top part)
- Testimonial slider always shows full pages; FAQ is keyboard accessible; preloader can no longer hang
- Old Poppins/Google font download removed (fonts are local)
