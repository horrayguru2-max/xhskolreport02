'use strict';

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
  const rawDate = new Date(data.generated_at);
  const date = isNaN(rawDate.getTime()) ? 'Unknown date' : rawDate.toISOString().slice(0, 10);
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
  for (const [i, v] of (data.trending_videos || []).entries()) {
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

const { chromium } = require('playwright');
const path = require('path');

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

module.exports = { formatNum, trendArrow, buildReport, withSession, ADS_SESSION, CREATOR_SESSION };
