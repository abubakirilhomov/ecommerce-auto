import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import multer from 'multer';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { connectDatabase } from './db/connect.js';
import { Car, Dealer, Order, User } from './models/index.js';

const BACKEND_DIR = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(BACKEND_DIR, '.env') });

const PORT = Number(process.env.PORT) || 3001;
const HOST = process.env.HOST || '0.0.0.0';
const DB_FILE = path.resolve(BACKEND_DIR, process.env.DB_FILE || '../server/db.json');
const UPLOAD_DIR = path.resolve(BACKEND_DIR, process.env.UPLOAD_DIR || './uploads');
const MAX_UPLOAD_SIZE_MB = Math.max(1, Number(process.env.MAX_UPLOAD_SIZE_MB) || 10);
const COLLECTIONS = ['cars', 'dealers', 'orders', 'users'];
const COLLECTION_MODELS = { cars: Car, dealers: Dealer, orders: Order, users: User };
const IMAGE_EXTENSIONS = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
]);

const app = express();
let writeQueue = Promise.resolve();
let isMongoDatabaseActive = false;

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

function toApiRecord(record) {
  const plainRecord = record?.toObject ? record.toObject() : { ...record };
  delete plainRecord._id;
  delete plainRecord.__v;
  return plainRecord;
}

function cleanInputRecord(record) {
  const { _id: _ignoredMongoId, __v: _ignoredVersion, ...cleanRecord } = record;
  return cleanRecord;
}

async function listCollection(collection) {
  if (!isMongoDatabaseActive) {
    const database = await readDatabase();
    return database[collection];
  }
  const Model = COLLECTION_MODELS[collection];
  const records = await Model.find({}).lean();
  return records.map(toApiRecord);
}

async function findCollectionRecord(collection, id) {
  if (!isMongoDatabaseActive) {
    const database = await readDatabase();
    return database[collection].find((record) => String(record.id) === id) || null;
  }
  const record = await COLLECTION_MODELS[collection].findOne({ id }).lean();
  return record ? toApiRecord(record) : null;
}

async function createCollectionRecord(collection, input) {
  const record = { ...cleanInputRecord(input), id: String(input.id || randomUUID()) };
  if (!isMongoDatabaseActive) {
    return updateDatabase((database) => {
      if (database[collection].some((item) => String(item.id) === record.id)) {
        throw createHttpError(409, `${collection} record already exists`);
      }
      database[collection].push(record);
      return record;
    });
  }

  const Model = COLLECTION_MODELS[collection];
  if (await Model.exists({ id: record.id })) throw createHttpError(409, `${collection} record already exists`);
  return toApiRecord(await Model.create(record));
}

async function updateCollectionRecord(collection, id, patch) {
  const safePatch = cleanInputRecord(patch);
  delete safePatch.id;
  if (!isMongoDatabaseActive) {
    return updateDatabase((database) => {
      const record = database[collection].find((item) => String(item.id) === id);
      if (!record) throw createHttpError(404, `${collection} record not found`);
      Object.assign(record, safePatch);
      return record;
    });
  }

  const record = await COLLECTION_MODELS[collection]
    .findOneAndUpdate({ id }, { $set: safePatch }, { new: true, runValidators: true })
    .lean();
  if (!record) throw createHttpError(404, `${collection} record not found`);
  return toApiRecord(record);
}

async function replaceCollectionRecord(collection, id, replacement) {
  const recordData = { ...cleanInputRecord(replacement), id };
  if (!isMongoDatabaseActive) {
    return updateDatabase((database) => {
      const index = database[collection].findIndex((item) => String(item.id) === id);
      if (index < 0) throw createHttpError(404, `${collection} record not found`);
      database[collection][index] = recordData;
      return recordData;
    });
  }

  const record = await COLLECTION_MODELS[collection]
    .findOneAndReplace({ id }, recordData, { new: true, runValidators: true })
    .lean();
  if (!record) throw createHttpError(404, `${collection} record not found`);
  return toApiRecord(record);
}

