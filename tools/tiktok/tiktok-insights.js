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

module.exports = { formatNum, trendArrow, buildReport };
