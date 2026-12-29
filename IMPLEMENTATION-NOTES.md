# MEKABRICKS website

The site is one React/Vite single-page application with anchored sections for Home, About, Products, Gallery, Videos, Calculator, Feedback, FAQ and Contact. Section links use the URL hash and browser history. Product-category browsing switches in place inside the Products section.

Styling is built with Tailwind CSS v4 through `@tailwindcss/vite` and the `@import "tailwindcss";` entry in `src/index.css`. Theme tokens are exposed through `@theme inline`, dark mode uses the `data-theme` attribute via a custom `dark` variant, and the remaining layered CSS covers complex animations and legacy component details.

## Run locally

```powershell
npm install
npm run dev
```

## Language and theme

- The EN / FR selector translates navigation, product labels, calculator fields, gallery controls, feedback and contact form labels, and WhatsApp messages.
- Language preference is stored in local browser storage and updates the document language.
- Theme follows the device preference on first visit. The light/dark choice is saved for later visits.

## Product references and quotations

- Product photos remain in their supplied folders under `public/images/`. The Building Blocks, Paving Blocks, Floor Decking Blocks and cement folders currently contain reference photos; the site labels them as photos to identify, not confirmed stock or product variations.
- Floor decking blocks use `dacking.jpeg` as the category-card and first displayed image.
- Foundation blocks currently have no supplied reference photos. The category card and category state show this clearly.
- Product type, cement bag weight and requested quantity are separate fields. Product details and availability still need confirmation from MEKABRICKS.
- The "Other cement-based materials" category card has been removed following customer feedback, leaving five product categories.
- Each category has bilingual overview copy, typical applications, key-detail fields and category FAQs in `src/data/productDetails.js`. These are practical planning notes, not confirmed engineering specifications, prices or stock claims.
- Category views have deep-linkable URLs (`#products/<category-id>`) and update the document title, description, canonical, Open Graph/Twitter tags and JSON-LD at runtime (`src/lib/seo.js`). `/products/<category-id>` path parsing is also supported if the host rewrites unknown paths to `index.html`.
- The catalogue supports category search, saved categories (stored in local storage) and a block-type comparison table.

## Quotation tools and conversion tracking

- The quote list and its generated reference (for example `MK-20261227-AB12`) persist in local storage under `mekabricks-quote-items-v1` and `mekabricks-quote-reference-v1`.
- Visitors can send the list on WhatsApp, copy it, download a text copy, clear it, adjust quantities, or call the business directly. Quote messages include the reference number.
- Conversion and interaction events are emitted through `src/lib/analytics.js` (WhatsApp clicks, quote copy/download/clear, calculator use, contact submits, category views, language/theme changes and consent choices).
- Optional GA4 is loaded only when `VITE_GA_MEASUREMENT_ID` is configured **and** the visitor accepts analytics. Declining keeps all site features working. The consent banner and preference control are hidden when no measurement ID is configured.
- The calculator shows a breakdown and its assumptions, and remains a planning estimate only.

## Performance and technical SEO

