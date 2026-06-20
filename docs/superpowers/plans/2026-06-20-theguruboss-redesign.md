# TheGuruboss Website Redesign — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a single clean HTML file for theguruboss.com redesign — Clean Navy aesthetic, SEO/GEO-optimized, MYR/USD toggle, WhatsApp-only CTAs, Elementor-ready.

**Architecture:** One self-contained HTML file with inline `<style>` and inline `<script>`. No external JS libraries. Google Fonts loaded via preconnect. All interactivity (tabs, accordion, currency toggle, sticky nav) implemented in < 2 KB of vanilla JS. Schema JSON-LD injected in `<head>`.

**Tech Stack:** HTML5, CSS custom properties, vanilla JavaScript (ES6), Google Fonts (Inter), WhatsApp deep links.

## Global Constraints

- Output file: `C:\Users\ginng\OneDrive\Ginn\Freelance\TheGuruboss\theguruboss-redesign.html`
- No external JS libraries (no jQuery, no Vue, no Alpine)
- Google Fonts: preconnect + `display=swap` only
- All CTAs: WhatsApp `https://wa.me/601161579394` with URL-encoded pre-fill
- WhatsApp number: `601161579394` (no spaces, no +)
- Currency: MYR default, USD toggle at fixed rate 1 MYR = 0.22 USD
- All portfolio images: `loading="lazy"` + explicit `width` + `height`
- Hero: pure CSS background — zero images in above-the-fold
- Custom JS total: < 2 KB; custom CSS total: < 8 KB
- Colors: Primary `#0f1f3d`, Accent `#2563eb`, CTA `#25D366`, BG-A `#ffffff`, BG-B `#f8f9fc`, Text `#1e293b`, Muted `#64748b`
- Font: Inter (weights 400, 500, 600, 700)
- Stats: 10+ Projects · 10+ Happy Clients · 3 Years Experience

---

## File Map

| File | Action | Responsibility |
|---|---|---|
| `C:\Users\ginng\OneDrive\Ginn\Freelance\TheGuruboss\theguruboss-redesign.html` | CREATE | Complete single-file output |

---

### Task 1: HTML Skeleton, CSS Variables, Typography, Navigation

**Files:**
- Create: `C:\Users\ginng\OneDrive\Ginn\Freelance\TheGuruboss\theguruboss-redesign.html`

**Produces:** Base file with `<head>` (meta, fonts, schema stubs), CSS reset + variables + typography, sticky navigation with logo + links + currency toggle + WhatsApp button.

- [ ] **Step 1: Create the file with `<head>` and global CSS**

