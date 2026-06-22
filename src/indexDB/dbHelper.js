import Dexie from 'dexie';

const db = new Dexie('FantasyDB');

// Define object store for master config
db.version(1).stores({
  masterConfig: '' // key-value store, only 1 object
});

// Save config (replace existing one)
export const saveMasterConfig = async (config) => {
  await db.masterConfig.clear();
  await db.masterConfig.put(config, 'config'); // static key
};

// Get config
export const getMasterConfig = async () => {
  return await db.masterConfig.get('config');
};


export default db;