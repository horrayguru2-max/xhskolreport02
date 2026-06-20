# SEO & SEM Competitor Analysis — Design Spec
**Date:** 2026-06-20  
**Author:** Ginn  
**Status:** Approved

---

## Objective

Produce 4 independent, client-ready HTML SEO/SEM analysis reports for:
- **Ban Leng** (ban-leng.com) — Malaysia AC retailer
- **Kalt** (kalt.com.my) — AC maintenance products (K-Dry, Air+, NoStink)
- **Chillhub** (chillhub.com.my) — Field service management SaaS, SEA
- **TheGuruboss** (theguruboss.com) — Personal brand: web design + Google SEM, Malaysia

Each report covers: technical SEO health, content quality, GEO/AI search visibility, industry keyword trends, competitor landscape with reference links, and concrete content recommendations.

---

## Data Sources

| Source | What it provides |
|---|---|
| `claude-seo:seo-audit` | Technical SEO, Core Web Vitals, schema, sitemap, content E-E-A-T |
| `claude-seo:seo-geo` | GEO / AI search visibility (Google AI Overviews, ChatGPT, Perplexity) |
| `claude-seo:seo-local` | Local SEO signals — primary for Ban Leng |
| `claude-seo:seo-content` | Content depth, keyword coverage, E-E-A-T scoring |
| `claude-seo:seo-technical` | Crawlability, indexability, page speed |
| WebSearch | Industry keyword trends, competitor content discovery, SEM landscape |
| WebFetch | Competitor page content, reference link verification |
| PageSpeed Insights MCP | Core Web Vitals field data |

No paid SEO tools (Semrush/Ahrefs). Analysis is qualitative + directional, not precise search volume numbers.

---

## Execution Approach

**Parallel (Approach A):** All 4 companies run simultaneously via subagents. Each company gets its own independent analysis pipeline. No cross-company dependencies.

---

## Competitor Scope

| Company | Competitor Universe |
|---|---|
| Ban Leng | Malaysia-wide AC retailers (e.g. Harvey Norman, Senheng, brand-specific dealers) |
| Kalt | AC maintenance product brands (Malaysia + regional) |
| Chillhub | Field service SaaS platforms (ServiceMax, Jobber, ServiceTitan, regional players) |
| TheGuruboss | Malaysia web design companies (KL/PJ market) |

---

## Report Structure (per company)

Each report is a standalone HTML file with the following sections:

### 1. Executive Summary
- Overall SEO health score (0–100)
- 3 top-priority actions
- Quick-win vs long-term split

### 2. Technical SEO
- Core Web Vitals (LCP, CLS, FID/INP)
- Page speed (mobile + desktop)
- Crawlability & indexability
- Schema / structured data status
- Sitemap & robots.txt

### 3. Content Quality
- E-E-A-T assessment
- Keyword coverage gaps
- Page structure & heading hierarchy
- Thin content flags
- Internal linking

### 4. GEO / AI Search Visibility
- Google AI Overview citability
- ChatGPT & Perplexity discoverability
- llms.txt presence
- Brand mention signals
- AI-friendly content structure

### 5. Industry Trends & Hot Keywords
- Current search trend direction for the industry
- High-opportunity keyword list (directional, not volume numbers)
- SEM keyword landscape (what competitors are bidding on)
- Content gaps vs market demand

### 6. Competitor Analysis
- Top 3–5 competitors identified
- Their SEO strengths & keyword focus
- Clickable reference links to competitor content worth studying
- Content format patterns (what's working for them)

### 7. Content Recommendations
- Specific content topics to create
- Target keywords per topic
- Recommended content format (blog, landing page, FAQ, video, etc.)
- Priority order

---

## Output Files

```
C:\Users\ginng\OneDrive\Ginn\Ban Leng\Reports\seo-analysis-2026-06-20.html
C:\Users\ginng\OneDrive\Ginn\Kalt\Reports\seo-analysis-2026-06-20.html
C:\Users\ginng\OneDrive\Ginn\Chillhub\Reports\seo-analysis-2026-06-20.html
C:\Users\ginng\OneDrive\Ginn\Freelance\TheGuruboss\Reports\seo-analysis-2026-06-20.html
```

---

## Report Design

- Standalone HTML (no external dependencies, works offline)
- Professional, client-presentable styling
- Color-coded severity (critical = red, warning = amber, good = green)
- Clickable competitor reference links open in new tab
- Mobile-readable
- Language: English (professional client report)

---

## Constraints

- No Google Search Console data (not connected)
- No Semrush/Ahrefs — keyword data is directional, not precise volumes
- Playwright screenshots optional (may fall back to WebFetch)
- SEM data from WebSearch inference, not Google Ads API
