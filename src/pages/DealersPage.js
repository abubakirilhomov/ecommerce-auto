import { renderToContainer } from '../core/component.js';
import { loadInitialData, selectCarsByDealer, selectDealerById, selectMarketStats, store } from '../core/store.js';
import { CarCard } from '../components/cars/CarCard.js';
import { escapeHtml, sanitizeUrl } from '../utils/sanitize.js';

// ─── Вспомогательные функции рендера ─────────────────────────────────────────

/**
 * Рендерит одну звезду рейтинга (закрашенная или пустая).
 * @param {boolean} filled
 * @returns {string}
 */
function StarIcon(filled) {
  return filled
    ? `<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-warning fill-warning" viewBox="0 0 20 20" aria-hidden="true">
         <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
       </svg>`
    : `<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-base-300 fill-base-300" viewBox="0 0 20 20" aria-hidden="true">
         <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
       </svg>`;
}

/**
 * Рендерит строку из 5 звёзд по значению рейтинга.
 * @param {number} rating — число от 0 до 5
 * @returns {string}
 */
function renderStars(rating) {
  const rounded = Math.round(Number(rating) || 0);
  return Array.from({ length: 5 }, (_, i) => StarIcon(i < rounded)).join('');
}

/**
 * Рендерит карточку одного автосалона.
 * @param {Object} dealer
 * @param {number} carCount — количество авто этого салона в каталоге
 * @returns {string}
 */
function DealerCard(dealer, carCount) {
  const logoFile = /^dealer-[1-3]$/.test(String(dealer.id)) ? `/images/dealers/${dealer.id}.svg` : '/icons/logo-autouz.svg';
  const verifiedBadge = dealer.verified
    ? `<span class="badge badge-success badge-sm gap-1">
         <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
           <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
         </svg>
         Верифицирован
       </span>`
    : `<span class="badge badge-ghost badge-sm">Не верифицирован</span>`;

  return `
    <article data-dealer-card data-dealer-city="${escapeHtml(dealer.city || '')}" class="card bg-base-100 shadow-md hover:shadow-xl transition-shadow duration-200 border border-base-200">
      <div class="card-body p-5 gap-3">
        <img src="${logoFile}" alt="Logotip: ${escapeHtml(dealer.name)}" class="w-16 h-16 rounded-xl object-contain bg-base-200 p-2" loading="lazy" onerror="this.onerror=null;this.src='/icons/logo-autouz.svg'" />

        <!-- Шапка: название + значок верификации -->
        <div class="flex items-start justify-between gap-2">
          <h2 class="card-title text-lg leading-tight">${escapeHtml(dealer.name)}</h2>
          ${verifiedBadge}
        </div>

        <!-- Рейтинг звёздами -->
        <div class="flex items-center gap-1.5" aria-label="Рейтинг ${escapeHtml(String(dealer.rating))} из 5">
          <div class="flex items-center gap-0.5">
            ${renderStars(dealer.rating)}
          </div>
          <span class="text-sm font-semibold">${escapeHtml(String(dealer.rating))}</span>
        </div>

        <!-- Информационные строки -->
        <ul class="text-sm space-y-1.5 opacity-80">
          <li class="flex items-center gap-2">
            <span aria-hidden="true">📍</span>
            <span>${escapeHtml(dealer.city)}${dealer.address ? `, ${escapeHtml(dealer.address)}` : ''}</span>
          </li>
          <li class="flex items-center gap-2">
            <span aria-hidden="true">📞</span>
            <a href="tel:${escapeHtml(dealer.phone)}" class="link link-hover">${escapeHtml(dealer.phone)}</a>
          </li>
          <li class="flex items-center gap-2">
            <span aria-hidden="true">🚗</span>
            <span>${escapeHtml(String(carCount))} авто в каталоге</span>
          </li>
        </ul>

        <!-- Кнопка перехода в каталог этого салона -->
        <div class="card-actions mt-2">
          <a
            href="#/dealers/${escapeHtml(encodeURIComponent(String(dealer.id)))}"
            class="btn btn-primary btn-sm w-full"
            aria-label="Смотреть авто салона ${escapeHtml(dealer.name)}"
          >
            Смотреть авто
          </a>
        </div>
      </div>
    </article>
  `;
}

/**
 * Рендерит состояние «нет автосалонов» (например, при ошибке API).
 * @returns {string}
 */
function renderEmptyState() {
  return `
    <div class="card bg-base-100 border border-base-300 p-10 text-center max-w-md mx-auto">
      <div class="text-5xl mb-4">🏢</div>
      <h3 class="text-xl font-bold mb-2">Автосалоны не найдены</h3>
      <p class="opacity-60 text-sm">Не удалось загрузить список автосалонов.<br>Убедитесь, что сервер запущен.</p>
      <button class="btn btn-primary btn-sm mt-6" onclick="window.location.reload()">Попробовать снова</button>
    </div>
  `;
}

/**
 * Рендерит скелетон-заглушку во время загрузки данных.
 * @returns {string}
 */
