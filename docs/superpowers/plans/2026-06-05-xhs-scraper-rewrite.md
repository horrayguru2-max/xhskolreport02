# XHS Scraper Rewrite Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rewrite the XHS scraper to use direct HTTP API calls (no Playwright), cookie-file auth, structured JSON output, single and batch mode for up to 20+ users.

**Architecture:** A Node.js CLI reads a cookie string from `cookie.txt`, calls two XHS REST endpoints (user info + user posts), and outputs the same JSON format as the old scraper. Batch mode reads a URL-per-line file, scrapes each with a random delay, and outputs a JSON array.

**Tech Stack:** Node.js built-in `https`, `fs`; Jest for unit tests; no new npm dependencies

---

## File Map

| File | Action | Responsibility |
|------|--------|----------------|
| `tools/xhs/xhs-scrape.js` | Rewrite | CLI entry, cookie loading, parsing, batch logic |
| `tools/xhs/xhs-sign.js` | Create | HTTP GET wrapper with correct headers |
| `tools/xhs/xhs-scrape.test.js` | Create | Unit tests for all pure functions |
| `tools/xhs/package.json` | Modify | Remove playwright deps |
| `tools/xhs/.gitignore` | Modify | Add cookie.txt |
| `tools/xhs/xhs-login.js` | Delete | Replaced by manual cookie copy |
| `tools/xhs/xhs-run.js` | Delete | Replaced by new scraper |
| `tools/xhs/xhs-chrome.js` | Delete | No longer needed |
| `tools/xhs/xhs-debug.js` | Delete | No longer needed |
| `tools/xhs/xhs-api-probe.js` | Delete | No longer needed |

---

## Task 1: Remove old files and clean dependencies

**Files:**
- Modify: `tools/xhs/package.json`
- Delete: `tools/xhs/xhs-login.js`, `tools/xhs/xhs-run.js`, `tools/xhs/xhs-chrome.js`, `tools/xhs/xhs-debug.js`, `tools/xhs/xhs-api-probe.js`

- [ ] **Step 1: Replace `tools/xhs/package.json`**

```json
{
  "name": "xhs-tools",
  "version": "2.0.0",
  "private": true,
  "scripts": {
    "test": "jest",
    "scrape": "node xhs-scrape.js"
  },
  "dependencies": {},
  "devDependencies": {
    "jest": "^29.7.0"
  }
}
```

- [ ] **Step 2: Delete old files**

```bash
cd tools/xhs
rm xhs-login.js xhs-run.js xhs-chrome.js xhs-debug.js xhs-api-probe.js
```

- [ ] **Step 3: Reinstall (drops playwright)**

```bash
cd tools/xhs && npm install
```

Expected: `node_modules` contains only jest and its deps. No playwright folder.

- [ ] **Step 4: Existing tests still pass**

```bash
cd tools/xhs && npm test
```

Expected: `metrics.test.js` — all tests PASS.

- [ ] **Step 5: Commit**

```bash
git add tools/xhs/package.json tools/xhs/package-lock.json
git rm tools/xhs/xhs-login.js tools/xhs/xhs-run.js tools/xhs/xhs-chrome.js tools/xhs/xhs-debug.js tools/xhs/xhs-api-probe.js
git commit -m "chore: remove playwright scraper, clean xhs-tools deps"
```

---

## Task 2: Cookie reader and URL parser (TDD)

**Files:**
- Create: `tools/xhs/xhs-scrape.js` (skeleton)
- Create: `tools/xhs/xhs-scrape.test.js`

- [ ] **Step 1: Write failing tests**

Create `tools/xhs/xhs-scrape.test.js`:

