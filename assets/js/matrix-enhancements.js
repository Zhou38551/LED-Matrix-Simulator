(() => {
    const PATCH_KEY = '__ledMatrixGlyphSamplingPatch';

    try {
        if (localStorage.getItem('ledMatrixRegion') === null) {
            localStorage.setItem('ledMatrixRegion', 'uk');
            document.documentElement.lang = 'en';
        }
    } catch (error) {
        document.documentElement.lang = 'en';
    }

    const init = () => {
        if (window[PATCH_KEY]) return;
        if (typeof Renderer === 'undefined' || typeof AppState === 'undefined') return;
        const originalBuildBitmap = Renderer.buildBitmap;

        const buildStandardBitmap = () => {
            const cleanText = AppState.text.replace(/[\r\n]+/g, '  ').trim() || ' ';
            const fontString = Renderer.getActiveFont();
            const oversample = 4;
            // Make the offscreen surface an exact integer multiple of the LED grid.
            // Independent minimum dimensions distort the grid's aspect ratio and can
            // shift/crop sampled glyph pixels on non-standard panel sizes.
            const off = document.createElement('canvas');
            off.width = AppState.GRID_COLS * oversample;
            off.height = AppState.GRID_ROWS * oversample;
            const ctx = off.getContext('2d', { willReadFrequently: true });
            if (!ctx) return;

            ctx.fillStyle = '#000';
            ctx.fillRect(0, 0, off.width, off.height);
            ctx.fillStyle = '#fff';
            ctx.textBaseline = 'middle';
            ctx.textAlign = 'center';

            const maxHeight = off.height * 0.82;
            const maxWidth = off.width * 0.95;
            const requestedScale = Number.isFinite(AppState.fontSizeScale) ? Math.max(0, AppState.fontSizeScale) : 1;
            let fontSize = maxHeight;
            let metrics;

            // Fit the unscaled glyph to both dimensions before applying user scale,
            // then fit once more so scaling cannot clip the first/last glyph pixels.
            const measure = size => {
                ctx.font = `${size}px ${fontString}`;
                return ctx.measureText(cleanText);
            };
            const bounds = value => {
                const height = (value.actualBoundingBoxAscent || 0) + (value.actualBoundingBoxDescent || 0);
                const inkWidth = (value.actualBoundingBoxLeft || 0) + (value.actualBoundingBoxRight || 0);
                return { width: Math.max(value.width || 0, inkWidth), height };
            };
            metrics = measure(fontSize);
            let ink = bounds(metrics);
            let fit = Math.min(1, maxWidth / Math.max(1, ink.width), maxHeight / Math.max(1, ink.height));
            fontSize *= fit * requestedScale;
            metrics = measure(fontSize);
            ink = bounds(metrics);
            fit = Math.min(1, maxWidth / Math.max(1, ink.width), maxHeight / Math.max(1, ink.height));
            fontSize *= fit;

            ctx.font = `${fontSize}px ${fontString}`;
            ctx.fillText(cleanText, off.width / 2, off.height / 2);

            const rgba = ctx.getImageData(0, 0, off.width, off.height).data;
            const bitmap = Array.from({ length: AppState.GRID_ROWS }, () => new Array(AppState.GRID_COLS).fill(0));
            let minCol = AppState.GRID_COLS;
            let maxCol = -1;

            // Visit every oversampled pixel in each exact 4x4 LED-cell block.
            // Taking the brightest covered subpixel preserves thin/antialiased strokes.
            for (let row = 0; row < AppState.GRID_ROWS; row++) {
                const yStart = row * oversample;
                for (let col = 0; col < AppState.GRID_COLS; col++) {
                    const xStart = col * oversample;
                    let hasInk = false;
                    for (let y = yStart; y < yStart + oversample; y++) {
                        for (let x = xStart; x < xStart + oversample; x++) {
                            const index = (y * off.width + x) * 4;
                            const brightness = (rgba[index] * 0.299 + rgba[index + 1] * 0.587 + rgba[index + 2] * 0.114) / 255;
                            if (brightness >= AppState.threshold) hasInk = true;
                        }
                    }
                    if (hasInk) {
                        bitmap[row][col] = 1;
                        minCol = Math.min(minCol, col);
                        maxCol = Math.max(maxCol, col);
                    }
                }
            }

            AppState.bitmap2D = bitmap;
            AppState.textLeftGrid = maxCol < 0 ? 0 : minCol;
            AppState.textWidthGrid = maxCol < 0 ? 1 : maxCol + 1;
            if (AppState.scrollOffset > AppState.textWidthGrid + AppState.GRID_COLS || AppState.scrollOffset < -AppState.GRID_COLS) {
                AppState.scrollOffset = -AppState.GRID_COLS;
            }
        };

        Renderer.buildBitmap = function() {
            return AppState.GRID_ROWS === 16 ? originalBuildBitmap.call(Renderer) : buildStandardBitmap();
        };
        window[PATCH_KEY] = { restore() { Renderer.buildBitmap = originalBuildBitmap; delete window[PATCH_KEY]; } };

        const releaseFooter = () => {
            const footer = document.getElementById('appVersion');
            if (!footer) return;
            const english = document.documentElement.lang === 'en';
            const text = english ? 'LED Matrix Simulator · v1.0.5-beta · Open Source' : 'LED Matrix Simulator · v1.0.5-beta · 开源项目';
            if (footer.textContent !== text) footer.textContent = text;
        };
        const footer = document.getElementById('appVersion');
        if (footer) new MutationObserver(releaseFooter).observe(footer, { childList: true, characterData: true, subtree: true });
        new MutationObserver(releaseFooter).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
        releaseFooter();

        const settingsScript = document.createElement('script');
        settingsScript.src = 'assets/js/settings.js';
        settingsScript.async = true;
        document.head.appendChild(settingsScript);
        const v105 = document.createElement('script');
        v105.src = 'assets/js/v105-features.js';
        v105.async = true;
        document.head.appendChild(v105);
        Renderer.refresh();
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
    else init();
})();
