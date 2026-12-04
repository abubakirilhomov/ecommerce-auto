import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import multer from 'multer';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BACKEND_DIR = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(BACKEND_DIR, '.env') });

const PORT = Number(process.env.PORT) || 3001;
const HOST = process.env.HOST || '127.0.0.1';
const DB_FILE = path.resolve(BACKEND_DIR, process.env.DB_FILE || '../server/db.json');
const UPLOAD_DIR = path.resolve(BACKEND_DIR, process.env.UPLOAD_DIR || './uploads');
const MODEL3D_DIR = path.join(UPLOAD_DIR, 'models');
const MAX_UPLOAD_SIZE_MB = Math.max(1, Number(process.env.MAX_UPLOAD_SIZE_MB) || 10);
const MAX_MODEL_SIZE_MB = Math.max(1, Number(process.env.MAX_MODEL_SIZE_MB) || 75);
const MODEL3D_API_KEY = process.env.MODEL3D_API_KEY?.trim();
const MESHY_API_URL = 'https://api.meshy.ai/openapi/v2';
const COLLECTIONS = ['cars', 'dealers', 'orders', 'users'];
const IMAGE_EXTENSIONS = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
]);
const CAR_ANGLE_KEYS = ['front', 'right', 'back', 'left'];

const app = express();
let writeQueue = Promise.resolve();

function createHttpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function createEmptyDatabase() {
  return Object.fromEntries(COLLECTIONS.map((collection) => [collection, []]));
}

async function readDatabase() {
  let parsed;
  try {
    parsed = JSON.parse(await readFile(DB_FILE, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') {
      throw createHttpError(500, `Database file not found: ${DB_FILE}`);
    }
    throw createHttpError(500, 'Database file contains invalid JSON');
  }

  for (const collection of COLLECTIONS) {
    if (!Array.isArray(parsed[collection])) parsed[collection] = [];
  }
  return parsed;
}

async function writeDatabase(database) {
  const temporaryFile = `${DB_FILE}.${process.pid}.tmp`;
  await writeFile(temporaryFile, `${JSON.stringify(database, null, 2)}\n`, 'utf8');
  await rename(temporaryFile, DB_FILE);
}

function updateDatabase(mutator) {
  const operation = writeQueue.then(async () => {
    const database = await readDatabase();
    const result = await mutator(database);
    await writeDatabase(database);
    return result;
  });

  writeQueue = operation.catch(() => {});
  return operation;
}

function valuesForSearch(value) {
  if (Array.isArray(value)) return value.flatMap(valuesForSearch);
  if (value && typeof value === 'object') return Object.values(value).flatMap(valuesForSearch);
  return value === null || value === undefined ? [] : [String(value)];
}

function matchesQuery(record, query) {
  for (const [key, expected] of query.entries()) {
    if (['_sort', '_order', '_page', '_limit', '_start', '_end', 'q'].includes(key)) continue;

    const operatorMatch = key.match(/^(.+)_(lte|gte|lt|gt|ne|like|contains|in)$/);
    const field = operatorMatch ? operatorMatch[1] : key;
    const operator = operatorMatch?.[2];
    const actual = record[field];

    if (!operator) {
      if (String(actual) !== expected) return false;
      continue;
    }

    if (operator === 'ne' && String(actual) === expected) return false;
    if (operator === 'contains' && !String(actual ?? '').includes(expected)) return false;
    if (operator === 'like' && !String(actual ?? '').toLowerCase().includes(expected.replaceAll('*', '').toLowerCase())) return false;
    if (operator === 'in' && !expected.split(',').includes(String(actual))) return false;

    if (['lte', 'gte', 'lt', 'gt'].includes(operator)) {
      const actualNumber = Number(actual);
      const expectedNumber = Number(expected);
      if (!Number.isFinite(actualNumber) || !Number.isFinite(expectedNumber)) return false;
      if (operator === 'lte' && actualNumber > expectedNumber) return false;
      if (operator === 'gte' && actualNumber < expectedNumber) return false;
      if (operator === 'lt' && actualNumber >= expectedNumber) return false;
      if (operator === 'gt' && actualNumber <= expectedNumber) return false;
    }
  }

  const search = query.get('q')?.trim().toLowerCase();
  return !search || valuesForSearch(record).some((value) => value.toLowerCase().includes(search));
}

function selectRecords(records, query) {
  let selected = records.filter((record) => matchesQuery(record, query));
  const sortFields = query.get('_sort')?.split(',').filter(Boolean) || [];
  const order = query.get('_order') === 'desc' ? -1 : 1;

  if (sortFields.length) {
    selected = [...selected].sort((left, right) => {
      for (const field of sortFields) {
        const a = left[field];
        const b = right[field];
        const result = typeof a === 'number' && typeof b === 'number'
          ? a - b
          : String(a ?? '').localeCompare(String(b ?? ''), 'ru', { numeric: true });
        if (result !== 0) return result * order;
      }
      return 0;
    });
  }

  const start = Math.max(0, Number(query.get('_start')) || 0);
  const endParam = query.get('_end');
  const page = Math.max(1, Number(query.get('_page')) || 1);
  const limit = Math.max(0, Number(query.get('_limit')) || 0);
  const offset = query.has('_start') ? start : limit ? (page - 1) * limit : 0;
  const end = endParam !== null ? Math.max(offset, Number(endParam) || 0) : limit ? offset + limit : undefined;
  return selected.slice(offset, end);
}

function parseRecord(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw createHttpError(400, 'Request body must be a JSON object');
  }
  return body;
}

