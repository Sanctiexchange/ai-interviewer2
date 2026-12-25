import 'dotenv/config';
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from './contract.d.js';
import contractJson from './contract.json' with { type: 'json' };

export const contract = contractFromJson<Contract>(contractJson);

const poolMax = Number(process.env['DATABASE_POOL_MAX'] ?? '5');

if (!Number.isSafeInteger(poolMax) || poolMax < 1) {
  throw new Error('DATABASE_POOL_MAX must be a positive integer.');
}

export const db = postgres({
  contract,
  url: process.env['DATABASE_URL'],
  poolOptions: {
    max: poolMax,
    connectionTimeoutMillis: 10_000,
    idleTimeoutMillis: 30_000,
  },
});
