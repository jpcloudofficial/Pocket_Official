import { PocketDataRepository as Contract } from '../../domain/repositories/pocket-data-repository.js';
import { migratePocketData } from '../../domain/entities/pocket-data.js';
import { InvalidStoredDataError } from '../storage/local-storage.js';
import { STORAGE_KEYS } from '../../core/constants/storage.js';

export class PocketDataRepositoryImpl extends Contract {
  load() {
    const rawValue = this.storage.readRaw(STORAGE_KEYS.data);
    if (rawValue === null) return null;

    let data;
    try {
      data = migratePocketData(JSON.parse(rawValue));
    } catch (error) {
      throw new InvalidStoredDataError(STORAGE_KEYS.data, rawValue, error);
    }
    return data;
  }

  save(data) {
    return this.saveData(STORAGE_KEYS.data, migratePocketData(data));
  }

  readRaw() {
    return this.storage.readRaw(STORAGE_KEYS.data);
  }

  saveRecoveryCopy(rawValue, timestamp = Date.now()) {
    const prefix = `${STORAGE_KEYS.data}.recovery.`;
    const existingCopies = this.storage.listKeys(prefix).sort();
    const matchingCopy = existingCopies.find(key => this.storage.readRaw(key) === rawValue);
    if (matchingCopy) return matchingCopy;

    let key = `${prefix}${timestamp}`;
    let suffix = 0;
    while (this.storage.readRaw(key) !== null) {
      suffix += 1;
      key = `${prefix}${timestamp}.${suffix}`;
    }
    this.storage.writeRaw(key, rawValue);
    const copies = this.storage.listKeys(prefix).sort();
    while (copies.length > 3) this.storage.remove(copies.shift());
    return key;
  }
}
