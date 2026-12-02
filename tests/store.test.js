import { beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  DEFAULT_FILTERS,
  MAX_COMPARE_ITEMS,
  getCarWithDealer,
  isFavorite,
  isInCompare,
  resetFilters,
  selectCarsByDealer,
  selectCompareCars,
  selectDealerById,
  selectFavoriteCars,
  selectFilterOptions,
  selectFilteredCars,
  selectMarketStats,
  setFilters,
  setTheme,
  store,
  toggleCompare,
  toggleFavorite,
  toggleTheme,
} from '../src/core/store.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      map.set(key, String(value));
    },
    removeItem(key) {
      map.delete(key);
    },
    clear() {
      map.clear();
    },
  };
}

const SAMPLE_DEALERS = [
  { id: 'dealer-1', name: 'Tashkent Auto Plaza', city: 'Ташкент', rating: 4.9 },
  { id: 'dealer-2', name: 'BYD Sergeli Center', city: 'Ташкент', rating: 4.8 },
  { id: 'dealer-3', name: 'Samarkand Motors', city: 'Самарканд', rating: 4.7 },
];

const SAMPLE_CARS = [
  {
    id: 'car-1',
    dealerId: 'dealer-1',
    brand: 'Chevrolet',
    model: 'Malibu XL',
    bodyType: 'Седан',
    fuelType: 'Бензин',
    city: 'Ташкент',
    priceUZS: 419_000_000,
  },
  {
    id: 'car-2',
    dealerId: 'dealer-2',
    brand: 'BYD',
    model: 'Song Plus Champion',
    bodyType: 'Кроссовер',
    fuelType: 'Гибрид',
    city: 'Ташкент',
    priceUZS: 387_000_000,
  },
  {
    id: 'car-3',
    dealerId: 'dealer-1',
    brand: 'Kia',
    model: 'K5 GT Line',
    bodyType: 'Седан',
    fuelType: 'Бензин',
    city: 'Ташкент',
    priceUZS: 445_000_000,
  },
  {
    id: 'car-4',
    dealerId: 'dealer-3',
    brand: 'Chevrolet',
    model: 'Tracker Premier',
    bodyType: 'Кроссовер',
    fuelType: 'Бензин',
    city: 'Самарканд',
    priceUZS: 258_000_000,
  },
];

beforeEach(() => {
  globalThis.localStorage = createMemoryStorage();
  store.setState({
    cars: [...SAMPLE_CARS],
    dealers: [...SAMPLE_DEALERS],
    filters: { ...DEFAULT_FILTERS },
    favorites: [],
    compareList: [],
    currentUser: null,
    theme: 'light',
    loading: false,
    error: null,
    initialized: true,
  });
});

describe('store.js — фильтрация автомобилей (selectFilteredCars / setFilters)', () => {
  it('возвращает все авто при фильтрах по умолчанию', () => {
    const result = selectFilteredCars();
    assert.equal(result.length, 4);
  });

  it('фильтрует по поисковому запросу search (марка, модель, город, кузов)', () => {
    setFilters({ search: 'song' });
    assert.deepEqual(
      selectFilteredCars().map((c) => c.id),
      ['car-2']
    );

    setFilters({ search: 'самарканд' });
    assert.deepEqual(
      selectFilteredCars().map((c) => c.id),
      ['car-4']
    );
  });

  it('фильтрует по brand, city, fuelType и maxPriceUZS', () => {
    setFilters({ brand: 'chevrolet', city: 'Ташкент' });
    assert.deepEqual(
      selectFilteredCars().map((c) => c.id),
      ['car-1']
    );

    resetFilters();
    setFilters({ fuelType: 'Гибрид', maxPriceUZS: 400_000_000 });
    assert.deepEqual(
      selectFilteredCars().map((c) => c.id),
      ['car-2']
    );

    resetFilters();
    setFilters({ maxPriceUZS: 300_000_000 });
    assert.deepEqual(
      selectFilteredCars().map((c) => c.id),
      ['car-4']
    );
  });

  it('resetFilters сбрасывает фильтры к DEFAULT_FILTERS', () => {
    setFilters({ brand: 'Kia', city: 'Самарканд', maxPriceUZS: 100_000_000 });
    assert.equal(selectFilteredCars().length, 0);

    resetFilters();
    assert.deepEqual(store.getState().filters, DEFAULT_FILTERS);
    assert.equal(selectFilteredCars().length, 4);
  });

  it('selectFilterOptions возвращает уникальные отсортированные опции', () => {
    const options = selectFilterOptions();
    assert.deepEqual(options.brands, ['BYD', 'Chevrolet', 'Kia']);
    assert.deepEqual(options.cities, ['Самарканд', 'Ташкент']);
    assert.deepEqual(options.fuelTypes, ['Бензин', 'Гибрид']);
  });
});

