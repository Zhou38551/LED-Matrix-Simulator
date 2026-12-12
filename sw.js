// sw.js — LED Matrix Simulator PWA Service‑Worker
const CACHE_VERSION = "ledsim‑v1.1.1‑beta";
// 需要离线预缓存的全部静态资源
const PRE_CACHE_FILES = [
    "./",
    "./index.html",
    "./manifest.json",
    "./assets/css/style.css",
    "./assets/css/matrix‑enhancements.css",
    "./assets/js/main.js?v=1.1.1",
    "./assets/js/render‑fix.js?v=1.1.1",
    "./assets/js/settings.js?v=1.1.1",
    "./assets/js/v105‑features.js?v=1.1.1",
    "./assets/js/v105e‑ui.js?v=1.1.1",
    "./assets/img/door‑open.png",
    "./assets/icon/icon‑192.png",
    "./assets/icon/icon‑512.png"
];

// 安装：把文件写入缓存
self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_VERSION)
            .then((cache) => cache.addAll(PRE_CACHE_FILES))
            .then(() => self.skipWaiting()) // 立即激活新sw
    );
});

// 激活：删除旧版本缓存
self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((keys) => {
            return Promise.all(
                keys.filter((k) => k !== CACHE_VERSION)
                    .map((oldKey) => caches.delete(oldKey))
            );
        }).then(() => self.clients.claim())
    );
});

// 网络拦截：缓存优先，离线读取缓存；在线优先网络
self.addEventListener("fetch", (event) => {
    const req = event.request;
    // 只处理get请求，跳过POST、字体上传等
    if(req.method !== "GET") return;

    event.respondWith(
        caches.match(req)
            .then((cachedRes) => {
                // 有缓存优先返回缓存，同时后台更新
                const fetchPromise = fetch(req).then((netRes) => {
                    caches.open(CACHE_VERSION).then((cache) => {
                        cache.put(req, netRes.clone());
                    });
                    return netRes;
                }).catch(() => {
                    // 网络失败直接返回缓存
                    return cachedRes;
                });
                return cachedRes || fetchPromise;
            })
    );
});
