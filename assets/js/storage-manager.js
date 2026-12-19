// storage-manager.js — v1.2.0-beta
(function () {
    const DB_NAME = 'led_matrix_region_store';
    const DB_VERSION = 1;
    const STORE_REGIONS = 'regions';
    const STORE_CONFIG = 'config';

    let db = null;

    function openDB() {
        return new Promise((resolve, reject) => {
            const req = indexedDB.open(DB_NAME, DB_VERSION);

            req.onupgradeneeded = (e) => {
                const database = e.target.result;

                if (!database.objectStoreNames.contains(STORE_REGIONS)) {
                    const store = database.createObjectStore(STORE_REGIONS, { keyPath: 'id' });
                    store.createIndex('version', 'version', { unique: false });
                }

                if (!database.objectStoreNames.contains(STORE_CONFIG)) {
                    database.createObjectStore(STORE_CONFIG, { keyPath: 'key' });
                }
            };

            req.onsuccess = () => {
                db = req.result;
                resolve(db);
            };

            req.onerror = () => reject(req.error);
        });
    }

    async function ensureDB() {
        if (!db) await openDB();
        return db;
    }

    async function putRegion(regionData) {
        const database = await ensureDB();
        return new Promise((resolve, reject) => {
            const tx = database.transaction(STORE_REGIONS, 'readwrite');
            const store = tx.objectStore(STORE_REGIONS);
            const req = store.put(regionData);
            req.onsuccess = () => resolve();
            req.onerror = () => reject(req.error);
        });
    }

    async function getRegion(regionId) {
        const database = await ensureDB();
        return new Promise((resolve, reject) => {
            const tx = database.transaction(STORE_REGIONS, 'readonly');
            const store = tx.objectStore(STORE_REGIONS);
            const req = store.get(regionId);
            req.onsuccess = () => resolve(req.result || null);
            req.onerror = () => reject(req.error);
        });
    }

    async function deleteRegion(regionId) {
        const database = await ensureDB();
        return new Promise((resolve, reject) => {
            const tx = database.transaction(STORE_REGIONS, 'readwrite');
            const store = tx.objectStore(STORE_REGIONS);
            const req = store.delete(regionId);
            req.onsuccess = () => resolve();
            req.onerror = () => reject(req.error);
        });
    }

    async function listRegions() {
        const database = await ensureDB();
        return new Promise((resolve, reject) => {
            const tx = database.transaction(STORE_REGIONS, 'readonly');
            const store = tx.objectStore(STORE_REGIONS);
            const req = store.getAll();
            req.onsuccess = () => resolve(req.result || []);
            req.onerror = () => reject(req.error);
        });
    }

    async function setConfig(key, value) {
        const database = await ensureDB();
        return new Promise((resolve, reject) => {
            const tx = database.transaction(STORE_CONFIG, 'readwrite');
            const store = tx.objectStore(STORE_CONFIG);
            const req = store.put({ key, value });
            req.onsuccess = () => resolve();
            req.onerror = () => reject(req.error);
        });
    }

    async function getConfig(key, defaultValue = null) {
        const database = await ensureDB();
        return new Promise((resolve, reject) => {
            const tx = database.transaction(STORE_CONFIG, 'readonly');
            const store = tx.objectStore(STORE_CONFIG);
            const req = store.get(key);
            req.onsuccess = () => {
                const row = req.result;
                resolve(row ? row.value : defaultValue);
            };
            req.onerror = () => reject(req.error);
        });
    }

    window.StorageManager = {
        openDB,
        putRegion,
        getRegion,
        deleteRegion,
        listRegions,
        setConfig,
        getConfig
    };
})();