Create the file with the following content (this is the full skeleton that all later tasks will append into):

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Web Design & Google Ads Malaysia — From RM 590 | TheGuruboss</title>
  <meta name="description" content="Affordable web design in Penang & Malaysia from RM 590. Google Ads management from RM 500/mo. Fast, SEO-optimized websites for SMEs. Chat us on WhatsApp.">
  <meta property="og:title" content="Web Design & Google Ads Malaysia — From RM 590 | TheGuruboss">
  <meta property="og:description" content="Affordable web design in Penang & Malaysia from RM 590. Google Ads management from RM 500/mo.">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://theguruboss.com/">

  <!-- Google Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">

  <!-- Schema JSON-LD (filled in Task 7) -->
  <script type="application/ld+json" id="schema-localbusiness"></script>
  <script type="application/ld+json" id="schema-faq"></script>
  <script type="application/ld+json" id="schema-website"></script>

  <style>
    /* === RESET & BASE === */
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html { scroll-behavior: smooth; }
    body {
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      font-size: 16px;
      line-height: 1.6;
      color: #1e293b;
      background: #ffffff;
    }
    img { max-width: 100%; height: auto; display: block; }
    a { color: inherit; text-decoration: none; }

    /* === CSS VARIABLES === */
    :root {
      --primary: #0f1f3d;
      --accent: #2563eb;
      --cta: #25D366;
      --cta-hover: #1ea952;
      --bg-a: #ffffff;
      --bg-b: #f8f9fc;
      --text: #1e293b;
      --muted: #64748b;
      --border: #e2e8f0;
      --radius: 12px;
      --shadow: 0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.06);
      --shadow-md: 0 4px 6px rgba(0,0,0,0.07), 0 2px 4px rgba(0,0,0,0.06);
    }

    /* === LAYOUT === */
    .container { max-width: 1100px; margin: 0 auto; padding: 0 24px; }
    section { padding: 80px 0; }
    .section-label {
      font-size: 13px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: var(--accent);
      margin-bottom: 12px;
    }
    .section-title {
      font-size: clamp(28px, 4vw, 42px);
      font-weight: 700;
      color: var(--primary);
      line-height: 1.2;
      margin-bottom: 16px;
    }
    .section-sub {
      font-size: 17px;
      color: var(--muted);
      max-width: 600px;
      margin-bottom: 48px;
    }
    .text-center { text-align: center; }
    .text-center .section-sub { margin-left: auto; margin-right: auto; }

    /* === BUTTONS === */
    .btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 14px 28px;
      border-radius: 8px;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
      border: none;
      text-decoration: none;
      white-space: nowrap;
    }
    .btn-wa {
      background: var(--cta);
      color: #ffffff;
    }
    .btn-wa:hover { background: var(--cta-hover); transform: translateY(-1px); box-shadow: var(--shadow-md); }
    .btn-outline {
      background: transparent;
      color: #ffffff;
      border: 2px solid rgba(255,255,255,0.5);
    }
    .btn-outline:hover { border-color: #ffffff; background: rgba(255,255,255,0.1); }
    .btn-primary {
      background: var(--accent);
      color: #ffffff;
    }
    .btn-primary:hover { background: #1d4ed8; transform: translateY(-1px); }
    .btn-sm { padding: 10px 20px; font-size: 14px; }

    /* === NAV === */
    .nav {
      position: sticky;
      top: 0;
      z-index: 100;
      background: #ffffff;
      border-bottom: 1px solid var(--border);
      transition: box-shadow 0.2s;
    }
    .nav.scrolled { box-shadow: var(--shadow-md); }
    .nav-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 68px;
      gap: 24px;
    }
    .nav-logo {
      font-size: 20px;
      font-weight: 700;
      color: var(--primary);
      flex-shrink: 0;
    }
    .nav-logo span { color: var(--accent); }
    .nav-links {
      display: flex;
      align-items: center;
      gap: 32px;
      list-style: none;
    }
    .nav-links a {
      font-size: 14px;
      font-weight: 500;
      color: var(--muted);
      transition: color 0.2s;
    }
    .nav-links a:hover { color: var(--primary); }
    .nav-right {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-shrink: 0;
    }

    /* Currency Toggle */
    .currency-toggle {
      display: flex;
      align-items: center;
      background: var(--bg-b);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 3px;
      gap: 2px;
    }
    .currency-toggle button {
      background: none;
      border: none;
      padding: 4px 12px;
      border-radius: 16px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      color: var(--muted);
      transition: all 0.2s;
    }
    .currency-toggle button.active {
      background: var(--primary);
      color: #ffffff;
    }

    /* Mobile nav toggle */
    .nav-hamburger {
      display: none;
      flex-direction: column;
      gap: 5px;
      cursor: pointer;
      padding: 4px;
      background: none;
      border: none;
    }
    .nav-hamburger span {
      width: 22px;
      height: 2px;
      background: var(--primary);
      border-radius: 2px;
      transition: all 0.2s;
    }

    /* === RESPONSIVE BASE === */
    @media (max-width: 768px) {
      section { padding: 56px 0; }
      .nav-links { display: none; }
      .nav-hamburger { display: flex; }
      .nav-links.open {
        display: flex;
        flex-direction: column;
        position: absolute;
        top: 68px;
        left: 0;
        right: 0;
        background: #fff;
        border-bottom: 1px solid var(--border);
        padding: 16px 24px;
        gap: 16px;
        box-shadow: var(--shadow-md);
      }
    }
    @media (max-width: 480px) {
      .btn { padding: 12px 20px; font-size: 14px; }
    }
  </style>
</head>
<body>
```

- [ ] **Step 2: Add the Navigation HTML (inside `<body>`)**

```html
<!-- NAVIGATION -->
<nav class="nav" id="main-nav">
  <div class="container">
    <div class="nav-inner">
      <a href="#" class="nav-logo">Guru<span>Boss</span></a>
      <ul class="nav-links" id="nav-links">
        <li><a href="#services">Services</a></li>
        <li><a href="#pricing">Pricing</a></li>
        <li><a href="#portfolio">Portfolio</a></li>
        <li><a href="#google-ads">Google Ads</a></li>
        <li><a href="#faq">FAQ</a></li>
      </ul>
      <div class="nav-right">
        <div class="currency-toggle" role="group" aria-label="Currency selector">
          <button class="active" id="btn-myr" onclick="setCurrency('myr')" aria-pressed="true">MYR</button>
          <button id="btn-usd" onclick="setCurrency('usd')" aria-pressed="false">USD</button>
        </div>
        <a href="https://wa.me/601161579394" target="_blank" rel="noopener" class="btn btn-wa btn-sm" aria-label="Chat on WhatsApp">
          💬 WhatsApp Us
        </a>
        <button class="nav-hamburger" id="nav-hamburger" aria-label="Toggle menu" onclick="toggleNav()">
          <span></span><span></span><span></span>
        </button>
      </div>
    </div>
  </div>
</nav>
```

- [ ] **Step 3: Verify in browser**

Open the HTML file in a browser. Verify:
- Nav renders with logo, links, MYR/USD toggle, WhatsApp button
- Nav is sticky (scroll down on a longer page)
- No console errors
- On mobile (<768px): hamburger shows, links hide

- [ ] **Step 4: Commit**

```bash
git add "C:\Users\ginng\OneDrive\Ginn\Freelance\TheGuruboss\theguruboss-redesign.html"
git commit -m "feat: theguruboss HTML skeleton — nav, CSS variables, typography"
```

---

### Task 2: Hero Section + Social Proof Bar

**Files:**
- Modify: `theguruboss-redesign.html` — append hero + social proof HTML into `<body>`, append CSS into `<style>`

**Produces:** Hero section (pure CSS background, H1, subheadline, 2 WhatsApp CTAs), Social Proof bar (3 counters + logo strip).

- [ ] **Step 1: Add Hero CSS to the `<style>` block**

```css
/* === HERO === */
.hero {
  background: var(--primary);
  padding: 100px 0 80px;
  overflow: hidden;
  position: relative;
}
.hero::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -10%;
  width: 600px;
  height: 600px;
  background: radial-gradient(circle, rgba(37,99,235,0.15) 0%, transparent 70%);
  pointer-events: none;
}
.hero-inner {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 64px;
  align-items: center;
}
.hero-eyebrow {
  display: inline-block;
  background: rgba(37,99,235,0.2);
  color: #93c5fd;
  font-size: 13px;
  font-weight: 600;
  padding: 6px 14px;
  border-radius: 20px;
  margin-bottom: 20px;
  letter-spacing: 0.05em;
}
.hero h1 {
  font-size: clamp(32px, 4.5vw, 52px);
  font-weight: 700;
  color: #ffffff;
  line-height: 1.15;
  margin-bottom: 20px;
}
.hero h1 em {
  font-style: normal;
  color: #60a5fa;
}
.hero-sub {
  font-size: 18px;
  color: #94a3b8;
  line-height: 1.7;
  margin-bottom: 36px;
  max-width: 480px;
}
.hero-ctas {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
.hero-visual {
  display: flex;
  justify-content: center;
  align-items: center;
}
.hero-graphic {
  width: 100%;
  max-width: 420px;
  aspect-ratio: 1;
  background: rgba(37,99,235,0.1);
  border-radius: 24px;
  border: 1px solid rgba(37,99,235,0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 96px;
}

/* === SOCIAL PROOF === */
.social-proof {
  background: var(--bg-b);
  padding: 48px 0;
  border-bottom: 1px solid var(--border);
}
.stats-row {
  display: flex;
  justify-content: center;
  gap: 64px;
  margin-bottom: 40px;
  flex-wrap: wrap;
}
.stat-item { text-align: center; }
.stat-number {
  font-size: 42px;
  font-weight: 700;
  color: var(--primary);
  line-height: 1;
  margin-bottom: 6px;
}
.stat-label { font-size: 14px; color: var(--muted); font-weight: 500; }
.logo-strip {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 40px;
  flex-wrap: wrap;
}
.logo-strip-label {
  font-size: 13px;
  color: var(--muted);
  font-weight: 500;
  text-align: center;
  margin-bottom: 20px;
}
.client-logo {
  font-size: 14px;
  font-weight: 600;
  color: #94a3b8;
  padding: 8px 16px;
  border: 1px solid var(--border);
  border-radius: 8px;
  transition: all 0.2s;
}
.client-logo:hover { color: var(--primary); border-color: var(--accent); }

@media (max-width: 768px) {
  .hero-inner { grid-template-columns: 1fr; gap: 40px; }
  .hero-visual { display: none; }
  .stats-row { gap: 32px; }
  .stat-number { font-size: 32px; }
}
```

- [ ] **Step 2: Add Hero + Social Proof HTML after the `</nav>` tag**

```html
<!-- HERO -->
<section class="hero" id="home">
  <div class="container">
    <div class="hero-inner">
      <div class="hero-content">
        <span class="hero-eyebrow">🇲🇾 Penang, Malaysia</span>
        <h1>Web Design &amp; Google Ads Malaysia —<br><em>From RM 590</em></h1>
        <p class="hero-sub">Helping Malaysian SMEs get found online. Fast, SEO-optimized websites and results-driven Google Ads campaigns — no contracts, no fluff.</p>
        <div class="hero-ctas">
          <a href="https://wa.me/601161579394?text=Hi%2C%20I%27m%20interested%20in%20web%20design" target="_blank" rel="noopener" class="btn btn-wa">
            💬 Chat About Web Design
          </a>
          <a href="https://wa.me/601161579394?text=Hi%2C%20I%27m%20interested%20in%20Google%20Ads%20management" target="_blank" rel="noopener" class="btn btn-outline">
            💬 Ask About Google Ads
          </a>
        </div>
      </div>
      <div class="hero-visual">
        <div class="hero-graphic">🌐</div>
      </div>
    </div>
  </div>
</section>

<!-- SOCIAL PROOF -->
<div class="social-proof">
  <div class="container">
    <div class="stats-row">
      <div class="stat-item">
        <div class="stat-number">10+</div>
        <div class="stat-label">Projects Completed</div>
      </div>
      <div class="stat-item">
        <div class="stat-number">10+</div>
        <div class="stat-label">Happy Clients</div>
      </div>
      <div class="stat-item">
        <div class="stat-number">3</div>
        <div class="stat-label">Years Experience</div>
      </div>
    </div>
    <p class="logo-strip-label">Trusted by businesses across Malaysia</p>
    <div class="logo-strip">
      <span class="client-logo">Chillhub</span>
      <span class="client-logo">Kalt</span>
      <span class="client-logo">Ban Leng Air Cond</span>
      <span class="client-logo">Forbes Electronics</span>
    </div>
  </div>
</div>
```

- [ ] **Step 3: Verify in browser**

Check:
- Hero shows deep navy background (no image)
- H1 has blue `em` text for "From RM 590"
- Both WhatsApp buttons render in green
- Social proof bar shows 10+, 10+, 3
- Logo strip shows 4 client name chips

- [ ] **Step 4: Commit**

```bash
git add "C:\Users\ginng\OneDrive\Ginn\Freelance\TheGuruboss\theguruboss-redesign.html"
git commit -m "feat: add hero section and social proof bar"
```

---

### Task 3: Services Section + Features Section

**Files:**
- Modify: `theguruboss-redesign.html` — append CSS + HTML for services and features

**Produces:** 3-card services section (each with its own WhatsApp CTA), 6-item feature grid.

- [ ] **Step 1: Add Services + Features CSS**

```css
/* === SERVICES === */
.services { background: var(--bg-a); }
.cards-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}
.card {
  background: var(--bg-b);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 32px;
  transition: all 0.25s;
  display: flex;
  flex-direction: column;
}
.card:hover {
  border-color: var(--accent);
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}
.card-icon { font-size: 36px; margin-bottom: 16px; }
.card-title {
  font-size: 20px;
  font-weight: 700;
  color: var(--primary);
  margin-bottom: 10px;
}
.card-text { font-size: 15px; color: var(--muted); line-height: 1.6; margin-bottom: 24px; flex-grow: 1; }
.card .btn { align-self: flex-start; }

/* === FEATURES === */
.features { background: var(--bg-b); }
.features-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}
.feature-item {
  background: var(--bg-a);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 28px 24px;
  transition: border-color 0.2s;
}
.feature-item:hover { border-color: var(--accent); }
.feature-icon { font-size: 28px; margin-bottom: 12px; }
.feature-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--primary);
  margin-bottom: 8px;
}
.feature-text { font-size: 14px; color: var(--muted); line-height: 1.5; }

