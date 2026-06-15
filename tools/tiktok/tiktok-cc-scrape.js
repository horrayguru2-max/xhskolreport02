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

module.exports = { scrapeHashtags, parseCount, normalizeTrend };
