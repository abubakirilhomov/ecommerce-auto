import { renderToContainer } from '../core/component.js';
import { loadInitialData, selectMarketStats, store, isFavorite } from '../core/store.js';
import { CarCard } from '../components/cars/CarCard.js';
import { escapeHtml } from '../utils/sanitize.js';
import { animateHomePage } from '../utils/animations.js';

export async function renderHomePage(outlet) {
  if (!outlet) return;
  await loadInitialData();
  const state = store.getState();
  const cars = [...(state.cars || [])].sort((a, b) => Number(b.views || 0) - Number(a.views || 0)).slice(0, 3);
  const stats = selectMarketStats(state);
  renderToContainer(outlet, `<main class="space-y-8" data-page="home">
    <section class="hero rounded-3xl bg-primary text-primary-content p-6 sm:p-10" data-home-animate>
      <div class="hero-content flex-col lg:flex-row-reverse gap-8 w-full justify-between">
        <img src="/images/hero-showcase.svg" alt="AutoUz avtomobillari" class="w-full max-w-lg rounded-2xl" />
        <div class="max-w-xl"><p class="badge badge-secondary mb-4">AutoUz marketplace</p><h1 class="text-3xl sm:text-5xl font-black">O‘zingizga mos avtomobilni toping</h1><p class="my-5 opacity-90">O‘zbekiston avtosalonlaridagi avtomobillarni ko‘ring va solishtiring.</p><a class="btn btn-secondary" href="#/catalog">Katalogni ko‘rish</a></div>
      </div>
    </section>
    <section class="grid grid-cols-1 sm:grid-cols-3 gap-3" data-home-animate>
      <div class="stat card bg-base-100 shadow"><div class="stat-title">Avtomobillar</div><div class="stat-value text-primary">${escapeHtml(stats.totalCars)}</div></div>
      <div class="stat card bg-base-100 shadow"><div class="stat-title">Avtosalonlar</div><div class="stat-value text-primary">${escapeHtml(stats.totalDealers)}</div></div>
      <div class="stat card bg-base-100 shadow"><div class="stat-title">Shaharlar</div><div class="stat-value text-primary">${escapeHtml(stats.totalCities)}</div></div>
    </section>
    <section data-home-animate><div class="flex justify-between items-center mb-4"><h2 class="text-2xl font-bold">Ommabop avtomobillar</h2><a href="#/catalog" class="link link-primary">Barchasi</a></div><div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">${cars.length ? cars.map((car) => CarCard(car, { isFavorite: isFavorite(car.id, state) })).join('') : '<p class="opacity-70">Hozircha avtomobillar yo‘q.</p>'}</div></section>
  </main>`);
  return animateHomePage(outlet);
}
