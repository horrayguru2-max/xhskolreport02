# XiaoHongShu Influencer Analyzer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Node.js Playwright scraper + Claude skill that auto-fetches a XiaoHongShu influencer profile's public data and outputs a structured brand-collaboration analysis report in Chinese.

**Architecture:** A one-time login script saves session cookies; a scraper uses those cookies to visit the profile and each of the last 10 posts, collecting full engagement data, and outputs JSON to stdout; a Claude skill reads that JSON, calculates all metrics, and produces a complete 9-section report including brand fit for Ban Leng / Kalt / Chillhub.

**Tech Stack:** Node.js, Playwright (chromium), Jest (unit tests), Claude skill (markdown)

---

## File Map

| File | Responsibility |
|------|---------------|
| `tools/xhs/package.json` | Dependencies and npm scripts |
| `tools/xhs/.gitignore` | Exclude cookies.json and node_modules |
| `tools/xhs/metrics.js` | Pure calculation functions (ER, save ratio, viral rate, etc.) |
| `tools/xhs/metrics.test.js` | Jest unit tests for metrics |
| `tools/xhs/xhs-login.js` | One-time headed-browser login, saves cookies.json |
| `tools/xhs/xhs-scrape.js` | Headless scraper — profile + 10 posts → JSON to stdout |
| `.claude/skills/xhs-influencer-analyzer.md` | Claude skill — analyzes JSON and formats report |

---

## Task 1: Project Scaffold

**Files:**
- Create: `tools/xhs/package.json`
- Create: `tools/xhs/.gitignore`

- [ ] **Step 1: Create directory**

Run from `C:\Users\ginng\OneDrive\Ginn\GinnAIAgent`:
```
mkdir tools\xhs
```

- [ ] **Step 2: Create package.json**

Create `tools/xhs/package.json`:
```json
{
  "name": "xhs-tools",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "test": "jest",
    "login": "node xhs-login.js",
    "scrape": "node xhs-scrape.js"
  },
  "dependencies": {
    "playwright": "^1.44.0"
  },
  "devDependencies": {
    "jest": "^29.7.0"
  }
}
```

- [ ] **Step 3: Create .gitignore**

Create `tools/xhs/.gitignore`:
```
cookies.json
node_modules/
```

- [ ] **Step 4: Install dependencies**

Run from `tools/xhs/`:
```
npm install
npx playwright install chromium
```

Expected: `node_modules/` created, Chromium downloaded (~150 MB).

- [ ] **Step 5: Commit**

```
git add tools/xhs/package.json tools/xhs/.gitignore
git commit -m "feat: scaffold xhs tools project"
```

---

## Task 2: Metrics Calculation Module (TDD)

**Files:**
- Create: `tools/xhs/metrics.test.js`
- Create: `tools/xhs/metrics.js`

- [ ] **Step 1: Write failing tests**

