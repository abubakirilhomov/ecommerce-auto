import Swiper from 'swiper';
import { Navigation, Pagination, Thumbs } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/thumbs';

import { escapeHtml, sanitizeUrl } from '../../utils/sanitize.js';
import { CAR_PLACEHOLDER } from './CarCard.js';

/**
 * Нормализует и очищает массив URL изображений автомобиля.
 * @param {unknown[]} images
 * @returns {string[]}
 */
function resolveGalleryImages(images) {
  if (!Array.isArray(images) || images.length === 0) {
    return [CAR_PLACEHOLDER];
  }

  const sanitized = images
    .map((url) =>
      sanitizeUrl(String(url ?? ''), '', {
        allowedProtocols: ['http:', 'https:'],
      })
    )
    .filter(Boolean);

  return sanitized.length > 0 ? sanitized : [CAR_PLACEHOLDER];
}

/**
 * Рендерит HTML-разметку фотогалереи на базе Swiper.js.
 * @param {unknown[]} images
 * @param {string} [altText='Автомобиль']
 * @returns {string}
 */
export function CarGallery(images, altText = 'Автомобиль') {
  const safeAlt = escapeHtml(altText);
  const placeholderSafe = escapeHtml(CAR_PLACEHOLDER);
  const safeImages = resolveGalleryImages(images);
  const hasMultiple = safeImages.length > 1;

  const mainSlides = safeImages
    .map(
      (url, index) => `
        <div class="swiper-slide bg-base-200">
          <img
            src="${escapeHtml(url)}"
            alt="${safeAlt} — фото ${index + 1}"
            class="w-full h-72 sm:h-96 object-cover"
            onerror="this.onerror=null;this.src='${placeholderSafe}'"
          />
        </div>
      `
    )
    .join('');

  const thumbsBlock = hasMultiple
    ? `
      <div class="swiper car-gallery-thumbs mt-3">
        <div class="swiper-wrapper">
          ${safeImages
            .map(
              (url, index) => `
                <div class="swiper-slide cursor-pointer rounded-xl overflow-hidden border-2 border-transparent opacity-70 hover:opacity-100 transition">
                  <img
                    src="${escapeHtml(url)}"
                    alt="${safeAlt} — миниатюра ${index + 1}"
                    class="w-full h-16 sm:h-20 object-cover"
                    onerror="this.onerror=null;this.src='${placeholderSafe}'"
                  />
                </div>
              `
            )
            .join('')}
        </div>
      </div>
    `
    : '';

  return `
    <div class="car-gallery" data-slide-count="${safeImages.length}">
      <div class="swiper car-gallery-main rounded-2xl overflow-hidden border border-base-300 bg-base-200 shadow-sm">
        <div class="swiper-wrapper">
          ${mainSlides}
        </div>
        ${
          hasMultiple
            ? `
              <div class="swiper-button-prev"></div>
              <div class="swiper-button-next"></div>
              <div class="swiper-pagination"></div>
            `
            : ''
        }
      </div>
      ${thumbsBlock}
    </div>
  `;
}

/**
 * Инициализирует экземпляры Swiper внутри контейнера.
 * @param {HTMLElement} container
 * @returns {() => void} cleanup-функция для уничтожения Swiper
 */
export function initCarGallery(container) {
  if (!container) return () => {};

  const galleryRoot = container.querySelector('.car-gallery');
  const mainEl = container.querySelector('.car-gallery-main');
  const thumbsEl = container.querySelector('.car-gallery-thumbs');
  if (!galleryRoot || !mainEl) return () => {};

  const slideCount = Number(galleryRoot.dataset.slideCount || 1);
  let thumbsSwiper = null;

  if (thumbsEl && slideCount > 1) {
    thumbsSwiper = new Swiper(thumbsEl, {
      spaceBetween: 10,
      slidesPerView: Math.min(slideCount, 4),
      freeMode: true,
      watchSlidesProgress: true,
    });
  }

  const mainSwiper = new Swiper(mainEl, {
    modules: [Navigation, Pagination, Thumbs],
    spaceBetween: 12,
    loop: slideCount > 1,
    navigation:
      slideCount > 1
        ? {
            nextEl: mainEl.querySelector('.swiper-button-next'),
            prevEl: mainEl.querySelector('.swiper-button-prev'),
          }
        : false,
    pagination:
      slideCount > 1
        ? {
            el: mainEl.querySelector('.swiper-pagination'),
            clickable: true,
          }
        : false,
    thumbs: thumbsSwiper ? { swiper: thumbsSwiper } : undefined,
  });

  return () => {
    mainSwiper?.destroy(true, true);
    thumbsSwiper?.destroy(true, true);
  };
}

export default CarGallery;
