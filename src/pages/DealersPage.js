import { renderToContainer } from '../core/component.js';
import { loadInitialData, selectCarsByDealer, store } from '../core/store.js';
import { escapeHtml } from '../utils/sanitize.js';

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
  const verifiedBadge = dealer.verified
    ? `<span class="badge badge-success badge-sm gap-1">
         <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
           <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
         </svg>
         Верифицирован
       </span>`
    : `<span class="badge badge-ghost badge-sm">Не верифицирован</span>`;

  return `
    <article class="card bg-base-100 shadow-md hover:shadow-xl transition-shadow duration-200 border border-base-200">
      <div class="card-body p-5 gap-3">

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
            href="#/catalog?dealerId=${escapeHtml(dealer.id)}"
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
          <p class="opacity-60 text-sm">Найдено: ${totalText}</p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          ${dealerCards}
        </div>
      </section>
    `
  );
}