- `scripts/optimize-images.mjs` uses Sharp to generate responsive WebP variants (480 px, 800 px and 1200 px where the source allows) under `public/images/optimized/` and writes `src/data/imageManifest.js` with dimensions and variant paths.
- Images render through `ImageWithFallback` with `srcset`, `sizes`, intrinsic `width`/`height`, lazy loading below the fold, async decoding, the responsive fallback and a final original-image fallback.
- The hero keeps its absolute `<img>` slideshow markup, now with responsive WebP `srcset`/`sizes`. The first slide is preloaded from `index.html`; the other slides are prefetched after page load so they do not compete with the first paint.
- The supplied 656 KB logo is resized to a 12 KB WebP (`public/mekabricks-logo.webp`) for the header/footer and preloaded; the original PNG remains available for social-preview metadata.
- Remote fonts load non-blocking (`media="print"` swapped to `all` on load) with `display=swap`, `preconnect` hints and system fallbacks, so a slow font host cannot delay first paint. `prefers-reduced-motion` disables slideshow autoplay and animation.
- Scroll reveals use `IntersectionObserver` and the Web Animations API with only `transform` and `opacity` (no blur filters, scrubbed section animations or runtime GSAP bundle). `gsap` stays installed in `package.json` for any future approved motion work but is not loaded by the page.
- The top scroll-progress bar updates through a `requestAnimationFrame`-throttled ref and `transform: scaleX()`, so scrolling does not trigger React re-renders or layout/paint animation.
- `src/lib/seo.js` injects LocalBusiness, WebSite, FAQPage, CollectionPage and BreadcrumbList JSON-LD; `public/robots.txt` is included statically.
- Running `npm run build` calls `scripts/generate-seo-files.mjs`. It writes `dist/sitemap.xml` and a `Sitemap:` line in `dist/robots.txt` only when `VITE_SITE_URL` is set, so no unconfirmed domain is invented. Set `VITE_SITE_URL` before the final deployment build.
- Google Business Profile, hosting/CDN caching, uptime monitoring and Search Console submission require the business owner's accounts and confirmed domain; they are documented here as launch steps rather than fabricated settings.

## Legal, privacy and accessibility

- Bilingual privacy and terms dialogs are in `src/data/legalCopy.js` and open from the footer.
- Legal copy describes local browser storage, WhatsApp handoff, optional consent-gated analytics and product/calculator limitations. Have final wording reviewed for the business's jurisdiction before launch.
- Interactive controls keep visible focus styles, 44 px touch targets where practical, keyboard lightbox/dialog handling, skip-to-content link and reduced-motion support.
- `npm run check` validates bilingual UI keys, product detail/FAQ/application data, legal sections, referenced images and required SEO assets.

## Business data still to confirm

- Exact street address and opening hours (`business = { address: '', hours: '' }` in `src/data/content.js`), plus a Google Business Profile.
- Official Facebook/Instagram/LinkedIn/TikTok links (the business email `Couragemenumeka@gmail.com` is configured).
- Real customer testimonials and permissioned project photos (none have been invented).
- Confirmed prices, stock levels, block face sizes, cement bag weights and delivery charges/times.
- Production domain (`VITE_SITE_URL`) and analytics ID (`VITE_GA_MEASUREMENT_ID`).

## Gallery

- The gallery filters supplied reference photos and opens a keyboard and touch friendly image viewer with neutral captions showing the category and reference number.
- The "Our materials / Choose a product category" cards carry bilingual, attention-grabbing descriptions based on block type (foundation, building, floor decking, paving or cement) that highlight MEKABRICKS vibrated blocks. The first category card shows its lead description above the reference count, and each sub-image inside a category detail gets its own rotating description in the card copy and image alt text. Copy lives in `src/data/uiCopy.js` (`material*` keys) with rotation in `src/data/content.js` (`materialCaptionKey`). `npm run check` verifies every description exists in EN/FR, mentions vibrated blocks, and contains no dash used to join words.
- The embedded map section has been removed following customer feedback. Contact details and the footer Google Maps link remain available for visitors who need directions.
- The visitor feedback section remains in place and sends prepared feedback to the team on WhatsApp.

## Videos

- Supplied MP4 files live in `public/videos/` and are listed in `src/data/videos.js`.
- `npm run posters:videos` generates lightweight WebP poster thumbnails in `public/videos/posters/` from existing supplied photos (no `ffmpeg` required); update `src/data/videos.js` when adding or renaming videos.
- The `#videos` section (`src/components/VideoSection.jsx`) shows a two-column card grid with poster + Play button. Nothing loads until the visitor taps Play, then the native `<video>` player opens with controls and sound. Captions are placeholders until MEKABRICKS confirms titles/descriptions.
- `npm run check` validates that every video, poster and bilingual title exists.

## Contact and assets

- Contact form submissions open a prepared WhatsApp message; no backend stores them.
- The official logo is served as a resized WebP for the site UI; the supplied PNG stays in `public/` for social-preview metadata.
- Barlow Condensed and Inter load non-blocking from Google Fonts with local system fallbacks. Reduced-motion preferences disable slideshow autoplay and decorative animation.
