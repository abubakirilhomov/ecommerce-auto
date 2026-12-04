/**
 * src/components/cars/CarCard.js
 * Компонент карточки автомобиля для AutoUz.
 *
 * Схема полей объекта `car` берётся строго из server/db.json:
 *   id, brand, model, year, priceUZS, priceUSD, fuelType,
 *   bodyType, transmission, mileage, city, images[]
 *
 * Зависимости:
 *   - escapeHtml, sanitizeUrl  из src/utils/sanitize.js
 *   - formatUzsPrice, formatUsdPrice, formatMileage  из src/utils/formatters.js
 */

import { escapeHtml, sanitizeImageSrc } from '../../utils/sanitize.js';
import { formatUzsPrice, formatUsdPrice, formatMileage } from '../../utils/formatters.js';

// ─────────────────────────────────────────────────────────────
// Константы
// ─────────────────────────────────────────────────────────────

/** Fallback-изображение согласно заданию T-201. */
export const CAR_PLACEHOLDER = '/images/car-placeholder.svg';

/** Соответствие типа топлива → классы DaisyUI badge. */
const FUEL_BADGE_CLASS = {
  'Бензин':  'badge-warning',
  'Дизель':  'badge-accent',
  'Гибрид':  'badge-info',
  'Электро': 'badge-success',
};

// ─────────────────────────────────────────────────────────────
// Внутренние хелперы
// ─────────────────────────────────────────────────────────────

/**
 * Возвращает класс DaisyUI badge для типа топлива.
 * @param {string} fuelType
 * @returns {string}
 */
export function getFuelBadgeClass(fuelType) {
  return FUEL_BADGE_CLASS[String(fuelType ?? '').trim()] ?? 'badge-neutral';
}

/**
 * Возвращает безопасный URL первого изображения из массива images.
 * Если массив пуст или URL небезопасен — возвращает CAR_PLACEHOLDER.
 * @param {unknown[]} images
 * @returns {string}
 */
function resolveImage(images) {
  const url = Array.isArray(images) && images.length > 0 ? images[0] : '';
  return sanitizeImageSrc(String(url ?? ''), CAR_PLACEHOLDER);
}

// ─────────────────────────────────────────────────────────────
// Компонент
// ─────────────────────────────────────────────────────────────

/**
 * Рендерит HTML-строку карточки автомобиля.
 *
 * @param {Object}  car             Объект авто из server/db.json.
 * @param {Object}  [options]
 * @param {'UZS'|'USD'} [options.currency='UZS']  Основная валюта отображения.
 * @param {boolean} [options.isFavorite=false]      Признак «в избранном».
 * @returns {string}  Готовый HTML для вставки через innerHTML.
 */
