import { renderToContainer } from '../core/component.js';
import { loadInitialData, selectCompareCars, store, toggleCompare } from '../core/store.js';
import { CarCard } from '../components/cars/CarCard.js';
import { CarCompareModal } from '../components/cars/CarCompareModal.js';
import { openModal } from '../components/ui/Modal.js';
import { escapeHtml } from '../utils/sanitize.js';

export async function renderComparePage(outlet) {
  if (!outlet) return;
  await loadInitialData();
  const render = () => {
    const state = store.getState();
    const cars = selectCompareCars(state);
    renderToContainer(outlet, `<section class="space-y-5" data-page="compare"><header class="flex flex-wrap items-center justify-between gap-3"><div><h1 class="text-3xl font-bold">Avtomobillarni taqqoslash</h1><p class="opacity-70">Ko‘pi bilan 3 ta avtomobil.</p></div><button class="btn btn-primary" data-action="open-compare" ${cars.length < 2 ? 'disabled' : ''}>Jadvalda ko‘rish</button></header>${cars.length ? `<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">${cars.map((car) => `<div>${CarCard(car)}<button class="btn btn-ghost btn-sm mt-2" data-remove-id="${escapeHtml(car.id)}">Olib tashlash</button></div>`).join('')}</div>` : '<div class="alert">Ro‘yxat bo‘sh. Katalogdan avtomobil qo‘shing.</div><a class="btn btn-outline" href="#/catalog">Katalogga o‘tish</a>'}<div>${CarCompareModal(cars)}</div></section>`);
  };
  render();
  const click = (event) => { if (event.target.closest('[data-action="open-compare"]')) openModal('car-compare-modal'); const remove = event.target.closest('[data-remove-id]'); if (remove) toggleCompare(remove.dataset.removeId); };
  outlet.addEventListener('click', click);
  const unsubscribe = store.subscribe(render);
  return () => { outlet.removeEventListener('click', click); unsubscribe(); };
}
