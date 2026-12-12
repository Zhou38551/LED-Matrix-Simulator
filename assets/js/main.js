<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>LED Matrix Simulator</title>
  <link rel="stylesheet" href="assets/css/style.css?v=1.1.0">
  <link rel="stylesheet" href="assets/css/matrix-enhancements.css?v=1.1.0">
  <script>
    // 首次访问默认中国大陆（中文界面）；已有本地偏好的用户保持原地区
    try { if (!localStorage.getItem("ledMatrixRegion")) localStorage.setItem("ledMatrixRegion", "china-mainland"); } catch (e) {}
  </script>
</head>
<body>
<div class="app-container">
  <header class="header">
    <div class="header-actions">
      <button id="btnSettings" class="btn btn-outline">⚙ Settings</button>
    </div>
    <h1>LED Matrix Simulator</h1>
    <div class="subtitle">Open-source LED dot-matrix sign simulator</div>
  </header>

  <div class="led-display-wrapper">
    <div class="canvas-container">
      <canvas id="ledCanvas"></canvas>
      <div class="door-overlay" id="doorOverlay" aria-hidden="true">
        <img class="door-marker door-marker-left" id="doorMarkerLeft" src="assets/img/door-open.png" alt="本侧开门">
        <img class="door-marker door-marker-right" id="doorMarkerRight" src="assets/img/door-open.png" alt="本侧开门">
      </div>
    </div>
    <div class="info-bar">
      <span id="sizeBadge" class="size-badge"></span>
      <span><span id="totalLabel">Total:</span> <span id="totalCount">0</span> <span id="pixelsLabel">pixels</span></span>
      <span id="scrollStatus">◀ Scrolling</span>
    </div>
  </div>

  <!-- 常驻控制面板 -->
  <div class="control-panel">
    <section class="control-section" id="sectionPanel">
      <div class="section-title">📏 Panel Size</div>
      <div class="control-row">
        <button class="btn btn-outline" data-cols="320" data-rows="40" data-scale="4">1280 × 160 Standard</button>
        <button class="btn btn-outline" data-cols="96" data-rows="16" data-scale="4">384 × 16 Ultra-wide (HZK16)</button>
        <button class="btn btn-outline" data-cols="128" data-rows="16" data-scale="4">128 × 16 Hangzhou Metro (HZK16)</button>
        <button class="btn btn-outline" data-cols="192" data-rows="16" data-scale="4">192 × 16 Guangzhou Metro (HZK16)</button>
      </div>
    </section>

    <section class="control-section" id="sectionFont">
      <div class="section-title">🔤 Font & Text</div>
      <div class="control-row">
        <div class="control-group" style="flex:2">
          <label>Text</label>
          <textarea id="textInput" placeholder="Enter text..."></textarea>
        </div>
      </div>
      <div class="control-row">
        <div class="control-group">
          <label for="fontUpload">Import custom font (.ttf / .otf / .woff)</label>
          <input type="file" id="fontUpload" accept=".ttf,.otf,.woff,.woff2">
          <span id="fontStatus" style="color:#7cf;display:none;">Loaded</span>
        </div>
      </div>
      <div class="control-row preset-text-row">
        <button class="btn btn-outline preset-text" data-text="Hello World">Hello World</button>
        <button class="btn btn-outline preset-text" data-text="HELLO">HELLO</button>
        <button class="btn btn-outline preset-text" data-text="Next stop: Tech Park">Next stop: Tech Park</button>
        <button class="btn btn-outline preset-text" data-text="Like 👍">Like 👍</button>
        <span id="templateList" class="control-row"></span>
      </div>
      <div class="control-row">
        <div class="control-group">
          <label for="displayMode">Mode</label>
          <select id="displayMode">
            <option value="scroll">Scrolling</option>
            <option value="static">Static center</option>
          </select>
        </div>
        <div class="control-group" id="scrollOpts">
          <label>Scroll speed <span id="speedVal">40</span></label>
          <input id="scrollSpeed" type="range" min="5" max="120" value="40">
        </div>
        <div class="control-group">
          <label for="fontSizeScale">Scale <span id="sizeScaleVal">100</span>%</label>
          <input id="fontSizeScale" type="range" min="20" max="200" value="100">
        </div>
        <div class="control-group">
          <label for="threshold">Threshold <span id="thresholdVal">0.50</span></label>
          <input id="threshold" type="range" min="0.05" max="0.95" step="0.05" value="0.50">
        </div>
      </div>
    </section>

    <section class="control-section" id="sectionColor">
      <div class="section-title">🎨 LED Color</div>
      <div class="control-row">
        <div class="control-group">
          <label for="ledColor">Custom</label>
          <input id="ledColor" type="color" value="#ff3333">
        </div>
        <div class="control-group">
          <label id="presetsLabel">Presets</label>
          <div class="color-presets">
            <div class="color-preset active" data-color="#ff3333" style="background:#ff3333"></div>
            <div class="color-preset" data-color="#ffaa00" style="background:#ffaa00"></div>
            <div class="color-preset" data-color="#33ff33" style="background:#33ff33"></div>
            <div class="color-preset" data-color="#33aaff" style="background:#33aaff"></div>
            <div class="color-preset" data-color="#ff33aa" style="background:#ff33aa"></div>
            <div class="color-preset" data-color="#ffffff" style="background:#ffffff"></div>
          </div>
        </div>
      </div>
    </section>

    <section class="control-section" id="sectionExport">
      <div class="section-title">🎬 Controls & Export</div>
      <div class="control-row">
        <button id="btnReplay" class="btn btn-replay">🔄 Replay</button>
        <button id="btnSaveImg" class="btn btn-primary">📸 Save Image</button>
        <button id="btnRecord" class="btn btn-rec">🔴 Record Video</button>
      </div>
    </section>
  </div>

  <footer class="app-footer" id="appVersion">
    LED Matrix Simulator · v1.1.0-beta · Open Source · Maintained by Zhou38551 & KultaLoisto763
  </footer>
</div>

<div class="toast" id="toast"></div>

<script defer src="assets/js/main.js?v=1.1.0"></script>
<script defer src="assets/js/render-fix.js?v=1.1.0"></script>
<script defer src="assets/js/settings.js?v=1.1.0"></script>
<script defer src="assets/js/v105-features.js?v=1.1.0"></script>
<script defer src="assets/js/v105e-ui.js?v=1.1.0"></script>

</body>
</html>
