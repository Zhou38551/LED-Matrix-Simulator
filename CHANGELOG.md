# 更新日志 | Changelog

### v1.1.2-beta

### 改动 | Changes

- 优化设置弹窗布局，将 Contact 独立标签页放置在 About 旁。
  Optimize the settings modal layout and move Contact into a separate tab next to About.
- 删除设置弹窗中的 Panel Size 区块，面板尺寸仍可在主界面调整。
  Remove the Panel Size section from the settings modal; panel sizes remain adjustable from the main interface.
- 修复广州地铁预设文字点阵侵入快车、开门标识固定区域的问题。
  Fix the bug that dot matrix text overflows into express and door indicator fixed areas in Guangzhou Metro preset.
- 修复截图、录屏导出时开门贴图、快车标识不显示的问题。
  Fix missing door indicator and express mark in image and video export.

### v1.1.1‑beta

### 改动 | Changes

- 修复广州地铁预设文字越界，文字侵入固定标识区域
  Fix text overflow into fixed indicator area on Guangzhou Metro preset
- 修复截图、录屏导出时开门贴图、快车标识不显示
  Fix missing door indicator and express mark in image and video export
- 修复切换预设时快车、开门开关状态残留、闪烁时序异常
  Fix leftover switch state and unsynchronized blink timer when switching presets
- 优化移动端设置弹窗触摸点击响应
  Improve touch responsiveness of settings panel on mobile devices
- 非广州预设自动隐藏快车、开门标识选项
  Hide express / door options automatically for non‑Guangzhou presets
- 设置面板新增 Contact 反馈入口，展示邮箱与 QQ 反馈群
  Add Contact feedback entry, display email addresses and QQ feedback group


## v1.1.0-beta

### 改动 | Changes

- 新增附属工具 converter-1.0 本地转码器，支持 MP4 / WebM / MP3 互转，网页版可在手机浏览器直接使用。
  Add auxiliary converter-1.0 transcoding tool, supports MP4 / WebM / MP3 conversion, web version available directly on mobile browsers.

- 网页版转码全程本地运算，文件不上传；默认输出 MP4，适配 iOS、鸿蒙 Next 原生播放。
  All transcoding runs locally in browser without uploading files; default output MP4 for native playback on iOS and HarmonyOS Next.

- 保留桌面 Python 版转换器，适合电脑批量处理。
  Desktop Python converter is preserved for batch processing on PC.

## v1.0.8-beta

### 改动 | Changes

- 新增广州地铁点阵预设：192 × 16（HZK16 渲染）
  Add Guangzhou Metro preset: 192 × 16 (HZK16 rendering)

- 面板设置新增“快车”开关：开启后左侧开门贴图内侧常亮显示“快车”点阵标识，不参与滚动；“快车”两字使用固化 16×32 点阵字模，运行时不再做离屏字体采样，避免笔画碎裂、两字挤窄
  Add Express toggle: when on, a fixed “Express” dot-marker stays lit inside the left door zone, excluded from scrolling. The two glyphs use a baked 16×32 bitmap (no runtime offscreen font sampling) to prevent broken strokes and cramped characters

- 面板设置新增“本侧开门”开关：开启后左右两侧最外侧固定区域叠加同一张开门标识贴图（绿色箭头 + 中英文“本侧开门 / DOORS OPEN”），CSS 闪烁，不画进点阵像素
  Add “Doors on this side” toggle: when on, the same door-open marker image overlays the outermost left and right reserved zones (green arrow + bilingual “本侧开门 / DOORS OPEN”), blinking via CSS and not drawn into the dot-matrix pixels

- 左右固定区（开门贴图区 + 快车区）与中间滚动文字完全隔离，点阵文字不穿固定区
  Fixed zones (door-image zone and Express zone) are fully separated from the middle scrolling text; dot-matrix text does not pass through them

- 左右两侧预留固定空白区域，滚动文字只在中间区域渲染
  Fixed blank reserved zones on both sides; scrolling text renders only in the middle area

- 中国大陆地区模板增加广州地铁示例文本
  Add Guangzhou Metro sample text for China(Mainland) template

## v1.0.7-beta

### 改动 | Changes
修复设置弹窗无法打开、点击失效问题 Fix settings modal cannot be opened / click failure
修复部分字符渲染残缺、显示异常 Fix broken character rendering
修复切换地区后文字模板、界面语言不实时刷新 Fix text template and UI language not updating after region switching
修复切换点阵面板尺寸后状态栏尺寸标识不同步 Fix size badge out of sync after switching panel preset
新增导出图片文件名自动附加时间和面板规格 Add timestamp and panel size to exported image filename
优化设置弹窗红点关闭按钮样式、弹窗内部排版对齐 Improve red dot close button style and layout alignment inside settings modal

## v1.0.6-beta

### 改动 | Changes
新增屏幕预设：128 × 16 杭州地铁，复用 HZK16 字模渲染逻辑
Add screen preset: 128 × 16 Hangzhou Metro, reuse HZK16 glyph rendering logic

中国大陆地区模板增加杭州地铁示例文本
Add Hangzhou Metro sample text for China(Mainland) template

## v1.0.5-beta

### 改动 | Changes
重做标准屏字形采样：6×6 超采样 + 实心像素覆盖率判定 + 单点补洞，修复中文笔画断裂、缺笔 Reworked standard-panel glyph sampling: 6×6 supersampling, solid-pixel coverage binarization, hole closing — broken CJK strokes fixed