```js
const { loadCookie, extractUserId } = require('./xhs-scrape');
const fs = require('fs');

describe('loadCookie', () => {
  const origExists = fs.existsSync.bind(fs);
  const origRead = fs.readFileSync.bind(fs);
  afterEach(() => { fs.existsSync = origExists; fs.readFileSync = origRead; });

  test('returns cookie string when web_session present', () => {
    fs.existsSync = () => true;
    fs.readFileSync = () => 'a1=abc; web_session=xyz123; other=val';
    expect(loadCookie()).toBe('a1=abc; web_session=xyz123; other=val');
  });

  test('trims whitespace', () => {
    fs.existsSync = () => true;
    fs.readFileSync = () => '  a1=abc; web_session=xyz  \n';
    expect(loadCookie()).toBe('a1=abc; web_session=xyz');
  });

  test('throws when cookie.txt not found', () => {
    fs.existsSync = () => false;
    expect(() => loadCookie()).toThrow('cookie.txt not found');
  });

  test('throws when web_session missing', () => {
    fs.existsSync = () => true;
    fs.readFileSync = () => 'a1=abc; other=val';
    expect(() => loadCookie()).toThrow('web_session missing');
  });
});

describe('extractUserId', () => {
  test('extracts id from standard profile URL', () => {
    expect(extractUserId('https://www.xiaohongshu.com/user/profile/5e7d8db3000000000100dcb7'))
      .toBe('5e7d8db3000000000100dcb7');
  });

  test('extracts id from URL with trailing slash', () => {
    expect(extractUserId('https://www.xiaohongshu.com/user/profile/5e7d8db3000000000100dcb7/'))
      .toBe('5e7d8db3000000000100dcb7');
  });

  test('throws for non-profile URL', () => {
    expect(() => extractUserId('https://www.xiaohongshu.com/explore/abc'))
      .toThrow('Invalid profile URL');
  });
});
```

- [ ] **Step 2: Run — confirm failure**

```bash
cd tools/xhs && npm test -- xhs-scrape.test.js
```

Expected: `Cannot find module './xhs-scrape'`

- [ ] **Step 3: Create `tools/xhs/xhs-scrape.js` skeleton**

```js
'use strict';
const fs = require('fs');
const path = require('path');

const COOKIE_PATH = path.join(__dirname, 'cookie.txt');

function loadCookie() {
  if (!fs.existsSync(COOKIE_PATH)) {
    throw new Error('cookie.txt not found. Copy Cookie header from browser DevTools → Network tab → any request.');
  }
  const cookie = fs.readFileSync(COOKIE_PATH, 'utf-8').trim();
  if (!cookie.includes('web_session=')) {
    throw new Error('web_session missing in cookie.txt. Re-copy the full Cookie header from browser.');
  }
  return cookie;
}

function extractUserId(profileUrl) {
  const match = profileUrl.match(/user\/profile\/([0-9a-f]+)/i);
  if (!match) throw new Error(`Invalid profile URL: ${profileUrl}`);
  return match[1];
}

module.exports = { loadCookie, extractUserId };
```

- [ ] **Step 4: Run — confirm pass**

```bash
cd tools/xhs && npm test -- xhs-scrape.test.js
```

Expected: All 7 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add tools/xhs/xhs-scrape.js tools/xhs/xhs-scrape.test.js
git commit -m "feat: add cookie reader and user id extractor with tests"
```

---

## Task 3: API response parsers (TDD)

**Files:**
- Modify: `tools/xhs/xhs-scrape.test.js` (append)
- Modify: `tools/xhs/xhs-scrape.js` (append)

- [ ] **Step 1: Append failing tests to `xhs-scrape.test.js`**

```js
const { parseUserInfo, parseUserPosts } = require('./xhs-scrape');

