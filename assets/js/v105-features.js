// v105-features.js - fix: EULA missing + safer lock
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
      console.warn("EULA.md fetch failed, use built-in text", err);
      return `
LED Matrix Simulator
Open Source License Notice

This software is open source, free to use, modify and redistribute,
please follow the license terms in repository.
      `;
    }
  }

  // 只锁功能控件，保留设置按钮，兼容多种 id 写法
  function lockApp() {
    document.querySelectorAll("button,input,select,textarea").forEach(el => {
      const isSettingBtn = el.id === "settingsBtn" || el.dataset.role === "settings";
      if (!isSettingBtn) {
        el.disabled = true;
      }
    });
  }

  async function init() {
    console.log("v105-features init start");
    let savedRegion = localStorage.getItem(REGION_KEY);
    if (!regionConfig[savedRegion]) savedRegion = DEFAULT_REGION;

    window.__ledRegion = savedRegion;
    window.__ledRegionConfig = regionConfig;
    console.log("region set:", savedRegion);

    const accepted = localStorage.getItem(EULA_KEY) === "true";
    if (!accepted) {
      console.log("EULA not accepted, show modal");
      const modal = createEulaModal();
      const contentEl = document.getElementById("eulaContent");
      const eulaText = await loadEulaText();
      contentEl.innerText = eulaText;

      document.getElementById("eulaAccept").addEventListener("click", () => {
        localStorage.setItem(EULA_KEY, "true");
        modal.remove();
        console.log("EULA accepted");
      });
      document.getElementById("eulaReject").addEventListener("click", () => {
        lockApp();
        console.log("EULA rejected, lock features");
      });
    } else {
      console.log("EULA already accepted");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
