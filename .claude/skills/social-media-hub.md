---
name: social-media-hub
description: Generate an integrated social media + SEO dashboard for Ban Leng, Kalt, Chillhub, or TheGuruboss. Pulls data from FB competitor research, TikTok insights, XHS research, and SEO analysis into one tabbed HTML report per company. Home tab shows cross-platform overview + 10 content ideas; individual tabs (FB / IG / TikTok / XHS / SEO Blog) show platform analysis + 5 platform-specific content recommendations. Use when the user asks for a combined social media report, integrated content strategy, or "跨平台综合报告". Also use after any research run (FB/TikTok/XHS/SEO) to refresh the dashboard.
---

# Social Media Hub Skill

Generate a tabbed HTML dashboard per company that integrates all social media and SEO research into one client-ready report.

## Clients & Config

| Company | Base Path | Brand Color | TikTok/XHS |
|---------|-----------|-------------|------------|
| Ban Leng | `C:\Users\ginng\OneDrive\Ginn\Ban Leng\` | `#1a73e8` | ✅ Available |
| Kalt | `C:\Users\ginng\OneDrive\Ginn\Kalt\` | `#0ea5e9` | ✅ Available |
| Chillhub | `C:\Users\ginng\OneDrive\Ginn\Chillhub\` | `#7c3aed` | ✅ Available |
| TheGuruboss | `C:\Users\ginng\OneDrive\Ginn\Freelance\TheGuruboss\` | `#f59e0b` | ⏳ Not yet run |

## Step 1 — Confirm scope

If not specified:
> "要生成哪家公司的综合 dashboard？Ban Leng、Kalt、Chillhub、TheGuruboss，还是全部四家？"

## Step 2 — Read all available research data

For each company, read whichever files exist (never block on missing data):

### FB Competitor Data
- `C:\Users\ginng\OneDrive\Ginn\GinnAIAgent\tools\fb-competitor\keywords.json`
  → Read `contentRecommendations` for the client key (`ban-leng`, `kalt`, `chillhub`)
  → TheGuruboss: no FB competitor data — derive from general web design / SEM advertiser knowledge

### TikTok Data
- `[Base Path]\Reports\tiktok-trend-brief-YYYY-MM.html` — use most recent file
  → Extract: top hashtags, trending content angles, hook examples, strategic insights
  → TheGuruboss: **no data** — show empty state (see Step 4)

