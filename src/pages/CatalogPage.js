import { renderToContainer } from '../core/component.js';
import {
  isFavorite,
  loadInitialData,
  resetFilters,
  selectFilteredCars,
  setFilters,
  store,
  toggleCompare,
  toggleFavorite,
} from '../core/store.js';
import { CAR_PLACEHOLDER, CarCard, getFuelBadgeClass } from '../components/cars/CarCard.js';
import { Modal, closeModal, openModal } from '../components/ui/Modal.js';
import { formatMileage, formatUsdPrice, formatUzsPrice } from '../utils/formatters.js';
import { escapeHtml, sanitizeUrl } from '../utils/sanitize.js';
import { CarFilters } from '../components/cars/CarFilters.js';

const PAGE_SIZE = 4;
const QUICK_VIEW_MODAL_ID = 'catalog-quick-view-dialog';

/**
 * Рендерит содержимое модального окна быстрого просмотра автомобиля.
 * @param {Object} car
 * @param {'UZS'|'USD'} currency
 * @returns {string}
 */
function renderQuickViewModal(car, currency) {
  const safeId = escapeHtml(car?.id ?? '');
  const title = `${car?.brand || ''} ${car?.model || ''}`.trim() || 'Автомобиль';
  const rawImg = Array.isArray(car?.images) && car.images.length > 0 ? car.images[0] : '';
  const imageUrl = sanitizeUrl(String(rawImg || ''), CAR_PLACEHOLDER, {
    allowedProtocols: ['http:', 'https:'],
  });
  const isUzs = currency === 'UZS';
  const primaryPrice = isUzs ? formatUzsPrice(car?.priceUZS) : formatUsdPrice(car?.priceUSD);
  const secondaryPrice = isUzs ? formatUsdPrice(car?.priceUSD) : formatUzsPrice(car?.priceUZS);
  const specs = car?.specs || {};
  const fuelBadgeClass = getFuelBadgeClass(car?.fuelType);

  const infoRows = [
    ['Город', car?.city],
    ['Кузов', car?.bodyType],
    ['Пробег', formatMileage(car?.mileage)],
    ['Коробка', car?.transmission],
    ['Двигатель', specs.engine],
    ['Мощность', specs.powerHp ? `${specs.powerHp} л.с.` : ''],
  ].filter(([, val]) => val !== undefined && val !== null && String(val).trim() !== '');

  const contentHtml = `
    <div class="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
      <div class="sm:col-span-6">
        <img
          src="${escapeHtml(imageUrl)}"
          alt="${escapeHtml(title)}"
          class="w-full h-48 sm:h-56 object-cover rounded-xl bg-base-200"
          onerror="this.onerror=null;this.src='${escapeHtml(CAR_PLACEHOLDER)}'"
        />
      </div>
      <div class="sm:col-span-6 space-y-3">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="badge ${car?.inStock ? 'badge-success' : 'badge-warning'} badge-sm font-semibold">
            ${car?.inStock ? 'В наличии' : 'Под заказ'}
          </span>
          ${car?.year ? `<span class="badge badge-neutral badge-sm">${escapeHtml(car.year)}</span>` : ''}
          ${car?.fuelType ? `<span class="badge ${fuelBadgeClass} badge-sm">${escapeHtml(car.fuelType)}</span>` : ''}
        </div>
        <div class="bg-base-200/70 rounded-xl p-3 autouz-price">
          <div class="text-xl font-extrabold text-primary tabular-nums">${escapeHtml(primaryPrice)}</div>
          <div class="text-xs text-base-content/60 tabular-nums">${escapeHtml(secondaryPrice)}</div>
        </div>
        <dl class="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs sm:text-sm">
          ${infoRows
            .map(
              ([label, value]) => `
            <div>
              <dt class="text-base-content/60">${escapeHtml(label)}</dt>
              <dd class="font-semibold">${escapeHtml(value)}</dd>
            </div>
          `
            )
            .join('')}
        </dl>
      </div>
    </div>
  `;

  const footerHtml = `
    <a href="#/cars/${safeId}" class="btn btn-outline btn-sm sm:btn-md" data-quick-view-link>
      Подробнее
    </a>
    <a href="#/checkout/${safeId}" class="btn btn-primary btn-sm sm:btn-md" data-quick-view-link>
      Заявка / Тест-драйв
    </a>
  `;

  return Modal({
    id: QUICK_VIEW_MODAL_ID,
    title: `${title}${car?.year ? ` (${car.year})` : ''}`,
    contentHtml,
    footerHtml,
    size: 'lg',
  });
}

