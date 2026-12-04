import { selectFilterOptions } from '../../core/store.js';
import { escapeHtml } from '../../utils/sanitize.js';

export function CarFilters(state, filters = {}) {
  const options = selectFilterOptions(state);
  const select = (label, name, values) => `<label class="form-control w-full"><span class="label-text text-xs mb-1">${label}</span><select class="select select-bordered select-sm" data-car-filter="${name}"><option value="" ${!filters[name] || filters[name] === 'all' ? 'selected' : ''}>Barchasi</option>${values.map((value) => `<option value="${escapeHtml(value)}" ${filters[name] === value ? 'selected' : ''}>${escapeHtml(value)}</option>`).join('')}</select></label>`;
  return `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-xl bg-base-100 border border-base-300 p-3" aria-label="Avtomobil filtrlari">${select('Marka', 'brand', options.brands)}${select('Shahar', 'city', options.cities)}${select('Yoqilg‘i', 'fuelType', options.fuelTypes)}<label class="form-control w-full"><span class="label-text text-xs mb-1">Eng yuqori narx (UZS)</span><input class="input input-bordered input-sm" type="number" min="0" step="1000000" data-car-filter="maxPriceUZS" value="${escapeHtml(filters.maxPriceUZS ?? '')}" placeholder="Cheklov yo‘q" /></label><button type="button" class="btn btn-ghost btn-sm sm:col-span-2 lg:col-span-4 justify-self-start" data-action="reset-filters">Filtrlarni tozalash</button></div>`;
}
