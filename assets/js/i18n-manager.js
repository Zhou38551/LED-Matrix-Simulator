// i18n-manager.js — v1.2.0-beta
(function () {
    const FALLBACK_LANG = 'en';
    let currentLang = FALLBACK_LANG;
    let strings = {};
    let fallbackStrings = {};

    function setLanguage(lang, langData) {
        currentLang = lang || FALLBACK_LANG;
        strings = langData || {};

        if (lang !== FALLBACK_LANG && !fallbackStrings[FALLBACK_LANG]) {
            // 延迟加载英文兜底
        }
    }

    function t(key, params) {
        let value = strings[key];
        if (value === undefined) value = fallbackStrings[key];
        if (value === undefined) value = key;

        if (params && typeof params === 'object') {
            return value.replace(/\{(\w+)\}/g, (_, k) => params[k] ?? `{${k}}`);
        }

        return value;
    }

    function getLanguage() {
        return currentLang;
    }

    window.I18nManager = {
        setLanguage,
        t,
        getLanguage
    };
})();