export function CarCard(car, options = {}) {
  const { currency = 'UZS', isFavorite = false } = options;

  // ── Данные из db.json ───────────────────────────────────────
  const id           = escapeHtml(car?.id          ?? '');
  const brand        = escapeHtml(car?.brand        ?? '');
  const model        = escapeHtml(car?.model        ?? '');
  const year         = escapeHtml(car?.year         ?? '');
  const fuelType     = escapeHtml(car?.fuelType     ?? '');
  const bodyType     = escapeHtml(car?.bodyType     ?? '');
  const transmission = escapeHtml(car?.transmission ?? '');
  const city         = escapeHtml(car?.city         ?? '');

  const title = `${brand} ${model}`.trim() || 'Автомобиль';
  const brandKey = String(car?.brand || '').toLowerCase().replace(/[^a-z]/g, '');
  const brandLogo = ({ chevrolet: 'chevrolet', byd: 'byd', kia: 'kia', hyundai: 'hyundai', chery: 'chery', jetour: 'jetour', liauto: 'li-auto' })[brandKey];

  // ── Цены (строго priceUZS и priceUSD из db.json) ───────────
  const isUzs = String(currency).toUpperCase() === 'UZS';
  const primaryPrice   = isUzs
    ? formatUzsPrice(car?.priceUZS)
    : formatUsdPrice(car?.priceUSD);
  const secondaryPrice = isUzs
    ? formatUsdPrice(car?.priceUSD)
    : formatUzsPrice(car?.priceUZS);

  // ── Пробег ─────────────────────────────────────────────────
  const mileageText = escapeHtml(formatMileage(car?.mileage));

  // ── Изображение (images[0] fallback '/images/car-placeholder.svg') ─
  const imageUrl      = resolveImage(car?.images);
  const imageSafeUrl  = escapeHtml(imageUrl);
  const placeholderSafe = escapeHtml(CAR_PLACEHOLDER);

  // ── Топливо badge ──────────────────────────────────────────
  const fuelBadgeClass = getFuelBadgeClass(car?.fuelType);

  // ── Ссылка «Подробнее» — строго #/cars/${id} ───────────────
  const detailHref = id ? escapeHtml(`#/cars/${id}`) : '#';

  // ── HTML ───────────────────────────────────────────────────
  return `
<article
  class="car-card card bg-base-100 border border-base-300 shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden"
  data-car-id="${id}"
>
  <figure class="relative h-52 w-full overflow-hidden bg-base-200">
    <img
      src="${imageSafeUrl}"
      alt="${title} ${year}"
      loading="lazy"
      class="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
      onerror="this.onerror=null;this.src='${placeholderSafe}'"
    />

    <!-- Gradient overlay -->
    <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/10"></div>

    <!-- Top badges: year + bodyType -->
    <div class="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
      ${brandLogo ? `<img src="/images/brands/${brandLogo}.svg" alt="${brand} logotipi" class="w-12 h-8 rounded bg-white/90 object-contain p-1" loading="lazy" />` : ''}
      ${year ? `<span class="badge badge-neutral badge-sm font-semibold">${year}</span>` : ''}
      ${bodyType ? `<span class="badge badge-ghost badge-sm bg-base-100/90 font-medium">${bodyType}</span>` : ''}
    </div>

    <!-- Favorite button -->
    <button
      type="button"
      class="btn btn-circle btn-sm bg-black/50 border-0 text-white hover:bg-black/70 absolute top-3 right-3"
      data-action="toggle-favorite"
      data-car-id="${id}"
      aria-label="${isFavorite ? 'Убрать из избранного' : 'Добавить в избранное'}"
      aria-pressed="${isFavorite}"
    >
      <svg xmlns="http://www.w3.org/2000/svg"
        class="w-4 h-4 ${isFavorite ? 'fill-error text-error' : 'fill-none text-white'}"
        viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
      </svg>
    </button>

    <!-- Bottom: city + fuelType -->
    <div class="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
      ${city ? `<span class="badge badge-neutral badge-sm bg-black/60 border-0 text-white">${city}</span>` : '<span></span>'}
      ${fuelType ? `<span class="badge ${fuelBadgeClass} badge-sm font-semibold">${fuelType}</span>` : ''}
    </div>
  </figure>

  <div class="card-body p-4 gap-3">
    <!-- Title -->
    <h3 class="card-title text-base font-bold leading-tight line-clamp-1">${title}</h3>

    <!-- Price block -->
    <div class="autouz-price">
      <p class="text-xl font-extrabold text-primary tabular-nums leading-tight">
        ${escapeHtml(primaryPrice)}
      </p>
      <p class="text-xs text-base-content/50 tabular-nums">
        ${escapeHtml(secondaryPrice)}
      </p>
    </div>

    <!-- Specs chips: mileage + transmission -->
    <div class="flex flex-wrap gap-1.5 text-xs">
      <span class="badge badge-outline badge-sm">${mileageText}</span>
      ${transmission ? `<span class="badge badge-outline badge-sm">${transmission}</span>` : ''}
    </div>

    <!-- Actions -->
    <div class="card-actions mt-1 gap-2">
      <a
        href="${detailHref}"
        class="btn btn-primary btn-sm flex-1"
        data-link
        aria-label="Подробнее о ${title}"
      >
        Подробнее
      </a>
      <button
        type="button"
        class="btn btn-outline btn-sm btn-square"
        data-action="quick-view"
        data-car-id="${id}"
        title="Быстрый просмотр"
        aria-label="Быстрый просмотр ${title}"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none"
          viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
        </svg>
      </button>
      <button
        type="button"
        class="btn btn-outline btn-sm"
        data-action="compare"
        data-car-id="${id}"
        aria-label="Сравнить ${title}"
      >
        Сравнить
      </button>
    </div>
  </div>
</article>
  `.trim();
}

export default CarCard;
