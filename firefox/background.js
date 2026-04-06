// background.js
// On Firefox (MV2): uses webRequest to dynamically block translation requests.
// On Chrome (MV3):  declarativeNetRequest rules in rules.json do the network
//                   blocking; this script only handles install logging.

const BLOCKED_PATTERNS = [
  /translate\.googleapis\.com/,
  /translate\.google\.com/,
  /translation\.googleapis\.com/,
  /api\.deepl\.com/,
  /www2\.deepl\.com/,
  /api\.cognitive\.microsofttranslator\.com/,
  /api\.translator\.microsoft\.com/,
  /libretranslate\.com/,
  /translate\.yandex\.(com|net|ru)/,
  /translate\.internal\.yandex\.net/,
];

function isTranslationUrl(url) {
  return BLOCKED_PATTERNS.some((re) => re.test(url));
}

// ── Firefox MV2 path ──────────────────────────────────────────────────────────
if (
  typeof browser !== "undefined" &&
  browser.webRequest &&
  !browser._isChrome
) {
  browser.webRequest.onBeforeRequest.addListener(
    (details) => {
      if (isTranslationUrl(details.url)) {
        console.log("[Translation Blocker] Blocked:", details.url);
        return { cancel: true };
      }
    },
    { urls: ["<all_urls>"] },
    ["blocking"]
  );

  console.log("[Translation Blocker] Firefox webRequest listener active.");
}

// ── Chrome MV3 path ───────────────────────────────────────────────────────────
// Network blocking is handled by declarativeNetRequest (rules.json).
// This listener just logs when the extension is installed/updated.
if (typeof chrome !== "undefined" && chrome.runtime) {
  chrome.runtime.onInstalled.addListener((details) => {
    console.log("[Translation Blocker] Installed/updated:", details.reason);
  });
}
