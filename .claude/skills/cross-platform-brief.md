---
name: cross-platform-brief
description: Generate cross-platform content brief combining TikTok + Facebook + XiaoHongShu research data into 5 actionable content ideas per client. Use this skill whenever the user asks for cross-platform content recommendations, combined social media strategy, or wants to turn TikTok/FB/XHS research into a content plan. Trigger on phrases like "跨平台内容", "cross-platform brief", "结合三个平台", "根据数据给内容建议", "TikTok FB XHS 内容策略", or any request to synthesize social media research into content ideas for Ban Leng, Kalt, or Chillhub. Also trigger when the user asks to "update" or "re-run" the cross-platform brief. NOTE: For a full 6-tab integrated dashboard (FB+IG+TikTok+XHS+SEO Blog) with 10 cross-platform ideas + per-platform analysis, use the social-media-hub skill instead.
---

# Cross-Platform Content Brief Skill

Generate a combined TikTok + Facebook/IG + XiaoHongShu (XHS) content strategy report for one or all three retained clients, saved as individual HTML files.

## When to run

Run when the user asks for content recommendations that combine research from multiple platforms, or after any of these research runs complete:
- TikTok insights (`tiktok-insights` skill)
- FB competitor research (`fb-competitor-research` skill / `run.js`)
- XHS keyword research (`xhs-research` skill)

## Clients

| Client | Base Path | Brand Color |
|--------|-----------|-------------|
| Ban Leng Air Conditioning | `C:\Users\ginng\OneDrive\Ginn\Ban Leng\` | `#1a73e8` / `#0d47a1` |
| Kalt Aircon Maintenance | `C:\Users\ginng\OneDrive\Ginn\Kalt\` | `#0ea5e9` / `#0369a1` |
| Chillhub System | `C:\Users\ginng\OneDrive\Ginn\Chillhub\` | `#7c3aed` / `#5b21b6` |

## Step 1 — Determine scope

If the user specifies a client, run for that client only. If they say "all" or don't specify, run for all three.

## Step 2 — Read research data

For each client, read whichever data sources exist:

**FB Competitor data (always available):**
- `tools/fb-competitor/keywords.json` — read the `contentRecommendations` array for the client key (`ban-leng`, `kalt`, `chillhub`). This contains competitor-derived insights and content angles.

**TikTok Trend Brief:**
- `[Client Base Path]\Reports\tiktok-trend-brief-YYYY-MM.html` — look for the most recent file. Extract: top hashtags, content angles, hook examples, strategic insights.

**XHS Research Reports:**
- `[Client Base Path]\Reports\xhs-research\` — look for any HTML files. Extract: trending keywords, top post formats, engagement patterns.

If a data source doesn't exist yet, note it as "not yet run" and proceed with what's available — never block on missing data.

## Step 3 — Synthesize 5 cross-platform content ideas

For each client, synthesize exactly **5 content ideas** that:
- Work across TikTok, Facebook/IG, and XHS simultaneously
- Are grounded in the actual research data (not generic)
- Include a specific **hook line** (the opening sentence/visual)
- Specify the **format** (short video / carousel / image post)
- Have **platform-specific adaptation notes** (what changes per platform)
- Include **hashtag recommendations** per platform

### Cross-platform content principles

**Format adaption rules:**
- TikTok: BM or English hook, trending audio, fast-cut video, FYP hashtags
- Facebook/IG: Slightly longer caption allowed, Reels for video, Carousel for comparisons, CTA for DM/enquiry
- XHS: Chinese title with keyword (e.g., "槟城买冷气攻略｜..."), 干货/story format, emoji in body, hashtag at end

**What makes a good cross-platform idea:**
- The *core message* is universal but *language + format* adapts per platform
- Emotionally resonant or educationally useful — not pure promotional
- Visual-first (works without sound on FB, works as image on XHS)

### Per-client content focus

**Ban Leng (Aircon Selling):**
- Price-conscious content (inverter savings, installment)
- Installation BTS / time-lapse
- Brand comparison (Daikin / Midea / Panasonic)
- Local Penang positioning (same-day delivery/install)
- Customer reaction / testimonial

**Kalt (Aircon Maintenance Products):**
- NoStink: mold/smell before-after
- K-Dry: water leakage DIY demo (timed challenge format)
- Technician-as-hero POV (builds authority + B2B reach)
- Cost comparison: DIY Kalt vs calling technician
- Family health angle (Air+ bacteria/indoor air quality)

**Chillhub (Field Service SaaS):**
- WhatsApp chaos vs Chillhub dashboard (visual contrast)
- e-Invoice compliance content (ride trending SME topic)
- Full workflow demo (job card → invoice → e-Invoice)
- Real customer testimonial (time/admin hours saved)
- Feature checklist carousel (SME bosses love at-a-glance)

## Step 4 — Generate HTML report

Generate one HTML file per client. Save to:
```
[Client Base Path]\Reports\cross-platform-brief-YYYY-MM.html
```
Use the current month. Example: `cross-platform-brief-2026-06.html`

### HTML structure

Match the visual style of the existing TikTok brief reports. Use this layout:

```
<header>          — client name, subtitle, platform badges (TikTok / FB / XHS)
<data sources>    — chips showing which research was used
<5 content cards> — one per idea, with:
                    - title + format badge
                    - hook line (styled distinctly)
                    - 3-column platform breakdown (TikTok / FB / XHS notes)
                    - hashtag tags (color-coded: blue=EN, yellow=BM, pink=ZH)
<priority section> — top 3 to produce first with reasoning
<footer>
```

### CSS color coding for hashtags
- `background:#dbeafe; color:#1e40af` — English hashtags
- `background:#fef3c7; color:#92400e` — BM/Malay hashtags  
- `background:#fce7f3; color:#9d174d` — Chinese hashtags

### Reference existing reports

The existing reports are good references for style:
- `C:\Users\ginng\OneDrive\Ginn\Ban Leng\Reports\cross-platform-brief-2026-06.html`
- Same structure applies to Kalt and Chillhub with their brand colors

## Step 5 — Report back

After generating all files, tell the user:
- Which files were created (with paths)
- Any data sources that were missing or not yet run
- The single highest-priority content idea per client to produce first

## Priority logic

Always rank the 3 priorities based on:
1. **Ease of production** (no talent needed = higher priority)
2. **Market validation** (competitor is already running this format = proven)
3. **Cross-platform leverage** (same shoot usable on all 3 = higher priority)