function getCarPhotoUrls(car) {
  const anglePhotos = CAR_ANGLE_KEYS
    .map((angle) => car?.angles?.[angle])
    .filter((url) => typeof url === 'string' && url.trim());
  const photos = anglePhotos.length ? anglePhotos : (Array.isArray(car?.images) ? car.images : []);
  return photos.filter((url) => typeof url === 'string' && url.trim()).slice(0, 4);
}

function validateModelPhotoUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return false;
  const url = value.trim();
  if (/^data:image\/(?:jpeg|png|webp);base64,[a-z\d+/]+=*$/i.test(url)) return true;
  try {
    const parsed = new URL(url);
    return ['http:', 'https:'].includes(parsed.protocol) && !parsed.username && !parsed.password;
  } catch {
    return false;
  }
}

async function requestMeshy(endpoint, options = {}) {
  const response = await fetch(`${MESHY_API_URL}${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${MODEL3D_API_KEY}`,
      ...(options.headers || {}),
    },
    signal: AbortSignal.timeout(30000),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = typeof body.message === 'string' ? body.message : '3D provider request failed';
    throw createHttpError(502, message);
  }
  return body;
}

async function saveGeneratedModel(taskId, modelUrl) {
  let parsedModelUrl;
  try {
    parsedModelUrl = new URL(modelUrl);
  } catch {
    throw createHttpError(502, 'The 3D provider returned an invalid model URL');
  }
  if (
    parsedModelUrl.protocol !== 'https:'
    || (!parsedModelUrl.hostname.endsWith('.assets.meshy.ai') && parsedModelUrl.hostname !== 'assets.meshy.ai')
  ) {
    throw createHttpError(502, 'The 3D provider returned an untrusted model URL');
  }

  const response = await fetch(parsedModelUrl, { signal: AbortSignal.timeout(60000) });
  if (!response.ok) throw createHttpError(502, 'Could not download the generated GLB model');

  const contentLength = Number(response.headers.get('content-length'));
  if (Number.isFinite(contentLength) && contentLength > MAX_MODEL_SIZE_MB * 1024 * 1024) {
    throw createHttpError(502, `Generated model exceeds ${MAX_MODEL_SIZE_MB} MB`);
  }

  const model = Buffer.from(await response.arrayBuffer());
  if (!model.length || model.length > MAX_MODEL_SIZE_MB * 1024 * 1024) {
    throw createHttpError(502, `Generated model is empty or exceeds ${MAX_MODEL_SIZE_MB} MB`);
  }

  const filename = `${taskId}.glb`;
  const temporaryFile = path.join(MODEL3D_DIR, `${filename}.tmp`);
  await writeFile(temporaryFile, model);
  await rename(temporaryFile, path.join(MODEL3D_DIR, filename));
  return `/uploads/models/${filename}`;
}

app.use(cors({
  origin(origin, callback) {
    const configuredOrigins = (process.env.CORS_ORIGIN || '')
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin || '');
    if (!origin || configuredOrigins.length === 0 || configuredOrigins.includes(origin) || isLocalhost) {
      callback(null, true);
      return;
    }
    callback(createHttpError(403, 'Origin is not allowed by CORS policy'));
  },
}));
app.use(express.json({ limit: '15mb' }));
app.use('/uploads', express.static(UPLOAD_DIR, { fallthrough: false, index: false }));

app.get('/health', (_request, response) => {
  response.json({ ok: true, service: 'autouz-backend' });
});

