# MEKABRICKS

MEKABRICKS is a construction materials manufacturer and supplier serving projects across Cameroon, including Yaoundé and Douala. We specialise in concrete foundation, building, floor decking and paving blocks, as well as cement and related materials.

The site is built with React 19, Vite 7 and Tailwind CSS v4 (`@tailwindcss/vite`).

## Run locally

```powershell
npm install
npm run dev
```

## Production build and checks

```powershell
npm run optimize:images   # regenerates WebP variants and src/data/imageManifest.js
npm run check             # validates catalogue data, translations, legal copy and image files
npm run build             # builds and generates dist/robots.txt (+ dist/sitemap.xml when VITE_SITE_URL is set)
npm run preview
```

Copy `.env.example` to `.env` (or set environment variables in the hosting dashboard) when the confirmed production URL and/or analytics ID are available:

- `VITE_SITE_URL` — confirmed production URL, used to generate `dist/sitemap.xml` and the `Sitemap:` line in `dist/robots.txt`.
- `VITE_GA_MEASUREMENT_ID` — optional Google Analytics 4 measurement ID. If empty, analytics and the consent banner stay disabled.

No address, opening hours, social links, prices or detailed product specifications have been invented. The site states that these details are confirmed on request until MEKABRICKS supplies them.