function renderSkeleton() {
  return Array.from({ length: 3 }, () => `
    <div class="card bg-base-100 shadow-md border border-base-200 animate-pulse">
      <div class="card-body p-5 gap-3">
        <div class="h-5 bg-base-300 rounded w-3/4"></div>
        <div class="flex gap-1">
          ${Array.from({ length: 5 }, () => '<div class="h-4 w-4 bg-base-300 rounded"></div>').join('')}
          <div class="h-4 w-6 bg-base-300 rounded ml-1"></div>
        </div>
        <div class="space-y-2">
          <div class="h-3 bg-base-300 rounded w-5/6"></div>
          <div class="h-3 bg-base-300 rounded w-4/6"></div>
          <div class="h-3 bg-base-300 rounded w-3/6"></div>
        </div>
        <div class="h-8 bg-base-300 rounded mt-2"></div>
      </div>
    </div>
  `).join('');
}

// ─── Главная функция страницы ─────────────────────────────────────────────────

/**
 * T-115: Страница каталога автосалонов.
 * Контракт: экспортируется async функция renderDealersPage(outlet, params).
 *
 * @param {HTMLElement} outlet — DOM-элемент #app, куда рендерится страница
 */
export async function renderDealersPage(outlet) {
  // 1. Показываем скелетон сразу, без задержки
  renderToContainer(
    outlet,
    `
      <section class="max-w-6xl mx-auto px-4 py-8">
        <div class="mb-8">
          <h1 class="text-3xl font-bold mb-1">Автосалоны</h1>
          <p class="opacity-60 text-sm">Загружаем список партнёров…</p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          ${renderSkeleton()}
        </div>
      </section>
    `
  );

  // 2. Загружаем данные (если уже загружены — возвращает из cache)
  const result = await loadInitialData();
  const state = store.getState();
  const dealers = Array.isArray(state.dealers) ? state.dealers : [];

  // 3. Нет данных — показываем заглушку
  if (dealers.length === 0) {
    renderToContainer(
      outlet,
      `
        <section class="max-w-6xl mx-auto px-4 py-8">
          <div class="mb-8">
            <h1 class="text-3xl font-bold mb-1">Автосалоны</h1>
          </div>
          ${renderEmptyState()}
        </section>
      `
    );
    return;
  }

  // 4. Строим карточки: для каждого дилера считаем кол-во его авто через selectCarsByDealer
  const dealerCards = dealers
    .map((dealer) => {
      const carCount = selectCarsByDealer(dealer.id, state).length;
      return DealerCard(dealer, carCount);
    })
    .join('');

  const cities = [...new Set(dealers.map((dealer) => dealer.city).filter(Boolean))]
    .sort((a, b) => String(a).localeCompare(String(b), 'ru'));
  const stats = selectMarketStats(state);
  const cityOptions = cities
    .map((city) => `<option value="${escapeHtml(city)}">${escapeHtml(city)}</option>`)
    .join('');

  const totalText = `${escapeHtml(String(dealers.length))} ${dealers.length === 1 ? 'автосалон' : dealers.length < 5 ? 'автосалона' : 'автосалонов'}`;
  const errorBanner = !result.ok
    ? `<div class="alert alert-warning mb-6 text-sm">
         <span>⚠️ Данные могут быть неполными: ${escapeHtml(result.error || '')}</span>
       </div>`
    : '';

  // 5. Финальный рендер с реальными данными
  renderToContainer(
    outlet,
    `
      <section class="max-w-6xl mx-auto px-4 py-8">
        ${errorBanner}
        <div class="mb-8">
          <h1 class="text-3xl font-bold mb-1">Автосалоны</h1>
          <p id="dealer-results-count" class="opacity-60 text-sm">Найдено: ${totalText}</p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
          <div class="stat bg-base-100 border border-base-200 rounded-box p-4"><div class="stat-title">Автомобилей</div><div class="stat-value text-primary text-2xl">${escapeHtml(String(stats.totalCars))}</div></div>
          <div class="stat bg-base-100 border border-base-200 rounded-box p-4"><div class="stat-title">Автосалонов</div><div class="stat-value text-primary text-2xl">${escapeHtml(String(stats.totalDealers))}</div></div>
          <div class="stat bg-base-100 border border-base-200 rounded-box p-4"><div class="stat-title">Городов</div><div class="stat-value text-primary text-2xl">${escapeHtml(String(stats.totalCities))}</div></div>
        </div>
        <div class="mb-5 max-w-sm">
          <label for="dealer-city-filter" class="label"><span class="label-text font-medium">Фильтр по городу</span></label>
          <select id="dealer-city-filter" class="select select-bordered w-full">
            <option value="">Все города</option>
            ${cityOptions}
          </select>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          ${dealerCards}
        </div>
      </section>
    `
  );

  const cityFilter = outlet.querySelector('#dealer-city-filter');
  cityFilter?.addEventListener('change', () => {
    const selectedCity = cityFilter.value;
    let visibleCount = 0;

    outlet.querySelectorAll('[data-dealer-card]').forEach((card) => {
      const isVisible = !selectedCity || card.dataset.dealerCity === selectedCity;
      card.classList.toggle('hidden', !isVisible);
      if (isVisible) visibleCount += 1;
    });

    const resultsCount = outlet.querySelector('#dealer-results-count');
    if (resultsCount) {
      resultsCount.textContent = selectedCity
        ? `Найдено: ${visibleCount} автосалонов в городе ${selectedCity}`
        : `Найдено: ${dealers.length} ${dealers.length === 1 ? 'автосалон' : dealers.length < 5 ? 'автосалона' : 'автосалонов'}`;
    }
  });
}

