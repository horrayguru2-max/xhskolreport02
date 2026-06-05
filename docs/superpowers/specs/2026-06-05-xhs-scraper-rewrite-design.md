# XHS Scraper Rewrite — Design Spec

**Date:** 2026-06-05  
**Status:** Approved

---

## Overview

Rewrite the XiaoHongShu scraper to use direct HTTP API calls instead of Playwright browser automation. This solves the two active problems: unreliable session expiry detection and fragile HTML/CSS-based data extraction. The output format is unchanged so the downstream skill and KOL analyzer are unaffected.

---

## Architecture

```
User action (one-time or on session expiry):
  1. Open xiaohongshu.com in browser, log in
  2. F12 → Network → any request → copy Cookie header value
  3. Paste into tools/xhs/cookie.txt

Per-analysis:
  node xhs-scrape.js <profile_url>
    → reads cookie.txt
    → validates web_session present
    → calls XHS API #1: user info
    → calls XHS API #2: user posts (30 most recent)
    → outputs JSON to stdout
```

---

## File Structure

```
tools/xhs/
├── cookie.txt          # User-pasted cookie string (gitignored)
├── xhs-sign.js         # x-s/x-t signing module (new)
├── xhs-scrape.js       # Main scraper (rewrite)
├── metrics.js          # Unchanged
├── metrics.test.js     # Unchanged
└── package.json        # Remove playwright dependencies
```

**Deleted files:** `xhs-login.js`, `xhs-run.js`, `xhs-chrome.js`, `xhs-debug.js`, `xhs-api-probe.js`

---

## Cookie Setup

- User copies the full `Cookie:` header value from browser DevTools Network tab
- Saves as plain text to `tools/xhs/cookie.txt` (one line, no quotes)
- `cookie.txt` is gitignored
- On script start: check `web_session=` exists in cookie string; exit with clear message if not

---

## API Calls

### User Info
```
GET https://www.xiaohongshu.com/api/sns/web/v1/user/otherinfo?target_user_id={user_id}
Headers:
  Cookie: <cookie.txt contents>
  User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) ...
  Referer: https://www.xiaohongshu.com/user/profile/{user_id}
  Origin: https://www.xiaohongshu.com
```

Returns: `username`, `followers`, `following`, `total_likes`, `bio`, `verified`

### User Posts
```
GET https://www.xiaohongshu.com/api/sns/web/v1/user_posted?user_id={user_id}&cursor=&num=30&image_formats=jpg,webp,avif
Headers: (same as above)
```

Returns: list of notes with `note_id`, `display_title`, `type`, `interact_info` (likes, collections, comments), `time` (Unix ms timestamp)

Post URL constructed as: `https://www.xiaohongshu.com/explore/{note_id}`  
Post date converted from `time` field: `new Date(time).toISOString().split('T')[0]`

### Signing (xhs-sign.js)

- First attempt: send request without x-s/x-t headers
- If response is `{"success":false,"code":-1}` or 403: generate x-s/x-t and retry
- Signing uses Node.js `vm` module to run extracted XHS signing function (same approach as jobsonlook/xhs-mcp)
- `x-t`: current timestamp in ms
- `x-s`: signature derived from path + a1 cookie + timestamp

---

## User ID Extraction

Extract from profile URL: `xiaohongshu.com/user/profile/{user_id}`

```js
const match = profileUrl.match(/user\/profile\/([a-f0-9]+)/);
```

---

## Batch Mode

**Single URL (unchanged):**
```
node xhs-scrape.js <profile_url>
→ outputs single JSON object to stdout
```

**Batch mode:**
```
node xhs-scrape.js --file urls.txt
→ urls.txt: one profile URL per line, blank lines and # comments ignored
→ outputs JSON array to stdout
```

- 1–2 second random delay between each request
- If one URL fails, record error and continue; failed entries include `{ "error": "...", "profile_url": "..." }`
- Progress printed to stderr: `[3/20] Scraping https://...`

---

## Output Format

Identical to current scraper output (no downstream changes needed):

```json
{
  "profile": {
    "username": "string",
    "followers": 12000,
    "following": 300,
    "total_likes": 85000,
    "bio": "string",
    "verified": false,
    "profile_url": "https://www.xiaohongshu.com/user/profile/xxx"
  },
  "posts": [
    {
      "title": "string",
      "type": "图文 | 视频",
      "date": "2026-05-20",
      "likes": 1200,
      "collections": 340,
      "comments": 56,
      "shares": null,
      "url": "https://www.xiaohongshu.com/explore/xxx"
    }
  ],
  "scraped_at": "2026-06-05T10:00:00.000Z"
}
```

---

## Error Handling

| Condition | Behavior |
|-----------|----------|
| `cookie.txt` not found | `ERROR: cookie.txt not found. Copy cookie from browser DevTools.` → exit 1 |
| `web_session` missing from cookie | `ERROR: web_session missing. Re-copy cookie from browser.` → exit 1 |
| API returns 401 or not-logged-in code | `ERROR: Session expired. Re-copy cookie from browser.` → exit 1 |
| User has no public posts | `posts: []`, normal output |
| Invalid profile URL | Print usage and exit 1 |

---

## Dependencies

- Remove: `playwright`, `playwright-extra`, `puppeteer-extra-plugin-stealth`
- Add: none (use Node.js built-in `https` module)
