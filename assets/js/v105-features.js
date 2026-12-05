// v105-features.js — v1.0.5-beta
// 职责：EULA 许可协议弹窗 + 地区初始化。
// 设计要点：
//  1. 单例，重复执行不会叠出第二个弹窗；
//  2. 拒绝协议不用 disabled 锁控件（那会永久禁用按钮），改成遮罩层，随时可重新查看协议；
//  3. 首次访问一定会弹出，Accept 之后记住；
//  4. 不注入任何其他脚本，避免重复执行。
(() => {
  'use strict';

  // 版本化 key：老缓存里的 true 不会把新版弹窗吞掉
  const EULA_KEY = 'ledMatrixEulaAccepted_v105';
  const REGION_KEY = 'ledMatrixRegion';
  const DEFAULT_REGION = 'uk';

  const regionConfig = {
    'china-mainland': { lang: 'zh-CN', label: 'China (Mainland)' },
    'china-hmt': { lang: 'zh-TW', label: 'China (HMT)' },
    uk: { lang: 'en', label: 'UK' },
    usa: { lang: 'en', label: 'USA' }
  };

  const EULA_TEXT = [
    'Important: this is beta preview software, for personal study and hobby use only, not for commercial production.',
    '',
    '1. License Grant',
    'You may use this LED Matrix Simulator free of charge as long as you accept all terms below.',
    'The source code is released under the MIT License. Beta builds are not recommended for any commercial or production deployment.',
    '',
    '2. User Obligations',
    '- Do not use this software to generate illegal, harmful, defamatory or offensive content.',
    '- You are fully responsible for the images and videos you export.',
    '- Do not sell, rent or monetize this software or its derivatives as a paid service.',
    '',
    '3. Disclaimer of Warranty',
    'This software is provided "as is", without warranty of any kind.',
    'The authors are not liable for any direct or indirect damage arising from your use of this software.',
    '',
    '4. Local Storage',
    'All settings and region preferences are stored locally in your browser. No data is uploaded to any server.',
    '',
    'By clicking Accept you confirm that you have read and accept the full agreement.',
    'If you choose Reject, only the static page stays visible and most interactive features are locked.'
  ].join('\n');

  const styleId = 'v105-eula-style';

  function injectStyle() {
    if (document.getElementById(styleId)) return;
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      #eulaModal{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;
        padding:16px;background:rgba(0,0,0,.82);}
      #eulaModal .eula-box{width:min(680px,100%);max-height:86vh;display:flex;flex-direction:column;
        background:#15152a;color:#e8e8f0;border:1px solid #ff4a4a;padding:20px;}
      #eulaModal .eula-box h2{margin:0 0 12px;font-size:1rem;color:#ff8c3a;}
      #eulaModal #eulaContent{flex:1;overflow:auto;white-space:pre-wrap;line-height:1.65;font-size:.82rem;
        background:#0e0e1a;padding:14px;border:1px solid #2a2a44;color:#cfcfe0;}
      #eulaModal .eula-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:16px;}
      #eulaModal .eula-actions button{padding:8px 20px;cursor:pointer;font:inherit;font-weight:700;
        background:transparent;color:#e8e8f0;border:1px solid #55556f;}
      #eulaModal .eula-actions button:hover{background:#22223c;}
      #eulaModal .eula-actions .accept{background:#ff3b3b;border-color:#ff3b3b;color:#fff;}
      #eulaModal .eula-actions .accept:hover{background:#ff5c5c;}
      #eulaLock{position:fixed;inset:0;z-index:2147482000;display:none;background:rgba(0,0,0,.55);}
      #eulaLock.active{display:flex;align-items:flex-end;justify-content:center;padding-bottom:24px;}
      #eulaLock .lock-bar{background:#15152a;border:1px solid #ff4a4a;color:#e8e8f0;padding:14px 18px;
        display:flex;align-items:center;gap:14px;font-size:.85rem;}
      #eulaLock .lock-bar button{padding:6px 14px;cursor:pointer;font:inherit;background:#ff3b3b;
        border:1px solid #ff3b3b;color:#fff;font-weight:700;}
    `;
    document.head.appendChild(style);
  }

  function buildModal() {
    const modal = document.createElement('div');
    modal.id = 'eulaModal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'End User License Agreement');
    modal.innerHTML = `
      <div class="eula-box">
        <h2>End User License Agreement</h2>
        <div id="eulaContent">${EULA_TEXT.replace(/</g, '&lt;')}</div>
        <div class="eula-actions">
          <button id="eulaReject" type="button">Reject</button>
          <button id="eulaAccept" class="accept" type="button">Accept</button>
        </div>
      </div>`;
    return modal;
  }

  function buildLock() {
    const lock = document.createElement('div');
    lock.id = 'eulaLock';
    lock.innerHTML = `
      <div class="lock-bar">
        <span>Agreement not accepted — interactive features are locked.</span>
        <button id="eulaReview" type="button">Review agreement</button>
      </div>`;
    return lock;
  }

  function init() {
    // 单例：已经存在就只做地区初始化，不再建第二个弹窗
    if (document.getElementById('eulaModal')) return;

    let savedRegion = localStorage.getItem(REGION_KEY);
    if (!regionConfig[savedRegion]) savedRegion = DEFAULT_REGION;
    window.__ledRegion = savedRegion;
    window.__ledRegionConfig = regionConfig;

    injectStyle();

    const modal = buildModal();
    const lock = buildLock();
    document.body.appendChild(modal);
    document.body.appendChild(lock);

    const showModal = () => { modal.style.display = 'flex'; };
    const hideModal = () => { modal.style.display = 'none'; };
    const applyLock = locked => { lock.classList.toggle('active', !!locked); };

    document.getElementById('eulaAccept').addEventListener('click', () => {
      try { localStorage.setItem(EULA_KEY, 'true'); } catch (_) {}
      applyLock(false);
      hideModal();
    });

    document.getElementById('eulaReject').addEventListener('click', () => {
      try { localStorage.setItem(EULA_KEY, 'false'); } catch (_) {}
      hideModal();
      applyLock(true);
    });

    document.getElementById('eulaReview').addEventListener('click', () => {
      applyLock(false);
      showModal();
    });

    // 点遮罩空白处不做关闭，协议必须明确选择
    modal.addEventListener('click', event => { if (event.target === modal) event.preventDefault(); });

    let accepted = false;
    try { accepted = localStorage.getItem(EULA_KEY) === 'true'; } catch (_) {}
    if (accepted) { hideModal(); applyLock(false); }
    else { showModal(); applyLock(false); }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
