import { Modal, openModal } from '../ui/Modal.js';
import { escapeHtml, sanitizeUrl } from '../../utils/sanitize.js';

const VIDEO_MODAL_ID = 'car-video-player-modal';

/**
 * Определяет платформу по URL или явному полю.
 * @param {string} url
 * @param {string} [explicitPlatform]
 * @returns {'YouTube'|'Instagram'|'TikTok'|'Видео'}
 */
function detectPlatform(url, explicitPlatform) {
  const raw = String(explicitPlatform || '').trim();
  if (raw) return raw;
  const lower = String(url || '').toLowerCase();
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'YouTube';
  if (lower.includes('instagram.com')) return 'Instagram';
  if (lower.includes('tiktok.com')) return 'TikTok';
  return 'Видео';
}

/**
 * Преобразует URL видео YouTube / Instagram / TikTok в безопасный embed URL (если поддерживается).
 * @param {string} rawUrl
 * @returns {string}
 */
function resolveEmbedUrl(rawUrl) {
  const safe = sanitizeUrl(rawUrl, '', { allowedProtocols: ['http:', 'https:'] });
  if (!safe) return '';

  try {
    const parsed = new URL(safe);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      return id ? `https://www.youtube.com/embed/${encodeURIComponent(id)}` : '';
    }

    if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (parsed.pathname.startsWith('/shorts/')) {
        const id = parsed.pathname.split('/')[2];
        return id ? `https://www.youtube.com/embed/${encodeURIComponent(id)}` : '';
      }
      const v = parsed.searchParams.get('v');
      if (v) {
        return `https://www.youtube.com/embed/${encodeURIComponent(v)}`;
      }
      if (parsed.pathname.startsWith('/embed/')) {
        return safe;
      }
    }

    if (host === 'instagram.com') {
      const parts = parsed.pathname.split('/').filter(Boolean);
      if ((parts[0] === 'reel' || parts[0] === 'p' || parts[0] === 'tv') && parts[1]) {
        return `https://www.instagram.com/${encodeURIComponent(parts[0])}/${encodeURIComponent(parts[1])}/embed`;
      }
    }

    if (host === 'tiktok.com') {
      const match = parsed.pathname.match(/\/video\/(\d+)/);
      if (match?.[1]) {
        return `https://www.tiktok.com/embed/v2/${encodeURIComponent(match[1])}`;
      }
    }
  } catch {
    return '';
  }

  return '';
}

/**
 * Нормализует список videoReviews из объекта автомобиля.
 * @param {Object} car
 * @returns {Array<{ url: string, embedUrl: string, title: string, platform: string }>}
 */
function normalizeVideoReviews(car) {
  if (!Array.isArray(car?.videoReviews)) return [];

  const carTitle = `${car?.brand || ''} ${car?.model || ''}`.trim() || 'Автомобиль';

  return car.videoReviews
    .map((item, idx) => {
      const rawUrl = typeof item === 'string' ? item : item?.url;
      const safeUrl = sanitizeUrl(String(rawUrl || ''), '', {
        allowedProtocols: ['http:', 'https:'],
      });
      if (!safeUrl) return null;

      const platform = detectPlatform(safeUrl, typeof item === 'object' ? item?.platform : '');
      const title =
        (typeof item === 'object' && item?.title ? String(item.title).trim() : '') ||
        `${carTitle} — видео-обзор #${idx + 1}`;
      const embedUrl = sanitizeUrl(resolveEmbedUrl(safeUrl), '', {
        allowedProtocols: ['https:'],
      });

      return { url: safeUrl, embedUrl, title, platform };
    })
    .filter(Boolean);
}

/**
 * Генерирует безопасные ссылки мгновенного поиска обзоров в соцсетях.
 * @param {Object} car
 */
function buildSearchLinks(car) {
  const query = `${car?.brand || ''} ${car?.model || ''} ${car?.year || ''}`.trim() || 'auto review';
  const tag = `${car?.brand || ''}${car?.model || ''}`
    .toLowerCase()
    .replace(/[^a-z0-9а-яё]/gi, '');

  return [
    {
      label: 'YouTube Shorts',
      badgeClass: 'btn-error btn-outline',
      url: sanitizeUrl(
        `https://www.youtube.com/results?search_query=${encodeURIComponent(`${query} обзор`)}`,
        '',
        { allowedProtocols: ['https:'] }
      ),
    },
    {
      label: 'Instagram Reels',
      badgeClass: 'btn-secondary btn-outline',
      url: sanitizeUrl(
        tag
          ? `https://www.instagram.com/explore/tags/${encodeURIComponent(tag)}/`
          : `https://www.instagram.com/explore/search/keyword/?q=${encodeURIComponent(query)}`,
        '',
        { allowedProtocols: ['https:'] }
      ),
    },
    {
      label: 'TikTok',
      badgeClass: 'btn-neutral btn-outline',
      url: sanitizeUrl(
        `https://www.tiktok.com/search?q=${encodeURIComponent(query)}`,
        '',
        { allowedProtocols: ['https:'] }
      ),
    },
  ].filter((item) => Boolean(item.url));
}

