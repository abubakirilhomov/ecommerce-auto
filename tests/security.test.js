import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { escapeHtml, sanitizeImageSrc, sanitizeText, sanitizeUrl } from '../src/utils/sanitize.js';
import {
  calculateResizedDimensions,
  validateImageFile,
} from '../src/services/uploadService.js';
import { uploadService } from '../src/services/uploadService.js';
import {
  isNonEmpty,
  isValidEmail,
  isValidPrice,
  isValidUzPhone,
  isValidYear,
  normalizeUzPhone,
  validateEmail,
  validateForm,
  validateLength,
  validateMileage,
  validatePrice,
  validateRequired,
  validateSafeUrl,
  validateUzPhone,
  validateYear,
} from '../src/utils/validators.js';
import { CarCard, CAR_PLACEHOLDER } from '../src/components/cars/CarCard.js';
import { CarCompareModal } from '../src/components/cars/CarCompareModal.js';
import { CarFilters } from '../src/components/cars/CarFilters.js';
import { CarVideoSection } from '../src/components/cars/CarVideoSection.js';
import { LoanCalculator } from '../src/components/cars/LoanCalculator.js';
import { DealerCarForm } from '../src/components/dealer/DealerCarForm.js';
import { Modal } from '../src/components/ui/Modal.js';
import { InstallPrompt } from '../src/components/ui/InstallPrompt.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SRC_DIR = path.resolve(__dirname, '../src');

function collectJsFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectJsFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith('.js')) {
      files.push(fullPath);
    }
  }
  return files;
}

describe('sanitize.js — защита от XSS', () => {
  it('escapeHtml экранирует спецсимволы HTML и вектор <script>', () => {
    assert.equal(
      escapeHtml('<script>alert("xss")</script>'),
      '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;'
    );
    assert.equal(
      escapeHtml(`<img src=x onerror='alert(1)'> & "test"`),
      '&lt;img src=x onerror=&#39;alert(1)&#39;&gt; &amp; &quot;test&quot;'
    );
  });

  it('escapeHtml безопасно обрабатывает null, undefined и числа', () => {
    assert.equal(escapeHtml(null), '');
    assert.equal(escapeHtml(undefined), '');
    assert.equal(escapeHtml(0), '0');
    assert.equal(escapeHtml(2025), '2025');
  });

  it('sanitizeUrl разрешает безопасные http/https/tel/mailto и относительные пути', () => {
    assert.equal(
      sanitizeUrl('https://images.unsplash.com/photo-1?auto=format&fit=crop'),
      'https://images.unsplash.com/photo-1?auto=format&fit=crop'
    );
    assert.equal(sanitizeUrl('http://localhost:3001/cars'), 'http://localhost:3001/cars');
    assert.equal(sanitizeUrl('tel:+998901234567'), 'tel:+998901234567');
    assert.equal(sanitizeUrl('mailto:info@autouz.uz'), 'mailto:info@autouz.uz');
    assert.equal(sanitizeUrl('/images/malibu-1.jpg'), '/images/malibu-1.jpg');
    assert.equal(sanitizeUrl('./icons/icon.svg'), './icons/icon.svg');
    assert.equal(sanitizeUrl('#/cars/car-1'), '#/cars/car-1');
  });

  it('sanitizeUrl блокирует javascript:, data:, vbscript:, управляющие символы и //evil.com', () => {
    assert.equal(sanitizeUrl('javascript:alert(1)'), '');
    assert.equal(sanitizeUrl('JAVASCRIPT:alert(1)'), '');
    assert.equal(sanitizeUrl('  java\nscript:alert(1)'), '');
    assert.equal(sanitizeUrl('java\tscript:alert(1)'), '');
    assert.equal(sanitizeUrl('data:text/html,<script>alert(1)</script>', '/fallback.svg'), '/fallback.svg');
    assert.equal(sanitizeUrl('vbscript:msgbox(1)'), '');
    assert.equal(sanitizeUrl('//evil.com/payload.js'), '');
    assert.equal(sanitizeUrl(null, '/fallback.svg'), '/fallback.svg');
  });

  it('sanitizeUrl кодирует кавычки и угловые скобки внутри разрешённого URL', () => {
    const cleaned = sanitizeUrl('https://autouz.uz/?q="><script>');
    assert.ok(!cleaned.includes('"'));
    assert.ok(!cleaned.includes('<'));
    assert.ok(!cleaned.includes('>'));
    assert.ok(cleaned.includes('%22%3E%3Cscript%3E'));
  });

  it('sanitizeUrl учитывает опции allowRelative и allowedProtocols', () => {
    assert.equal(sanitizeUrl('/images/car.jpg', '', { allowRelative: false }), '');
    assert.equal(
      sanitizeUrl('tel:+998901234567', '', { allowedProtocols: ['http:', 'https:'] }),
      ''
    );
  });

  it('sanitizeText очищает управляющие символы и пробелы по краям', () => {
    assert.equal(sanitizeText('  Chevrolet\u0000 Malibu \u001F '), 'Chevrolet Malibu');
    assert.equal(sanitizeText(null), '');
  });

  it('sanitizeImageSrc разрешает только http/https, /... и растровые data:image base64', () => {
    assert.equal(
      sanitizeImageSrc('https://images.unsplash.com/car.jpg'),
      'https://images.unsplash.com/car.jpg'
    );
    assert.equal(sanitizeImageSrc('/images/malibu-1.jpg'), '/images/malibu-1.jpg');
    assert.equal(
      sanitizeImageSrc('data:image/jpeg;base64,/9j/4AAQSkZJRg=='),
      'data:image/jpeg;base64,/9j/4AAQSkZJRg=='
    );
    assert.equal(
      sanitizeImageSrc('data:image/png;base64,iVBORw0KGgo='),
      'data:image/png;base64,iVBORw0KGgo='
    );
    assert.equal(
      sanitizeImageSrc('data:image/webp;base64,UklGRh4AAABXRUJQ'),
      'data:image/webp;base64,UklGRh4AAABXRUJQ'
    );

    // Блокируем svg+xml, html, javascript:, tel:, //evil.com
    assert.equal(sanitizeImageSrc('data:image/svg+xml;base64,PHN2Zz4='), '');
    assert.equal(sanitizeImageSrc('data:image/svg+xml,<svg onload=alert(1)>', '/fallback.svg'), '/fallback.svg');
    assert.equal(sanitizeImageSrc('data:text/html,<script>alert(1)</script>'), '');
    assert.equal(sanitizeImageSrc('javascript:alert(1)'), '');
    assert.equal(sanitizeImageSrc('tel:+998901234567'), '');
    assert.equal(sanitizeImageSrc('//evil.com/car.png'), '');
    assert.equal(sanitizeImageSrc('#anchor'), '');
  });
});

