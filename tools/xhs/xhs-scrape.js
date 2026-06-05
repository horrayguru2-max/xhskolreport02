'use strict';
const fs = require('fs');
const path = require('path');
const { get } = require('./xhs-sign');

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

module.exports = { loadCookie, extractUserId, parseUserInfo, parseUserPosts, fetchUserInfo, fetchUserPosts, parseBatchFile };

if (require.main === module) main();
