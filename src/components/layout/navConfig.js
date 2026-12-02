import { store } from '../../core/store.js';
import { CarIcon, CompareIcon, HeartIcon } from '../ui/icons.js';

export const NAV_ITEMS = [
  { path: '/', label: 'Главная', icon: null, countKey: null },
  { path: '/catalog', label: 'Каталог', icon: CarIcon, countKey: null },
  { path: '/compare', label: 'Сравнение', icon: CompareIcon, countKey: 'compareCount' },
  { path: '/favorites', label: 'Избранное', icon: HeartIcon, countKey: 'favoritesCount' },
];

export function getActivePath() {
  const rawHash = window.location.hash.replace(/^#/, '') || '/';
  const [path] = rawHash.split('?');
  return path || '/';
}

export function isLinkActive(itemPath, activePath) {
  if (itemPath === '/') return activePath === '/';
  if (itemPath === '/catalog' && activePath.startsWith('/cars/')) return true;
  return activePath === itemPath || activePath.startsWith(`${itemPath}/`);
}

export function toggleThemeInStore() {
  const currentTheme = store.getState().theme === 'dark' ? 'dark' : 'light';
  const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
  if (typeof store.setTheme === 'function') {
    store.setTheme(nextTheme);
  } else {
    store.setState({ theme: nextTheme });
  }
}
