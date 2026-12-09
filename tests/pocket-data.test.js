import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createEmptyPocketData,
  migratePocketData,
  POCKET_DATA_SCHEMA_VERSION,
} from '../src/domain/entities/pocket-data.js';

test('migrates existing unversioned Pocket data without changing its records', () => {
  const legacyData = { acc: [{ id: 'cash' }], tx: [], cats: [] };
  const migrated = migratePocketData(legacyData);

  assert.equal(migrated.schemaVersion, POCKET_DATA_SCHEMA_VERSION);
  assert.deepEqual(migrated.acc, legacyData.acc);
  assert.deepEqual(migrated.tx, legacyData.tx);
  assert.deepEqual(migrated.cats, legacyData.cats);
});

test('leaves current-version data unchanged and rejects unsupported versions', () => {
  const data = { schemaVersion: POCKET_DATA_SCHEMA_VERSION, acc: [], tx: [], cats: [] };

  assert.strictEqual(migratePocketData(data), data);
  assert.throws(() => migratePocketData({ ...data, schemaVersion: POCKET_DATA_SCHEMA_VERSION + 1 }), /not supported/);
});

test('creates empty data at the current schema version', () => {
  assert.equal(createEmptyPocketData().schemaVersion, POCKET_DATA_SCHEMA_VERSION);
});
