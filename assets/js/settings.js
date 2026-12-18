// settings.js — v1.1.2-beta
(() => {
    const STORAGE_KEY = 'ledMatrixSettingsV104';
    const REGION_KEY = 'ledMatrixRegion';
    const CONTROLLER_KEY = '__ledMatrixSettingsV104Controller';
    const VERSION = 'v1.1.2-beta';
    const FOOTER_TEXT = 'LED Matrix Simulator · ' + VERSION + ' · Open Source · Maintained by Zhou38551 & KultaLoisto763';

    const defaults = Object.freeze({
        brightness: 100,
        grid: true,
        beadBorder: true,
        safeMargin: 0,
        exportFormat: 'png',
        frameRate: 30,
        express: false,
        doors: false
    });

    const regionLanguage = {
        'china-mainland': 'zh-CN',
        'china-hmt': 'zh-TW',
        'uk': 'en',
        'usa': 'en'
    };

    const regionTemplates = {
        'china-mainland': [
            '下一站：XX站',
            '本次列车开往XX方向',
            '请站稳扶好',
            '文明乘车 先下后上',
            '下一站：钱江路站',
            '本次列车开往湘湖方向',
            '下一站：体育西路站',
            '本次列车开往番禺广场方向'
        ],
        'china-hmt': [
            '下一站：XX站',
            '本班列车开往XX',
            '請小心月台空隙',
            '請讓有需要人士優先'
        ],
        'uk': [
            'Next Stop: XX Station',
            'This train is bound for XX',
            'Mind the gap',
            'Please give up your seat'
        ],
        'usa': [
            'Next Stop: XX Station',
            'This train is bound for XX',
            'Mind the gap',
            'Please yield your seat'
        ]
    };

    const styleText = `
      .v104-modal{display:none;position:fixed;inset:0;z-index:1100;padding:16px;background:rgba(0,0,0,.76);align-items:center;justify-content:center}
      .v104-modal.open{display:flex}
      .v104-box{width:min(620px,100%);max-height:min(90vh,850px);overflow:auto;background:var(--surface,#15152a);color:var(--text,#e8e8f0);border:1px solid var(--border,#2a2a44);box-shadow:0 18px 60px #000b;padding:20px}
      .v104-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid var(--border,#2a2a44);padding-bottom:12px;margin-bottom:12px}
      .v104-heading h2{font-size:1.05rem}
      .v104-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 14px}
      .v104-tab{border:1px solid var(--border,#2a2a44);background:transparent;color:var(--text,#e8e8f0);padding:8px 12px;cursor:pointer;font:inherit}
      .v104-tab[aria-selected="true"]{border-color:#ff4a4a;background:#ff4a4a22;color:#ff8c3a}
      .v104-modal .control-section{padding:12px 0;border-bottom:1px solid rgba(255,255,255,.09)}
      .v104-modal .control-section[hidden]{display:none!important}
      .v104-modal .section-title{font-size:.75rem;color:#d0d0e0}
      .v104-region{max-width:320px;margin-top:12px}
      .v104-about{line-height:1.7;color:var(--text-secondary,#999)}
      .v104-about a{color:#ff8c3a}
      .v104-actions{display:flex;justify-content:flex-end;gap:8px;padding-top:14px}
      .v104-contact-list{display:flex;flex-direction:column;gap:10px;margin:6px 0 4px}
      .v104-contact-item{display:flex;flex-wrap:wrap;align-items:baseline;gap:8px;font-size:.85rem}
      .v104-contact-item strong{min-width:150px;color:#d0d0e0;font-weight:600}
      .v104-contact-item a{color:#ff8c3a;word-break:break-all;text-decoration:none}
      .v104-contact-item a:hover{text-decoration:underline}
      body.modal-open{overflow:hidden}
      @media(max-width:520px){
        .v104-box{padding:14px}
        .v104-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
        .v104-tab{padding:8px 5px}
        .v104-contact-item strong{min-width:100%}
      }
    `;

    const loadPreferences = () => {
        try {
            return { ...defaults, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') };
        } catch (_) {
            return { ...defaults };
        }
    };

    const savePreferences = state => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (error) {
            console.warn('[settings ' + VERSION + '] Could not save preferences:', error);
        }
    };

    let currentRegionValue = null;

    function updateMetroOptionVisibility() {
        const wrap = document.querySelector('.v108-metro');
        if (!wrap) return;

        const isGZ =
            typeof AppState !== 'undefined' &&
            AppState.GRID_COLS === 192 &&
            AppState.GRID_ROWS === 16;

        wrap.style.display = isGZ ? 'flex' : 'none';
    }

    function renderTemplateList() {
        const container = document.getElementById('templateList');
        if (!container || !currentRegionValue) return;

        const list = regionTemplates[currentRegionValue] || [];
        container.innerHTML = '';

        list.forEach(text => {
            const item = document.createElement('div');
            item.className = 'template-item';
            item.innerText = text;
            item.onclick = () => {
                const input = document.getElementById('textInput');
                if (!input || typeof AppState === 'undefined') return;

                input.value = text;
                AppState.text = text;
                AppState.scrollOffset = -AppState.GRID_COLS;

                if (typeof Renderer !== 'undefined') Renderer.refresh();
            };
            container.appendChild(item);
        });
    }

    const applyLanguage = region => {
        const language = regionLanguage[region] || 'en';
        document.documentElement.lang = language;

        document.title = language === 'en'
            ? 'LED Matrix Simulator'
            : language === 'zh-TW'
                ? 'LED 點陣 · 開源模組化版'
                : 'LED点阵 · 开源模块化版';

        const btnSet = document.getElementById('btnSettings');
        if (btnSet) {
            btnSet.textContent = language === 'en'
                ? '⚙ Settings'
                : language === 'zh-TW'
                    ? '⚙ 設定'
                    : '⚙ 设置';
        }
    };

    const stampVersion = () => {
        const footer = document.getElementById('appVersion');
        if (footer && footer.textContent.indexOf(VERSION) === -1) {
            footer.textContent = FOOTER_TEXT;
        }

        const title = document.querySelector('#settingModal #settingTitle');
        if (title && title.textContent.indexOf(VERSION) === -1) {
            title.textContent = 'Settings · ' + VERSION;
        }
    };

    const init = () => {
        if (window[CONTROLLER_KEY]) window[CONTROLLER_KEY].destroy();

        const openButton =
            document.getElementById('btnSettings') ||
            document.getElementById('btnOpenSettings');

        if (!openButton) return;

        const oldModal = document.getElementById('settingModal');
        const oldModalParent = oldModal && oldModal.parentNode;

        const modal = document.createElement('div');
        modal.id = 'settingModal';
        modal.className = 'v104-modal setting-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-labelledby', 'settingTitle');
        modal.setAttribute('aria-hidden', 'true');
        modal.innerHTML = `
            <div class="v104-box setting-box">
                <div class="v104-heading">
                    <h2 id="settingTitle">Settings · ${VERSION}</h2>
                    <button class="modal-close" id="btnCloseSettings" type="button" aria-label="Close settings">×</button>
                </div>
                <nav class="v104-tabs" role="tablist" aria-label="Settings groups"></nav>
                <div class="v104-content" id="v104SettingsContent"></div>
                <div class="v104-actions">
                    <button class="btn btn-outline" id="btnCancelSettings" type="button">Close</button>
                </div>
            </div>
        `;

        if (oldModalParent) oldModal.replaceWith(modal);
        else document.body.appendChild(modal);

        const style = document.createElement('style');
        style.id = 'settings-v105-style';
        style.textContent = styleText;
        document.head.appendChild(style);

        const content = modal.querySelector('.v104-content');
        const tabs = modal.querySelector('.v104-tabs');
        const closeButton = modal.querySelector('#btnCloseSettings');

        // 隐藏页面原有 Panel Size 区域，避免它被其他脚本移动到设置弹窗
        const pagePanel = document.getElementById('sectionPanel');
        const pagePanelDisplay = pagePanel ? pagePanel.style.display : '';
        if (pagePanel) pagePanel.style.display = 'none';

        const groups = [
            { id: 'basic', label: 'Basic settings' },
            { id: 'about', label: 'About' },
            { id: 'contact', label: 'Contact' }
        ];

        const groupSections = {};

        groups.forEach(group => {
            groupSections[group.id] = [];

            const tab = document.createElement('button');
            tab.type = 'button';
            tab.className = 'v104-tab';
            tab.role = 'tab';
            tab.id = `v104-tab-${group.id}`;
            tab.dataset.group = group.id;
            tab.textContent = group.label;
            tab.setAttribute('aria-controls', `v104-panel-${group.id}`);
            tabs.appendChild(tab);
        });

        // Basic
        const basicSection = document.createElement('section');
        basicSection.className = 'control-section';
        basicSection.dataset.v104Group = 'basic';
        basicSection.innerHTML = `
            <div class="section-title">Region</div>
            <div class="v104-region">
                <label for="v104-region">Region</label>
                <select id="v104-region">
                    <option value="china-mainland">China (Mainland)</option>
                    <option value="china-hmt">China (Hong Kong, Macao, Taiwan)</option>
                    <option value="uk">United Kingdom</option>
                    <option value="usa">United States</option>
                </select>
            </div>
            <div class="v108-metro" style="margin-top:14px;display:none;flex-direction:column;gap:10px;">
                <div class="section-title">Guangzhou Metro / 广州地铁</div>
                <label style="display:flex;align-items:center;gap:8px;font-size:.85rem;cursor:pointer;">
                    <input type="checkbox" id="v108-express">
                    <span>快车标识 Express（左侧固定区域）</span>
                </label>
                <label style="display:flex;align-items:center;gap:8px;font-size:.85rem;cursor:pointer;">
                    <input type="checkbox" id="v108-doors">
                    <span>本侧开门 Doors on this side（左右贴图闪烁）</span>
                </label>
            </div>
        `;
        content.appendChild(basicSection);
        groupSections.basic.push(basicSection);

        const regionSelect = basicSection.querySelector('#v104-region');
        const expressCheckbox = basicSection.querySelector('#v108-express');
        const doorsCheckbox = basicSection.querySelector('#v108-doors');

        // About
        const aboutSection = document.createElement('section');
        aboutSection.className = 'control-section v104-about';
        aboutSection.dataset.v104Group = 'about';
        aboutSection.innerHTML = `
            <div class="section-title">About this project</div>
            <p>LED Matrix Simulator · ${VERSION}</p>
            <p>Open-source LED dot-matrix sign simulator.</p>
            <p>
                <a href="https://github.com/Zhou38551/LED-Matrix-Simulator"
                   target="_blank"
                   rel="noopener noreferrer">View the project on GitHub</a>
            </p>
            <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap;">
                <button class="btn btn-outline" id="v104-reset" type="button">Reset all settings</button>
            </div>
        `;
        content.appendChild(aboutSection);
        groupSections.about = [aboutSection];

        // Contact
        const contactSection = document.createElement('section');
        contactSection.className = 'control-section v104-about';
        contactSection.dataset.v104Group = 'contact';
        contactSection.innerHTML = `
            <div class="section-title">Contact / Feedback</div>
            <p>Bug reports, preset requests and metro line suggestions are all welcome.</p>
            <div class="v104-contact-list">
                <div class="v104-contact-item">
                    <strong>Zoho Mail</strong>
                    <a href="mailto:mddream38551@zohomail.cn">mddream38551@zohomail.cn</a>
                </div>
                <div class="v104-contact-item">
                    <strong>Outlook</strong>
                    <a href="mailto:outlook_ADC01C9821A04CBC@outlook.com">outlook_ADC01C9821A04CBC@outlook.com</a>
                </div>
                <div class="v104-contact-item">
                    <strong>QQ Feedback Group</strong>
                    <span>338342047</span>
                </div>
            </div>
        `;
        content.appendChild(contactSection);
        groupSections.contact = [contactSection];

        let preferences = { ...defaults, ...loadPreferences() };

        try {
            const savedRegion = localStorage.getItem(REGION_KEY);
            if (savedRegion && regionLanguage[savedRegion]) {
                regionSelect.value = savedRegion;
                currentRegionValue = savedRegion;
            } else {
                regionSelect.value = 'uk';
                currentRegionValue = 'uk';
                localStorage.setItem(REGION_KEY, 'uk');
            }
        } catch (_) {
            regionSelect.value = 'uk';
            currentRegionValue = 'uk';
        }

        applyLanguage(currentRegionValue);
        renderTemplateList();

        const persistRegion = () => {
            currentRegionValue = regionSelect.value;
            try {
                localStorage.setItem(REGION_KEY, currentRegionValue);
            } catch (_) {}
            applyLanguage(currentRegionValue);
            renderTemplateList();
        };

        regionSelect.addEventListener('change', persistRegion);

        const refresh = () => {
            if (typeof Renderer !== 'undefined') Renderer.refresh();
        };

        const applyMetroPreferences = () => {
            if (typeof AppState !== 'undefined') {
                AppState.expressMode = !!preferences.express;
                AppState.doorsOpen = !!preferences.doors;
            }

            if (expressCheckbox) expressCheckbox.checked = !!preferences.express;
            if (doorsCheckbox) doorsCheckbox.checked = !!preferences.doors;

            if (typeof Renderer !== 'undefined' && Renderer.syncDoorOverlay) {
                Renderer.syncDoorOverlay();
            }

            updateMetroOptionVisibility();
        };

        const onMetroChange = () => {
            preferences.express = expressCheckbox ? expressCheckbox.checked : false;
            preferences.doors = doorsCheckbox ? doorsCheckbox.checked : false;
            savePreferences(preferences);
            applyMetroPreferences();
            refresh();
        };

        if (expressCheckbox) expressCheckbox.addEventListener('change', onMetroChange);
        if (doorsCheckbox) doorsCheckbox.addEventListener('change', onMetroChange);
        applyMetroPreferences();

        window.__settingsResetMetroOnPresetChange = () => {
            preferences.express = false;
            preferences.doors = false;
            savePreferences(preferences);
            applyMetroPreferences();
        };

        const activateGroup = id => {
            groups.forEach(group => {
                const active = group.id === id;
                const tab = tabs.querySelector(`[data-group="${group.id}"]`);

                tab.setAttribute('aria-selected', String(active));
                tab.tabIndex = active ? 0 : -1;

                groupSections[group.id].forEach(section => {
                    section.hidden = !active;
                });
            });
        };

        tabs.addEventListener('click', event => {
            const tab = event.target.closest('[data-group]');
            if (tab) activateGroup(tab.dataset.group);
        });

        tabs.addEventListener('keydown', event => {
            if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;

            event.preventDefault();

            const currentIndex = groups.findIndex(group => {
                return tabs.querySelector(`[data-group="${group.id}"]`) === document.activeElement;
            });

            const nextIndex = (
                currentIndex + (event.key === 'ArrowRight' ? 1 : -1) + groups.length
            ) % groups.length;

            const nextTab = tabs.querySelector(`[data-group="${groups[nextIndex].id}"]`);
            nextTab.focus();
            activateGroup(groups[nextIndex].id);
        });

        activateGroup('basic');

        let isOpen = false;

        const open = () => {
            modal.classList.add('open');
            modal.setAttribute('aria-hidden', 'false');
            document.body.classList.add('modal-open');
            isOpen = true;

            updateMetroOptionVisibility();
            stampVersion();

            const firstTab = tabs.querySelector('[data-group="basic"]');
            if (firstTab) firstTab.focus();
        };

        const close = () => {
            modal.classList.remove('open');
            modal.setAttribute('aria-hidden', 'true');
            document.body.classList.remove('modal-open');
            isOpen = false;

            if (pagePanel) pagePanel.style.display = pagePanelDisplay;
            if (openButton) openButton.focus();
        };

        const onDocumentClick = event => {
            const target = event.target;
            if (!target || !target.closest) return;

            if (target.closest('#btnSettings') || target.closest('#btnOpenSettings')) {
                event.preventDefault();
                open();
            }
        };

        document.addEventListener('click', onDocumentClick);
        closeButton.addEventListener('click', close);
        modal.querySelector('#btnCancelSettings').addEventListener('click', close);
        modal.addEventListener('click', event => {
            if (event.target === modal) close();
        });

        const onKeydown = event => {
            if (event.key === 'Escape' && isOpen) close();
        };

        document.addEventListener('keydown', onKeydown);

        // Renderer 亮度、网格、边框包装
        const originalDraw = typeof Renderer !== 'undefined' ? Renderer.draw : null;
        if (originalDraw && !Renderer.__v105DrawWrapped) {
            Renderer.draw = function (...args) {
                const ctx = Renderer.ctx;
                const originalFillRect = ctx.fillRect;

                ctx.fillRect = function (x, y, w, h) {
                    const color = String(ctx.fillStyle).toLowerCase().replace(/\s/g, '');

                    if (!preferences.grid && (color === '#111111' || color === 'rgb(17,17,17)')) {
                        return;
                    }

                    if (!preferences.beadBorder && w === AppState.SCALE - 1 && h === AppState.SCALE - 1) {
                        w++;
                        h++;
                    }

                    if (
                        color.startsWith('rgb(') &&
                        color !== 'rgb(17,17,17)' &&
                        preferences.brightness !== 100
                    ) {
                        const channels = color.match(/[\d.]+/g);
                        if (channels && channels.length >= 3) {
                            const factor = Number(preferences.brightness) / 100;
                            ctx.fillStyle = `rgb(${
                                Math.min(255, Math.round(+channels[0] * factor))
                            },${
                                Math.min(255, Math.round(+channels[1] * factor))
                            },${
                                Math.min(255, Math.round(+channels[2] * factor))
                            })`;
                        }
                    }

                    return originalFillRect.call(ctx, x, y, w, h);
                };

                try {
                    return originalDraw.apply(Renderer, args);
                } finally {
                    ctx.fillRect = originalFillRect;
                }
            };

            Renderer.__v105DrawWrapped = true;
        }

        // 安全边距包装
        const originalBuildBitmap = typeof Renderer !== 'undefined' ? Renderer.buildBitmap : null;
        if (originalBuildBitmap && !Renderer.__v105MarginWrapped) {
            Renderer.buildBitmap = function (...args) {
                const scale = AppState.fontSizeScale;
                AppState.fontSizeScale = scale * (1 - Number(preferences.safeMargin) / 100);

                try {
                    return originalBuildBitmap.apply(Renderer, args);
                } finally {
                    AppState.fontSizeScale = scale;
                }
            };

            Renderer.__v105MarginWrapped = true;
        }

        // 录屏帧率
        if (
            typeof Renderer !== 'undefined' &&
            Renderer.canvas &&
            !Renderer.canvas.__v105CaptureWrapped
        ) {
            const originalCaptureStream = Renderer.canvas.captureStream.bind(Renderer.canvas);
            Renderer.canvas.captureStream = () => {
                return originalCaptureStream(Number(preferences.frameRate) || 30);
            };
            Renderer.canvas.__v105CaptureWrapped = true;
        }

        // 图片导出格式
        if (typeof Exporter !== 'undefined' && !Exporter.__v105ImageWrapped) {
            Exporter.saveImage = () => {
                const format = preferences.exportFormat;
                const mime = format === 'jpeg'
                    ? 'image/jpeg'
                    : format === 'webp'
                        ? 'image/webp'
                        : 'image/png';

                const link = document.createElement('a');
                link.download = `led_matrix_${Date.now()}.${format === 'jpeg' ? 'jpg' : format}`;
                link.href = Renderer.canvas.toDataURL(
                    mime,
                    format === 'jpeg' ? 0.92 : undefined
                );
                link.click();

                if (typeof UI !== 'undefined') {
                    UI.showToast(`Image saved as ${format.toUpperCase()}`);
                }
            };

            Exporter.__v105ImageWrapped = true;
        }

        const reset = () => {
            if (!window.confirm('Reset all settings to their defaults?')) return;
            if (!window.confirm('This resets region and display preferences. Continue?')) return;

            preferences = { ...defaults };
            savePreferences(preferences);

            regionSelect.value = 'uk';
            currentRegionValue = 'uk';
            persistRegion();
            applyMetroPreferences();

            const presetButtons = document.querySelectorAll('#sectionPanel .btn[data-cols]');
            const defaultPreset = Array.from(presetButtons).find(button => {
                return button.dataset.cols === '320' && button.dataset.rows === '40';
            });
            if (defaultPreset) defaultPreset.click();

            const displayMode = document.getElementById('displayMode');
            if (displayMode) {
                displayMode.value = 'scroll';
                displayMode.dispatchEvent(new Event('change', { bubbles: true }));
            }

            const scrollSpeed = document.getElementById('scrollSpeed');
            if (scrollSpeed) {
                scrollSpeed.value = '40';
                scrollSpeed.dispatchEvent(new Event('input', { bubbles: true }));
            }

            const fontSizeScale = document.getElementById('fontSizeScale');
            if (fontSizeScale) {
                fontSizeScale.value = '100';
                fontSizeScale.dispatchEvent(new Event('input', { bubbles: true }));
            }

            const threshold = document.getElementById('threshold');
            if (threshold) {
                threshold.value = '0.5';
                threshold.dispatchEvent(new Event('input', { bubbles: true }));
            }

            refresh();
        };

        const resetButton = aboutSection.querySelector('#v104-reset');
        if (resetButton) resetButton.addEventListener('click', reset);

        stampVersion();
        setTimeout(stampVersion, 350);
        setTimeout(stampVersion, 1200);

        const footer = document.getElementById('appVersion');
        if (footer && !footer.__v111VersionWatched) {
            footer.__v111VersionWatched = true;
            const observer = new MutationObserver(stampVersion);
            observer.observe(footer, {
                childList: true,
                characterData: true,
                subtree: true
            });
        }

        window[CONTROLLER_KEY] = {
            destroy() {
                document.removeEventListener('click', onDocumentClick);
                document.removeEventListener('keydown', onKeydown);
                closeButton.removeEventListener('click', close);

                if (pagePanel) pagePanel.style.display = pagePanelDisplay;
            }
        };
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }
})();