@media (max-width: 900px) {
  .cards-grid { grid-template-columns: 1fr 1fr; }
  .features-grid { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 600px) {
  .cards-grid { grid-template-columns: 1fr; }
  .features-grid { grid-template-columns: 1fr; }
}
```

- [ ] **Step 2: Add Services + Features HTML**

```html
<!-- SERVICES -->
<section class="services" id="services">
  <div class="container">
    <div class="text-center">
      <p class="section-label">What We Do</p>
      <h2 class="section-title">Services Built for Malaysian SMEs</h2>
      <p class="section-sub">From your first website to running Google Ads that actually convert — we handle the digital side so you can focus on your business.</p>
    </div>
    <div class="cards-grid">
      <div class="card">
        <div class="card-icon">🌐</div>
        <div class="card-title">Web Design</div>
        <p class="card-text">Custom, mobile-first websites designed to convert visitors into customers. Fast load speed, SEO-ready, and built to represent your brand professionally — from RM 590.</p>
        <a href="https://wa.me/601161579394?text=Hi%2C%20I%27d%20like%20to%20know%20more%20about%20web%20design%20packages" target="_blank" rel="noopener" class="btn btn-wa btn-sm">💬 Ask About Web Design</a>
      </div>
      <div class="card">
        <div class="card-icon">🛒</div>
        <div class="card-title">E-commerce</div>
        <p class="card-text">Online stores built for sales, not just looks. Product listings, secure checkout, and mobile-optimized shopping experience — so you can sell 24/7, from RM 5,000.</p>
        <a href="https://wa.me/601161579394?text=Hi%2C%20I%27d%20like%20to%20know%20more%20about%20e-commerce%20development" target="_blank" rel="noopener" class="btn btn-wa btn-sm">💬 Ask About E-commerce</a>
      </div>
      <div class="card">
        <div class="card-icon">📈</div>
        <div class="card-title">Google Ads</div>
        <p class="card-text">Targeted Google Ads campaigns that bring real leads, not just clicks. Keyword research, ad copywriting, and ongoing optimization — from RM 500/month.</p>
        <a href="https://wa.me/601161579394?text=Hi%2C%20I%27d%20like%20to%20know%20more%20about%20Google%20Ads%20management" target="_blank" rel="noopener" class="btn btn-wa btn-sm">💬 Ask About Google Ads</a>
      </div>
    </div>
  </div>
</section>

<!-- FEATURES -->
<section class="features" id="features">
  <div class="container">
    <div class="text-center">
      <p class="section-label">Why Choose Us</p>
      <h2 class="section-title">What Every Project Includes</h2>
      <p class="section-sub">Built-in features that give your business a competitive edge — no add-on fees, no surprises.</p>
    </div>
    <div class="features-grid">
      <div class="feature-item">
        <div class="feature-icon">📱</div>
        <div class="feature-title">Mobile-Responsive Design</div>
        <p class="feature-text">Looks great and works perfectly on every device — phone, tablet, or desktop.</p>
      </div>
      <div class="feature-item">
        <div class="feature-icon">💬</div>
        <div class="feature-title">WhatsApp & Live Chat</div>
        <p class="feature-text">Integrated WhatsApp and live chat so your customers can reach you instantly.</p>
      </div>
      <div class="feature-item">
        <div class="feature-icon">📊</div>
        <div class="feature-title">Google & Facebook Analytics</div>
        <p class="feature-text">Full tracking setup so you know exactly where your traffic and leads come from.</p>
      </div>
      <div class="feature-item">
        <div class="feature-icon">🔍</div>
        <div class="feature-title">SEO-Optimized Content</div>
        <p class="feature-text">On-page SEO baked in from day one — proper headings, meta tags, and site structure.</p>
      </div>
      <div class="feature-item">
        <div class="feature-icon">🔒</div>
        <div class="feature-title">Secure & Scalable</div>
        <p class="feature-text">SSL certificate, reliable hosting, and infrastructure that grows with your business.</p>
      </div>
      <div class="feature-item">
        <div class="feature-icon">⚡</div>
        <div class="feature-title">Fast Load Speed</div>
        <p class="feature-text">Optimized for Core Web Vitals — fast mobile load speeds that Google rewards in rankings.</p>
      </div>
    </div>
  </div>
</section>
```

- [ ] **Step 3: Verify in browser**

Check:
- 3 service cards in a row on desktop, 2 on tablet, 1 on mobile
- Each card has its own green WhatsApp button
- 6 feature items in 3×2 grid
- Hover effects on cards work

- [ ] **Step 4: Commit**

```bash
git add "C:\Users\ginng\OneDrive\Ginn\Freelance\TheGuruboss\theguruboss-redesign.html"
git commit -m "feat: add services and features sections"
```

---

### Task 4: Pricing Section with Tabs + Currency Toggle JS

**Files:**
- Modify: `theguruboss-redesign.html` — append CSS + HTML for pricing, add JS for tabs + currency toggle

**Produces:** 3-tab pricing section (Web Design / E-commerce / Google Ads), MYR/USD toggle that updates all price elements, WhatsApp CTA per plan.

- [ ] **Step 1: Add Pricing CSS**

```css
/* === PRICING === */
.pricing { background: var(--bg-a); }
.tabs-nav {
  display: flex;
  gap: 4px;
  background: var(--bg-b);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 4px;
  width: fit-content;
  margin: 0 auto 40px;
}
.tab-btn {
  background: none;
  border: none;
  padding: 10px 24px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  color: var(--muted);
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}
.tab-btn.active {
  background: var(--primary);
  color: #ffffff;
}
.tab-panel { display: none; }
.tab-panel.active { display: block; }
.pricing-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  align-items: start;
}
.pricing-grid.cols-2 { grid-template-columns: repeat(2, 1fr); max-width: 720px; margin: 0 auto; }
.price-card {
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 32px;
  background: var(--bg-a);
  position: relative;
  transition: all 0.25s;
}
.price-card:hover { border-color: var(--accent); box-shadow: var(--shadow-md); }
.price-card.popular {
  border-color: var(--accent);
  border-width: 2px;
}
.popular-badge {
  position: absolute;
  top: -12px;
  left: 50%;
  transform: translateX(-50%);
  background: var(--accent);
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  padding: 4px 16px;
  border-radius: 20px;
  white-space: nowrap;
}
.price-plan { font-size: 13px; font-weight: 600; color: var(--muted); text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 8px; }
.price-title { font-size: 22px; font-weight: 700; color: var(--primary); margin-bottom: 16px; }
.price-amount {
  font-size: 40px;
  font-weight: 700;
  color: var(--primary);
  line-height: 1;
  margin-bottom: 4px;
}
.price-amount .currency-prefix { font-size: 20px; font-weight: 600; vertical-align: top; margin-top: 8px; display: inline-block; }
.price-period { font-size: 13px; color: var(--muted); margin-bottom: 24px; }
.price-features { list-style: none; margin-bottom: 28px; display: flex; flex-direction: column; gap: 10px; }
.price-features li { font-size: 14px; color: var(--text); display: flex; gap: 8px; align-items: flex-start; }
.price-features li::before { content: '✓'; color: var(--accent); font-weight: 700; flex-shrink: 0; margin-top: 1px; }
.price-note { font-size: 11px; color: var(--muted); text-align: center; margin-top: 12px; }

