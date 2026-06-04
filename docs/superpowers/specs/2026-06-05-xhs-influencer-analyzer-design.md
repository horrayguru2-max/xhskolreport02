# XiaoHongShu Influencer Analyzer — Design Spec

**Date:** 2026-06-05  
**Status:** Approved

---

## Overview

A two-component system for automatically scraping a XiaoHongShu influencer's public profile data and producing a structured brand-collaboration analysis report. Designed for maximum token efficiency: one scrape command, one skill invocation, one complete report.

---

## Architecture

```
Step 1 (one-time)   ! node tools/xhs/xhs-login.js
                    → Browser opens, user logs in manually, cookies saved to cookies.json

Step 2 (per analysis)  ! node tools/xhs/xhs-scrape.js <profile_url>
                    → Playwright fetches data headlessly, outputs JSON to stdout → Claude context

Step 3              /xhs-influencer-analyzer
                    → Skill reads JSON, calculates all metrics, outputs full report
```

---

## Component 1: Scraper

### Files

```
tools/xhs/
├── package.json
├── xhs-login.js       # One-time login, saves session cookies
├── xhs-scrape.js      # Main scraper
└── cookies.json       # Saved session (gitignored)
```

### xhs-login.js

- Launches Playwright Chromium in **headed mode** (visible browser)
- Navigates to `https://www.xiaohongshu.com`
- Waits for user to complete login manually (detects login success by URL change or element presence)
- Saves cookies to `cookies.json`
- Exits

### xhs-scrape.js

**Input:** XiaoHongShu profile URL (CLI argument)  
**Output:** JSON to stdout

**Steps:**
1. Load cookies from `cookies.json`; if missing or expired, print error and exit with instructions to re-run login
2. Navigate to profile URL
3. Extract profile data (see schema below)
4. Scroll down to load posts, collect last 10 posts
5. For each post, extract engagement data
6. Print JSON to stdout and exit

**Timing:** Random 1–3 second delays between page interactions to reduce detection risk.  
**Timeout:** 30 seconds per page load; exits with clear error if exceeded.

### JSON Output Schema

```json
{
  "profile": {
    "username": "string",
    "display_name": "string",
    "followers": 12400,
    "following": 230,
    "total_likes": 45600,
    "total_collections": 23100,
    "bio": "string",
    "verified": false,
    "profile_url": "string"
  },
  "posts": [
    {
      "title": "string",
      "type": "图文 | 视频",
      "date": "YYYY-MM-DD",
      "likes": 1200,
      "collections": 890,
      "comments": 45,
      "shares": 120,    // optional — not always publicly visible
      "url": "string"
    }
  ],
  "scraped_at": "ISO8601 timestamp"
}
```

**Note:** XiaoHongShu does not expose impression/reach data publicly. All metrics are based on visible engagement counts only.

---

## Component 2: Skill

**File:** `.claude/skills/xhs-influencer-analyzer.md`  
**Trigger:** `/xhs-influencer-analyzer`  
**Input:** JSON from scraper (present in Claude context)

### Calculated Metrics

| Metric | Formula |
|--------|---------|
| Avg. Likes | sum(likes) / 10 |
| Avg. Collections | sum(collections) / 10 |
| Avg. Comments | sum(comments) / 10 |
| Engagement Rate | (avg_likes + avg_collections + avg_comments) / followers × 100 |
| Save/Like Ratio | avg_collections / avg_likes (>0.8 = high seeding power) |
| Viral Post Rate | posts with likes > 1000 / total posts |
| Data Stability | std_dev(likes) / avg_likes (lower = more stable) |
| Ad Density | posts containing ad keywords (#广告, #合作, brand mentions) / total posts |

### Report Structure

1. **账号基本数据** — followers, total likes, total collections, bio, verified status
2. **最近10篇笔记表现** — table with per-post metrics
3. **互动指标分析** — ER, save/like ratio, viral rate, stability score
4. **内容定位 + 粉丝画像推测** — inferred from post titles, hashtags, content themes
5. **广告浓度 + 疑似买粉判断** — ad density %, anomaly flags (e.g. high followers but very low engagement)
6. **品牌合作评估** — fit assessment for Ban Leng / Kalt / Chillhub based on content category and audience
7. **商业价值等级** — Low / Medium / High with reasoning
8. **合作风险** — identified risks (over-commercialized, unstable data, niche mismatch, etc.)

### Brand Fit Logic

The skill cross-references content category and audience profile against:
- **Ban Leng:** Family/home lifestyle, Malaysian Chinese homeowners, warm tone
- **Kalt:** Home improvement, property owners, professional tone  
- **Chillhub:** Tech-savvy, younger demographic, modern tone

If a fit is identified, the skill references the matching brand's XHS template style to suggest content direction.

### Fake Engagement Flags

The skill flags potential fake engagement when:
- Engagement rate is abnormally high (>15%) with low follower-relative comments
- Save/like ratio is near zero (bots typically don't save)
- Post performance is highly irregular (one viral post, rest near-zero)
- Follower count is high but comment count is disproportionately low vs. likes (scraper captures count only, not content)

---

## Limitations

- No access to impression/reach data (not public on XiaoHongShu)
- Post count fixed at last 10 posts visible on profile page
- Session cookies expire; re-login required periodically (~7–14 days)
- XiaoHongShu frontend changes may break selectors; scraper will need occasional maintenance

---

## Security

- `cookies.json` must be added to `.gitignore`
- Login uses real account credentials entered manually — no passwords stored in code
- Scraper uses a dedicated spare account to avoid risking the main account

---

## Out of Scope

- Batch analysis of multiple accounts in one run
- Historical trend data (no time-series storage)
- Automated scheduling or cron jobs
