// region-download-ui.js — v1.2.0-beta
// 地区包圆形下载进度弹窗。
(function () {
    let modal = null;
    let ring = null;
    let percentEl = null;
    let statusEl = null;
    let sourceEl = null;
    let sizeEl = null;
    let speedEl = null;
    let cancelButton = null;
    let retryButton = null;
    let closeButton = null;
    let currentCancel = null;
    let currentRetry = null;

    const RING_CIRCUMFERENCE = 2 * Math.PI * 52;

    function ensureModal() {
        if (modal) return;

        modal = document.createElement('div');
        modal.id = 'regionDownloadModal';
        modal.className = 'v104-submodal region-download-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-label', 'Download region pack');

        modal.innerHTML = `
            <div class="v104-box region-download-box">
                <div class="v104-heading">
                    <h2 id="regionDownloadTitle">Region Pack</h2>
                    <button class="modal-close" type="button" data-region-close aria-label="Close">×</button>
                </div>

                <div class="region-download-body">
                    <div class="region-ring-wrap">
                        <svg class="region-ring" viewBox="0 0 120 120" width="148" height="148" aria-hidden="true">
                            <circle class="region-ring-bg" cx="60" cy="60" r="52"></circle>
                            <circle class="region-ring-fg" cx="60" cy="60" r="52"></circle>
                        </svg>
                        <div class="region-ring-center">
                            <span class="region-percent">0%</span>
                        </div>
                    </div>

                    <div class="region-meta">
                        <div class="region-status" data-region-status>Preparing</div>
                        <div class="region-source" data-region-source></div>
                        <div class="region-size" data-region-size></div>
                        <div class="region-speed" data-region-speed></div>
                    </div>
                </div>

                <div class="v104-actions region-download-actions">
                    <button class="btn btn-outline" type="button" data-region-cancel>Cancel</button>
                    <button class="btn btn-primary" type="button" data-region-retry hidden>Retry</button>
                </div>
            </div>`;

        document.body.appendChild(modal);

        ring = modal.querySelector('.region-ring-fg');
        percentEl = modal.querySelector('.region-percent');
        statusEl = modal.querySelector('[data-region-status]');
        sourceEl = modal.querySelector('[data-region-source]');
        sizeEl = modal.querySelector('[data-region-size]');
        speedEl = modal.querySelector('[data-region-speed]');
        cancelButton = modal.querySelector('[data-region-cancel]');
        retryButton = modal.querySelector('[data-region-retry]');
        closeButton = modal.querySelector('[data-region-close]');

        ring.style.strokeDasharray = String(RING_CIRCUMFERENCE);
        ring.style.strokeDashoffset = String(RING_CIRCUMFERENCE);

        cancelButton.addEventListener('click', () => {
            if (typeof currentCancel === 'function') currentCancel();
            close();
        });

        retryButton.addEventListener('click', () => {
            if (typeof currentRetry === 'function') currentRetry();
        });

        closeButton.addEventListener('click', close);
        modal.addEventListener('click', event => {
            if (event.target === modal) close();
        });
    }

    function formatBytes(bytes) {
        if (!bytes) return '0 B';
        const units = ['B', 'KB', 'MB', 'GB'];
        let value = bytes;
        let index = 0;
        while (value >= 1024 && index < units.length - 1) {
            value /= 1024;
            index++;
        }
        return value.toFixed(index === 0 ? 0 : 1) + ' ' + units[index];
    }

    function setProgress(progress) {
        const value = Math.max(0, Math.min(100, Number(progress) || 0));
        const offset = RING_CIRCUMFERENCE * (1 - value / 100);

        if (ring) ring.style.strokeDashoffset = String(offset);
        if (percentEl) percentEl.textContent = Math.round(value) + '%';
    }

    function setStatus(text) {
        if (statusEl) statusEl.textContent = text;
    }

    function setSource(source) {
        if (sourceEl) sourceEl.textContent = source ? 'Source: ' + source : '';
    }

    function setSize(received, total) {
        if (!sizeEl) return;
        if (total) {
            sizeEl.textContent = formatBytes(received) + ' / ' + formatBytes(total);
        } else {
            sizeEl.textContent = formatBytes(received);
        }
    }

    function setSpeed(speed) {
        if (!speedEl) return;
        speedEl.textContent = speed ? formatBytes(speed) + '/s' : '';
    }

    function setRetryVisible(visible) {
        if (retryButton) retryButton.hidden = !visible;
        if (cancelButton) cancelButton.hidden = visible;
    }

    function open(options) {
        ensureModal();
        currentCancel = options.onCancel || null;
        currentRetry = options.onRetry || null;

        const title = modal.querySelector('#regionDownloadTitle');
        if (title) title.textContent = options.title || options.regionId || 'Region Pack';

        setProgress(0);
        setStatus(options.initialStatus || 'Preparing');
        setSource('');
        setSize(0, 0);
        setSpeed(0);
        setRetryVisible(false);

        modal.classList.add('open');
    }

    function update(state) {
        if (!modal || !modal.classList.contains('open')) return;

        if (typeof state.progress === 'number') setProgress(state.progress);
        if (state.message) setStatus(state.message);
        else if (state.state) setStatus(state.state);
        if (state.source) setSource(state.source);
        if (typeof state.received === 'number' || typeof state.total === 'number') {
            setSize(state.received, state.total);
        }
        if (typeof state.speed === 'number') setSpeed(state.speed);
    }

    function fail(message, retryHandler) {
        setStatus(message || 'Download failed');
        setRetryVisible(true);
        currentRetry = retryHandler || currentRetry;
    }

    function close() {
        if (modal) modal.classList.remove('open');
        currentCancel = null;
        currentRetry = null;
    }

    window.RegionDownloadUI = {
        open,
        update,
        fail,
        close,
        formatBytes
    };
})();