### XHS Research Data
- `[Base Path]\Reports\xhs-research\` — use most recent HTML file
  → Extract: viral post titles, like counts, content formats, trending keywords
  → TheGuruboss: **no data** — show empty state (see Step 4)

### SEO Analysis Data
- `[Base Path]\Reports\seo-analysis-YYYY-MM-DD.html` — use most recent file
  → Extract: SEO score, keyword opportunities, content gaps, competitor reference links
  → All 4 companies have this data (run 2026-06-20)

If a data source doesn't exist, note it and proceed with what's available.

## Step 3 — Synthesize content

For each company, generate:

### Home tab: 10 Cross-Platform Content Ideas
Each idea must:
- Work across FB + IG + TikTok + XHS simultaneously (or specify which platforms)
- Be grounded in actual research data
- Include: Title, Core Message, Hook Line, Format, Platform Adaptations
- Be ranked by ease of production × market validation × cross-platform leverage

### Per-platform tabs: 5 Platform-Specific Ideas each

**Facebook (FB)**
- Source: FB competitor `contentRecommendations` + competitor ad patterns
- Focus: Longer captions OK, carousel for comparisons, CTA for DM/enquiry, Reels for reach
- Include: competitor angle observed, why this works on FB specifically

**Instagram (IG)**
- Source: Same FB data (Meta ecosystem) but IG-first formatting
- Focus: Visual-first, Reels for reach, Stories for engagement, aesthetic carousel
- Key difference from FB: no long text, single strong visual hook

**TikTok**
- Source: TikTok trend brief data
- Focus: BM or English hook, trending audio context, fast-cut video, FYP hashtags
- Include: top hashtags from brief, trending angle observed

**XHS (小红书)**
- Source: XHS research viral posts
- Focus: Chinese title with keyword (e.g., "槟城买冷气攻略｜..."), 干货/story format, emoji body, hashtag end
- Include: top performing post formats from research

**SEO Blog**
- Source: SEO analysis content recommendations
- Focus: Long-form content targeting keyword opportunities, E-E-A-T signals, internal linking
- Include: target keyword, estimated intent, suggested title, recommended length

### Per-company content focus

**Ban Leng (Aircon Selling):**
- Price-conscious: inverter savings, installment plans
- Installation BTS / time-lapse
- Brand comparison (Daikin / Midea / Panasonic)
- Local Penang positioning (same-day delivery/install)
- Customer testimonials / reactions
- Blog: "Best aircon Malaysia", price guides, brand comparisons

**Kalt (Aircon Maintenance Products):**
- NoStink: mold/smell before-after demo
- K-Dry: water leakage DIY fix (timed challenge)
- Technician-as-hero POV (builds authority + B2B)
- Cost comparison: DIY Kalt vs calling technician
- Air+: family health / indoor air quality angle
- Blog: troubleshooting guides ("why aircon drips water"), product education

**Chillhub (Field Service SaaS):**
- WhatsApp chaos → Chillhub dashboard (visual contrast)
- e-Invoice compliance content (ride SME trending topic)
- Full workflow demo (job card → invoice → e-Invoice)
- Customer testimonial (time/admin hours saved)
- Feature checklist carousel (SME bosses love at-a-glance)
- Blog: "Best FSM software Malaysia", case studies, comparison pages

**TheGuruboss (Web Design + Google SEM):**
- Portfolio case reveals (before/after website)
- "Why your website isn't getting enquiries" (pain point hook)
- Google Ads explained simply (short educational video)
- Client results showcase (with permission)
- Web design red flags to avoid
- Blog: "Web design Malaysia price guide", Google Ads tutorials, local SEO tips

## Step 4 — Generate HTML report

**Output path:** `[Base Path]\Reports\social-media-hub-YYYY-MM.html`
**Filename example:** `social-media-hub-2026-06.html`

### HTML Structure

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>[Company] — Social Media & SEO Hub | [Month Year]</title>
<style>
  /* Reset */
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
         font-size: 15px; line-height: 1.6; color: #1a1a1a; background: #f8f9fa; }

  /* Header */
  .hub-header { background: [BRAND_COLOR]; color: white; padding: 32px 40px; }
  .hub-header h1 { font-size: 26px; font-weight: 700; }
  .hub-header .subtitle { opacity: 0.85; font-size: 14px; margin-top: 4px; }
  .platform-badges { margin-top: 12px; display: flex; gap: 8px; flex-wrap: wrap; }
  .badge { background: rgba(255,255,255,0.2); padding: 3px 12px;
           border-radius: 12px; font-size: 12px; font-weight: 600; }

  /* Tab nav */
  .tab-nav { background: white; border-bottom: 2px solid #e5e7eb;
             display: flex; overflow-x: auto; }
  .tab-btn { padding: 14px 20px; border: none; background: none; cursor: pointer;
             font-size: 14px; font-weight: 600; color: #6b7280; white-space: nowrap;
             border-bottom: 3px solid transparent; margin-bottom: -2px; }
  .tab-btn.active { color: [BRAND_COLOR]; border-bottom-color: [BRAND_COLOR]; }
  .tab-btn:hover:not(.active) { color: #374151; background: #f9fafb; }

  /* Tab content */
  .tab-panel { display: none; max-width: 960px; margin: 0 auto; padding: 28px 16px; }
  .tab-panel.active { display: block; }

  /* Cards */
  .section { background: white; border-radius: 12px; padding: 24px;
             margin-bottom: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); }
  .section h2 { font-size: 17px; font-weight: 700; color: #1e3a5f;
                margin-bottom: 14px; padding-bottom: 10px; border-bottom: 2px solid #e5e7eb; }
  .section h3 { font-size: 14px; font-weight: 600; color: #374151; margin: 14px 0 8px; }

  /* Content idea cards */
  .idea-card { border-left: 4px solid [BRAND_COLOR]; background: #f8faff;
               padding: 14px 16px; margin-bottom: 12px; border-radius: 0 8px 8px 0; }
  .idea-card .idea-num { font-size: 11px; font-weight: 700; text-transform: uppercase;
                          color: #9ca3af; margin-bottom: 4px; }
  .idea-card .idea-title { font-weight: 700; font-size: 15px; margin-bottom: 6px; }
  .idea-card .idea-hook { font-style: italic; color: #374151; font-size: 13px;
                           background: white; padding: 8px 12px; border-radius: 6px;
                           margin-bottom: 8px; border-left: 3px solid #d1d5db; }
  .idea-card .format-badge { display: inline-block; padding: 2px 10px;
                               border-radius: 12px; font-size: 11px; font-weight: 700;
                               background: #e0e7ff; color: #3730a3; margin-bottom: 8px; }

  /* Platform breakdown (3-col) */
  .platform-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 8px; }
  .platform-col { background: white; border-radius: 6px; padding: 10px 12px; font-size: 13px; }
  .platform-col .platform-label { font-weight: 700; font-size: 11px;
                                    text-transform: uppercase; margin-bottom: 4px; }
  .platform-col.fb { border-top: 3px solid #1877f2; }
  .platform-col.ig { border-top: 3px solid #e1306c; }
  .platform-col.tk { border-top: 3px solid #010101; }
  .platform-col.xhs { border-top: 3px solid #ff2442; }
  .platform-col.seo { border-top: 3px solid #34a853; }

  /* Summary table (home overview) */
  .platform-status-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; }
  .status-card { background: white; border-radius: 10px; padding: 16px 12px;
                 text-align: center; box-shadow: 0 1px 3px rgba(0,0,0,0.08); }
  .status-card .platform-icon { font-size: 24px; margin-bottom: 6px; }
  .status-card .platform-name { font-size: 12px; font-weight: 700; color: #6b7280; }
  .status-card .status-label { font-size: 13px; font-weight: 700; margin-top: 6px; }
  .status-ok { color: #16a34a; } .status-warn { color: #d97706; }
  .status-empty { color: #9ca3af; }

  /* Hashtag chips */
  .chip { display: inline-block; padding: 3px 10px; border-radius: 12px;
          font-size: 12px; margin: 2px; }
  .chip-en { background: #dbeafe; color: #1e40af; }
  .chip-bm { background: #fef3c7; color: #92400e; }
  .chip-zh { background: #fce7f3; color: #9d174d; }
  .chip-tag { background: #f3f4f6; color: #374151; }

  /* Empty state */
  .empty-state { text-align: center; padding: 48px 24px; color: #9ca3af; }
  .empty-state .empty-icon { font-size: 40px; margin-bottom: 12px; }
  .empty-state p { font-size: 14px; }

  /* Footer */
  .hub-footer { text-align: center; color: #9ca3af; font-size: 13px; padding: 24px 0; }
</style>
</head>
<body>

<!-- HEADER -->
<div class="hub-header">
  <h1>[Company Name] — Social Media & SEO Hub</h1>
  <div class="subtitle">Integrated Research Dashboard · [Month Year] · Prepared by TheGuruboss</div>
  <div class="platform-badges">
    <span class="badge">📘 Facebook</span>
    <span class="badge">📷 Instagram</span>
    <span class="badge">🎵 TikTok</span>
    <span class="badge">📕 小红书</span>
    <span class="badge">🔍 SEO Blog</span>
  </div>
</div>

<!-- TAB NAVIGATION -->
<div class="tab-nav">
  <button class="tab-btn active" onclick="switchTab('home')">📊 Overview</button>
  <button class="tab-btn" onclick="switchTab('fb')">📘 Facebook</button>
  <button class="tab-btn" onclick="switchTab('ig')">📷 Instagram</button>
  <button class="tab-btn" onclick="switchTab('tiktok')">🎵 TikTok</button>
  <button class="tab-btn" onclick="switchTab('xhs')">📕 小红书</button>
  <button class="tab-btn" onclick="switchTab('seo')">🔍 SEO Blog</button>
</div>

<!-- HOME TAB -->
<div id="tab-home" class="tab-panel active">
  <!-- Platform Status Overview -->
  <div class="section">
    <h2>Platform Status Overview</h2>
    <div class="platform-status-grid">
      <div class="status-card">
        <div class="platform-icon">📘</div>
        <div class="platform-name">FACEBOOK</div>
        <div class="status-label status-[ok|warn|empty]">[Status line]</div>
      </div>
      <!-- repeat for IG, TikTok, XHS, SEO -->
    </div>
  </div>

  <!-- 10 Cross-Platform Content Ideas -->
  <div class="section">
    <h2>10 Cross-Platform Content Ideas</h2>
    <!-- 10x idea-card with platform-grid showing FB/IG, TikTok, XHS adaptations -->
  </div>
</div>

<!-- FACEBOOK TAB -->
<div id="tab-fb" class="tab-panel">
  <div class="section">
    <h2>Facebook — Competitor & Market Analysis</h2>
    <!-- Competitor insights from FB Ad Library research -->
  </div>
  <div class="section">
    <h2>Facebook Content Recommendations</h2>
    <!-- 5 idea-cards FB-specific -->
  </div>
</div>

<!-- INSTAGRAM TAB -->
<div id="tab-ig" class="tab-panel">
  <div class="section">
    <h2>Instagram — Visual Strategy</h2>
    <!-- IG strategy analysis derived from FB data -->
  </div>
  <div class="section">
    <h2>Instagram Content Recommendations</h2>
    <!-- 5 idea-cards IG-specific (Reels, carousel, Stories) -->
  </div>
</div>

<!-- TIKTOK TAB -->
<div id="tab-tiktok" class="tab-panel">
  <!-- For Ban Leng / Kalt / Chillhub: show data -->
  <!-- For TheGuruboss: show empty state -->
  <div class="section">
    <h2>TikTok — Trend Intelligence</h2>
    <!-- Hashtag data, trending angles from TikTok brief -->
  </div>
  <div class="section">
    <h2>TikTok Content Recommendations</h2>
    <!-- 5 idea-cards with hashtag chips (chip-en / chip-bm) -->
  </div>
  <!-- OR empty state for TheGuruboss -->
</div>

<!-- XHS TAB -->
<div id="tab-xhs" class="tab-panel">
  <!-- For Ban Leng / Kalt / Chillhub: show data -->
  <!-- For TheGuruboss: show empty state -->
  <div class="section">
    <h2>小红书 — 爆款规律</h2>
    <!-- Viral post data from XHS research -->
  </div>
  <div class="section">
    <h2>小红书内容建议</h2>
    <!-- 5 idea-cards with Chinese titles, emoji format, chip-zh hashtags -->
  </div>
</div>

<!-- SEO BLOG TAB -->
<div id="tab-seo" class="tab-panel">
  <div class="section">
    <h2>SEO — Keyword & Content Opportunity</h2>
    <!-- Key findings from SEO analysis: score, top gaps, GEO status -->
  </div>
  <div class="section">
    <h2>Blog Content Recommendations</h2>
    <!-- 5 idea-cards: target keyword + intent + title + recommended length -->
  </div>
</div>

<div class="hub-footer">
  Social Media & SEO Hub · [Month Year] ·
  Prepared by <a href="https://theguruboss.com" target="_blank" style="color:#9ca3af">TheGuruboss</a>
</div>

<script>
function switchTab(name) {
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('tab-' + name).classList.add('active');
  event.target.classList.add('active');
}
</script>
</body>
</html>
```

