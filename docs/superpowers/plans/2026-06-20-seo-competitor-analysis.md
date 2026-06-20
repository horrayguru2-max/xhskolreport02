# SEO & SEM Competitor Analysis Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Produce 4 standalone client-ready HTML SEO/SEM reports for Ban Leng, Kalt, Chillhub, and TheGuruboss — each covering technical SEO, content quality, GEO/AI visibility, keyword trends, competitor landscape with reference links, and content recommendations.

**Architecture:** Phase 1 runs all 4 SEO audits in parallel using claude-seo subagents. Phase 2 runs competitor + keyword WebSearch research in parallel for all 4 companies. Phase 3 generates each HTML report by combining audit findings with research data and writes to client output paths.

**Tech Stack:** claude-seo:seo-audit, claude-seo:seo-geo, claude-seo:seo-local, claude-seo:seo-content, claude-seo:seo-technical, WebSearch, WebFetch, PageSpeed Insights MCP, Write (HTML output)

## Global Constraints

- No Semrush/Ahrefs/GSC — keyword data is directional, no precise search volumes
- Reports in English only (client-presentable)
- Standalone HTML — no external CSS/JS dependencies, works offline
- Color coding: critical = #dc2626 (red), warning = #d97706 (amber), good = #16a34a (green)
- All links to competitor content open in `target="_blank"`
- Output date: 2026-06-20
- Report language: English

---

## Output Files

| Company | Path |
|---|---|
| Ban Leng | `C:\Users\ginng\OneDrive\Ginn\Ban Leng\Reports\seo-analysis-2026-06-20.html` |
| Kalt | `C:\Users\ginng\OneDrive\Ginn\Kalt\Reports\seo-analysis-2026-06-20.html` |
| Chillhub | `C:\Users\ginng\OneDrive\Ginn\Chillhub\Reports\seo-analysis-2026-06-20.html` |
| TheGuruboss | `C:\Users\ginng\OneDrive\Ginn\Freelance\TheGuruboss\Reports\seo-analysis-2026-06-20.html` |

---

## Task 1: Parallel SEO Audits — All 4 Sites

**Dispatch 4 subagents simultaneously. Each is independent.**

**Files:**
- Produces audit findings used in Tasks 5–8

**Interfaces:**
- Produces: structured audit data per company (technical score, content score, GEO score, issues list, schema status, Core Web Vitals, sitemap status)

### 1a — Ban Leng SEO Audit
- [ ] Invoke `claude-seo:seo-audit` skill on `https://ban-leng.com/`
- [ ] Invoke `claude-seo:seo-local` skill — Ban Leng is a physical Penang AC retailer, local SEO is critical
- [ ] Invoke `claude-seo:seo-geo` skill — check AI Overview / ChatGPT / Perplexity citability
- [ ] Record findings: technical score, Core Web Vitals, content gaps, schema issues, local NAP status, GEO signals
- [ ] Note top 3 critical issues and top 3 quick wins

### 1b — Kalt SEO Audit
- [ ] Invoke `claude-seo:seo-audit` skill on `https://kalt.com.my/`
- [ ] Invoke `claude-seo:seo-content` skill — product education content is Kalt's SEO strength to develop
- [ ] Invoke `claude-seo:seo-geo` skill — check AI visibility for product queries
- [ ] Record findings: technical score, Core Web Vitals, content gaps, schema issues, GEO signals
- [ ] Note top 3 critical issues and top 3 quick wins

### 1c — Chillhub SEO Audit
- [ ] Invoke `claude-seo:seo-audit` skill on `https://chillhub.com.my/`
- [ ] Invoke `claude-seo:seo-content` skill — B2B SaaS content quality and positioning
- [ ] Invoke `claude-seo:seo-geo` skill — B2B SaaS buyers increasingly use AI search
- [ ] Record findings: technical score, Core Web Vitals, content gaps, schema issues, GEO signals
- [ ] Note top 3 critical issues and top 3 quick wins

### 1d — TheGuruboss SEO Audit
- [ ] Invoke `claude-seo:seo-audit` skill on `https://theguruboss.com/`
- [ ] Invoke `claude-seo:seo-content` skill — personal brand authority and E-E-A-T signals
- [ ] Invoke `claude-seo:seo-geo` skill — service business visibility in AI search
- [ ] Record findings: technical score, Core Web Vitals, content gaps, schema issues, GEO signals
- [ ] Note top 3 critical issues and top 3 quick wins

---

## Task 2: Parallel Competitor & Keyword Research — All 4 Companies

**Dispatch 4 subagents simultaneously. Each is independent.**

**Files:**
- Produces competitor + keyword data used in Tasks 5–8

