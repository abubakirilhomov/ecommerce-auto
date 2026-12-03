import { escapeHtml, sanitizeImageSrc } from '../../utils/sanitize.js';

const CAR_FIELDS = [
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
];

const PHOTO_ANGLES = [
  { key: 'front', label: 'Спереди' },
  { key: 'right', label: 'Справа' },
  { key: 'back', label: 'Сзади' },
  { key: 'left', label: 'Слева' },
];

function getAngleImage(car, angle, index) {
  return car?.imageAngles?.[angle] || car?.images?.[index] || '';
}

/** Форма добавления и редактирования авто, включая четыре фото и видео-ссылки. */
export function DealerCarForm({ car = null, values = {}, errors = {} } = {}) {
  const current = { ...car, ...values };
  const editing = Boolean(car);
  const videoReviewsText = Array.isArray(current.videoReviews)
    ? current.videoReviews.join('\n')
    : current.videoReviews || '';

  return `
    <form class="card bg-base-100 border border-base-300 shadow-sm" data-dealer-car-form novalidate>
      <div class="card-body p-4 sm:p-6 gap-4">
        <div>
          <h2 class="card-title">${editing ? 'Редактировать автомобиль' : 'Добавить автомобиль'}</h2>
          <p class="text-sm text-base-content/65 mt-1">Поля со звёздочкой обязательны.</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          ${CAR_FIELDS.map(({ name, label, type = 'text', placeholder = '', min, required }) => `
            <label class="form-control w-full gap-1">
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

        <fieldset class="space-y-2">
          <legend class="font-semibold">Фотографии с четырёх сторон</legend>
          <p class="text-sm text-base-content/65">Можно выбрать JPG, PNG или WebP. Фото будет сжато перед сохранением.</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            ${PHOTO_ANGLES.map(({ key, label }, index) => {
              const image = sanitizeImageSrc(getAngleImage(car, key, index), '');
              return `
                <label class="form-control gap-2 rounded-box border border-base-300 p-3">
                  <span class="label-text font-medium">${label}</span>
                  ${image ? `<img src="${escapeHtml(image)}" alt="Фото автомобиля: ${label.toLowerCase()}" class="h-32 w-full rounded-lg object-cover bg-base-200" loading="lazy" />` : '<span class="flex h-32 items-center justify-center rounded-lg bg-base-200 text-sm text-base-content/60">Фото пока нет</span>'}
                  <input class="file-input file-input-bordered file-input-sm w-full ${errors[`photo-${key}`] ? 'file-input-error' : ''}"
                    type="file" name="photo-${key}" accept="image/jpeg,image/png,image/webp" />
                  ${errors[`photo-${key}`] ? `<span class="text-error text-sm">${escapeHtml(errors[`photo-${key}`])}</span>` : ''}
                </label>
              `;
            }).join('')}
          </div>
        </fieldset>

        <label class="form-control w-full gap-1">
          <span class="label-text font-semibold">Видеообзоры (необязательно)</span>
          <textarea class="textarea textarea-bordered min-h-24 w-full ${errors.videoReviews ? 'textarea-error' : ''}"
            name="videoReviews" placeholder="Одна ссылка на строку: Instagram, YouTube или TikTok">${escapeHtml(videoReviewsText)}</textarea>
          <span class="label-text-alt text-base-content/60">Добавьте по одной ссылке на строку.</span>
          ${errors.videoReviews ? `<span class="text-error text-sm">${escapeHtml(errors.videoReviews)}</span>` : ''}
        </label>

        <div class="alert alert-error ${errors.form ? '' : 'hidden'}" role="alert" data-form-error>${escapeHtml(errors.form || '')}</div>
        <div class="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
          ${editing ? '<button class="btn btn-ghost" type="button" data-cancel-edit>Отмена</button>' : ''}
          <button class="btn btn-primary" type="submit" data-save-car>${editing ? 'Сохранить изменения' : 'Добавить в каталог'}</button>
        </div>
      </div>
    </form>
  `;
}