describe('store.js — избранное (toggleFavorite / selectFavoriteCars)', () => {
  it('добавляет и удаляет авто из избранного и сохраняет в localStorage', () => {
    assert.equal(toggleFavorite('car-2'), true);
    assert.equal(isFavorite('car-2'), true);
    assert.deepEqual(
      selectFavoriteCars().map((c) => c.id),
      ['car-2']
    );
    assert.deepEqual(JSON.parse(globalThis.localStorage.getItem('autouz_favorites')), ['car-2']);

    assert.equal(toggleFavorite('car-2'), false);
    assert.equal(isFavorite('car-2'), false);
    assert.deepEqual(selectFavoriteCars(), []);
  });

  it('игнорирует пустой carId', () => {
    assert.equal(toggleFavorite(''), false);
    assert.equal(toggleFavorite(null), false);
    assert.deepEqual(store.getState().favorites, []);
  });
});

describe('store.js — сравнение авто (toggleCompare с лимитом 3)', () => {
  it('добавляет до MAX_COMPARE_ITEMS (3) авто и блокирует 4-е', () => {
    assert.equal(MAX_COMPARE_ITEMS, 3);

    assert.deepEqual(toggleCompare('car-1'), {
      added: true,
      limitReached: false,
      compareList: ['car-1'],
    });
    assert.deepEqual(toggleCompare('car-2'), {
      added: true,
      limitReached: false,
      compareList: ['car-1', 'car-2'],
    });
    assert.deepEqual(toggleCompare('car-3'), {
      added: true,
      limitReached: false,
      compareList: ['car-1', 'car-2', 'car-3'],
    });

    // Попытка добавить 4-е авто должна вернуть limitReached: true и не менять список
    const fourthAttempt = toggleCompare('car-4');
    assert.deepEqual(fourthAttempt, {
      added: false,
      limitReached: true,
      compareList: ['car-1', 'car-2', 'car-3'],
    });
    assert.equal(isInCompare('car-4'), false);
    assert.deepEqual(
      selectCompareCars().map((c) => c.id),
      ['car-1', 'car-2', 'car-3']
    );
  });

  it('позволяет удалить авто из сравнения и добавить другое вместо него', () => {
    toggleCompare('car-1');
    toggleCompare('car-2');
    toggleCompare('car-3');

    const removed = toggleCompare('car-2');
    assert.deepEqual(removed, {
      added: false,
      limitReached: false,
      compareList: ['car-1', 'car-3'],
    });

    const addedReplacement = toggleCompare('car-4');
    assert.deepEqual(addedReplacement, {
      added: true,
      limitReached: false,
      compareList: ['car-1', 'car-3', 'car-4'],
    });
  });
});

describe('store.js — статистика и селекторы дилеров', () => {
  it('selectMarketStats считает авто, дилеров, уникальные города и среднюю цену', () => {
    const stats = selectMarketStats();
    // (419000000 + 387000000 + 445000000 + 258000000) / 4 = 377250000
    assert.deepEqual(stats, {
      totalCars: 4,
      totalDealers: 3,
      totalCities: 2,
      averagePriceUZS: 377_250_000,
    });
  });

  it('selectMarketStats безопасно работает на пустом состоянии и битых ценах', () => {
    const emptyStats = selectMarketStats({ cars: [], dealers: [] });
    assert.deepEqual(emptyStats, {
      totalCars: 0,
      totalDealers: 0,
      totalCities: 0,
      averagePriceUZS: 0,
    });

    const invalidPriceStats = selectMarketStats({
      cars: [{ priceUZS: 0 }, { priceUZS: -100 }, { priceUZS: 'bad' }],
      dealers: [{ city: '  Ташкент ' }, { city: 'Ташкент' }, { city: '' }],
    });
    assert.deepEqual(invalidPriceStats, {
      totalCars: 3,
      totalDealers: 3,
      totalCities: 1,
      averagePriceUZS: 0,
    });
  });

  it('selectDealerById, selectCarsByDealer и getCarWithDealer возвращают корректные связи', () => {
    assert.equal(selectDealerById('dealer-1')?.name, 'Tashkent Auto Plaza');
    assert.equal(selectDealerById('unknown'), undefined);

    assert.deepEqual(
      selectCarsByDealer('dealer-1').map((c) => c.id),
      ['car-1', 'car-3']
    );

    const joined = getCarWithDealer('car-4');
    assert.equal(joined?.car.model, 'Tracker Premier');
    assert.equal(joined?.dealer?.name, 'Samarkand Motors');
    assert.equal(getCarWithDealer('missing'), null);
  });
});

describe('store.js — темы и подписки', () => {
  it('setTheme и toggleTheme переключают light/dark и игнорируют невалидные темы', () => {
    assert.equal(setTheme('dark'), 'dark');
    assert.equal(store.getState().theme, 'dark');
    assert.equal(setTheme('neon'), 'dark');
    assert.equal(toggleTheme(), 'light');
    assert.equal(store.getState().theme, 'light');
  });

  it('store.subscribe уведомляет подписчиков и корректно отписывает', () => {
    let calls = 0;
    const unsubscribe = store.subscribe(() => {
      calls += 1;
    });

    toggleFavorite('car-1');
    assert.equal(calls, 1);

    unsubscribe();
    toggleFavorite('car-2');
    assert.equal(calls, 1);
  });
});
