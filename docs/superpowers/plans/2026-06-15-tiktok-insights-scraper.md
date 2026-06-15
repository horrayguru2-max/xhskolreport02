# TikTok Insights Scraper Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Playwright-based scraper that logs into TikTok Ads Creative Center + TikTok Creator Center, searches a configurable keyword list, and outputs a JSON data file + Markdown report for marketing analysis.

**Architecture:** Two independent scrapers (`tiktok-cc-scrape.js`, `tiktok-creator-scrape.js`) + one orchestrator (`tiktok-insights.js`). Each scraper uses a Playwright persistent context (saved session) so login only happens once. The orchestrator runs both, merges results, and writes `output/tiktok-insights.json` + `output/tiktok-report.md`.

**Tech Stack:** Node.js, Playwright (chromium), no other dependencies.

---

## File Map

| File | Create/Modify | Responsibility |
|------|--------------|----------------|
| `tools/tiktok/package.json` | Create | Dependencies + npm scripts |
| `tools/tiktok/.gitignore` | Create | Exclude sessions/, output/ |
| `tools/tiktok/keywords.json` | Create | Keyword config |
| `tools/tiktok/tiktok-cc-scrape.js` | Create | Creative Center: hashtags, keywords, trending videos |
| `tools/tiktok/tiktok-creator-scrape.js` | Create | Creator Center: search insights |
| `tools/tiktok/tiktok-insights.js` | Create | Orchestrator + session setup + report generator |
| `tools/tiktok/tests/report.test.js` | Create | Unit tests for pure report-generation functions |

---

## Task 1: Project Scaffold

**Files:**
- Create: `tools/tiktok/package.json`
- Create: `tools/tiktok/.gitignore`
- Create: `tools/tiktok/keywords.json`
- Create: `tools/tiktok/output/.gitkeep`

- [ ] **Step 1: Create `tools/tiktok/package.json`**

```json
{
  "name": "tiktok-insights",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "start": "node tiktok-insights.js",
    "setup:ads": "node tiktok-insights.js --setup-ads",
    "setup:creator": "node tiktok-insights.js --setup-creator",
    "test": "node --test tests/report.test.js"
  },
  "dependencies": {
    "playwright": "^1.44.0"
  }
}
```

- [ ] **Step 2: Create `tools/tiktok/.gitignore`**

```
sessions/
output/tiktok-insights.json
output/tiktok-report.md
node_modules/
```

- [ ] **Step 3: Create `tools/tiktok/keywords.json`**

```json
{
  "keywords": [
    "aircon",
    "airconditioner",
    "airconditionermalaysia",
    "airconmaintenance",
    "airconmalaysia",
    "accountingsoftware",
    "ERPmalaysia",
    "fieldservicemanagement",
    "serviceteam"
  ],
  "country": "MY",
  "period": "7"
}
```

- [ ] **Step 4: Create output directory placeholder**

```bash
mkdir -p tools/tiktok/output tools/tiktok/sessions tools/tiktok/tests
echo "" > tools/tiktok/output/.gitkeep
```

- [ ] **Step 5: Install dependencies**

```bash
cd tools/tiktok && npm install && npx playwright install chromium
```

Expected output: Playwright and Chromium installed successfully.

- [ ] **Step 6: Commit**

```bash
git add tools/tiktok/package.json tools/tiktok/.gitignore tools/tiktok/keywords.json tools/tiktok/output/.gitkeep
git commit -m "feat: scaffold tiktok-insights tool"
```

---

## Task 2: Report Generator (Pure Functions + Tests)

These are the only unit-testable parts of the system. Build and test them first.

**Files:**
- Create: `tools/tiktok/tiktok-insights.js` (report functions only, no scraping yet)
- Create: `tools/tiktok/tests/report.test.js`

- [ ] **Step 1: Write failing tests in `tools/tiktok/tests/report.test.js`**