界面语言跟随地区：China Mainland 简体中文 / China (HMT) 繁體中文 / UK、USA English；首次访问默认中国大陆 UI language now follows the selected region (zh-CN / zh-TW / en); China Mainland is the default on first visit

“点阵样式（Panel Size）”移入设置弹窗的“基础设置”，并记住上次选择，不再每次回落默认 1280×160 Panel Size moved into Settings → Basic settings and persisted, no longer resetting to the default 1280 × 160 on every reload

地区模板示例句统一为与其他示例句一致的深色描边按钮，取消白色色块 Regional template presets restyled to match the other preset buttons, white blocks removed

About 面板加入两位维护者链接与“查看使用协议”按钮 About panel lists both maintainers and adds a View agreement button

## v1.0.4-beta

### 改动 | Changes

- 将地区、重置、显示、字模渲染、导出录制和关于信息整合到设置弹窗；重置操作需二次确认。
  Consolidated region, reset, display, glyph rendering, export/recording, and about settings into the dialog; reset requires two confirmations.
- 新增亮度、网格背景、灯珠边框、安全边距、导出格式及录制帧率预设，并保存显示偏好。
  Added brightness, grid background, LED bead borders, safe margin, default export format, and recording frame-rate presets with persisted display preferences.
- 将屏幕比例/字模模式入口放入字模渲染设置，并添加仓库链接。
  Moved panel-size/sampling-mode controls into glyph rendering settings and added a repository link.
- 更新当前版本标记为 v1.0.4-beta；保留原有滚动、渲染、字体、颜色、图片导出及视频录制功能。
  Updated the current version to v1.0.4-beta while retaining existing scrolling, rendering, font, color, image-export, and video-recording features.

## v1.0.3-beta

### 改动 | Changes

- 设置弹窗右上角使用红色圆点关闭按钮，移除标题左侧的关闭符号，并保留 Esc 关闭。
  Replaced the title-side close mark with a red top-right dot button; Escape-to-close remains available.
- 设置弹窗及其内部面板改为直角，并将设置按钮移至页面头部右上角。
  Made the settings dialog and its inner panels square-cornered, and moved the Settings button to the top-right of the page header.
- 首次访问默认使用英文，已有地区偏好不变并继续通过 localStorage 保存。
  English is the default on first visit; existing region preferences are preserved and continue to be stored in localStorage.
- 更新页脚版本号；保留点阵渲染、滚动与录制、字体导入、颜色预设、多文件结构及设置持久化。
  Updated the footer version while preserving matrix rendering, scrolling and recording, font import, color presets, the multi-file structure, and settings persistence.

## v1.0.2-beta

### 改动 | Changes

- 修复 1280 × 160 标准屏字形采样中单像素笔画间断问题，并改善 HZK16 字模对齐与笔画完整性。
  Fixed single-pixel stroke gaps during 1280 × 160 standard-panel glyph sampling and improved HZK16 glyph alignment and stroke completeness.
- 新增实时字模边界预览，显示实际字模范围及安全区域。
  Added a live glyph-bounds preview showing the sampled glyph bounds and safe area.
- 新增 0–20% 安全边距设置，调整点阵文字尺寸，减少贴边裁切风险。
  Added a 0–20% safe-margin setting that scales the rasterized text to reduce edge clipping.
- 保留地区语言切换、地区设置及项目多文件结构。
  Preserved region/language switching, region settings, and the multi-file project structure.

## v1.0.1-beta

### 改动 | Changes

- 更新地区选项显示名称为 China (Mainland) 和 China (Hong Kong, Macao, Taiwan)，并保留 UK、USA；对应的简体中文、繁体中文和英文语言映射不变。
  Updated the region labels to China (Mainland) and China (Hong Kong, Macao, Taiwan), while keeping UK and USA unchanged; locale mappings remain Simplified Chinese, Traditional Chinese, and English.
- 修复地区切换的实时 DOM 文本更新，地区变更后立即生效，无需刷新页面。
  Fixed live DOM text updates when switching regions; locale changes now apply immediately without a page refresh.
- 修复动态文本监听的重复更新问题，确保观察器不产生反馈循环，并确保初始化时清理旧监听器。
  Fixed duplicate dynamic-text updates: the observer no longer creates feedback loops, and prior listeners are cleaned up during initialization.
- 保留 localStorage 地区设置持久化；未改动 main.js 点阵渲染逻辑，并保持多文件结构。
  Preserved region preference persistence in localStorage; left the matrix rendering logic in main.js unchanged and retained the multi-file structure.

## v1.0.0-beta

### 改动 | Changes

- 初始开源版本
  Initial open-source release
- 修复录制一圈无法自动停止 bug
  Fixed bug: recording would not auto-stop after one full scroll loop
- 修复静态模式后台动画循环空转
  Fixed idle background animation loop under static display mode
- 修复字号计算 Infinity 导致白屏
  Fixed white-screen crash caused by infinite font-size calculation
- 修复 HZK16 模式静态文字偏移、居中错位
  Fixed text offset / mis-centering issue for HZK16 static mode
- 切换屏幕 / 模式自动停止录制，防止流异常
  Auto-stop recording when switching panel / display mode to avoid stream exceptions
- UI 状态栏区分滚动 / 静态状态
  Status bar now distinguishes scroll / static mode
- 修复标准屏文字被压扁、离屏采样比例不一致
  Fixed distorted glyphs on the standard panel; offscreen sampling keeps the correct aspect ratio
- 支持两种点阵规格，图片导出，视频录制，自定义字体
  Two matrix presets, PNG export, video recording, and custom font import supported
