import { Loader } from '../components/ui/Loader.js';
import { renderToContainer } from '../core/component.js';

/**
 * Быстрая демонстрация Loader.
 * Добавьте в app.js: `mountLoaderDemo(document.getElementById('app'))`.
 */
export function mountLoaderDemo(container) {
  if (!container) return;
  renderToContainer(container, Loader({ size: 'lg' }));
}