Create `tools/xhs/metrics.test.js`:
```javascript
const {
  calcAverages,
  calcEngagementRate,
  calcSaveLikeRatio,
  calcViralRate,
  calcStabilityScore,
  calcAdDensity,
} = require('./metrics');

const samplePosts = [
  { title: '好物推荐', likes: 1200, collections: 900, comments: 50 },
  { title: '日常分享 #广告', likes: 800, collections: 200, comments: 20 },
  { title: '穿搭inspo', likes: 500, collections: 400, comments: 15 },
  { title: '咖啡探店', likes: 300, collections: 250, comments: 8 },
  { title: '护肤心得', likes: 2100, collections: 1800, comments: 120 },
  { title: '减肥打卡', likes: 180, collections: 90, comments: 5 },
  { title: '旅游vlog', likes: 950, collections: 700, comments: 45 },
  { title: '美食探店', likes: 670, collections: 420, comments: 30 },
  { title: '家居好物 #合作', likes: 450, collections: 380, comments: 18 },
  { title: '健身日记', likes: 290, collections: 200, comments: 10 },
];

describe('calcAverages', () => {
  test('returns correct averages for 10 posts', () => {
    const result = calcAverages(samplePosts);
    expect(result.avg_likes).toBeCloseTo(744, 0);
    expect(result.avg_collections).toBeCloseTo(534, 0);
    expect(result.avg_comments).toBeCloseTo(32.1, 0);
  });
});

describe('calcEngagementRate', () => {
  test('calculates (avg_likes + avg_collections + avg_comments) / followers * 100', () => {
    const er = calcEngagementRate(samplePosts, 10000);
    expect(er).toBeCloseTo(13.1, 0);
  });

  test('returns 0 when followers is 0', () => {
    expect(calcEngagementRate(samplePosts, 0)).toBe(0);
  });
});

describe('calcSaveLikeRatio', () => {
  test('calculates total_collections / total_likes', () => {
    const ratio = calcSaveLikeRatio(samplePosts);
    expect(ratio).toBeCloseTo(0.718, 2);
  });

  test('returns 0 when total likes is 0', () => {
    const zeroPosts = samplePosts.map(p => ({ ...p, likes: 0 }));
    expect(calcSaveLikeRatio(zeroPosts)).toBe(0);
  });
});

describe('calcViralRate', () => {
  test('counts posts with likes >= 1000 by default', () => {
    // likes >= 1000: 1200 and 2100 only (950 < 1000) = 2/10
    expect(calcViralRate(samplePosts)).toBe(0.2);
  });

  test('respects custom threshold', () => {
    // likes >= 500: 1200, 800, 500, 2100, 950, 670 = 6/10
    expect(calcViralRate(samplePosts, 500)).toBe(0.6);
  });
});

describe('calcStabilityScore', () => {
  test('returns lower score for consistent posts than spikey posts', () => {
    const stable = Array(10).fill({ title: 'x', likes: 1000, collections: 500, comments: 50 });
    const unstable = [
      ...Array(9).fill({ title: 'x', likes: 100, collections: 50, comments: 5 }),
      { title: 'x', likes: 10000, collections: 5000, comments: 500 },
    ];
    expect(calcStabilityScore(stable)).toBeLessThan(calcStabilityScore(unstable));
  });

  test('returns 0 for all-zero likes', () => {
    const zeroPosts = samplePosts.map(p => ({ ...p, likes: 0 }));
    expect(calcStabilityScore(zeroPosts)).toBe(0);
  });
});

describe('calcAdDensity', () => {
  test('detects posts with #广告 or #合作 in title', () => {
    // samplePosts has 2 ad posts out of 10
    expect(calcAdDensity(samplePosts)).toBeCloseTo(0.2, 2);
  });

  test('returns 0 when no ad keywords present', () => {
    const cleanPosts = samplePosts.map(p => ({ ...p, title: '普通标题' }));
    expect(calcAdDensity(cleanPosts)).toBe(0);
  });
});
```

- [ ] **Step 2: Run tests to confirm they fail**

From `tools/xhs/`:
```
npx jest metrics.test.js
```
Expected: FAIL — `Cannot find module './metrics'`

- [ ] **Step 3: Implement metrics.js**

Create `tools/xhs/metrics.js`:
```javascript
function calcAverages(posts) {
  const n = posts.length;
  return {
    avg_likes: posts.reduce((s, p) => s + p.likes, 0) / n,
    avg_collections: posts.reduce((s, p) => s + p.collections, 0) / n,
    avg_comments: posts.reduce((s, p) => s + p.comments, 0) / n,
  };
}

function calcEngagementRate(posts, followers) {
  if (followers === 0) return 0;
  const { avg_likes, avg_collections, avg_comments } = calcAverages(posts);
  return ((avg_likes + avg_collections + avg_comments) / followers) * 100;
}

function calcSaveLikeRatio(posts) {
  const totalLikes = posts.reduce((s, p) => s + p.likes, 0);
  if (totalLikes === 0) return 0;
  return posts.reduce((s, p) => s + p.collections, 0) / totalLikes;
}

function calcViralRate(posts, threshold = 1000) {
  return posts.filter(p => p.likes >= threshold).length / posts.length;
}

function calcStabilityScore(posts) {
  const likes = posts.map(p => p.likes);
  const avg = likes.reduce((s, v) => s + v, 0) / likes.length;
  if (avg === 0) return 0;
  const variance = likes.reduce((s, v) => s + Math.pow(v - avg, 2), 0) / likes.length;
  return Math.sqrt(variance) / avg;
}

function calcAdDensity(posts) {
  const adKeywords = ['#广告', '#合作', '#sponsored', '推广', '品牌合作'];
  return posts.filter(p =>
    adKeywords.some(kw => p.title.toLowerCase().includes(kw.toLowerCase()))
  ).length / posts.length;
}

module.exports = {
  calcAverages,
  calcEngagementRate,
  calcSaveLikeRatio,
  calcViralRate,
  calcStabilityScore,
  calcAdDensity,
};
```

