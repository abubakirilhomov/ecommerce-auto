import { renderToContainer } from '../core/component.js';
import { loadInitialData, store } from '../core/store.js';
import { createOrder } from '../services/ordersService.js';
import { validateLength, validateUzPhone, normalizeUzPhone } from '../utils/validators.js';
import { escapeHtml } from '../utils/sanitize.js';
import { formatUzsPrice } from '../utils/formatters.js';
import { showToast } from '../components/ui/Toast.js';

const ORDER_TYPES = [
  { value: 'purchase', label: 'Xarid qilish' },
  { value: 'reserve', label: 'Bron qilish' },
  { value: 'test-drive', label: 'Test-drayv' },
];

/** Buyurtma / bron / test-drayv so‘rovini rasmiylashtirish sahifasi. */
export async function renderCheckoutPage(outlet, params = {}) {
  if (!outlet) return null;

  const carId = String(params?.id ?? '');
  renderToContainer(outlet, '<div class="skeleton h-80 rounded-2xl" aria-label="Yuklanmoqda"></div>');

  const result = await loadInitialData();
  const car = (store.getState().cars || []).find((item) => String(item.id) === carId);

  if (!result?.ok || !car) {
    renderToContainer(outlet, `
      <section class="card bg-base-100 border border-base-300 shadow-sm p-6 sm:p-10 text-center max-w-xl mx-auto">
        <h1 class="text-2xl font-bold mb-2">${car ? 'Serverga ulanish imkoni bo‘lmadi' : 'Avtomobil topilmadi'}</h1>
        <p class="text-base-content/70 mb-5">${car ? 'Buyurtma yuborish uchun json-server ishga tushganini tekshiring.' : 'Bu e’lon mavjud emas yoki o‘chirilgan.'}</p>
        <a class="btn btn-primary" href="#/catalog">Katalogga qaytish</a>
      </section>
    `);
    return null;
  }

  const dealer = (store.getState().dealers || []).find((item) => String(item.id) === String(car.dealerId));
  renderToContainer(outlet, `
    <section class="max-w-3xl mx-auto space-y-5" data-page="checkout">
      <div class="breadcrumbs text-sm"><ul><li><a href="#/">Bosh sahifa</a></li><li><a href="#/cars/${escapeHtml(car.id)}">Avtomobil</a></li><li>Buyurtma</li></ul></div>
      <div>
        <h1 class="text-2xl sm:text-3xl font-extrabold">Buyurtmani rasmiylashtirish</h1>
        <p class="text-base-content/70 mt-1">Xarid, bron yoki test-drayv uchun so‘rov yuboring.</p>
      </div>

      <article class="card card-side bg-base-100 border border-base-300 shadow-sm">
        <div class="card-body p-4 sm:p-5">
          <h2 class="card-title">${escapeHtml(`${car.brand || ''} ${car.model || ''}`.trim())}</h2>
          <p>${escapeHtml(formatUzsPrice(car.priceUZS))}</p>
          <p class="text-sm text-base-content/65">${escapeHtml(dealer?.name || 'Avtosalon')}</p>
        </div>
      </article>

      <form class="card bg-base-100 border border-base-300 shadow-sm" data-checkout-form novalidate>
        <div class="card-body p-4 sm:p-6 space-y-4">
          <label class="form-control w-full gap-1">
            <span class="label-text font-semibold">So‘rov turi</span>
            <select class="select select-bordered w-full" name="type" required>
              ${ORDER_TYPES.map(({ value, label }) => `<option value="${value}">${label}</option>`).join('')}
            </select>
          </label>
          <label class="form-control w-full gap-1">
            <span class="label-text font-semibold">Ismingiz</span>
            <input class="input input-bordered w-full" name="customerName" autocomplete="name" maxlength="80" required placeholder="Ism Familiya" />
            <span class="text-error text-sm" data-error="customerName" aria-live="polite"></span>
          </label>
          <label class="form-control w-full gap-1">
            <span class="label-text font-semibold">Telefon raqamingiz</span>
            <input class="input input-bordered w-full" name="customerPhone" type="tel" inputmode="tel" autocomplete="tel" maxlength="24" required placeholder="+998 90 123 45 67" />
            <span class="text-error text-sm" data-error="customerPhone" aria-live="polite"></span>
          </label>
          <p class="text-sm text-base-content/65">Avtosalon siz bilan shu raqam orqali bog‘lanadi.</p>
          <div class="alert alert-error hidden" role="alert" data-submit-error></div>
          <button class="btn btn-primary w-full" type="submit" data-submit-button>So‘rovni yuborish</button>
          <a class="btn btn-ghost w-full" href="#/cars/${escapeHtml(car.id)}">Avtomobilga qaytish</a>
        </div>
      </form>
    </section>
  `);

  const form = outlet.querySelector('[data-checkout-form]');
  const submitButton = form?.querySelector('[data-submit-button]');
  const submitError = form?.querySelector('[data-submit-error]');
  if (!form) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(form).entries());
    const nameResult = validateLength(values.customerName, { fieldName: 'Ism', min: 2, max: 80 });
    const phoneResult = validateUzPhone(values.customerPhone);
    form.querySelector('[data-error="customerName"]').textContent = nameResult.error;
    form.querySelector('[data-error="customerPhone"]').textContent = phoneResult.error;
    form.querySelector('[name="customerName"]').setAttribute('aria-invalid', String(!nameResult.valid));
    form.querySelector('[name="customerPhone"]').setAttribute('aria-invalid', String(!phoneResult.valid));
    if (!nameResult.valid || !phoneResult.valid) return;

    submitButton.disabled = true;
    submitButton.textContent = 'Yuborilmoqda…';
    submitError.classList.add('hidden');
    try {
      await createOrder({
        carId: String(car.id),
        dealerId: String(car.dealerId),
        customerName: values.customerName.trim(),
        customerPhone: normalizeUzPhone(values.customerPhone),
        type: ORDER_TYPES.some(({ value }) => value === values.type) ? values.type : 'purchase',
      });
      showToast({ message: 'So‘rovingiz yuborildi. Avtosalon siz bilan bog‘lanadi.', type: 'success' });
      form.reset();
      window.location.hash = `#/cars/${encodeURIComponent(car.id)}`;
    } catch {
      submitError.textContent = 'So‘rov yuborilmadi. Serverni tekshirib, qayta urinib ko‘ring.';
      submitError.classList.remove('hidden');
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = 'So‘rovni yuborish';
    }
  };

  form.addEventListener('submit', handleSubmit);
  return () => form.removeEventListener('submit', handleSubmit);
}
