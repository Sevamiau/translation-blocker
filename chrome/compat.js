// compat.js — runs before all other extension scripts
// Normalises the API namespace so the rest of the code always uses `browser.*`

(function () {
  if (typeof globalThis === "undefined") {
    // very old environments — no-op
    return;
  }

  if (typeof browser === "undefined" && typeof chrome !== "undefined") {
    // Chrome/Edge: wrap chrome.* in a promise-based API that mirrors Firefox's browser.*
    globalThis.browser = {
      runtime: chrome.runtime,
      tabs: chrome.tabs,
      storage: chrome.storage,

      webRequest: chrome.webRequest || null,

      // declarativeNetRequest is Chrome MV3 only — expose as-is
      declarativeNetRequest: chrome.declarativeNetRequest || null,

      // Helper used in background.js
      _isChrome: true,
    };
  } else if (typeof browser !== "undefined") {
    globalThis.browser._isChrome = false;
  }
})();
