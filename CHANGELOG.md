# 更新日志 | Changelog

## v1.0.5-beta（最新 / latest）

### 改动 | Changes

- 重做标准屏字形采样：6×6 超采样 + 实心像素覆盖率判定 + 单点补洞，修复中文笔画断裂、缺笔
  Reworked standard-panel glyph sampling: 6×6 supersampling, solid-pixel coverage binarization, hole closing — broken CJK strokes fixed

- 界面语言跟随地区：China Mainland 简体中文 / China (HMT) 繁體中文 / UK、USA English；首次访问默认中国大陆
  UI language now follows the selected region (zh-CN / zh-TW / en); China Mainland is the default on first visit

- “点阵样式（Panel Size）”移入设置弹窗的“基础设置”，并记住上次选择，不再每次回落默认 1280×160
  Panel Size moved into Settings → Basic settings and persisted, no longer resetting to the default 1280 × 160 on every reload

- 地区模板示例句统一为与其他示例句一致的深色描边按钮，取消白色色块
  Regional template presets restyled to match the other preset buttons, white blocks removed

- About 面板加入两位维护者链接与“查看使用协议”按钮
  About panel lists both maintainers and adds a View agreement button

- 缓存参数提升到 ?v=1.0.5e
  Asset cache-busting version bumped to ?v=1.0.5e

## v1.0.5-beta 首批修复

- EULA 弹窗单例化，拒绝协议不再禁用控件（改为遮罩提示条 + Review agreement）
  EULA modal is now a singleton; rejecting no longer disables controls (overlay notice + Review agreement instead)

- 同意标记改用版本化 key `ledMatrixEulaAccepted_v105b`
  Consent flag switched to versioned key `ledMatrixEulaAccepted_v105b`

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
  Fixed distorted (squashed) glyphs on the standard panel; offscreen sampling now keeps a square aspect ratio

- 支持两种点阵规格，图片导出，视频录制，自定义字体
  Two matrix presets, PNG export, video recording, custom font import supported