for (const collection of COLLECTIONS) {
  app.get(`/${collection}`, async (request, response, next) => {
    try {
      const database = await readDatabase();
      response.json(selectRecords(database[collection], new URLSearchParams(request.query)));
    } catch (error) {
      next(error);
    }
  });

  app.get(`/${collection}/:id`, async (request, response, next) => {
    try {
      const database = await readDatabase();
      const record = database[collection].find((item) => String(item.id) === request.params.id);
      if (!record) throw createHttpError(404, `${collection} record not found`);
      response.json(record);
    } catch (error) {
      next(error);
    }
  });

  app.post(`/${collection}`, async (request, response, next) => {
    try {
      const input = parseRecord(request.body);
      const created = await updateDatabase((database) => {
        const record = { ...input, id: String(input.id || randomUUID()) };
        if (database[collection].some((item) => String(item.id) === record.id)) {
          throw createHttpError(409, `${collection} record already exists`);
        }
        database[collection].push(record);
        return record;
      });
      response.status(201).json(created);
    } catch (error) {
      next(error);
    }
  });

  app.patch(`/${collection}/:id`, async (request, response, next) => {
    try {
      const patch = parseRecord(request.body);
      const updated = await updateDatabase((database) => {
        const record = database[collection].find((item) => String(item.id) === request.params.id);
        if (!record) throw createHttpError(404, `${collection} record not found`);
        const { id: _ignoredId, ...safePatch } = patch;
        Object.assign(record, safePatch);
        return record;
      });
      response.json(updated);
    } catch (error) {
      next(error);
    }
  });

  app.put(`/${collection}/:id`, async (request, response, next) => {
    try {
      const replacement = parseRecord(request.body);
      const updated = await updateDatabase((database) => {
        const index = database[collection].findIndex((item) => String(item.id) === request.params.id);
        if (index < 0) throw createHttpError(404, `${collection} record not found`);
        const record = { ...replacement, id: request.params.id };
        database[collection][index] = record;
        return record;
      });
      response.json(updated);
    } catch (error) {
      next(error);
    }
  });

  app.delete(`/${collection}/:id`, async (request, response, next) => {
    try {
      const deleted = await updateDatabase((database) => {
        const index = database[collection].findIndex((item) => String(item.id) === request.params.id);
        if (index < 0) throw createHttpError(404, `${collection} record not found`);
        return database[collection].splice(index, 1)[0];
      });
      response.json(deleted);
    } catch (error) {
      next(error);
    }
  });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: (_request, _file, callback) => callback(null, UPLOAD_DIR),
    filename: (_request, file, callback) => {
      const extension = IMAGE_EXTENSIONS.get(file.mimetype);
      callback(null, `${Date.now()}-${randomUUID()}${extension}`);
    },
  }),
  limits: { fileSize: MAX_UPLOAD_SIZE_MB * 1024 * 1024, files: 1 },
  fileFilter: (_request, file, callback) => {
    if (!IMAGE_EXTENSIONS.has(file.mimetype)) {
      callback(createHttpError(400, 'Only JPEG, PNG and WebP images are allowed'));
      return;
    }
    callback(null, true);
  },
});

app.post('/api/upload', upload.single('file'), (request, response, next) => {
  try {
    if (!request.file) throw createHttpError(400, 'Upload a file using the "file" field');
    response.status(201).json({
      url: `/uploads/${request.file.filename}`,
      filename: request.file.filename,
      mimeType: request.file.mimetype,
      size: request.file.size,
    });
  } catch (error) {
    next(error);
  }
});

