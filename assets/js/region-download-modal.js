// region-download-modal.js — v1.2.0-beta
(function () {
    const STATE_TEXT = {
        preparing: { key: 'region.download.preparing', fallback: 'Preparing' },
        downloading: { key: 'region.download.downloading', fallback: 'Downloading' },
        installing: { key: 'region.download.installing', fallback: 'Installing' },
        completed: { key: 'region.download.completed', fallback: 'Completed' },
        failed: { key: 'region.download.failed', fallback: 'Download failed' }
    };

    const SOURCE_LABEL = {
        github: 'GitHub',
        codeberg: 'Codeberg',
        gitee: 'Gitee'
    };

    let modal = null;
    let ringFg = null;
    let ringText = null;
    let stateEl = null;
    let sourceEl = null;
    let nameEl = null;
    let cancelBtn = null;
    let onCancel = null;
    let isCancelled = false;

    function t(key, fallback) {
        if (typeof I18nManager !== 'undefined' && I18nManager.t) {
            const value = I18nManager.t(key);
            if (value && value !== key) return value;
        }
        return fallback;
    }

    function ensureModal() {
        if (modal) return;

        modal = document.createElement('div');
        modal.className = 'region-download-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.innerHTML = `
            <div class="region-download-box">
                <div class="region-download-header">
                    <h3 data-i18n="region.download.title">Download Region Pack</h3>
                    <button class="region-download-close" type="button" aria-label="Close">×</button>
                </div>
                <div class="region-download-body">
                    <div class="progress-ring-wrap">
                        <svg viewBox="0 0 100 100">
                            <circle class="progress-ring-bg" cx="50" cy="50" r="45"></circle>
                            <circle class="progress-ring-fg" cx="50" cy="50" r="45"></circle>
                        </svg>
                        <div class="progress-ring-text">0%</div>
                    </div>
                    <div class="region-status">
                        <div class="state-text">Preparing</div>
                        <div class="source-text">Source: —</div>
                        <div class="region-name"></div>
                    </div>
                </div>
                <div class="region-download-footer">
                    <button class="btn btn-cancel" type="button">Cancel</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        ringFg = modal.querySelector('.progress-ring-fg');
        ringText = modal.querySelector('.progress-ring-text');
        stateEl = modal.querySelector('.state-text');
        sourceEl = modal.querySelector('.source-text');
        nameEl = modal.querySelector('.region-name');
        cancelBtn = modal.querySelector('.btn-cancel');

        modal.querySelector('.region-download-close').addEventListener('click', close);
        cancelBtn.addEventListener('click', () => {
            isCancelled = true;
            if (typeof onCancel === 'function') onCancel();
            close();
        });
        modal.addEventListener('click', e => {
            if (e.target === modal) close();
        });
    }

    function setProgress(percent) {
        if (!ringFg) return;
        const circumference = 2 * Math.PI * 45;
        const offset = circumference * (1 - Math.min(100, Math.max(0, percent)) / 100);
        ringFg.style.strokeDashoffset = offset;
        ringText.textContent = Math.round(percent) + '%';
    }

    function setState(stateId, source) {
        if (!stateEl) return;
        const item = STATE_TEXT[stateId] || STATE_TEXT.preparing;
        stateEl.textContent = t(item.key, item.fallback);

        if (source && sourceEl) {
            const label = SOURCE_LABEL[source] || source;
            sourceEl.textContent = t('region.download.source', 'Source') + ': ' + label;
        }
    }

    function setRegionName(name) {
        if (nameEl) nameEl.textContent = name || '';
    }

    function open(regionId, regionName, cancelCallback) {
        ensureModal();
        isCancelled = false;
        onCancel = cancelCallback || null;

        setRegionName(regionName);
        setState('preparing');
        setProgress(0);
        cancelBtn.disabled = false;

        modal.classList.add('open');
        document.body.classList.add('modal-open');
    }

    function close() {
        if (!modal) return;
        modal.classList.remove('open');
        document.body.classList.remove('modal-open');
    }

    function failed(message) {
        setState('failed');
        setProgress(0);
        cancelBtn.textContent = t('region.download.retry', 'Retry');
        if (nameEl) nameEl.textContent = message || '';
    }

    function completed() {
        setState('completed');
        setProgress(100);
        cancelBtn.disabled = true;
        setTimeout(close, 800);
    }

    window.RegionDownloadModal = {
        open,
        close,
        setProgress,
        setState,
        failed,
        completed,
        isCancelled: () => isCancelled
    };
})();
