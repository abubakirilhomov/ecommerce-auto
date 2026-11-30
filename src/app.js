import './styles/main.css';
import { Router } from './core/router.js';
import { store, setTheme, loadInitialData } from './core/store.js';
import { renderToContainer } from './core/component.js';
import { authService, USER_ROLES } from './services/authService.js';
import { renderAuthPage } from './pages/AuthPage.js';
import { escapeHtml } from './utils/sanitize.js';
import { initInstallPrompt } from './components/ui/InstallPrompt.js';
import { Loader } from './components/ui/Loader.js';
import { mountHeader } from './components/layout/Header.js';
import { mountMobileNav } from './components/layout/MobileNav.js';
import { mountFooter } from './components/layout/Footer.js';

/**
 * Стартовая страница-заглушка для проверки работы ядра и API.
 */
async function renderStarterHome(outlet) {
  // 1️⃣ Сразу показываем скелетон пока грузятся данные
  renderToContainer(outlet, `
    <section class="hero bg-base-100 rounded-2xl shadow-md p-6 md:p-10 animate-pulse">
      <div class="hero-content flex-col lg:flex-row-reverse gap-8 w-full justify-between">
        <!-- Скелетон картинки -->
        <div class="w-full max-w-md aspect-video rounded-xl bg-base-300"></div>
        <!-- Скелетон текста -->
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
  `);

  // 2️⃣ Загружаем данные
  const result = await loadInitialData({ force: true });
  const apiStatus = result.ok
    ? `API подключен (${result.cars.length} авто, ${result.dealers.length} автосалонов)`
    : result.error || 'json-server не запущен (запустите: npm run server)';

  const showcaseImage = '/images/hero-showcase.svg';

  // 3️⃣ Заменяем скелетон реальным контентом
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
 * Защищает маршрут кабинета автосалона от неавторизованных пользователей.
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

function bootstrap() {
  setTheme(store.getState().theme);
  mountHeader(document.getElementById('app-header'));
  mountMobileNav();
  mountFooter(document.getElementById('app-footer'));
  initInstallPrompt();

  const appOutlet = document.getElementById('app');
  const router = new Router(
    [
      { path: '/', render: renderStarterHome },
      { path: '/catalog', render: renderPlaceholderPage('Каталог авто', 'Раздел в разработке (Ислом + Миразим)') },
      { path: '/cars/:id', render: renderPlaceholderPage('Детальная страница авто', 'Раздел в разработке (Ислом)') },
      { path: '/compare', render: renderPlaceholderPage('Сравнение авто', 'Раздел в разработке (Миразим)') },
      { path: '/favorites', render: renderPlaceholderPage('Избранное', 'Раздел в разработке (Ахмаджон)') },
      { path: '/checkout/:id', render: renderPlaceholderPage('Оформление заявки', 'Раздел в разработке (Ахмаджон)') },
      {
        path: '/dealer',
        render: protectDealerRoute(
          renderPlaceholderPage('Кабинет автосалона', 'Раздел в разработке (Ахмаджон + Абдуллох)')
        ),
      },
      { path: '/auth', render: renderAuthPage },
      { path: '*', render: renderPlaceholderPage('404 — Страница не найдена', 'Проверьте адрес маршрута') },
    ],
    appOutlet
  );

  router.init();
}

bootstrap();