const SORT_OPTIONS = [
  { value: 'default', label: 'По умолчанию' },
  { value: 'price-asc', label: 'Сначала дешевле' },
  { value: 'price-desc', label: 'Сначала дороже' },
  { value: 'year-desc', label: 'Сначала новее' },
];

/**
 * Возвращает числовую цену автомобиля с учётом выбранной валюты.
 * @param {Object} car
 * @param {'UZS'|'USD'} currency
 * @returns {number}
 */
function getCarPrice(car, currency) {
  if (currency === 'USD') {
    return Number(car?.priceUSD ?? 0);
  }
  return Number(car?.priceUZS ?? 0);
}

/**
 * Сортирует массив автомобилей без мутации исходного массива.
 * @param {Object[]} cars
 * @param {string} sortBy
 * @param {'UZS'|'USD'} currency
 * @returns {Object[]}
 */
function sortCars(cars, sortBy, currency) {
  if (!Array.isArray(cars) || sortBy === 'default') {
    return cars || [];
  }

  const copy = [...cars];
  if (sortBy === 'price-asc') {
    return copy.sort((a, b) => getCarPrice(a, currency) - getCarPrice(b, currency));
  }
  if (sortBy === 'price-desc') {
    return copy.sort((a, b) => getCarPrice(b, currency) - getCarPrice(a, currency));
  }
  if (sortBy === 'year-desc') {
    return copy.sort((a, b) => Number(b?.year ?? 0) - Number(a?.year ?? 0));
  }
  return copy;
}

/**
 * Рендерит состояние «Ничего не найдено» со сбросом фильтров.
 * @returns {string}
 */
function renderEmptyState() {
  return `
    <section class="card bg-base-100 border border-base-300 shadow-sm p-5 sm:p-8 md:p-12 text-center max-w-2xl mx-auto my-6" aria-labelledby="catalog-empty-title">
      <img src="/images/empty-search.svg" alt="Автомобиль ищет дорогу к вам" class="w-full max-w-[15rem] sm:max-w-[18rem] mx-auto mb-5" width="288" height="216" />
      <h2 id="catalog-empty-title" class="text-xl sm:text-2xl font-bold mb-2">Ничего не найдено</h2>
      <p class="text-sm sm:text-base text-base-content/75 mb-6 max-w-lg mx-auto">
        По текущим параметрам поиска и фильтрации автомобили не найдены. Попробуйте сбросить фильтры.
      </p>
      <div class="card-actions justify-center">
        <button type="button" class="btn btn-primary btn-sm" data-action="reset-filters">
          Сбросить фильтры
        </button>
      </div>
    </section>
  `;
}

/**
 * Рендерит скелетон загрузки каталога.
 * @returns {string}
 */
function renderLoadingState() {
  return `
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
      ${Array.from({ length: 3 })
        .map(
          () => `
        <div class="card bg-base-100 border border-base-300 shadow-sm p-4 space-y-3">
          <div class="skeleton h-48 w-full rounded-xl"></div>
          <div class="skeleton h-5 w-2/3"></div>
          <div class="skeleton h-6 w-1/2"></div>
          <div class="skeleton h-9 w-full"></div>
        </div>
      `
        )
        .join('')}
    </div>
  `;
}

/**
 * Страница каталога автомобилей (/catalog).
 * @param {HTMLElement} outlet
 */