describe('uploadService.js — проверка фото и расчёт размеров', () => {
  it('validateImageFile принимает JPG/PNG/WebP и отклоняет SVG/пустые/слишком большие файлы', () => {
    assert.equal(validateImageFile({ type: 'image/jpeg', size: 1024 }).valid, true);
    assert.equal(validateImageFile({ type: 'image/png', size: 2048 }).valid, true);
    assert.equal(validateImageFile({ type: 'image/webp', size: 4096 }).valid, true);

    assert.equal(validateImageFile({ type: 'image/jpeg', size: 1024, name: 'car.jpg' }).valid, true);

    assert.equal(validateImageFile(null).valid, false);
    assert.equal(validateImageFile({ type: 'image/svg+xml', size: 512 }).valid, false);
    assert.equal(validateImageFile({ type: 'image/jpeg', size: 512, name: 'evil.svg' }).valid, false);
    assert.equal(validateImageFile({ type: 'text/html', size: 512 }).valid, false);
    assert.equal(validateImageFile({ type: 'image/jpeg', size: 0 }).valid, false);
    assert.equal(validateImageFile({ type: 'image/jpeg', size: 15 * 1024 * 1024 }).valid, false);
  });

  it('uploadCarPhoto rejects unsupported MIME types before attempting network upload', async () => {
    await assert.rejects(
      uploadService.uploadCarPhoto({ type: 'image/svg+xml', size: 32 }),
      /JPG, PNG|WebP/i
    );
  });

  it('uploadCarPhoto отправляет FormData на Express и отклоняет опасный ответ сервера', async () => {
    const originalFetch = globalThis.fetch;
    let capturedUrl = '';
    let capturedInit = null;

    globalThis.fetch = async (url, init) => {
      capturedUrl = url;
      capturedInit = init;
      return new Response(
        JSON.stringify({ url: '/uploads/audit-car.webp', mimeType: 'image/webp' }),
        { status: 201, headers: { 'Content-Type': 'application/json' } }
      );
    };

    try {
      const file = new Blob([new Uint8Array([1, 2, 3])], { type: 'image/webp' });
      const result = await uploadService.uploadCarPhoto(file);

      assert.equal(capturedUrl, 'http://localhost:3001/api/upload');
      assert.equal(capturedInit.method, 'POST');
      assert.ok(capturedInit.body instanceof FormData);
      assert.equal(result.url, 'http://localhost:3001/uploads/audit-car.webp');
      assert.equal(result.mimeType, 'image/webp');
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('uploadCarPhoto использует fallback на <canvas> при 404 (режим json-server)', async () => {
    const originalFetch = globalThis.fetch;
    const originalDocument = globalThis.document;
    const originalImage = globalThis.Image;

    class MockImage {
      constructor() {
        this.naturalWidth = 1800;
        this.naturalHeight = 1200;
      }
      set src(value) {
        this._src = value;
        queueMicrotask(() => this.onload?.());
      }
    }

    globalThis.Image = MockImage;
    globalThis.document = {
      createElement: () => ({
        width: 0,
        height: 0,
        getContext: () => ({ fillStyle: '', fillRect() {}, drawImage() {} }),
        toDataURL: () => 'data:image/webp;base64,UklGRh4AAABXRUJQ',
      }),
    };
    globalThis.fetch = async () => new Response('{}', { status: 404 });

    try {
      const jpgBlob = new Blob([new Uint8Array([1, 2, 3])], { type: 'image/jpeg' });
      const res = await uploadService.uploadCarPhoto(jpgBlob);
      assert.equal(res.url, 'data:image/webp;base64,UklGRh4AAABXRUJQ');
      assert.equal(res.width, 900);
      assert.equal(res.height, 600);
    } finally {
      globalThis.fetch = originalFetch;
      globalThis.document = originalDocument;
      globalThis.Image = originalImage;
    }
  });

  it('calculateResizedDimensions масштабирует до 900px с сохранением пропорций', () => {
    assert.deepEqual(calculateResizedDimensions(800, 600, 900), { width: 800, height: 600 });
    assert.deepEqual(calculateResizedDimensions(1800, 1200, 900), { width: 900, height: 600 });
    assert.deepEqual(calculateResizedDimensions(1200, 1800, 900), { width: 600, height: 900 });
  });
});

describe('validators.js — валидация форм AutoUz', () => {
  it('validateRequired и isNonEmpty проверяют непустые поля', () => {
    assert.equal(validateRequired('').valid, false);
    assert.equal(validateRequired('   ').valid, false);
    assert.equal(validateRequired(null).valid, false);
    assert.equal(validateRequired(undefined).valid, false);
    assert.equal(validateRequired('Chevrolet').valid, true);
    assert.equal(isNonEmpty('Malibu'), true);
    assert.equal(isNonEmpty('   '), false);
  });

  it('validateLength проверяет минимальную и максимальную длину', () => {
    assert.equal(validateLength('А', { fieldName: 'Имя', min: 2 }).valid, false);
    assert.equal(validateLength('Абдуллох', { fieldName: 'Имя', min: 2, max: 20 }).valid, true);
    assert.equal(validateLength('abcde', { max: 3 }).valid, false);
  });

  it('normalizeUzPhone, validateUzPhone и isValidUzPhone проверяют формат +998XXXXXXXXX', () => {
    assert.equal(normalizeUzPhone('+998 (90) 123-45-67'), '+998901234567');
    assert.equal(validateUzPhone('+998901234567').valid, true);
    assert.equal(validateUzPhone('+998 91 555-11-22').valid, true);
    assert.equal(isValidUzPhone('+998 (99) 777 88 99'), true);

    assert.equal(validateUzPhone('998901234567').valid, false);
    assert.equal(validateUzPhone('+99890123456').valid, false);
    assert.equal(validateUzPhone('+9989012345678').valid, false);
    assert.equal(validateUzPhone('+79001234567').valid, false);
    assert.equal(validateUzPhone('+99890abc4567').valid, false);
  });

  it('validatePrice и isValidPrice проверяют цену', () => {
    assert.equal(validatePrice(419000000).valid, true);
    assert.equal(validatePrice('419 000 000').valid, true);
    assert.equal(isValidPrice(32500), true);
    assert.equal(validatePrice(0, { allowZero: true }).valid, true);

    assert.equal(validatePrice(0).valid, false);
    assert.equal(validatePrice(-500).valid, false);
    assert.equal(validatePrice('abc').valid, false);
    assert.equal(validatePrice(Number.POSITIVE_INFINITY).valid, false);
    assert.equal(validatePrice(50, { min: 100 }).valid, false);
  });

  it('validateYear и isValidYear проверяют год выпуска', () => {
    const nextYear = new Date().getFullYear() + 1;
    assert.equal(validateYear(1950).valid, true);
    assert.equal(validateYear(2025).valid, true);
    assert.equal(validateYear(nextYear).valid, true);
    assert.equal(isValidYear(2024), true);

    assert.equal(validateYear(1949).valid, false);
    assert.equal(validateYear(nextYear + 1).valid, false);
    assert.equal(validateYear(2025.5).valid, false);
    assert.equal(validateYear('год').valid, false);
  });

  it('validateMileage проверяет пробег', () => {
    assert.equal(validateMileage(0).valid, true);
    assert.equal(validateMileage('12 500').valid, true);
    assert.equal(validateMileage(-1).valid, false);
    assert.equal(validateMileage(100.5).valid, false);
    assert.equal(validateMileage(3_000_000).valid, false);
  });

  it('validateEmail и isValidEmail проверяют email', () => {
    assert.equal(validateEmail('dealer@autouz.uz').valid, true);
    assert.equal(isValidEmail('client@autouz.uz'), true);
    assert.equal(validateEmail('invalid').valid, false);
    assert.equal(validateEmail('user@domain').valid, false);
    assert.equal(validateEmail('a b@autouz.uz').valid, false);
  });

  it('validateSafeUrl блокирует XSS-ссылки', () => {
    assert.equal(validateSafeUrl('https://autouz.uz/car.jpg').valid, true);
    assert.equal(validateSafeUrl('', { required: false }).valid, true);
    assert.equal(validateSafeUrl('javascript:alert(1)').valid, false);
    assert.equal(validateSafeUrl('//evil.com/a.png').valid, false);
  });

  it('validateForm собирает ошибки по правилам формы', () => {
    const failed = validateForm(
      { name: 'А', phone: '998901234567', price: 0 },
      {
        name: (v) => validateLength(v, { fieldName: 'Имя', min: 2 }),
        phone: validateUzPhone,
        price: validatePrice,
      }
    );
    assert.equal(failed.valid, false);
    assert.ok(failed.errors.name);
    assert.ok(failed.errors.phone);
    assert.ok(failed.errors.price);

    const passed = validateForm(
      { name: 'Азиз', phone: '+998901234567', price: 30000 },
      {
        name: (v) => validateLength(v, { fieldName: 'Имя', min: 2 }),
        phone: validateUzPhone,
        price: validatePrice,
      }
    );
    assert.equal(passed.valid, true);
    assert.deepEqual(passed.errors, {});
  });
});

describe('UI-компоненты и аудит кода — отсутствие XSS', () => {
  it('CarCard экранирует XSS в полях и заменяет опасный URL изображения на заглушку', () => {
    const html = CarCard({
      id: 'car-1" onclick="alert(1)',
      brand: '<script>alert(1)</script>',
      model: 'Malibu',
      year: 2025,
      priceUZS: 419000000,
      priceUSD: 32500,
      fuelType: '<img src=x onerror=alert(1)>',
      transmission: 'Автомат',
      bodyType: 'Седан',
      mileage: 0,
      city: 'Ташкент',
      images: ['javascript:alert(1)'],
    });

    assert.ok(!html.includes('<script>alert(1)</script>'));
    assert.ok(!html.includes('javascript:alert(1)'));
    assert.ok(!html.includes('onclick="alert(1)"'));
    assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
    assert.ok(html.includes(CAR_PLACEHOLDER));
  });

  it('Modal и InstallPrompt экранируют заголовки и идентификаторы', () => {
    const modalHtml = Modal({
      id: 'x" onfocus="alert(1)',
      title: '<script>xss()</script>',
      closeLabel: '"><svg onload=alert(1)>',
    });
    assert.ok(!modalHtml.includes('<script>xss()</script>'));
    assert.ok(!modalHtml.includes('<svg onload=alert(1)>'));
    assert.ok(modalHtml.includes('&lt;script&gt;xss()&lt;/script&gt;'));

    const pwaHtml = InstallPrompt({ isOffline: true, canInstall: true });
    assert.ok(pwaHtml.includes('Оффлайн-режим'));
    assert.ok(pwaHtml.includes('Установить'));
  });

  it('Новые компоненты (DealerCarForm, CarVideoSection, LoanCalculator, CarFilters, CarCompareModal) защищены от XSS', () => {
    const dealerFormHtml = DealerCarForm({
      car: {
        brand: '<script>alert(1)</script>',
        model: 'Onix',
        imageAngles: { front: 'data:image/svg+xml,<svg onload=alert(1)>' },
      },
      errors: { form: '"><img src=x onerror=alert(1)>' },
    });
    assert.ok(!dealerFormHtml.includes('<script>alert(1)</script>'));
    assert.ok(!dealerFormHtml.includes('data:image/svg+xml'));
    assert.ok(dealerFormHtml.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));

    const videoHtml = CarVideoSection({
      brand: '<script>xss()</script>',
      model: 'Monza',
      videoReviews: [
        { url: 'javascript:alert(1)', title: '<img src=x onerror=alert(1)>' },
        { url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', title: '<b>Обзор</b>' },
      ],
    });
    assert.ok(!videoHtml.includes('<script>xss()</script>'));
    assert.ok(!videoHtml.includes('javascript:alert(1)'));
    assert.ok(videoHtml.includes('&lt;b&gt;Обзор&lt;/b&gt;'));

    const loanHtml = LoanCalculator({ priceUZS: 300000000, priceUSD: 24000 });
    assert.ok(loanHtml.includes('id="loan-calculator"'));

    const filtersHtml = CarFilters(
      { cars: [{ brand: '<script>x</script>', city: 'Ташкент', fuelType: 'Бензин' }] },
      { maxPriceUZS: '"><svg onload=alert(1)>' }
    );
    assert.ok(!filtersHtml.includes('<script>x</script>'));
    assert.ok(!filtersHtml.includes('<svg onload=alert(1)>'));

    const compareHtml = CarCompareModal([
      { brand: '<script>cmp()</script>', model: 'L7', year: 2025, priceUZS: 500000000 },
    ]);
    assert.ok(!compareHtml.includes('<script>cmp()</script>'));
    assert.ok(compareHtml.includes('&lt;script&gt;cmp()&lt;/script&gt;'));
  });

  it('Car3DViewer.js использует sanitizeImageSrc для проверки ракурсов', () => {
    const viewerPath = path.join(SRC_DIR, 'components', 'cars', 'Car3DViewer.js');
    const content = fs.readFileSync(viewerPath, 'utf8');
    assert.ok(content.includes('sanitizeImageSrc'));
  });

  it('Исходники в src/ не содержат eval(), new Function() или прямых javascript:-ссылок', () => {
    const files = collectJsFiles(SRC_DIR);
    assert.ok(files.length > 0);

    for (const filePath of files) {
      const content = fs.readFileSync(filePath, 'utf8');
      const relPath = path.relative(SRC_DIR, filePath);

      assert.ok(!/\beval\s*\(/.test(content), `Найден eval() в ${relPath}`);
      assert.ok(!/\bnew\s+Function\s*\(/.test(content), `Найден new Function() в ${relPath}`);

      if (!relPath.endsWith(`utils${path.sep}sanitize.js`)) {
        assert.ok(
          !/['"`]javascript:/i.test(content),
          `Найден небезопасный javascript: URL в ${relPath}`
        );
      }
    }
  });
});