```javascript
'use strict';
const { strict: assert } = require('assert');
const { test } = require('node:test');
const { formatNum, trendArrow, buildReport } = require('../tiktok-insights');

test('formatNum formats millions', () => {
  assert.equal(formatNum(890000000), '890M');
});

test('formatNum formats thousands', () => {
  assert.equal(formatNum(125000), '125K');
});

test('formatNum handles small numbers', () => {
  assert.equal(formatNum(500), '500');
});

test('trendArrow maps up', () => {
  assert.equal(trendArrow('up'), '↑');
});

test('trendArrow maps down', () => {
  assert.equal(trendArrow('down'), '↓');
});

test('trendArrow maps stable', () => {
  assert.equal(trendArrow('stable'), '→');
});

test('buildReport returns markdown string with all sections', () => {
  const data = {
    generated_at: '2026-06-15T10:00:00Z',
    country: 'MY',
    period_days: 7,
    hashtags: [{ tag: 'aircon', posts: 125000, views: 890000000, trend: 'up', related: ['airconmalaysia'] }],
    keywords: [{ keyword: 'aircon malaysia', volume: 890000, volume_level: 'High', competition: 'Medium', related: [] }],
    trending_videos: [{ title: 'Test video', views: 2500000, likes: 45000, hashtags: ['#aircon'], url: 'https://tiktok.com/x' }],
    creator_search: [{ keyword: 'aircon smell', volume_level: 'High', trend: 'rising', related: [] }],
  };
  const md = buildReport(data);
  assert.ok(md.includes('# TikTok Insights Report'));
  assert.ok(md.includes('## 🔥 Top Hashtags'));
  assert.ok(md.includes('## 🔍 Keyword Search Volume'));
  assert.ok(md.includes('## 🎬 Trending Videos'));
  assert.ok(md.includes('## 🔎 Creator Search Insights'));
  assert.ok(md.includes('#aircon'));
  assert.ok(md.includes('890M'));
  assert.ok(md.includes('https://tiktok.com/x'));
});
```

- [ ] **Step 2: Run tests — verify they fail**

```bash
cd tools/tiktok && npm test
```

Expected: `ERR_MODULE_NOT_FOUND` or similar — `tiktok-insights.js` doesn't exist yet.

- [ ] **Step 3: Create `tools/tiktok/tiktok-insights.js` with pure functions only**

```javascript
'use strict';
const fs = require('fs');
const path = require('path');

function formatNum(n) {
  if (n >= 1_000_000) return Math.round(n / 1_000_000) + 'M';
  if (n >= 1_000) return Math.round(n / 1_000) + 'K';
  return String(n);
}

function trendArrow(trend) {
  if (trend === 'up') return '↑';
  if (trend === 'down') return '↓';
  return '→';
}

function buildReport(data) {
  const date = new Date(data.generated_at).toISOString().slice(0, 10);
  const lines = [
    `# TikTok Insights Report — ${data.country}`,
    `Generated: ${date} | Period: ${data.period_days} days`,
    '',
    '---',
    '',
    '## 🔥 Top Hashtags by Views',
    '| Hashtag | Posts | Views | Trend | Related |',
    '|---------|-------|-------|-------|---------|',
  ];
  for (const h of (data.hashtags || [])) {
    lines.push(`| #${h.tag} | ${formatNum(h.posts)} | ${formatNum(h.views)} | ${trendArrow(h.trend)} | ${h.related.map(r => '#' + r).join(', ')} |`);
  }
  lines.push('', '## 🔍 Keyword Search Volume');
  lines.push('| Keyword | Volume | Level | Competition |');
  lines.push('|---------|--------|-------|-------------|');
  for (const k of (data.keywords || [])) {
    lines.push(`| ${k.keyword} | ${formatNum(k.volume)} | ${k.volume_level} | ${k.competition} |`);
  }
  lines.push('', '## 🎬 Trending Videos (Top 10)');
  for (let i = 0; i < (data.trending_videos || []).length; i++) {
    const v = data.trending_videos[i];
    lines.push(`${i + 1}. **"${v.title}"** — ${formatNum(v.views)} views | ${v.hashtags.join(' ')}`);
    lines.push(`   🔗 ${v.url}`);
  }
  lines.push('', '## 🔎 Creator Search Insights');
  lines.push('| Keyword | Search Level | Trend |');
  lines.push('|---------|-------------|-------|');
  for (const c of (data.creator_search || [])) {
    lines.push(`| ${c.keyword} | ${c.volume_level} | ${c.trend.charAt(0).toUpperCase() + c.trend.slice(1)} |`);
  }
  lines.push('', '---', '*Data source: TikTok Creative Center + TikTok Creator Center*');
  return lines.join('\n');
}

