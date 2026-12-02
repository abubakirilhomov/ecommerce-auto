import { eventBus } from '../../core/eventBus.js';
import { escapeHtml } from '../../utils/sanitize.js';

const DEFAULT_DURATION_MS = 3500;
const MAX_VISIBLE_TOASTS = 5;

const TOAST_VARIANTS = Object.freeze({
  info: {
    alertClass: 'alert-info',
    icon: 'ℹ️',
    defaultTitle: 'Информация',
  },
  success: {
    alertClass: 'alert-success',
    icon: '✅',
    defaultTitle: 'Готово',
  },
  warning: {
    alertClass: 'alert-warning',
    icon: '⚠️',
    defaultTitle: 'Внимание',
  },
  error: {
    alertClass: 'alert-error',
    icon: '❌',
    defaultTitle: 'Ошибка',
  },
});

let activeCleanup = null;

function normalizePayload(payload) {
  if (typeof payload === 'string') {
    return {
      message: payload,
      type: 'info',
      title: '',
      duration: DEFAULT_DURATION_MS,
    };
  }

  const data = payload && typeof payload === 'object' ? payload : {};
  const type = TOAST_VARIANTS[data.type] ? data.type : 'info';
  const duration =
    typeof data.duration === 'number' && Number.isFinite(data.duration) && data.duration >= 0
      ? data.duration
      : DEFAULT_DURATION_MS;

  return {
    message: data.message ? String(data.message) : '',
    type,
    title: data.title ? String(data.title) : '',
    duration,
  };
}

function createToastElement(options) {
  const variant = TOAST_VARIANTS[options.type] || TOAST_VARIANTS.info;
  const wrapper = document.createElement('div');
  wrapper.className = `alert ${variant.alertClass} shadow-lg max-w-sm w-full items-start transition-all duration-200`;
  wrapper.setAttribute('role', 'status');

  const titleMarkup = options.title
    ? `<div class="font-semibold text-sm">${escapeHtml(options.title)}</div>`
    : '';

  wrapper.innerHTML = `
    <span class="text-base leading-none mt-0.5" aria-hidden="true">${variant.icon}</span>
    <div class="flex-1 min-w-0">
      ${titleMarkup}
      <div class="text-sm break-words">${escapeHtml(options.message)}</div>
    </div>
    <button
      type="button"
      class="btn btn-ghost btn-xs btn-square"
      aria-label="Закрыть уведомление"
      data-toast-close
    >✕</button>
  `;

  return wrapper;
}

/**
 * Инициализирует систему уведомлений в контейнере #toast-root.
 * Подписывается на событие 'toast' в eventBus.
 * @param {HTMLElement|null} [rootElement]
 * @returns {Function} функция отписки
 */
export function initToast(rootElement = document.getElementById('toast-root')) {
  if (typeof activeCleanup === 'function') {
    activeCleanup();
    activeCleanup = null;
  }

  if (!rootElement) {
    return () => {};
  }

  const timers = new Set();

  const removeToast = (toastEl) => {
    if (toastEl && toastEl.parentNode === rootElement) {
      toastEl.remove();
    }
  };

  const handleToast = (payload) => {
    const options = normalizePayload(payload);
    if (!options.message) return;

    while (rootElement.children.length >= MAX_VISIBLE_TOASTS) {
      rootElement.firstElementChild?.remove();
    }

    const toastEl = createToastElement(options);
    const closeBtn = toastEl.querySelector('[data-toast-close]');
    let timerId = null;

    const dismiss = () => {
      if (timerId !== null) {
        clearTimeout(timerId);
        timers.delete(timerId);
        timerId = null;
      }
      removeToast(toastEl);
    };

    closeBtn?.addEventListener('click', dismiss, { once: true });
    rootElement.appendChild(toastEl);

    if (options.duration > 0) {
      timerId = window.setTimeout(dismiss, options.duration);
      timers.add(timerId);
    }
  };

  const unsubscribeToast = eventBus.on('toast', handleToast);
  const unsubscribeToastShow = eventBus.on('toast:show', handleToast);

  activeCleanup = () => {
    unsubscribeToast();
    unsubscribeToastShow();
    timers.forEach((id) => clearTimeout(id));
    timers.clear();
  };

  return activeCleanup;
}

/**
 * Удобный хелпер для отправки уведомления через eventBus.
 * @param {string|Object} messageOrOptions
 * @param {'info'|'success'|'warning'|'error'} [type='info']
 * @param {number} [duration=3500]
 */
export function showToast(messageOrOptions, type = 'info', duration = DEFAULT_DURATION_MS) {
  if (typeof messageOrOptions === 'object' && messageOrOptions !== null) {
    eventBus.emit('toast', messageOrOptions);
    return;
  }

  eventBus.emit('toast', {
    message: String(messageOrOptions ?? ''),
    type,
    duration,
  });
}
