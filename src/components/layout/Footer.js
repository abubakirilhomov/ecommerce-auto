import { renderToContainer } from '../../core/component.js';
import { escapeHtml } from '../../utils/sanitize.js';

// Иконки встроены в файл, чтобы подвал не зависел от ui/icons.js
const svgIcon = (paths) => (cls = 'w-4 h-4') => `
  <svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
       stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

const PhoneIcon = svgIcon('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/>');
const MapPinIcon = svgIcon('<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/>');
const ShieldCheckIcon = svgIcon('<path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>');

const GOLD = 'text-[#d4aa52]';

const EXPLORE_LINKS = [
  { href: '#/', label: 'Главная' },
  { href: '#/catalog', label: 'Каталог авто' },
  { href: '#/compare', label: 'Сравнение' },
  { href: '#/favorites', label: 'Избранное' },
];

const BUSINESS_LINKS = [
  { href: '#/dealer', label: 'Кабинет автосалона' },
  { href: '#/auth', label: 'Вход / Регистрация' },
];

const CITIES = ['Ташкент', 'Самарканд', 'Бухара', 'Андижан', 'Наманган', 'Фергана'];

// TODO: заменить на настоящие контакты проекта
const CONTACTS = {
  phone: '+998 71 200 00 00',
  phoneHref: 'tel:+998712000000',
  email: 'info@autouz.uz',
  address: 'Ташкент, Узбекистан',
};

function linkList(links) {
  return links
    .map(
      (l) => `
      <li>
        <a href="${escapeHtml(l.href)}"
           class="group inline-flex items-center gap-2 text-sm text-white/65 hover:text-white transition-colors duration-200">
          <span class="w-0 h-px bg-[#d4aa52] group-hover:w-3 transition-all duration-200"></span>
          ${escapeHtml(l.label)}
        </a>
      </li>`
    )
    .join('');
}

function heading(text) {
  return `<h3 class="font-display text-xs font-bold uppercase tracking-[0.2em] ${GOLD} mb-5">${escapeHtml(text)}</h3>`;
}

/**
 * Подвал AutoUz (чистый рендер).
 */
export function Footer({ year = new Date().getFullYear() } = {}) {
  const cities = CITIES.map(
    (c) =>
      `<a href="#/catalog?city=${encodeURIComponent(c)}"
          class="px-3 py-1.5 rounded-full text-xs font-medium text-white/70 border border-white/10 bg-white/[0.03] hover:border-[#d4aa52]/60 hover:text-white hover:bg-white/[0.07] transition-all duration-200">${escapeHtml(c)}</a>`
  ).join('');

  return `
    <div class="relative bg-[#0c0d10] text-white border-t border-[#d4aa52]/25 mt-16 overflow-hidden">
      <!-- Золотая линия и мягкое свечение -->
      <div class="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#d4aa52] to-transparent"></div>
      <div class="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[640px] h-64 rounded-full bg-[#d4aa52]/10 blur-3xl"></div>

      <div class="relative container mx-auto px-4 pt-14 pb-8">
        <div class="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">

          <!-- О проекте -->
          <div class="lg:col-span-4">
            <a href="#/" class="inline-flex items-center gap-3">
              <img src="/icons/logo-autouz.svg" alt="AutoUz" class="w-12 h-12 rounded-xl shadow-lg ring-1 ring-white/10" />
              <div class="flex flex-col leading-none">
                <span class="font-display text-xl font-extrabold tracking-wide">AUTO<span class="${GOLD}">UZ</span></span>
                <span class="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/50 mt-1">Motors Market</span>
              </div>
            </a>
            <p class="mt-5 text-sm leading-relaxed text-white/60 max-w-sm">
              Маркетплейс автосалонов Узбекистана: проверенные дилеры, честные цены
              и удобное сравнение автомобилей в одном месте.
            </p>
            <div class="mt-5 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#d4aa52]/30 bg-[#d4aa52]/[0.06] text-xs font-semibold text-white/85">
              ${ShieldCheckIcon('w-4 h-4 text-[#d4aa52]')}
              Только проверенные автосалоны
            </div>
          </div>

          <!-- Навигация -->
          <div class="lg:col-span-2">
            ${heading('Разделы')}
            <ul class="space-y-3">${linkList(EXPLORE_LINKS)}</ul>
          </div>

          <!-- Для бизнеса -->
          <div class="lg:col-span-2">
            ${heading('Бизнесу')}
            <ul class="space-y-3">${linkList(BUSINESS_LINKS)}</ul>
          </div>

          <!-- Контакты -->
          <div class="lg:col-span-4">
            ${heading('Контакты')}
            <ul class="space-y-3.5 text-sm text-white/70">
              <li class="flex items-center gap-3">
                <span class="w-9 h-9 inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]">
                  ${PhoneIcon('w-4 h-4 text-[#d4aa52]')}
                </span>
                <a href="${escapeHtml(CONTACTS.phoneHref)}" class="hover:text-white transition-colors">${escapeHtml(CONTACTS.phone)}</a>
              </li>
              <li class="flex items-center gap-3">
                <span class="w-9 h-9 inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]">
                  ${MapPinIcon('w-4 h-4 text-[#d4aa52]')}
                </span>
                <span>${escapeHtml(CONTACTS.address)}</span>
              </li>
            </ul>
            <p class="mt-6 mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">Популярные города</p>
            <div class="flex flex-wrap gap-2">${cities}</div>
          </div>
        </div>

        <!-- Копирайт -->
        <div class="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/45">
          <p>© ${year} AutoUz. Все права защищены.</p>
          <p>Сделано в Узбекистане <span class="${GOLD}">♦</span> Учебный проект команды AutoUz</p>
        </div>
      </div>
    </div>
  `;
}

/**
 * Монтирует подвал в контейнер #app-footer.
 */
export function mountFooter(container = document.getElementById('app-footer')) {
  if (!container) return () => {};
  renderToContainer(container, Footer());
  return () => {
    container.innerHTML = '';
  };
}