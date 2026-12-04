import { renderToContainer } from '../core/component.js';
import {
  store,
  selectFavoriteCars,
  isInCompare,
  loadInitialData,
  MAX_COMPARE_ITEMS,
} from '../core/store.js';
import { escapeHtml, sanitizeUrl } from '../utils/sanitize.js';
import { formatUzsPrice, formatUsdPrice, formatMileage } from '../utils/formatters.js';
import { Loader } from '../components/ui/Loader.js';
import { showToast } from '../components/ui/Toast.js';
import { getOrderById } from '../services/ordersService.js';

const FALLBACK_CAR_IMAGE = '/images/car-placeholder.svg';

function getSafeImageUrl(images) {
  const firstUrl = Array.isArray(images) && images.length > 0 ? images[0] : '';
  return sanitizeUrl(String(firstUrl ?? ''), FALLBACK_CAR_IMAGE, {
    allowedProtocols: ['http:', 'https:'],
  });
}

function renderFavoriteCard(car) {
  const compared = isInCompare(car.id);
  const imageUrl = getSafeImageUrl(car.images);
  const primaryPrice = formatUzsPrice(car.priceUZS);
  const usdText = Number(car.priceUSD) > 0 ? formatUsdPrice(car.priceUSD) : '';
  const mileageText = formatMileage(car.mileage);

  return `
    <article
      class="card bg-base-100 shadow-md hover:shadow-xl transition-shadow border border-base-300/60"
      data-car-id="${escapeHtml(car.id)}"
    >
      <figure class="relative h-48 bg-base-200 overflow-hidden">
        <img
          src="${escapeHtml(imageUrl)}"
          alt="${escapeHtml(car.brand)} ${escapeHtml(car.model)}"
          class="w-full h-full object-cover"
          loading="lazy"
          onerror="this.onerror=null;this.src='${escapeHtml(FALLBACK_CAR_IMAGE)}'"
        />
        <div class="absolute top-3 left-3 flex gap-1.5">
          <span class="badge badge-primary font-medium">${escapeHtml(car.year)}</span>
          <span class="badge ${car.inStock ? 'badge-success' : 'badge-warning'}">
            ${car.inStock ? 'В наличии' : 'Под заказ'}
          </span>
        </div>
        <button
          type="button"
          class="btn btn-circle btn-sm btn-error absolute top-3 right-3 shadow"
          title="Удалить из избранного"
          aria-label="Удалить ${escapeHtml(car.brand)} ${escapeHtml(car.model)} из избранного"
          data-action="remove-favorite"
          data-car-id="${escapeHtml(car.id)}"
        >
          ♥
        </button>
      </figure>

      <div class="card-body p-4 gap-2">
        <div class="flex items-start justify-between gap-2">
          <h2 class="card-title text-lg leading-snug">
            ${escapeHtml(car.brand)} ${escapeHtml(car.model)}
          </h2>
        </div>

        <p class="text-sm opacity-75">
          ${escapeHtml(car.city)} • ${escapeHtml(car.fuelType)} • ${escapeHtml(car.transmission || 'Автомат')}
        </p>

        <div class="flex flex-wrap gap-1.5 text-xs">
          ${car.bodyType ? `<span class="badge badge-ghost badge-sm">${escapeHtml(car.bodyType)}</span>` : ''}
          <span class="badge badge-ghost badge-sm">${escapeHtml(mileageText)}</span>
          ${car.specs?.color ? `<span class="badge badge-ghost badge-sm">${escapeHtml(car.specs.color)}</span>` : ''}
        </div>

        <div class="mt-2">
          <div class="text-lg font-bold text-primary">${escapeHtml(primaryPrice)}</div>
          ${usdText ? `<div class="text-xs opacity-65">≈ ${escapeHtml(usdText)}</div>` : ''}
        </div>

        <div class="card-actions justify-between items-center pt-2 border-t border-base-200 mt-auto gap-2">
          <button
            type="button"
            class="btn btn-sm ${compared ? 'btn-secondary' : 'btn-outline'}"
            data-action="favorite-compare"
            data-car-id="${escapeHtml(car.id)}"
          >
            ${compared ? '✓ В сравнении' : '⚖ Сравнить'}
          </button>

          <div class="flex gap-2">
            <a href="#/cars/${encodeURIComponent(car.id)}" class="btn btn-sm btn-ghost">
              Подробнее
            </a>
            <a href="#/checkout/${encodeURIComponent(car.id)}" class="btn btn-sm btn-primary">
              Заявка
            </a>
          </div>
        </div>
      </div>
    </article>
  `;
}