### Empty State HTML (for TheGuruboss TikTok + XHS tabs)
```html
<div class="empty-state">
  <div class="empty-icon">⏳</div>
  <p><strong>暂无数据</strong></p>
  <p style="margin-top:8px">Run the TikTok / XHS research skill to populate this tab.<br>
  Use: <code>tiktok-insights</code> or <code>xhs-research</code></p>
</div>
```

## Step 5 — Report back

After generating all files:
```
[Company] Social Media Hub 生成完成 ✓
路径：[完整路径]
数据来源：FB ✅ | IG ✅ | TikTok [✅/⏳] | XHS [✅/⏳] | SEO ✅
Top pick：[最推荐的1个内容创意]
```

## Data Source Lookup Reference

| Tab | Data Source File |
|-----|-----------------|
| FB | `tools/fb-competitor/keywords.json` → `[client].contentRecommendations` |
| IG | Derived from FB data |
| TikTok | `[Base]\Reports\tiktok-trend-brief-*.html` (latest) |
| XHS | `[Base]\Reports\xhs-research\xhs-research-*.html` (latest) |
| SEO Blog | `[Base]\Reports\seo-analysis-*.html` (latest) |

## Recommended Cadence

Regenerate the hub **monthly** or after any major research run.
Quickest trigger: after FB bi-weekly run, refresh FB + home tabs only (re-run full hub).

## Relation to cross-platform-brief skill

`cross-platform-brief` is a lightweight 3-client, 3-platform, 5-idea version.
`social-media-hub` is the full 4-client, 6-tab, 10+5-idea integrated dashboard.
Both can coexist — cross-platform-brief is faster for quick checks.
