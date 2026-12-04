import { renderToContainer } from '../core/component.js';
import { loadInitialData, store } from '../core/store.js';
import { createOrder } from '../services/ordersService.js';
import { normalizeUzPhone, validateLength, validateUzPhone } from '../utils/validators.js';
import { escapeHtml } from '../utils/sanitize.js';
import { formatUzsPrice } from '../utils/formatters.js';
import { showToast } from '../components/ui/Toast.js';

const ORDER_TYPES = [
  { value: 'purchase', label: 'Покупка' },
  { value: 'reserve', label: 'Бронирование' },
  { value: 'test-drive', label: 'Тест-драйв' },
];

/** Страница оформления покупки, брони или тест-драйва автомобиля. */
export async function renderCheckoutPage(outlet, params = {}) {
  if (!outlet) return null;

  const carId = String(params.id ?? '');
  renderToContainer(outlet, '<div class="skeleton h-80 rounded-2xl" aria-label="Загрузка автомобиля"></div>');

  const result = await loadInitialData();
  const car = (store.getState().cars || []).find((item) => String(item.id) === carId);

  if (!result.ok || !car) {
    renderToContainer(outlet, `
      <section class="card bg-base-100 border border-base-300 shadow-sm p-6 sm:p-10 text-center max-w-xl mx-auto">
        <h1 class="text-2xl font-bold mb-2">${car ? 'Сервер недоступен' : 'Автомобиль не найден'}</h1>
        <p class="text-base-content/70 mb-5">${car ? 'Не удалось загрузить данные для оформления. Проверьте, запущен ли json-server.' : 'Это объявление отсутствует или было удалено.'}</p>
        <a class="btn btn-primary" href="#/catalog">Вернуться в каталог</a>
      </section>
    `);
    return null;
  }

  const dealer = (store.getState().dealers || []).find((item) => String(item.id) === String(car.dealerId));
  renderToContainer(outlet, `
    <section class="max-w-3xl mx-auto space-y-5" data-page="checkout">
      <div class="breadcrumbs text-sm"><ul><li><a href="#/">Главная</a></li><li><a href="#/cars/${escapeHtml(car.id)}">Автомобиль</a></li><li>Оформление заявки</li></ul></div>
      <header>
        <h1 class="text-2xl sm:text-3xl font-extrabold">Оформление заявки</h1>
        <p class="text-base-content/70 mt-1">Выберите услугу и оставьте контактный номер.</p>
      </header>
      <article class="card bg-base-100 border border-base-300 shadow-sm">
        <div class="card-body p-4 sm:p-5">
          <h2 class="card-title">${escapeHtml(`${car.brand || ''} ${car.model || ''}`.trim())}</h2>
          <p class="font-bold text-primary">${escapeHtml(formatUzsPrice(car.priceUZS))}</p>
          <p class="text-sm text-base-content/65">${escapeHtml(dealer?.name || 'Автосалон')}</p>
        </div>
      </article>
      <form class="card bg-base-100 border border-base-300 shadow-sm" data-checkout-form novalidate>
        <div class="card-body p-4 sm:p-6 space-y-4">
          <label class="form-control w-full gap-1">
            <span class="label-text font-semibold">Тип заявки</span>
            <select class="select select-bordered w-full" name="type" required>
              ${ORDER_TYPES.map(({ value, label }) => `<option value="${value}">${label}</option>`).join('')}
            </select>
          </label>
          <label class="form-control w-full gap-1">
            <span class="label-text font-semibold">Имя</span>
            <input class="input input-bordered w-full" name="customerName" autocomplete="name" maxlength="80" required placeholder="Имя и фамилия" />
            <span class="text-error text-sm" data-error="customerName" aria-live="polite"></span>
          </label>
          <label class="form-control w-full gap-1">
            <span class="label-text font-semibold">Телефон</span>
            <input class="input input-bordered w-full" name="customerPhone" type="tel" inputmode="tel" autocomplete="tel" maxlength="24" required placeholder="+998 90 123 45 67" />
            <span class="text-error text-sm" data-error="customerPhone" aria-live="polite"></span>
          </label>
          <p class="text-sm text-base-content/65">Автосалон свяжется с вами по этому номеру.</p>
          <div class="alert alert-error hidden" role="alert" data-submit-error></div>
          <button class="btn btn-primary w-full" type="submit" data-submit-button>Отправить заявку</button>
        </div>
      </form>
    </section>
  `);

  const form = outlet.querySelector('[data-checkout-form]');
  if (!form) return null;
  const submitButton = form.querySelector('[data-submit-button]');
  const submitError = form.querySelector('[data-submit-error]');

  const handleSubmit = async (event) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(form).entries());
    const nameResult = validateLength(values.customerName, { fieldName: 'Имя', min: 2, max: 80 });
    const phoneResult = validateUzPhone(values.customerPhone);
    form.querySelector('[data-error="customerName"]').textContent = nameResult.error;
    form.querySelector('[data-error="customerPhone"]').textContent = phoneResult.error;
    form.querySelector('[name="customerName"]').setAttribute('aria-invalid', String(!nameResult.valid));
    form.querySelector('[name="customerPhone"]').setAttribute('aria-invalid', String(!phoneResult.valid));

    if (!nameResult.valid || !phoneResult.valid) return;

    submitButton.disabled = true;
    submitButton.textContent = 'Отправка…';
    submitError.classList.add('hidden');
    try {
      const createdOrder = await createOrder({
        carId: String(car.id),
        dealerId: String(car.dealerId || ''),
        customerName: values.customerName.trim(),
        customerPhone: normalizeUzPhone(values.customerPhone),
        type: ORDER_TYPES.some(({ value }) => value === values.type) ? values.type : 'purchase',
      });
      try {
        const orderIds = JSON.parse(localStorage.getItem('autouz_my_orders') || '[]');
        const safeIds = Array.isArray(orderIds) ? orderIds.filter((id) => typeof id === 'string' || typeof id === 'number').map(String) : [];
        if (createdOrder?.id && !safeIds.includes(String(createdOrder.id))) {
          localStorage.setItem('autouz_my_orders', JSON.stringify([...safeIds, String(createdOrder.id)]));
        }
      } catch { /* storage may be disabled; order creation still succeeded */ }
      showToast({ message: 'Заявка отправлена. Автосалон свяжется с вами.', type: 'success' });
      renderToContainer(outlet, `
        <section class="card bg-base-100 border border-base-300 shadow-sm p-6 sm:p-10 text-center max-w-xl mx-auto">
          <div class="text-4xl mb-3" aria-hidden="true">✓</div>
          <h1 class="text-2xl font-bold mb-2">Заявка отправлена</h1>
          <p class="text-base-content/70 mb-5">${escapeHtml(`${car.brand || ''} ${car.model || ''}`.trim())}: автосалон скоро свяжется с вами.</p>
          <a class="btn btn-primary" href="#/cars/${escapeHtml(car.id)}">Вернуться к автомобилю</a>
        </section>
      `);
    } catch {
      submitError.textContent = 'Не удалось отправить заявку. Проверьте подключение к серверу и попробуйте ещё раз.';
      submitError.classList.remove('hidden');
      submitButton.disabled = false;
      submitButton.textContent = 'Отправить заявку';
    }
  };

  form.addEventListener('submit', handleSubmit);
  return () => form.removeEventListener('submit', handleSubmit);
}
