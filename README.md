# Shreeja Soft website

Static website (HTML + CSS + JS). No build step - open `index.html` in a browser, or upload the folder to any hosting / VPS.

## Pages
- `index.html` - home: hero, services, work, why us, how we work, reviews, contact
- `faq.html`, `privacy.html`, `terms.html` - inner pages (same header, footer and theme)

## Menu
Services, Work, Reviews, Contact + the **Get a quote** button (7 links reduced to 4).

## Two different forms
| Form | Where | Fields | Purpose |
|---|---|---|---|
| **Get a quote** popup | Every "Get a quote" / "Get a free quote" button, and every service card | Step 1: services (multi-select) + details. Step 2: budget + timeline. Step 3: name, email, phone, company | Sales leads. Services cards pre-select the service. |
| **Contact** form | Contact section on the home page | Name, email, message | Simple questions / hello |

Each submission also sends `form_type` (`quote` or `contact`) and the `page` it came from, so you can tell them apart.
Both forms have a hidden spam-trap field (`website`).

### Connect the forms (do this before going live)
Open `assets/js/main.js` and fill the two lines at the top:
```js
var CONFIG = {
  quoteEndpoint:   '',   // e.g. 'https://formspree.io/f/xxxx'
  contactEndpoint: '',   // same URL, or a different one
  ...
};
```
The URL can be Formspree, a Google Apps Script web app (to fill a Google Sheet), or your own PHP/Node API that accepts a POST.
While a URL is empty, the form opens the visitor's email app with everything pre-filled to shreejasoft@gmail.com, so no enquiry is lost.

## Brand
Logo: `assets/images/brand/` (colour, white, mark, no-tagline versions). PNG/favicons are in `assets/images/`.

Colours - change them in one place, `:root` at the top of `assets/css/style.css`:
| Use | Colour |
|---|---|
| Buttons and links (logo navy) | `#14409F` |
| Headings, dark sections, button hover | `#0B1F3A` |
| Small accents (logo teal) | `#0DB3C3` |
| Soft section background | `#F4F7FB` |

Buttons: `btn btn-cta` (main), `btn btn-ghost` (second), `btn btn-white` / `btn btn-outline-white` (on dark backgrounds).
Font: Plus Jakarta Sans (bundled in `assets/fonts/jakarta`, works offline).

## Before going live
1. Fill the form URLs (above).
2. Social links were removed because they pointed to `#`. Add real LinkedIn/GitHub links to the footer when ready.
3. `og:image` uses `https://www.shreejasoft.com/assets/images/og-image.png`. Change the domain in each page `<head>` if needed.
4. **Upwork link:** already set to your profile. To change it, search for `~01d01339398b9242cd` in the HTML files.

## What changed in v2
- Buttons: one system, solid blue pill. The coral colour and glow shadows are gone.
- Simpler, modern layout: left-aligned headings, fewer words, more white space.
- Removed: Team section, About section (merged into "Why us"), Technologies grid (now one line), quick-enquiry card, preloader, scroll animations (AOS).
- Services reduced from 9 to 6, reviews cards simplified, project descriptions shortened.
- New quote popup (native `<dialog>`, keyboard accessible) and a separate simple contact form.

## What changed in v4
- New animated hero (browser + code + phone mockup, rotating headline word, aurora background). No stock photo needed.
- Removed the duplicate "Trusted by clients" section; countries now live in the Reviews header.
- Upwork profile added to hero, reviews, CTA banner, contact, footer and schema.org `sameAs`.
- Animations: scroll reveal, tech marquee, card tilt, hero parallax, scroll progress bar, gradient buttons. All respect `prefers-reduced-motion`.
