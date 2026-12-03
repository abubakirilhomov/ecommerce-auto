import './styles/main.css';
import { Router } from './core/router.js';
import { store, setTheme, loadInitialData, toggleFavorite, toggleCompare } from './core/store.js';
import { renderToContainer } from './core/component.js';
import { eventBus } from './core/eventBus.js';
import { authService, USER_ROLES } from './services/authService.js';
import { renderAuthPage } from './pages/AuthPage.js';
import { renderCatalogPage } from './pages/CatalogPage.js';
import { renderCarDetailsPage } from './pages/CarDetailsPage.js';
import { renderDealerDetailsPage, renderDealersPage } from './pages/DealersPage.js';
import { escapeHtml } from './utils/sanitize.js';
import { initInstallPrompt } from './components/ui/InstallPrompt.js';
import { Loader } from './components/ui/Loader.js';
import { mountHeader } from './components/layout/Header.js';
import { mountMobileNav } from './components/layout/MobileNav.js';
import { mountFooter } from './components/layout/Footer.js';
// T-112: импорт сервиса заявок (используется CheckoutPage и DealerPage)
export { createOrder, getOrdersByDealer, updateOrder, deleteOrder } from './services/ordersService.js';

/**
 * Стартовая страница-заглушка для проверки работы ядра и API.
 */
async function renderStarterHome(outlet) {
  renderToContainer(
    outlet,
    `
      <section class="hero bg-base-100 rounded-2xl shadow-md p-6 md:p-10 animate-pulse">
        <div class="hero-content flex-col lg:flex-row-reverse gap-8 w-full justify-between">
          <div class="w-full max-w-md aspect-video rounded-xl bg-base-300"></div>
          <div class="max-w-xl w-full flex flex-col gap-4">
            <div class="h-4 w-24 rounded-full bg-base-300"></div>
            <div class="h-8 w-3/4 rounded-lg bg-base-300"></div>
            <div class="h-4 w-full rounded bg-base-300"></div>
            <div class="h-4 w-5/6 rounded bg-base-300"></div>
            <div class="flex gap-3 mt-2">
              <div class="h-10 w-36 rounded-xl bg-base-300"></div>
              <div class="h-10 w-36 rounded-xl bg-base-300"></div>
            </div>
          </div>
        </div>
      </section>
      ${Loader({ size: 'md', className: 'mt-6' })}
    `
  );

  try {
    const result = await loadInitialData({ force: true });
    const apiStatus = result.ok
      ? `API подключен (${result.cars.length} авто, ${result.dealers.length} автосалонов)`
      : result.error || 'json-server не запущен (запустите: npm run server)';

    const showcaseImage = '/images/hero-showcase.svg';

    renderToContainer(
      outlet,
      `
        <section class="hero bg-base-100 rounded-2xl shadow-md p-6 md:p-10">
          <div class="hero-content flex-col lg:flex-row-reverse gap-8 w-full justify-between">
            <img
              src="${escapeHtml(showcaseImage)}"
              alt="AutoUz Showcase"
              class="w-full max-w-md rounded-xl shadow-lg object-cover aspect-video"
            />
            <div class="max-w-xl text-center lg:text-left">
              <div class="badge badge-primary badge-outline mb-3">Фундамент готов</div>
              <h1 class="text-3xl md:text-4xl font-bold mb-4">AutoUz — Маркетплейс автосалонов</h1>
              <p class="opacity-80 mb-6">
                SPA-ядро, роутер, Store и API-клиент настроены. Статус базы:
                <span class="font-semibold">${escapeHtml(apiStatus)}</span>
              </p>
              <div class="flex flex-wrap justify-center lg:justify-start gap-3">
                <a href="#/catalog" class="btn btn-primary">Перейти в каталог</a>
                <a href="#/dealer" class="btn btn-outline">Кабинет автосалона</a>
              </div>
            </div>
          </div>
        </section>
      `
    );
  } catch (err) {
    // T-112: глобальный обработчик ошибок API — показываем понятный баннер
    renderApiErrorPage(err, outlet);
  }
}

function renderPlaceholderPage(title, ownerHint) {
  return (outlet) => {
    renderToContainer(
      outlet,
      `
        <div class="card bg-base-100 shadow-md p-8 text-center max-w-xl mx-auto">
          <h2 class="text-2xl font-bold mb-2">${escapeHtml(title)}</h2>
          <p class="opacity-75">${escapeHtml(ownerHint)}</p>
        </div>
      `
    );
  };
}