app.post('/api/3d/generate', async (request, response, next) => {
  try {
    const carId = request.body?.carId === undefined ? '' : String(request.body.carId).trim();
    const providedPhotos = request.body?.photos ?? request.body?.images;
    if (providedPhotos !== undefined && !Array.isArray(providedPhotos)) {
      throw createHttpError(400, 'Photos must be an array of one to four image URLs');
    }
    if (!carId && !providedPhotos) {
      throw createHttpError(400, 'Provide a carId or one to four photos');
    }

    let car = null;
    if (carId) {
      const database = await readDatabase();
      car = database.cars.find((item) => String(item.id) === carId);
      if (!car) throw createHttpError(404, 'Car not found');
    }

    if (!MODEL3D_API_KEY) {
      response.status(503).json({
        status: 'demo',
        code: 'MODEL3D_API_KEY_MISSING',
        message: '3D generation is unavailable until MODEL3D_API_KEY is configured. The existing photo viewer remains available.',
        model3dUrl: null,
      });
      return;
    }

    const photos = providedPhotos ?? getCarPhotoUrls(car);
    if (photos.length < 1 || photos.length > 4 || photos.some((photo) => !validateModelPhotoUrl(photo))) {
      throw createHttpError(400, 'Provide one to four public HTTP(S) image URLs or JPEG/PNG/WebP base64 data URLs');
    }

    const task = await requestMeshy('/multi-image-to-3d', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        image_urls: photos.map((photo) => photo.trim()),
        ai_model: 'meshy-7.1',
        should_texture: true,
        texture_model: 'meshy-7',
        target_formats: ['glb'],
      }),
    });
    const taskId = String(task.id || task.result || '');
    if (!/^[a-z\d-]{1,100}$/i.test(taskId)) {
      throw createHttpError(502, '3D provider returned an invalid task ID');
    }

    if (carId) {
      await updateDatabase((database) => {
        const target = database.cars.find((item) => String(item.id) === carId);
        if (!target) throw createHttpError(404, 'Car not found');
        target.model3dTaskId = taskId;
        target.model3dStatus = 'processing';
        return target;
      });
    }

    response.status(202).json({
      status: 'processing',
      taskId,
      statusUrl: `/api/3d/tasks/${encodeURIComponent(taskId)}`,
      retryAfter: 10,
      message: 'The 3D model is being generated.',
    });
  } catch (error) {
    next(error);
  }
});

app.get('/api/3d/tasks/:taskId', async (request, response, next) => {
  try {
    const taskId = String(request.params.taskId || '');
    if (!/^[a-z\d-]{1,100}$/i.test(taskId)) throw createHttpError(400, 'Invalid 3D task ID');
    if (!MODEL3D_API_KEY) {
      response.status(503).json({
        status: 'demo',
        code: 'MODEL3D_API_KEY_MISSING',
        message: 'Configure MODEL3D_API_KEY to check generation tasks.',
      });
      return;
    }

    const task = await requestMeshy(`/tasks/${encodeURIComponent(taskId)}`);
    const providerStatus = String(task.status || '').toUpperCase();
    if (providerStatus === 'SUCCEEDED') {
      const providerModelUrl = task.output?.model_urls?.glb;
      if (!providerModelUrl) throw createHttpError(502, 'The 3D provider completed the task without a GLB file');

      const model3dUrl = await saveGeneratedModel(taskId, providerModelUrl);
      const database = await readDatabase();
      const car = database.cars.find((item) => item.model3dTaskId === taskId);
      if (car) {
        await updateDatabase((current) => {
          const target = current.cars.find((item) => item.model3dTaskId === taskId);
          if (target) {
            target.model3dUrl = model3dUrl;
            target.model3dStatus = 'ready';
            delete target.model3dTaskId;
          }
          return target;
        });
      }
      response.json({ status: 'succeeded', taskId, model3dUrl, progress: 100 });
      return;
    }

    if (['FAILED', 'CANCELED', 'CANCELLED'].includes(providerStatus)) {
      const database = await readDatabase();
      if (database.cars.some((item) => item.model3dTaskId === taskId)) {
        await updateDatabase((current) => {
          const target = current.cars.find((item) => item.model3dTaskId === taskId);
          if (target) {
            target.model3dStatus = 'failed';
            delete target.model3dTaskId;
          }
          return target;
        });
      }
      response.json({
        status: 'failed',
        taskId,
        message: '3D generation did not finish. You can continue using the photo viewer.',
      });
      return;
    }

    response.json({
      status: 'processing',
      taskId,
      progress: Number(task.progress) || 0,
      retryAfter: 10,
    });
  } catch (error) {
    next(error);
  }
});

app.use((_request, _response, next) => next(createHttpError(404, 'Route not found')));

app.use((error, _request, response, _next) => {
  const status = error instanceof multer.MulterError
    ? (error.code === 'LIMIT_FILE_SIZE' ? 413 : 400)
    : (Number(error.status) || 500);
  response.status(status).json({ error: status >= 500 ? 'Internal server error' : error.message });
});

export async function startServer() {
  await mkdir(path.dirname(DB_FILE), { recursive: true });
  await mkdir(UPLOAD_DIR, { recursive: true });
  await mkdir(MODEL3D_DIR, { recursive: true });
  try {
    await readFile(DB_FILE, 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    await writeFile(DB_FILE, `${JSON.stringify(createEmptyDatabase(), null, 2)}\n`, 'utf8');
  }

  return app.listen(PORT, HOST, () => {
    process.stdout.write(`AutoUz Express API is running at http://${HOST}:${PORT}\n`);
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  startServer().catch((error) => {
    process.stderr.write(`Failed to start AutoUz backend: ${error.message}\n`);
    process.exitCode = 1;
  });
}

export default app;
