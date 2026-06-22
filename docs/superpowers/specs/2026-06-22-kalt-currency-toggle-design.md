# kalt.com.my — USD/MYR Currency Toggle Design Spec

**Date:** 2026-06-22  
**Site:** https://kalt.com.my (WordPress + Elementor + WooCommerce + Stripe)  
**Implementation method:** Single Code Snippets JS snippet  

---

## Goal

Add a MYR ⇄ USD currency toggle to the site header so international customers can view prices in USD for reference. Checkout and payment remain in MYR — WooCommerce and Stripe are not affected.

---

## Scope

**In scope:**
- Homepage (cover)
- Product category pages
- Product (single) pages
- All other pages that display WooCommerce prices

**Out of scope (intentionally excluded):**
- Cart page — stays MYR to avoid confusing customers about actual charge
- Checkout page — stays MYR, same reason
- WooCommerce internals (price variables, order records, Stripe amounts)

---

## Architecture

One JavaScript snippet added via Code Snippets plugin (executed before `</body>`).

### Boot sequence

```
Page load
  ↓
Read localStorage['kalt_currency']
  ↓ (if not set)
Default to MYR
Fetch frankfurter.app for today's USD→MYR rate
Cache rate in sessionStorage['kalt_usd_rate']
  ↓
Inject toggle button into Elementor header
  ↓
If stored currency is USD → apply conversion immediately
```

### On toggle click

```
User clicks USD
  ↓
Store 'USD' in localStorage['kalt_currency']
Convert all .woocommerce-Price-amount elements:
  - Store original MYR value in data-myr attribute
  - Replace RM symbol with $
  - Replace amount with (MYR / rate), rounded to 2dp
Show disclaimer text
  ↓
User clicks MYR
  ↓
Store 'MYR' in localStorage['kalt_currency']
Restore all prices from data-myr attribute
Replace $ with RM
Hide disclaimer text
```

---

## Exchange Rate

- **Source:** `https://api.frankfurter.app/latest?from=MYR&to=USD`
- **Caching:** `sessionStorage['kalt_usd_rate']` — one API call per browser session
- **Fallback:** Hardcoded `1 MYR = 0.2247 USD` (≈ 1 USD = 4.45 MYR) if API fails or times out
- **Frequency:** Rate refreshes when user opens a new browser session (new tab or next day)
- **Configurable:** Fallback rate defined as a constant at the top of the snippet for easy manual updates

---

## Toggle Button UI

**Appearance:**
```
[ MYR | USD ]
```
- Two labels side by side in a pill-style container
- Active currency: blue background `#1a6fa8`, white text
- Inactive currency: grey text, no background
- Font size: small (13–14px), non-intrusive
- Mobile: minimum 44px touch target

**Position:** Appended to the right side of the Elementor header navigation container. Exact selector confirmed at implementation time by inspecting the live header HTML.

**Disclaimer (USD mode only):**
> *USD prices are for reference only. Checkout is in MYR.*

- Displayed directly below or beside the toggle when USD is active
- Hidden in MYR mode

---

## Price Conversion

**Target selectors:**
- `.woocommerce-Price-amount bdi` — standard WooCommerce price
- Covers: regular price, sale price (`del` / `ins`), product card prices on category pages

**Data preservation:**
- Before first conversion, store original MYR numeric value as `data-myr` on each element
- On revert to MYR, read `data-myr` and restore — avoids floating-point rounding drift from repeated conversion

**WooCommerce AJAX / variation handling:**
- `MutationObserver` watches for new price elements added to DOM after initial load (e.g., product variation selection updates price via AJAX)
- Re-applies conversion automatically if USD is active

---

## Edge Cases

| Situation | Handling |
|-----------|----------|
| API timeout / failure | Fallback to hardcoded rate; toggle works normally |
| New page load while USD selected | localStorage read on boot; USD applied immediately |
| WooCommerce AJAX price update (variations) | MutationObserver catches new elements, re-converts |
| Cart page | Conversion explicitly skipped; MYR maintained |
| Checkout page | Conversion explicitly skipped; MYR maintained |
| Non-standard price class from theme/plugin | Inspect at implementation time; add extra selectors if needed |

---

## What Is NOT Affected

- WooCommerce cart calculations ✅ safe
- WooCommerce order records ✅ safe
- Stripe payment amount ✅ safe (always MYR)
- Any backend / admin data ✅ safe
- Site PageSpeed (no new plugin added) ✅ safe

---

## Implementation Plan Input

- **Files to create/edit:** One new Code Snippets entry (JS snippet, runs in footer)
- **No new plugins required**
- **No Elementor template edits required** (button injected via JS)
- **Testing checklist:**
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
