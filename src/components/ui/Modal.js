import { escapeHtml } from '../../utils/sanitize.js';

const MODAL_SIZES = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

/**
 * Универсальный компонент модального окна на DaisyUI (`dialog.modal`).
 * Заголовок и идентификатор экранируются через `escapeHtml`.
 * @param {Object} props
 * @param {string} [props.id='autouz-modal'] - уникальный DOM id для `<dialog>`
 * @param {string} [props.title=''] - заголовок модального окна
 * @param {string} [props.contentHtml=''] - HTML-содержимое тела окна
 * @param {string} [props.footerHtml=''] - дополнительный HTML для футера (`.modal-action`)
 * @param {'sm'|'md'|'lg'|'xl'} [props.size='md'] - размер окна
 * @param {string} [props.closeLabel='Закрыть'] - aria-label кнопки закрытия
 * @param {string} [props.className=''] - дополнительные классы для `.modal-box`
 * @returns {string}
 */
export function Modal({
  id = 'autouz-modal',
  title = '',
  contentHtml = '',
  footerHtml = '',
  size = 'md',
  closeLabel = 'Закрыть',
  className = '',
} = {}) {
  const safeId = escapeHtml(String(id || 'autouz-modal').trim() || 'autouz-modal');
  const safeTitle = escapeHtml(title);
  const safeCloseLabel = escapeHtml(closeLabel);
  const safeClassName = escapeHtml(className);
  const sizeClass = MODAL_SIZES[size] || MODAL_SIZES.md;

  return `
    <dialog
      id="${safeId}"
      class="modal modal-bottom sm:modal-middle"
      ${safeTitle ? `aria-labelledby="${safeId}-title"` : `aria-label="${safeCloseLabel}"`}
    >
      <div class="modal-box w-full ${sizeClass} bg-base-100 border border-base-300 shadow-2xl p-4 sm:p-6 ${safeClassName}">
        <div class="flex items-start justify-between gap-3 mb-4">
          ${
            safeTitle
              ? `<h3 id="${safeId}-title" class="font-display text-lg sm:text-xl font-bold text-base-content leading-snug">${safeTitle}</h3>`
              : '<span></span>'
          }
          <form method="dialog">
            <button
              type="submit"
              class="btn btn-sm btn-circle btn-ghost border border-base-300/70 shrink-0"
              aria-label="${safeCloseLabel}"
            >
              ✕
            </button>
          </form>
        </div>

        <div class="text-sm sm:text-base text-base-content/90">
          ${contentHtml || ''}
        </div>

        ${
          footerHtml
            ? `<div class="modal-action mt-5 flex-wrap gap-2">${footerHtml}</div>`
            : ''
        }
      </div>

      <form method="dialog" class="modal-backdrop bg-black/55 backdrop-blur-xs">
        <button type="submit" aria-label="${safeCloseLabel}">close</button>
      </form>
    </dialog>
  `;
}

/**
 * Открывает модальное окно DaisyUI `<dialog>` по его `id`.
 * @param {string} id
 * @returns {boolean}
 */
export function openModal(id) {
  if (typeof document === 'undefined' || !id) return false;
  const dialog = document.getElementById(String(id));
  if (!dialog) return false;

  if (typeof dialog.showModal === 'function') {
    if (!dialog.open) {
      dialog.showModal();
    }
    return true;
  }

  dialog.setAttribute('open', '');
  return true;
}

/**
 * Закрывает модальное окно DaisyUI `<dialog>` по его `id`.
 * @param {string} id
 * @returns {boolean}
 */
export function closeModal(id) {
  if (typeof document === 'undefined' || !id) return false;
  const dialog = document.getElementById(String(id));
  if (!dialog) return false;

  if (typeof dialog.close === 'function') {
    if (dialog.open) {
      dialog.close();
    }
    return true;
  }

  dialog.removeAttribute('open');
  return true;
}

export default Modal;
