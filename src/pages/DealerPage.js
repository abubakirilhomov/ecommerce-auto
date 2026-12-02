import { renderToContainer } from '../core/component.js';
import { loadInitialData } from '../core/store.js';
import { authService } from '../services/authService.js';
import { carsService } from '../services/carsService.js';
import { DealerCarForm } from '../components/dealer/DealerCarForm.js';
import { escapeHtml, sanitizeUrl } from '../utils/sanitize.js';
import { formatUzsPrice } from '../utils/formatters.js';
import {
  normalizeUzPhone,
  validateLength,
  validateMileage,
  validatePrice,
  validateRequired,
  validateSafeUrl,
  validateYear,
} from '../utils/validators.js';
import { showToast } from '../components/ui/Toast.js';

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
  imageUrl: (value) => validateSafeUrl(value, { required: false, fieldName: 'Ссылка на фото' }),
};

function validateCar(values) {
  const errors = {};
  Object.entries(FIELD_VALIDATORS).forEach(([field, validator]) => {
    const result = validator(values[field]);
    if (!result.valid) errors[field] = result.error;
  });
  if (values.imageUrl && !/^https?:\/\//i.test(values.imageUrl.trim())) {
    errors.imageUrl = 'Укажите полный адрес изображения, начинающийся с http:// или https://';
  }
  return errors;
}

function renderCarCard(car) {
  const image = sanitizeUrl(car.images?.[0] || '', '/images/car-placeholder.svg', {
    allowedProtocols: ['http:', 'https:'],
  });
  return `
    <article class="card bg-base-100 border border-base-300 shadow-sm overflow-hidden">
      <img class="h-44 w-full object-cover bg-base-200" src="${escapeHtml(image)}" alt="${escapeHtml(`${car.brand} ${car.model}`)}" loading="lazy" />
      <div class="card-body p-4 gap-3">
        <div>
          <h3 class="card-title text-lg">${escapeHtml(`${car.brand || ''} ${car.model || ''}`.trim())}</h3>
          <p class="text-sm text-base-content/65">${escapeHtml(car.year)} · ${escapeHtml(car.city)} · ${escapeHtml(car.fuelType)}</p>
          <p class="font-bold text-primary mt-2">${escapeHtml(formatUzsPrice(car.priceUZS))}</p>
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

/** Кабинет управления автомобилями текущего автосалона. */
export async function renderDealerPage(outlet) {
  if (!outlet) return null;
  const user = authService.getCurrentUser();
  if (!user?.dealerId) {
    renderToContainer(outlet, '<div class="alert alert-warning">К аккаунту не привязан автосалон. Войдите с аккаунтом дилера.</div>');
    return null;
  }

  renderToContainer(outlet, '<div class="skeleton h-80 rounded-2xl" aria-label="Загрузка автомобилей"></div>');
  const result = await loadInitialData({ force: true });
  if (!result.ok) {
    renderToContainer(outlet, `<div class="alert alert-error">Не удалось загрузить автомобили: ${escapeHtml(result.error || 'ошибка сервера')}</div>`);
    return null;
  }

  const dealer = result.dealers.find((item) => String(item.id) === String(user.dealerId));
  if (!dealer) {
    renderToContainer(outlet, '<div class="alert alert-error">Привязанный автосалон не найден.</div>');
    return null;
  }

  let editingCar = null;
  let formValues = {};
  let formErrors = {};
  let cars = result.cars.filter((car) => String(car.dealerId) === String(user.dealerId));

  const renderPage = () => {
    renderToContainer(outlet, `
      <section class="max-w-6xl mx-auto space-y-6" data-page="dealer-dashboard">
        <header class="flex flex-wrap items-end justify-between gap-3">
          <div><p class="text-sm text-base-content/65">Кабинет автосалона</p><h1 class="text-2xl sm:text-3xl font-extrabold">${escapeHtml(dealer.name)}</h1><p class="text-sm mt-1">${escapeHtml(dealer.city)} · ${cars.length} автомобилей</p></div>
          <a class="btn btn-outline btn-sm" href="#/dealers/${encodeURIComponent(dealer.id)}">Публичная страница салона</a>
        </header>
        ${DealerCarForm({ car: editingCar, values: formValues, errors: formErrors })}
        <section class="space-y-3">
          <h2 class="text-xl font-bold">Мои автомобили</h2>
          ${cars.length ? `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">${cars.map(renderCarCard).join('')}</div>` : '<div class="alert">Пока нет объявлений. Добавьте первое авто через форму выше.</div>'}
        </section>
      </section>
    `);
  };

  const handleSubmit = async (event) => {
    const form = event.target.closest('[data-dealer-car-form]');
    if (!form) return;
    event.preventDefault();
    const values = Object.fromEntries(new FormData(form).entries());
    formValues = values;
    formErrors = validateCar(values);
    if (Object.keys(formErrors).length) {
      renderPage();
      return;
    }

    const imageUrl = values.imageUrl.trim();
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
      images: imageUrl ? [imageUrl] : (editingCar?.images || []),
      dealerId: String(user.dealerId),
      inStock: editingCar?.inStock ?? true,
    };

    const saveButton = form.querySelector('[data-save-car]');
    saveButton.disabled = true;
    saveButton.textContent = 'Сохранение…';
    try {
      if (editingCar) {
        await carsService.update(editingCar.id, payload);
        showToast({ message: 'Объявление обновлено.', type: 'success' });
      } else {
        await carsService.create({ ...payload, createdAt: new Date().toISOString() });
        showToast({ message: 'Автомобиль добавлен в каталог.', type: 'success' });
      }
      const refreshed = await loadInitialData({ force: true });
      cars = refreshed.cars.filter((car) => String(car.dealerId) === String(user.dealerId));
      editingCar = null;
      formValues = {};
      formErrors = {};
      renderPage();
    } catch {
      formErrors = { form: 'Не удалось сохранить объявление. Проверьте подключение к серверу и повторите.' };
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
      formValues = editingCar ? { imageUrl: editingCar.images?.[0] || '' } : {};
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
      showToast({ message: 'Объявление удалено.', type: 'success' });
      renderPage();
    } catch {
      deleteButton.disabled = false;
      showToast({ message: 'Не удалось удалить объявление. Попробуйте ещё раз.', type: 'error' });
    }
  };

  renderPage();
  outlet.addEventListener('submit', handleSubmit);
  outlet.addEventListener('click', handleClick);
  return () => {
    outlet.removeEventListener('submit', handleSubmit);
    outlet.removeEventListener('click', handleClick);
  };
}