function renderEmptyState() {
  return `
    <div class="card bg-base-100 shadow-md border border-base-300/60 p-8 md:p-12 text-center max-w-xl mx-auto">
      <div class="text-5xl mb-3" aria-hidden="true">🤍</div>
      <h2 class="text-xl md:text-2xl font-bold mb-2">В избранном пока пусто</h2>
      <p class="opacity-75 mb-6">
        Добавляйте понравившиеся автомобили в избранное, чтобы не потерять их и быстро сравнить цены.
      </p>
      <div class="flex flex-wrap justify-center gap-3">
        <a href="#/catalog" class="btn btn-primary">Перейти в каталог</a>
        <a href="#/" class="btn btn-outline">На главную</a>
      </div>
    </div>
  `;
}

function renderLoadingState() {
  return `
    <div class="flex flex-col items-center justify-center py-16 gap-3">
      ${Loader({ size: 'lg', text: 'Загружаем избранные автомобили...' })}
    </div>
  `;
}

function renderErrorState(errorMessage) {
  return `
    <div class="alert alert-error shadow-md max-w-xl mx-auto">
      <span>Не удалось загрузить автомобили: ${escapeHtml(errorMessage)}</span>
      <button type="button" class="btn btn-sm btn-ghost" data-action="retry-load">
        Повторить
      </button>
    </div>
  `;
}

function buildPageHtml({ isLoading, loadError, favoriteCars, orders = [] }) {
  const count = favoriteCars.length;

  let bodyMarkup = '';
  if (isLoading) {
    bodyMarkup = renderLoadingState();
  } else if (loadError) {
    bodyMarkup = renderErrorState(loadError);
  } else if (count === 0) {
    bodyMarkup = renderEmptyState();
  } else {
    bodyMarkup = `
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        ${favoriteCars.map(renderFavoriteCard).join('')}
      </div>
    `;
  }

  return `
    <section class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-base-100 rounded-2xl shadow-sm border border-base-300/60 p-5">
        <div>
          <div class="flex items-center gap-2.5">
            <h1 class="text-2xl md:text-3xl font-bold">Избранное</h1>
            <span class="badge badge-primary badge-lg">${count}</span>
          </div>
          <p class="text-sm opacity-75 mt-1">
            Список сохраняется локально в браузере (localStorage)
          </p>
        </div>

        <div class="flex flex-wrap gap-2">
          <a href="#/compare" class="btn btn-outline btn-sm">
            Сравнение (${store.getState().compareList.length}/${MAX_COMPARE_ITEMS})
          </a>
          ${
            count > 0
              ? `<button type="button" class="btn btn-outline btn-error btn-sm" data-action="clear-favorites">Очистить всё</button>`
              : ''
          }
        </div>
      </div>

      <section class="card bg-base-100 border border-base-300 shadow-sm p-4 sm:p-5" aria-labelledby="my-orders-title">
        <h2 id="my-orders-title" class="text-xl font-bold">Mening arizalarim</h2>
        ${orders.length ? `<div class="overflow-x-auto mt-3"><table class="table"><thead><tr><th>Buyurtma</th><th>Avtomobil</th><th>Sana</th><th>Holati</th></tr></thead><tbody>${orders.map((order) => `<tr><td>#${escapeHtml(order.id)}</td><td>${escapeHtml(order.carTitle || order.carId || '—')}</td><td>${escapeHtml(order.createdAt ? new Date(order.createdAt).toLocaleDateString() : '—')}</td><td><span class="badge ${order.status === 'confirmed' ? 'badge-success' : order.status === 'cancelled' ? 'badge-error' : 'badge-warning'}">${escapeHtml(order.status || 'pending')}</span></td></tr>`).join('')}</tbody></table></div>` : '<p class="text-sm opacity-70 mt-2">Hozircha yuborilgan arizalar yo‘q.</p>'}
      </section>
      ${bodyMarkup}
    </section>
  `;
}

