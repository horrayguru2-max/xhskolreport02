# TheGuruboss Website Redesign — Design Spec
Date: 2026-06-20
Status: Approved

## Overview
Redesign of https://theguruboss.com/ as a single-page HTML file. Goals: premium "Clean Navy" aesthetic, SEO/GEO optimization based on June 2026 audit, MYR/USD currency toggle for international audience, all CTAs via WhatsApp, zero heavy plugins, Elementor-compatible output.

Output: one HTML file → converted to Elementor JSON after approval.

---

## Visual System

| Token | Value |
|---|---|
| Primary | `#0f1f3d` (deep navy) |
| Accent | `#2563eb` (bright blue) |
| Background A | `#ffffff` |
| Background B | `#f8f9fc` |
| Text | `#1e293b` |
| Muted | `#64748b` |
| Border | `#e2e8f0` |
| CTA | `#25D366` (WhatsApp green) |
| Font | `Inter` via Google Fonts (preconnect, display=swap) |

---

## Page Sections (top to bottom)

### S1 — Navigation
- Logo (left) + nav links (Home · Pricing · Portfolio · About · Contact)
- Right: MYR/USD pill toggle + `💬 WhatsApp Us` green button
- Sticky, white background, subtle box-shadow on scroll

### S2 — Hero
- Background: `#0f1f3d` pure CSS — no image (fixes 10.1s mobile LCP)
- Right side: lightweight SVG or WebP illustration < 50 KB
- H1 (SEO): `Web Design & Google Ads Malaysia — From RM 590`
- Subheadline: `Penang-based agency helping SMEs get found online. Fast websites, real results.`
- Two WhatsApp CTAs:
  - Primary: `💬 Chat About Web Design` → `https://wa.me/601161579394?text=Hi%2C%20I%27m%20interested%20in%20web%20design`
  - Secondary (outline): `💬 Ask About Google Ads` → `https://wa.me/601161579394?text=Hi%2C%20I%27m%20interested%20in%20Google%20Ads`

### S3 — Social Proof Bar
- Background: `#f8f9fc`
- 3 animated counters: `10+ Projects` · `10+ Happy Clients` · `3 Years Experience`
- Logo strip: Chillhub · Kalt · Ban Leng · Forbes Electronics (grayscale → color on hover)

### S4 — Services (white)
- H2: `What We Do`
- 3 cards (icon + title + 2-line description + WhatsApp CTA per card):
  1. 🌐 Web Design — Custom, mobile-first websites from RM 590
  2. 🛒 E-commerce — Online stores built for sales, from RM 5,000
  3. 📈 Google Ads — Targeted campaigns that bring real leads, from RM 500/mo
- Each card bottom: individual WhatsApp link with pre-filled message per service

### S5 — Features (`#f8f9fc`)
- H2: `Why Clients Choose TheGuruboss`
- 6 icon boxes (2-col × 3-row grid):
  1. 📱 Mobile-Responsive Design
  2. 💬 WhatsApp & Live Chat Integration
  3. 📊 Google & Facebook Analytics
  4. 🔍 SEO-Optimized Content
  5. 🔒 Secure & Scalable Infrastructure
  6. ⚡ Fast Load Speed

### S6 — Pricing (white)
- H2: `Transparent Pricing`
- Currency toggle display (shows active currency: MYR / USD)
- 3 tabs: **Web Design** · **E-commerce** · **Google Ads**
- Web Design tab:
  - Starter: RM 590 / $130 — Landing Page
  - Basic: RM 1,000 / $220 — 1-page, 5 sections ⭐ Popular
  - Standard: RM 2,500 / $550 — 5-page Corporate
- E-commerce tab:
  - Basic: RM 5,000 / $1,100 — 10 pages, 5 product uploads
- Google Ads tab:
  - Starter: RM 500/mo / $110/mo — 1 search campaign (from RM 699 / $154)
- Currency toggle implementation:
  - Pure JS, no library
  - `data-myr` + `data-usd` attributes on every price element
  - Fixed rate: 1 MYR = 0.22 USD
  - Small disclaimer: `*Approximate exchange rate`
- Each plan: `💬 WhatsApp to Order` button

### S7 — Portfolio (`#0f1f3d` dark)
- H2: `Our Work` (white text)
- CSS grid, 3-column on desktop, 2-col tablet, 1-col mobile
- 9 items: Chillhub · Forbes Electronics · C&T Firstrate · Kalt · Ban Leng · CTIT Hub · Leaking Guy · Aurum Suite · DMACE Capital
- Each card: project image (`loading="lazy"`) + name + category + `View Site` link
- Images: use live URLs from current site or placeholder if unavailable

### S8 — Google Ads Section (white)
- H2: `Grow Beyond Your Website — Google Ads Management`
- Left: description + 6 service feature points (Keyword Research · Content Strategy · A/B Testing · Campaign Optimization · Ad Copywriting · Conversion Tracking)
- Right: pricing card (RM 500/mo, WhatsApp CTA)
- CTA: `💬 Let's Talk Google Ads`

