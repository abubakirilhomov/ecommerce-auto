# Architecture

## Directory Structure
- `index.html` — Entry HTML shell loading DaisyUI, Tailwind CSS, `style.css`, and `main.js` as an ES module.
- `style.css` — Light/dark CSS custom properties and iOS-inspired visual styles.
- `main.js` — Application state, filtering/sorting, currency switching (`USD` / `UZS`), theme switching, modals, and event delegation.
- `src/data/cars.js` — Initial vehicle catalog (`INITIAL_CARS`).
- `src/utils/sanitize.js` — XSS protection helpers (`escapeHtml`, `sanitizeUrl`, `sanitizePhoneHref`).
- `src/utils/formatters.js` — Currency (`USD` / `UZS`) and mileage formatters (`formatPrice`, `formatUsdPrice`, `formatUzsPrice`, `convertUsdToUzs`, `formatMileage`).
- `src/components/cars/CarCard.js` — DaisyUI vehicle card renderer (`CarCard`, `getFuelBadgeClass`, `DEFAULT_CAR_IMAGE`).
- `scripts/build.mjs` — Dependency-free Node build and verification script outputting into `dist/`.