module.exports = { formatNum, trendArrow, buildReport };
```

- [ ] **Step 4: Run tests — verify they pass**

```bash
cd tools/tiktok && npm test
```

Expected: All 7 tests pass.

- [ ] **Step 5: Commit**

```bash
git add tools/tiktok/tiktok-insights.js tools/tiktok/tests/report.test.js
git commit -m "feat: add report generator with passing tests"
```

---

## Task 3: Session Setup (`--setup-ads` and `--setup-creator`)

Add the interactive login flow to `tiktok-insights.js`.

**Files:**
- Modify: `tools/tiktok/tiktok-insights.js`

- [ ] **Step 1: Add session setup functions + main entry to `tiktok-insights.js`**

Append to the bottom of `tools/tiktok/tiktok-insights.js` (keep the existing `module.exports` line, add everything before it):

```javascript
const { chromium } = require('playwright');

const ADS_SESSION = path.join(__dirname, 'sessions', 'ads-user-data');
const CREATOR_SESSION = path.join(__dirname, 'sessions', 'creator-user-data');
const ADS_LOGIN_URL = 'https://ads.tiktok.com/i18n/login';
const CREATOR_LOGIN_URL = 'https://www.tiktok.com/login';

async function setupSession(sessionDir, loginUrl, platformName) {
  console.log(`\nOpening browser for ${platformName}...`);
  console.log(`Log in, then come back here and press Enter.`);
  const ctx = await chromium.launchPersistentContext(sessionDir, {
    headless: false,
    viewport: { width: 1280, height: 800 },
  });
  const page = await ctx.newPage();
  await page.goto(loginUrl);
  await new Promise(resolve => process.stdin.once('data', resolve));
  await ctx.close();
  console.log(`✓ Session saved to ${sessionDir}`);
}

function isLoginPage(url) {
  return url.includes('/login') || url.includes('/i18n/login') || url.includes('passport.tiktok');
}

async function withSession(sessionDir, setupFlag) {
  const ctx = await chromium.launchPersistentContext(sessionDir, {
    headless: true,
    viewport: { width: 1440, height: 900 },
  });
  const page = await ctx.newPage();
  await page.waitForTimeout(2000);
  if (isLoginPage(page.url())) {
    await ctx.close();
    throw new Error(`Session expired. Run: node tiktok-insights.js ${setupFlag}`);
  }
  return { ctx, page };
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--setup-ads')) {
    return setupSession(ADS_SESSION, ADS_LOGIN_URL, 'TikTok Ads Creative Center');
  }
  if (args.includes('--setup-creator')) {
    return setupSession(CREATOR_SESSION, CREATOR_LOGIN_URL, 'TikTok Creator Center');
  }
  console.log('Run with --setup-ads or --setup-creator to set up sessions first.');
}

if (require.main === module) main().catch(err => { console.error(err.message); process.exit(1); });
```

Replace the existing `module.exports` line with:
```javascript
module.exports = { formatNum, trendArrow, buildReport, withSession, ADS_SESSION, CREATOR_SESSION };
```

- [ ] **Step 2: Test `--setup-ads` flag manually**

```bash
cd tools/tiktok && node tiktok-insights.js --setup-ads
```

Expected: Chromium browser opens and navigates to TikTok Ads login page. Log in, press Enter. Terminal prints `✓ Session saved`.

- [ ] **Step 3: Test `--setup-creator` flag manually**

```bash
node tiktok-insights.js --setup-creator
```

Expected: Chromium opens TikTok login. Log in, press Enter. Terminal prints `✓ Session saved`.

- [ ] **Step 4: Verify sessions saved**

```bash
ls tools/tiktok/sessions/
```

Expected: `ads-user-data/` and `creator-user-data/` folders exist with files inside.

- [ ] **Step 5: Run unit tests to make sure nothing broke**

```bash
cd tools/tiktok && npm test
```

Expected: All 7 tests still pass.

- [ ] **Step 6: Commit**

```bash
git add tools/tiktok/tiktok-insights.js
git commit -m "feat: add session setup for ads and creator login"
```

---

## Task 4: Creative Center Hashtag Scraper

**Files:**
- Create: `tools/tiktok/tiktok-cc-scrape.js`

- [ ] **Step 1: Create `tools/tiktok/tiktok-cc-scrape.js` with hashtag scraper**

```javascript
'use strict';
const path = require('path');
const { withSession, ADS_SESSION } = require('./tiktok-insights');