@media (max-width: 900px) {
  .pricing-grid { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 600px) {
  .pricing-grid, .pricing-grid.cols-2 { grid-template-columns: 1fr; }
  .tabs-nav { flex-wrap: wrap; }
}
```

- [ ] **Step 2: Add Pricing HTML**

```html
<!-- PRICING -->
<section class="pricing" id="pricing">
  <div class="container">
    <div class="text-center">
      <p class="section-label">Pricing</p>
      <h2 class="section-title">Transparent Pricing</h2>
      <p class="section-sub">No hidden fees. No surprises. What you see is what you pay.</p>
    </div>

    <!-- Tab Navigation -->
    <div class="tabs-nav" role="tablist">
      <button class="tab-btn active" role="tab" aria-selected="true" onclick="switchTab('tab-webdesign', this)">Web Design</button>
      <button class="tab-btn" role="tab" aria-selected="false" onclick="switchTab('tab-ecommerce', this)">E-commerce</button>
      <button class="tab-btn" role="tab" aria-selected="false" onclick="switchTab('tab-googleads', this)">Google Ads</button>
    </div>

    <!-- Tab: Web Design -->
    <div class="tab-panel active" id="tab-webdesign" role="tabpanel">
      <div class="pricing-grid">
        <div class="price-card">
          <div class="price-plan">Starter</div>
          <div class="price-title">Landing Page</div>
          <div class="price-amount"><span class="currency-prefix price-sym">RM</span><span class="price" data-myr="590" data-usd="130">590</span></div>
          <div class="price-period">one-time</div>
          <ul class="price-features">
            <li>1-page landing page</li>
            <li>Mobile-responsive design</li>
            <li>WhatsApp button integration</li>
            <li>Basic SEO setup</li>
            <li>Contact form</li>
            <li>SSL certificate</li>
          </ul>
          <a href="https://wa.me/601161579394?text=Hi%2C%20I%27m%20interested%20in%20the%20Starter%20web%20design%20package%20(RM%20590)" target="_blank" rel="noopener" class="btn btn-wa" style="width:100%;justify-content:center;">💬 WhatsApp to Order</a>
        </div>
        <div class="price-card popular">
          <div class="popular-badge">⭐ Most Popular</div>
          <div class="price-plan">Basic</div>
          <div class="price-title">Landing Page Plus</div>
          <div class="price-amount"><span class="currency-prefix price-sym">RM</span><span class="price" data-myr="1000" data-usd="220">1,000</span></div>
          <div class="price-period">one-time</div>
          <ul class="price-features">
            <li>1-page with 5 sections</li>
            <li>Mobile-responsive design</li>
            <li>WhatsApp + live chat integration</li>
            <li>Google Analytics setup</li>
            <li>SEO-optimized content</li>
            <li>SSL certificate</li>
            <li>1 round of revisions</li>
          </ul>
          <a href="https://wa.me/601161579394?text=Hi%2C%20I%27m%20interested%20in%20the%20Basic%20web%20design%20package%20(RM%201%2C000)" target="_blank" rel="noopener" class="btn btn-wa" style="width:100%;justify-content:center;">💬 WhatsApp to Order</a>
        </div>
        <div class="price-card">
          <div class="price-plan">Standard</div>
          <div class="price-title">Corporate Website</div>
          <div class="price-amount"><span class="currency-prefix price-sym">RM</span><span class="price" data-myr="2500" data-usd="550">2,500</span></div>
          <div class="price-period">one-time</div>
          <ul class="price-features">
            <li>5-page corporate website</li>
            <li>Custom design & branding</li>
            <li>Mobile-responsive design</li>
            <li>WhatsApp + live chat integration</li>
            <li>Google & Facebook Analytics</li>
            <li>Full SEO optimization</li>
            <li>SSL certificate</li>
            <li>2 rounds of revisions</li>
          </ul>
          <a href="https://wa.me/601161579394?text=Hi%2C%20I%27m%20interested%20in%20the%20Standard%20web%20design%20package%20(RM%202%2C500)" target="_blank" rel="noopener" class="btn btn-wa" style="width:100%;justify-content:center;">💬 WhatsApp to Order</a>
        </div>
      </div>
      <p class="price-note" id="currency-note" style="margin-top:20px; text-align:center; display:none;">*USD prices are approximate based on 1 MYR = 0.22 USD</p>
    </div>

    <!-- Tab: E-commerce -->
    <div class="tab-panel" id="tab-ecommerce" role="tabpanel">
      <div class="pricing-grid cols-2">
        <div class="price-card popular">
          <div class="popular-badge">⭐ Most Popular</div>
          <div class="price-plan">Basic E-commerce</div>
          <div class="price-title">Online Store</div>
          <div class="price-amount"><span class="currency-prefix price-sym">RM</span><span class="price" data-myr="5000" data-usd="1100">5,000</span></div>
          <div class="price-period">one-time</div>
          <ul class="price-features">
            <li>Up to 10 pages</li>
            <li>5 product uploads</li>
            <li>Shopping cart & checkout</li>
            <li>Mobile-responsive design</li>
            <li>Secure payment gateway</li>
            <li>Google Analytics setup</li>
            <li>SEO-optimized product pages</li>
            <li>SSL certificate</li>
          </ul>
          <a href="https://wa.me/601161579394?text=Hi%2C%20I%27m%20interested%20in%20the%20E-commerce%20package%20(RM%205%2C000)" target="_blank" rel="noopener" class="btn btn-wa" style="width:100%;justify-content:center;">💬 WhatsApp to Order</a>
        </div>
        <div class="price-card">
          <div class="price-plan">Custom E-commerce</div>
          <div class="price-title">Need More?</div>
          <div class="price-amount" style="font-size:28px; padding-top:8px;">Let's Talk</div>
          <div class="price-period">custom quote</div>
          <ul class="price-features">
            <li>Unlimited products</li>
            <li>Custom features & integrations</li>
            <li>Multi-language support</li>
            <li>Advanced inventory management</li>
            <li>Priority support</li>
          </ul>
          <a href="https://wa.me/601161579394?text=Hi%2C%20I%27m%20looking%20for%20a%20custom%20e-commerce%20solution" target="_blank" rel="noopener" class="btn btn-wa" style="width:100%;justify-content:center;">💬 Get Custom Quote</a>
        </div>
      </div>
    </div>

    <!-- Tab: Google Ads -->
    <div class="tab-panel" id="tab-googleads" role="tabpanel">
      <div class="pricing-grid cols-2">
        <div class="price-card popular">
          <div class="popular-badge">⭐ Most Popular</div>
          <div class="price-plan">Starter Google Ads</div>
          <div class="price-title">Search Campaign</div>
          <div class="price-amount"><span class="currency-prefix price-sym">RM</span><span class="price" data-myr="500" data-usd="110">500</span></div>
          <div class="price-period">/month management fee</div>
          <ul class="price-features">
            <li>1 search campaign</li>
            <li>Keyword research & strategy</li>
            <li>Ad copywriting & design</li>
            <li>A/B ad testing</li>
            <li>Campaign optimization</li>
            <li>Conversion tracking setup</li>
            <li>Monthly performance report</li>
            <li>WhatsApp support</li>
          </ul>
          <a href="https://wa.me/601161579394?text=Hi%2C%20I%27m%20interested%20in%20the%20Google%20Ads%20Starter%20package%20(RM%20500%2Fmo)" target="_blank" rel="noopener" class="btn btn-wa" style="width:100%;justify-content:center;">💬 WhatsApp to Start</a>
          <p class="price-note">*Ad spend budget billed separately by Google</p>
        </div>
        <div class="price-card">
          <div class="price-plan">Custom Google Ads</div>
          <div class="price-title">Multiple Campaigns</div>
          <div class="price-amount" style="font-size:28px; padding-top:8px;">Let's Talk</div>
          <div class="price-period">custom quote</div>
          <ul class="price-features">
            <li>Multiple campaigns (Search, Display, Shopping)</li>
            <li>Advanced audience targeting</li>
            <li>Remarketing campaigns</li>
            <li>Landing page optimization</li>
            <li>Weekly reporting</li>
          </ul>
          <a href="https://wa.me/601161579394?text=Hi%2C%20I%27m%20interested%20in%20a%20custom%20Google%20Ads%20plan" target="_blank" rel="noopener" class="btn btn-wa" style="width:100%;justify-content:center;">💬 Get Custom Quote</a>
        </div>
      </div>
    </div>
  </div>
</section>
```

- [ ] **Step 3: Add Tab + Currency Toggle JavaScript (before `</body>`)**

```html
<script>
/* === TABS === */
function switchTab(tabId, btn) {
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
  document.getElementById(tabId).classList.add('active');
  btn.classList.add('active');
  btn.setAttribute('aria-selected', 'true');
}

/* === CURRENCY TOGGLE === */
var activeCurrency = 'myr';
function setCurrency(cur) {
  activeCurrency = cur;
  var isMyr = cur === 'myr';
  document.getElementById('btn-myr').classList.toggle('active', isMyr);
  document.getElementById('btn-usd').classList.toggle('active', !isMyr);
  document.getElementById('btn-myr').setAttribute('aria-pressed', String(isMyr));
  document.getElementById('btn-usd').setAttribute('aria-pressed', String(!isMyr));

  // Update all price elements
  document.querySelectorAll('.price[data-myr]').forEach(function(el) {
    var val = isMyr ? el.dataset.myr : el.dataset.usd;
    el.textContent = Number(val).toLocaleString();
  });
  // Update currency symbol
  document.querySelectorAll('.price-sym').forEach(function(el) {
    el.textContent = isMyr ? 'RM ' : '$ ';
  });
  // Show/hide USD disclaimer
  var note = document.getElementById('currency-note');
  if (note) note.style.display = isMyr ? 'none' : 'block';
}

/* === STICKY NAV === */
window.addEventListener('scroll', function() {
  document.getElementById('main-nav').classList.toggle('scrolled', window.scrollY > 10);
});

/* === MOBILE NAV === */
function toggleNav() {
  document.getElementById('nav-links').classList.toggle('open');
}
</script>
```

- [ ] **Step 4: Verify in browser**

Check:
- Tab switching works (Web Design / E-commerce / Google Ads)
- All prices in MYR by default
- Clicking USD toggle switches all prices to USD values
- Currency prefix switches from "RM " to "$ "
- USD disclaimer note appears only in USD mode
- Popular badge positioned correctly on highlighted cards

- [ ] **Step 5: Commit**

```bash
git add "C:\Users\ginng\OneDrive\Ginn\Freelance\TheGuruboss\theguruboss-redesign.html"
git commit -m "feat: add pricing section with tabs and MYR/USD currency toggle"
```

---

### Task 5: Portfolio Section

**Files:**
- Modify: `theguruboss-redesign.html` — append CSS + HTML for portfolio

**Produces:** Dark-background portfolio grid with 9 project cards, lazy-loaded images, hover overlays, external links.

- [ ] **Step 1: Add Portfolio CSS**

```css
/* === PORTFOLIO === */
.portfolio {
  background: var(--primary);
  padding: 80px 0;
}
.portfolio .section-label { color: #60a5fa; }
.portfolio .section-title { color: #ffffff; }
.portfolio .section-sub { color: #94a3b8; }
.portfolio-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}
.portfolio-card {
  border-radius: var(--radius);
  overflow: hidden;
  position: relative;
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.1);
  aspect-ratio: 4/3;
  transition: transform 0.25s, box-shadow 0.25s;
}
.portfolio-card:hover { transform: translateY(-4px); box-shadow: 0 12px 24px rgba(0,0,0,0.3); }
.portfolio-card img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}
.portfolio-card:hover img { transform: scale(1.04); }
.portfolio-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(15,31,61,0.92) 0%, transparent 60%);
  opacity: 0;
  transition: opacity 0.25s;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 20px;
}
.portfolio-card:hover .portfolio-overlay { opacity: 1; }
.portfolio-name { font-size: 16px; font-weight: 700; color: #fff; margin-bottom: 4px; }
.portfolio-cat { font-size: 12px; color: #93c5fd; margin-bottom: 12px; }
.portfolio-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  color: #fff;
  background: var(--accent);
  padding: 6px 14px;
  border-radius: 6px;
  width: fit-content;
  transition: background 0.2s;
}
.portfolio-link:hover { background: #1d4ed8; }
/* Fallback when no image */
.portfolio-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48px;
  background: rgba(37,99,235,0.1);
}
/* Always-visible label for no-image cards */
.portfolio-card-label {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 14px 16px;
  background: linear-gradient(to top, rgba(15,31,61,0.95) 0%, transparent 100%);
}
.portfolio-card-label .portfolio-name { opacity: 1; }

@media (max-width: 900px) { .portfolio-grid { grid-template-columns: 1fr 1fr; } }
@media (max-width: 600px) { .portfolio-grid { grid-template-columns: 1fr; } }
```

- [ ] **Step 2: Add Portfolio HTML**

Note: Portfolio images are loaded from the live site. If images are unavailable, the card shows an emoji placeholder. Implement with graceful fallback using `onerror`.

```html
<!-- PORTFOLIO -->
<section class="portfolio" id="portfolio">
  <div class="container">
    <div class="text-center">
      <p class="section-label">Our Work</p>
      <h2 class="section-title">Projects We're Proud Of</h2>
      <p class="section-sub" style="color:#94a3b8; margin-left:auto; margin-right:auto;">Websites and campaigns delivered for clients across Malaysia — from startups to established businesses.</p>
    </div>
    <div class="portfolio-grid">

      <div class="portfolio-card">
        <img src="https://theguruboss.com/wp-content/uploads/chillhub-preview.jpg"
             alt="Chillhub ERP System website"
             width="400" height="300" loading="lazy"
             onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
        <div class="portfolio-placeholder" style="display:none;">💼</div>
        <div class="portfolio-overlay">
          <div class="portfolio-name">Chillhub</div>
          <div class="portfolio-cat">ERP / SaaS System</div>
          <a href="https://chillhub.com.my" target="_blank" rel="noopener" class="portfolio-link">View Site ↗</a>
        </div>
        <div class="portfolio-card-label"><div class="portfolio-name">Chillhub</div></div>
      </div>

      <div class="portfolio-card">
        <img src="https://theguruboss.com/wp-content/uploads/forbes-preview.jpg"
             alt="Forbes Electronics website"
             width="400" height="300" loading="lazy"
             onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
        <div class="portfolio-placeholder" style="display:none;">⚡</div>
        <div class="portfolio-overlay">
          <div class="portfolio-name">Forbes Electronics</div>
          <div class="portfolio-cat">Manufacturers</div>
          <a href="https://forbes.com.my" target="_blank" rel="noopener" class="portfolio-link">View Site ↗</a>
        </div>
        <div class="portfolio-card-label"><div class="portfolio-name">Forbes Electronics</div></div>
      </div>

      <div class="portfolio-card">
        <img src="https://theguruboss.com/wp-content/uploads/ct-firstrate-preview.jpg"
             alt="C&T Firstrate Loans website"
             width="400" height="300" loading="lazy"
             onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
        <div class="portfolio-placeholder" style="display:none;">💰</div>
        <div class="portfolio-overlay">
          <div class="portfolio-name">C&amp;T Firstrate</div>
          <div class="portfolio-cat">Financial / Loans</div>
          <a href="https://ctfirstrate.com.my" target="_blank" rel="noopener" class="portfolio-link">View Site ↗</a>
        </div>
        <div class="portfolio-card-label"><div class="portfolio-name">C&amp;T Firstrate</div></div>
      </div>

      <div class="portfolio-card">
        <img src="https://theguruboss.com/wp-content/uploads/kalt-preview.jpg"
             alt="Kalt product website"
             width="400" height="300" loading="lazy"
             onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
        <div class="portfolio-placeholder" style="display:none;">❄️</div>
        <div class="portfolio-overlay">
          <div class="portfolio-name">Kalt</div>
          <div class="portfolio-cat">Product / E-commerce</div>
          <a href="https://kalt.com.my" target="_blank" rel="noopener" class="portfolio-link">View Site ↗</a>
        </div>
        <div class="portfolio-card-label"><div class="portfolio-name">Kalt</div></div>
      </div>

      <div class="portfolio-card">
        <img src="https://theguruboss.com/wp-content/uploads/ban-leng-preview.jpg"
             alt="Ban Leng Air Cond website"
             width="400" height="300" loading="lazy"
             onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
        <div class="portfolio-placeholder" style="display:none;">❄️</div>
        <div class="portfolio-overlay">
          <div class="portfolio-name">Ban Leng Air Cond</div>
          <div class="portfolio-cat">Services / E-commerce</div>
          <a href="https://banleng.com.my" target="_blank" rel="noopener" class="portfolio-link">View Site ↗</a>
        </div>
        <div class="portfolio-card-label"><div class="portfolio-name">Ban Leng Air Cond</div></div>
      </div>

      <div class="portfolio-card">
        <img src="https://theguruboss.com/wp-content/uploads/ctit-preview.jpg"
             alt="CTIT Hub IT Service website"
             width="400" height="300" loading="lazy"
             onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
        <div class="portfolio-placeholder" style="display:none;">💻</div>
        <div class="portfolio-overlay">
          <div class="portfolio-name">CTIT Hub</div>
          <div class="portfolio-cat">IT Services</div>
          <a href="https://ctithub.com.my" target="_blank" rel="noopener" class="portfolio-link">View Site ↗</a>
        </div>
        <div class="portfolio-card-label"><div class="portfolio-name">CTIT Hub</div></div>
      </div>

      <div class="portfolio-card">
        <img src="https://theguruboss.com/wp-content/uploads/leaking-guy-preview.jpg"
             alt="Leaking Guy Plumbing website"
             width="400" height="300" loading="lazy"
             onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
        <div class="portfolio-placeholder" style="display:none;">🔧</div>
        <div class="portfolio-overlay">
          <div class="portfolio-name">Leaking Guy</div>
          <div class="portfolio-cat">Plumbing Services</div>
          <a href="https://leakingguy.com.my" target="_blank" rel="noopener" class="portfolio-link">View Site ↗</a>
        </div>
        <div class="portfolio-card-label"><div class="portfolio-name">Leaking Guy</div></div>
      </div>

      <div class="portfolio-card">
        <img src="https://theguruboss.com/wp-content/uploads/aurum-preview.jpg"
             alt="Aurum Suite Property website"
             width="400" height="300" loading="lazy"
             onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
        <div class="portfolio-placeholder" style="display:none;">🏢</div>
        <div class="portfolio-overlay">
          <div class="portfolio-name">Aurum Suite</div>
          <div class="portfolio-cat">Property</div>
          <a href="https://aurumsuite.com.my" target="_blank" rel="noopener" class="portfolio-link">View Site ↗</a>
        </div>
        <div class="portfolio-card-label"><div class="portfolio-name">Aurum Suite</div></div>
      </div>

      <div class="portfolio-card">
        <img src="https://theguruboss.com/wp-content/uploads/dmace-preview.jpg"
             alt="DMACE Capital Finance website"
             width="400" height="300" loading="lazy"
             onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
        <div class="portfolio-placeholder" style="display:none;">📊</div>
        <div class="portfolio-overlay">
          <div class="portfolio-name">DMACE Capital</div>
          <div class="portfolio-cat">Finance</div>
          <a href="https://dmace.com.my" target="_blank" rel="noopener" class="portfolio-link">View Site ↗</a>
        </div>
        <div class="portfolio-card-label"><div class="portfolio-name">DMACE Capital</div></div>
      </div>

    </div>
  </div>
</section>
```

- [ ] **Step 3: Verify in browser**

Check:
- Dark navy background on portfolio section
- 3-column grid desktop, 2-col tablet, 1-col mobile
- Images with `onerror` fallback: if image fails to load, emoji placeholder shows
- Hover shows overlay with name, category, View Site button
- Always-visible label at bottom of card (no hover required to see project name)

- [ ] **Step 4: Commit**

```bash
git add "C:\Users\ginng\OneDrive\Ginn\Freelance\TheGuruboss\theguruboss-redesign.html"
git commit -m "feat: add portfolio section with lazy-loaded cards and hover overlays"
```

---

### Task 6: Google Ads Section + FAQ Accordion + CTA Banner

**Files:**
- Modify: `theguruboss-redesign.html` — append CSS + HTML for Google Ads section, FAQ, CTA banner; add FAQ accordion JS to script block

**Produces:** Google Ads split section, 8-item FAQ accordion (pure CSS/JS), accent blue CTA banner.

- [ ] **Step 1: Add Google Ads + FAQ + CTA CSS**

```css
/* === GOOGLE ADS SECTION === */
.google-ads { background: var(--bg-a); }
.split-layout {
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 64px;
  align-items: start;
}
.split-features { list-style: none; display: flex; flex-direction: column; gap: 14px; margin: 24px 0 32px; }
.split-features li { display: flex; gap: 12px; align-items: flex-start; font-size: 15px; color: var(--text); }
.split-features li span:first-child { font-size: 20px; flex-shrink: 0; }
.split-card {
  background: var(--bg-b);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 32px;
  position: sticky;
  top: 90px;
}
.split-card-price { font-size: 36px; font-weight: 700; color: var(--primary); margin-bottom: 4px; }
.split-card-period { font-size: 14px; color: var(--muted); margin-bottom: 20px; }

/* === FAQ === */
.faq { background: var(--bg-b); }
.faq-list { max-width: 800px; margin: 0 auto; display: flex; flex-direction: column; gap: 12px; }
.faq-item {
  background: var(--bg-a);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  overflow: hidden;
}
.faq-question {
  width: 100%;
  text-align: left;
  background: none;
  border: none;
  padding: 20px 24px;
  font-size: 16px;
  font-weight: 600;
  color: var(--primary);
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  transition: background 0.2s;
}
.faq-question:hover { background: var(--bg-b); }
.faq-icon {
  font-size: 20px;
  font-weight: 300;
  color: var(--accent);
  flex-shrink: 0;
  transition: transform 0.25s;
}
.faq-item.open .faq-icon { transform: rotate(45deg); }
.faq-answer {
  max-height: 0;
  overflow: hidden;
  transition: max-height 0.3s ease, padding 0.3s ease;
  font-size: 15px;
  color: var(--muted);
  line-height: 1.7;
  padding: 0 24px;
}
.faq-item.open .faq-answer { max-height: 300px; padding: 0 24px 20px; }

/* === CTA BANNER === */
.cta-banner {
  background: var(--accent);
  padding: 80px 0;
  text-align: center;
}
.cta-banner h2 { font-size: clamp(28px, 4vw, 42px); font-weight: 700; color: #fff; margin-bottom: 12px; }
.cta-banner p { font-size: 18px; color: rgba(255,255,255,0.85); margin-bottom: 36px; }

@media (max-width: 900px) {
  .split-layout { grid-template-columns: 1fr; }
  .split-card { position: static; }
}
```

- [ ] **Step 2: Add Google Ads Section HTML**

```html
<!-- GOOGLE ADS -->
<section class="google-ads" id="google-ads">
  <div class="container">
    <div class="split-layout">
      <div>
        <p class="section-label">Google Ads Management</p>
        <h2 class="section-title">Grow Beyond Your Website</h2>
        <p class="section-sub" style="margin-bottom:16px;">Having a website is just the first step. Google Ads puts your business in front of people who are actively searching for what you offer — right now, today.</p>
        <ul class="split-features">
          <li><span>🔑</span><span><strong>Keyword Research</strong> — We find the exact search terms your customers use to find businesses like yours.</span></li>
          <li><span>📝</span><span><strong>Ad Copywriting & Design</strong> — Compelling ads written to get clicks from qualified buyers, not just browsers.</span></li>
          <li><span>🧪</span><span><strong>A/B Testing</strong> — We test multiple ad variants to continuously improve your click-through rate.</span></li>
          <li><span>⚙️</span><span><strong>Campaign Optimization</strong> — Ongoing bid management and optimization to lower your cost per lead.</span></li>
          <li><span>📈</span><span><strong>Content Strategy Planning</strong> — We align your ad messaging with your landing page for higher conversion.</span></li>
          <li><span>🎯</span><span><strong>Conversion Tracking</strong> — Full tracking setup so you know exactly which ads are generating leads.</span></li>
        </ul>
        <a href="https://wa.me/601161579394?text=Hi%2C%20I%20want%20to%20discuss%20Google%20Ads%20for%20my%20business" target="_blank" rel="noopener" class="btn btn-wa">💬 Let's Talk Google Ads</a>
      </div>
      <div class="split-card">
        <p class="price-plan">Starter Package</p>
        <div class="split-card-price"><span class="price-sym">RM </span><span class="price" data-myr="500" data-usd="110">500</span></div>
        <div class="split-card-period">/month management fee</div>
        <ul class="price-features">
          <li>1 Google Search Campaign</li>
          <li>Keyword research & setup</li>
          <li>Ad copywriting</li>
          <li>Monthly optimization</li>
          <li>Conversion tracking</li>
          <li>Monthly report via WhatsApp</li>
        </ul>
        <a href="https://wa.me/601161579394?text=Hi%2C%20I%27m%20interested%20in%20the%20Google%20Ads%20Starter%20package%20(RM%20500%2Fmo)" target="_blank" rel="noopener" class="btn btn-wa" style="width:100%;justify-content:center;margin-top:8px;">💬 Get Started</a>
        <p class="price-note" style="margin-top:12px;">*Ad spend budget billed separately by Google. We recommend starting with RM 500–1,000/month ad budget.</p>
      </div>
    </div>
  </div>
</section>

<!-- FAQ -->
<section class="faq" id="faq">
  <div class="container">
    <div class="text-center">
      <p class="section-label">FAQ</p>
      <h2 class="section-title">Frequently Asked Questions</h2>
      <p class="section-sub">Everything you need to know before getting started. Still have questions? Chat us on WhatsApp.</p>
    </div>
    <div class="faq-list">

      <div class="faq-item">
        <button class="faq-question" onclick="toggleFaq(this)" aria-expanded="false">
          How much does a website cost in Malaysia?
          <span class="faq-icon">+</span>
        </button>
        <div class="faq-answer">Our web design packages start from <strong>RM 590</strong> for a landing page, RM 1,000 for a full landing page with 5 sections, and RM 2,500 for a 5-page corporate website. E-commerce stores start from RM 5,000. All prices are one-time fees with no hidden charges.</div>
      </div>

      <div class="faq-item">
        <button class="faq-question" onclick="toggleFaq(this)" aria-expanded="false">
          How long does it take to build a website?
          <span class="faq-icon">+</span>
        </button>
        <div class="faq-answer">A landing page typically takes <strong>3–7 working days</strong>. A corporate website takes 2–3 weeks. E-commerce stores take 3–5 weeks depending on the number of products. Timeline starts once we receive all required content (logo, photos, text) from you.</div>
      </div>

      <div class="faq-item">
        <button class="faq-question" onclick="toggleFaq(this)" aria-expanded="false">
          Do you serve clients outside Malaysia?
          <span class="faq-icon">+</span>
        </button>
        <div class="faq-answer">Yes — we work with clients worldwide. For international clients, we price in <strong>USD</strong> (use the toggle at the top of this page to view USD pricing). Payment can be made via international bank transfer or PayPal. All communication is via WhatsApp or email.</div>
      </div>

      <div class="faq-item">
        <button class="faq-question" onclick="toggleFaq(this)" aria-expanded="false">
          What is included in Google Ads management?
          <span class="faq-icon">+</span>
        </button>
        <div class="faq-answer">Our <strong>RM 500/month management fee</strong> covers: keyword research, ad copywriting, campaign setup, ongoing optimization, A/B testing, conversion tracking, and monthly WhatsApp reports. Your Google Ads budget (what you pay Google for clicks) is separate — we recommend starting with RM 500–1,000/month ad spend.</div>
      </div>

      <div class="faq-item">
        <button class="faq-question" onclick="toggleFaq(this)" aria-expanded="false">
          Are your websites SEO-optimized?
          <span class="faq-icon">+</span>
        </button>
        <div class="faq-answer">Yes. Every website we build includes <strong>on-page SEO</strong> as standard: proper heading structure (H1/H2/H3), meta title and description, image alt tags, mobile-responsive design, fast load speed, and Google Analytics integration. For additional SEO content (blog posts, location pages), this can be quoted separately.</div>
      </div>

      <div class="faq-item">
        <button class="faq-question" onclick="toggleFaq(this)" aria-expanded="false">
          Do you offer website maintenance after launch?
          <span class="faq-icon">+</span>
        </button>
        <div class="faq-answer">Yes. We offer post-launch support for content updates, plugin updates, and minor design changes. Chat us on WhatsApp and we'll discuss your maintenance needs and quote accordingly. Most small updates are done within 1–2 working days.</div>
      </div>

      <div class="faq-item">
        <button class="faq-question" onclick="toggleFaq(this)" aria-expanded="false">
          Which areas do you serve?
          <span class="faq-icon">+</span>
        </button>
        <div class="faq-answer">We're based in <strong>Penang, Malaysia</strong> and serve clients across Penang, Kedah, Perak, Kuala Lumpur, Selangor, and nationwide Malaysia. We also work with international clients remotely. All project communication is handled online — location is not a barrier.</div>
      </div>

      <div class="faq-item">
        <button class="faq-question" onclick="toggleFaq(this)" aria-expanded="false">
          Can I see examples of your work?
          <span class="faq-icon">+</span>
        </button>
        <div class="faq-answer">Absolutely — scroll up to the <a href="#portfolio" style="color:var(--accent);">Our Work</a> section above to see our portfolio of 9+ completed projects, including Chillhub, Kalt, Ban Leng Air Cond, Forbes Electronics, and more. You can click each project to visit the live site.</div>
      </div>

    </div>
  </div>
</section>

<!-- CTA BANNER -->
<section class="cta-banner">
  <div class="container">
    <h2>Ready to grow your business online?</h2>
    <p>Chat with us on WhatsApp — no forms, no waiting, no hard sell.</p>
    <a href="https://wa.me/601161579394" target="_blank" rel="noopener" class="btn" style="background:#ffffff;color:#2563eb;font-size:17px;padding:16px 36px;">💬 Start on WhatsApp</a>
  </div>
</section>
```

- [ ] **Step 3: Add FAQ JS to the script block (inside the existing `<script>` tag)**

```js
/* === FAQ ACCORDION === */
function toggleFaq(btn) {
  var item = btn.closest('.faq-item');
  var isOpen = item.classList.contains('open');
  // Close all
  document.querySelectorAll('.faq-item.open').forEach(function(el) {
    el.classList.remove('open');
    el.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
  });
  // Open clicked (if it was closed)
  if (!isOpen) {
    item.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
  }
}
```

- [ ] **Step 4: Verify in browser**

Check:
- Google Ads split layout: text left, card right (stacks on mobile)
- FAQ: clicking a question opens it and closes any other open item
- "+" rotates to "×" when open
- CTA Banner: bright blue background, white button

- [ ] **Step 5: Commit**

```bash
git add "C:\Users\ginng\OneDrive\Ginn\Freelance\TheGuruboss\theguruboss-redesign.html"
git commit -m "feat: add Google Ads section, FAQ accordion, CTA banner"
```

---

### Task 7: Footer + All Schema JSON-LD

**Files:**
- Modify: `theguruboss-redesign.html` — append footer HTML + CSS; populate the 3 `<script type="application/ld+json">` tags in `<head>`

**Produces:** Branded footer, LocalBusiness schema, ProfessionalService schema, FAQPage schema, WebSite schema.

- [ ] **Step 1: Add Footer CSS**

```css
/* === FOOTER === */
.footer {
  background: var(--primary);
  padding: 56px 0 32px;
  color: #94a3b8;
}
.footer-grid {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  gap: 48px;
  margin-bottom: 40px;
}
.footer-brand-name { font-size: 22px; font-weight: 700; color: #ffffff; margin-bottom: 10px; }
.footer-brand-name span { color: #60a5fa; }
.footer-tagline { font-size: 14px; line-height: 1.6; color: #94a3b8; max-width: 280px; margin-bottom: 20px; }
.footer-social { display: flex; gap: 12px; }
.footer-social a {
  width: 36px; height: 36px;
  background: rgba(255,255,255,0.08);
  border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  font-size: 16px; text-decoration: none;
  transition: background 0.2s;
}
.footer-social a:hover { background: var(--accent); }
.footer-col-title { font-size: 13px; font-weight: 700; color: #ffffff; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 16px; }
.footer-links { list-style: none; display: flex; flex-direction: column; gap: 10px; }
.footer-links a { font-size: 14px; color: #94a3b8; transition: color 0.2s; }
.footer-links a:hover { color: #ffffff; }
.footer-bottom {
  border-top: 1px solid rgba(255,255,255,0.08);
  padding-top: 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  font-size: 13px;
}
.footer-bottom a { color: #94a3b8; }
.footer-bottom a:hover { color: #fff; }

@media (max-width: 768px) {
  .footer-grid { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 480px) {
  .footer-grid { grid-template-columns: 1fr; }
  .footer-bottom { flex-direction: column; text-align: center; }
}
```

- [ ] **Step 2: Add Footer HTML (before `</body>` and before `<script>`)**

```html
<!-- FOOTER -->
<footer class="footer">
  <div class="container">
    <div class="footer-grid">
      <div>
        <div class="footer-brand-name">Guru<span>Boss</span></div>
        <p class="footer-tagline">Affordable web design and Google Ads management for Malaysian SMEs. Based in Penang, serving clients across Malaysia and internationally.</p>
        <div class="footer-social">
          <a href="https://www.facebook.com/theguruboss" target="_blank" rel="noopener" aria-label="Facebook">📘</a>
          <a href="https://www.instagram.com/theguruboss" target="_blank" rel="noopener" aria-label="Instagram">📸</a>
          <a href="https://www.linkedin.com/company/theguruboss" target="_blank" rel="noopener" aria-label="LinkedIn">💼</a>
          <a href="https://www.xiaohongshu.com/user/theguruboss" target="_blank" rel="noopener" aria-label="XiaoHongShu">📕</a>
        </div>
      </div>
      <div>
        <div class="footer-col-title">Services</div>
        <ul class="footer-links">
          <li><a href="#services">Web Design</a></li>
          <li><a href="#services">E-commerce</a></li>
          <li><a href="#google-ads">Google Ads</a></li>
          <li><a href="#pricing">Pricing</a></li>
        </ul>
      </div>
      <div>
        <div class="footer-col-title">Company</div>
        <ul class="footer-links">
          <li><a href="#portfolio">Portfolio</a></li>
          <li><a href="#faq">FAQ</a></li>
          <li><a href="https://wa.me/601161579394" target="_blank" rel="noopener">Contact Us</a></li>
          <li><a href="tel:+601161579394">+60 11-6157 9394</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© 2026 TheGuruboss. All rights reserved.</span>
      <span>Made with ❤️ in Penang, Malaysia &nbsp;·&nbsp; <a href="https://theguruboss.com">theguruboss.com</a></span>
    </div>
  </div>
</footer>
<!-- NOTE: Add /llms.txt to domain root with business description, services, pricing, and portfolio clients for GEO/AI search visibility -->
```

- [ ] **Step 3: Populate Schema JSON-LD in `<head>`**

Replace the empty `<script type="application/ld+json">` tags with:

```html
<script type="application/ld+json" id="schema-localbusiness">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["LocalBusiness", "ProfessionalService"],
      "@id": "https://theguruboss.com/#business",
      "name": "TheGuruboss",
      "url": "https://theguruboss.com",
      "telephone": "+601161579394",
      "description": "Affordable web design and Google Ads management for Malaysian SMEs. Based in Penang, Malaysia. Web design from RM 590, Google Ads management from RM 500/month.",
      "priceRange": "RM590 – RM5000",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "Penang",
        "addressRegion": "Pulau Pinang",
        "addressCountry": "MY"
      },
      "areaServed": ["Penang", "Kedah", "Perak", "Kuala Lumpur", "Malaysia"],
      "hasOfferCatalog": {
        "@type": "OfferCatalog",
        "name": "Web Design & Digital Marketing Services",
        "itemListElement": [
          { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Web Design", "description": "Custom mobile-first websites from RM 590" } },
          { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "E-commerce Development", "description": "Online stores from RM 5,000" } },
          { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Google Ads Management", "description": "Google Ads campaign management from RM 500/month" } }
        ]
      },
      "sameAs": [
        "https://www.facebook.com/theguruboss",
        "https://www.instagram.com/theguruboss"
      ]
    },
    {
      "@type": "WebSite",
      "@id": "https://theguruboss.com/#website",
      "url": "https://theguruboss.com",
      "name": "TheGuruboss",
      "description": "Web Design & Google Ads Malaysia — From RM 590",
      "publisher": { "@id": "https://theguruboss.com/#business" }
    }
  ]
}
</script>

<script type="application/ld+json" id="schema-faq">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "How much does a website cost in Malaysia?",
      "acceptedAnswer": { "@type": "Answer", "text": "Web design packages start from RM 590 for a landing page, RM 1,000 for a landing page with 5 sections, and RM 2,500 for a 5-page corporate website. E-commerce stores start from RM 5,000. All prices are one-time fees." }
    },
    {
      "@type": "Question",
      "name": "How long does it take to build a website?",
      "acceptedAnswer": { "@type": "Answer", "text": "A landing page takes 3–7 working days. A corporate website takes 2–3 weeks. E-commerce stores take 3–5 weeks depending on number of products." }
    },
    {
      "@type": "Question",
      "name": "Do you serve clients outside Malaysia?",
      "acceptedAnswer": { "@type": "Answer", "text": "Yes — we work with clients worldwide. International clients can view USD pricing using the currency toggle on our website. Payment via international bank transfer or PayPal." }
    },
    {
      "@type": "Question",
      "name": "What is included in Google Ads management?",
      "acceptedAnswer": { "@type": "Answer", "text": "Our RM 500/month management fee covers keyword research, ad copywriting, campaign setup, ongoing optimization, A/B testing, conversion tracking, and monthly reports. Ad spend budget is separate." }
    },
    {
      "@type": "Question",
      "name": "Are your websites SEO-optimized?",
      "acceptedAnswer": { "@type": "Answer", "text": "Yes. Every website includes on-page SEO: proper heading structure, meta title and description, image alt tags, mobile-responsive design, fast load speed, and Google Analytics integration." }
    },
    {
      "@type": "Question",
      "name": "Which areas do you serve?",
      "acceptedAnswer": { "@type": "Answer", "text": "We are based in Penang, Malaysia and serve clients across Penang, Kedah, Perak, Kuala Lumpur, Selangor, and nationwide Malaysia. We also work with international clients remotely." }
    }
  ]
}
</script>
```

- [ ] **Step 4: Verify in browser**

Check:
- Footer renders with dark navy background
- 3 columns desktop, 2-col on tablet, 1-col on mobile
- Social icons row visible
- Open browser DevTools > Elements > `<head>` — verify both JSON-LD scripts are populated with correct JSON (no empty tags)
- Validate schema: paste the HTML into https://validator.schema.org (offline check: confirm @type values and required fields)

- [ ] **Step 5: Commit**

```bash
git add "C:\Users\ginng\OneDrive\Ginn\Freelance\TheGuruboss\theguruboss-redesign.html"
git commit -m "feat: add footer and all schema JSON-LD (LocalBusiness, FAQPage, WebSite)"
```

---

### Task 8: Final Polish — Responsive, Accessibility, Performance Audit

**Files:**
- Modify: `theguruboss-redesign.html` — add final responsive fixes, accessibility attributes, performance tweaks

**Produces:** Fully responsive layout across all breakpoints, ARIA labels on interactive elements, `<link rel="preload">` for fonts, closing `</html>` tag, file ready for review.

- [ ] **Step 1: Add final CSS polish and close the `</style>` tag**

Append before the closing `</style>`:

```css
/* === PRINT === */
@media print {
  .nav, .cta-banner, .footer-social { display: none; }
  .hero { background: #0f1f3d !important; }
}

/* === FOCUS STYLES (accessibility) === */
:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
  border-radius: 4px;
}

/* === SMOOTH TRANSITIONS === */
.tab-panel {
  animation: fadeIn 0.2s ease;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}

/* === UTILITY === */
.sr-only {
  position: absolute;
  width: 1px; height: 1px;
  padding: 0; margin: -1px;
  overflow: hidden;
  clip: rect(0,0,0,0);
  white-space: nowrap;
  border: 0;
}
```

- [ ] **Step 2: Add `<link rel="preload">` for fonts in `<head>` (after the preconnect tags)**

```html
<link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap">
```

- [ ] **Step 3: Close the HTML file**

Ensure the file ends with:
```html
</body>
</html>
```

- [ ] **Step 4: Full browser review checklist**

Open the file in Chrome and verify each of the following:

| Check | Pass? |
|---|---|
| Page loads with no broken images above the fold | |
| Hero background is deep navy CSS (no image) | |
| H1 contains "Web Design" and "Malaysia" | |
| Both WhatsApp CTA buttons in hero open wa.me link | |
| Nav sticks to top on scroll | |
| MYR/USD toggle switches all prices including sidebar | |
| Web Design / E-commerce / Google Ads tabs all switch | |
| Popular badge shows on correct pricing cards | |
| Portfolio grid shows 3 cols desktop | |
| Portfolio card labels visible without hover | |
| Hover overlay animates in on portfolio cards | |
| FAQ accordion: click opens, click again closes | |
| Two FAQs cannot be open simultaneously | |
| CTA Banner is bright blue, white button | |
| Footer 3 columns on desktop | |
| On mobile (devtools 375px): all sections stack to 1 column | |
| No horizontal scroll at any viewport width | |

- [ ] **Step 5: Validate HTML structure**

Open browser DevTools > Console. Confirm:
- Zero JavaScript errors
- Zero `[Violation]` warnings
- All `onclick` handlers function correctly

- [ ] **Step 6: Final commit**

```bash
git add "C:\Users\ginng\OneDrive\Ginn\Freelance\TheGuruboss\theguruboss-redesign.html"
git commit -m "feat: complete TheGuruboss redesign — Clean Navy, SEO schema, WhatsApp CTAs, MYR/USD toggle"
```

---

## Post-Build Checklist

After Task 8 is complete and committed, the following items should be done separately (outside this HTML build):

- [ ] **Get actual portfolio images** — Replace placeholder `onerror` images with real screenshot URLs from the live site or upload to hosting
- [ ] **Update social media URLs** in footer (Facebook, Instagram, LinkedIn, XHS) with correct profile links
- [ ] **Create `/llms.txt`** at domain root — see comment in HTML footer for content guidance
- [ ] **Convert HTML → Elementor JSON** — Separate task using Elementor's import/export or manual widget mapping per the Elementor table in the spec
- [ ] **Upload to WordPress/Elementor** staging environment for client review
- [ ] **Register on Clutch, DesignRush, GoodFirms** (per SEO recommendation Priority 3)
