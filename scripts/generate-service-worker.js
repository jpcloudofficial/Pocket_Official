import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

async function listFiles(directory, relativeDirectory = '') {
  const entries = await readdir(path.join(directory, relativeDirectory), { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const relativePath = path.join(relativeDirectory, entry.name);
    if (entry.isDirectory()) files.push(...await listFiles(directory, relativePath));
    else if (entry.isFile() && relativePath !== 'sw.js') files.push(relativePath);
  }
  return files.sort();
}

export async function generateServiceWorker(siteDirectory) {
  const root = path.resolve(siteDirectory);
  const files = await listFiles(root);
  if (!files.length) throw new Error(`No precache assets found in ${root}.`);

  const hash = createHash('sha256');
  for (const file of files) {
    const relativePath = file.split(path.sep).join('/');
    hash.update(relativePath);
    hash.update('\0');
    hash.update(await readFile(path.join(root, file)));
    hash.update('\0');
  }
  const cacheName = `pera-${hash.digest('hex').slice(0, 16)}`;
  const serviceWorkerPath = path.join(root, 'sw.js');
  let serviceWorker = await readFile(serviceWorkerPath, 'utf8');

  const cachePattern = /const CACHE = '[^']+';/;
  const filesPattern = /const FILES = \[[\s\S]*?\];/;
  if (!cachePattern.test(serviceWorker) || !filesPattern.test(serviceWorker)) {
    throw new Error('sw.js must contain CACHE and FILES declarations.');
  }
  serviceWorker = serviceWorker.replace(cachePattern, `const CACHE = '${cacheName}';`);
  serviceWorker = serviceWorker.replace(filesPattern, `const FILES = ${JSON.stringify(files.map(file => `./${file.split(path.sep).join('/')}`), null, 2)};`);
  await writeFile(serviceWorkerPath, serviceWorker, 'utf8');
  return { cacheName, files };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const siteDirectory = process.argv[2] || '_site';
  const { cacheName, files } = await generateServiceWorker(siteDirectory);
  console.log(`Generated ${cacheName} with ${files.length} precache assets.`);
}
