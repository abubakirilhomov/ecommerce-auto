import { formatUsdPrice, formatUzsPrice } from '../../utils/formatters.js';
import { escapeHtml } from '../../utils/sanitize.js';

const DEFAULT_DOWN_PERCENT = 30;
const DEFAULT_MONTHS = 36;
const DEFAULT_ANNUAL_RATE = 18;

/**
 * Вычисляет параметры автокредита / рассрочки по аннуитетной схеме.
 * @param {Object} params
 * @param {number} params.price
 * @param {number} params.downPaymentPercent
 * @param {number} params.months
 * @param {number} params.annualRate
 * @returns {{ downPayment: number, loanAmount: number, monthlyPayment: number }}
 */
export function calculateLoan({ price, downPaymentPercent, months, annualRate }) {
  const safePrice = Math.max(0, Number(price) || 0);
  const safePercent = Math.min(70, Math.max(10, Number(downPaymentPercent) || DEFAULT_DOWN_PERCENT));
  const safeMonths = Math.min(60, Math.max(12, Number(months) || DEFAULT_MONTHS));
  const safeRate = Math.max(0, Number(annualRate) || 0);

  const downPayment = safePrice * (safePercent / 100);
  const loanAmount = Math.max(0, safePrice - downPayment);

  if (loanAmount === 0) {
    return { downPayment, loanAmount: 0, monthlyPayment: 0 };
  }

  if (safeRate === 0) {
    return {
      downPayment,
      loanAmount,
      monthlyPayment: loanAmount / safeMonths,
    };
  }

  const monthlyRate = safeRate / 100 / 12;
  const factor = Math.pow(1 + monthlyRate, safeMonths);
  const monthlyPayment = (loanAmount * (monthlyRate * factor)) / (factor - 1);

  return { downPayment, loanAmount, monthlyPayment };
}

/**
 * Рендерит калькулятор автокредита / рассрочки для автомобиля.
 * @param {Object} car
 * @returns {string}
 */
