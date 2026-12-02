import { apiRequest, buildQueryString } from './apiClient.js';

/**
 * Сервис заявок — CRUD для /orders.
 * Поддерживает: бронь (reserve), тест-драйв (test-drive) и покупку (purchase).
 *
 * Контракт данных заявки:
 * {
 *   id:             string   — авто-генерируется json-server
 *   carId:          string   — id автомобиля
 *   dealerId:       string   — id автосалона
 *   customerName:   string   — имя клиента
 *   customerPhone:  string   — телефон клиента (+998...)
 *   type:           'purchase' | 'reserve' | 'test-drive'
 *   status:         'pending' | 'confirmed' | 'cancelled'
 *   createdAt:      string   — ISO 8601
 * }
 */

/**
 * Получить все заявки (можно фильтровать по dealerId, status и т.д.)
 * @param {Object} [filters] — { dealerId?, status?, type?, carId? }
 * @returns {Promise<Array>}
 */
export async function getAllOrders(filters = {}) {
  const query = buildQueryString(filters);
  return apiRequest(`/orders${query}`);
}

/**
 * Получить все заявки конкретного автосалона.
 * @param {string} dealerId
 * @returns {Promise<Array>}
 */
export async function getOrdersByDealer(dealerId) {
  return getAllOrders({ dealerId });
}

/**
 * Получить одну заявку по её id.
 * @param {string} id
 * @returns {Promise<Object>}
 */
export async function getOrderById(id) {
  return apiRequest(`/orders/${id}`);
}

/**
 * Создать новую заявку (бронь / тест-драйв / покупка).
 * @param {Object} orderData
 * @param {string} orderData.carId
 * @param {string} orderData.dealerId
 * @param {string} orderData.customerName
 * @param {string} orderData.customerPhone
 * @param {'purchase'|'reserve'|'test-drive'} orderData.type
 * @returns {Promise<Object>} созданная заявка с id
 */
export async function createOrder(orderData) {
  const payload = {
    ...orderData,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  return apiRequest('/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/**
 * Обновить статус (или другие поля) существующей заявки.
 * @param {string} id
 * @param {Object} patch — частичное обновление, например { status: 'confirmed' }
 * @returns {Promise<Object>} обновлённая заявка
 */
export async function updateOrder(id, patch) {
  return apiRequest(`/orders/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
}

/**
 * Удалить заявку по id.
 * @param {string} id
 * @returns {Promise<null>}
 */
export async function deleteOrder(id) {
  return apiRequest(`/orders/${id}`, { method: 'DELETE' });
}