export async function renderCatalogPage(outlet) {
  if (!outlet) return null;

  let currency = 'UZS';
  let sortBy = 'default';
  let visibleCount = PAGE_SIZE;

  renderToContainer(
    outlet,
    `
      <section class="space-y-5 sm:space-y-6" data-page="catalog">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-base-100 border border-base-300 rounded-2xl p-4 sm:p-5 shadow-sm">
          <div>
            <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight">Каталог автомобилей</h1>
            <p class="text-sm text-base-content/70 mt-1" id="catalog-count">Загрузка каталога...</p>
          </div>

          <div class="flex flex-col sm:flex-row sm:items-center gap-3 w-full lg:w-auto">
            <input
              id="catalog-search"
              type="search"
              value="${escapeHtml(store.getState().filters?.search || '')}"
              placeholder="Поиск по марке, модели, городу..."
              class="input input-bordered input-sm w-full sm:w-56"
            />
            <select
              id="catalog-sort"
              class="select select-bordered select-sm w-full sm:w-48"
              aria-label="Сортировка автомобилей"
            >
              ${SORT_OPTIONS.map(
                (opt) =>
                  `<option value="${escapeHtml(opt.value)}">${escapeHtml(opt.label)}</option>`
              ).join('')}
            </select>
            <div class="join self-start sm:self-auto" role="group" aria-label="Валюта">
              <button type="button" class="btn btn-sm join-item btn-primary" data-currency="UZS">UZS</button>
              <button type="button" class="btn btn-sm join-item btn-ghost" data-currency="USD">USD</button>
            </div>
          </div>
        </div>

        <div id="catalog-filters">${CarFilters(store.getState(), store.getState().filters)}</div>
        <div id="catalog-alert"></div>
        <div id="catalog-content">${renderLoadingState()}</div>
        <div id="catalog-pagination" class="flex flex-col items-center gap-3 pt-2"></div>
        <div id="catalog-quick-view-root"></div>
      </section>
    `
  );

  const countEl = outlet.querySelector('#catalog-count');
  const alertEl = outlet.querySelector('#catalog-alert');
  const contentEl = outlet.querySelector('#catalog-content');
  const paginationEl = outlet.querySelector('#catalog-pagination');
  const quickViewRoot = outlet.querySelector('#catalog-quick-view-root');
  const searchEl = outlet.querySelector('#catalog-search');
  const sortEl = outlet.querySelector('#catalog-sort');
  const currencyButtons = outlet.querySelectorAll('[data-currency]');

  function syncCurrencyButtons() {
    currencyButtons.forEach((btn) => {
      const active = btn.dataset.currency === currency;
      btn.classList.toggle('btn-primary', active);
      btn.classList.toggle('btn-ghost', !active);
    });
  }

  function renderList() {
    const state = store.getState();

    if (state.loading && (!state.cars || state.cars.length === 0)) {
      if (countEl) countEl.textContent = 'Загрузка автомобилей...';
      if (contentEl) contentEl.innerHTML = renderLoadingState();
      if (paginationEl) paginationEl.innerHTML = '';
      return;
    }

    if (alertEl) {
      alertEl.innerHTML = state.error
        ? `
          <div role="alert" class="alert alert-error shadow-sm flex-wrap gap-2">
            <span>${escapeHtml(state.error)}</span>
            <button type="button" class="btn btn-sm btn-ghost" data-action="retry-load">Повторить</button>
          </div>
        `
        : '';
    }

    const filtered = selectFilteredCars(state);
    const sorted = sortCars(filtered, sortBy, currency);
    const total = sorted.length;
    const visibleCars = sorted.slice(0, visibleCount);

    if (countEl) {
      countEl.textContent = total
        ? `Найдено автомобилей: ${total}`
        : 'Автомобили не найдены';
    }

    if (!total) {
      if (contentEl) contentEl.innerHTML = renderEmptyState();
      if (paginationEl) paginationEl.innerHTML = '';
      return;
    }

    if (contentEl) {
      contentEl.innerHTML = `
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 [&_.car-card]:cursor-pointer">
          ${visibleCars
            .map((car) =>
              CarCard(car, {
                currency,
                isFavorite: isFavorite(car.id, state),
              })
            )
            .join('')}
        </div>
      `;
    }

    if (paginationEl) {
      const remaining = total - visibleCars.length;
      paginationEl.innerHTML =
        remaining > 0
          ? `
            <p class="text-xs text-base-content/60">
              Показано ${escapeHtml(visibleCars.length)} из ${escapeHtml(total)}
            </p>
            <button type="button" class="btn btn-outline btn-primary btn-sm" data-action="load-more">
              Показать ещё (${escapeHtml(remaining)})
            </button>
          `
          : `
            <p class="text-xs text-base-content/60">
              Показаны все ${escapeHtml(total)} авто
            </p>
          `;
    }
  }

  currencyButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      currency = btn.dataset.currency === 'USD' ? 'USD' : 'UZS';
      syncCurrencyButtons();
      renderList();
    });
  });

  searchEl?.addEventListener('input', (event) => {
    visibleCount = PAGE_SIZE;
    setFilters({ search: event.target.value });
  });

  outlet.querySelector('#catalog-filters')?.addEventListener('change', (event) => {
    const input = event.target.closest('[data-car-filter]');
    if (!input) return;
    const key = input.dataset.carFilter;
    const value = key === 'maxPriceUZS' ? (input.value ? Number(input.value) : null) : input.value;
    visibleCount = PAGE_SIZE;
    setFilters({ [key]: value });
  });

  sortEl?.addEventListener('change', (event) => {
    sortBy = event.target.value || 'default';
    visibleCount = PAGE_SIZE;
    renderList();
  });

  function handleOutletClick(event) {
    if (event.target.closest('[data-quick-view-link]')) {
      closeModal(QUICK_VIEW_MODAL_ID);
      return;
    }

    const actionEl = event.target.closest('[data-action]');
    if (actionEl) {
      const action = actionEl.dataset.action;
      if (action === 'toggle-favorite') {
        toggleFavorite(actionEl.dataset.carId);
      } else if (action === 'quick-view') {
        const carId = String(actionEl.dataset.carId || '');
        const car = (store.getState().cars || []).find((item) => String(item.id) === carId);
        if (car && quickViewRoot) {
          quickViewRoot.innerHTML = renderQuickViewModal(car, currency);
          openModal(QUICK_VIEW_MODAL_ID);
        }
      } else if (action === 'compare') {
        const res = toggleCompare(actionEl.dataset.carId);
        if (res.limitReached && alertEl) {
          alertEl.innerHTML = `
            <div role="alert" class="alert alert-warning shadow-sm">
              <span>Можно сравнить не более 3 автомобилей одновременно.</span>
            </div>
          `;
        }
      } else if (action === 'load-more') {
        visibleCount += PAGE_SIZE;
        renderList();
      } else if (action === 'reset-filters') {
        visibleCount = PAGE_SIZE;
        sortBy = 'default';
        if (searchEl) searchEl.value = '';
        if (sortEl) sortEl.value = 'default';
        resetFilters();
      } else if (action === 'retry-load') {
        loadInitialData({ force: true });
      }
      return;
    }

    if (event.target.closest('a, button, input, select, textarea, label')) {
      return;
    }

    const cardEl = event.target.closest('.car-card[data-car-id]');
    const carId = cardEl?.dataset?.carId;
    if (carId) {
      window.location.hash = `#/cars/${encodeURIComponent(carId)}`;
    }
  }

  outlet.addEventListener('click', handleOutletClick);

  const unsubscribe = store.subscribe(() => {
    if (!document.body.contains(outlet)) {
      unsubscribe();
      return;
    }
    renderList();
  });

  syncCurrencyButtons();
  await loadInitialData();
  renderList();

  return () => {
    outlet.removeEventListener('click', handleOutletClick);
    unsubscribe();
  };
}

export default renderCatalogPage;