- [ ] **Step 4: Run tests to confirm they all pass**

```
npx jest metrics.test.js
```
Expected: PASS — 11 tests passing, 0 failing

- [ ] **Step 5: Commit**

```
git add tools/xhs/metrics.js tools/xhs/metrics.test.js
git commit -m "feat: add xhs metrics calculation module with tests"
```

---

## Task 3: Login Script

**Files:**
- Create: `tools/xhs/xhs-login.js`

- [ ] **Step 1: Create xhs-login.js**

Create `tools/xhs/xhs-login.js`:
```javascript
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const COOKIES_PATH = path.join(__dirname, 'cookies.json');

async function login() {
  console.log('Opening browser for XiaoHongShu login...');
  const browser = await chromium.launch({
    headless: false,
    slowMo: 100,
  });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  });
  const page = await context.newPage();

  await page.goto('https://www.xiaohongshu.com', { waitUntil: 'networkidle' });
  console.log('Browser open. Please log in manually. Waiting up to 2 minutes...');

  try {
    await page.waitForFunction(
      () => document.cookie.includes('web_session'),
      { timeout: 120000, polling: 2000 }
    );
  } catch {
    await browser.close();
    console.error('Login timed out after 2 minutes. Please run again and log in faster.');
    process.exit(1);
  }

  const cookies = await context.cookies();
  fs.writeFileSync(COOKIES_PATH, JSON.stringify(cookies, null, 2));
  console.log('Login successful. Cookies saved to cookies.json');
  await browser.close();
}

login().catch(err => {
  console.error('Login failed:', err.message);
  process.exit(1);
});
```

- [ ] **Step 2: Manual test — run login**

Run from `tools/xhs/`:
```
node xhs-login.js
```
Expected: Browser window opens on xiaohongshu.com. Log in with spare account.  
After login: terminal prints "Login successful. Cookies saved to cookies.json"  
Verify: `cookies.json` file exists and is non-empty (contains `web_session` entry).

- [ ] **Step 3: Commit**

```
git add tools/xhs/xhs-login.js
git commit -m "feat: add xhs one-time login script"
```

---

## Task 4: Scraper Script

**Files:**
- Create: `tools/xhs/xhs-scrape.js`

**Note on selectors:** XiaoHongShu uses obfuscated CSS class names that change with deployments. The selectors below use text-pattern matching and partial class name matching which is more stable. If a selector stops working after an XHS frontend update, open the profile in Chrome DevTools (F12 → Inspector) and find the new element structure, then update the relevant `page.locator(...)` call.

- [ ] **Step 1: Create xhs-scrape.js**