/**
 * T-112: Отображает страницу 404 с понятным UI и ссылкой на главную.
 * Вызывается роутером при маршруте '*'.
 * @param {HTMLElement} outlet
 * @param {Object} [params]
 * @param {string} [params.path] — несуществующий путь (передаётся роутером)
 */
function render404Page(outlet, params = {}) {
  const badPath = escapeHtml(params.path || window.location.hash || '');
  renderToContainer(
    outlet,
    `
      <section class="flex w-full min-w-0 flex-col items-center justify-center min-h-[60vh] text-center px-4 py-8 sm:py-12" aria-labelledby="not-found-title">
        <img src="/images/404-car.svg" alt="Автомобиль не нашёл нужную страницу" class="w-full max-w-[18rem] sm:max-w-[22rem] mb-5" width="352" height="264" />
        <h2 id="not-found-title" class="max-w-full text-xl sm:text-3xl font-bold mb-3">Страница не найдена</h2>
        <p class="text-base-content/75 mb-2 max-w-full sm:max-w-md break-words">
          Маршрут <code class="bg-base-200 px-2 py-0.5 rounded text-sm break-all">${badPath}</code>
          не существует в AutoUz.
        </p>
        <p class="text-base-content/75 text-sm mb-8 max-w-full break-words">Проверьте адрес или вернитесь на главную.</p>
        <div class="flex flex-wrap justify-center gap-3">
          <a href="#/" class="btn btn-primary">На главную</a>
          <a href="#/catalog" class="btn btn-outline">Каталог авто</a>
        </div>
      </section>
    `
  );
}

/**
 * T-112: Глобальный обработчик ошибок API — показывает баннер поверх страницы.
 * Вызывается при критических сбоях (например, сервер недоступен).
 * @param {Error} error
 * @param {HTMLElement} outlet
 */
function renderApiErrorPage(error, outlet) {
  const message = escapeHtml(error?.message || 'Неизвестная ошибка сервера');
  renderToContainer(
    outlet,
    `
      <div class="alert alert-error shadow-lg max-w-2xl mx-auto mt-10">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <div class="text-left">
          <h3 class="font-bold">Ошибка подключения к серверу</h3>
          <p class="text-sm opacity-90">${message}</p>
          <p class="text-xs opacity-70 mt-1">Убедитесь, что json-server запущен: <code>npm run server</code></p>
        </div>
        <button class="btn btn-sm btn-ghost" onclick="window.location.reload()">Повторить</button>
      </div>
    `
  );
}

/**
 * Защищает маршрут кабинета автосалона от неавторизованных пользователей и роли Клиент.
 * @param {Function} renderDealerRoute
 */
function protectDealerRoute(renderDealerRoute) {
  return (outlet, params) => {
    const currentUser = authService.getCurrentUser();

    if (!currentUser) {
      window.location.hash = '#/auth?redirect=/dealer&reason=auth-required';
      return null;
    }

    if (currentUser.role !== USER_ROLES.DEALER) {
      renderToContainer(
        outlet,
        `
          <div class="card bg-base-100 shadow-md p-8 text-center max-w-xl mx-auto">
            <h2 class="text-2xl font-bold mb-2">Доступ ограничен</h2>
            <p class="opacity-75 mb-6">
              Вы вошли как <strong>${escapeHtml(currentUser.name)}</strong> (Клиент).
              Кабинет автосалона доступен только для роли «Автосалон».
            </p>
            <div class="flex flex-wrap justify-center gap-3">
              <a href="#/auth?redirect=/dealer&reason=dealer-only" class="btn btn-primary">Сменить аккаунт</a>
              <a href="#/" class="btn btn-outline">На главную</a>
            </div>
          </div>
        `
      );
      return null;
    }

    return renderDealerRoute(outlet, params);
  };
}

/**
 * T-113: Глобальный обработчик кликов по кнопкам «В избранное».
 *
 * Вместо того чтобы вешать onclick на каждую карточку по отдельности,
 * мы вешаем ОДИН слушатель на весь document. Это называется «делегирование событий».
 * Когда пользователь кликает кнопку с data-action="toggle-favorite",
 * мы читаем carId из data-car-id, вызываем toggleFavorite() и
 * оповещаем шину событий (eventBus), чтобы Header обновил счётчик ♥.
 */
