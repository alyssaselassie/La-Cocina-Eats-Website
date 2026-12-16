# La Cocina Eats website

Website for La Cocina Eats, Chef Johana's Latin, family-owned catering company in Myrtle Beach, SC.
Live at https://alyssaselassie.github.io/La-Cocina-Eats-Website/

Plain HTML and CSS, no build step. Fonts, GSAP and Lenis are self-hosted in `assets/` (licenses in `assets/licenses/`).

| Page | File |
|---|---|
| Home | `index.html` |
| Menu & pricing | `menu.html` |
| Gallery | `gallery.html` |
| Blog | `blog.html`, `blog-pilon.html` |
| Request a quote | `contact.html` |
| Privacy policy | `privacy.html` |
| Catering terms | `terms.html` |
| Not found | `404.html` |

## Still to do before sharing widely
- Replace the bracketed placeholders, like [PRICE], [PHONE NUMBER], [EMAIL ADDRESS] and [DATE], including in `privacy.html` and `terms.html`. These two pages are starting templates, not legal advice.
- Add real photos in place of the labeled photo boxes, with a short description in each image's `alt` text.
- Connect the quote form and email sign-up to a service such as Formspree, then send the form data where `assets/js/site.js` says TODO. Turn on that service's spam filter too; the forms already have a hidden honeypot field.
- Optional analytics: paste a GoatCounter script where `<head>` says Analytics. It sets no cookies, so no cookie banner is needed.
- In Settings → Pages, tick **Enforce HTTPS**. After buying a custom domain, add it in Settings → Pages and update the canonical, social, sitemap and 404 links to it.
