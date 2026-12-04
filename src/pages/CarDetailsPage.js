import { renderToContainer } from '../core/component.js';
import {
  isFavorite,
  isInCompare,
  loadInitialData,
  store,
  toggleCompare,
  toggleFavorite,
} from '../core/store.js';
import { Car3DViewer, initCar3DViewer } from '../components/cars/Car3DViewer.js';
import { CarCard, getFuelBadgeClass } from '../components/cars/CarCard.js';
import { LoanCalculator, initLoanCalculator } from '../components/cars/LoanCalculator.js';
import { CarVideoSection, initCarVideoSection } from '../components/cars/CarVideoSection.js';
import { formatMileage, formatUsdPrice, formatUzsPrice } from '../utils/formatters.js';
import { escapeHtml, sanitizeUrl } from '../utils/sanitize.js';
import { showToast } from '../components/ui/Toast.js';

/**
 * Рендерит таблицу технических характеристик автомобиля.
 * @param {Object} car
 * @returns {string}
 */
function renderSpecsTable(car) {
  const specs = car?.specs || {};
  const rows = [
    ['Марка', car?.brand],
    ['Модель', car?.model],
    ['Год выпуска', car?.year],
    ['Тип кузова', car?.bodyType],
    ['Двигатель', specs.engine],
    ['Мощность', specs.powerHp ? `${specs.powerHp} л.с.` : ''],
    ['Разгон 0–100 км/ч', specs.acceleration],
    ['Топливо', car?.fuelType],
    ['Коробка передач', car?.transmission],
    ['Пробег', formatMileage(car?.mileage)],
    ['Цвет', specs.color],
    ['Город', car?.city],
  ].filter(([, value]) => value !== undefined && value !== null && String(value).trim() !== '');

  return `
    <div class="card bg-base-100 border border-base-300 shadow-sm overflow-hidden">
      <div class="card-body p-4 sm:p-5">
        <h2 class="card-title text-lg font-bold mb-2">Технические характеристики</h2>
        <div class="overflow-x-auto">
          <table class="table table-zebra table-sm sm:table-md">
            <tbody>
              ${rows
                .map(
                  ([label, value]) => `
                <tr>
                  <th class="font-medium text-base-content/70 w-2/5 sm:w-1/2 break-words">${escapeHtml(label)}</th>
                  <td class="font-semibold break-words">${escapeHtml(value)}</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

/**
 * Рендерит карточку автосалона (дилера).
 * @param {Object|undefined} dealer
 * @returns {string}
 */
function renderDealerBlock(dealer) {
  if (!dealer) return '';

  const phoneRaw = String(dealer.phone || '').replace(/\s+/g, '');
  const phoneHref = sanitizeUrl(phoneRaw ? `tel:${phoneRaw}` : '', '', {
    allowedProtocols: ['tel:'],
  });

  return `
    <div class="card bg-base-200/70 border border-base-300 p-4 space-y-2">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="font-bold text-base min-w-0 break-words">${escapeHtml(dealer.name)}</div>
        ${
          dealer.verified
            ? '<span class="badge badge-success badge-sm font-semibold">Проверенный салон</span>'
            : ''
        }
      </div>
      <p class="text-xs text-base-content/75">
        ${escapeHtml(dealer.city)}${dealer.address ? `, ${escapeHtml(dealer.address)}` : ''}
      </p>
      <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
        ${
          dealer.rating
            ? `<span class="badge badge-ghost badge-sm">★ ${escapeHtml(dealer.rating)}</span>`
            : '<span></span>'
        }
        ${
          phoneHref
            ? `<a href="${escapeHtml(phoneHref)}" class="btn btn-outline btn-success btn-xs">${escapeHtml(dealer.phone)}</a>`
            : ''
        }
      </div>
    </div>
  `;
}

/**
 * Рендерит экран «Автомобиль не найден».
 * @param {string} carId
 * @returns {string}
 */
function renderNotFound(carId) {
  return `
    <div class="card bg-base-100 border border-base-300 shadow-md p-6 sm:p-12 text-center max-w-xl mx-auto">
      <h1 class="text-2xl font-bold mb-2">Автомобиль не найден</h1>
      <p class="text-sm text-base-content/70 mb-6">
        Объявление <span class="font-mono font-semibold">${escapeHtml(carId || '—')}</span> не найдено или было снято с продажи.
      </p>
      <div class="card-actions justify-center">
        <a href="#/catalog" class="btn btn-primary btn-sm">Вернуться в каталог</a>
      </div>
    </div>
  `;
}

/**
 * Рендерит блок «Похожие автомобили» (до 3 карточек).
 * Похожие = тот же bodyType ИЛИ та же марка brand, исключая текущее авто.
 * @param {Object} currentCar
 * @param {Object[]} allCars
 * @param {Object} state
 * @returns {string}
 */
function renderSimilarCars(currentCar, allCars, state, currency = 'UZS') {
  if (!currentCar || !Array.isArray(allCars) || allCars.length === 0) return '';

  const similar = allCars
    .filter((c) => {
      if (String(c.id) === String(currentCar.id)) return false;
      return (
        (currentCar.bodyType && c.bodyType === currentCar.bodyType) ||
        (currentCar.brand && c.brand === currentCar.brand)
      );
    })
    .slice(0, 3);

  if (similar.length === 0) return '';

  const cards = similar
    .map((c) => {
      const favored = isFavorite(c.id, state);
      return CarCard(c, { currency, isFavorite: favored });
    })
    .join('');

  return `
    <div id="details-similar-cars" class="space-y-4">
      <h2 class="text-xl font-bold">Похожие автомобили</h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        ${cards}
      </div>
    </div>
  `;
}

/**
 * Рендерит блок цены с переключателем валюты UZS / USD.
 * @param {Object} car
 * @param {'UZS'|'USD'} currency
 * @returns {string}
 */
function renderPriceBlock(car, currency) {
  const isUzs = currency === 'UZS';
  const primaryPrice = isUzs ? formatUzsPrice(car?.priceUZS) : formatUsdPrice(car?.priceUSD);
  const secondaryPrice = isUzs ? formatUsdPrice(car?.priceUSD) : formatUzsPrice(car?.priceUZS);

  return `
    <div class="flex items-start justify-between gap-3 flex-wrap">
      <div>
        <div class="text-xl sm:text-3xl font-extrabold text-primary tabular-nums">
          ${escapeHtml(primaryPrice)}
        </div>
        <div class="text-sm text-base-content/60 tabular-nums mt-0.5">
          ${escapeHtml(secondaryPrice)}
        </div>
      </div>
      <div class="join shrink-0" role="group" aria-label="Валюта">
        <button
          type="button"
          class="btn btn-xs sm:btn-sm join-item ${isUzs ? 'btn-primary' : 'btn-ghost'}"
          data-currency="UZS"
        >
          UZS
        </button>
        <button
          type="button"
          class="btn btn-xs sm:btn-sm join-item ${!isUzs ? 'btn-primary' : 'btn-ghost'}"
          data-currency="USD"
        >
          USD
        </button>
      </div>
    </div>
  `;
}

/**
 * Детальная страница автомобиля (/cars/:id).
 * @param {HTMLElement} outlet
 * @param {{ id?: string }} [params]
 */
export async function renderCarDetailsPage(outlet, params = {}) {
  if (!outlet) return null;

  const carId = String(params?.id ?? '');
  let destroyMediaViewer = () => {};
  let destroyLoanCalc = () => {};
  let destroyVideoSection = () => {};
  let compareAlert = '';
  let currency = 'UZS';

  renderToContainer(
    outlet,
    `
      <div class="space-y-4">
        <div class="skeleton h-8 w-48"></div>
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div class="lg:col-span-7 skeleton h-80 rounded-2xl"></div>
          <div class="lg:col-span-5 skeleton h-80 rounded-2xl"></div>
        </div>
      </div>
    `
  );

  await loadInitialData();

  function renderDetails() {
    destroyMediaViewer();
    destroyMediaViewer = () => {};
    destroyLoanCalc();
    destroyLoanCalc = () => {};
    destroyVideoSection();
    destroyVideoSection = () => {};

    const state = store.getState();
    const car = (state.cars || []).find((item) => String(item.id) === carId);

    if (!car) {
      renderToContainer(outlet, renderNotFound(carId));
      return;
    }

    const dealer = (state.dealers || []).find((d) => d.id === car.dealerId);
    const title = `${car.brand || ''} ${car.model || ''}`.trim() || 'Автомобиль';
    const favorite = isFavorite(car.id, state);
    const inCompare = isInCompare(car.id, state);
    const fuelBadgeClass = getFuelBadgeClass(car.fuelType);
    const safeId = escapeHtml(car.id);
    const isNewCar = Number(car.mileage ?? 0) === 0;

    const similarBlock = renderSimilarCars(car, state.cars || [], state, currency);

    renderToContainer(
      outlet,
      `
        <section class="space-y-5 sm:space-y-6" data-page="car-details" data-car-id="${safeId}">
          <div class="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
            <div class="text-xs sm:text-sm breadcrumbs min-w-0 max-w-full">
              <ul>
                <li><a href="#/">Главная</a></li>
                <li><a href="#/catalog">Каталог</a></li>
                <li class="font-semibold">${escapeHtml(title)}</li>
              </ul>
            </div>
            <a href="#/catalog" class="btn btn-ghost btn-sm shrink-0">← Назад в каталог</a>
          </div>

          ${
            compareAlert
              ? `<div role="alert" class="alert alert-warning shadow-sm"><span>${escapeHtml(compareAlert)}</span></div>`
              : ''
          }

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
            <div class="lg:col-span-7 min-w-0">
              ${Car3DViewer(car, title)}
            </div>

            <div class="lg:col-span-5 min-w-0 card bg-base-100 border border-base-300 shadow-sm">
              <div class="card-body p-4 sm:p-5 space-y-4">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="badge ${car.inStock ? 'badge-success' : 'badge-warning'} badge-sm font-semibold">
                    ${car.inStock ? 'В наличии' : 'Под заказ'}
                  </span>
                  <span class="badge ${isNewCar ? 'badge-info' : 'badge-ghost border-base-300'} badge-sm font-semibold">
                    ${isNewCar ? 'Новый' : 'С пробегом'}
                  </span>
                  ${car.year ? `<span class="badge badge-neutral badge-sm">${escapeHtml(car.year)}</span>` : ''}
                  ${car.fuelType ? `<span class="badge ${fuelBadgeClass} badge-sm">${escapeHtml(car.fuelType)}</span>` : ''}
                </div>

                <div>
                  <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight">${escapeHtml(title)}</h1>
                  <p class="text-sm text-base-content/65 mt-1">
                    ${escapeHtml(car.city || '')}${car.bodyType ? ` • ${escapeHtml(car.bodyType)}` : ''} • ${escapeHtml(formatMileage(car.mileage))}
                  </p>
                </div>

                <div id="details-price-block" class="bg-base-200/70 rounded-2xl p-4 autouz-price">
                  ${renderPriceBlock(car, currency)}
                </div>

                <!-- ═══ Кнопка «Оформить заявку / Тест-драйв» ═══ -->
                <a
                  href="#/checkout/${safeId}"
                  class="btn btn-primary btn-lg w-full gap-2 shadow-lg shadow-primary/30 hover:shadow-primary/50 transition-shadow"
                  aria-label="Оформить заявку или записаться на тест-драйв"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 shrink-0" fill="none"
                    viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round"
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  Оформить заявку / Тест-драйв
                </a>

                <!-- Вторичные действия: Избранное + Сравнение -->
                <div class="flex flex-wrap gap-2">
                  <button type="button" class="btn btn-outline btn-sm" data-action="share-car">Ulashish</button>
                  <button type="button" class="btn btn-outline btn-sm" data-action="print-car">Chop etish / PDF</button>
                  <button
                    type="button"
                    class="btn flex-1 sm:flex-none ${favorite ? 'btn-error' : 'btn-outline'}"
                    data-action="toggle-favorite"
                    data-car-id="${safeId}"
                    aria-pressed="${favorite}"
                  >
                    ${favorite ? '♥ В избранном' : '♡ В избранное'}
                  </button>
                  <button
                    type="button"
                    class="btn flex-1 sm:flex-none ${inCompare ? 'btn-accent' : 'btn-outline'}"
                    data-action="compare"
                    data-car-id="${safeId}"
                    aria-pressed="${inCompare}"
                  >
                    ${inCompare ? '✓ В сравнении' : 'Сравнить'}
                  </button>
                </div>

                ${renderDealerBlock(dealer)}
              </div>
            </div>
          </div>

          ${renderSpecsTable(car)}

          ${LoanCalculator(car)}
          ${CarVideoSection(car)}

          <!-- ═══ Блок «Похожие автомобили» ═══ -->
          ${similarBlock}
        </section>
      `
    );

    destroyMediaViewer = initCar3DViewer(outlet, car);
    destroyLoanCalc = initLoanCalculator(outlet);
    destroyVideoSection = initCarVideoSection(outlet, car);
  }

  function handleOutletClick(event) {
    const currencyBtn = event.target.closest('[data-currency]');
    if (currencyBtn) {
      currency = currencyBtn.dataset.currency === 'USD' ? 'USD' : 'UZS';
      const state = store.getState();
      const car = (state.cars || []).find((item) => String(item.id) === carId);
      if (car) {
        const priceBlockEl = outlet.querySelector('#details-price-block');
        if (priceBlockEl) {
          priceBlockEl.innerHTML = renderPriceBlock(car, currency);
        }
        const similarEl = outlet.querySelector('#details-similar-cars');
        if (similarEl) {
          similarEl.outerHTML = renderSimilarCars(car, state.cars || [], state, currency);
        }
      }
      return;
    }

    const actionEl = event.target.closest('[data-action]');
    if (!actionEl) return;

    const action = actionEl.dataset.action;
    const id = actionEl.dataset.carId;
    if (action === 'share-car') {
      const url = window.location.href;
      const title = outlet.querySelector('h1')?.textContent?.trim() || document.title;
      if (navigator.share) navigator.share({ title, url }).catch(() => {});
      else if (navigator.clipboard?.writeText) navigator.clipboard.writeText(url).then(() => showToast('Havola nusxalandi', 'success')).catch(() => showToast('Havolani nusxalab bo‘lmadi', 'error'));
      else showToast(url, 'info');
    } else if (action === 'print-car') {
      window.print();
    } else if (action === 'toggle-favorite') {
      compareAlert = '';
      toggleFavorite(id);
    } else if (action === 'compare') {
      const res = toggleCompare(id);
      compareAlert = res.limitReached
        ? 'Можно сравнить не более 3 автомобилей одновременно.'
        : '';
      if (res.limitReached) renderDetails();
    }
  }

  outlet.addEventListener('click', handleOutletClick);

  const unsubscribe = store.subscribe(() => {
    if (!document.body.contains(outlet)) {
      unsubscribe();
      destroyMediaViewer();
      destroyLoanCalc();
      destroyVideoSection();
      return;
    }
    renderDetails();
  });

  renderDetails();

  return () => {
    outlet.removeEventListener('click', handleOutletClick);
    unsubscribe();
    destroyMediaViewer();
    destroyLoanCalc();
    destroyVideoSection();
  };
}

export default renderCarDetailsPage;
