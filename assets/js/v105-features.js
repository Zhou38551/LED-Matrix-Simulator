// v105-features.js - fix: do not disable settings button on reject
(() => {
  'use strict';
  const EULA_KEY = "ledMatrixEulaAccepted";
  const REGION_KEY = "ledMatrixRegion";
  const DEFAULT_REGION = "uk";

  const regionConfig = {
    "china-mainland": { lang: "zh-CN", label: "China (Mainland)" },
    "china-hmt": { lang: "zh-TW", label: "China (HMT)" },
    "uk": { lang: "en", label: "UK" },
    "usa": { lang: "en", label: "USA" }
  };

  function createEulaModal() {
    const modal = document.createElement("div");
    modal.id = "eulaModal";
    modal.style.cssText = `
      position:fixed;inset:0;background:rgba(0,0,0,0.75);
      z-index:99999;
      display:flex;align-items:center;justify-content:center;
    `;
    modal.innerHTML = `
      <div style="background:#181828;padding:24px;max-width:600px;width:90%;border-radius:8px;color:#eee;">
        <h2 style="margin:0 0 16px;">End User License Agreement</h2>
        <div id="eulaContent" style="max-height:300px;overflow:auto;margin-bottom:20px;line-height:1.6;">
          Loading EULA...
        </div>
        <div style="display:flex;gap:12px;justify-content:flex-end;">
          <button id="eulaReject" style="padding:8px 16px;cursor:pointer;">Reject</button>
          <button id="eulaAccept" style="padding:8px 16px;cursor:pointer;">Accept</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    return modal;
  }

  async function loadEulaText() {
    try {
      const res = await fetch("EULA.md");
      if (!res.ok) throw new Error("EULA not found");
      return await res.text();
    } catch (err) {
      return `
LED Matrix Simulator
Open Source License Notice

This software is open source, free to use, modify and redistribute,
please follow the license terms in repository.
      `;
    }
  }

  // 只锁定功能控件，保留设置按钮、EULA 弹窗可用
  function lockApp() {
    document.querySelectorAll("button,input,select,textarea").forEach(el => {
      if (el.id !== "settingsBtn") {
        el.disabled = true;
      }
    });
  }

  async function init() {
    let savedRegion = localStorage.getItem(REGION_KEY);
    if (!regionConfig[savedRegion]) savedRegion = DEFAULT_REGION;

    window.__ledRegion = savedRegion;
    window.__ledRegionConfig = regionConfig;

    const accepted = localStorage.getItem(EULA_KEY) === "true";
    if (!accepted) {
      const modal = createEulaModal();
      const contentEl = document.getElementById("eulaContent");
      const eulaText = await loadEulaText();
      contentEl.innerText = eulaText;

      document.getElementById("eulaAccept").addEventListener("click", () => {
        localStorage.setItem(EULA_KEY, "true");
        modal.remove();
      });
      document.getElementById("eulaReject").addEventListener("click", () => {
        lockApp();
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