export function LoanCalculator(car) {
  const priceUzs = Number(car?.priceUZS ?? 0);
  const priceUsd = Number(car?.priceUSD ?? 0);

  if (!priceUzs && !priceUsd) return '';

  const initialUzs = calculateLoan({
    price: priceUzs,
    downPaymentPercent: DEFAULT_DOWN_PERCENT,
    months: DEFAULT_MONTHS,
    annualRate: DEFAULT_ANNUAL_RATE,
  });
  const initialUsd = calculateLoan({
    price: priceUsd,
    downPaymentPercent: DEFAULT_DOWN_PERCENT,
    months: DEFAULT_MONTHS,
    annualRate: DEFAULT_ANNUAL_RATE,
  });

  return `
    <section
      id="loan-calculator"
      class="card bg-base-100 border border-base-300 shadow-sm"
      data-price-uzs="${escapeHtml(priceUzs)}"
      data-price-usd="${escapeHtml(priceUsd)}"
    >
      <div class="card-body p-4 sm:p-6 space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="card-title text-lg sm:text-xl font-bold">Калькулятор автокредита и рассрочки</h2>
            <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
              Предварительный расчёт ежемесячного платежа в UZS и USD
            </p>
          </div>
          <span class="badge badge-primary badge-outline font-semibold">Онлайн-расчёт</span>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div class="lg:col-span-7 space-y-4">
            <div class="space-y-1.5">
              <div class="flex items-center justify-between text-sm">
                <label for="loan-down-range" class="font-medium">Первоначальный взнос</label>
                <span class="font-bold text-primary tabular-nums" data-loan-down-label>${DEFAULT_DOWN_PERCENT}%</span>
              </div>
              <input
                id="loan-down-range"
                type="range"
                min="10"
                max="70"
                step="5"
                value="${DEFAULT_DOWN_PERCENT}"
                class="range range-primary range-sm"
                data-loan-input="down"
              />
              <div class="flex justify-between text-[11px] text-base-content/50 px-0.5">
                <span>10%</span>
                <span>30%</span>
                <span>50%</span>
                <span>70%</span>
              </div>
            </div>

            <div class="space-y-1.5">
              <div class="flex items-center justify-between text-sm">
                <label for="loan-months-range" class="font-medium">Срок кредита</label>
                <span class="font-bold text-primary tabular-nums" data-loan-months-label>${DEFAULT_MONTHS} мес.</span>
              </div>
              <input
                id="loan-months-range"
                type="range"
                min="12"
                max="60"
                step="6"
                value="${DEFAULT_MONTHS}"
                class="range range-primary range-sm"
                data-loan-input="months"
              />
              <div class="flex justify-between text-[11px] text-base-content/50 px-0.5">
                <span>12 мес.</span>
                <span>24 мес.</span>
                <span>48 мес.</span>
                <span>60 мес.</span>
              </div>
            </div>

            <div class="space-y-1.5">
              <div class="flex items-center justify-between text-sm">
                <label for="loan-rate-range" class="font-medium">Годовая ставка (0% = рассрочка)</label>
                <span class="font-bold text-primary tabular-nums" data-loan-rate-label>${DEFAULT_ANNUAL_RATE}%</span>
              </div>
              <input
                id="loan-rate-range"
                type="range"
                min="0"
                max="28"
                step="2"
                value="${DEFAULT_ANNUAL_RATE}"
                class="range range-secondary range-sm"
                data-loan-input="rate"
              />
              <div class="flex justify-between text-[11px] text-base-content/50 px-0.5">
                <span>0%</span>
                <span>10%</span>
                <span>20%</span>
                <span>28%</span>
              </div>
            </div>
          </div>

          <div class="lg:col-span-5 bg-base-200/70 border border-base-300 rounded-2xl p-4 sm:p-5 space-y-3">
            <div>
              <div class="text-xs text-base-content/65 uppercase tracking-wide font-semibold">
                Ежемесячный платёж
              </div>
              <div class="text-2xl sm:text-3xl font-extrabold text-primary tabular-nums mt-1" data-loan-monthly-uzs>
                ${escapeHtml(formatUzsPrice(Math.round(initialUzs.monthlyPayment)))}
              </div>
              <div class="text-sm font-semibold text-base-content/70 tabular-nums" data-loan-monthly-usd>
                ${escapeHtml(formatUsdPrice(Math.round(initialUsd.monthlyPayment)))} / мес.
              </div>
            </div>

            <div class="divider my-1"></div>

            <div class="grid grid-cols-2 gap-3 text-xs sm:text-sm">
              <div>
                <div class="text-base-content/60">Первый взнос</div>
                <div class="font-bold tabular-nums mt-0.5" data-loan-down-uzs>
                  ${escapeHtml(formatUzsPrice(Math.round(initialUzs.downPayment)))}
                </div>
                <div class="text-xs text-base-content/60 tabular-nums" data-loan-down-usd>
                  ${escapeHtml(formatUsdPrice(Math.round(initialUsd.downPayment)))}
                </div>
              </div>
              <div>
                <div class="text-base-content/60">Сумма кредита</div>
                <div class="font-bold tabular-nums mt-0.5" data-loan-amount-uzs>
                  ${escapeHtml(formatUzsPrice(Math.round(initialUzs.loanAmount)))}
                </div>
                <div class="text-xs text-base-content/60 tabular-nums" data-loan-amount-usd>
                  ${escapeHtml(formatUsdPrice(Math.round(initialUsd.loanAmount)))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

/**
 * Подключает интерактивный пересчёт калькулятора в контейнере.
 * @param {HTMLElement} container
 * @returns {() => void} cleanup
 */
export function initLoanCalculator(container) {
  if (!container) return () => {};
  const root = container.querySelector('#loan-calculator');
  if (!root) return () => {};

  const priceUzs = Number(root.dataset.priceUzs ?? 0);
  const priceUsd = Number(root.dataset.priceUsd ?? 0);

  const downInput = root.querySelector('[data-loan-input="down"]');
  const monthsInput = root.querySelector('[data-loan-input="months"]');
  const rateInput = root.querySelector('[data-loan-input="rate"]');

  const downLabel = root.querySelector('[data-loan-down-label]');
  const monthsLabel = root.querySelector('[data-loan-months-label]');
  const rateLabel = root.querySelector('[data-loan-rate-label]');

  const monthlyUzsEl = root.querySelector('[data-loan-monthly-uzs]');
  const monthlyUsdEl = root.querySelector('[data-loan-monthly-usd]');
  const downUzsEl = root.querySelector('[data-loan-down-uzs]');
  const downUsdEl = root.querySelector('[data-loan-down-usd]');
  const amountUzsEl = root.querySelector('[data-loan-amount-uzs]');
  const amountUsdEl = root.querySelector('[data-loan-amount-usd]');

  function update() {
    const downPaymentPercent = Number(downInput?.value ?? DEFAULT_DOWN_PERCENT);
    const months = Number(monthsInput?.value ?? DEFAULT_MONTHS);
    const annualRate = Number(rateInput?.value ?? DEFAULT_ANNUAL_RATE);

    if (downLabel) downLabel.textContent = `${downPaymentPercent}%`;
    if (monthsLabel) monthsLabel.textContent = `${months} мес.`;
    if (rateLabel) rateLabel.textContent = `${annualRate}%`;

    const uzs = calculateLoan({ price: priceUzs, downPaymentPercent, months, annualRate });
    const usd = calculateLoan({ price: priceUsd, downPaymentPercent, months, annualRate });

    if (monthlyUzsEl) monthlyUzsEl.textContent = formatUzsPrice(Math.round(uzs.monthlyPayment));
    if (monthlyUsdEl) monthlyUsdEl.textContent = `${formatUsdPrice(Math.round(usd.monthlyPayment))} / мес.`;
    if (downUzsEl) downUzsEl.textContent = formatUzsPrice(Math.round(uzs.downPayment));
    if (downUsdEl) downUsdEl.textContent = formatUsdPrice(Math.round(usd.downPayment));
    if (amountUzsEl) amountUzsEl.textContent = formatUzsPrice(Math.round(uzs.loanAmount));
    if (amountUsdEl) amountUsdEl.textContent = formatUsdPrice(Math.round(usd.loanAmount));
  }

  root.addEventListener('input', update);

  return () => {
    root.removeEventListener('input', update);
  };
}

export default LoanCalculator;
