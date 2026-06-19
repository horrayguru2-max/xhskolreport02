'use strict';

/**
 * @param {{ label, category, brandColor }} clientConfig
 * @param {Array<{advertiser,advertiserUrl,totalAds,keywords,sampleAds}>} competitors
 * @param {{ keywords: string[], generatedAt: string }} meta
 * @returns {string}
 */
function generateReport(clientConfig, competitors, meta) {
  const { label, category, brandColor } = clientConfig;

  const competitorCards = competitors.map((c, i) => {
    const keywordBadges = c.keywords
      .map(k => `<span class="badge">${escHtml(k)}</span>`)
      .join(' ');

    const adSamples = c.sampleAds.map(ad => `
      <div class="ad-sample">
        <div class="ad-copy">${escHtml(ad.adCopy) || '<em>No text copy</em>'}</div>
        <div class="ad-meta">
          <span class="kw-tag">${escHtml(ad.keyword)}</span>
          <span class="date">Started: ${escHtml(ad.startDate)}</span>
        </div>
      </div>`).join('');

    return `
    <div class="competitor-card">
      <div class="card-header">
        <div class="rank">#${i + 1}</div>
        <div class="advertiser-info">
          <a href="${escHtml(c.advertiserUrl)}" target="_blank" class="advertiser-name">${escHtml(c.advertiser)}</a>
          <div class="keywords-found">${keywordBadges}</div>
        </div>
        <div class="ad-count">
          <span class="count-number">${c.totalAds}</span>
          <span class="count-label">ads found</span>
        </div>
      </div>
      <div class="ad-samples">${adSamples}</div>
    </div>`;
  }).join('');

  const keywordList = meta.keywords.map(k => `<span class="kw-chip">${escHtml(k)}</span>`).join(' ');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>FB Competitor Report — ${escHtml(label)}</title>
<style>
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f8fafc; color: #1e293b; line-height: 1.5; }

  .header { background: linear-gradient(135deg, ${brandColor} 0%, ${brandColor}cc 100%); color: white; padding: 36px 40px; }
  .header h1 { font-size: 1.8rem; font-weight: 700; }
  .header .subtitle { opacity: 0.85; margin-top: 4px; font-size: 0.95rem; }
  .header .meta-row { margin-top: 16px; display: flex; gap: 24px; font-size: 0.85rem; opacity: 0.9; }
  .header .meta-row span { display: flex; align-items: center; gap: 6px; }

  .keywords-section { background: white; border-bottom: 1px solid #e2e8f0; padding: 16px 40px; }
  .keywords-section h3 { font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.08em; color: #64748b; margin-bottom: 8px; }
  .kw-chip { display: inline-block; background: #f1f5f9; color: #475569; border: 1px solid #e2e8f0; border-radius: 20px; padding: 3px 12px; font-size: 0.8rem; margin: 2px; }

  .content { max-width: 900px; margin: 0 auto; padding: 32px 24px; }
  .section-title { font-size: 1rem; font-weight: 600; color: #475569; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 16px; padding-bottom: 8px; border-bottom: 2px solid ${brandColor}33; }

  .competitor-card { background: white; border-radius: 12px; border: 1px solid #e2e8f0; margin-bottom: 16px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.06); }
  .card-header { display: flex; align-items: center; gap: 16px; padding: 20px 24px; border-bottom: 1px solid #f1f5f9; }
  .rank { font-size: 1.5rem; font-weight: 800; color: ${brandColor}; min-width: 40px; }
  .advertiser-info { flex: 1; }
  .advertiser-name { font-size: 1.05rem; font-weight: 600; color: #1e293b; text-decoration: none; }
  .advertiser-name:hover { color: ${brandColor}; text-decoration: underline; }
  .keywords-found { margin-top: 6px; }
  .badge { display: inline-block; background: ${brandColor}15; color: ${brandColor}; border: 1px solid ${brandColor}30; border-radius: 4px; padding: 1px 8px; font-size: 0.72rem; font-weight: 500; margin-right: 4px; }
  .ad-count { text-align: right; }
  .count-number { display: block; font-size: 2rem; font-weight: 800; color: ${brandColor}; line-height: 1; }
  .count-label { font-size: 0.75rem; color: #94a3b8; }

  .ad-samples { padding: 16px 24px; display: flex; flex-direction: column; gap: 12px; }
  .ad-sample { background: #f8fafc; border-left: 3px solid ${brandColor}55; border-radius: 0 8px 8px 0; padding: 12px 16px; }
  .ad-copy { font-size: 0.9rem; color: #334155; line-height: 1.5; white-space: pre-wrap; }
  .ad-meta { margin-top: 8px; display: flex; gap: 12px; align-items: center; }
  .kw-tag { font-size: 0.72rem; background: #dbeafe; color: #1d4ed8; border-radius: 4px; padding: 1px 8px; }
  .date { font-size: 0.75rem; color: #94a3b8; }

  .empty { text-align: center; padding: 60px; color: #94a3b8; font-size: 0.95rem; }
  .footer { text-align: center; padding: 24px; font-size: 0.8rem; color: #94a3b8; border-top: 1px solid #e2e8f0; margin-top: 24px; }
</style>
</head>
<body>

<div class="header">
  <h1>FB Competitor Report</h1>
  <div class="subtitle">${escHtml(label)} — ${escHtml(category)}</div>
  <div class="meta-row">
    <span>📅 Generated: ${escHtml(meta.generatedAt)}</span>
    <span>🏆 Top ${competitors.length} competitors</span>
    <span>📍 Malaysia</span>
  </div>
</div>

<div class="keywords-section">
  <h3>Keywords Searched</h3>
  ${keywordList}
</div>

<div class="content">
  <div class="section-title">Top Competitors by Active Ads</div>
  ${competitors.length > 0 ? competitorCards : '<div class="empty">No competitor ads found for these keywords.</div>'}
</div>

<div class="footer">
  Data source: Facebook Ad Library (Malaysia) · Generated by GinnAIAgent · ${escHtml(meta.generatedAt)}
</div>

</body>
</html>`;
}

function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

module.exports = { generateReport };
