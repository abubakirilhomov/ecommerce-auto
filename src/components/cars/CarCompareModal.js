import { Modal } from '../ui/Modal.js';
import { escapeHtml } from '../../utils/sanitize.js';

export function CarCompareModal(cars = []) {
  const fields = [['Yili', 'year'], ['Narxi', 'priceUZS'], ['Yoqilg‘i', 'fuelType'], ['Shahar', 'city'], ['Kuzov', 'bodyType'], ['Uzatma', 'transmission'], ['Yurgani', 'mileage']];
  const body = cars.length ? `<div class="overflow-x-auto"><table class="table table-zebra"><thead><tr><th>Xususiyat</th>${cars.map((car) => `<th>${escapeHtml(`${car.brand || ''} ${car.model || ''}`)}</th>`).join('')}</tr></thead><tbody>${fields.map(([label, key]) => { const values = cars.map((car) => Number(car[key]) || car[key] || '—'); const nums = values.map(Number).filter(Number.isFinite); const best = nums.length ? (key === 'priceUZS' || key === 'mileage' ? Math.min(...nums) : Math.max(...nums)) : null; return `<tr><th>${label}</th>${values.map((value) => `<td class="${best !== null && Number(value) === best ? 'text-success font-bold' : ''}">${escapeHtml(value)}</td>`).join('')}</tr>`; }).join('')}</tbody></table></div>` : '<p>Taqqoslash uchun katalogdan avtomobil tanlang.</p>';
  return Modal({ id: 'car-compare-modal', title: 'Avtomobillarni taqqoslash', contentHtml: body, size: 'xl' });
}
