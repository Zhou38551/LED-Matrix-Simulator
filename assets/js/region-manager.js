// region-manager.js — v1.2.0-beta
(function () {
    const TIMEOUT_MS = 30000;
    const BUILTIN_REGION = 'uk';
    const MANIFEST_PATH = 'presets/manifest.json';

    const MIRROR_ORDER = ['github', 'codeberg', 'gitee'];

    let remoteManifest = null;
    let installedRegions = {};

    async function loadBuiltinManifest() {
        const res = await fetch(MANIFEST_PATH, { cache: 'no-store' });
        if (!res.ok) throw new Error('Failed to load built-in manifest');
        return res.json();
    }

    async function fetchRemoteManifest() {
        const manifest = await loadBuiltinManifest();
        if (!manifest.remoteManifestUrl) return manifest;

        for (const provider of MIRROR_ORDER) {
            const url = manifest.remoteManifestUrl[provider];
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
                    return remoteManifest;
                }
            } catch (_) {
                // 超时或失败，切换下一个镜像
            }
        }

        return manifest;
    }

    async function getManifest() {
        if (remoteManifest) return remoteManifest;
        return fetchRemoteManifest();
    }

    async function loadInstalledRegions() {
        const list = await StorageManager.listRegions();
        installedRegions = {};
        list.forEach(r => {
            installedRegions[r.id] = r;
        });

        // 内置 UK 始终可用
        if (!installedRegions[BUILTIN_REGION]) {
            const builtin = await loadBuiltinRegion(BUILTIN_REGION);
            if (builtin) {
                installedRegions[BUILTIN_REGION] = builtin;
                await StorageManager.putRegion(builtin);
            }
        }

        return installedRegions;
    }

    async function loadBuiltinRegion(regionId) {
        try {
            const base = `presets/${regionId}`;
            const [region, templates, i18n] = await Promise.all([
                fetch(`${base}/region.json`).then(r => r.json()),
                fetch(`${base}/templates.json`).then(r => r.json()),
                fetch(`${base}/i18n/en.json`).then(r => r.json())
            ]);

            return {
                id: regionId,
                version: region.version,
                language: region.language,
                data: { region, templates, i18n },
                builtin: true,
                installedAt: new Date().toISOString()
            };
        } catch (e) {
            console.warn('[RegionManager] Failed to load built-in region:', regionId, e);
            return null;
        }
    }

    function isInstalled(regionId) {
        return !!installedRegions[regionId];
    }

    async function downloadRegion(regionId, onProgress) {
        const manifest = await getManifest();
        const meta = manifest.regions[regionId];
        if (!meta) throw new Error('Region not found in manifest');

        onProgress = onProgress || (() => {});

        for (const provider of MIRROR_ORDER) {
            const url = meta.mirrors[provider];
            if (!url) continue;

            onProgress({
                state: 'preparing',
                source: provider,
                progress: 0,
                message: ''
            });

            try {
                const controller = new AbortController();
                const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

                const res = await fetch(url, {
                    signal: controller.signal,
                    cache: 'no-store'
                });

                clearTimeout(timer);

                if (!res.ok) throw new Error(`HTTP ${res.status}`);

                const total = Number(res.headers.get('Content-Length')) || meta.size || 0;
                const reader = res.body.getReader();
                const chunks = [];
                let received = 0;

                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;

                    chunks.push(value);
                    received += value.byteLength;

                    const progress = total
                        ? Math.min(100, Math.round((received / total) * 100))
                        : 0;

                    onProgress({
                        state: 'downloading',
                        source: provider,
                        progress,
                        received,
                        total
                    });
                }

                const buffer = await new Blob(chunks).arrayBuffer();

                // 校验大小
                if (meta.size && buffer.byteLength !== meta.size) {
                    throw new Error('Size mismatch');
                }

                // 校验 SHA-256（如果清单提供）
                if (meta.sha256) {
                    const hash = await sha256Hex(buffer);
                    if (hash !== meta.sha256) throw new Error('Checksum mismatch');
                }

                onProgress({
                    state: 'installing',
                    source: provider,
                    progress: 100
                });

                const regionData = await unpackRegionPackage(regionId, buffer, meta);
                await StorageManager.putRegion(regionData);
                installedRegions[regionId] = regionData;

                onProgress({
                    state: 'completed',
                    source: provider,
                    progress: 100
                });

                return regionData;
            } catch (error) {
                onProgress({
                    state: 'preparing',
                    source: provider,
                    progress: 0,
                    message: error.message
                });
            }
        }

        onProgress({ state: 'failed', progress: 0 });
        throw new Error('All download sources failed');
    }

    async function unpackRegionPackage(regionId, buffer, meta) {
        // 简单版：直接解析 JSON；后续扩展为 ZIP 解压
        const text = new TextDecoder().decode(buffer);
        const pkg = JSON.parse(text);

        return {
            id: regionId,
            version: meta.version || pkg.version,
            language: meta.language || pkg.language || 'en',
            data: pkg,
            builtin: false,
            installedAt: new Date().toISOString()
        };
    }

    async function sha256Hex(buffer) {
        const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    async function getRegionData(regionId) {
        if (installedRegions[regionId]) return installedRegions[regionId];
        const local = await StorageManager.getRegion(regionId);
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
            I18nManager.setLanguage(data.language, data.data.i18n);
        }
        if (typeof TemplateManager !== 'undefined') {
            TemplateManager.applyRegion(data.data);
        }

        await StorageManager.setConfig('currentRegion', regionId);
        return data;
    }

    async function init() {
        await loadInstalledRegions();

        const saved = await StorageManager.getConfig('currentRegion', BUILTIN_REGION);
        const target = installedRegions[saved] ? saved : BUILTIN_REGION;

        try {
            await switchRegion(target);
        } catch (e) {
            console.warn('[RegionManager] Fallback to built-in region:', e);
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