const CC_BASE = 'https://ads.tiktok.com/business/creativecenter';

async function scrapeHashtag(keyword, country, period) {
  const url = `${CC_BASE}/trends/hashtag/pc/en?countryCode=${country}&period=${period}&keyword=${encodeURIComponent(keyword)}`;
  const { ctx, page } = await withSession(ADS_SESSION, '--setup-ads');
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(3000);

    // Wait for hashtag result cards to appear
    const cards = await page.$$('[class*="hashtag-item"], [class*="trend-item"], [data-testid*="hashtag"]');
    if (!cards.length) {
      console.warn(`  ⚠ No hashtag results found for: ${keyword}`);
      return [];
    }

    const results = [];
    for (const card of cards.slice(0, 10)) {
      try {
        const text = await card.innerText();
        const lines = text.split('\n').map(l => l.trim()).filter(Boolean);

        // Extract hashtag name (first line starting with #)
        const tagLine = lines.find(l => l.startsWith('#')) || lines[0] || '';
        const tag = tagLine.replace(/^#/, '').trim();

        // Extract view count and post count from text (e.g. "Views 890M", "Posts 125K")
        const viewMatch = text.match(/(?:views?|播放)[^\d]*([0-9.]+[KMB]?)/i);
        const postMatch = text.match(/(?:posts?|videos?|内容)[^\d]*([0-9.]+[KMB]?)/i);
        const trendMatch = text.match(/(rising|increasing|up|down|falling|stable)/i);

        results.push({
          tag,
          views: parseCount(viewMatch?.[1] || '0'),
          posts: parseCount(postMatch?.[1] || '0'),
          trend: normalizeTrend(trendMatch?.[1] || 'stable'),
          related: [],
          source_keyword: keyword,
        });
      } catch {
        // skip malformed card
      }
    }
    return results;
  } finally {
    await ctx.close();
  }
}

function parseCount(text) {
  if (!text) return 0;
  const t = String(text).trim().toUpperCase();
  if (t.endsWith('B')) return Math.round(parseFloat(t) * 1_000_000_000);
  if (t.endsWith('M')) return Math.round(parseFloat(t) * 1_000_000);
  if (t.endsWith('K')) return Math.round(parseFloat(t) * 1_000);
  return parseInt(t, 10) || 0;
}

function normalizeTrend(raw) {
  const r = (raw || '').toLowerCase();
  if (['rising', 'increasing', 'up'].includes(r)) return 'up';
  if (['falling', 'decreasing', 'down'].includes(r)) return 'down';
  return 'stable';
}

async function scrapeHashtags(keywords, country, period) {
  const all = [];
  for (const kw of keywords) {
    console.log(`  Hashtags: ${kw}`);
    try {
      const results = await scrapeHashtag(kw, country, period);
      all.push(...results);
    } catch (err) {
      console.warn(`  ⚠ Hashtag scrape failed for "${kw}": ${err.message}`);
    }
  }
  // deduplicate by tag name, keep highest view count
  const map = new Map();
  for (const r of all) {
    if (!map.has(r.tag) || map.get(r.tag).views < r.views) map.set(r.tag, r);
  }
  return [...map.values()].sort((a, b) => b.views - a.views);
}