/**
 * T-116: Страница профиля автосалона и его автомобилей.
 * @param {HTMLElement} outlet
 * @param {{ id?: string }} params — параметры маршрута
 */
export async function renderDealerDetailsPage(outlet, params = {}) {
  renderToContainer(
    outlet,
    `
      <section class="max-w-6xl mx-auto px-4 py-8">
        <div class="h-8 w-56 rounded bg-base-300 animate-pulse mb-6"></div>
        <div class="card bg-base-100 border border-base-200 shadow-sm animate-pulse">
          <div class="card-body gap-4">
            <div class="h-7 w-2/3 rounded bg-base-300"></div>
            <div class="h-4 w-1/2 rounded bg-base-300"></div>
          </div>
        </div>
      </section>
    `
  );

  const result = await loadInitialData();
  const state = store.getState();
  const dealer = selectDealerById(params.id, state);

  if (!dealer) {
    renderToContainer(
      outlet,
      `
        <section class="max-w-3xl mx-auto px-4 py-12 text-center">
          <div class="card bg-base-100 border border-base-200 shadow-sm">
            <div class="card-body items-center">
              <div class="text-5xl" aria-hidden="true">🏢</div>
              <h1 class="card-title text-2xl">Автосалон не найден</h1>
              <p class="opacity-70">Проверьте ссылку или вернитесь к списку автосалонов.</p>
              <a href="#/dealers" class="btn btn-primary mt-3">Все автосалоны</a>
            </div>
          </div>
        </section>
      `
    );
    return;
  }

  const cars = selectCarsByDealer(dealer.id, state);
  const safePhone = sanitizeUrl(`tel:${dealer.phone || ''}`, '#', { allowedProtocols: ['tel:'] });
  const errorBanner = !result.ok
    ? `<div class="alert alert-warning mb-6 text-sm"><span>⚠️ Данные могут быть неполными: ${escapeHtml(result.error || '')}</span></div>`
    : '';
  const carsContent = cars.length
    ? `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">${cars.map((car) => CarCard(car)).join('')}</div>`
    : `<div class="card bg-base-100 border border-base-200"><div class="card-body text-center"><h3 class="font-semibold">Пока нет автомобилей</h3><p class="text-sm opacity-70">У этого автосалона ещё нет объявлений в каталоге.</p></div></div>`;

  renderToContainer(
    outlet,
    `
      <section class="max-w-6xl mx-auto px-4 py-8">
        ${errorBanner}
        <a href="#/dealers" class="link link-hover inline-flex items-center gap-2 mb-6">← Все автосалоны</a>
        <article class="card bg-base-100 border border-base-200 shadow-sm mb-8">
          <div class="card-body p-5 sm:p-8">
            <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-2 mb-2">
                  <span class="badge badge-primary badge-outline">Профиль автосалона</span>
                  ${dealer.verified ? '<span class="badge badge-success badge-sm">Верифицирован</span>' : ''}
                </div>
                <h1 class="text-2xl sm:text-3xl font-bold break-words">${escapeHtml(dealer.name)}</h1>
                <p class="opacity-70 mt-2">📍 ${escapeHtml(dealer.city || 'Город не указан')}${dealer.address ? `, ${escapeHtml(dealer.address)}` : ''}</p>
              </div>
              <div class="flex flex-wrap items-center gap-3">
                <div class="flex items-center gap-1" aria-label="Рейтинг ${escapeHtml(String(dealer.rating ?? 0))} из 5">
                  <div class="flex items-center gap-0.5">${renderStars(dealer.rating)}</div>
                  <span class="font-semibold">${escapeHtml(String(dealer.rating ?? 0))}</span>
                </div>
                ${dealer.phone ? `<a class="btn btn-outline btn-sm" href="${escapeHtml(safePhone)}">Позвонить: ${escapeHtml(dealer.phone)}</a>` : ''}
              </div>
            </div>
          </div>
        </article>

        <div class="flex flex-wrap items-end justify-between gap-3 mb-4">
          <div>
            <h2 class="text-xl sm:text-2xl font-bold">Автомобили автосалона</h2>
            <p class="text-sm opacity-70 mt-1">В каталоге: ${escapeHtml(String(cars.length))}</p>
          </div>
        </div>
        ${carsContent}
      </section>
    `
  );
}