**Interfaces:**
- Produces per company: top 3–5 competitors with URLs, competitor content reference links (3–5 per competitor), keyword opportunity list (10–15 keywords), SEM trend observations, content gap opportunities

### 2a — Ban Leng Competitor & Keyword Research
- [ ] WebSearch: `"air conditioner Malaysia" site:google.com` — find who ranks
- [ ] WebSearch: `"beli aircond Malaysia" OR "aircond murah Malaysia" 2025 2026` — keyword trends
- [ ] WebSearch: `"aircond Penang" OR "air conditioner Penang shop"` — local competitor landscape
- [ ] WebSearch: `aircond Malaysia retailer SEO content blog` — find competitor content worth referencing
- [ ] WebFetch top 3 ranking competitor homepages — note their keyword focus, content structure
- [ ] Compile: competitor list with URLs, 3–5 reference content links per competitor, 10–15 keyword opportunities, SEM observations

### 2b — Kalt Competitor & Keyword Research
- [ ] WebSearch: `"aircon filter pad" OR "aircon drip pad" Malaysia brand` — find direct product competitors
- [ ] WebSearch: `"aircon anti mold spray" OR "aircon bacteria spray" Malaysia` — NoStink category keywords
- [ ] WebSearch: `"AC water leakage solution" Malaysia product` — K-Dry category
- [ ] WebSearch: `aircon maintenance product Malaysia brand SEO content` — competitor content landscape
- [ ] WebFetch top 3 competitor product pages — note their keyword targeting, product descriptions
- [ ] Compile: competitor list with URLs, reference content links, 10–15 keyword opportunities, SEM landscape

### 2c — Chillhub Competitor & Keyword Research
- [ ] WebSearch: `"field service management software" Malaysia SME 2025` — local landscape
- [ ] WebSearch: `Jobber ServiceTitan "field service" SaaS SEO blog content` — global competitor content strategy
- [ ] WebSearch: `"job scheduling software" Malaysia aircon company` — niche keyword angle
- [ ] WebSearch: `"invoice software Malaysia" service company` — adjacent category competition
- [ ] WebFetch top 3 competitor SaaS homepages + one blog each — note content strategy
- [ ] Compile: competitor list with URLs, reference content links, 10–15 keyword opportunities, SEM observations

### 2d — TheGuruboss Competitor & Keyword Research
- [ ] WebSearch: `"web design Malaysia" KL Selangor company` — main competitor landscape
- [ ] WebSearch: `"Google Ads Malaysia" agency freelancer` — SEM service keyword landscape
- [ ] WebSearch: `"web design Penang" OR "website design Malaysia freelancer"` — positioning keywords
- [ ] WebSearch: `Malaysia web design company SEO blog content 2025` — competitor content strategy
- [ ] WebFetch top 3–5 competitor web design company homepages — note positioning, keywords, content
- [ ] Compile: competitor list with URLs, reference content links, 10–15 keyword opportunities, SEM pricing/positioning trends

---

## Task 3: Verify Output Directories

