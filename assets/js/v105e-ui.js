// v105e-ui.js — v1.0.5e 界面语言 / 面板尺寸归位 / 模板按钮配色
// 本文件在 settings.js、main.js 之后加载，只做增量修补，不改动原文件。
// 1) 语言跟随地区：China Mainland → 简体中文，China (HMT) → 繁體，UK / USA → English
// 2) “点阵样式（Panel Size）”移入设置弹窗的 Basic settings，并记住上次选择
// 3) 地区模板示例句（templateList）统一成和其他示例句一样的深色描边按钮
(() => {
  'use strict';

  const REGION_KEY = 'ledMatrixRegion';
  const PANEL_KEY = 'ledMatrixPanelSize';
  const DEFAULT_REGION = 'china-mainland';
  const STYLE_ID = 'v105e-ui-style';

  const REGION_LANG = {
    'china-mainland': 'zh-CN',
    'china-hmt': 'zh-TW',
    uk: 'en',
    usa: 'en'
  };

  const TEXT = {
    en: {
      subtitle: 'Open-source LED dot-matrix sign simulator',
      panelTitle: '📏 Panel Size',
      fontTitle: '🔤 Font & Text',
      colorTitle: '🎨 LED Color',
      exportTitle: '🎬 Controls & Export',
      importFont: 'Import custom font (.ttf / .otf / .woff)',
      textPlaceholder: 'Enter text...',
      modeLabel: 'Mode',
      modeScroll: 'Scrolling',
      modeStatic: 'Static center',
      speedLabel: 'Scroll speed',
      scaleLabel: 'Scale',
      thresholdLabel: 'Threshold',
      customLabel: 'Custom',
      presetsLabel: 'Presets',
      replay: '🔄 Replay',
      saveImage: '📸 Save Image',
      record: '🔴 Record Video',
      stopRecord: '⏹ Stop Recording',
      total: 'Total:',
      pixels: 'pixels',
      scrolling: '◀ Scrolling',
      statics: '⏸ Static',
      footer: 'LED Matrix Simulator · v1.0.5-beta · Open Source · Maintained by Zhou38551 & KultaLoisto763',
      settingsBtn: '⚙ Settings',
      settingsTitle: 'Settings · v1.0.5-beta',
      tabBasic: 'Basic settings',
      tabAbout: 'About',
      regionLabel: 'Region',
      regionMainland: 'China (Mainland)',
      regionHmt: 'China (Hong Kong, Macao, Taiwan)',
      regionUk: 'United Kingdom',
      regionUsa: 'United States',
      close: 'Close',
      aboutTitle: 'About this project',
      aboutDesc: 'Open-source LED dot-matrix sign simulator.',
      aboutLink: 'View the project on GitHub',
      resetBtn: 'Reset all settings',
      presets: { 'Hello World': 'Hello World', HELLO: 'HELLO', 'Next stop: Tech Park': 'Next stop: Tech Park', 'Like 👍': 'Like 👍' }
    },
    'zh-CN': {
      subtitle: '开源 LED 点阵招牌模拟器',
      panelTitle: '📏 面板尺寸',
      fontTitle: '🔤 字体与文字',
      colorTitle: '🎨 LED 颜色',
      exportTitle: '🎬 控制与导出',
      importFont: '导入自定义字体（.ttf / .otf / .woff）',
      textPlaceholder: '请输入文字…',
      modeLabel: '显示模式',
      modeScroll: '滚动',
      modeStatic: '居中静态',
      speedLabel: '滚动速度',
      scaleLabel: '缩放',
      thresholdLabel: '阈值',
      customLabel: '自定义',
      presetsLabel: '预设',
      replay: '🔄 重播',
      saveImage: '📸 保存图片',
      record: '🔴 录制视频',
      stopRecord: '⏹ 停止录制',
      total: '总计：',
      pixels: '像素',
      scrolling: '◀ 自动滚动中',
      statics: '⏸ 静态显示',
      footer: 'LED 点阵模拟器 · v1.0.5-beta · 开源 · 维护者：Zhou38551 & KultaLoisto763',
      settingsBtn: '⚙ 设置',
      settingsTitle: '设置 · v1.0.5-beta',
      tabBasic: '基础设置',
      tabAbout: '关于',
      regionLabel: '地区',
      regionMainland: '中国大陆',
      regionHmt: '中国港澳台',
      regionUk: '英国',
      regionUsa: '美国',
      close: '关闭',
      aboutTitle: '关于本项目',
      aboutDesc: '开源 LED 点阵招牌模拟器。',
      aboutLink: '在 GitHub 查看项目',
      resetBtn: '重置全部设置',
      presets: { 'Hello World': '你好 世界', HELLO: 'HELLO', 'Next stop: Tech Park': '下一站：科技园', 'Like 👍': '点赞 👍' }
    },
    'zh-TW': {
      subtitle: '開源 LED 點陣招牌模擬器',
      panelTitle: '📏 面板尺寸',
      fontTitle: '🔤 字型與文字',
      colorTitle: '🎨 LED 顏色',
      exportTitle: '🎬 控制與匯出',
      importFont: '匯入自訂字型（.ttf / .otf / .woff）',
      textPlaceholder: '請輸入文字…',
      modeLabel: '顯示模式',
      modeScroll: '捲動',
      modeStatic: '置中靜態',
      speedLabel: '捲動速度',
      scaleLabel: '縮放',
      thresholdLabel: '閾值',
      customLabel: '自訂',
      presetsLabel: '預設',
      replay: '🔄 重播',
      saveImage: '📸 儲存圖片',
      record: '🔴 錄製影片',
      stopRecord: '⏹ 停止錄製',
      total: '總計：',
      pixels: '像素',
      scrolling: '◀ 自動捲動中',
      statics: '⏸ 靜態顯示',
      footer: 'LED 點陣模擬器 · v1.0.5-beta · 開源 · 維護者：Zhou38551 & KultaLoisto763',
      settingsBtn: '⚙ 設定',
      settingsTitle: '設定 · v1.0.5-beta',
      tabBasic: '基礎設定',
      tabAbout: '關於',
      regionLabel: '地區',
      regionMainland: '中國大陸',
      regionHmt: '中國港澳台',
      regionUk: '英國',
      regionUsa: '美國',
      close: '關閉',
      aboutTitle: '關於本專案',
      aboutDesc: '開源 LED 點陣招牌模擬器。',
      aboutLink: '在 GitHub 查看專案',
      resetBtn: '重設全部設定',
      presets: { 'Hello World': '你好 世界', HELLO: 'HELLO', 'Next stop: Tech Park': '下一站：科技園', 'Like 👍': '按讚 👍' }
    }
  };

  let currentLang = 'zh-CN';

  // ---------- 样式：模板示例句与其它示例句统一配色 ----------
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      #templateList{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
      #templateList .template-item{
        display:inline-flex;align-items:center;justify-content:center;
        padding:8px 14px;margin:0;cursor:pointer;
        font-size:.8rem;line-height:1.2;white-space:nowrap;
        color:var(--text,#e8e8f0);
        background:transparent;
        border:1px solid var(--border,#3a3a55);
      }
      #templateList .template-item:hover{
        color:#ff8c3a;border-color:#ff4a4a;background:#ff4a4a1a;
      }
      .v104-modal #sectionPanel{border-top:1px solid rgba(255,255,255,.09);border-bottom:1px solid rgba(255,255,255,.09)}
      .v104-modal #sectionPanel .section-title{font-size:.75rem;color:#d0d0e0}
    `;
    document.head.appendChild(style);
  }

  // ---------- 文案写入工具 ----------
  function setPlain(selector, value) {
    const el = typeof selector === 'string' ? document.querySelector(selector) : selector;
    if (!el || value == null) return;
    if (el.textContent.trim() !== value) el.textContent = value;
  }

  function setLeadingLabel(el, value) {
    if (!el || value == null) return;
    const first = el.firstChild;
    if (first && first.nodeType === 3) {
      if (first.nodeValue.trim() !== value) first.nodeValue = value + ' ';
    } else {
      el.insertBefore(document.createTextNode(value + ' '), el.firstChild);
    }
  }

  function setBtnText(btn, value) {
    if (!btn || value == null) return;
    if (btn.textContent.trim() !== value) btn.textContent = value;
  }

  // ---------- 页面文案 ----------
  function applyPageText(t) {
    setPlain('.header .subtitle', t.subtitle);
    setPlain('#sectionPanel .section-title', t.panelTitle);
    setPlain('#sectionFont .section-title', t.fontTitle);
    setPlain('#sectionColor .section-title', t.colorTitle);
    setPlain('#sectionExport .section-title', t.exportTitle);

    setPlain('label[for="fontUpload"]', t.importFont);
    const textInput = document.getElementById('textInput');
    if (textInput) textInput.placeholder = t.textPlaceholder;

    setPlain('label[for="displayMode"]', t.modeLabel);
    const modeSel = document.getElementById('displayMode');
    if (modeSel) {
      const optScroll = modeSel.querySelector('option[value="scroll"]');
      const optStatic = modeSel.querySelector('option[value="static"]');
      if (optScroll) optScroll.textContent = t.modeScroll;
      if (optStatic) optStatic.textContent = t.modeStatic;
    }

    setLeadingLabel(document.querySelector('#scrollOpts label'), t.speedLabel);
    setLeadingLabel(document.querySelector('label[for="fontSizeScale"]'), t.scaleLabel);
    setLeadingLabel(document.querySelector('label[for="threshold"]'), t.thresholdLabel);
    setPlain('label[for="ledColor"]', t.customLabel);
    setPlain('#presetsLabel', t.presetsLabel);

    setBtnText(document.getElementById('btnReplay'), t.replay);
    setBtnText(document.getElementById('btnSaveImg'), t.saveImage);
    setBtnText(document.getElementById('btnSettings'), t.settingsBtn);
    const totalLabel = document.getElementById('totalLabel');
    if (totalLabel) totalLabel.textContent = t.total;
    setPlain('#pixelsLabel', t.pixels);
    setPlain('#appVersion', t.footer);

    // 示例句按钮：显示文案与点击写入的文字一起切换
    document.querySelectorAll('.preset-text').forEach(btn => {
      const key = btn.dataset.presetKey || btn.dataset.text || btn.textContent.trim();
      if (!btn.dataset.presetKey) btn.dataset.presetKey = key;
      const translated = (t.presets && t.presets[key]) || key;
      btn.textContent = translated;
      btn.dataset.text = translated;
    });

    applyStatusText();
    applyRecordText();
  }

  function applyStatusText() {
    const el = document.getElementById('scrollStatus');
    if (!el || typeof AppState === 'undefined') return;
    const t = TEXT[currentLang] || TEXT.en;
    el.textContent = AppState.mode === 'scroll' ? t.scrolling : t.statics;
  }

  function applyRecordText() {
    const btn = document.getElementById('btnRecord');
    if (!btn || !btn.textContent) return;
    const t = TEXT[currentLang] || TEXT.en;
    // 注意：这里必须比较后再赋值，否则 MutationObserver 会自我触发成死循环
    if (btn.textContent.includes('⏹')) setBtnText(btn, t.stopRecord);
    else if (btn.textContent.includes('🔴')) setBtnText(btn, t.record);
  }

  // ---------- 设置弹窗文案 ----------
  function applyModalText(t) {
    const modal = document.getElementById('settingModal');
    if (!modal) return;
    setPlain(modal.querySelector('#settingTitle'), t.settingsTitle);
    setPlain(modal.querySelector('[data-group="basic"]'), t.tabBasic);
    setPlain(modal.querySelector('[data-group="about"]'), t.tabAbout);
    setPlain(modal.querySelector('label[for="v104-region"]'), t.regionLabel);

    const regionSel = modal.querySelector('#v104-region');
    if (regionSel) {
      const opts = {
        'china-mainland': t.regionMainland,
        'china-hmt': t.regionHmt,
        uk: t.regionUk,
        usa: t.regionUsa
      };
      Array.from(regionSel.options).forEach(opt => {
        if (opts[opt.value]) opt.textContent = opts[opt.value];
      });
    }

    setBtnText(modal.querySelector('#btnCancelSettings'), t.close);
    setPlain(modal.querySelector('.v104-about .section-title'), t.aboutTitle);
    const aboutParas = modal.querySelectorAll('.v104-about p');
    aboutParas.forEach(p => {
      const links = p.querySelectorAll('a');
      if (links.length) {
        // 只翻译“项目主页”链接，维护者 @ 链接保持原样
        links.forEach(a => {
          const href = a.getAttribute('href') || '';
          if (href.includes('LED-Matrix-Simulator')) a.textContent = t.aboutLink;
        });
        return;
      }
      if (/Open-source|开源|開源/.test(p.textContent)) p.textContent = t.aboutDesc;
    });
    setBtnText(modal.querySelector('#v104-reset'), t.resetBtn);
  }

  function applyAll() {
    const t = TEXT[currentLang] || TEXT.en;
    injectStyle();
    applyPageText(t);
    applyModalText(t);
    const viewEula = document.getElementById('v105-view-eula');
    if (viewEula) viewEula.textContent = currentLang === 'en' ? 'View agreement' : (currentLang === 'zh-TW' ? '檢視使用協議' : '查看使用协议');
    document.documentElement.lang = currentLang === 'zh-TW' ? 'zh-Hant' : currentLang;
    window.__ledLang = currentLang;
  }

  // ---------- 面板尺寸：移入设置弹窗 + 记住选择 ----------
  const PANEL_LOCAL_KEY = PANEL_KEY;

  function currentPanelKey() {
    const btns = Array.from(document.querySelectorAll('#sectionPanel .btn[data-cols]'));
    const active = btns.find(btn => btn.classList.contains('active'));
    if (active) return `${active.dataset.cols}x${active.dataset.rows}`;
    return null;
  }

  function persistPanel(key) {
    if (!key) return;
    try { localStorage.setItem(PANEL_LOCAL_KEY, key); } catch (_) {}
  }

  function restorePanel() {
    let saved = null;
    try { saved = localStorage.getItem(PANEL_LOCAL_KEY); } catch (_) {}
    if (!saved) return;
    const [cols, rows] = saved.split('x');
    const target = document.querySelector(`#sectionPanel .btn[data-cols="${cols}"][data-rows="${rows}"]`);
    if (target) target.click();
  }

  function movePanelIntoModal() {
    const modal = document.getElementById('settingModal');
    const panelSec = document.getElementById('sectionPanel');
    if (!modal || !panelSec) return false;
    const content = modal.querySelector('.v104-content');
    const basicSec = modal.querySelector('.control-section[data-v104-group="basic"]');
    if (!content || !basicSec) return false;
    if (panelSec.parentElement === content) return true;
    basicSec.after(panelSec);
    return true;
  }

  function syncPanelVisibility() {
    const modal = document.getElementById('settingModal');
    const panelSec = document.getElementById('sectionPanel');
    if (!modal || !panelSec) return;
    const aboutTab = modal.querySelector('[data-group="about"]');
    const aboutActive = aboutTab && aboutTab.getAttribute('aria-selected') === 'true';
    panelSec.hidden = !!aboutActive;
  }

  function hookPanel() {
    if (!movePanelIntoModal()) return;
    syncPanelVisibility();

    const modal = document.getElementById('settingModal');
    modal.addEventListener('click', () => setTimeout(syncPanelVisibility, 0));
    modal.addEventListener('keydown', () => setTimeout(syncPanelVisibility, 0));

    document.querySelectorAll('#sectionPanel .btn[data-cols]').forEach(btn => {
      if (btn.dataset.v105eHooked) return;
      btn.dataset.v105eHooked = '1';
      btn.addEventListener('click', () => {
        // 点阵样式选择会被记住，下次打开自动恢复，不再回落到默认 1280×160
        persistPanel(`${btn.dataset.cols}x${btn.dataset.rows}`);
      });
    });
  }

  // ---------- 地区 → 语言 ----------
  function resolveLang(region) {
    return REGION_LANG[region] || 'en';
  }

  function syncRegionLanguage() {
    const modal = document.getElementById('settingModal');
    const select = modal ? modal.querySelector('#v104-region') : null;
    let region = null;
    try { region = localStorage.getItem(REGION_KEY); } catch (_) {}
    if (!region) region = DEFAULT_REGION;
    if (select) region = select.value || region;
    currentLang = resolveLang(region);
    applyAll();
  }

  function hookRegionSelect() {
    const modal = document.getElementById('settingModal');
    if (!modal) return;
    const select = modal.querySelector('#v104-region');
    if (!select || select.dataset.v105eLangHooked) return;
    select.dataset.v105eLangHooked = '1';
    select.addEventListener('change', () => setTimeout(syncRegionLanguage, 0));
  }

  // ---------- 与 main.js 的运行时文案同步 ----------
  function hookRuntime() {
    if (typeof UI !== 'undefined' && typeof UI.updateUI === 'function' && !UI.__v105eWrapped) {
      const original = UI.updateUI;
      UI.updateUI = function (...args) {
        const out = original.apply(UI, args);
        applyStatusText();
        return out;
      };
      UI.__v105eWrapped = true;
    }

    const recordBtn = document.getElementById('btnRecord');
    if (recordBtn && !recordBtn.__v105eObserved) {
      const observer = new MutationObserver(() => applyRecordText());
      observer.observe(recordBtn, { childList: true, characterData: true, subtree: true });
      recordBtn.__v105eObserved = true;
    }

    // 模板示例句由 settings.js 在地区切换时重建，这里只保证样式注入已生效
    const list = document.getElementById('templateList');
    if (list && !list.__v105eObserved) {
      const observer = new MutationObserver(() => { injectStyle(); });
      observer.observe(list, { childList: true });
      list.__v105eObserved = true;
    }
  }

  function boot() {
    injectStyle();
    hookPanel();
    hookRegionSelect();
    hookRuntime();
    syncRegionLanguage();
    restorePanel();
    // settings.js 若重建了弹窗，重新挂一次
    setTimeout(() => { hookPanel(); hookRegionSelect(); syncRegionLanguage(); }, 300);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