Create `tools/xhs/xhs-scrape.js`:
```javascript
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const COOKIES_PATH = path.join(__dirname, 'cookies.json');

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function randomDelay() {
  return sleep(1000 + Math.random() * 2000);
}

function loadCookies() {
  if (!fs.existsSync(COOKIES_PATH)) {
    process.stderr.write('ERROR: cookies.json not found. Run: node xhs-login.js\n');
    process.exit(1);
  }
  return JSON.parse(fs.readFileSync(COOKIES_PATH, 'utf-8'));
}

function parseCount(text) {
  if (!text) return 0;
  const clean = String(text).replace(/,/g, '').trim();
  if (clean.includes('万')) return Math.round(parseFloat(clean) * 10000);
  const n = parseInt(clean, 10);
  return isNaN(n) ? 0 : n;
}

async function scrapeProfile(page) {
  // Try multiple selector patterns for username
  const username = await page.locator('[class*="username"],[class*="user-name"],[class*="nickname"]')
    .first().textContent().catch(() => '');

  // Stats block contains 关注 粉丝 获赞与收藏 as adjacent text
  const statsText = await page.locator('[class*="user-info"],[class*="info-container"],[class*="profile-info"]')
    .first().textContent().catch(() => '');

  const followerMatch = statsText.match(/([\d,.万]+)\s*粉丝/);
  const followingMatch = statsText.match(/([\d,.万]+)\s*关注/);
  const likesMatch = statsText.match(/获赞与收藏\s*([\d,.万]+)/);

  const bio = await page.locator('[class*="desc"],[class*="bio"],[class*="introduction"]')
    .first().textContent().catch(() => '');

  const verified = await page.locator('[class*="verify"],[class*="official"],[class*="badge"]')
    .first().isVisible().catch(() => false);

  return {
    username: username.trim(),
    followers: followerMatch ? parseCount(followerMatch[1]) : 0,
    following: followingMatch ? parseCount(followingMatch[1]) : 0,
    total_likes: likesMatch ? parseCount(likesMatch[1]) : 0,
    bio: bio.trim(),
    verified,
  };
}

async function collectPostUrls(page) {
  // Scroll to load post grid
  await page.evaluate(() => window.scrollBy(0, 600));
  await sleep(1500);
  await page.evaluate(() => window.scrollBy(0, 600));
  await sleep(1000);

  // Post links on profile page go to /explore/<noteId>
  const links = await page.locator('a[href*="/explore/"]').all();
  const seen = new Set();
  const urls = [];
  for (const link of links) {
    const href = await link.getAttribute('href').catch(() => null);
    if (!href || seen.has(href)) continue;
    seen.add(href);
    urls.push(href.startsWith('http') ? href : `https://www.xiaohongshu.com${href}`);
    if (urls.length >= 10) break;
  }
  return urls;
}

async function scrapePost(page, url) {
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await sleep(1500);

  // Title: first h1 or note title element
  const title = await page.locator('h1,[class*="title"],[class*="note-title"]')
    .first().textContent().catch(() => '');

  // Post type: presence of video element
  const isVideo = await page.locator('video').first().isVisible().catch(() => false);

  // Date: look for time element or date string
  const dateRaw = await page.locator('time,[class*="date"],[class*="publish-time"]')
    .first().textContent().catch(() => '');

  // Engagement: like / collect / comment counts
  // These appear as number spans next to icon buttons
  const likesText = await page.locator('[class*="like-wrapper"] [class*="count"],[class*="like-count"],[data-v-*] [class*="like"] span')
    .first().textContent().catch(() => '0');
  const collectText = await page.locator('[class*="collect-wrapper"] [class*="count"],[class*="collect-count"]')
    .first().textContent().catch(() => '0');
  const commentText = await page.locator('[class*="comment-count"],[class*="comments-count"]')
    .first().textContent().catch(() => '0');
  const shareText = await page.locator('[class*="share-count"]')
    .first().textContent().catch(() => null);

  return {
    title: title.trim(),
    type: isVideo ? '视频' : '图文',
    date: dateRaw.trim().replace(/编辑于?\s*/, '').split('T')[0],
    likes: parseCount(likesText),
    collections: parseCount(collectText),
    comments: parseCount(commentText),
    shares: shareText !== null ? parseCount(shareText) : null,
    url,
  };
}

async function main() {
  const profileUrl = process.argv[2];
  if (!profileUrl || !profileUrl.includes('xiaohongshu.com/user/profile')) {
    process.stderr.write('Usage: node xhs-scrape.js https://www.xiaohongshu.com/user/profile/<userId>\n');
    process.exit(1);
  }

  const cookies = loadCookies();
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  });
  await context.addCookies(cookies);
  const page = await context.newPage();

  try {
    process.stderr.write('Fetching profile...\n');
    await page.goto(profileUrl, { waitUntil: 'networkidle', timeout: 30000 });
    await randomDelay();

    const profile = await scrapeProfile(page);
    profile.profile_url = profileUrl;
    process.stderr.write(`Profile: ${profile.username}, ${profile.followers} followers\n`);

    process.stderr.write('Collecting post URLs...\n');
    const postUrls = await collectPostUrls(page);
    process.stderr.write(`Found ${postUrls.length} posts. Visiting each...\n`);

    const posts = [];
    for (let i = 0; i < postUrls.length; i++) {
      process.stderr.write(`  Post ${i + 1}/${postUrls.length}...\n`);
      const post = await scrapePost(page, postUrls[i]);
      posts.push(post);
      await randomDelay();
    }

    const output = { profile, posts, scraped_at: new Date().toISOString() };
    process.stdout.write(JSON.stringify(output, null, 2) + '\n');
  } finally {
    await browser.close();
  }
}

