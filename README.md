# Translation Blocker

A cross-browser extension that blocks all forms of translation on Chrome and Firefox.

## What it blocks

| Method | Chrome | Firefox |
|---|---|---|
| Browser "Translate this page?" bar | ✅ | ✅ |
| Google Translate (network) | ✅ declarativeNetRequest | ✅ webRequest |
| DeepL (network) | ✅ | ✅ |
| Microsoft Translator (network) | ✅ | ✅ |
| Yandex Translate (network) | ✅ | ✅ |
| LibreTranslate (network) | ✅ | ✅ |
| Google Translate DOM injection | ✅ | ✅ |
| fetch() / XHR to translation APIs | ✅ | ✅ |

---

## File structure

```
translation-blocker/
├── manifest.chrome.json     ← Chrome manifest (MV3)
├── manifest.firefox.json    ← Firefox manifest (MV2)
├── compat.js                ← Browser API shim (chrome.* → browser.*)
├── background.js            ← Background script (shared)
├── content.js               ← Content script injected in every page (shared)
├── rules.json               ← declarativeNetRequest rules for Chrome
├── popup.html               ← Toolbar popup UI
├── icon.png                 ← Extension icon
└── README.md
```

---

## Installation

### Chrome / Edge / Brave

1. Copy `manifest.chrome.json` → `manifest.json` in the folder
2. Open Chrome and go to `chrome://extensions`
3. Enable **Developer mode** (top-right toggle)
4. Click **"Load unpacked"** and select this folder

### Firefox

1. Copy `manifest.firefox.json` → `manifest.json` in the folder
2. Open Firefox and go to `about:debugging`
3. Click **"This Firefox"** → **"Load Temporary Add-on…"**
4. Select the `manifest.json` file

> **Note:** Firefox temporary add-ons are removed on browser restart.  
> To make it permanent, sign it at [addons.mozilla.org](https://addons.mozilla.org) or set  
> `xpinstall.signatures.required = false` in `about:config` (Developer/Nightly editions only).

---

## How it works

- **Chrome (MV3):** Network blocking is done via `declarativeNetRequest` rules (`rules.json`), which is the only allowed method in MV3. JS/DOM blocking is done in `content.js`.
- **Firefox (MV2):** Network blocking uses the more powerful `webRequest` API in `background.js`. JS/DOM blocking is identical via `content.js`.
- **Both:** `content.js` sets `<html lang="zxx">` and injects a `<meta name="google" content="notranslate">` tag to suppress the browser's native translate bar, and intercepts `fetch`/`XMLHttpRequest` calls to translation endpoints.
