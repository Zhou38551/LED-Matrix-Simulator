// i18n-manager.js — v1.2.0-beta
// 界面语言：当前语言文案 + 英文兜底，支持 {param} 占位符。
(function () {
    const FALLBACK_LANG = 'en';
    let currentLang = FALLBACK_LANG;
    let strings = {};
    let fallbackStrings = {};

    function setLanguage(lang, langData) {
        currentLang = lang || FALLBACK_LANG;
        strings = langData || {};
        if (currentLang === FALLBACK_LANG) fallbackStrings = strings;
    }

    function setFallback(stringsMap) {
        fallbackStrings = stringsMap || {};
    }

    function t(key, params) {
        let value = strings[key];
        if (value === undefined) value = fallbackStrings[key];
        if (value === undefined) value = key;

        if (params && typeof params === 'object') {
            return String(value).replace(/\{(\w+)\}/g, (_, k) => params[k] !== undefined ? params[k] : `{${k}}`);
        }
        return value;
    }

    function getLanguage() {
        return currentLang;
    }

    window.I18nManager = {
        setLanguage,
        setFallback,
        t,
        getLanguage
    };
})();
