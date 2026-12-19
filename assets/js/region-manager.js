// region-manager.js — v1.2.0-beta
// 地区包管理器：远程清单、多镜像依次尝试、超时切换、下载进度、速度、SHA-256 校验、ZIP 解压、本地安装与切换。
(function () {
    const TIMEOUT_MS = 30000;
    const BUILTIN_REGION = 'uk';
    const MANIFEST_PATH = 'presets/manifest.json';
    const MIRROR_ORDER = ['github', 'codeberg', 'gitee'];
    const REGION_STORAGE_KEY = 'ledMatrixRegion';

    let remoteManifest = null;
    let installedRegions = {};

    const FALLBACK_MANIFEST = {
        schemaVersion: 1,
        version: '1.2.0-beta',
        remoteManifestUrl: {
            github: 'https://raw.githubusercontent.com/zhou38551/LED-Matrix-Simulator-i18n/main/manifest.json',
            codeberg: 'https://codeberg.org/zhou38551/LED-Matrix-Simulator-i18n/raw/branch/main/manifest.json',
            gitee: 'https://gitee.com/zhou38551/led-matrix-simulator-i18n/raw/main/manifest.json'
        },
        regions: {
            uk: {
                version: '1.2.0-beta',
                language: 'en',
                builtin: true,
                minAppVersion: '1.2.0-beta'
            }
        }
    };

    async function loadBuiltinManifest() {
        try {
            const res = await fetch(MANIFEST_PATH, { cache: 'no-store' });
            if (!res.ok) throw new Error('Manifest HTTP ' + res.status);
            const json = await res.json();
            return {
                ...FALLBACK_MANIFEST,
                ...json,
                regions: {
                    ...FALLBACK_MANIFEST.regions,
                    ...(json.regions || {})
                }
            };
        } catch (e) {
            console.warn('[RegionManager] Built-in manifest unavailable, using fallback:', e);
            return FALLBACK_MANIFEST;
        }
    }

    async function fetchRemoteManifest() {
        const builtin = await loadBuiltinManifest();
        const urls = builtin.remoteManifestUrl || {};

        for (const provider of MIRROR_ORDER) {
            const url = urls[provider];
            if (!url) continue;

            try {
                const controller = new AbortController();
                const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
                const res = await fetch(url, {
                    signal: controller.signal,
                    cache: 'no-store'
                });
                clearTimeout(timer);

                if (res.ok) {
                    remoteManifest = await res.json();
                    return {
                        ...builtin,
                        ...remoteManifest,
                        regions: {
                            ...builtin.regions,
                            ...(remoteManifest.regions || {})
                        }
                    };
                }
            } catch (e) {
                console.warn('[RegionManager] Manifest mirror failed:', provider, e.message);
            }
        }

        return builtin;
    }

    async function getManifest() {
        if (remoteManifest) return remoteManifest;
        return fetchRemoteManifest();
    }

    async function loadBuiltinRegion(regionId) {
        try {
            const base = `presets/${regionId}`;
            const [region, templates, i18n] = await Promise.all([
                fetch(`${base}/region.json`).then(r => r.json()),
                fetch(`${base}/templates.json`).then(r => r.json()),
                fetch(`${base}/i18n/${region.language || 'en'}.json`).then(r => r.json())
            ]);

            let metro = {};
            try {
                metro = await fetch(`${base}/metro/uk-default.json`).then(r => r.json());
            } catch (_) {
                metro = {};
            }

            return {
                id: regionId,
                version: region.version || '1.2.0-beta',
                language: region.language || 'en',
                data: { region, templates, metro, i18n },
                builtin: true,
                installedAt: new Date().toISOString()
            };
        } catch (e) {
            console.warn('[RegionManager] Failed to load built-in region:', regionId, e);
            return null;
        }
    }

    async function loadInstalledRegions() {
        let list = [];
        if (typeof StorageManager !== 'undefined') {
            list = await StorageManager.listRegions();
        }

        installedRegions = {};
        list.forEach(r => {
            installedRegions[r.id] = r;
        });

        if (!installedRegions[BUILTIN_REGION]) {
            const builtin = await loadBuiltinRegion(BUILTIN_REGION);
            if (builtin) {
                installedRegions[BUILTIN_REGION] = builtin;
                if (typeof StorageManager !== 'undefined') {
                    await StorageManager.putRegion(builtin);
                }
            }
        }

        return installedRegions;
    }

    function isInstalled(regionId) {
        return !!installedRegions[regionId];
    }

    async function sha256Hex(buffer) {
        const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
        return Array.from(new Uint8Array(hashBuffer))
            .map(b => b.toString(16).padStart(2, '0'))
            .join('');
    }

    async function downloadRegion(regionId, onProgress, externalSignal) {
        const manifest = await getManifest();
        const meta = manifest.regions[regionId];

        if (!meta) throw new Error('Region not found in manifest');

        onProgress = onProgress || (() => {});
        const mirrors = meta.mirrors || {};

        for (const provider of MIRROR_ORDER) {
            const url = mirrors[provider];
            if (!url) continue;

            const controller = new AbortController();
            const abortFromExternal = () => controller.abort();

            if (externalSignal) {
                if (externalSignal.aborted) {
                    throw new DOMException('Download aborted', 'AbortError');
                }
                externalSignal.addEventListener('abort', abortFromExternal, { once: true });
            }

            const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

            onProgress({
                state: 'preparing',
                source: provider,
                progress: 0,
                received: 0,
                total: meta.size || 0,
                speed: 0,
                message: ''
            });

            try {
                const res = await fetch(url, {
                    signal: controller.signal,
                    cache: 'no-store'
                });

                if (!res.ok) throw new Error('HTTP ' + res.status);
                if (!res.body) throw new Error('ReadableStream is unavailable');

                const total = Number(res.headers.get('Content-Length')) || meta.size || 0;
                const reader = res.body.getReader();
                const chunks = [];
                let received = 0;
                let lastSampleTime = performance.now();
                let lastSampleBytes = 0;
                let speed = 0;

                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;

                    chunks.push(value);
                    received += value.byteLength;

                    const now = performance.now();
                    const elapsed = (now - lastSampleTime) / 1000;

                    if (elapsed >= 0.5) {
                        speed = (received - lastSampleBytes) / elapsed;
                        lastSampleTime = now;
                        lastSampleBytes = received;
                    }

                    const progress = total
                        ? Math.min(100, Math.round((received / total) * 100))
                        : 0;

                    onProgress({
                        state: 'downloading',
                        source: provider,
                        progress,
                        received,
                        total,
                        speed
                    });
                }

                clearTimeout(timer);
                if (externalSignal) {
                    externalSignal.removeEventListener('abort', abortFromExternal);
                }

                const buffer = await new Blob(chunks).arrayBuffer();

                if (meta.size && buffer.byteLength !== meta.size) {
                    throw new Error('Size mismatch: expected ' + meta.size + ', got ' + buffer.byteLength);
                }

                if (meta.sha256) {
                    const hash = await sha256Hex(buffer);
                    if (hash !== meta.sha256) throw new Error('Checksum mismatch');
                }

                onProgress({
                    state: 'installing',
                    source: provider,
                    progress: 100,
                    received: buffer.byteLength,
                    total: buffer.byteLength,
                    speed: 0
                });

                const regionData = await unpackRegionPackage(regionId, buffer, meta);

                if (typeof StorageManager !== 'undefined') {
                    await StorageManager.putRegion(regionData);
                }

                installedRegions[regionId] = regionData;

                onProgress({
                    state: 'completed',
                    source: provider,
                    progress: 100,
                    received: buffer.byteLength,
                    total: buffer.byteLength,
                    speed: 0
                });

                return regionData;
            } catch (error) {
                clearTimeout(timer);

                if (externalSignal && externalSignal.aborted) {
                    throw new DOMException('Download aborted', 'AbortError');
                }

                console.warn('[RegionManager] Mirror failed:', provider, error.message);
                onProgress({
                    state: 'preparing',
                    source: provider,
                    progress: 0,
                    received: 0,
                    total: meta.size || 0,
                    speed: 0,
                    message: error.message
                });
            } finally {
                if (externalSignal) {
                    externalSignal.removeEventListener('abort', abortFromExternal);
                }
            }
        }

        onProgress({
            state: 'failed',
            progress: 0,
            received: 0,
            total: meta.size || 0,
            speed: 0
        });

        throw new Error('All download sources failed');
    }

    async function unpackRegionPackage(regionId, buffer, meta) {
        if (typeof ZipReader === 'undefined') {
            // 兼容旧的单 JSON 地区包。
            const text = new TextDecoder().decode(buffer);
            const pkg = JSON.parse(text);

            if (!pkg.region) {
                throw new Error('Invalid region package: missing region.json');
            }

            return {
                id: regionId,
                version: meta.version || pkg.region.version || '1.2.0-beta',
                language: meta.language || pkg.region.language || 'en',
                data: pkg,
                builtin: false,
                installedAt: new Date().toISOString()
            };
        }

        const files = await ZipReader.extractZip(buffer);
        const regionText = ZipReader.readTextFile(files, 'region.json');

        if (!regionText) {
            throw new Error('Invalid ZIP: missing region.json');
        }

        const region = JSON.parse(regionText);
        const templatesText = ZipReader.readTextFile(files, 'templates.json');
        const templates = templatesText ? JSON.parse(templatesText) : [];
        const language = meta.language || region.language || 'en';

        const i18nText = ZipReader.readTextFile(files, `i18n/${language}.json`);
        const i18n = i18nText ? JSON.parse(i18nText) : {};

        const metro = {};
        const metroPrefix = 'metro/';

        Object.keys(files).forEach(fileName => {
            const normalized = fileName.replace(/\\/g, '/');
            if (!normalized.startsWith(metroPrefix) || !normalized.endsWith('.json')) return;

            const baseName = normalized.slice(metroPrefix.length, -5);
            metro[baseName] = JSON.parse(new TextDecoder('utf-8').decode(files[fileName]));
        });

        return {
            id: regionId,
            version: meta.version || region.version || '1.2.0-beta',
            language,
            data: {
                region,
                templates,
                metro,
                i18n
            },
            builtin: false,
            installedAt: new Date().toISOString()
        };
    }

    async function getRegionData(regionId) {
        if (installedRegions[regionId]) return installedRegions[regionId];

        const local = typeof StorageManager !== 'undefined'
            ? await StorageManager.getRegion(regionId)
            : null;

        if (local) {
            installedRegions[regionId] = local;
            return local;
        }

        return null;
    }

    async function switchRegion(regionId) {
        const data = await getRegionData(regionId);
        if (!data) throw new Error('Region not installed');

        if (typeof I18nManager !== 'undefined') {
            I18nManager.setLanguage(data.language, (data.data.i18n) || {});
        }

        if (typeof TemplateManager !== 'undefined') {
            TemplateManager.applyRegion(data.data);
        }

        if (typeof StorageManager !== 'undefined') {
            await StorageManager.setConfig('currentRegion', regionId);
        }

        try {
            localStorage.setItem(REGION_STORAGE_KEY, regionId);
        } catch (_) {}

        return data;
    }

    async function init() {
        await loadInstalledRegions();

        let saved = null;
        if (typeof StorageManager !== 'undefined') {
            saved = await StorageManager.getConfig('currentRegion', null);
        }

        if (!saved) {
            try {
                saved = localStorage.getItem(REGION_STORAGE_KEY);
            } catch (_) {}
        }

        const target = installedRegions[saved] ? saved : BUILTIN_REGION;

        try {
            await switchRegion(target);
        } catch (e) {
            console.warn('[RegionManager] Switch failed, fallback to built-in:', e);
            await switchRegion(BUILTIN_REGION);
        }
    }

    window.RegionManager = {
        init,
        getManifest,
        loadInstalledRegions,
        isInstalled,
        downloadRegion,
        getRegionData,
        switchRegion,
        BUILTIN_REGION
    };
})();
