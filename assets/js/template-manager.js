// template-manager.js — v1.2.0-beta
(function () {
    let currentRegion = null;
    let currentTemplates = [];
    let metroPresets = {};

    function applyRegion(regionData) {
        currentRegion = regionData.region || {};
        currentTemplates = regionData.templates || [];
        metroPresets = regionData.metro || {};

        if (typeof AppState !== 'undefined') {
            // 同步地区默认尺寸
            if (currentRegion.gridCols && currentRegion.gridRows) {
                AppState.GRID_COLS = currentRegion.gridCols;
                AppState.GRID_ROWS = currentRegion.gridRows;
            }
        }

        if (typeof Renderer !== 'undefined' && Renderer.resizeCanvas) {
            Renderer.resizeCanvas();
            Renderer.refresh();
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

    window.TemplateManager = {
        applyRegion,
        getTemplates,
        getMetroPreset,
        renderTemplateList
    };
})();
