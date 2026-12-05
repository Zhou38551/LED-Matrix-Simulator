// v105‑features.js v1.0.5‑beta final fix
(() => {
  'use strict';
  const EULA_KEY = "ledMatrixEulaAccepted";
  const REGION_KEY = "ledMatrixRegion";
  const DEFAULT_REGION = "uk";

  const regionConfig = {
    "china-mainland": { lang: "zh‑CN", label: "China (Mainland)" },
    "china‑hmt": { lang: "zh‑TW", label: "China (HMT)" },
    "uk": { lang: "en", label: "UK" },
    "usa": { lang: "en", label: "USA" }
  };

  function createEulaModal() {
    const modal = document.createElement("div");
    modal.id = "eulaModal";
    modal.style.cssText = `
      position:fixed;inset:0;background:rgba(0,0,0,0.75);
      z‑index:99999;
      display:flex;align‑items:center;justify‑content:center;
      pointer‑events:auto;
    `;
    modal.innerHTML = `
      <div style="background:#181828;padding:24px;max‑width:600px;width:90%;border‑radius:8px;color:#eee;">
        <h2 style="margin:0 0 16px;">End User License Agreement</h2>
        <div id="eulaContent" style="max‑height:300px;overflow:auto;margin‑bottom:20px;line‑height:1.6;">
⚠️Important: This is beta preview software for personal study and hobby demonstration only, NOT for official commercial production.

1. License Grant
You may use this LED‑Matrix‑Simulator free‑of‑charge provided you fully accept all terms of this agreement.
Source code is licensed under MIT License. Beta releases are NOT recommended for any commercial or production‑grade deployment.

2. User Obligations
‑ Do NOT use this software to generate illegal, harmful, defamatory or offensive content.
‑ You take full responsibility for all images and video outputs you generate.
‑ Do NOT sell, rent or monetize this software or its derivative works as paid service.

3. Disclaimer of Warranty
This software is provided "as‑is" without warranty of any kind.
Authors shall not be liable for any direct or indirect damages arising out of your use of this software.

4. Local‑Storage Data
All settings and region preferences are stored locally inside your browser; NO data will be uploaded to remote servers.

Clicking Accept means you have read and accept the full agreement.
If you select Decline, you may only view static page; most interactive features will be locked.
        </div>
        <div style="display:flex;gap:12px;justify‑content:flex‑end;">
          <button id="eulaReject" style="padding:8px 16px;cursor:pointer;">Reject</button>
          <button id="eulaAccept" style="padding:8px 16px;cursor:pointer;">Accept</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    return modal;
  }

  // 修复：HTML按钮id是 btnSettings，不是 settingsBtn
  function lockApp() {
    document.querySelectorAll("button,input,select,textarea").forEach(el => {
      if (el.id !== "btnSettings") {
        el.disabled = true;
      }
    });
  }

  function init() {
    let savedRegion = localStorage.getItem(REGION_KEY);
    if (!regionConfig[savedRegion]) savedRegion = DEFAULT_REGION;
    window.__ledRegion = savedRegion;
    window.__ledRegionConfig = regionConfig;

    const accepted = localStorage.getItem(EULA_KEY) === "true";
    if (!accepted) {
      const modal = createEulaModal();
      document.getElementById("eulaAccept").onclick = () => {
        localStorage.setItem(EULA_KEY, "true");
        modal.remove();
      };
      document.getElementById("eulaReject").onclick = () => {
        lockApp();
      };
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