function initFavoriteDelegation() {
  document.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-action="toggle-favorite"]');
    if (!btn) return;

    const carId = btn.dataset.carId;
    if (!carId) return;

    const added = toggleFavorite(carId);

    // Уведомляем шину событий: Header слушает 'favorite-change' для обновления счётчика
    eventBus.emit('favorite-change', {
      carId,
      added,
      favorites: store.getState().favorites,
    });

    // Визуальная обратная связь: меняем aria-label кнопки без перерендера страницы
    btn.setAttribute('aria-label', added ? 'Удалить из избранного' : 'Добавить в избранное');
    btn.setAttribute('aria-pressed', String(added));
  });
}

/**
 * T-114: Глобальный обработчик кликов по кнопкам «Сравнить».
 *
 * Один слушатель на весь document перехватывает клики по любому элементу
 * с data-action="toggle-compare" и data-car-id.
 *
 * Два сценария:
 *  1. Лимит достигнут (уже 3 авто в сравнении) → 'toast:show' в eventBus с предупреждением.
 *  2. Всё ок → 'compare-change' в eventBus + обновление aria-атрибутов кнопки.
 */
function initCompareDelegation() {
  document.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-action="toggle-compare"]');
    if (!btn) return;

    const carId = btn.dataset.carId;
    if (!carId) return;

    const result = toggleCompare(carId);

    if (result.limitReached) {
      // Лимит в 3 авто достигнут — показываем Toast-уведомление
      eventBus.emit('toast:show', {
        type: 'warning',
        message: `Можно сравнивать не более ${result.compareList.length} автомобилей. Сначала уберите одно из списка.`,
      });
      return;
    }

    // Оповещаем шину событий: Header обновит счётчик сравнения
    eventBus.emit('compare-change', {
      carId,
      added: result.added,
      compareList: result.compareList,
    });

    // Визуальная обратная связь без перерендера страницы
    btn.setAttribute('aria-pressed', String(result.added));
    btn.setAttribute('aria-label', result.added ? 'Убрать из сравнения' : 'Добавить к сравнению');
  });
}

function bootstrap() {
  setTheme(store.getState().theme);
  mountHeader(document.getElementById('app-header'));
  mountMobileNav();
  mountFooter(document.getElementById('app-footer'));
  initInstallPrompt();

  // T-113: Глобальное делегирование кликов по кнопкам [data-action="toggle-favorite"].
  // Работает для ЛЮБОЙ карточки на любой странице — не нужно вешать обработчик в каждом компоненте.
  initFavoriteDelegation();
  // T-114: делегирование кликов по кнопкам «Сравнить»
  initCompareDelegation();

  const appOutlet = document.getElementById('app');
  const router = new Router(
    [
      { path: '/', render: renderStarterHome },
      { path: '/catalog', render: renderCatalogPage },
      { path: '/dealers', render: renderDealersPage },
      { path: '/dealers/:id', render: renderDealerDetailsPage },
      { path: '/cars/:id', render: renderCarDetailsPage },
      { path: '/compare', render: renderPlaceholderPage('Сравнение авто', 'Раздел в разработке (Миразим)') },
      {
        path: '/favorites',
        render: (outlet) =>
          renderToContainer(
            outlet,
            `
              <section class="card bg-base-100 border border-base-300 shadow-sm p-5 sm:p-8 text-center max-w-2xl mx-auto" aria-labelledby="favorites-placeholder-title">
                <img src="/images/empty-favorites.svg" alt="Машина ждёт, когда её добавят в избранное" class="w-full max-w-[15rem] sm:max-w-[18rem] mx-auto mb-5" width="288" height="216" />
                <h2 id="favorites-placeholder-title" class="text-2xl font-bold mb-2">Избранное</h2>
                <p class="text-base-content/75">Раздел в разработке (Ахмаджон).</p>
              </section>
            `
          ),
      },
      { path: '/checkout/:id', render: renderPlaceholderPage('Оформление заявки', 'Раздел в разработке (Ахмаджон)') },
      {
        path: '/dealer',
        render: protectDealerRoute(
          renderPlaceholderPage('Кабинет автосалона', 'Раздел в разработке (Ахмаджон + Абдуллох)')
        ),
      },
      { path: '/auth', render: renderAuthPage },
      // T-112: полноценный 404-обработчик вместо заглушки
      { path: '*', render: render404Page },
    ],
    appOutlet
  );

  router.init();
}

bootstrap();
