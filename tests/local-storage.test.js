import assert from 'node:assert/strict';
import test from 'node:test';
import { STORAGE_KEYS } from '../src/core/constants/storage.js';
import { PocketDataRepositoryImpl } from '../src/data/repositories/pocket-data-repository.js';
import { InvalidStoredDataError, LocalStorageDataSource } from '../src/data/storage/local-storage.js';

function createMemoryStorage(initial = {}) {
  const entries = new Map(Object.entries(initial));
  return {
    getItem: key => entries.has(key) ? entries.get(key) : null,
    setItem: (key, value) => entries.set(key, String(value)),
    removeItem: key => entries.delete(key),
    key: index => [...entries.keys()][index] ?? null,
    get length() { return entries.size; },
    entries,
  };
}

test('data source reads valid JSON and reports malformed JSON with the original content', () => {
  const storage = createMemoryStorage({ valid: '{"value":1}', invalid: '{broken' });
  const source = new LocalStorageDataSource(storage);

  assert.deepEqual(source.read('valid'), { value: 1 });
  assert.equal(source.read('missing'), null);
  assert.throws(() => source.read('invalid'), error => {
    assert.ok(error instanceof InvalidStoredDataError);
    assert.equal(error.rawValue, '{broken');
    return true;
  });
});

test('repository preserves corrupted bytes, reuses identical recovery copies, and caps retained copies', () => {
  const storage = createMemoryStorage({ [STORAGE_KEYS.data]: '{broken' });
  const source = new LocalStorageDataSource(storage);
  const repository = new PocketDataRepositoryImpl(source);
  const firstKey = repository.saveRecoveryCopy('{broken', 123);
  const secondKey = repository.saveRecoveryCopy('{broken-again', 123);
  const duplicateKey = repository.saveRecoveryCopy('{broken', 124);
  const thirdKey = repository.saveRecoveryCopy('{broken-third', 125);
  const fourthKey = repository.saveRecoveryCopy('{broken-fourth', 126);

  assert.equal(duplicateKey, firstKey);
  assert.equal(storage.getItem(secondKey), '{broken-again');
  assert.equal(storage.getItem(thirdKey), '{broken-third');
  assert.equal(storage.getItem(fourthKey), '{broken-fourth');
  assert.equal(storage.getItem(firstKey), null);
  assert.equal(storage.getItem(STORAGE_KEYS.data), '{broken');
  assert.equal(source.listKeys(`${STORAGE_KEYS.data}.recovery.`).length, 3);
});

test('repository migrates legacy data on load and persists the current schema version', () => {
  const storage = createMemoryStorage({ [STORAGE_KEYS.data]: JSON.stringify({ acc: [], tx: [], cats: [] }) });
  const repository = new PocketDataRepositoryImpl(new LocalStorageDataSource(storage));

  assert.equal(repository.load().schemaVersion, 1);
  repository.save({ acc: [], tx: [], cats: [] });
  assert.equal(JSON.parse(storage.getItem(STORAGE_KEYS.data)).schemaVersion, 1);
});

test('repository exposes the original bytes when a stored schema is unsupported', () => {
  const rawValue = JSON.stringify({ schemaVersion: 999, acc: [], tx: [], cats: [] });
  const repository = new PocketDataRepositoryImpl(new LocalStorageDataSource(
    createMemoryStorage({ [STORAGE_KEYS.data]: rawValue }),
  ));

  assert.throws(() => repository.load(), error => {
    assert.ok(error instanceof InvalidStoredDataError);
    assert.equal(error.rawValue, rawValue);
    return true;
  });
});
