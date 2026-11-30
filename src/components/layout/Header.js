import { renderToContainer } from '../../core/component.js';
import { eventBus } from '../../core/eventBus.js';
import { store } from '../../core/store.js';
import { escapeHtml } from '../../utils/sanitize.js';
import {
  DealerIcon,
  MenuIcon,
  MoonIcon,
  SunIcon,
  UserIcon,
} from '../ui/icons.js';
import {
  getActivePath,
  isLinkActive,
  NAV_ITEMS,
  toggleThemeInStore,
} from './navConfig.js';

const THEME_META_COLORS = {
  light: '#14151a',
  dark: '#0c0d10',
};

function applyThemeToDocument(theme) {
  const safeTheme = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', safeTheme);

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', THEME_META_COLORS[safeTheme]);
  }
}

function renderCounterBadge(count) {
  if (!count) return '';
  return `
    <span class="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-[11px] font-bold bg-accent text-accent-content leading-none">
      ${count}
    </span>
  `;
}

/**
 * Чистый шаблон шапки AutoUz (React-Ready компонент).
 * @param {Object} props
 * @param {string} props.activePath
 * @param {'light'|'dark'} props.theme
 * @param {number} props.favoritesCount
 * @param {number} props.compareCount
 * @param {Object|null} props.currentUser
 * @returns {string}
 */
export function Header({
  activePath = '/',
  theme = 'light',
  favoritesCount = 0,
  compareCount = 0,
  currentUser = null,
}) {
  const counts = { favoritesCount, compareCount };
  const isDark = theme === 'dark';

  const navLinksHtml = NAV_ITEMS.map((item) => {
    const active = isLinkActive(item.path, activePath);
    const count = item.countKey ? counts[item.countKey] : 0;
    const iconHtml = item.icon ? item.icon('w-4 h-4 shrink-0') : '';

    const linkClasses = active
      ? 'bg-base-100 text-base-content shadow-sm ring-1 ring-base-300/80'
      : 'text-base-content/70 hover:text-base-content hover:bg-base-100/60';

    return `
      <a
        href="#${escapeHtml(item.path)}"
        class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${linkClasses}"
        ${active ? 'aria-current="page"' : ''}
      >
        ${iconHtml}
        <span>${escapeHtml(item.label)}</span>
        ${renderCounterBadge(count)}
      </a>
    `;
  }).join('');

  const authLabel = currentUser?.name ? escapeHtml(currentUser.name) : 'Войти';
  const authHref = currentUser?.role === 'dealer' ? '#/dealer' : '#/auth';
  const dealerActive = isLinkActive('/dealer', activePath);
  const totalSavedCount = favoritesCount + compareCount;

  return `
    <div class="border-b border-base-300/70 bg-base-100/85 backdrop-blur-md">
      <div class="container mx-auto px-4 h-[72px] flex items-center justify-between gap-3">
        <!-- Логотип -->
        <a href="#/" class="group inline-flex items-center gap-3 shrink-0">
          <img
            src="/icons/logo-autouz.svg"
            alt="AutoUz"
            class="w-10 h-10 rounded-xl shadow-md ring-1 ring-base-300/60 group-hover:scale-105 transition-transform duration-200"
          />
          <div class="flex flex-col leading-none">
            <span class="font-display text-lg font-extrabold tracking-wide text-base-content">
              AUTO<span class="text-accent">UZ</span>
            </span>
            <span class="text-[10px] font-semibold uppercase tracking-[0.22em] opacity-55 mt-0.5">
              Motors Market
            </span>
          </div>
        </a>

        <!-- Десктоп-навигация -->
        <nav aria-label="Основная навигация" class="hidden lg:flex items-center gap-1 p-1 rounded-2xl bg-base-200/80 border border-base-300/60">
          ${navLinksHtml}
        </nav>

        <!-- Действия справа -->
        <div class="flex items-center gap-2">
          <!-- Переключатель темы -->
          <button
            type="button"
            data-action="toggle-theme"
            class="btn btn-ghost btn-sm btn-square w-10 h-10 rounded-xl border border-base-300/70 bg-base-200/60 hover:bg-base-200 hover:border-accent/60 transition-all"
            aria-label="${isDark ? 'Включить светлую тему' : 'Включить тёмную тему'}"
            title="${isDark ? 'Светлая тема' : 'Тёмная тема'}"
          >
            ${isDark ? SunIcon('w-[18px] h-[18px] text-accent') : MoonIcon('w-[18px] h-[18px]')}
          </button>

          <!-- Кабинет автосалона -->
          <a
            href="#/dealer"
            class="hidden sm:inline-flex items-center gap-2 h-10 px-3.5 rounded-xl text-sm font-semibold border transition-all duration-200 ${
              dealerActive
                ? 'border-accent bg-accent/10 text-base-content'
                : 'border-base-300/80 bg-base-100 hover:border-accent/60 hover:bg-base-200/70 text-base-content'
            }"
          >
            ${DealerIcon('w-4 h-4 text-accent')}
            <span>Автосалонам</span>
          </a>

          <!-- Вход / Профиль -->
          <a
            href="${authHref}"
            class="hidden md:inline-flex items-center gap-2 h-10 px-4 rounded-xl text-sm font-semibold bg-primary text-primary-content shadow-sm hover:opacity-90 active:scale-[0.98] transition-all duration-200"
          >
            ${UserIcon('w-4 h-4')}
            <span>${authLabel}</span>
          </a>

          <!-- Кнопка мобильного меню (MobileNav подключается на Шаге 3) -->
          <button
            type="button"
            data-action="toggle-mobile-nav"
            class="lg:hidden relative btn btn-ghost btn-sm btn-square w-10 h-10 rounded-xl border border-base-300/70 bg-base-200/60 hover:bg-base-200"
            aria-label="Открыть меню"
          >
            ${MenuIcon('w-5 h-5')}
            ${
              totalSavedCount > 0
                ? `<span class="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-accent ring-2 ring-base-100"></span>`
                : ''
            }
          </button>
        </div>
      </div>
    </div>
  `;
}

/**
 * Монтирует шапку в контейнер и подписывает её на store и hashchange.
 * @param {HTMLElement|null} container
 * @returns {Function} cleanup-функция
 */
export function mountHeader(container) {
  if (!container) return () => {};
  container.classList.add('sticky', 'top-0', 'z-40');

  const renderCurrent = () => {
    const state = store.getState();
    const theme = state.theme === 'dark' ? 'dark' : 'light';
    applyThemeToDocument(theme);

    renderToContainer(
      container,
      Header({
        activePath: getActivePath(),
        theme,
        favoritesCount: Array.isArray(state.favorites) ? state.favorites.length : 0,
        compareCount: Array.isArray(state.compareList) ? state.compareList.length : 0,
        currentUser: state.currentUser || null,
      })
    );
  };

  const handleClick = (event) => {
    const themeBtn = event.target.closest('[data-action="toggle-theme"]');
    if (themeBtn) {
      toggleThemeInStore();
      return;
    }

    const mobileBtn = event.target.closest('[data-action="toggle-mobile-nav"]');
    if (mobileBtn) {
      eventBus.emit('mobile-nav:toggle');
    }
  };

  const handleHashChange = () => renderCurrent();

  container.addEventListener('click', handleClick);
  window.addEventListener('hashchange', handleHashChange);
  const unsubscribeStore = store.subscribe(renderCurrent);

  renderCurrent();

  return () => {
    container.removeEventListener('click', handleClick);
    window.removeEventListener('hashchange', handleHashChange);
    unsubscribeStore();
  };
}
