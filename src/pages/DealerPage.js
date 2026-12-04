import { renderToContainer } from '../core/component.js';
import { loadInitialData } from '../core/store.js';
import { authService } from '../services/authService.js';
import { carsService } from '../services/carsService.js';
import { getOrdersByDealer, updateOrder } from '../services/ordersService.js';
import { uploadService } from '../services/uploadService.js';
import { DealerCarForm } from '../components/dealer/DealerCarForm.js';
import { escapeHtml, sanitizeImageSrc, sanitizeUrl } from '../utils/sanitize.js';
import { formatUzsPrice } from '../utils/formatters.js';
import {
  validateLength,
  validateMileage,
  validatePrice,
  validateSafeUrl,
  validateYear,
} from '../utils/validators.js';
import { showToast } from '../components/ui/Toast.js';

const PHOTO_ANGLES = ['front', 'right', 'back', 'left'];
const ORDER_STATUSES = [
  { value: 'pending', label: 'Ожидает' },
  { value: 'confirmed', label: 'Подтверждена' },
  { value: 'cancelled', label: 'Отменена' },
];
const ORDER_TYPE_LABELS = {
  purchase: 'Покупка',
  reserve: 'Бронирование',
  'test-drive': 'Тест-драйв',
};

const FIELD_VALIDATORS = {
  brand: (value) => validateLength(value, { fieldName: 'Марка', min: 1, max: 50 }),
  model: (value) => validateLength(value, { fieldName: 'Модель', min: 1, max: 60 }),
  year: (value) => validateYear(value),
  priceUZS: (value) => validatePrice(value),
  priceUSD: (value) => validatePrice(value),
  mileage: (value) => validateMileage(value),
  bodyType: (value) => validateLength(value, { fieldName: 'Тип кузова', min: 1, max: 40 }),
  fuelType: (value) => validateLength(value, { fieldName: 'Тип топлива', min: 1, max: 40 }),
  transmission: (value) => validateLength(value, { fieldName: 'Коробка передач', min: 1, max: 40 }),
  city: (value) => validateLength(value, { fieldName: 'Город', min: 1, max: 60 }),
};

function validateVideoReviews(rawValue) {
  const urls = String(rawValue || '').split(/\r?\n/).map((value) => value.trim()).filter(Boolean);
  if (urls.length > 8) return { valid: false, error: 'Можно добавить не более 8 ссылок.' };

  const supportedHosts = ['instagram.com', 'youtube.com', 'youtu.be', 'tiktok.com'];
  for (const value of urls) {
    const safeUrl = validateSafeUrl(value, { fieldName: 'Ссылка на видео' });
    if (!safeUrl.valid) return safeUrl;
    try {
      const hostname = new URL(value).hostname.toLowerCase();
      if (!supportedHosts.some((host) => hostname === host || hostname.endsWith(`.${host}`))) {
        return { valid: false, error: 'Используйте ссылки Instagram, YouTube или TikTok.' };
      }
    } catch {
      return { valid: false, error: 'Введите корректную ссылку на видео.' };
    }
  }
  return { valid: true, urls };
}

function validateCar(values) {
  const errors = {};
  Object.entries(FIELD_VALIDATORS).forEach(([field, validator]) => {
    const result = validator(values[field]);
    if (!result.valid) errors[field] = result.error;
  });
  const reviews = validateVideoReviews(values.videoReviews);
  if (!reviews.valid) errors.videoReviews = reviews.error;
  return { errors, videoReviews: reviews.urls || [] };
}

function getCarAngle(car, angle, index) {
  return car?.imageAngles?.[angle] || car?.images?.[index] || '';
}

function formatOrderDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Дата не указана' : date.toLocaleString('ru-RU');
}

