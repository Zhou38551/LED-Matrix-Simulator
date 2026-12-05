// settings.js — v1.0.5‑beta fixed
(() => {
    const STORAGE_KEY = 'ledMatrixSettingsV104';
    const REGION_KEY = 'ledMatrixRegion';
    const EULA_KEY = 'ledMatrixEulaAccepted';
    const CONTROLLER_KEY = '__ledMatrixSettingsV104Controller';

    const defaults = Object.freeze({
        brightness: 100,
        grid: true,
        beadBorder: true,
        safeMargin: 0,
        exportFormat: 'png',
        frameRate: 30
    });

    const regionLanguage = {
        'china-mainland': 'zh-CN',
        'china-hmt': 'zh-TW',
        'uk': 'en',
        'usa': 'en'
    };

    const regionTemplates = {
        "china-mainland": [
            "下一站：XX站",
            "本次列车开往XX方向",
            "请站稳扶好",
            "文明乘车 先下后上",
            "【杭州地铁】下一站 钱江路",
            "【杭州地铁】开往 吴山广场",
            "【杭州地铁】请小心站台空隙",
            "【杭州地铁】注意脚下安全"
        ],
        "china-hmt": [
            "下一站：XX站",
            "本班列车开往XX",
            "請小心月台空隙",
            "請讓有需要人士優先"
        ],
        "uk": [
            "Next Stop: XX Station",
            "This train is bound for XX",
            "Mind the gap",
            "Please give up your seat"
        ],
        "usa": [
            "Next Stop: XX Station",
            "This train is bound for XX",
            "Mind the gap",
            "Please yield your seat"
        ]
    };

    const styleText = `
      .v104-modal{display:none;position:fixed;inset:0;z-index:1100;padding:16px;background:rgba(0,0,0,.76);align-items:center;justify-content:center}
      .v104-modal.open{display:flex}.v104-box{width:min(620px,100%);max-height:min(90vh,850px);overflow:auto;background:var(--surface,#15152a);color:var(--text,#e8e8f0);border:1px solid var(--border,#2a2a44);box-shadow:0 18px 60px #000b;padding:20px}
      .v104-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid var(--border,#2a2a44);padding-bottom:12px;margin-bottom:12px}.v104-heading h2{font-size:1.05rem}
      .v104-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 14px}.v104-tab{border:1px solid var(--border,#2a2a44);background:transparent;color:var(--text,#e8e8f0);padding:8px 12px;cursor:pointer;font:inherit}.v104-tab[aria-selected="true"]{border-color:#ff4a4a;background:#ff4a4a22;color:#ff8c3a}
      .v104-modal .control-section{padding:12px 0;border-bottom:1px solid rgba(255,255,255,.09)}.v104-modal .control-section[hidden]{display:none!important}
      .v104-modal .section-title{font-size:.75rem;color:#d0d0e0}.v104-extra{display:flex;flex-wrap:wrap;gap:12px;margin-top:12px}.v104-extra .control-group{min-width:150px}.v104-extra input[type=checkbox]{accent-color:#ff4a4a;width:16px;height:16px}.v104-extra select,.v104-extra input[type=range]{width:100%}
      .v104-region{max-width:320px;margin-top:12px}.v104-about{line-height:1.7;color:var(--text-secondary,#999)}.v104-about a{color:#ff8c3a}.v104-actions{display:flex;justify-content:flex-end;gap:8px;padding-top:14px}
      body.modal-open{overflow:hidden}
      .eula-modal{position:fixed;inset:0;z-index:2000;background:rgba(0,0,0,0.85);display:flex;align-items:center;justify-content:center;padding:16px}
      .eula-box{width:min(720px,100%);max-height:85vh;overflow:auto;background:var(--surface);border:1px solid var(--border);padding:24px;color:var(--text)}
      .eula-content{white-space:pre-wrap;font-size:0.82rem;line-height:1.6;margin:16px 0}
      .eula-buttons{display:flex;gap:10px;justify-content:flex-end;margin-top:18px}
      @media(max-width:520px){.v104-box{padding:14px}.v104-tabs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.v104-tab{padding:8px 5px}}
    `;

    const loadPreferences = () => {
        try { return { ...defaults, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') }; }
        catch (_) { return { ...defaults }; }
    };
    const savePreferences = state => {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
        catch (error) { console.warn('[settings v1.0.5‑beta] Could not save preferences:', error); }
    };

    let currentRegionValue = null;
    function renderTemplateList(){
        const container = document.getElementById("templateList");
        if(!container || !currentRegionValue) return;
        const list = regionTemplates[currentRegionValue] || [];
        container.innerHTML = "";
        list.forEach(text => {
            const item = document.createElement("div");
            item.className = "template-item";
            item.innerText = text;
            item.onclick = () => {
                const ti = document.getElementById('textInput');
                if(!ti) return;
                ti.value = text;
                AppState.text = text;
                AppState.scrollOffset = -AppState.GRID_COLS;
                if(typeof Renderer !== 'undefined') Renderer.refresh();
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
        if(btnSet){
            btnSet.textContent = language === 'en' ? '⚙ Settings'
                : language === 'zh-TW' ? '⚙ 設定' : '⚙ 设置';
        }
    };

    const showEulaModal = async(readOnly = false)=>{
        return new Promise((resolve)=>{
            const old = document.querySelector('.eula-modal');
            if(old) old.remove();
            const modal = document.createElement('div');
            modal.className = 'eula-modal';
            fetch('EULA.md').then(r=>r.text()).then(raw=>{
                modal.innerHTML = `
                <div class="eula-box">
                    <h2>End‑User License Agreement / 最终用户使用许可协议</h2>
                    <div class="eula-content">${raw}</div>
                    <div class="eula-buttons">
                        ${readOnly
                            ? `<button class="btn btn-outline eula-close">Close</button>`
                            : `<button class="btn btn-outline eula-decline">Decline</button><button class="btn btn-primary eula-accept">Accept</button>`
                        }
                    </div>
                </div>`;
                document.body.appendChild(modal);
                if(readOnly){
                    modal.querySelector('.eula-close').onclick = ()=>{ modal.remove(); resolve(null); };
                    return;
                }
                modal.querySelector('.eula-accept').onclick = ()=>{
                    localStorage.setItem(EULA_KEY,'1');
                    modal.remove(); resolve(true);
                };
                modal.querySelector('.eula-decline').onclick = ()=>{
                    modal.remove(); resolve(false);
                };
            }).catch(()=>{
                modal.innerHTML = `<div class="eula-box"><p>Cannot load EULA.md</p><div class="eula-buttons"><button class="btn btn-outline eula-close">Close</button></div></div>`;
                document.body.appendChild(modal);
                modal.querySelector('.eula-close').onclick = ()=>modal.remove();
                resolve(null);
            });
        });
    };

    const init = async () => {
        if (window[CONTROLLER_KEY]) window[CONTROLLER_KEY].destroy();

        // EULA 首次访问校验
        const eulaAccepted = localStorage.getItem(EULA_KEY);
        if(!eulaAccepted){
            const ok = await showEulaModal(false);
            if(!ok){
                document.body.style.pointerEvents = 'none';
                return;
            }
        }

        const openButtonOriginal = document.getElementById('btnSettings') || document.getElementById('btnOpenSettings');
        const oldModal = document.getElementById('settingModal');
        if (!openButtonOriginal) return;

        const openButton = openButtonOriginal.cloneNode(true);
        openButtonOriginal.replaceWith(openButton);

        let regionSelect = null;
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
        <h2 id="settingTitle">Settings · v1.0.5‑beta</h2>
        <button class="modal-close" id="btnCloseSettings" type="button" aria-label="Close settings">×</button>
    </div>
    <nav class="v104-tabs" role="tablist" aria-label="Settings groups"></nav>
    <div class="v104-content"></div>
    <div class="v104-actions">
        <button class="btn btn-outline" id="btnCancelSettings" type="button">Close</button>
    </div>
</div>`;
        if (oldModalParent) oldModal.replaceWith(modal);
        else document.body.appendChild(modal);

        const style = document.createElement('style');
        style.id = 'settings-v105-style';
        style.textContent = styleText;
        document.head.appendChild(style);

        const content = modal.querySelector('.v104-content');
        const tabs = modal.querySelector('.v104-tabs');
        const closeButton = modal.querySelector('#btnCloseSettings');

        // ⚠️关键：不再移动页面.control‑panel进弹窗！只在弹窗内生成自己的标签内容
        const groups = [
            { id: 'basic', label: 'Basic settings' },
            { id: 'about', label: 'About' }
        ];
        const groupSections = {};
        for (const group of groups) {
            groupSections[group.id] = [];
            const tab = document.createElement('button');
            tab.type = 'button'; tab.className = 'v104-tab'; tab.role = 'tab';
            tab.id = `v104-tab-${group.id}`; tab.dataset.group = group.id; tab.textContent = group.label;
            tab.setAttribute('aria-controls', `v104-panel-${group.id}`);
            tabs.appendChild(tab);
        }

        // basic 面板（地区）
        const basicSec = document.createElement('section');
        basicSec.className = 'control-section';
        basicSec.dataset.v104Group = 'basic';
        basicSec.innerHTML = `
        <div class="section-title">Region</div>
        <div class="v104-region">
            <label for="v104-region">Region</label>
            <select id="v104-region">
                <option value="china-mainland">China (Mainland)</option>
                <option value="china-hmt">China (Hong Kong, Macao, Taiwan)</option>
                <option value="uk">United Kingdom</option>
                <option value="usa">United States</option>
            </select>
        </div>`;
        content.appendChild(basicSec);
        groupSections.basic.push(basicSec);
        regionSelect = basicSec.querySelector('#v104-region');

        // about面板
        const aboutSection = document.createElement('section');
        aboutSection.className = 'control-section v104-about';
        aboutSection.dataset.v104Group = 'about';
        aboutSection.innerHTML = `
        <div class="section-title">About this project</div>
        <p>LED Matrix Simulator · v1.0.5‑beta</p>
        <p>Open‑source LED dot‑matrix sign simulator.</p>
        <p><a href="https://github.com/Zhou38551/LED‑Matrix‑Simulator" target="_blank" rel="noopener noreferrer">View the project on GitHub</a></p>
        <div style="margin‑top:12px;display:flex;gap:8px;flex‑wrap:wrap;">
            <button class="btn btn-outline" id="v104‑eula‑view" type="button">View EULA</button>
            <button class="btn btn-outline" id="v104‑reset" type="button">Reset all settings</button>
        </div>`;
        content.appendChild(aboutSection);
        groupSections.about = [aboutSection];

        // EULA查看按钮
        aboutSection.querySelector('#v104‑eula‑view').addEventListener('click', ()=>{
            showEulaModal(true);
        });

        let preferences = { ...defaults, ...loadPreferences() };

        // 地区初始化
        try {
            const savedRegion = localStorage.getItem(REGION_KEY);
            if (savedRegion && regionSelect && regionLanguage[savedRegion]) {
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
            if (!regionSelect) return;
            currentRegionValue = regionSelect.value;
            try { localStorage.setItem(REGION_KEY, currentRegionValue); } catch (_) {}
            applyLanguage(currentRegionValue);
            renderTemplateList();
        };
        regionSelect.addEventListener('change', persistRegion);

        const activateGroup = id => {
            groups.forEach(group => {
                const active = group.id === id;
                const tab = tabs.querySelector(`[data‑group="${group.id}"]`);
                tab.setAttribute('aria‑selected', String(active)); tab.tabIndex = active ? 0 : -1;
                groupSections[group.id].forEach(sec => { sec.hidden = !active; });
            });
        };
        tabs.addEventListener('click', ev=>{
            const tab = ev.target.closest('[data‑group]');
            if(tab) activateGroup(tab.dataset.group);
        });
        tabs.addEventListener('keydown', ev=>{
            if(!['ArrowLeft','ArrowRight'].includes(ev.key)) return;
            ev.preventDefault();
            const idx = groups.findIndex(g=>tabs.querySelector(`[data‑group="${g.id}"]`)===document.activeElement);
            const nextIdx = (idx + (ev.key==='ArrowRight'?1:-1)+groups.length) % groups.length;
            const tab = tabs.querySelector(`[data‑group="${groups[nextIdx].id}"]`);
            tab.focus(); activateGroup(groups[nextIdx].id);
        });
        activateGroup('basic');

        let isOpen = false;
        const open = () => { modal.classList.add('open'); modal.setAttribute('aria‑hidden','false'); document.body.classList.add('modal‑open'); isOpen=true; tabs.querySelector('[data‑group="basic"]').focus(); };
        const close = () => { modal.classList.remove('open'); modal.setAttribute('aria‑hidden','true'); document.body.classList.remove('modal‑open'); isOpen=false; openButton.focus(); };
        openButton.addEventListener('click', open);
        closeButton.addEventListener('click', close);
        modal.querySelector('#btnCancelSettings').addEventListener('click', close);
        modal.addEventListener('click', ev=>{ if(ev.target===modal) close(); });
        const onKey = ev=>{ if(ev.key==='Escape' && isOpen) close(); };
        document.addEventListener('keydown', onKey);

        // Renderer 包装逻辑（亮度、网格、边框、安全边距、帧率、导出格式）
        const originalDraw = typeof Renderer !== 'undefined' ? Renderer.draw : null;
        if (originalDraw && !Renderer.__v105DrawWrapped) {
            Renderer.draw = function(...args) {
                const ctx = Renderer.ctx;
                const originalFillRect = ctx.fillRect;
                ctx.fillRect = function(x,y,w,h){
                    const color = String(ctx.fillStyle).toLowerCase().replace(/\s/g,'');
                    if(!preferences.grid && (color === '#111111' || color === 'rgb(17,17,17)')) return;
                    if(!preferences.beadBorder && w === AppState.SCALE‑1 && h === AppState.SCALE‑1){ w++; h++; }
                    if(color.startsWith('rgb(') && color!=='rgb(17,17,17)' && preferences.brightness!==100){
                        const ch = color.match(/[\d.]+/g);
                        if(ch && ch.length>=3){
                            const f = Number(preferences.brightness)/100;
                            ctx.fillStyle = `rgb(${Math.min(255,Math.round(+ch[0]*f))},${Math.min(255,Math.round(+ch[1]*f))},${Math.min(255,Math.round(+ch[2]*f))})`;
                        }
                    }
                    return originalFillRect.call(ctx,x,y,w,h);
                };
                try{ return originalDraw.apply(Renderer,args); }finally{ ctx.fillRect = originalFillRect; }
            };
            Renderer.__v105DrawWrapped = true;
        }

        const originalBuild = typeof Renderer !== 'undefined' ? Renderer.buildBitmap : null;
        if(originalBuild && !Renderer.__v105MarginWrapped){
            Renderer.buildBitmap = function(...args){
                const scale = AppState.fontSizeScale;
                AppState.fontSizeScale = scale * (1‑Number(preferences.safeMargin)/100);
                try{ return originalBuild.apply(Renderer,args); }finally{ AppState.fontSizeScale = scale; }
            };
            Renderer.__v105MarginWrapped = true;
        }

        if(typeof Renderer !== 'undefined' && Renderer.canvas && !Renderer.canvas.__v105CaptureWrapped){
            const origCS = Renderer.canvas.captureStream.bind(Renderer.canvas);
            Renderer.canvas.captureStream = ()=> origCS(Number(preferences.frameRate)||30);
            Renderer.canvas.__v105CaptureWrapped = true;
        }

        if(typeof Exporter !== 'undefined' && !Exporter.__v105ImageWrapped){
            Exporter.saveImage = ()=>{
                const fmt = preferences.exportFormat;
                const mime = fmt==='jpeg'?'image/jpeg':fmt==='webp'?'image/webp':'image/png';
                const a = document.createElement('a');
                a.download = `led_matrix_${Date.now()}.${fmt==='jpeg'?'jpg':fmt}`;
                a.href = Renderer.canvas.toDataURL(mime, fmt==='jpeg'?0.92:undefined);
                a.click();
                if(typeof UI!=='undefined') UI.showToast(`Image saved as ${fmt.toUpperCase()}`);
            };
            Exporter.__v105ImageWrapped = true;
        }

        const refresh = ()=>{ if(typeof Renderer!=='undefined') Renderer.refresh(); };

        // 重置全部设置
        const reset = () => {
            if(!window.confirm('Reset all settings to their defaults?')) return;
            if(!window.confirm('This resets region and display preferences. Continue?')) return;
            preferences = { ...defaults };
            savePreferences(preferences);
            regionSelect.value = 'uk';
            currentRegionValue = 'uk';
            persistRegion();

            const btns = document.querySelectorAll('.control‑section:first‑child .btn[data‑cols]');
            const defBtn = Array.from(btns).find(b=>b.dataset.cols==='320'&&b.dataset.rows==='40');
            if(defBtn) defBtn.click();

            const dm = document.getElementById('displayMode');
            if(dm){ dm.value='scroll'; dm.dispatchEvent(new Event('change',{bubbles:true})); }
            const sp = document.getElementById('scrollSpeed');
            if(sp){ sp.value='40'; sp.dispatchEvent(new Event('input',{bubbles:true})); }
            const fs = document.getElementById('fontSizeScale');
            if(fs){ fs.value='100'; fs.dispatchEvent(new Event('input',{bubbles:true})); }
            const th = document.getElementById('threshold');
            if(th){ th.value='0.5'; th.dispatchEvent(new Event('input',{bubbles:true})); }
            refresh();
        };
        aboutSection.querySelector('#v104‑reset').addEventListener('click', reset);

        window[CONTROLLER_KEY] = {
            destroy(){
                openButton.removeEventListener('click', open);
                closeButton.removeEventListener('click', close);
                document.removeEventListener('keydown', onKey);
            }
        };
    };

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
    else init();
})();