**Files:**
- Verify: `C:\Users\ginng\OneDrive\Ginn\Ban Leng\Reports\`
- Verify: `C:\Users\ginng\OneDrive\Ginn\Kalt\Reports\`
- Verify: `C:\Users\ginng\OneDrive\Ginn\Chillhub\Reports\`
- Verify: `C:\Users\ginng\OneDrive\Ginn\Freelance\TheGuruboss\Reports\`

- [ ] Confirm all 4 Reports directories exist (already created in setup)
- [ ] No report from a previous run conflicts with today's filename `seo-analysis-2026-06-20.html`

---

## Task 4: HTML Report Template

**All 4 reports use the same HTML structure. Define it once here.**

**Files:**
- Reference: inline in Tasks 5–8 (not a separate file — each report is self-contained)

The HTML structure for each report:

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>[Company] — SEO & SEM Analysis | June 2026</title>
<style>
  /* Reset + base */
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; font-size: 15px; line-height: 1.6; color: #1a1a1a; background: #f8f9fa; }
  
  /* Layout */
  .container { max-width: 960px; margin: 0 auto; padding: 24px 16px; }
  
  /* Header */
  .report-header { background: #1e3a5f; color: white; padding: 40px; border-radius: 12px; margin-bottom: 32px; }
  .report-header h1 { font-size: 28px; font-weight: 700; margin-bottom: 8px; }
  .report-header .meta { opacity: 0.8; font-size: 14px; }
  
  /* Score badge */
  .score-badge { display: inline-block; padding: 8px 20px; border-radius: 24px; font-size: 22px; font-weight: 700; }
  .score-good { background: #dcfce7; color: #16a34a; }
  .score-warn { background: #fef9c3; color: #854d0e; }
  .score-bad  { background: #fee2e2; color: #dc2626; }
  
  /* Sections */
  .section { background: white; border-radius: 12px; padding: 28px; margin-bottom: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); }
  .section h2 { font-size: 18px; font-weight: 700; color: #1e3a5f; margin-bottom: 16px; padding-bottom: 10px; border-bottom: 2px solid #e5e7eb; }
  .section h3 { font-size: 15px; font-weight: 600; color: #374151; margin: 16px 0 8px; }
  
  /* Issue tags */
  .tag { display: inline-block; padding: 2px 10px; border-radius: 12px; font-size: 12px; font-weight: 600; margin: 2px; }
  .tag-critical { background: #fee2e2; color: #dc2626; }
  .tag-warning  { background: #fef9c3; color: #92400e; }
  .tag-good     { background: #dcfce7; color: #16a34a; }
  
  /* Lists */
  ul.checklist { list-style: none; }
  ul.checklist li { padding: 6px 0; padding-left: 24px; position: relative; }
  ul.checklist li::before { content: '→'; position: absolute; left: 0; color: #6b7280; }
  
  /* Keyword chips */
  .keyword-chip { display: inline-block; background: #eff6ff; color: #1d4ed8; padding: 4px 12px; border-radius: 16px; font-size: 13px; margin: 3px; }
  
  /* Competitor cards */
  .competitor-card { border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px; margin-bottom: 12px; }
  .competitor-card h4 { font-weight: 600; margin-bottom: 6px; }
  .competitor-card a { color: #2563eb; text-decoration: none; font-size: 13px; display: inline-block; margin: 2px 0; }
  .competitor-card a:hover { text-decoration: underline; }
  
  /* Recommendation cards */
  .rec-card { border-left: 4px solid #1e3a5f; padding: 12px 16px; background: #f8faff; margin-bottom: 10px; border-radius: 0 8px 8px 0; }
  .rec-card .priority { font-size: 11px; font-weight: 700; text-transform: uppercase; color: #6b7280; margin-bottom: 4px; }
  
  /* Table */
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  th { background: #f1f5f9; padding: 10px 12px; text-align: left; font-weight: 600; color: #374151; }
  td { padding: 10px 12px; border-bottom: 1px solid #f1f5f9; }
  tr:last-child td { border-bottom: none; }
  
  /* Footer */
  .report-footer { text-align: center; color: #9ca3af; font-size: 13px; padding: 24px 0; }
</style>
</head>
<body>
<div class="container">

  <!-- HEADER -->
  <div class="report-header">
    <h1>[Company Name] — SEO & SEM Analysis</h1>
    <div class="meta">Generated: June 20, 2026 · [website URL] · Prepared by TheGuruboss</div>
    <div style="margin-top:16px">
      Overall SEO Health: <span class="score-badge [score-class]">[SCORE]/100</span>
    </div>
  </div>

  <!-- SECTION 1: EXECUTIVE SUMMARY -->
  <div class="section">
    <h2>Executive Summary</h2>
    <p>[2–3 sentence overview of the site's SEO status]</p>
    <h3>Top Priority Actions</h3>
    <ol style="padding-left:20px; margin-top:8px">
      <li style="margin-bottom:6px"><strong>[Action 1]</strong> — [why it matters, expected impact]</li>
      <li style="margin-bottom:6px"><strong>[Action 2]</strong> — [why it matters, expected impact]</li>
      <li style="margin-bottom:6px"><strong>[Action 3]</strong> — [why it matters, expected impact]</li>
    </ol>
  </div>

  <!-- SECTION 2: TECHNICAL SEO -->
  <div class="section">
    <h2>Technical SEO</h2>
    <table>
      <tr><th>Metric</th><th>Value</th><th>Status</th></tr>
      <tr><td>LCP (Mobile)</td><td>[value]</td><td><span class="tag [class]">[status]</span></td></tr>
      <tr><td>LCP (Desktop)</td><td>[value]</td><td><span class="tag [class]">[status]</span></td></tr>
      <tr><td>CLS</td><td>[value]</td><td><span class="tag [class]">[status]</span></td></tr>
      <tr><td>Performance Score (Mobile)</td><td>[value]/100</td><td><span class="tag [class]">[status]</span></td></tr>
      <tr><td>HTTPS</td><td>[yes/no]</td><td><span class="tag [class]">[status]</span></td></tr>
      <tr><td>XML Sitemap</td><td>[found/missing]</td><td><span class="tag [class]">[status]</span></td></tr>
      <tr><td>robots.txt</td><td>[found/missing]</td><td><span class="tag [class]">[status]</span></td></tr>
      <tr><td>Schema Markup</td><td>[types found]</td><td><span class="tag [class]">[status]</span></td></tr>
    </table>
    <h3>Issues Found</h3>
    <ul class="checklist">
      <!-- One li per issue with severity tag -->
    </ul>
  </div>

  <!-- SECTION 3: CONTENT QUALITY -->
  <div class="section">
    <h2>Content Quality</h2>
    <h3>E-E-A-T Assessment</h3>
    <p>[Assessment paragraph]</p>
    <h3>Keyword Coverage</h3>
    <p>[What keywords the site is currently targeting, what's missing]</p>
    <h3>Content Gaps</h3>
    <ul class="checklist">
      <!-- List gaps -->
    </ul>
  </div>

  <!-- SECTION 4: GEO / AI SEARCH VISIBILITY -->
  <div class="section">
    <h2>GEO — AI Search Visibility</h2>
    <table>
      <tr><th>Platform</th><th>Visibility</th><th>Notes</th></tr>
      <tr><td>Google AI Overviews</td><td><span class="tag [class]">[status]</span></td><td>[notes]</td></tr>
      <tr><td>ChatGPT</td><td><span class="tag [class]">[status]</span></td><td>[notes]</td></tr>
      <tr><td>Perplexity</td><td><span class="tag [class]">[status]</span></td><td>[notes]</td></tr>
      <tr><td>llms.txt</td><td><span class="tag [class]">[present/missing]</span></td><td>[notes]</td></tr>
    </table>
    <h3>Recommendations</h3>
    <ul class="checklist">
      <!-- GEO improvement actions -->
    </ul>
  </div>

  <!-- SECTION 5: INDUSTRY TRENDS & KEYWORDS -->
  <div class="section">
    <h2>Industry Trends & Keyword Opportunities</h2>
    <h3>Current Trends</h3>
    <p>[2–3 paragraph narrative on industry search trends]</p>
    <h3>High-Opportunity Keywords</h3>
    <div style="margin-top:8px">
      <!-- keyword chips -->
      <span class="keyword-chip">[keyword]</span>
    </div>
    <h3>SEM Landscape</h3>
    <p>[What competitors are advertising, keyword competition level, estimated cost direction]</p>
  </div>

  <!-- SECTION 6: COMPETITOR ANALYSIS -->
  <div class="section">
    <h2>Competitor Analysis</h2>
    <p style="margin-bottom:16px">[Overview sentence about the competitive landscape]</p>
    <!-- One card per competitor -->
    <div class="competitor-card">
      <h4>[Competitor Name] — <a href="[url]" target="_blank">[domain]</a></h4>
      <p style="font-size:13px; color:#4b5563; margin-bottom:8px">[What they do well in SEO/SEM]</p>
      <strong style="font-size:12px; color:#6b7280">Content worth studying:</strong><br>
      <a href="[url]" target="_blank">📄 [Page title / description]</a><br>
      <a href="[url]" target="_blank">📄 [Page title / description]</a>
    </div>
  </div>

  <!-- SECTION 7: CONTENT RECOMMENDATIONS -->
  <div class="section">
    <h2>Content Recommendations</h2>
    <p style="margin-bottom:16px">Prioritized content to create based on keyword opportunities and competitive gaps.</p>
    <!-- One card per recommendation -->
    <div class="rec-card">
      <div class="priority">Priority 1 — Quick Win</div>
      <strong>[Content title / topic]</strong>
      <p style="font-size:13px; margin-top:4px; color:#374151">[Why: what gap it fills, which keywords it targets]</p>
      <div style="margin-top:6px">
        <span class="keyword-chip">[target keyword 1]</span>
        <span class="keyword-chip">[target keyword 2]</span>
      </div>
      <p style="font-size:12px; margin-top:6px; color:#6b7280">Format: [Blog post / Landing page / FAQ / Product page]</p>
    </div>
  </div>

  <div class="report-footer">
    SEO & SEM Analysis · June 2026 · Prepared by <a href="https://theguruboss.com" target="_blank" style="color:#9ca3af">TheGuruboss</a>
  </div>

</div>
</body>
</html>
```

