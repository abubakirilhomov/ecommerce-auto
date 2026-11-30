# AGENTS.md

## Project Overview
Avto Market — static ES module web application styled with Tailwind CSS, DaisyUI, and iOS-inspired CSS variables.

## Key Conventions
- Escape all user/catalog strings with `escapeHtml` from `src/utils/sanitize.js` before inserting into HTML templates.
- Validate all image URLs with `sanitizeUrl` and phone links with `sanitizePhoneHref` from `src/utils/sanitize.js`.
- Format prices (USD / UZS) and mileage exclusively via `src/utils/formatters.js`.
- Use DaisyUI component classes (`card`, `card-body`, `card-title`, `card-actions`, `badge`, `btn`) in UI components under `src/components/`.
- Run `npm run build` (or `node scripts/build.mjs`) before committing.
