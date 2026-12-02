/**
 * src/utils/formatters.js
 * Форматтеры цен (UZS / USD) и пробега для AutoUz.
 *
 * Используется совместно с escapeHtml / sanitizeUrl из src/utils/sanitize.js.
 * Не импортировать sanitize.js здесь — форматтеры работают только с числами и строками.
 */

/** Курс UZS за 1 USD (резервный, если нет данных из API). */
export const DEFAULT_USD_TO_UZS_RATE = 12_900;

// ─────────────────────────────────────────────────────────────
// Внутренние хелперы
// ─────────────────────────────────────────────────────────────

/**
 * Приводит значение к неотрицательному числу.
 * @param {unknown} value
 * @returns {number}
 */
function toSafeNumber(value) {
  if (value === null || value === undefined || value === '') return 0;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

/**
 * Разбивает целое число на группы по 3 цифры пробелами (российский/узбекский стандарт).
 * @param {number} value
 * @returns {string}
 */
function groupDigits(value) {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

// ─────────────────────────────────────────────────────────────
// Публичное API
// ─────────────────────────────────────────────────────────────

/**
 * Форматирует цену в UZS.
 * Принимает значение поля `priceUZS` из server/db.json напрямую.
 *
 * @param {unknown} priceUZS  Цена в узбекских сумах.
 * @param {{ suffix?: string }} [options]
 * @returns {string}  Пример: «419 000 000 UZS»
 */
export function formatUzsPrice(priceUZS, { suffix = 'UZS' } = {}) {
  return `${groupDigits(toSafeNumber(priceUZS))} ${suffix}`.trim();
}

/**
 * Форматирует цену в USD.
 * Принимает значение поля `priceUSD` из server/db.json напрямую.
 *
 * @param {unknown} priceUSD  Цена в долларах США.
 * @returns {string}  Пример: «$32,500»
 */
export function formatUsdPrice(priceUSD) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(toSafeNumber(priceUSD));
}

/**
 * Универсальный форматтер цены.
 * Автоматически выбирает нужное поле объекта авто по валюте.
 *
 * @param {unknown}        priceUzsOrUsd  priceUZS или priceUSD — зависит от `currency`.
 * @param {'UZS' | 'USD'}  currency       Валюта для отображения.
 * @returns {string}
 *
 * @example
 * formatPrice(car.priceUZS, 'UZS') // → '419 000 000 UZS'
 * formatPrice(car.priceUSD, 'USD') // → '$32,500'
 */
export function formatPrice(priceUzsOrUsd, currency = 'USD') {
  return String(currency).toUpperCase() === 'UZS'
    ? formatUzsPrice(priceUzsOrUsd)
    : formatUsdPrice(priceUzsOrUsd);
}

/**
 * Конвертирует сумму из USD в UZS.
 *
 * @param {unknown} usdAmount  Сумма в USD.
 * @param {number}  [rate]     Курс: сколько UZS за 1 USD.
 * @returns {number}
 */
export function convertUsdToUzs(usdAmount, rate = DEFAULT_USD_TO_UZS_RATE) {
  const safeRate =
    Number.isFinite(Number(rate)) && Number(rate) > 0 ? Number(rate) : DEFAULT_USD_TO_UZS_RATE;
  return Math.round(toSafeNumber(usdAmount) * safeRate);
}

/**
 * Форматирует пробег.
 * Принимает значение поля `mileage` из server/db.json (число km).
 *
 * @param {unknown} mileage  Пробег в км.
 * @param {string}  [unit]   Единица измерения (по умолчанию «км»).
 * @returns {string}  Пример: «0 км», «24 500 км»
 *
 * Если пробег равен 0, возвращает «Новый» — удобно для карточки.
 */
export function formatMileage(mileage, unit = 'км') {
  const km = toSafeNumber(mileage);
  if (km === 0) return 'Новый';
  return `${groupDigits(km)} ${unit}`.trim();
}