describe('parseUserInfo', () => {
  const sample = {
    success: true,
    data: {
      basic_info: { nickname: '测试博主', desc: '这是简介' },
      interactions: [
        { type: 'fans', count: '1.2万' },
        { type: 'follows', count: '300' },
        { type: 'interaction', count: '8.5万' },
      ],
      official_verify: { type: 0 },
    },
  };

  test('parses username', () => {
    expect(parseUserInfo(sample).username).toBe('测试博主');
  });
  test('parses followers (万)', () => {
    expect(parseUserInfo(sample).followers).toBe(12000);
  });
  test('parses following', () => {
    expect(parseUserInfo(sample).following).toBe(300);
  });
  test('parses total_likes (万)', () => {
    expect(parseUserInfo(sample).total_likes).toBe(85000);
  });
  test('parses bio', () => {
    expect(parseUserInfo(sample).bio).toBe('这是简介');
  });
  test('verified true when official_verify.type >= 0', () => {
    expect(parseUserInfo(sample).verified).toBe(true);
  });
  test('verified false when official_verify.type is -1', () => {
    const d = JSON.parse(JSON.stringify(sample));
    d.data.official_verify.type = -1;
    expect(parseUserInfo(d).verified).toBe(false);
  });
  test('throws "Session expired" when success false and code -301', () => {
    expect(() => parseUserInfo({ success: false, code: -301 })).toThrow('Session expired');
  });
  test('throws generic API error for other codes', () => {
    expect(() => parseUserInfo({ success: false, code: -9999 })).toThrow('API error');
  });
});

describe('parseUserPosts', () => {
  const sample = {
    success: true,
    data: {
      notes: [
        {
          note_id: 'abc123',
          display_title: '这是标题',
          type: 'normal',
          interact_info: { liked_count: '1200', collected_count: '340', comment_count: '56', share_count: '10' },
          time: 1716192000000,
        },
        {
          note_id: 'def456',
          display_title: '视频帖',
          type: 'video',
          interact_info: { liked_count: '500', collected_count: '100', comment_count: '20', share_count: '0' },
          time: 1715000000000,
        },
      ],
      has_more: false,
    },
  };

  test('returns 2 posts', () => {
    expect(parseUserPosts(sample)).toHaveLength(2);
  });
  test('parses title', () => {
    expect(parseUserPosts(sample)[0].title).toBe('这是标题');
  });
  test('maps normal → 图文', () => {
    expect(parseUserPosts(sample)[0].type).toBe('图文');
  });
  test('maps video → 视频', () => {
    expect(parseUserPosts(sample)[1].type).toBe('视频');
  });
  test('parses likes as number', () => {
    expect(parseUserPosts(sample)[0].likes).toBe(1200);
  });
  test('parses date from unix ms timestamp', () => {
    expect(parseUserPosts(sample)[0].date).toBe('2024-05-20');
  });
  test('constructs url from note_id', () => {
    expect(parseUserPosts(sample)[0].url).toBe('https://www.xiaohongshu.com/explore/abc123');
  });
  test('returns empty array for empty notes', () => {
    const empty = { success: true, data: { notes: [], has_more: false } };
    expect(parseUserPosts(empty)).toEqual([]);
  });
  test('throws "Session expired" when success false', () => {
    expect(() => parseUserPosts({ success: false, code: -301 })).toThrow('Session expired');
  });
});
```

- [ ] **Step 2: Run — confirm failure**

```bash
cd tools/xhs && npm test -- xhs-scrape.test.js
```

Expected: `parseUserInfo is not a function`, `parseUserPosts is not a function`

- [ ] **Step 3: Append parsers to `tools/xhs/xhs-scrape.js`** (add before `module.exports`)

```js
function parseCount(text) {
  if (!text) return 0;
  const clean = String(text).replace(/,/g, '').replace(/\+/g, '').trim();
  if (clean.includes('万')) return Math.round(parseFloat(clean) * 10000);
  if (clean.includes('千')) return Math.round(parseFloat(clean) * 1000);
  const n = parseInt(clean, 10);
  return isNaN(n) ? 0 : n;
}

