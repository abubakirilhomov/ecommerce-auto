# Done

## T-201 — Форматтеры цен (UZS / USD), пробега и компонент CarCard
- **Исполнитель:** Ислом
- **Файлы:**
  - `src/utils/formatters.js` — `convertUsdToUzs`, `formatUsdPrice`, `formatUzsPrice`, `formatPrice`, `formatMileage`
  - `src/utils/sanitize.js` — `escapeHtml`, `sanitizeUrl`, `sanitizePhoneHref`
  - `src/components/cars/CarCard.js` — `CarCard`, `getFuelBadgeClass`, `DEFAULT_CAR_IMAGE` (с классами DaisyUI)
  - `src/data/cars.js`, `main.js`, `index.html`, `style.css` — интеграция каталога, переключателя валют USD / UZS и карточек
  - `package.json`, `scripts/build.mjs` — скрипт сборки и проверки `npm run build`
- **Статус:** Выполнено, сборка и модульные проверки пройдены.