main().catch(err => {
  process.stderr.write(`Scrape failed: ${err.message}\n`);
  process.exit(1);
});
```

- [ ] **Step 2: Manual test — scrape a public account**

Run from `tools/xhs/` (use any public XiaoHongShu account URL):
```
node xhs-scrape.js https://www.xiaohongshu.com/user/profile/<userId>
```
Expected on stderr: progress messages for each post  
Expected on stdout: JSON with `profile` object and `posts` array of 10 items

If engagement counts all show `0`: XHS may have updated their DOM. Open the post URL in Chrome, press F12, inspect the like/collect/comment number elements, and update the selectors in `scrapePost()`.

- [ ] **Step 3: Commit**

```
git add tools/xhs/xhs-scrape.js
git commit -m "feat: add xhs profile scraper"
```

---

## Task 5: Analyzer Skill

**Files:**
- Create: `.claude/skills/xhs-influencer-analyzer.md`

- [ ] **Step 1: Create the skill file**

Create `.claude/skills/xhs-influencer-analyzer.md` with the content below.

```markdown
---
name: xhs-influencer-analyzer
description: Analyzes XiaoHongShu influencer JSON data (from xhs-scrape.js) and produces a brand-collaboration assessment report in Chinese
---

XiaoHongShu influencer JSON data from xhs-scrape.js is in this conversation. Produce a complete analysis report.

## Calculations

From the JSON `posts` array and `profile.followers`, calculate:

