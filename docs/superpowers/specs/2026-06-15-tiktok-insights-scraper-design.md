# TikTok Insights Scraper — Design Spec
Date: 2026-06-15

## Goal
Automated script that logs into TikTok Ads Creative Center and TikTok Creator Center via Playwright, searches a configurable keyword list, and outputs structured JSON + Markdown report for marketing analysis (Ban Leng, Kalt, Chillhub).

---

## Architecture

Two independent scrapers + one orchestrator entry point.

```
tools/tiktok/
├── sessions/
│   ├── ads-user-data/           ← Playwright session for TikTok Ads CC
│   └── creator-user-data/       ← Playwright session for TikTok Creator Center
├── output/
│   ├── tiktok-insights.json     ← Raw merged data
│   └── tiktok-report.md         ← Human/Claude-readable Markdown report
├── keywords.json                ← Keyword config (edit this to change what's searched)
├── tiktok-cc-scrape.js          ← Scraper: TikTok Ads Creative Center
├── tiktok-creator-scrape.js     ← Scraper: TikTok Creator Center Search Insights
├── tiktok-insights.js           ← Main entry point: runs both, merges, writes report
└── package.json
```

**Data flow:**
```
keywords.json
     ↓
tiktok-insights.js
     ├── tiktok-cc-scrape.js   → Hashtag Insights + Keyword Insights + Trending Videos
     └── tiktok-creator-scrape.js → Creator Search Insights
     ↓
output/tiktok-insights.json  (merged raw data)
output/tiktok-report.md      (formatted report)
```

**Run commands:**
```bash
node tiktok-insights.js                # Run everything
node tiktok-cc-scrape.js               # Creative Center only
node tiktok-creator-scrape.js          # Creator Center only
node tiktok-insights.js --setup-ads    # First-time login: TikTok Ads CC
node tiktok-insights.js --setup-creator # First-time login: TikTok Creator Center
```

---

## Session Management

- Playwright `chromium` with persistent context (`userDataDir`) — same pattern as `xhs-pw-scrape.js`
- Two separate session stores, one per platform
- First-time setup: script opens real browser, user logs in manually, presses Enter to save
- Session expiry detection: script checks if redirected to login page → prints actionable error message
- `sessions/` folder added to `.gitignore` — never committed

| Session | Login URL | Storage Path |
|---------|-----------|-------------|
| Ads Creative Center | `ads.tiktok.com` | `sessions/ads-user-data/` |
| Creator Center | `creator.tiktok.com` | `sessions/creator-user-data/` |

---

## Data Sources & Fields

### Source 1: TikTok Ads Creative Center (`tiktok-cc-scrape.js`)

**Hashtag Insights** — Creative Center → Trends → Hashtag
- Per keyword search: hashtag name, post count, view count, 7-day trend direction (up/down/stable), related hashtags list

**Keyword Insights** — Creative Center → Trends → Keyword
- Per keyword: search volume (number), volume level (High/Med/Low), competition level, related keywords list

**Trending Videos** — Creative Center → Top Ads (filtered: MY region + relevant industry)
- Top 10 videos per run: title/description, view count, likes, hashtags used, direct TikTok URL

### Source 2: TikTok Creator Center (`tiktok-creator-scrape.js`)

**Creator Search Insights** — creator.tiktok.com → Search Insights
- Per keyword: search volume level (High/Med/Low), search trend (rising/stable/falling), related keyword suggestions

---

## Keyword Config

`keywords.json` — edit this file to control what gets searched:

```json
{
  "keywords": [
    "aircon",
    "airconditioner",
    "airconditionermalaysia",
    "airconmaintenance",
    "accountingsoftware",
    "ERPmalaysia",
    "fieldservicemanagement",
    "serviceteam"
  ],
  "country": "MY",
  "period": "7"
}
```

---

## Output Formats

### JSON (`output/tiktok-insights.json`)
```json
{
  "generated_at": "2026-06-15T10:00:00Z",
  "country": "MY",
  "period_days": 7,
  "hashtags": [
    {
      "tag": "aircon",
      "posts": 125000,
      "views": 890000000,
      "trend": "up",
      "related": ["airconmalaysia", "airconcleaning"]
    }
  ],
  "keywords": [
    {
      "keyword": "aircon malaysia",
      "volume": 890000,
      "volume_level": "High",
      "competition": "Medium",
      "related": ["aircon cleaning", "aircon repair"]
    }
  ],
  "trending_videos": [
    {
      "title": "Aircon kotor macam ni...",
      "views": 2500000,
      "likes": 45000,
      "hashtags": ["#aircon", "#aircleaning"],
      "url": "https://www.tiktok.com/@user/video/..."
    }
  ],
  "creator_search": [
    {
      "keyword": "aircon smell",
      "volume_level": "High",
      "trend": "rising",
      "related": ["aircon bacteria", "aircon mold"]
    }
  ]
}
```

### Markdown Report (`output/tiktok-report.md`)

```markdown
# TikTok Insights Report — MY
Generated: 2026-06-15 | Period: 7 days

## 🔥 Top Hashtags by Views
| Hashtag | Posts | Views | Trend | Related |
|---------|-------|-------|-------|---------|
| #aircon | 125K | 890M | ↑ | #airconmalaysia, #airconcleaning |

## 🔍 Keyword Search Volume
| Keyword | Volume | Level | Competition |
|---------|--------|-------|-------------|
| aircon malaysia | 890K | High | Medium |

## 🎬 Trending Videos (Top 10)
1. **"Aircon kotor macam ni..."** — 2.5M views | #aircon #aircleaning
   🔗 https://www.tiktok.com/@user/video/...

## 🔎 Creator Search Insights
| Keyword | Search Level | Trend |
|---------|-------------|-------|
| aircon smell | High | Rising |
```

---

## Error Handling

- Session expired → clear error message with `--setup-*` command to re-login
- Element not found (UI changed) → skip that data type, log warning, continue
- Network timeout → retry once, then skip with warning
- Partial success is acceptable: report includes whatever was successfully scraped

---

## Dependencies

- `playwright` (already in `tools/xhs/package.json` — will add `tools/tiktok/package.json`)
- No additional dependencies

---

## Out of Scope

- Scheduling (can be set up separately via Windows Task Scheduler after the script works)
- MCP integration (possible future addition)
- TikTok API (official API requires application approval — Playwright approach avoids this)
