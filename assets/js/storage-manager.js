// storage-manager.js — v1.2.0-beta
// 地区包与配置的本地持久化（IndexedDB）。所有方法在不可用环境下安全降级。
(function () {
    const DB_NAME = 'led_matrix_region_store';
    const DB_VERSION = 1;
    const STORE_REGIONS = 'regions';
    const STORE_CONFIG = 'config';

    let db = null;
    let available = true;

    function openDB() {
        return new Promise((resolve, reject) => {
            if (typeof indexedDB === 'undefined') {
                available = false;
                reject(new Error('IndexedDB unavailable'));
                return;
            }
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
            req.onerror = () => {
                available = false;
                reject(req.error);
            };
        });
    }

    async function ensureDB() {
        if (!available) throw new Error('IndexedDB unavailable');
        if (!db) await openDB();
        return db;
    }

    function tx(storeName, mode) {
        return ensureDB().then(database => database.transaction(storeName, mode));
    }

    async function putRegion(regionData) {
        try {
            const transaction = await tx(STORE_REGIONS, 'readwrite');
            const store = transaction.objectStore(STORE_REGIONS);
            await new Promise((resolve, reject) => {
                const req = store.put(regionData);
                req.onsuccess = () => resolve();
                req.onerror = () => reject(req.error);
            });
        } catch (e) {
            console.warn('[StorageManager] putRegion failed:', e);
        }
    }

    async function getRegion(regionId) {
        try {
            const transaction = await tx(STORE_REGIONS, 'readonly');
            const store = transaction.objectStore(STORE_REGIONS);
            return await new Promise((resolve, reject) => {
                const req = store.get(regionId);
                req.onsuccess = () => resolve(req.result || null);
                req.onerror = () => reject(req.error);
            });
        } catch (e) {
            return null;
        }
    }

    async function deleteRegion(regionId) {
        try {
            const transaction = await tx(STORE_REGIONS, 'readwrite');
            const store = transaction.objectStore(STORE_REGIONS);
            await new Promise((resolve, reject) => {
                const req = store.delete(regionId);
                req.onsuccess = () => resolve();
                req.onerror = () => reject(req.error);
            });
        } catch (e) {
            console.warn('[StorageManager] deleteRegion failed:', e);
        }
    }

    async function listRegions() {
        try {
            const transaction = await tx(STORE_REGIONS, 'readonly');
            const store = transaction.objectStore(STORE_REGIONS);
            return await new Promise((resolve, reject) => {
                const req = store.getAll();
                req.onsuccess = () => resolve(req.result || []);
                req.onerror = () => reject(req.error);
            });
        } catch (e) {
            return [];
        }
    }

    async function setConfig(key, value) {
        try {
            const transaction = await tx(STORE_CONFIG, 'readwrite');
            const store = transaction.objectStore(STORE_CONFIG);
            await new Promise((resolve, reject) => {
                const req = store.put({ key, value });
                req.onsuccess = () => resolve();
                req.onerror = () => reject(req.error);
            });
        } catch (e) {
            console.warn('[StorageManager] setConfig failed:', e);
        }
    }

    async function getConfig(key, defaultValue = null) {
        try {
            const transaction = await tx(STORE_CONFIG, 'readonly');
            const store = transaction.objectStore(STORE_CONFIG);
            return await new Promise((resolve, reject) => {
                const req = store.get(key);
                req.onsuccess = () => {
                    const row = req.result;
                    resolve(row ? row.value : defaultValue);
                };
                req.onerror = () => reject(req.error);
            });
        } catch (e) {
            return defaultValue;
        }
    }

    window.StorageManager = {
        putRegion,
        getRegion,
        deleteRegion,
        listRegions,
        setConfig,
        getConfig
    };
})();
