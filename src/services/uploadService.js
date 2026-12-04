import { sanitizeImageSrc } from '../utils/sanitize.js';

export const MAX_IMAGE_DIMENSION = 900;
export const DEFAULT_IMAGE_QUALITY = 0.82;
export const MAX_UPLOAD_FILE_BYTES = 10 * 1024 * 1024; // 10 МБ до сжатия

export const ALLOWED_IMAGE_MIME_TYPES = Object.freeze([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const DEFAULT_API_URL = import.meta.env?.VITE_API_URL || 'http://localhost:3001';
const TARGET_OUTPUT_MIME_TYPES = new Set(['image/jpeg', 'image/webp']);
const ALLOWED_IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const CAR_ANGLE_KEYS = ['front', 'right', 'back', 'left'];
const FALLBACK_HTTP_STATUSES = new Set([404, 405, 501]);

function getApiBaseUrl(apiUrl) {
  return String(apiUrl || DEFAULT_API_URL).trim().replace(/\/+$/, '');
}

function resolveUploadedImageUrl(rawUrl, apiBaseUrl) {
  const cleaned = String(rawUrl || '').trim();
  if (!cleaned) return '';

  const candidate =
    cleaned.startsWith('/') && !cleaned.startsWith('//') && apiBaseUrl
      ? `${apiBaseUrl}${cleaned}`
      : cleaned;

  return sanitizeImageSrc(candidate, '');
}

function getFileExtension(fileName) {
  const match = String(fileName || '').trim().toLowerCase().match(/(\.[a-z0-9]+)$/);
  return match ? match[1] : '';
}

/**
 * Проверяет выбранный файл изображения перед обработкой на клиенте.
 * Блокирует SVG, HTML, неподдерживаемые расширения и слишком большие файлы.
 * @param {*} file
 * @param {Object} [options]
 * @param {number} [options.maxBytes=MAX_UPLOAD_FILE_BYTES]
 * @returns {{ valid: boolean, error: string }}
 */
export function validateImageFile(file, { maxBytes = MAX_UPLOAD_FILE_BYTES } = {}) {
  if (!file || typeof file !== 'object' || typeof file.size !== 'number') {
    return { valid: false, error: 'Файл изображения не выбран' };
  }

  const mime = String(file.type || '').trim().toLowerCase();
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(mime)) {
    return {
      valid: false,
      error: 'Разрешены только растровые фото JPG, PNG или WebP',
    };
  }

  const extension = getFileExtension(file.name);
  if (extension && !ALLOWED_IMAGE_EXTENSIONS.has(extension)) {
    return {
      valid: false,
      error: 'Разрешены только файлы с расширением .jpg, .jpeg, .png или .webp',
    };
  }

  if (file.size <= 0) {
    return { valid: false, error: 'Выбранный файл пуст' };
  }

  if (file.size > maxBytes) {
    const maxMb = Math.round((maxBytes / (1024 * 1024)) * 10) / 10;
    return {
      valid: false,
      error: `Размер файла не должен превышать ${maxMb} МБ`,
    };
  }

  return { valid: true, error: '' };
}

/**
 * Вычисляет новые размеры изображения с сохранением пропорций (не больше maxDimension).
 * @param {number} width
 * @param {number} height
 * @param {number} [maxDimension=MAX_IMAGE_DIMENSION]
 * @returns {{ width: number, height: number }}
 */
export function calculateResizedDimensions(
  width,
  height,
  maxDimension = MAX_IMAGE_DIMENSION
) {
  const safeWidth = Number(width);
  const safeHeight = Number(height);
  const limit = Number(maxDimension) > 0 ? Number(maxDimension) : MAX_IMAGE_DIMENSION;

  if (!Number.isFinite(safeWidth) || !Number.isFinite(safeHeight) || safeWidth <= 0 || safeHeight <= 0) {
    return { width: limit, height: limit };
  }

  const maxSide = Math.max(safeWidth, safeHeight);
  if (maxSide <= limit) {
    return {
      width: Math.round(safeWidth),
      height: Math.round(safeHeight),
    };
  }

  const scale = limit / maxSide;
  return {
    width: Math.max(1, Math.round(safeWidth * scale)),
    height: Math.max(1, Math.round(safeHeight * scale)),
  };
}

function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    if (typeof Image === 'undefined') {
      reject(new Error('Загрузка изображений доступна только в браузере'));
      return;
    }

    const img = new Image();
    const canUseObjectUrl = typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function';

    if (canUseObjectUrl) {
      const objectUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('Не удалось прочитать выбранное изображение'));
      };
      img.src = objectUrl;
      return;
    }

    if (typeof FileReader !== 'undefined') {
      const reader = new FileReader();
      reader.onload = () => {
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('Не удалось прочитать выбранное изображение'));
        img.src = String(reader.result || '');
      };
      reader.onerror = () => reject(new Error('Ошибка чтения файла'));
      reader.readAsDataURL(file);
      return;
    }

    reject(new Error('Браузер не поддерживает чтение файлов'));
  });
}

/**
 * Сжимает выбранное изображение через `<canvas>` до `maxDimension` (по умолчанию 900px)
 * и возвращает безопасный JPEG/WebP Data URL.
 * @param {File|Blob} file
 * @param {Object} [options]
 * @param {number} [options.maxDimension=900]
 * @param {number} [options.quality=0.82]
 * @param {'image/jpeg'|'image/webp'} [options.mimeType='image/webp']
 * @returns {Promise<{ url: string, width: number, height: number, mimeType: string }>}
 */
