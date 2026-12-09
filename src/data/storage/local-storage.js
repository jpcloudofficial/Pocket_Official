export class InvalidStoredDataError extends Error {
  constructor(key, rawValue, cause) {
    super(`Stored data for "${key}" is invalid or unsupported.`);
    this.name = 'InvalidStoredDataError';
    this.key = key;
    this.rawValue = rawValue;
    this.cause = cause;
  }
}

export class LocalStorageDataSource {
  constructor(storage = () => globalThis.localStorage) {
    this.getStorage = typeof storage === 'function' ? storage : () => storage;
  }

  read(key) {
    const rawValue = this.readRaw(key);
    if (rawValue === null) return null;
    try {
      return JSON.parse(rawValue);
    } catch (error) {
      throw new InvalidStoredDataError(key, rawValue, error);
    }
  }

  readRaw(key) {
    return this.getStorage().getItem(key);
  }

  write(key, value) {
    this.getStorage().setItem(key, JSON.stringify(value));
  }

  writeRaw(key, value) {
    this.getStorage().setItem(key, value);
  }

  listKeys(prefix = '') {
    const storage = this.getStorage();
    const keys = [];
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index);
      if (typeof key === 'string' && key.startsWith(prefix)) keys.push(key);
    }
    return keys;
  }

  remove(key) {
    this.getStorage().removeItem(key);
  }
}