| Metric | Formula |
|--------|---------|
| avg_likes | mean(post.likes) |
| avg_collections | mean(post.collections) |
| avg_comments | mean(post.comments) |
| engagement_rate | (avg_likes + avg_collections + avg_comments) / profile.followers × 100 |
| save_like_ratio | sum(collections) / sum(likes) |
| viral_rate | count(likes >= 1000) / total posts |
| stability_score | std_dev(likes) / avg_likes — lower means more stable |
| ad_density | count(titles containing any of: #广告 #合作 #sponsored 推广 品牌合作) / total posts |

## Benchmarks

| Metric | Good ✅ | Average ⚠️ | Poor 🔴 |
|--------|--------|-----------|--------|
| Engagement Rate | >5% | 2–5% | <2% |
| Save/Like Ratio | >0.8 | 0.4–0.8 | <0.4 |
| Viral Rate | >30% | 10–30% | <10% |
| Stability Score | <0.5 | 0.5–1.0 | >1.0 |
| Ad Density | <20% | 20–40% | >40% |

## Fake Engagement Flags

Flag suspicious patterns if ANY of:
- ER > 15% with followers > 50,000 (statistical outlier)
- save_like_ratio < 0.05 (bots don't save)
- One post has > 10× avg_likes, rest near-zero (single bought post)
- avg_comments < 0.5% of avg_likes (comment suppression)

## Brand Fit

| Brand | Target Audience | Content Style |
|-------|----------------|--------------|
| Ban Leng 万隆冷气 | Malaysian Chinese homeowners, families | Warm, relatable, lifestyle |
| Kalt 冷气维修 | Homeowners needing maintenance | Professional, trust-building |
| Chillhub System | Younger tech-forward professionals | Modern, lifestyle-forward |

Rate each: Strong Fit / Possible Fit / Not Suitable

## Commercial Value Grade

| Grade | Criteria |
|-------|---------|
| High | ER >5%, save ratio >0.8, viral rate >20%, ad density <30%, no fake flags |
| Medium | ER 2–5%, save ratio 0.4–0.8, some instability OR moderate ad density |
| Low | ER <2%, save ratio <0.4, OR high ad density, OR fake engagement flags triggered |

## Report Format

Output in Chinese (中文):

---
# 小红书博主分析报告

**账号：** @[username]
**分析日期：** [today]
**数据来源：** 最近 [N] 篇笔记（自动抓取）

---

## 一、账号基本数据

| 指标 | 数值 |
|------|------|
| 粉丝数 | [followers] |
| 总获赞与收藏 | [total_likes] |
| 简介 | [bio] |
| 认证状态 | [verified Y/N] |

---

## 二、最近 [N] 篇笔记表现

| 标题 | 类型 | 日期 | 点赞 | 收藏 | 评论 |
|------|------|------|------|------|------|
[one row per post]

---

## 三、互动指标分析

| 指标 | 数值 | 评级 |
|------|------|------|
| 平均点赞 | [avg_likes] | ✅/⚠️/🔴 |
| 平均收藏 | [avg_collections] | ✅/⚠️/🔴 |
| 平均评论 | [avg_comments] | ✅/⚠️/🔴 |
| Engagement Rate | [er]% | ✅/⚠️/🔴 |
| 收藏/点赞比 | [ratio] | ✅/⚠️/🔴 |
| 爆文率 | [viral_rate]% | ✅/⚠️/🔴 |
| 数据稳定度 | [stability] | ✅/⚠️/🔴 |
| 广告浓度 | [ad_density]% | ✅/⚠️/🔴 |

---

## 四、内容定位 + 粉丝画像推测

[Infer from post titles, hashtags, and recurring themes. State: content niche, likely audience age/gender/interest, posting frequency.]

---

## 五、疑似买粉 / 假互动判断

[State which flags triggered (if any), or: "无明显异常信号"]

---

## 六、品牌合作评估

| 品牌 | 适合度 | 理由 |
|------|--------|------|
| Ban Leng 万隆冷气 | [Strong Fit/Possible Fit/Not Suitable] | [reason] |
| Kalt 冷气维修 | [Strong Fit/Possible Fit/Not Suitable] | [reason] |
| Chillhub System | [Strong Fit/Possible Fit/Not Suitable] | [reason] |

**建议内容方向：** [For best-fit brand, suggest content angle based on that brand's XHS template style]

---

## 七、商业价值等级

**等级：[低 / 中 / 高]**

[2–3 sentences of reasoning referencing specific metric values]

---

## 八、合作风险

1. [Risk 1]
2. [Risk 2]
3. [Risk 3 if applicable]

---

## 九、Marketing Specialist 综合判断

**这个账号是真的有影响力，还是只是表面数据漂亮？**
[Honest 2–3 sentence verdict]

**强项：**
[种草力 / 转化力 / 流量 / 品牌感 — name which apply and why]

**弱项和合作风险：**
[Direct assessment — what would make a brand hesitant]
```

- [ ] **Step 2: Verify skill loads**

In a new Claude Code session, type:
```
/xhs-influencer-analyzer
```
Expected: Skill loads and prompts for JSON data (or processes JSON already in context).

- [ ] **Step 3: Commit**

```
git add .claude/skills/xhs-influencer-analyzer.md
git commit -m "feat: add xhs influencer analyzer skill"
```

---

## Task 6: End-to-End Validation

- [ ] **Step 1: Run full workflow**

In Claude Code terminal:
```
! node tools/xhs/xhs-scrape.js https://www.xiaohongshu.com/user/profile/<any-public-userId>
```
Then invoke:
```
/xhs-influencer-analyzer
```

- [ ] **Step 2: Verify all 9 report sections are present and populated**

- [ ] 一、账号基本数据 — real follower numbers, not 0
- [ ] 二、笔记表现表格 — 10 rows with actual post titles
- [ ] 三、互动指标 — all 8 metrics calculated, not blank
- [ ] 四、内容定位 — substantive paragraph, not generic
- [ ] 五、假互动判断 — explicit flag or "无明显异常"
- [ ] 六、品牌合作评估 — all 3 brands rated
- [ ] 七、商业价值等级 — Low/Medium/High with reasoning
- [ ] 八、合作风险 — at least 2 specific risks
- [ ] 九、Marketing Specialist 判断 — honest verdict paragraph

- [ ] **Step 3: Final commit**

```
git add .
git commit -m "feat: complete xhs influencer analyzer — scraper + skill"
```
