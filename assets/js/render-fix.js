// render-fix.js — 字形采样修复（v1.0.5e）
// 问题：标准屏（320×40）原来用“块内平均亮度 > 阈值”判定一个灯珠，
//       中文字形笔画细、且块内平均把边缘抗锯齿像素一起拉低，
//       导致笔画断裂、缺笔（尤其 你/好/世/界 这类斜向与细横笔画）。
// 方案：超采样 6×6 像素/灯珠，按“实心像素覆盖率”判定，并保留细笔画的兜底规则，
//       使笔画连续、又不把噪点放大。
(() => {
  'use strict';

  if (typeof Renderer === 'undefined' || typeof AppState === 'undefined') return;
  if (Renderer.__v105eRenderFixed) return;
  Renderer.__v105eRenderFixed = true;

  const ORIGINAL_BUILD = Renderer.buildBitmap;
  if (typeof ORIGINAL_BUILD !== 'function') return;

  const SS = 6;              // 超采样倍数
  const SOLID = 0.92;        // 视为“实心笔画像素”的亮度
  const THIN_PEAK = 0.75;    // 细笔画兜底：块内存在足够亮的像素
  const THIN_MIN_COVER = 0.22;

  function buildStandardBitmap() {
    const cleanText = (AppState.text || '').replace(/[\r\n]+/g, '  ').trim() || ' ';
    const cols = AppState.GRID_COLS;
    const rows = AppState.GRID_ROWS;
    if (!cols || !rows) return false;

    const fontString = typeof Renderer.getActiveFont === 'function'
      ? Renderer.getActiveFont()
      : '"Courier New", "Lucida Console", "Consolas", monospace';

    const off = document.createElement('canvas');
    off.width = cols * SS;
    off.height = rows * SS;
    const oc = off.getContext('2d', { willReadFrequently: true });
    if (!oc) return false;

    oc.fillStyle = '#000';
    oc.fillRect(0, 0, off.width, off.height);
    oc.fillStyle = '#fff';
    oc.textBaseline = 'middle';
    oc.textAlign = 'center';

    const scale = Number(AppState.fontSizeScale) || 1;
    const maxHeight = off.height * 0.82 * scale;
    const maxWidth = off.width * 0.95;

    let size = Math.max(8, maxHeight);
    oc.font = `${size}px ${fontString}`;
    let metrics = oc.measureText(cleanText);
    if (metrics && metrics.width > maxWidth) {
      size = Math.max(8, size * (maxWidth / metrics.width));
    }

    oc.font = `${size}px ${fontString}`;
    oc.fillText(cleanText, off.width / 2, off.height / 2);

    const img = oc.getImageData(0, 0, off.width, off.height);
    const px = img.data;
    const bitmap = Array.from({ length: rows }, () => new Array(cols).fill(0));
    const thr = Number(AppState.threshold) || 0.5;

    let maxCol = 0;
    let minCol = cols;

    for (let r = 0; r < rows; r++) {
      const rowBase = r * SS;
      for (let c = 0; c < cols; c++) {
        const colBase = c * SS;
        let solidCount = 0;
        let peak = 0;
        let total = 0;

        for (let y = rowBase; y < rowBase + SS; y++) {
          const rowOffset = y * off.width;
          for (let x = colBase; x < colBase + SS; x++) {
            const idx = (rowOffset + x) * 4;
            const bright = (px[idx] * 0.299 + px[idx + 1] * 0.587 + px[idx + 2] * 0.114) / 255;
            total++;
            if (bright >= SOLID) solidCount++;
            if (bright > peak) peak = bright;
          }
        }

        const coverage = total ? solidCount / total : 0;
        const on = coverage >= thr || (peak >= THIN_PEAK && coverage >= THIN_MIN_COVER);
        if (on) {
          bitmap[r][c] = 1;
          if (c > maxCol) maxCol = c;
          if (c < minCol) minCol = c;
        }
      }
    }

    // 轻度补洞：上下或左右都被点亮时补齐，消除笔画上的单点缺口
    for (let r = 1; r < rows - 1; r++) {
      for (let c = 1; c < cols - 1; c++) {
        if (bitmap[r][c]) continue;
        const up = bitmap[r - 1][c];
        const down = bitmap[r + 1][c];
        const left = bitmap[r][c - 1];
        const right = bitmap[r][c + 1];
        if ((up && down) || (left && right)) bitmap[r][c] = 1;
      }
    }

    AppState.bitmap2D = bitmap;
    AppState.textLeftGrid = minCol === cols ? 0 : minCol;
    AppState.textWidthGrid = Math.max(1, maxCol + 1);
    return true;
  }

  Renderer.buildBitmap = function (...args) {
    // 超宽屏（HZK16, 16 行）保持原有按像素采样，本来就是 1:1 锐利
    if (AppState.GRID_ROWS !== 16) {
      try {
        if (buildStandardBitmap()) return;
      } catch (error) {
        console.warn('[render-fix] 标准屏采样失败，回退原实现：', error);
      }
    }
    return ORIGINAL_BUILD.apply(Renderer, args);
  };
})();
