export const POCKET_DATA_SCHEMA_VERSION = 1;

const migrations = [
  data => ({ ...data, schemaVersion: 1 }),
];

export function migratePocketData(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new TypeError('Pocket data must be an object.');
  }

  let version = data.schemaVersion === undefined ? 0 : data.schemaVersion;
  if (!Number.isInteger(version) || version < 0) {
    throw new Error('Pocket data has an invalid schema version.');
  }
  if (version > POCKET_DATA_SCHEMA_VERSION) {
    throw new Error(`Pocket data schema version ${version} is not supported.`);
  }

  let migrated = data;
  while (version < POCKET_DATA_SCHEMA_VERSION) {
    const migration = migrations[version];
    if (!migration) {
      throw new Error(`Pocket data schema version ${version} has no migration.`);
    }
    migrated = migration(migrated);
    version += 1;
  }

  return migrated;
}

export function createEmptyPocketData() {
  return {
    schemaVersion: POCKET_DATA_SCHEMA_VERSION,
    name: '',
    profileAccent: '#16a34a',
    profilePhoto: '',
    theme: 'light',
    dateFormat: 'DD/MM/YYYY',
    financialPeriod: 'monthly',
    acc: [],
    cats: [],
    tx: [],
    recurring: [],
    cashbacks: [],
    budgets: {},
    goals: [],
    shoppingLists: [],
    dashboardWidgets: {},
  };
}
