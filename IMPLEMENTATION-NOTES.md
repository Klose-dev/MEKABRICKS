# MEKABRICKS website

The site is one React/Vite single-page application with anchored sections for Home, Products, Calculator, Gallery, Location, About and Contact. Section links use the URL hash and browser history. Product-category browsing switches in place inside the Products section.

## Run locally

```powershell
npm install
npm run dev
```

## Language and theme

- The EN / FR selector translates navigation, product labels, calculator fields, gallery controls, location states, contact form labels and WhatsApp messages.
- Language preference is stored in local browser storage and updates the document language.
- Theme follows the device preference on first visit. The light/dark choice is saved for later visits.

## Product references and quotations

- Product photos remain in their supplied folders under `public/images/`. The Building Blocks, Paving Blocks, Floor Decking Blocks and cement folders currently contain reference photos; the site labels them as photos to identify, not confirmed stock or product variations.
- Floor decking blocks use `dacking.jpeg` as the category-card and first displayed image.
- Foundation blocks and other concrete materials currently have no supplied reference photos. Their cards and category states show this clearly.
- Product type, cement bag weight and requested quantity are separate fields. Product details and availability still need confirmation from MEKABRICKS.
- The quotation list stays in React state for the current browser session and is sent to WhatsApp.
- The calculator is a planning estimate, not an engineering specification.

## Gallery and location

- The gallery filters supplied reference photos and opens a keyboard and touch friendly image viewer.
- No business address is configured in `src/data/content.js`. The map section shows an unconfirmed-location state and keeps Google Maps and directions disabled until the business confirms an address.
- Current-location permission is requested only after the visitor uses that control.

## Contact and assets

- Contact form submissions open a prepared WhatsApp message; no backend stores them.
- The official logo asset is used as supplied.
- Barlow Condensed and Inter load from Google Fonts with local system fallbacks. Reduced-motion preferences disable slideshow autoplay and decorative animation.