---

## Task 5: Generate Ban Leng HTML Report

**Files:**
- Create: `C:\Users\ginng\OneDrive\Ginn\Ban Leng\Reports\seo-analysis-2026-06-20.html`

**Interfaces:**
- Consumes: Task 1a audit findings + Task 2a competitor/keyword data
- Produces: standalone HTML report file

- [ ] Combine Task 1a audit findings + Task 2a competitor/keyword research
- [ ] Fill all template sections with Ban Leng-specific data
- [ ] Local SEO section: include NAP consistency check, GBP signals (Ban Leng is Penang-based, local pack matters)
- [ ] Competitor cards: include 3–5 Malaysia AC retailers with clickable reference links
- [ ] Keywords: focus on Penang + Malaysia AC retail keywords (mix of English + Malay)
- [ ] Content recs: at least 5 specific topics with target keywords
- [ ] Write HTML to `C:\Users\ginng\OneDrive\Ginn\Ban Leng\Reports\seo-analysis-2026-06-20.html`
- [ ] Verify: open file path, confirm all 7 sections render, all competitor links use `target="_blank"`

---

## Task 6: Generate Kalt HTML Report

**Files:**
- Create: `C:\Users\ginng\OneDrive\Ginn\Kalt\Reports\seo-analysis-2026-06-20.html`

