# MEKABRICKS design proposal

A visual proposal for a single-page React application, prepared separately from the live React/Vite site:

- [Open the design proposal](./proposal.html)

## Direction

A sturdy, quiet industrial system built around supplied MEKABRICKS photography and the untouched official PNG logo. Charcoal organizes the main action areas, concrete gray separates working sections, and orange points to primary choices. WhatsApp green is used only for WhatsApp actions.

The website is one continuous page. Header links scroll to Home, Products, Calculator, Gallery, About and Contact sections. Choosing a category changes the catalogue section in place, with a back-to-catalogue control; it does not load or navigate to a separate page. The quote list, calculator, gallery viewer and map remain in the same application state.

The homepage uses a split photographic hero with a stable headline and simple slide controls, followed by a three-column product catalogue and concise ordering proof. Category browsing uses confirmed inventory data only, with filter chips and per-option quotation actions. Mobile keeps language and menu access in the header and a separate call/WhatsApp bar below the content.

## Tokens

| Role | Proposal |
| --- | --- |
| Brand orange | `#F36B16` |
| Action orange | `#B93F00` |
| Charcoal | `#202427` |
| Concrete gray | `#E8E8E5` |
| Off-white | `#F7F7F4` |
| Ink | `#171A1C` |
| Muted text | `#596166` |
| Dark surface | `#292E32` |
| WhatsApp | `#128C45` |
| Display / body | Barlow Condensed 600–800 / Inter 400–700 |
| Spacing | 4, 8, 12, 16, 24, 32, 48, 64, 96 px |
| Radius / shadow | 8–12 px / `0 8px 24px #171a1c12` |
| Motion | 180 ms controls; 5–7 s slideshow; autoplay off for reduced motion |

Contrast intent: `#B93F00` on white for primary buttons, white on charcoal, ink on light surfaces and green reserved for WhatsApp. Keyboard focus uses a visible 3 px blue outline. Interactive controls target at least 44 px.

## Components and states

- Sticky section navigation, language switch, theme toggle and compact mobile menu.
- In-place catalogue/category state with a back-to-catalogue action; no full-page navigation.
- Primary, WhatsApp, secondary and icon buttons.
- Category product cards, variation cards, filters and quote list.
- Labeled calculator fields, contrasting estimate panel and WhatsApp request.
- Gallery filters, image viewer, captions and navigation controls.
- Map information panel, current-location action, route action and Google Maps link.
- States: default, hover, focus, active, disabled, loading, error, missing image, empty category and inventory to confirm.

## Content still needing confirmation

The code currently has no business address configured. The existing image set contains both client-supplied WhatsApp photos and illustrative catalogue artwork. The proposal marks this distinction and does not infer stock from pictures. Confirm each photo's subject and publication role, product dimensions and variations, stock and bag sizes, and the exact business location before those details appear as factual site content.

The supplied logo PNG and JPEG appeared visually identical and both show a pale background. The proposal uses the original PNG without edits. A transparent or horizontal logo would improve dark-footer placement, but it is optional and needs client approval.

## Implementation sequence after direction approval

1. Keep one React/Vite single-page application and section navigation; centralize design tokens and set responsive theme variables.
2. Refactor existing views into shared buttons, form fields, cards, filters, gallery and map components.
3. Add in-place category browsing and empty/loading/unconfirmed states based on verified inventory.
4. Implement carousel controls, theme persistence, responsive navigation, accessible gallery behaviour and map fallbacks.
5. Replace illustrative imagery only where client-supplied photographs are confirmed to represent that product or location.
