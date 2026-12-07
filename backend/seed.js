import dotenv from 'dotenv';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { connectDatabase, disconnectDatabase } from './db/connect.js';
import { Car, Dealer, Order, User, Review } from './models/index.js';

const BACKEND_DIR = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(BACKEND_DIR, '.env') });

const DB_FILE = path.resolve(BACKEND_DIR, process.env.DB_FILE || '../server/db.json');
const SEED_COLLECTIONS = [
  ['cars', Car],
  ['dealers', Dealer],
  ['orders', Order],
  ['users', User],
  ['reviews', Review],
];

async function seedDatabase() {
  if (!process.env.MONGODB_URI?.trim()) {
    throw new Error('Set MONGODB_URI in backend/.env before running the seed command.');
  }

  const database = JSON.parse(await readFile(DB_FILE, 'utf8'));
  await connectDatabase();

  for (const [collection, Model] of SEED_COLLECTIONS) {
    const records = Array.isArray(database[collection]) ? database[collection] : [];
    if (records.length === 0) {
      process.stdout.write(`${collection}: no records to seed\n`);
      continue;
    }

    const operations = records.map((record) => {
      if (!record || typeof record !== 'object' || !record.id) {
        throw new Error(`Every ${collection} record must have an id.`);
      }
      const normalized = { ...record, id: String(record.id) };
      return {
        replaceOne: {
          filter: { id: normalized.id },
          replacement: normalized,
          upsert: true,
        },
      };
    });

    await Model.bulkWrite(operations, { ordered: true });
    process.stdout.write(`${collection}: seeded ${records.length} records\n`);
  }
}

seedDatabase()
  .catch((error) => {
    process.stderr.write(`MongoDB seed failed: ${error.message}\n`);
    process.exitCode = 1;
  })
  .finally(disconnectDatabase);