export async function compressImageToDataUrl(
  file,
  {
    maxDimension = MAX_IMAGE_DIMENSION,
    quality = DEFAULT_IMAGE_QUALITY,
    mimeType = 'image/webp',
  } = {}
) {
  const check = validateImageFile(file);
  if (!check.valid) {
    throw new Error(check.error);
  }

  if (typeof document === 'undefined') {
    throw new Error('Сжатие через canvas доступно только в браузере');
  }

  const targetMime = TARGET_OUTPUT_MIME_TYPES.has(mimeType) ? mimeType : 'image/webp';
  const safeQuality = Number.isFinite(Number(quality))
    ? Math.min(1, Math.max(0.1, Number(quality)))
    : DEFAULT_IMAGE_QUALITY;

  const image = await loadImageElement(file);
  const { width, height } = calculateResizedDimensions(
    image.naturalWidth || image.width,
    image.naturalHeight || image.height,
    maxDimension
  );

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Не удалось создать 2D-контекст canvas');
  }

  if (targetMime === 'image/jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
  }

  ctx.drawImage(image, 0, 0, width, height);

  let dataUrl = canvas.toDataURL(targetMime, safeQuality);
  let actualMime = targetMime;

  // Если браузер не поддерживает кодирование в WebP, переходим на JPEG
  if (targetMime === 'image/webp' && !dataUrl.startsWith('data:image/webp')) {
    dataUrl = canvas.toDataURL('image/jpeg', safeQuality);
    actualMime = 'image/jpeg';
  }

  const safeUrl = sanitizeImageSrc(dataUrl, '');
  if (!safeUrl) {
    throw new Error('Сформированное изображение не прошло проверку безопасности');
  }

  return {
    url: safeUrl,
    width,
    height,
    mimeType: actualMime,
    source: 'canvas',
  };
}

async function uploadPhotoToExpress(file, options = {}) {
  if (options.useExpress === false || typeof fetch !== 'function' || typeof FormData === 'undefined') {
    return null;
  }

  const baseUrl = getApiBaseUrl(options.apiUrl);
  const formData = new FormData();
  formData.append('file', file);

  let response;
  try {
    response = await fetch(`${baseUrl}/api/upload`, {
      method: 'POST',
      body: formData,
    });
  } catch {
    // Сетевой сбой / Express не запущен — переключаемся на локальное сжатие через canvas
    return null;
  }

  if (FALLBACK_HTTP_STATUSES.has(response.status)) {
    // json-server отвечает 404/405/501 на /api/upload — используем локальный fallback
    return null;
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const serverMessage = payload?.error || payload?.message || `Ошибка загрузки фото (${response.status})`;
    throw new Error(serverMessage);
  }

  const serverMime = String(payload?.mimeType || '').trim().toLowerCase();
  if (serverMime && !ALLOWED_IMAGE_MIME_TYPES.includes(serverMime)) {
    throw new Error('Сервер вернул неподдерживаемый MIME-тип изображения');
  }

  const safeUrl = resolveUploadedImageUrl(payload?.url, baseUrl);
  if (!safeUrl) {
    throw new Error('Сервер вернул небезопасный адрес изображения');
  }

  return {
    url: safeUrl,
    width: Number(payload?.width) || 0,
    height: Number(payload?.height) || 0,
    mimeType: serverMime || String(file.type || '').trim().toLowerCase(),
    source: 'express',
  };
}

/**
 * Сервис безопасной загрузки фото автомобилей автосалонами.
 * В гибридном режиме отправляет фото на Express (`POST /api/upload` через `FormData`),
 * а если Express недоступен или запущен `json-server` — автоматически сжимает через `<canvas>`.
 */
export const uploadService = {
  /**
   * Подготавливает фото автомобиля к сохранению в каталоге.
   * @param {File|Blob} file
   * @param {Object} [options]
   * @returns {Promise<{ url: string, width: number, height: number, mimeType: string, source: 'express'|'canvas' }>}
   */
  async uploadCarPhoto(file, options = {}) {
    const check = validateImageFile(file, options);
    if (!check.valid) {
      throw new Error(check.error);
    }

    const expressResult = await uploadPhotoToExpress(file, options);
    if (expressResult) {
      return expressResult;
    }

    return compressImageToDataUrl(file, options);
  },

  /**
   * Обрабатывает 4 ракурса авто (`front`, `right`, `back`, `left`).
   * Файлы сжимаются через `uploadCarPhoto`, а строковые URL проверяются через `sanitizeImageSrc`.
   * @param {Partial<Record<'front'|'right'|'back'|'left', File|string|null>>} [filesByAngle]
   * @param {Object} [options]
   * @returns {Promise<Record<'front'|'right'|'back'|'left', string>>}
   */
  async uploadCarAngles(filesByAngle = {}, options = {}) {
    const result = {};

    for (const angle of CAR_ANGLE_KEYS) {
      const value = filesByAngle?.[angle];
      if (!value) {
        result[angle] = '';
        continue;
      }

      if (typeof value === 'string') {
        result[angle] = sanitizeImageSrc(value, '');
        continue;
      }

      const uploaded = await this.uploadCarPhoto(value, options);
      result[angle] = uploaded.url;
    }

    return result;
  },
};
