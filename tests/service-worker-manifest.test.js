import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { generateServiceWorker } from '../scripts/generate-service-worker.js';

test('generates a content-versioned precache list and ignores asset query strings at runtime', async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'pocket-sw-'));
  try {
    await mkdir(path.join(directory, 'src'));
    await writeFile(path.join(directory, 'index.html'), '<main>Pocket</main>');
    await writeFile(path.join(directory, 'src', 'main.js'), 'export const value = 1;');
    const sourceWorker = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
    await writeFile(path.join(directory, 'sw.js'), sourceWorker);

    const first = await generateServiceWorker(directory);
    const generated = await readFile(path.join(directory, 'sw.js'), 'utf8');
    assert.match(generated, new RegExp(`const CACHE = '${first.cacheName}';`));
    assert.match(generated, /"\.\/index\.html"/);
    assert.match(generated, /"\.\/src\/main\.js"/);
    assert.doesNotMatch(generated, /"\.\/sw\.js"/);
    assert.match(generated, /ignoreSearch: true/);

    await writeFile(path.join(directory, 'src', 'main.js'), 'export const value = 2;');
    const second = await generateServiceWorker(directory);
    assert.notEqual(second.cacheName, first.cacheName);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