module.exports = { scrapeHashtags, parseCount, normalizeTrend };
```

- [ ] **Step 2: Smoke-test hashtag scraper with one keyword**

```bash
cd tools/tiktok && node -e "
const { scrapeHashtags } = require('./tiktok-cc-scrape');
scrapeHashtags(['aircon'], 'MY', '7').then(r => console.log(JSON.stringify(r, null, 2))).catch(console.error);
"
```

Expected: JSON array of hashtag objects printed. If 0 results, check selector names (TikTok UI can change — inspect element and update class patterns in `page.$$()` call).

- [ ] **Step 3: Commit**

```bash
git add tools/tiktok/tiktok-cc-scrape.js
git commit -m "feat: add Creative Center hashtag scraper"
```

---

## Task 5: Creative Center Keyword + Trending Video Scrapers

**Files:**
- Modify: `tools/tiktok/tiktok-cc-scrape.js`

- [ ] **Step 1: Add keyword scraper to `tiktok-cc-scrape.js`**

Add after the `scrapeHashtags` function:

```javascript
async function scrapeKeyword(keyword, country, period) {
  const url = `${CC_BASE}/trends/keyword/pc/en?countryCode=${country}&period=${period}&keyword=${encodeURIComponent(keyword)}`;
  const { ctx, page } = await withSession(ADS_SESSION, '--setup-ads');
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(3000);

    const cards = await page.$$('[class*="keyword-item"], [class*="trend-item"], [data-testid*="keyword"]');
    if (!cards.length) {
      console.warn(`  ⚠ No keyword results for: ${keyword}`);
      return [];
    }

    const results = [];
    for (const card of cards.slice(0, 10)) {
      try {
        const text = await card.innerText();
        const volMatch = text.match(/([0-9.]+[KMB]?)\s*(?:searches?|volume)/i);
        const levelMatch = text.match(/\b(High|Medium|Low)\b/i);
        const compMatch = text.match(/(?:competition|competitive)[^\w]*(High|Medium|Low)/i);
        results.push({
          keyword: text.split('\n')[0].trim() || keyword,
          volume: parseCount(volMatch?.[1] || '0'),
          volume_level: levelMatch?.[1] || 'Unknown',
          competition: compMatch?.[1] || 'Unknown',
          related: [],
        });
      } catch {
        // skip
      }
    }
    return results;
  } finally {
    await ctx.close();
  }
}

