import { renderToContainer } from '../../core/component.js';
import { eventBus } from '../../core/eventBus.js';
import { store } from '../../core/store.js';
import { escapeHtml } from '../../utils/sanitize.js';
import {
  CloseIcon,
  DealerIcon,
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

/**
 * Мобильное выдвижное меню AutoUz (React-Ready компонент).
 * @param {Object} props
 * @param {boolean} props.isOpen
 * @param {string} props.activePath
 * @param {'light'|'dark'} props.theme
 * @param {number} props.favoritesCount
 * @param {number} props.compareCount
 * @param {Object|null} props.currentUser
 * @returns {string}
 */
export function MobileNav({
  isOpen = false,
  activePath = '/',
  theme = 'light',
  favoritesCount = 0,
  compareCount = 0,
  currentUser = null,
}) {
  if (!isOpen) return '';

  const counts = { favoritesCount, compareCount };
  const isDark = theme === 'dark';
  const authLabel = currentUser?.name ? escapeHtml(currentUser.name) : 'Войти в аккаунт';
  const authHref = currentUser?.role === 'dealer' ? '#/dealer' : '#/auth';
  const dealerActive = isLinkActive('/dealer', activePath);

  const navLinksHtml = NAV_ITEMS.map((item) => {
    const active = isLinkActive(item.path, activePath);
    const count = item.countKey ? counts[item.countKey] : 0;
    const iconHtml = item.icon ? item.icon('w-5 h-5 shrink-0') : '';

    return `
      <a
        href="#${escapeHtml(item.path)}"
        data-mobile-link="true"
        class="flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
          active
            ? 'bg-base-200 text-base-content ring-1 ring-accent/50 shadow-sm'
            : 'text-base-content/75 hover:text-base-content hover:bg-base-200/70'
        }"
        ${active ? 'aria-current="page"' : ''}
      >
        <span class="inline-flex items-center gap-3">
          ${iconHtml}
          <span>${escapeHtml(item.label)}</span>
        </span>
        ${
          count > 0
            ? `<span class="inline-flex items-center justify-center min-w-6 h-6 px-2 rounded-full text-xs font-bold bg-accent text-accent-content">${count}</span>`
            : ''
        }
      </a>
    `;
  }).join('');

  return `
    <div class="fixed inset-0 z-50 lg:hidden flex justify-end" role="dialog" aria-modal="true" aria-label="Мобильное меню">
      <!-- Затемнённый фон -->
      <div
        data-action="close-mobile-nav"
        class="fixed inset-0 bg-black/55 backdrop-blur-xs transition-opacity"
      ></div>

      <!-- Выдвижная панель -->
      <aside class="relative z-10 w-80 max-w-[86vw] h-full bg-base-100 border-l border-base-300 shadow-2xl flex flex-col">
        <!-- Шапка панели -->
        <div class="flex items-center justify-between px-5 h-[72px] border-b border-base-300/70">
          <a href="#/" data-mobile-link="true" class="inline-flex items-center gap-2.5">
            <img src="/icons/logo-autouz.svg" alt="AutoUz" class="w-9 h-9 rounded-xl shadow-sm ring-1 ring-base-300/60" />
            <span class="font-display text-base font-extrabold tracking-wide text-base-content">
              AUTO<span class="text-accent">UZ</span>
            </span>
          </a>
          <button
            type="button"
            data-action="close-mobile-nav"
            class="btn btn-ghost btn-sm btn-square w-9 h-9 rounded-xl border border-base-300/70"
            aria-label="Закрыть меню"
          >
            ${CloseIcon('w-5 h-5')}
          </button>
        </div>

        <!-- Навигация -->
        <nav class="flex-1 overflow-y-auto px-4 py-5 space-y-1.5" aria-label="Мобильная навигация">
          ${navLinksHtml}

          <div class="pt-4 mt-4 border-t border-base-300/70">
            <button
              type="button"
              data-action="mobile-toggle-theme"
              class="w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold bg-base-200/70 hover:bg-base-200 border border-base-300/60 transition-colors"
            >
              <span class="inline-flex items-center gap-3">
                ${isDark ? SunIcon('w-5 h-5 text-accent') : MoonIcon('w-5 h-5')}
                <span>${isDark ? 'Светлая тема' : 'Тёмная тема'}</span>
              </span>
              <span class="text-xs opacity-60">${isDark ? 'Dark' : 'Light'}</span>
            </button>
          </div>
        </nav>

        <!-- Нижние кнопки действий -->
        <div class="p-4 border-t border-base-300/70 space-y-2.5 bg-base-200/40">
          <a
            href="#/dealer"
            data-mobile-link="true"
            class="w-full inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl text-sm font-semibold border transition-all ${
              dealerActive
                ? 'border-accent bg-accent/10 text-base-content'
                : 'border-base-300 bg-base-100 hover:border-accent/60 text-base-content'
            }"
          >
            ${DealerIcon('w-4 h-4 text-accent')}
            <span>Кабинет автосалона</span>
          </a>

          <a
            href="${authHref}"
            data-mobile-link="true"
            class="w-full inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl text-sm font-semibold bg-primary text-primary-content shadow-sm hover:opacity-90 transition-opacity"
          >
            ${UserIcon('w-4 h-4')}
            <span>${authLabel}</span>
          </a>
        </div>
      </aside>
    </div>
  `;
}

function getOrCreateMobileNavRoot() {
  let root = document.getElementById('mobile-nav-root');
  if (!root) {
    root = document.createElement('div');
    root.id = 'mobile-nav-root';
    document.body.appendChild(root);
  }
  return root;
}

/**
 * Монтирует мобильное меню и подписывает его на события открытия, store и hashchange.
 * @param {HTMLElement} [container]
 * @returns {Function} cleanup-функция
 */
export function mountMobileNav(container = getOrCreateMobileNavRoot()) {
  if (!container) return () => {};

  let isOpen = false;

  const renderCurrent = () => {
    const state = store.getState();
    const theme = state.theme === 'dark' ? 'dark' : 'light';
    document.body.style.overflow = isOpen ? 'hidden' : '';

    renderToContainer(
      container,
      MobileNav({
        isOpen,
        activePath: getActivePath(),
        theme,
        favoritesCount: Array.isArray(state.favorites) ? state.favorites.length : 0,
        compareCount: Array.isArray(state.compareList) ? state.compareList.length : 0,
        currentUser: state.currentUser || null,
      })
    );
  };

  const closeMenu = () => {
    if (!isOpen) return;
    isOpen = false;
    renderCurrent();
  };

  const handleClick = (event) => {
    if (event.target.closest('[data-action="close-mobile-nav"]')) {
      closeMenu();
      return;
    }

    if (event.target.closest('[data-mobile-link="true"]')) {
      closeMenu();
      return;
    }

    if (event.target.closest('[data-action="mobile-toggle-theme"]')) {
      toggleThemeInStore();
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      closeMenu();
    }
  };

  const unsubscribeToggle = eventBus.on('mobile-nav:toggle', () => {
    isOpen = !isOpen;
    renderCurrent();
  });

  const unsubscribeStore = store.subscribe(() => {
    if (isOpen) renderCurrent();
  });

  container.addEventListener('click', handleClick);
  window.addEventListener('hashchange', closeMenu);
  window.addEventListener('keydown', handleKeyDown);

  renderCurrent();

  return () => {
    document.body.style.overflow = '';
    container.removeEventListener('click', handleClick);
    window.removeEventListener('hashchange', closeMenu);
    window.removeEventListener('keydown', handleKeyDown);
    unsubscribeToggle();
    unsubscribeStore();
  };
}
