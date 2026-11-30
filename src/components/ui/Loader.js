/* src/components/ui/Loader.js */
/**
 * Loader – простой спиннер/скелетон загрузки.
 * Доступные размеры: 'sm' (w-5 h-5), 'md' (w-8 h-8), 'lg' (w-12 h-12).
 * Используется в любой части UI, где нужен индикационный индикатор загрузки.
 * Цвет берётся из текущей темы – `text-primary` (ob​sidian‑plate‑gold).
 */
export function Loader({ size = 'md', className = '' }) {
  const sizeCls = {
    sm: 'w-5 h-5',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  }[size] || 'w-8 h-8';
  return `
    <div class="flex items-center justify-center ${className}">
      <svg class="animate-spin text-primary ${sizeCls}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" opacity="0.2"/>
        <path d="M22 12a10 10 0 0 1-10 10" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
      </svg>
    </div>
  `;
}
