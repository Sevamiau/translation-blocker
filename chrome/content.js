// content.js — injected into every page on both Chrome and Firefox
// Blocks DOM-level and JS-level translation mechanisms

(function () {
  "use strict";

  // ── 1. Suppress the browser's built-in "Translate this page?" bar ──────────
  // Both Chrome and Firefox check the <html lang> attribute.
  // "zxx" = "no linguistic content" — tells the browser there's nothing to translate.
  const suppressTranslateBar = () => {
    const html = document.documentElement;
    if (html && !html.lang) {
      html.setAttribute("lang", "zxx");
    }
    // Chrome additionally respects this meta tag
    if (document.head && !document.querySelector('meta[name="google"][content="notranslate"]')) {
      const meta = document.createElement("meta");
      meta.name = "google";
      meta.content = "notranslate";
      document.head.appendChild(meta);
    }
  };

  suppressTranslateBar();
  document.addEventListener("DOMContentLoaded", suppressTranslateBar, { once: true });

  // ── 2. Block fetch() calls to translation APIs ────────────────────────────
  const BLOCKED_FETCH_PATTERN =
    /translate\.google|translate\.googleapis|deepl\.com|microsofttranslator|yandex.*translate|libretranslate/i;

  const _originalFetch = window.fetch;
  window.fetch = function (input, init) {
    const url =
      typeof input === "string"
        ? input
        : input instanceof Request
        ? input.url
        : String(input);
    if (BLOCKED_FETCH_PATTERN.test(url)) {
      console.warn("[Translation Blocker] Blocked fetch:", url);
      return Promise.reject(new TypeError("Translation Blocker: request blocked."));
    }
    return _originalFetch.apply(this, arguments);
  };

  // ── 3. Block XMLHttpRequest calls to translation APIs ─────────────────────
  const _OriginalXHR = window.XMLHttpRequest;
  function BlockingXHR() {
    const xhr = new _OriginalXHR();
    let _blocked = false;

    const originalOpen = xhr.open.bind(xhr);
    xhr.open = function (method, url, ...rest) {
      if (BLOCKED_FETCH_PATTERN.test(url)) {
        console.warn("[Translation Blocker] Blocked XHR:", url);
        _blocked = true;
        return;
      }
      return originalOpen(method, url, ...rest);
    };

    const originalSend = xhr.send.bind(xhr);
    xhr.send = function (...args) {
      if (_blocked) return;
      return originalSend(...args);
    };

    return xhr;
  }
  BlockingXHR.prototype = _OriginalXHR.prototype;
  window.XMLHttpRequest = BlockingXHR;

  // ── 4. Remove Google Translate injected UI elements ───────────────────────
  const GT_SELECTORS = [
    "#google_translate_element",
    ".goog-te-banner-frame",
    ".goog-te-menu-frame",
    ".goog-te-menu2",
    "#goog-gt-tt",
    ".goog-tooltip",
    ".skiptranslate",
    "iframe[src*='translate.google']",
    "iframe[src*='translate.googleapis']",
  ];

  const removeGTElements = () => {
    GT_SELECTORS.forEach((sel) => {
      document.querySelectorAll(sel).forEach((el) => {
        el.remove();
      });
    });

    // Also undo the body top margin GT adds when it shows its banner
    if (document.body && document.body.style.top) {
      document.body.style.top = "";
    }
  };

  removeGTElements();

  const observer = new MutationObserver(removeGTElements);
  const startObserver = () => {
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startObserver, { once: true });
  } else {
    startObserver();
  }

  // ── 5. Block Chrome's built-in translate API (available in some extensions) ─
  // Chrome exposes window.chrome.translate in some contexts
  try {
    if (window.chrome && window.chrome.translate) {
      Object.defineProperty(window.chrome, "translate", {
        get: () => undefined,
        configurable: false,
      });
    }
  } catch (_) {}

  // ── 6. Block the Firefox Translations WebExtension API if exposed to content ─
  try {
    if (typeof browser !== "undefined" && browser.translations) {
      Object.defineProperty(browser, "translations", {
        get: () => undefined,
        configurable: false,
      });
    }
  } catch (_) {}
})();