function checkSuccess(json) {
  if (json.success) return;
  const code = json.code;
  if (code === -301 || code === -100 || code === -200 || code === -3) {
    throw new Error('Session expired. Re-copy cookie from browser DevTools.');
  }
  throw new Error(`API error code ${code}: ${JSON.stringify(json)}`);
}

function parseUserInfo(json) {
  checkSuccess(json);
  const d = json.data;
  const interactions = d.interactions || [];
  const fans = interactions.find(i => i.type === 'fans');
  const follows = interactions.find(i => i.type === 'follows');
  const interaction = interactions.find(i => i.type === 'interaction');
  return {
    username: d.basic_info?.nickname || '',
    followers: parseCount(fans?.count),
    following: parseCount(follows?.count),
    total_likes: parseCount(interaction?.count),
    bio: d.basic_info?.desc || '',
    verified: (d.official_verify?.type ?? -1) >= 0,
  };
}

function parseUserPosts(json) {
  checkSuccess(json);
  return (json.data.notes || []).map(note => ({
    title: note.display_title || '',
    type: note.type === 'video' ? '视频' : '图文',
    date: new Date(note.time).toISOString().split('T')[0],
    likes: parseCount(note.interact_info?.liked_count),
    collections: parseCount(note.interact_info?.collected_count),
    comments: parseCount(note.interact_info?.comment_count),
    shares: note.interact_info?.share_count != null
      ? parseCount(note.interact_info.share_count)
      : null,
    url: `https://www.xiaohongshu.com/explore/${note.note_id}`,
  }));
}
```

Update `module.exports` to:
```js
module.exports = { loadCookie, extractUserId, parseUserInfo, parseUserPosts };
```

- [ ] **Step 4: Run — confirm all pass**

```bash
cd tools/xhs && npm test -- xhs-scrape.test.js
```

Expected: All tests PASS.

- [ ] **Step 5: Commit**

```bash
git add tools/xhs/xhs-scrape.js tools/xhs/xhs-scrape.test.js
git commit -m "feat: add api response parsers with tests"
```

---

## Task 4: HTTP client module

**Files:**
- Create: `tools/xhs/xhs-sign.js`
- Modify: `tools/xhs/xhs-scrape.js` (append fetch functions)

Note: network functions are not unit-tested here; they are exercised in the smoke test in Task 6.

- [ ] **Step 1: Create `tools/xhs/xhs-sign.js`**

```js
'use strict';
const https = require('https');

const BASE_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'Accept': 'application/json, text/plain, */*',
  'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
  'Origin': 'https://www.xiaohongshu.com',
};

function get(urlPath, cookie) {
  return new Promise((resolve, reject) => {
    const url = new URL(`https://www.xiaohongshu.com${urlPath}`);
    const options = {
      hostname: url.hostname,
      path: url.pathname + url.search,
      method: 'GET',
      headers: {
        ...BASE_HEADERS,
        'Cookie': cookie,
        'Referer': 'https://www.xiaohongshu.com/',
      },
    };
    const req = https.request(options, res => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(new Error(`Non-JSON response (status ${res.statusCode}): ${data.slice(0, 300)}`));
        }
      });
    });
    req.on('error', reject);
    req.end();
  });
}

module.exports = { get };
```

- [ ] **Step 2: Add fetch functions to `tools/xhs/xhs-scrape.js`**

Add this require at the top of the file (after `const path = require('path');`):
```js
const { get } = require('./xhs-sign');
```

Add these functions before `module.exports`:
```js
async function fetchUserInfo(userId, cookie) {
  const json = await get(`/api/sns/web/v1/user/otherinfo?target_user_id=${userId}`, cookie);
  return parseUserInfo(json);
}