### S9 — FAQ (`#f8f9fc`) ← NEW
- H2: `Frequently Asked Questions`
- Pure CSS/JS accordion (no jQuery, no plugin)
- 8 Q&As:
  1. How much does a website cost in Malaysia?
  2. How long does it take to build a website?
  3. Do you serve clients outside Malaysia? (explains USD pricing)
  4. What is included in Google Ads management?
  5. Are your websites SEO-optimized?
  6. Do you offer website maintenance?
  7. Which areas do you serve? (Penang, Kedah, Malaysia-wide)
  8. Can I see your portfolio?
- FAQPage JSON-LD schema injected via `<script type="application/ld+json">`

### S10 — CTA Banner (`#2563eb`)
- H2: `Ready to grow your business?`
- Sub: `Chat with us on WhatsApp — no forms, no waiting.`
- Large button: `💬 Start on WhatsApp`

### S11 — Footer (`#0f1f3d`)
- Logo + tagline: `Your Web Design Guru`
- Nav links
- WhatsApp: +60 11-6157 9394
- Social icons: Facebook · Instagram · LinkedIn · XiaoHongShu
- Copyright: `© 2026 TheGuruboss. All rights reserved.`

---

## SEO / GEO Optimizations

| Item | Implementation |
|---|---|
| `<title>` | `Web Design & Google Ads Malaysia — From RM 590 \| TheGuruboss` |
| `<meta description>` | `Affordable web design in Penang & Malaysia from RM 590. Google Ads management from RM 500/mo. Fast, SEO-optimized websites for SMEs. Chat us on WhatsApp.` |
| H1 | Contains "Web Design", "Google Ads", "Malaysia", "RM 590" |
| LocalBusiness Schema | JSON-LD: name, url, telephone, address (Penang), serviceArea, priceRange |
| ProfessionalService Schema | JSON-LD: services list (Web Design, E-commerce, Google Ads) |
| WebSite Schema | JSON-LD with SearchAction |
| FAQPage Schema | JSON-LD matching S9 accordion |
| `<link rel="preconnect">` | Google Fonts preconnect (2 links) |
| Hero | Pure CSS background — no LCP-blocking image |
| All portfolio images | `loading="lazy"` + `width` + `height` attributes |
| `/llms.txt` | Comment in HTML reminding to add at domain root |
| Penang geo targeting | Subheadline + FAQ answer + LocalBusiness schema address |

---

## Currency Toggle Spec

```js
// Toggle between MYR and USD display
// All price elements: <span class="price" data-myr="590" data-usd="130">RM 590</span>
// Toggle button: id="currency-toggle", text shows active currency
// On click: iterate all .price elements, swap innerText based on active currency
// Rate: 1 MYR = 0.22 USD (fixed, shown as disclaimer)
// State: stored in data attribute on toggle button (data-active="myr")
```

---

## WhatsApp CTA Strategy

Base URL: `https://wa.me/601161579394`

| CTA Location | Pre-filled Message |
|---|---|
| Nav button | (no pre-fill, opens chat) |
| Hero — Web Design | `Hi, I'm interested in web design` |
| Hero — Google Ads | `Hi, I'm interested in Google Ads management` |
| Services — Web Design card | `Hi, I'd like to know more about web design packages` |
| Services — E-commerce card | `Hi, I'd like to know more about e-commerce development` |
| Services — Google Ads card | `Hi, I'd like to know more about Google Ads management` |
| Pricing — each plan | `Hi, I'm interested in the [Starter/Basic/Standard] package` |
| Google Ads section | `Hi, I want to discuss Google Ads for my business` |
| CTA Banner | (no pre-fill) |

---

## Elementor Conversion Plan

After HTML approval, convert to Elementor JSON:

| HTML Element | Elementor Widget |
|---|---|
| `<section>` | Section (with background settings) |
| `<h1>`, `<h2>`, `<h3>` | Heading Widget |
| `<p>` | Text Editor Widget |
| `.btn` / `<a class="cta">` | Button Widget (link = WhatsApp URL) |
| Pricing cards | Price Table Widget |
| FAQ accordion | Accordion Widget (built-in, no plugin) |
| Portfolio grid | Image Box Widget × 9 |
| Icon boxes (features) | Icon Box Widget |
| Counter (social proof) | Counter Widget |
| Tabs (pricing) | Tabs Widget |
| Currency toggle JS | Custom HTML Widget (in Nav section) |
| Logo strip | Image Widget × 4 (grayscale via CSS filter) |
| Schema JSON-LD | Custom HTML Widget (in `<head>` via Elementor Custom Code) |

---

## Performance Constraints

- No jQuery dependency (Elementor loads it, but custom code must not add another instance)
- No extra plugin beyond Elementor (no WooCommerce, no Contact Form 7, no popup builders)
- All custom JS: < 2 KB minified
- All custom CSS: < 5 KB
- Hero: zero image, pure CSS
- Google Fonts: preconnect + display=swap
- Portfolio images: lazy-loaded WebP where possible

---

## File Output

- `theguruboss-redesign.html` — standalone single-file HTML with inline CSS + JS
- Saved to: `C:\Users\ginng\OneDrive\Ginn\Freelance\TheGuruboss\`
- After approval → convert to Elementor JSON (separate task)