function renderCarCard(car) {
  const angleImages = PHOTO_ANGLES.map((angle, index) =>
    sanitizeImageSrc(getCarAngle(car, angle, index), '')
  ).filter(Boolean);
  const title = `${car.brand || ''} ${car.model || ''}`.trim();
  return `
    <article class="card bg-base-100 border border-base-300 shadow-sm overflow-hidden">
      ${angleImages.length
        ? `<div class="grid grid-cols-2 gap-1 bg-base-200">${angleImages.slice(0, 4).map((image, index) => `<img class="h-28 w-full object-cover" src="${escapeHtml(image)}" alt="${escapeHtml(title)}: фото ${index + 1}" loading="lazy" />`).join('')}</div>`
        : '<div class="flex h-40 items-center justify-center bg-base-200 text-sm text-base-content/60">Фото пока нет</div>'}
      <div class="card-body p-4 gap-3">
        <div>
          <h3 class="card-title text-lg">${escapeHtml(title)}</h3>
          <p class="text-sm text-base-content/65">${escapeHtml(car.year)} · ${escapeHtml(car.city)} · ${escapeHtml(car.fuelType)}</p>
          <p class="font-bold text-primary mt-2">${escapeHtml(formatUzsPrice(car.priceUZS))}</p>
          ${car.videoReviews?.length ? `<p class="text-xs text-base-content/60 mt-1">Видеообзоров: ${car.videoReviews.length}</p>` : ''}
        </div>
        <div class="card-actions justify-between">
          <a class="btn btn-ghost btn-sm" href="#/cars/${encodeURIComponent(car.id)}">Посмотреть</a>
          <div class="flex gap-2">
            <button type="button" class="btn btn-outline btn-sm" data-edit-car="${escapeHtml(car.id)}">Изменить</button>
            <button type="button" class="btn btn-error btn-outline btn-sm" data-delete-car="${escapeHtml(car.id)}">Удалить</button>
          </div>
        </div>
      </div>
    </article>
  `;
}

function renderOrderCard(order, car) {
  const status = ORDER_STATUSES.some(({ value }) => value === order.status) ? order.status : 'pending';
  const carName = car ? `${car.brand || ''} ${car.model || ''}`.trim() : 'Автомобиль удалён';
  const safePhoneLink = sanitizeUrl(`tel:${order.customerPhone || ''}`, '', {
    allowRelative: false,
    allowedProtocols: ['tel:'],
  });
  return `
    <article class="card bg-base-100 border border-base-300 shadow-sm" data-order-id="${escapeHtml(order.id)}">
      <div class="card-body p-4 gap-3">
        <div class="flex flex-wrap items-start justify-between gap-2">
          <div class="min-w-0">
            <h3 class="font-bold break-words">${escapeHtml(order.customerName || 'Клиент')}</h3>
            <p class="text-sm">${safePhoneLink ? `<a class="link link-hover" href="${escapeHtml(safePhoneLink)}">${escapeHtml(order.customerPhone || '')}</a>` : escapeHtml(order.customerPhone || 'Телефон не указан')}</p>
          </div>
          <span class="badge badge-outline">${escapeHtml(ORDER_TYPE_LABELS[order.type] || 'Заявка')}</span>
        </div>
        <p class="text-sm text-base-content/70">Авто: ${escapeHtml(carName)}</p>
        <p class="text-xs text-base-content/60">${escapeHtml(formatOrderDate(order.createdAt))}</p>
        <label class="form-control w-full max-w-xs gap-1">
          <span class="label-text text-sm">Статус заявки</span>
          <select class="select select-bordered select-sm" data-order-status="${escapeHtml(order.id)}" aria-label="Статус заявки">
            ${ORDER_STATUSES.map(({ value, label }) => `<option value="${value}" ${status === value ? 'selected' : ''}>${label}</option>`).join('')}
          </select>
        </label>
      </div>
    </article>
  `;
}