async function fetchUserPosts(userId, cookie) {
  const json = await get(
    `/api/sns/web/v1/user_posted?user_id=${userId}&cursor=&num=30&image_formats=jpg,webp,avif`,
    cookie
  );
  return parseUserPosts(json);
}
```

Update `module.exports`:
```js
module.exports = { loadCookie, extractUserId, parseUserInfo, parseUserPosts, fetchUserInfo, fetchUserPosts };
```

- [ ] **Step 3: Run tests — confirm nothing broke**

```bash
cd tools/xhs && npm test -- xhs-scrape.test.js
```

Expected: All tests PASS.

- [ ] **Step 4: Commit**

```bash
git add tools/xhs/xhs-sign.js tools/xhs/xhs-scrape.js
git commit -m "feat: add http client module and fetch functions"
```

---

## Task 5: CLI entry point with single and batch mode (TDD)

**Files:**
- Modify: `tools/xhs/xhs-scrape.test.js` (append)
- Modify: `tools/xhs/xhs-scrape.js` (append)

- [ ] **Step 1: Append failing tests for `parseBatchFile`**

```js
const { parseBatchFile } = require('./xhs-scrape');

describe('parseBatchFile', () => {
  const origExists = fs.existsSync.bind(fs);
  const origRead = fs.readFileSync.bind(fs);
  afterEach(() => { fs.existsSync = origExists; fs.readFileSync = origRead; });

  test('returns URLs from file', () => {
    fs.existsSync = () => true;
    fs.readFileSync = () => [
      'https://www.xiaohongshu.com/user/profile/aaa',
      'https://www.xiaohongshu.com/user/profile/bbb',
    ].join('\n');
    expect(parseBatchFile('urls.txt')).toHaveLength(2);
  });

  test('ignores blank lines', () => {
    fs.existsSync = () => true;
    fs.readFileSync = () => 'https://www.xiaohongshu.com/user/profile/aaa\n\n  \n';
    expect(parseBatchFile('urls.txt')).toHaveLength(1);
  });

  test('ignores lines starting with #', () => {
    fs.existsSync = () => true;
    fs.readFileSync = () => '# comment\nhttps://www.xiaohongshu.com/user/profile/aaa';
    expect(parseBatchFile('urls.txt')).toHaveLength(1);
  });

  test('throws if file not found', () => {
    fs.existsSync = () => false;
    expect(() => parseBatchFile('missing.txt')).toThrow('not found');
  });
});
```

- [ ] **Step 2: Run — confirm failure**

```bash
cd tools/xhs && npm test -- xhs-scrape.test.js
```

Expected: `parseBatchFile is not a function`

- [ ] **Step 3: Add `parseBatchFile`, `scrapeOne`, `main` to `xhs-scrape.js`**

Add before `module.exports`:

```js
function parseBatchFile(filePath) {
  if (!fs.existsSync(filePath)) throw new Error(`Batch file not found: ${filePath}`);
  return fs.readFileSync(filePath, 'utf-8')
    .split('\n')
    .map(l => l.trim())
    .filter(l => l && !l.startsWith('#'));
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
function randomDelay() { return sleep(1000 + Math.random() * 1000); }

async function scrapeOne(profileUrl, cookie) {
  const userId = extractUserId(profileUrl);
  const profile = await fetchUserInfo(userId, cookie);
  profile.profile_url = profileUrl;
  const posts = await fetchUserPosts(userId, cookie);
  return { profile, posts, scraped_at: new Date().toISOString() };
}

async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0 || args[0] === '--help') {
    process.stderr.write('Usage:\n');
    process.stderr.write('  node xhs-scrape.js <profile_url>\n');
    process.stderr.write('  node xhs-scrape.js --file urls.txt\n');
    process.exit(0);
  }

  let cookie;
  try {
    cookie = loadCookie();
  } catch (e) {
    process.stderr.write(`ERROR: ${e.message}\n`);
    process.exit(1);
  }

  if (args[0] === '--file') {
    const filePath = args[1];
    if (!filePath) {
      process.stderr.write('ERROR: --file requires a path argument\n');
      process.exit(1);
    }
    let urls;
    try {
      urls = parseBatchFile(filePath);
    } catch (e) {
      process.stderr.write(`ERROR: ${e.message}\n`);
      process.exit(1);
    }
    process.stderr.write(`Batch: ${urls.length} URLs\n`);
    const results = [];
    for (let i = 0; i < urls.length; i++) {
      process.stderr.write(`[${i + 1}/${urls.length}] ${urls[i]}\n`);
      try {
        results.push(await scrapeOne(urls[i], cookie));
      } catch (e) {
        process.stderr.write(`  ERROR: ${e.message}\n`);
        results.push({ error: e.message, profile_url: urls[i] });
      }
      if (i < urls.length - 1) await randomDelay();
    }
    process.stdout.write(JSON.stringify(results, null, 2) + '\n');
  } else {
    try {
      const result = await scrapeOne(args[0], cookie);
      process.stdout.write(JSON.stringify(result, null, 2) + '\n');
    } catch (e) {
      process.stderr.write(`ERROR: ${e.message}\n`);
      process.exit(1);
    }
  }
}
```

Update `module.exports`:
```js
module.exports = { loadCookie, extractUserId, parseUserInfo, parseUserPosts, fetchUserInfo, fetchUserPosts, parseBatchFile };