**Interfaces:**
- Consumes: Task 1b audit findings + Task 2b competitor/keyword data
- Produces: standalone HTML report file

- [ ] Combine Task 1b audit findings + Task 2b competitor/keyword research
- [ ] Fill all template sections with Kalt-specific data
- [ ] Product pages section: assess K-Dry, Air+, NoStink individual page SEO quality
- [ ] Competitor cards: include AC maintenance product brands with reference links to their product pages and content
- [ ] Keywords: product-specific keywords (water leakage, mold, bacteria, filter pad, etc.)
- [ ] Content recs: product education content, problem-solution articles, comparison pages
- [ ] Write HTML to `C:\Users\ginng\OneDrive\Ginn\Kalt\Reports\seo-analysis-2026-06-20.html`
- [ ] Verify: open file path, confirm all 7 sections render, all competitor links use `target="_blank"`

---

## Task 7: Generate Chillhub HTML Report

**Files:**
- Create: `C:\Users\ginng\OneDrive\Ginn\Chillhub\Reports\seo-analysis-2026-06-20.html`

**Interfaces:**
- Consumes: Task 1c audit findings + Task 2c competitor/keyword data
- Produces: standalone HTML report file

- [ ] Combine Task 1c audit findings + Task 2c competitor/keyword research
- [ ] Fill all template sections with Chillhub-specific data
- [ ] B2B SaaS section: assess landing page conversion copy, feature pages, pricing page SEO
- [ ] Competitor cards: include Jobber, ServiceTitan, regional SaaS players with content reference links
- [ ] Keywords: field service management, job scheduling, invoice software, Malaysia SME software
- [ ] Content recs: case studies, feature comparison pages, ROI calculators, industry-specific landing pages
- [ ] Write HTML to `C:\Users\ginng\OneDrive\Ginn\Chillhub\Reports\seo-analysis-2026-06-20.html`
- [ ] Verify: open file path, confirm all 7 sections render, all competitor links use `target="_blank"`

---

## Task 8: Generate TheGuruboss HTML Report

**Files:**
- Create: `C:\Users\ginng\OneDrive\Ginn\Freelance\TheGuruboss\Reports\seo-analysis-2026-06-20.html`

**Interfaces:**
- Consumes: Task 1d audit findings + Task 2d competitor/keyword data
- Produces: standalone HTML report file

- [ ] Combine Task 1d audit findings + Task 2d competitor/keyword research
- [ ] Fill all template sections with TheGuruboss-specific data
- [ ] Personal brand section: assess E-E-A-T signals, authority markers, portfolio visibility
- [ ] Competitor cards: include Malaysia web design companies + Google Ads agencies with content reference links
- [ ] Keywords: web design Malaysia, Google SEM Malaysia, website design KL, Google Ads agency Penang
- [ ] Content recs: portfolio case studies, service landing pages, comparison/vs pages, local service pages
- [ ] Write HTML to `C:\Users\ginng\OneDrive\Ginn\Freelance\TheGuruboss\Reports\seo-analysis-2026-06-20.html`
- [ ] Verify: open file path, confirm all 7 sections render, all competitor links use `target="_blank"`

---

## Self-Review Checklist

- [ ] All 7 report sections covered in every task (5–8)? ✅
- [ ] Ban Leng local SEO included? ✅ (Task 5, Task 1a)
- [ ] Competitor reference links clickable? ✅ (target="_blank" in template)
- [ ] Keyword data directional only (no false volume numbers)? ✅ (Global Constraints)
- [ ] All output paths match spec? ✅
- [ ] HTML is self-contained (no external deps)? ✅ (inline CSS in template)
- [ ] English only? ✅ (Global Constraints)
- [ ] TheGuruboss Reports dir created? ✅ (Task 3)
