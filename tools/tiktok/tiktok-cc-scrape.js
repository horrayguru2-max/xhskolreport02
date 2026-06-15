'use strict';
const { withSession, ADS_SESSION } = require('./tiktok-insights');

const CC_BASE = 'https://ads.tiktok.com/business/creativecenter';

async function scrapeHashtag(keyword, country, period) {
  const url = `${CC_BASE}/trends/hashtag/pc/en?countryCode=${country}&period=${period}&keyword=${encodeURIComponent(keyword)}`;
  const { ctx, page } = await withSession(ADS_SESSION, '--setup-ads');
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(3000);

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
        const tagLine = lines.find(l => l.startsWith('#')) || lines[0] || '';
        const tag = tagLine.replace(/^#/, '').trim();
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
  const map = new Map();
  for (const r of all) {
    if (!map.has(r.tag) || map.get(r.tag).views < r.views) map.set(r.tag, r);
  }
  return [...map.values()].sort((a, b) => b.views - a.views);
}

function normalizeLevel(v) {
  if (!v) return 'Unknown';
  if (v.toLowerCase() === 'medium') return 'Med';
  return v.charAt(0).toUpperCase() + v.slice(1).toLowerCase();
}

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
          volume_level: normalizeLevel(levelMatch?.[1]),
          competition: normalizeLevel(compMatch?.[1]),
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

module.exports = { scrapeHashtags, scrapeKeywords, scrapeTrendingVideos, parseCount, normalizeTrend };