if (require.main === module) main();
```

- [ ] **Step 4: Run all tests**

```bash
cd tools/xhs && npm test
```

Expected: All tests in `metrics.test.js` and `xhs-scrape.test.js` PASS.

- [ ] **Step 5: Commit**

```bash
git add tools/xhs/xhs-scrape.js tools/xhs/xhs-scrape.test.js
git commit -m "feat: add cli with single and batch mode"
```

---

## Task 6: Gitignore and smoke test

**Files:**
- Modify: `tools/xhs/.gitignore`

- [ ] **Step 1: Update `tools/xhs/.gitignore`**

Make sure these lines are present:

```
cookie.txt
cookies.json
browser-state.json
browser-profile/
chrome-user-data/
```

- [ ] **Step 2: Commit gitignore**

```bash
git add tools/xhs/.gitignore
git commit -m "chore: update xhs gitignore for cookie.txt"
```

- [ ] **Step 3: Create `tools/xhs/cookie.txt` (manual step — do not commit)**

1. Open `https://www.xiaohongshu.com` in Chrome and log in
2. Press F12 → Network tab → reload the page
3. Click any request to `xiaohongshu.com` → Headers → copy the `Cookie:` value
4. Paste the full value into `tools/xhs/cookie.txt` (single line, no quotes)

- [ ] **Step 4: Smoke test — single URL**

Replace `<user_id>` with a real XHS user ID (24-char hex string from a profile URL):

```bash
cd tools/xhs
node xhs-scrape.js https://www.xiaohongshu.com/user/profile/<user_id>
```

Expected output (to stdout):
```json
{
  "profile": {
    "username": "...",
    "followers": 12000,
    "following": 300,
    "total_likes": 85000,
    "bio": "...",
    "verified": false,
    "profile_url": "https://www.xiaohongshu.com/user/profile/<user_id>"
  },
  "posts": [ ... ],
  "scraped_at": "2026-06-05T..."
}
```

If you see `ERROR: Session expired` → re-copy the cookie. If you see a non-JSON error, check what the API returned by temporarily adding `process.stderr.write(JSON.stringify(json, null, 2))` before `return parseUserInfo(json)` in `fetchUserInfo`.

- [ ] **Step 5: Smoke test — batch mode**

Create `tools/xhs/test-urls.txt` (do not commit):
```
# Test batch
https://www.xiaohongshu.com/user/profile/<user_id_1>
https://www.xiaohongshu.com/user/profile/<user_id_2>
```

```bash
node xhs-scrape.js --file test-urls.txt
```

Expected: Progress printed to stderr (`[1/2] ...`, `[2/2] ...`), JSON array of 2 results to stdout.
