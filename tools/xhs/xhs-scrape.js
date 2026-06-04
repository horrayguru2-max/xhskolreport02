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
  const likesText = await page.locator('[class*="like-wrapper"] [class*="count"],[class*="like-count"],[class*="like"] span')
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
