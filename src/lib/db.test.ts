import assert from 'node:assert/strict';
import { after, describe, test } from 'node:test';
import mongoose from 'mongoose';
import { connectDb } from './db';
import { Business, SubscriptionEvent } from './models';
import { withMongoTransaction } from './transaction';

const integration = process.env.MONGODB_URI?.includes('/pandas_license_test_') ? describe : describe.skip;
integration('serverless database connection lifecycle', () => {
  const legacyGlobal = globalThis as typeof globalThis & { __pandasMongo?: Promise<typeof mongoose> };
  after(async () => {
    delete legacyGlobal.__pandasMongo;
    if (mongoose.connection.readyState === 1) {
      assert.match(mongoose.connection.name, /^pandas_license_test_/);
      await mongoose.connection.dropDatabase();
    }
    await mongoose.disconnect();
  });

  test('a cached promise from another mongoose instance cannot mark this connection ready', async () => {
    legacyGlobal.__pandasMongo = Promise.resolve(new mongoose.Mongoose() as typeof mongoose);
    const connected = await connectDb();
    assert.ok(connected === mongoose, 'must connect the mongoose instance owning the route models');
    assert.equal(Business.db.readyState, 1);
  });

  test('concurrent calls after disconnect wait for the current connection', async () => {
    await mongoose.disconnect();
    const connections = await Promise.all([connectDb(), connectDb(), connectDb()]);
    assert.ok(connections.every(value => value === mongoose));
    assert.equal(Business.db.readyState, 1);
    assert.equal(new Set(connections.map(value => value.connection.getClient())).size, 1);
  });

  test('suspension and reactivation start sessions on the connected models after disconnect', async () => {
    await connectDb();
    assert.equal(Business.db.readyState, 1);
    await Business.init(); await SubscriptionEvent.init();
    const business = await Business.create({ name: 'Connection lifecycle fixture', planKey: 'basic', billingType: 'perpetual',
      contractVersion: 2, expiryPolicy: 'keep_working', supportExpiresAt: new Date('2030-01-01T00:00:00Z') });
    for (const status of ['suspended', 'active']) {
      await mongoose.disconnect();
      await withMongoTransaction(async session => {
        assert.ok(session, 'management changes must remain transactional');
        const row = await Business.findById(business._id).session(session);
        assert.ok(row);
        row.configuredStatus = status; row.revision += 1; await row.save({ session });
        await SubscriptionEvent.create([{ businessId: row._id, type: 'contract_adjusted', actorType: 'admin',
          actorId: 'connection-test', reason: `Test ${status}`, after: { configuredStatus: status } }], { session });
      });
      const saved = await Business.findById(business._id);
      assert.equal(saved!.configuredStatus, status);
      assert.equal(saved!.supportExpiresAt!.toISOString(), '2030-01-01T00:00:00.000Z');
    }
    assert.equal(await SubscriptionEvent.countDocuments({ businessId: business._id }), 2);
  });

  test('startup replaces the legacy cluster-only index without changing destinations or unrelated indexes', async () => {
    await connectDb();
    const original = await Business.create({ name: 'Legacy backup destination', planKey: 'premium', billingType: 'perpetual',
      backupHost: 'shared-migration.mongodb.net', backupDatabase: 'original_client', backupEnabled: true });
    await Business.collection.createIndex({ region: 1 }, { name: 'region_lookup_fixture' });
    await Business.collection.createIndex({ backupHost: 1 }, { name: 'backupHost_1', unique: true,
      partialFilterExpression: { backupHost: { $type: 'string' }, deletedAt: null } });
    await Business.collection.dropIndex('unique_active_backup_destination');
    await mongoose.disconnect(); await connectDb();
    const indexes = await Business.collection.indexes();
    assert.equal(indexes.some(index => index.name === 'backupHost_1'), false);
    assert.equal(indexes.some(index => index.name === 'region_lookup_fixture'), true);
    const replacement = indexes.find(index => index.name === 'unique_active_backup_destination');
    assert.equal(replacement?.unique, true); assert.equal(replacement?.collation?.strength, 2);
    assert.deepEqual(replacement?.key, { backupHost: 1, backupDatabase: 1 });
    const preserved = await Business.findById(original._id);
    assert.equal(preserved!.backupHost, 'shared-migration.mongodb.net'); assert.equal(preserved!.backupDatabase, 'original_client');
    const second = await Business.create({ name: 'Second client on the same cluster', planKey: 'premium', billingType: 'perpetual',
      backupHost: 'shared-migration.mongodb.net', backupDatabase: 'second_client' });
    assert.ok(second._id);
    await assert.rejects(Business.create({ name: 'Case-only collision', planKey: 'premium', billingType: 'perpetual',
      backupHost: 'shared-migration.mongodb.net', backupDatabase: 'ORIGINAL_CLIENT' }), (error: unknown) => (error as { code?: number }).code === 11000);
    await mongoose.disconnect(); await connectDb(); // The migration remains safe on subsequent startups.
    assert.equal(await Business.countDocuments({ backupHost: 'shared-migration.mongodb.net' }), 2);
  });
});
