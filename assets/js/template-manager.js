// template-manager.js — v1.2.0-beta
// 地区模板、地铁预设加载；未安装地区时回退到 settings.js 内置模板。
(function () {
    let currentRegion = null;
    let currentTemplates = [];
    let metroPresets = {};

    function applyRegion(regionData) {
        regionData = regionData || {};
        currentRegion = regionData.region || {};
        currentTemplates = Array.isArray(regionData.templates) ? regionData.templates : [];
        metroPresets = regionData.metro || {};

        // 地区包可选携带默认尺寸；未携带则保留当前 Panel Size 设置。
        if (currentRegion.gridCols && currentRegion.gridRows && typeof AppState !== 'undefined') {
            AppState.GRID_COLS = currentRegion.gridCols;
            AppState.GRID_ROWS = currentRegion.gridRows;
            if (typeof Renderer !== 'undefined' && Renderer.resizeCanvas) Renderer.resizeCanvas();
        }

        renderTemplateList();
    }

    function renderTemplateList() {
        const container = document.getElementById('templateList');
        if (!container) return;

        container.innerHTML = '';
        currentTemplates.forEach(text => {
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

    function getTemplates() {
        return [...currentTemplates];
    }

    function getMetroPreset(id) {
        return metroPresets[id] || null;
    }

    function getRegion() {
        return currentRegion;
    }

    window.TemplateManager = {
        applyRegion,
        getTemplates,
        getMetroPreset,
        getRegion,
        renderTemplateList
    };
})();