/**
 * Страница «Избранное» (читает список из store/localStorage).
 * @param {HTMLElement} outlet
 */
export async function renderFavoritesPage(outlet) {
  let isDisposed = false;
  let isLoading = false;
  let loadError = '';
  let myOrders = [];

  const renderView = () => {
    if (isDisposed) return;
    const favoriteCars = selectFavoriteCars(store.getState());
    renderToContainer(
      outlet,
      buildPageHtml({ isLoading, loadError, favoriteCars, orders: myOrders })
    );
  };

  const loadCarsIfNeeded = async (force = false) => {
    const { cars: currentCars, favorites: currentFavorites } = store.getState();
    const hasCars = Array.isArray(currentCars) && currentCars.length > 0;
    const hasFavorites = Array.isArray(currentFavorites) && currentFavorites.length > 0;

    if (!force && (hasCars || !hasFavorites)) {
      return;
    }

    isLoading = true;
    loadError = '';
    renderView();

    const result = await loadInitialData({ force });
    if (isDisposed) return;

    isLoading = false;
    if (!result.ok) {
      loadError = result.error || 'Проверьте, запущен ли json-server (npm run server)';
      renderView();
      showToast('Не удалось загрузить каталог для избранного', 'error');
      return;
    }

    renderView();
  };

  const loadMyOrders = async () => {
    let ids = [];
    try { const stored = JSON.parse(localStorage.getItem('autouz_my_orders') || '[]'); ids = Array.isArray(stored) ? [...new Set(stored.map(String))].slice(-50) : []; } catch { ids = []; }
    myOrders = (await Promise.all(ids.map((id) => getOrderById(encodeURIComponent(id)).catch(() => null)))).filter(Boolean);
    renderView();
  };

  const handleClick = (event) => {
    const actionEl = event.target.closest('[data-action]');
    if (!actionEl || !outlet.contains(actionEl)) return;

    const { action, carId } = actionEl.dataset;

    if (action === 'remove-favorite' && carId) {
      const car = store.getState().cars.find((item) => item.id === carId);
      const added = store.toggleFavorite(carId);
      if (!added) {
        const label = car ? `${car.brand} ${car.model}` : 'Автомобиль';
        showToast(`${label} удалён из избранного`, 'info');
      }
      return;
    }

    if (action === 'clear-favorites') {
      store.setState({ favorites: [] });
      showToast('Список избранного очищен', 'info');
      return;
    }

    if (action === 'favorite-compare' && carId) {
      const { added, limitReached } = store.toggleCompare(carId);
      if (limitReached) {
        showToast(`Можно сравнивать максимум ${MAX_COMPARE_ITEMS} автомобиля`, 'warning');
      } else {
        showToast(added ? 'Добавлено к сравнению' : 'Убрано из сравнения', added ? 'success' : 'info');
      }
      return;
    }

    if (action === 'retry-load') {
      loadCarsIfNeeded(true);
    }
  };

  outlet.addEventListener('click', handleClick);
  const unsubscribe = store.subscribe((state) => {
    if (isLoading) return;
    const needsCars = state.favorites.length > 0 && state.cars.length === 0 && !loadError;
    if (needsCars) {
      loadCarsIfNeeded(false);
      return;
    }
    renderView();
  });

  renderView();
  loadMyOrders();
  await loadCarsIfNeeded(false);

  return () => {
    isDisposed = true;
    outlet.removeEventListener('click', handleClick);
    unsubscribe();
  };
}
