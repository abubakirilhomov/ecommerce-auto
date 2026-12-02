import { escapeHtml } from '../../utils/sanitize.js';

const FIELDS = [
  { name: 'brand', label: 'Марка', placeholder: 'Chevrolet', required: true },
  { name: 'model', label: 'Модель', placeholder: 'Malibu XL', required: true },
  { name: 'year', label: 'Год выпуска', type: 'number', min: 1950, required: true },
  { name: 'priceUZS', label: 'Цена (UZS)', type: 'number', min: 1, required: true },
  { name: 'priceUSD', label: 'Цена (USD)', type: 'number', min: 1, required: true },
  { name: 'mileage', label: 'Пробег (км)', type: 'number', min: 0, required: true },
  { name: 'bodyType', label: 'Тип кузова', placeholder: 'Седан', required: true },
  { name: 'fuelType', label: 'Тип топлива', placeholder: 'Бензин', required: true },
  { name: 'transmission', label: 'Коробка передач', placeholder: 'Автомат', required: true },
  { name: 'city', label: 'Город', placeholder: 'Ташкент', required: true },
  { name: 'imageUrl', label: 'Ссылка на фото (необязательно)', type: 'url', placeholder: 'https://example.com/car.jpg' },
];

/** Форма добавления или редактирования автомобиля дилера. */
export function DealerCarForm({ car = null, values = {}, errors = {} } = {}) {
  const current = { ...car, ...values };
  const editing = Boolean(car);

  return `
    <form class="card bg-base-100 border border-base-300 shadow-sm" data-dealer-car-form novalidate>
      <div class="card-body p-4 sm:p-6 gap-4">
        <div>
          <h2 class="card-title">${editing ? 'Редактировать автомобиль' : 'Добавить автомобиль'}</h2>
          <p class="text-sm text-base-content/65 mt-1">Заполните характеристики автомобиля.</p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          ${FIELDS.map(({ name, label, type = 'text', placeholder = '', min, required }) => `
            <label class="form-control w-full gap-1 ${name === 'imageUrl' ? 'sm:col-span-2' : ''}">
              <span class="label-text font-medium">${label}${required ? ' *' : ''}</span>
              <input class="input input-bordered w-full ${errors[name] ? 'input-error' : ''}"
                name="${name}" type="${type}" ${min !== undefined ? `min="${min}"` : ''}
                ${name === 'year' ? `max="${new Date().getFullYear() + 1}"` : ''}
                ${type === 'number' ? 'step="1"' : ''}
                value="${escapeHtml(current[name] ?? '')}" placeholder="${escapeHtml(placeholder)}"
                ${required ? 'required' : ''} />
              ${errors[name] ? `<span class="text-error text-sm">${escapeHtml(errors[name])}</span>` : ''}
            </label>
          `).join('')}
        </div>
        <div class="alert alert-error ${errors.form ? '' : 'hidden'}" role="alert" data-form-error>${escapeHtml(errors.form || '')}</div>
        <div class="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
          ${editing ? '<button class="btn btn-ghost" type="button" data-cancel-edit>Отмена</button>' : ''}
          <button class="btn btn-primary" type="submit" data-save-car>${editing ? 'Сохранить изменения' : 'Добавить в каталог'}</button>
        </div>
      </div>
    </form>
  `;
}
