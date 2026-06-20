---
name: seo-analysis
description: Run Google SEO & SEM competitor analysis for Ban Leng, Kalt, Chillhub, and/or TheGuruboss. Audits technical SEO, content quality, GEO/AI search visibility, keyword trends, and competitor landscape. Generates standalone client-ready HTML reports saved to each company's Reports folder.
---

# SEO & SEM Analysis Skill

Run this skill when the user wants to audit any of the four companies' Google SEO health, check AI search visibility (GEO), research competitor keywords/content, or generate an SEO report.

## Step 1 — Confirm scope

If the user didn't specify, ask:
> "要分析哪个公司？Ban Leng、Kalt、Chillhub、TheGuruboss，还是全部？"

| Company | URL | Report Output Path |
|---------|-----|-------------------|
| Ban Leng | https://ban-leng.com/ | `C:\Users\ginng\OneDrive\Ginn\Ban Leng\Reports\seo-analysis-YYYY-MM-DD.html` |
| Kalt | https://kalt.com.my/ | `C:\Users\ginng\OneDrive\Ginn\Kalt\Reports\seo-analysis-YYYY-MM-DD.html` |
| Chillhub | https://chillhub.com.my/ | `C:\Users\ginng\OneDrive\Ginn\Chillhub\Reports\seo-analysis-YYYY-MM-DD.html` |
| TheGuruboss | https://theguruboss.com/ | `C:\Users\ginng\OneDrive\Ginn\Freelance\TheGuruboss\Reports\seo-analysis-YYYY-MM-DD.html` |

## Step 2 — Run SEO audit per company

For each company, invoke these skills:

```
claude-seo:seo-audit    → full site audit (technical, content, schema, sitemap, speed)
claude-seo:seo-geo      → GEO / AI search visibility (Google AI Overviews, ChatGPT, Perplexity, llms.txt)
claude-seo:seo-local    → LOCAL SEO — BAN LENG ONLY (GBP, NAP, map pack, local citations)
```

Also call PageSpeed Insights MCP for Core Web Vitals:
```
mcp__pagespeed-insights__get_performance_summary  url=[company URL]  strategy=mobile
mcp__pagespeed-insights__get_performance_summary  url=[company URL]  strategy=desktop
```

## Step 3 — Competitor & keyword research (WebSearch)

Run these WebSearch queries per company:

**Ban Leng:**
- `"air conditioner Malaysia" buy shop retailer`
- `"aircond murah" OR "beli aircond" Malaysia`
- `"aircond Penang" dealer shop`

**Kalt:**
- `"aircon filter pad" Malaysia brand buy`
- `"aircon anti bacteria spray" Malaysia product`
- `"aircond bocor" OR "aircond busuk" solution product`

**Chillhub:**
- `"field service management software" Malaysia SME`
- `Jobber ServiceTitan "field service" SaaS blog content`
- `"best FSM software Malaysia" site comparison`

**TheGuruboss:**
- `"web design Malaysia" company KL Selangor`
- `"Google Ads Malaysia" agency freelancer`
- `"website design Malaysia" price package`

WebFetch top 3 competitors per company — note their keyword focus, content structure, and reference URLs.

## Step 4 — Generate HTML report

Write a standalone HTML report for each company. Use the report template from:
`docs/superpowers/plans/2026-06-20-seo-competitor-analysis.md` (Task 4 section)

**7 mandatory sections:**
1. Executive Summary (score badge + top 3 actions)
2. Technical SEO (Core Web Vitals table + severity-tagged issues)
3. Content Quality (E-E-A-T + keyword gaps)
4. GEO / AI Search Visibility (platform status table)
5. Industry Trends & Keywords (trend narrative + keyword chips + SEM landscape)
6. Competitor Analysis (competitor cards + clickable reference links with `target="_blank"`)
7. Content Recommendations (5+ cards with target keywords + content format)

**Constraints:**
- Standalone HTML, no external CSS/JS
- English (client-facing report)
- critical = #dc2626 | warning = #d97706 | good = #16a34a
- Footer: Prepared by TheGuruboss → https://theguruboss.com
- No fabricated search volumes — use directional language only

## Step 5 — Present findings

After report(s) are generated, present a Chinese summary:

```
[公司] SEO分析完成 ✓
分数：[X]/100
最关键问题：[1句]
最大机会：[1句]
报告：[完整路径]
```

## Recommended cadence

Run SEO analysis every **3 months** (quarterly) per company, or after significant website changes.

## Reference: Previous analysis

The 2026-06-20 analysis findings are stored in:
```
.superpowers/sdd/research-ban-leng.md
.superpowers/sdd/research-kalt.md
.superpowers/sdd/research-chillhub.md
.superpowers/sdd/research-theguruboss.md
```
Use these as baselines when re-running analysis to detect drift.