async function scrapeKeywords(keywords, country, period) {
  const all = [];
  for (const kw of keywords) {
    console.log(`  Keywords: ${kw}`);
    try {
      const results = await scrapeKeyword(kw, country, period);
      all.push(...results);
    } catch (err) {
      console.warn(`  ⚠ Keyword scrape failed for "${kw}": ${err.message}`);
    }
  }
  return all;
}
```

- [ ] **Step 2: Add trending video scraper to `tiktok-cc-scrape.js`**

Add after `scrapeKeywords`:

```javascript
async function scrapeTrendingVideos(country) {
  const url = `${CC_BASE}/inspiration/topads/pc/en?countryCode=${country}&industry=0&objective=0&period=7`;
  const { ctx, page } = await withSession(ADS_SESSION, '--setup-ads');
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(4000);

    const cards = await page.$$('[class*="video-card"], [class*="ad-card"], [data-testid*="video"]');
    if (!cards.length) {
      console.warn('  ⚠ No trending video cards found');
      return [];
    }

    const results = [];
    for (const card of cards.slice(0, 10)) {
      try {
        const text = await card.innerText();
        const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
        const viewMatch = text.match(/([0-9.]+[KMB]?)\s*(?:views?|播放)/i);
        const likeMatch = text.match(/([0-9.]+[KMB]?)\s*(?:likes?|点赞)/i);
        const hashtags = (text.match(/#[\w]+/g) || []);

        // Try to get the video URL from an <a> tag inside the card
        const linkEl = await card.$('a[href*="tiktok.com"]');
        const href = linkEl ? await linkEl.getAttribute('href') : '';

        results.push({
          title: lines[0] || '',
          views: parseCount(viewMatch?.[1] || '0'),
          likes: parseCount(likeMatch?.[1] || '0'),
          hashtags,
          url: href || '',
        });
      } catch {
        // skip
      }
    }
    return results;
  } finally {
    await ctx.close();
  }
}
```

- [ ] **Step 3: Update `module.exports` at bottom of `tiktok-cc-scrape.js`**

```javascript
module.exports = { scrapeHashtags, scrapeKeywords, scrapeTrendingVideos, parseCount, normalizeTrend };
```

- [ ] **Step 4: Smoke-test keyword scraper**

```bash
cd tools/tiktok && node -e "
const { scrapeKeywords } = require('./tiktok-cc-scrape');
scrapeKeywords(['aircon'], 'MY', '7').then(r => console.log(JSON.stringify(r, null, 2))).catch(console.error);
"
```

Expected: JSON array with keyword volume data.

- [ ] **Step 5: Commit**

```bash
git add tools/tiktok/tiktok-cc-scrape.js
git commit -m "feat: add Creative Center keyword and trending video scrapers"
```

---

## Task 6: Creator Search Insights Scraper

**Files:**
- Create: `tools/tiktok/tiktok-creator-scrape.js`

- [ ] **Step 1: Create `tools/tiktok/tiktok-creator-scrape.js`**

```javascript
'use strict';
const path = require('path');
const { withSession, CREATOR_SESSION } = require('./tiktok-insights');

const CREATOR_SEARCH_URL = 'https://www.tiktok.com/creator-center/search-insights';

async function scrapeCreatorSearchInsight(keyword) {
  const { ctx, page } = await withSession(CREATOR_SESSION, '--setup-creator');
  try {
    await page.goto(CREATOR_SEARCH_URL, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(2000);

    // Find the search input and type the keyword
    const searchInput = await page.$('input[placeholder*="search"], input[type="search"], [class*="search-input"] input');
    if (!searchInput) {
      console.warn('  ⚠ Search input not found on Creator Search Insights page');
      return null;
    }
    await searchInput.fill('');
    await searchInput.type(keyword, { delay: 80 });
    await page.waitForTimeout(2000);

    const text = await page.innerText('body');
    const levelMatch = text.match(/\b(High|Medium|Low)\b/i);
    const trendMatch = text.match(/\b(rising|growing|stable|falling|declining)\b/i);

    // Extract related keyword suggestions (usually shown as chips or list items)
    const relatedEls = await page.$$('[class*="related"], [class*="suggestion"], [class*="chip"]');
    const related = [];
    for (const el of relatedEls.slice(0, 5)) {
      const t = (await el.innerText()).trim();
      if (t && t !== keyword) related.push(t);
    }

    return {
      keyword,
      volume_level: levelMatch?.[1] || 'Unknown',
      trend: normalizeTrend(trendMatch?.[1] || 'stable'),
      related,
    };
  } finally {
    await ctx.close();
  }
}

function normalizeTrend(raw) {
  const r = (raw || '').toLowerCase();
  if (['rising', 'growing', 'increasing'].includes(r)) return 'rising';
  if (['falling', 'declining', 'decreasing'].includes(r)) return 'falling';
  return 'stable';
}

async function scrapeCreatorInsights(keywords) {
  const results = [];
  for (const kw of keywords) {
    console.log(`  Creator Search: ${kw}`);
    try {
      const result = await scrapeCreatorSearchInsight(kw);
      if (result) results.push(result);
    } catch (err) {
      console.warn(`  ⚠ Creator insight failed for "${kw}": ${err.message}`);
    }
  }
  return results;
}

module.exports = { scrapeCreatorInsights };
```

- [ ] **Step 2: Smoke-test creator scraper**

```bash
cd tools/tiktok && node -e "
const { scrapeCreatorInsights } = require('./tiktok-creator-scrape');
scrapeCreatorInsights(['aircon']).then(r => console.log(JSON.stringify(r, null, 2))).catch(console.error);
"
```

Expected: JSON object with volume_level, trend, related keywords. If the page structure differs from expected selectors, open the page manually, inspect elements, and update selector strings in `scrapeCreatorSearchInsight`.

- [ ] **Step 3: Commit**

```bash
git add tools/tiktok/tiktok-creator-scrape.js
git commit -m "feat: add Creator Center search insights scraper"
```

---

## Task 7: Orchestrator — Wire Everything Together

**Files:**
- Modify: `tools/tiktok/tiktok-insights.js`

- [ ] **Step 1: Replace the `main()` function in `tiktok-insights.js` with full orchestrator**

Find the existing `main()` function and replace it with:

```javascript
async function main() {
  const args = process.argv.slice(2);

  if (args.includes('--setup-ads')) {
    return setupSession(ADS_SESSION, ADS_LOGIN_URL, 'TikTok Ads Creative Center');
  }
  if (args.includes('--setup-creator')) {
    return setupSession(CREATOR_SESSION, CREATOR_LOGIN_URL, 'TikTok Creator Center');
  }

  const config = JSON.parse(fs.readFileSync(path.join(__dirname, 'keywords.json'), 'utf-8'));
  const { keywords, country, period } = config;

  if (!keywords?.length) throw new Error('keywords.json must have at least one keyword');

  console.log(`\n🔍 TikTok Insights — ${country} | ${period} days`);
  console.log(`Keywords: ${keywords.join(', ')}\n`);

  const { scrapeHashtags, scrapeKeywords, scrapeTrendingVideos } = require('./tiktok-cc-scrape');
  const { scrapeCreatorInsights } = require('./tiktok-creator-scrape');

  console.log('📊 Creative Center — Hashtags...');
  const hashtags = await scrapeHashtags(keywords, country, period).catch(err => {
    console.warn('  ⚠ Hashtag scrape error:', err.message);
    return [];
  });

  console.log('📊 Creative Center — Keywords...');
  const kws = await scrapeKeywords(keywords, country, period).catch(err => {
    console.warn('  ⚠ Keyword scrape error:', err.message);
    return [];
  });

  console.log('📊 Creative Center — Trending Videos...');
  const videos = await scrapeTrendingVideos(country).catch(err => {
    console.warn('  ⚠ Video scrape error:', err.message);
    return [];
  });

  console.log('📊 Creator Center — Search Insights...');
  const creatorSearch = await scrapeCreatorInsights(keywords).catch(err => {
    console.warn('  ⚠ Creator search error:', err.message);
    return [];
  });

  const output = {
    generated_at: new Date().toISOString(),
    country,
    period_days: parseInt(period, 10),
    hashtags,
    keywords: kws,
    trending_videos: videos,
    creator_search: creatorSearch,
  };

  const outDir = path.join(__dirname, 'output');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  fs.writeFileSync(path.join(outDir, 'tiktok-insights.json'), JSON.stringify(output, null, 2));
  fs.writeFileSync(path.join(outDir, 'tiktok-report.md'), buildReport(output));

  console.log('\n✓ Done!');
  console.log(`  JSON  → output/tiktok-insights.json`);
  console.log(`  Report→ output/tiktok-report.md`);
  console.log(`  Hashtags: ${hashtags.length} | Keywords: ${kws.length} | Videos: ${videos.length} | Creator: ${creatorSearch.length}`);
}
```

- [ ] **Step 2: Run unit tests to verify nothing broke**

```bash
cd tools/tiktok && npm test
```

Expected: All 7 tests still pass.

- [ ] **Step 3: Commit**

```bash
git add tools/tiktok/tiktok-insights.js
git commit -m "feat: wire orchestrator — runs all scrapers and writes output"
```

---

## Task 8: End-to-End Run & Verify Output

- [ ] **Step 1: Run the full scraper**

```bash
cd tools/tiktok && node tiktok-insights.js
```

Expected output:
```
🔍 TikTok Insights — MY | 7 days
Keywords: aircon, airconditioner, ...

📊 Creative Center — Hashtags...
  Hashtags: aircon
  Hashtags: airconditioner
  ...
📊 Creative Center — Keywords...
📊 Creative Center — Trending Videos...
📊 Creator Center — Search Insights...

✓ Done!
  JSON  → output/tiktok-insights.json
  Report→ output/tiktok-report.md
  Hashtags: 15 | Keywords: 8 | Videos: 10 | Creator: 9
```

- [ ] **Step 2: Verify JSON output is valid**

```bash
node -e "const d = require('./tools/tiktok/output/tiktok-insights.json'); console.log('hashtags:', d.hashtags.length, 'keywords:', d.keywords.length, 'videos:', d.trending_videos.length, 'creator:', d.creator_search.length);"
```

Expected: All 4 counts are > 0.

- [ ] **Step 3: Spot-check the Markdown report**

Open `tools/tiktok/output/tiktok-report.md` — confirm all 4 sections are present with real data, numbers look sensible, video URLs are real TikTok links.

- [ ] **Step 4: If any section returned 0 results — fix selectors**

TikTok's UI class names change. If a section returned 0:
1. Run the scraper again with `headless: false` temporarily (change in `withSession`)
2. Open DevTools → inspect the result elements
3. Update the `page.$$()` selector string in the relevant scrape function to match current class names
4. Re-run and verify

- [ ] **Step 5: Final commit**

```bash
git add tools/tiktok/
git commit -m "feat: complete tiktok-insights scraper — hashtags, keywords, videos, creator search"
```

---

## Selector Maintenance Note

TikTok frequently updates class names. If scrapers return 0 results after a TikTok UI update:
1. Set `headless: false` in `withSession()`
2. Navigate to the relevant Creative Center page manually
3. Right-click a result card → Inspect → copy the updated class pattern
4. Update the `page.$$('[class*="..."]')` call in the relevant scraper function