async function deleteCollectionRecord(collection, id) {
  if (!isMongoDatabaseActive) {
    return updateDatabase((database) => {
      const index = database[collection].findIndex((item) => String(item.id) === id);
      if (index < 0) throw createHttpError(404, `${collection} record not found`);
      return database[collection].splice(index, 1)[0];
    });
  }

  const record = await COLLECTION_MODELS[collection].findOneAndDelete({ id }).lean();
  if (!record) throw createHttpError(404, `${collection} record not found`);
  return toApiRecord(record);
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
      const records = await listCollection(collection);
      response.json(selectRecords(records, new URLSearchParams(request.query)));
    } catch (error) {
      next(error);
    }
  });

  app.get(`/${collection}/:id`, async (request, response, next) => {
    try {
      const record = await findCollectionRecord(collection, String(request.params.id));
      if (!record) throw createHttpError(404, `${collection} record not found`);
      response.json(record);
    } catch (error) {
      next(error);
    }
  });

  app.post(`/${collection}`, async (request, response, next) => {
    try {
      const input = parseRecord(request.body);
      const created = await createCollectionRecord(collection, input);
      response.status(201).json(created);
    } catch (error) {
      next(error);
    }
  });

  app.patch(`/${collection}/:id`, async (request, response, next) => {
    try {
      const patch = parseRecord(request.body);
      const updated = await updateCollectionRecord(collection, String(request.params.id), patch);
      response.json(updated);
    } catch (error) {
      next(error);
    }
  });

  app.put(`/${collection}/:id`, async (request, response, next) => {
    try {
      const replacement = parseRecord(request.body);
      const updated = await replaceCollectionRecord(collection, String(request.params.id), replacement);
      response.json(updated);
    } catch (error) {
      next(error);
    }
  });

  app.delete(`/${collection}/:id`, async (request, response, next) => {
    try {
      const deleted = await deleteCollectionRecord(collection, String(request.params.id));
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
    const { carId, imageUrls } = request.body || {};
    if (!Array.isArray(imageUrls) || imageUrls.length < 1 || imageUrls.length > 4 || imageUrls.some((url) => typeof url !== 'string' || !/^(https?:\/\/|data:image\/(jpeg|png|webp);base64,)/i.test(url))) {
      throw createHttpError(400, 'Provide 1 to 4 valid image URLs or raster image data URLs');
    }
    const apiKey = process.env.MODEL3D_API_KEY;
    if (!apiKey) return response.status(202).json({ status: 'demo', carId: carId || null, model3dUrl: null, message: 'Set MODEL3D_API_KEY in backend/.env to generate a GLB model.', imageCount: imageUrls.length });
    const result = await fetch('https://api.meshy.ai/openapi/v1/multi-image-to-3d', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ image_urls: imageUrls, target_formats: ['glb'] }),
    });
    const payload = await result.json();
    if (!result.ok) throw createHttpError(502, '3D provider rejected the generation request');
    response.status(202).json({ status: 'processing', provider: 'meshy', carId: carId || null, taskId: payload.id });
  } catch (error) { next(error); }
});

app.get('/api/3d/tasks/:taskId', async (request, response, next) => {
  try {
    const apiKey = process.env.MODEL3D_API_KEY;
    if (!apiKey) throw createHttpError(503, 'Set MODEL3D_API_KEY in backend/.env to check generation status');
    const taskId = String(request.params.taskId || '');
    if (!/^[\w-]{1,100}$/.test(taskId)) throw createHttpError(400, 'Invalid model task id');
    const result = await fetch(`https://api.meshy.ai/openapi/v1/multi-image-to-3d/${encodeURIComponent(taskId)}`, { headers: { Authorization: `Bearer ${apiKey}` } });
    const payload = await result.json();
    if (!result.ok) throw createHttpError(502, 'Could not read model generation status');
    response.json({ status: payload.status, model3dUrl: payload.model_urls?.glb || null, progress: payload.progress ?? 0 });
  } catch (error) { next(error); }
});

app.use((_request, _response, next) => next(createHttpError(404, 'Route not found')));

app.use((error, _request, response, _next) => {
  const status = error instanceof multer.MulterError
    ? (error.code === 'LIMIT_FILE_SIZE' ? 413 : 400)
    : (Number(error.status)
      || (error.code === 11000 ? 409 : 0)
      || (error.name === 'ValidationError' || error.name === 'CastError' ? 400 : 500));
  response.status(status).json({ error: status >= 500 ? 'Internal server error' : error.message });
});

export async function startServer() {
  isMongoDatabaseActive = await connectDatabase();
  await mkdir(UPLOAD_DIR, { recursive: true });
  if (!isMongoDatabaseActive) {
    await mkdir(path.dirname(DB_FILE), { recursive: true });
    try {
      await readFile(DB_FILE, 'utf8');
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      await writeFile(DB_FILE, `${JSON.stringify(createEmptyDatabase(), null, 2)}\n`, 'utf8');
    }
  }

  return app.listen(PORT, HOST, () => {
    const databaseName = isMongoDatabaseActive ? 'MongoDB' : 'server/db.json';
    process.stdout.write(`AutoUz Express API is running at http://${HOST}:${PORT} (${databaseName})\n`);
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  startServer().catch((error) => {
    process.stderr.write(`Failed to start AutoUz backend: ${error.message}\n`);
    process.exitCode = 1;
  });
}

export default app;