/** Кабинет дилера: собственные объявления и заявки его автосалона. */
export async function renderDealerPage(outlet) {
  if (!outlet) return null;
  const user = authService.getCurrentUser();
  if (!user?.dealerId) {
    renderToContainer(outlet, '<div class="alert alert-warning">К аккаунту не привязан автосалон. Войдите с дилерским аккаунтом.</div>');
    return null;
  }

  renderToContainer(outlet, '<div class="skeleton h-80 rounded-2xl" aria-label="Загрузка кабинета"></div>');
  const initialData = await loadInitialData({ force: true });
  if (!initialData.ok) {
    renderToContainer(outlet, `<div class="alert alert-error">Не удалось загрузить данные: ${escapeHtml(initialData.error || 'ошибка сервера')}</div>`);
    return null;
  }

  const dealer = initialData.dealers.find((item) => String(item.id) === String(user.dealerId));
  if (!dealer) {
    renderToContainer(outlet, '<div class="alert alert-error">Привязанный автосалон не найден.</div>');
    return null;
  }

  let cars = initialData.cars.filter((car) => String(car.dealerId) === String(user.dealerId));
  let orders = [];
  let ordersError = '';
  try {
    const dealerOrders = await getOrdersByDealer(user.dealerId);
    orders = Array.isArray(dealerOrders) ? dealerOrders : [];
  } catch {
    ordersError = 'Не удалось загрузить заявки. Проверьте подключение к серверу.';
  }

  let editingCar = null;
  let formValues = {};
  let formErrors = {};

  const renderPage = () => {
    const carById = new Map(cars.map((car) => [String(car.id), car]));
    renderToContainer(outlet, `
      <section class="max-w-6xl mx-auto space-y-7" data-page="dealer-dashboard">
        <header class="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p class="text-sm text-base-content/65">Кабинет автосалона</p>
            <h1 class="text-2xl sm:text-3xl font-extrabold">${escapeHtml(dealer.name)}</h1>
            <p class="text-sm mt-1">${escapeHtml(dealer.city)} · ${cars.length} автомобилей · ${orders.length} заявок</p>
          </div>
          <a class="btn btn-outline btn-sm" href="#/dealers/${encodeURIComponent(dealer.id)}">Публичная страница салона</a>
        </header>

        ${DealerCarForm({ car: editingCar, values: formValues, errors: formErrors })}

        <section class="space-y-3" aria-labelledby="dealer-cars-heading">
          <h2 id="dealer-cars-heading" class="text-xl font-bold">Мои автомобили</h2>
          ${cars.length
            ? `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">${cars.map(renderCarCard).join('')}</div>`
            : '<div class="alert">Объявлений пока нет. Добавьте автомобиль через форму выше.</div>'}
        </section>

        <section class="space-y-3" aria-labelledby="dealer-orders-heading">
          <div class="flex flex-wrap items-end justify-between gap-2">
            <div><h2 id="dealer-orders-heading" class="text-xl font-bold">Входящие заявки</h2><p class="text-sm text-base-content/65">Заявки только для вашего автосалона.</p></div>
          </div>
          ${ordersError ? `<div class="alert alert-error">${escapeHtml(ordersError)}</div>` : ''}
          ${!ordersError && orders.length
            ? `<div class="grid grid-cols-1 md:grid-cols-2 gap-3">${orders.map((order) => renderOrderCard(order, carById.get(String(order.carId)))).join('')}</div>`
            : !ordersError ? '<div class="alert">Пока нет входящих заявок.</div>' : ''}
        </section>
      </section>
    `);
  };

  const handleSubmit = async (event) => {
    const form = event.target.closest('[data-dealer-car-form]');
    if (!form) return;
    event.preventDefault();

    const formData = new FormData(form);
    const values = {};
    for (const [key, value] of formData.entries()) {
      if (!key.startsWith('photo-')) values[key] = String(value);
    }
    formValues = values;
    const validation = validateCar(values);
    formErrors = validation.errors;
    if (Object.keys(formErrors).length) {
      renderPage();
      return;
    }

    const filesByAngle = {};
    PHOTO_ANGLES.forEach((angle, index) => {
      const input = form.elements.namedItem(`photo-${angle}`);
      filesByAngle[angle] = input?.files?.[0] || getCarAngle(editingCar, angle, index) || '';
    });
    const saveButton = form.querySelector('[data-save-car]');
    saveButton.disabled = true;
    saveButton.textContent = 'Сохранение…';

    try {
      const imageAngles = await uploadService.uploadCarAngles(filesByAngle);
      const payload = {
        brand: values.brand.trim(),
        model: values.model.trim(),
        year: Number(values.year),
        priceUZS: Number(values.priceUZS),
        priceUSD: Number(values.priceUSD),
        mileage: Number(values.mileage),
        bodyType: values.bodyType.trim(),
        fuelType: values.fuelType.trim(),
        transmission: values.transmission.trim(),
        city: values.city.trim(),
        dealerId: String(user.dealerId),
        imageAngles,
        images: PHOTO_ANGLES.map((angle) => imageAngles[angle]).filter(Boolean),
        videoReviews: validation.videoReviews,
        inStock: editingCar?.inStock ?? true,
      };

      const savedCar = editingCar
        ? await carsService.update(editingCar.id, payload)
        : await carsService.create({ ...payload, createdAt: new Date().toISOString() });
      if (editingCar) {
        cars = cars.map((car) => String(car.id) === String(editingCar.id) ? savedCar : car);
      } else {
        cars = [...cars, savedCar];
      }
      editingCar = null;
      formValues = {};
      formErrors = {};
      renderPage();
      showToast({ message: savedCar.id ? 'Объявление сохранено и опубликовано в каталоге.' : 'Объявление сохранено.', type: 'success' });
    } catch (error) {
      formErrors = { form: error?.message || 'Не удалось сохранить объявление. Проверьте сервер и выбранные изображения.' };
      renderPage();
    }
  };

  const handleClick = async (event) => {
    if (event.target.closest('[data-cancel-edit]')) {
      editingCar = null;
      formValues = {};
      formErrors = {};
      renderPage();
      return;
    }

    const editButton = event.target.closest('[data-edit-car]');
    if (editButton) {
      editingCar = cars.find((car) => String(car.id) === editButton.dataset.editCar) || null;
      formValues = editingCar ? { videoReviews: (editingCar.videoReviews || []).join('\n') } : {};
      formErrors = {};
      renderPage();
      outlet.querySelector('[data-dealer-car-form]')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    const deleteButton = event.target.closest('[data-delete-car]');
    if (!deleteButton) return;
    const targetCar = cars.find((car) => String(car.id) === deleteButton.dataset.deleteCar);
    if (!targetCar || !window.confirm(`Удалить объявление «${targetCar.brand} ${targetCar.model}»?`)) return;
    deleteButton.disabled = true;
    try {
      await carsService.remove(targetCar.id);
      cars = cars.filter((car) => String(car.id) !== String(targetCar.id));
      if (String(editingCar?.id) === String(targetCar.id)) editingCar = null;
      renderPage();
      showToast({ message: 'Объявление удалено.', type: 'success' });
    } catch {
      deleteButton.disabled = false;
      showToast({ message: 'Не удалось удалить объявление. Попробуйте ещё раз.', type: 'error' });
    }
  };

  const handleChange = async (event) => {
    const select = event.target.closest('[data-order-status]');
    if (!select) return;
    const order = orders.find((item) => String(item.id) === select.dataset.orderStatus);
    const status = ORDER_STATUSES.find(({ value }) => value === select.value)?.value;
    if (!order || !status || order.status === status) return;

    select.disabled = true;
    try {
      const updatedOrder = await updateOrder(order.id, { status });
      orders = orders.map((item) => String(item.id) === String(order.id) ? updatedOrder : item);
      renderPage();
      showToast({ message: 'Статус заявки обновлён.', type: 'success' });
    } catch {
      renderPage();
      showToast({ message: 'Не удалось изменить статус заявки.', type: 'error' });
    }
  };

  renderPage();
  outlet.addEventListener('submit', handleSubmit);
  outlet.addEventListener('click', handleClick);
  outlet.addEventListener('change', handleChange);
  return () => {
    outlet.removeEventListener('submit', handleSubmit);
    outlet.removeEventListener('click', handleClick);
    outlet.removeEventListener('change', handleChange);
  };
}
