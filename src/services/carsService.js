import { apiRequest, buildQueryString } from './apiClient.js';

/**
 * Сервис для работы с каталогом автомобилей.
 */
export const carsService = {
  async getAll(params = {}) {
    const data = await apiRequest(`/cars${buildQueryString(params)}`);
    return Array.isArray(data) ? data : [];
  },

  /**
   * Загружает автомобили с фильтрацией на стороне json-server.
   * @param {Object} [filters]
   */
  getFiltered(filters = {}) {
    const query = {};

    if (filters.search && String(filters.search).trim()) {
      query.q = String(filters.search).trim();
    }
    if (filters.brand && filters.brand !== 'all') {
      query.brand = filters.brand;
    }
    if (filters.city && filters.city !== 'all') {
      query.city = filters.city;
    }
    if (filters.fuelType && filters.fuelType !== 'all') {
      query.fuelType = filters.fuelType;
    }
    if (
      filters.maxPriceUZS !== null &&
      filters.maxPriceUZS !== undefined &&
      filters.maxPriceUZS !== '' &&
      Number.isFinite(Number(filters.maxPriceUZS)) &&
      Number(filters.maxPriceUZS) > 0
    ) {
      query.priceUZS_lte = Number(filters.maxPriceUZS);
    }
    if (filters.dealerId) {
      query.dealerId = filters.dealerId;
    }
    if (typeof filters.featured === 'boolean') {
      query.featured = filters.featured;
    }
    if (filters.sortBy) {
      query._sort = filters.sortBy;
      query._order = filters.order === 'desc' ? 'desc' : 'asc';
    }

    return this.getAll(query);
  },

  getByDealer(dealerId) {
    return this.getAll({ dealerId });
  },

  getFeatured() {
    return this.getAll({ featured: true });
  },

  getById(id) {
    return apiRequest(`/cars/${encodeURIComponent(id)}`);
  },

  create(carData) {
    return apiRequest('/cars', {
      method: 'POST',
      body: JSON.stringify(carData),
    });
  },

  update(id, patch) {
    return apiRequest(`/cars/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  },

  remove(id) {
    return apiRequest(`/cars/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  generate3D({ carId, photos } = {}) {
    return apiRequest('/api/3d/generate', {
      method: 'POST',
      body: JSON.stringify({ ...(carId ? { carId } : {}), ...(photos ? { photos } : {}) }),
    });
  },

  get3DGenerationStatus(taskId) {
    return apiRequest(`/api/3d/tasks/${encodeURIComponent(taskId)}`);
  },
};
const API_URL = import.meta.env?.VITE_API_URL || 'http://localhost:3001';

export async function generateCarModel(carId, imageUrls) {
  const response = await fetch(`${API_URL}/api/3d/generate`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ carId, imageUrls }) });
  if (!response.ok) throw new Error(`3D model generation failed (${response.status})`);
  return response.json();
}

export async function getCarModelTask(taskId) {
  const response = await fetch(`${API_URL}/api/3d/tasks/${encodeURIComponent(taskId)}`);
  if (!response.ok) throw new Error(`3D model status failed (${response.status})`);
  return response.json();
}