/**
 * Гибридный блок видео-обзоров автомобиля.
 * @param {Object} car
 * @returns {string}
 */
export function CarVideoSection(car) {
  if (!car) return '';

  const reviews = normalizeVideoReviews(car);
  const searchLinks = buildSearchLinks(car);
  const carTitle = `${car?.brand || ''} ${car?.model || ''}`.trim() || 'Автомобиль';

  return `
    <section id="car-video-section" class="card bg-base-100 border border-base-300 shadow-sm">
      <div class="card-body p-4 sm:p-6 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="card-title text-lg sm:text-xl font-bold">Видео-обзоры и тест-драйвы</h2>
            <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
              ${
                reviews.length > 0
                  ? `Подборка видео-обзоров ${escapeHtml(carTitle)} от автосалона`
                  : `Быстрый поиск реальных обзоров ${escapeHtml(carTitle)} в Instagram, TikTok и YouTube`
              }
            </p>
          </div>
          <span class="badge badge-outline badge-sm font-semibold">
            ${reviews.length > 0 ? `${escapeHtml(reviews.length)} видео` : 'Shorts / Reels / TikTok'}
          </span>
        </div>

        ${
          reviews.length > 0
            ? `
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                ${reviews
                  .map(
                    (video, idx) => `
                  <article class="card bg-base-200/70 border border-base-300 p-4 flex flex-col justify-between gap-3">
                    <div class="space-y-2">
                      <span class="badge badge-primary badge-sm font-semibold">${escapeHtml(video.platform)}</span>
                      <h3 class="font-bold text-sm sm:text-base leading-snug line-clamp-2">
                        ${escapeHtml(video.title)}
                      </h3>
                    </div>
                    <button
                      type="button"
                      class="btn btn-primary btn-sm w-full gap-2"
                      data-action="open-video"
                      data-video-index="${idx}"
                    >
                      ▶ Смотреть обзор
                    </button>
                  </article>
                `
                  )
                  .join('')}
              </div>
            `
            : `
              <div class="bg-base-200/60 border border-base-300 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p class="text-xs sm:text-sm text-base-content/75">
                  Автосалон ещё не прикрепил видео к объявлению. Посмотрите обзоры модели на популярных площадках:
                </p>
                <div class="flex flex-wrap gap-2 shrink-0">
                  ${searchLinks
                    .map(
                      (item) => `
                    <a
                      href="${escapeHtml(item.url)}"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="btn btn-sm ${escapeHtml(item.badgeClass)}"
                    >
                      ${escapeHtml(item.label)} ↗
                    </a>
                  `
                    )
                    .join('')}
                </div>
              </div>
            `
        }

        <div id="car-video-modal-root"></div>
      </div>
    </section>
  `;
}

/**
 * Подключает обработчик открытия модального видеоплеера для CarVideoSection.
 * @param {HTMLElement} container
 * @param {Object} car
 * @returns {() => void} cleanup
 */
export function initCarVideoSection(container, car) {
  if (!container || !car) return () => {};
  const section = container.querySelector('#car-video-section');
  if (!section) return () => {};

  const reviews = normalizeVideoReviews(car);
  const modalRoot = section.querySelector('#car-video-modal-root');

  function handleClick(event) {
    const btn = event.target.closest('[data-action="open-video"]');
    if (!btn || !modalRoot) return;

    const index = Number(btn.dataset.videoIndex);
    const video = reviews[index];
    if (!video) return;

    const contentHtml = video.embedUrl
      ? `
        <div class="w-full aspect-video rounded-xl overflow-hidden bg-black">
          <iframe
            src="${escapeHtml(video.embedUrl)}"
            title="${escapeHtml(video.title)}"
            class="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
            loading="lazy"
          ></iframe>
        </div>
      `
      : `
        <div class="p-4 rounded-xl bg-base-200 text-center space-y-3">
          <p class="text-sm text-base-content/75">
            Встроенный плеер недоступен для этой ссылки. Вы можете открыть видео напрямую:
          </p>
          <a
            href="${escapeHtml(video.url)}"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-primary btn-sm"
          >
            Открыть на ${escapeHtml(video.platform)} ↗
          </a>
        </div>
      `;

    const footerHtml = `
      <a
        href="${escapeHtml(video.url)}"
        target="_blank"
        rel="noopener noreferrer"
        class="btn btn-outline btn-sm"
      >
        Открыть оригинал ↗
      </a>
    `;

    modalRoot.innerHTML = Modal({
      id: VIDEO_MODAL_ID,
      title: video.title,
      contentHtml,
      footerHtml,
      size: 'lg',
    });

    const dialog = modalRoot.querySelector(`#${VIDEO_MODAL_ID}`);
    dialog?.addEventListener(
      'close',
      () => {
        modalRoot.innerHTML = '';
      },
      { once: true }
    );

    openModal(VIDEO_MODAL_ID);
  }

  section.addEventListener('click', handleClick);

  return () => {
    section.removeEventListener('click', handleClick);
    if (modalRoot) modalRoot.innerHTML = '';
  };
}

export default CarVideoSection;
