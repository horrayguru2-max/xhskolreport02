# kalt.com.my USD/MYR Currency Toggle — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a MYR ⇄ USD display-only currency toggle to the kalt.com.my header via a single Code Snippets JS snippet — no new plugins, WooCommerce and Stripe remain untouched.

**Architecture:** One IIFE (immediately-invoked function expression) injected into the page footer via the Code Snippets plugin. On load it fetches today's MYR→USD rate from frankfurter.app (cached in sessionStorage), injects a pill-style toggle button into the Elementor header, and converts/restores WooCommerce price elements on click. Cart and Checkout pages are explicitly skipped.

**Tech Stack:** Vanilla JS (ES5 compatible for broad browser support), WooCommerce standard DOM structure, Code Snippets plugin (WordPress), frankfurter.app free exchange rate API.

## Global Constraints

- No jQuery — use vanilla JS only (avoids conflict with WooCommerce's jQuery version)
- ES5 syntax only — no arrow functions, template literals, const/let, or optional chaining (some Malaysian mid-range Android browsers on older WebViews)
- Do not modify WooCommerce templates, PHP files, or any Elementor saved templates
- Do not touch Cart page (`/cart`) or Checkout page (`/checkout`)
- Fallback rate constant must be at the top of the snippet so it's easy to update manually
- Toggle colors must use `#1a6fa8` (kalt.com.my primary blue)

---

## Task 1: Discover the Correct Header Container Selector

**Purpose:** The JS injects the toggle button by appending it to an Elementor header container. This task identifies the right CSS selector by inspecting the live site. Without this, the button will fall back to `document.body` (not visible in header).

**Files:**
- No files created. Result (the correct selector) feeds into Task 2.

- [ ] **Step 1: Open kalt.com.my in Chrome and inspect the header**

  In Chrome: Right-click the navigation area in the header → Inspect.
  Look for the element that contains the navigation links (e.g., Home, Products, About…).

- [ ] **Step 2: Identify the best container**

  Work up the DOM tree from the nav links. Look for one of these patterns:

  | Pattern | What it looks like in DevTools |
  |---------|-------------------------------|
  | `<nav class="elementor-nav-menu ...">` | Elementor nav widget container |
  | `<div class="elementor-widget-container">` inside a nav widget | Inner widget div |
  | `<div class="elementor-container elementor-column-gap-default">` | Section-level container holding the whole header row |

  Pick the **outermost** container that holds both the logo and the nav links (so the toggle appears at the end of that row). Usually this is `.elementor-container` inside the header section.

- [ ] **Step 3: Copy the selector**

  In the Chrome Console, confirm the selector works:
  ```js
  document.querySelector('.elementor-container')
  // Should return the header row element, not null
  ```

  Note down the confirmed selector. You will replace the first entry in the `selectors` array in Task 2's snippet with this exact selector.

---

## Task 2: Write and Deploy the JS Snippet

**Purpose:** The complete implementation — rate fetch, price conversion, toggle UI, MutationObserver — as one self-contained snippet added to Code Snippets.

**Files:**
- No local file. Snippet entered directly into WordPress admin: **Snippets → Add New**.

- [ ] **Step 1: Open Code Snippets in WordPress admin**

  WordPress Admin → **Snippets → Add New**

  Fill in:
  - **Title:** `Currency Toggle — MYR/USD Display`
  - **Code type:** `JavaScript` (tab at top of code editor)
  - **Run on:** `Front-end only`
  - **Location:** `Footer` (ensure it runs after DOM is available)

- [ ] **Step 2: Paste the complete snippet**

  Copy the entire block below and paste into the code editor. **Replace `'.elementor-container'` (the first entry in the `selectors` array) with the selector you confirmed in Task 1.**

  ```javascript
  (function () {
    // ── CONFIG — edit these values if needed ────────────────────────────
    var FALLBACK_RATE = 0.2247; // 1 MYR = X USD (≈ 4.45 MYR per USD)
    var STORAGE_KEY   = 'kalt_currency';  // localStorage key
    var RATE_KEY      = 'kalt_usd_rate';  // sessionStorage key

    // ── SKIP CART AND CHECKOUT ──────────────────────────────────────────
    var path = window.location.pathname;
    if (path.indexOf('/cart') !== -1 || path.indexOf('/checkout') !== -1) return;

    var rate            = FALLBACK_RATE;
    var currentCurrency = localStorage.getItem(STORAGE_KEY) || 'MYR';

    // ── RATE FETCHER ────────────────────────────────────────────────────
    function fetchRate(callback) {
      var cached = sessionStorage.getItem(RATE_KEY);
      if (cached) { rate = parseFloat(cached); callback(); return; }
      var xhr = new XMLHttpRequest();
      xhr.open('GET', 'https://api.frankfurter.app/latest?from=MYR&to=USD', true);
      xhr.timeout = 4000;
      xhr.onload = function () {
        try {
          var data = JSON.parse(xhr.responseText);
          rate = data.rates.USD;
          sessionStorage.setItem(RATE_KEY, String(rate));
        } catch (e) { /* keep FALLBACK_RATE */ }
        callback();
      };
      xhr.onerror = xhr.ontimeout = function () { callback(); };
      xhr.send();
    }

    // ── PRICE CONVERSION ────────────────────────────────────────────────
    function convertPrices(toUSD) {
      var els = document.querySelectorAll('.woocommerce-Price-amount');
      for (var i = 0; i < els.length; i++) {
        var el  = els[i];
        var bdi = el.querySelector('bdi') || el;
        var sym = bdi.querySelector('.woocommerce-Price-currencySymbol');

        // Find the text node that holds the numeric amount
        var amountNode = null;
        for (var j = 0; j < bdi.childNodes.length; j++) {
          var n = bdi.childNodes[j];
          if (n.nodeType === 3 && n.textContent.trim().length > 0) {
            amountNode = n;
          }
        }
        if (!amountNode) continue;

        if (toUSD) {
          if (!el.hasAttribute('data-myr')) {
            var raw = amountNode.textContent.replace(/[,\s]/g, '').trim();
            el.setAttribute('data-myr', String(parseFloat(raw)));
          }
          amountNode.textContent = (parseFloat(el.getAttribute('data-myr')) * rate).toFixed(2);
          if (sym) sym.textContent = '$';
        } else {
          if (el.hasAttribute('data-myr')) {
            amountNode.textContent = parseFloat(el.getAttribute('data-myr')).toFixed(2);
            if (sym) sym.textContent = 'RM';
          }
        }
      }
    }

    // ── TOGGLE BUTTON ───────────────────────────────────────────────────
    function injectToggle() {
      var style = document.createElement('style');
      style.textContent =
        '.kalt-ct{display:inline-flex;align-items:center;gap:8px;margin-left:16px;vertical-align:middle}' +
        '.kalt-pill{display:flex;border:1.5px solid #1a6fa8;border-radius:20px;overflow:hidden;cursor:pointer;-webkit-user-select:none;user-select:none}' +
        '.kalt-pill span{padding:4px 12px;font-size:12px;font-weight:700;color:#1a6fa8;line-height:1.5;-webkit-transition:background .15s,color .15s;transition:background .15s,color .15s}' +
        '.kalt-pill span.on{background:#1a6fa8;color:#fff}' +
        '.kalt-note{font-size:11px;color:#999;display:none;white-space:nowrap}' +
        '@media(max-width:768px){.kalt-pill span{padding:8px 12px}}';
      document.head.appendChild(style);

      var wrap = document.createElement('div');
      wrap.className = 'kalt-ct';
      wrap.innerHTML =
        '<div class="kalt-pill">' +
          '<span id="kalt-myr"' + (currentCurrency === 'MYR' ? ' class="on"' : '') + '>MYR</span>' +
          '<span id="kalt-usd"' + (currentCurrency === 'USD' ? ' class="on"' : '') + '>USD</span>' +
        '</div>' +
        '<span class="kalt-note">USD for ref only. Checkout in MYR.</span>';

      // Header container selector fallback chain.
      // REPLACE the first entry with the selector confirmed in Task 1.
      var selectors = [
        '.elementor-container',              // ← replace with confirmed selector
        '.elementor-nav-menu--main',
        '.elementor-widget-nav-menu',
        '.site-header .elementor-container',
        'header .elementor-container',
        'header nav',
        'header'
      ];
      var container = null;
      for (var k = 0; k < selectors.length; k++) {
        container = document.querySelector(selectors[k]);
        if (container) break;
      }
      (container || document.body).appendChild(wrap);

      if (currentCurrency === 'USD') {
        var note = document.querySelector('.kalt-note');
        if (note) note.style.display = 'inline';
      }

      wrap.querySelector('.kalt-pill').addEventListener('click', function (e) {
        var target = e.target;
        // IE11-safe: walk up if needed
        while (target && target.tagName !== 'SPAN') target = target.parentNode;
        if (!target) return;
        setCurrency(target.id === 'kalt-myr' ? 'MYR' : 'USD');
      });
    }

    // ── SET CURRENCY ────────────────────────────────────────────────────
    function setCurrency(c) {
      currentCurrency = c;
      localStorage.setItem(STORAGE_KEY, c);
      var myrBtn = document.getElementById('kalt-myr');
      var usdBtn = document.getElementById('kalt-usd');
      var note   = document.querySelector('.kalt-note');
      if (myrBtn) myrBtn.className = c === 'MYR' ? 'on' : '';
      if (usdBtn) usdBtn.className = c === 'USD' ? 'on' : '';
      if (note)   note.style.display = c === 'USD' ? 'inline' : 'none';
      convertPrices(c === 'USD');
    }

    // ── MUTATION OBSERVER (WooCommerce AJAX / variation price updates) ──
    function watchDOM() {
      if (!window.MutationObserver) return;
      var obs = new MutationObserver(function (mutations) {
        if (currentCurrency !== 'USD') return;
        var hasNew = false;
        for (var m = 0; m < mutations.length; m++) {
          var added = mutations[m].addedNodes;
          for (var a = 0; a < added.length; a++) {
            var node = added[a];
            if (node.nodeType !== 1) continue;
            if (
              (node.classList && node.classList.contains('woocommerce-Price-amount')) ||
              (node.querySelector && node.querySelector('.woocommerce-Price-amount'))
            ) { hasNew = true; break; }
          }
          if (hasNew) break;
        }
        if (hasNew) convertPrices(true);
      });
      obs.observe(document.body, { childList: true, subtree: true });
    }

    // ── INIT ────────────────────────────────────────────────────────────
    function init() {
      fetchRate(function () {
        injectToggle();
        watchDOM();
        if (currentCurrency === 'USD') convertPrices(true);
      });
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }

  })();
  ```

- [ ] **Step 3: Save and activate**

  Click **Save Changes** at the bottom. Make sure the toggle switch at the top of the snippet is **Active**.

---

## Task 3: Test Core Conversion Flow

**Purpose:** Verify the toggle appears, prices convert correctly, and the disclaimer shows/hides.

Open kalt.com.my in a **private/incognito window** (so localStorage starts clean).

- [ ] **Test 3.1 — Toggle appears in header**

  Visit `https://kalt.com.my`. Check:
  - A `[ MYR | USD ]` pill button is visible in the header area
  - MYR is highlighted blue, USD is grey
  - If the button is not visible or is in the wrong position, open DevTools Console and run:
    ```js
    document.querySelector('.kalt-ct')
    // Should return the div. Check its parentElement to see where it was inserted.
    ```
  - If it's inserted in the wrong place, go back to Task 1, find the correct selector, and update the first entry in the `selectors` array in the snippet.

- [ ] **Test 3.2 — Homepage price conversion**

  On the homepage, note one product price (e.g., RM55.90). Click **USD**. Verify:
  - Price changes to approximately $12.57 (varies by live rate)
  - Currency symbol changes from RM to $
  - Disclaimer "USD for ref only. Checkout in MYR." appears beside the toggle
  - USD button is now blue, MYR is grey

- [ ] **Test 3.3 — Category page all cards convert**

  Visit a product category page (e.g., `/product-category/k-dry/`). Click USD. Verify:
  - Every product card price converts
  - No card is skipped

- [ ] **Test 3.4 — Single product page (including sale price)**

  Visit a product with a sale price (strikethrough original + sale price). Click USD. Verify:
  - Both the original price (inside `<del>`) and the sale price (inside `<ins>`) convert correctly
  - Click MYR — both revert to exact original RM values (no rounding drift)

- [ ] **Test 3.5 — Disclaimer visibility**

  - MYR mode: disclaimer is hidden
  - USD mode: disclaimer is visible
  - Toggle back to MYR: disclaimer hides again

---

## Task 4: Test Edge Cases

- [ ] **Test 4.1 — localStorage persistence across page navigation**

  1. On homepage, click USD
  2. Click a product in the nav → opens product page
  3. Verify: prices already show in USD without needing to click again
  4. Open DevTools Console and confirm: `localStorage.getItem('kalt_currency')` returns `"USD"`

- [ ] **Test 4.2 — Cart page stays MYR**

  With USD active, go to `/cart`. Verify:
  - No toggle button appears in the header on the cart page
  - All prices show in MYR (RM symbol)
  - DevTools Console: `window.location.pathname` contains `/cart`

- [ ] **Test 4.3 — Checkout page stays MYR**

  Add a product to cart, proceed to `/checkout`. Verify:
  - No toggle in header
  - All prices in MYR
  - Stripe payment amount shown in MYR

- [ ] **Test 4.4 — API failure fallback**

  1. Open DevTools → Network tab → Find the `frankfurter.app` request
  2. Right-click → Block request URL
  3. Open a new incognito window (fresh sessionStorage)
  4. Visit kalt.com.my, click USD
  5. Verify: prices still convert using the fallback rate (≈ 4.45 MYR per USD)
  6. Un-block the URL in DevTools afterwards

- [ ] **Test 4.5 — Product variation AJAX price update**

  On a product page with variations (color/size options if any on kalt.com.my):
  1. Set toggle to USD
  2. Select a different variation
  3. Verify: the updated price (loaded by WooCommerce AJAX) also shows in USD, not MYR

  *If kalt.com.my has no variable products, skip this test.*

- [ ] **Test 4.6 — sessionStorage rate caching**

  1. Open kalt.com.my → switch to USD
  2. Open DevTools → Application → sessionStorage → look for `kalt_usd_rate`
  3. Note the value (e.g., `0.2247`)
  4. Navigate to another page within the same tab
  5. Open Network tab — confirm NO new request to `frankfurter.app` was made (rate reused from sessionStorage)

---

## Task 5: Visual Polish and Mobile Check

- [ ] **Test 5.1 — Mobile layout**

  Open Chrome DevTools → Toggle device toolbar (Ctrl+Shift+M) → set to iPhone 12 or Galaxy S20.
  Verify:
  - Toggle button is visible in header (not hidden behind hamburger menu or off-screen)
  - Pill spans are at least 44px tall (touch target)
  - Disclaimer text does not break layout

  If the toggle is hidden inside a collapsed mobile menu, adjust placement: change the target selector in Task 1 to a container that stays visible on mobile (e.g., the top bar or below the mobile menu).

- [ ] **Test 5.2 — No layout breakage**

  On desktop: verify the header still looks correct with the toggle appended — no overflow, no wrapping issues.
  Check on: homepage, product page, category page.

- [ ] **Test 5.3 — Full checklist sign-off**

  Mark each item from the spec testing checklist:
  - [ ] Toggle appears in header on desktop and mobile
  - [ ] MYR ↔ USD conversion correct on homepage
  - [ ] MYR ↔ USD conversion correct on category page (all product cards)
  - [ ] MYR ↔ USD conversion correct on single product page (including sale price)
  - [ ] Variation price update re-converts correctly
  - [ ] localStorage persists across page navigation
  - [ ] Cart page shows MYR only
  - [ ] Checkout page shows MYR only
  - [ ] API failure fallback triggers correctly
  - [ ] Disclaimer visible in USD mode, hidden in MYR mode
  - [ ] Mobile touch target works
