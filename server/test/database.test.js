import { beforeAll, afterAll, test, expect } from '@jest/globals';
import mongoose from 'mongoose';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { connectDatabase } from '../src/config/database.js';
import User from '../src/models/User.js';
import { seedTours } from '../src/data/seed.js';

let database, directory, neighbor;
beforeAll(async () => {
  directory = await mkdtemp(join(process.env.TEST_DB_ROOT || tmpdir(), 'wanderways-isolation-'));
  database = await MongoMemoryReplSet.create({
    instanceOpts: [{ dbPath: directory }],
    replSet: { count: 1, storageEngine: 'wiredTiger' },
  });
  neighbor = await mongoose.createConnection(database.getUri('hilltop_support')).asPromise();
});
afterAll(async () => {
  await mongoose.disconnect();
  if (neighbor) await neighbor.close();
  if (database) await database.stop();
  if (directory) await rm(directory, { recursive: true, force: true });
});
test('a URI naming a neighboring database cannot redirect users or tour seeds into it', async () => {
  const email = 'namespace-check@example.test';
  await neighbor.collection('users').insertOne({ email, marker: 'neighbor-only' });
  const disconnect = await connectDatabase(database.getUri('hilltop_support'));
  expect(mongoose.connection.name).toBe('wanderways');
  expect(await User.findOne({ email })).toBeNull();
  await User.create({ name: 'Independent Traveller', email, password: 'isolated-test-hash' });
  await seedTours();
  expect(await mongoose.connection.collection('tours').countDocuments()).toBeGreaterThan(0);
  expect(await neighbor.collection('tours').countDocuments()).toBe(0);
  expect(await neighbor.collection('users').findOne({ email })).toMatchObject({
    marker: 'neighbor-only',
  });
  expect(await neighbor.collection('users').countDocuments()).toBe(1);
  await disconnect();
});
