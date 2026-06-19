'use strict';
const fs = require('fs');
const path = require('path');
const { scrapeKeyword } = require('./fb-adlibrary-scrape');
const { aggregateAds } = require('./aggregate');
const { generateReport } = require('./generate-report');

const KEYWORDS_PATH = path.join(__dirname, 'keywords.json');
const DATA_DIR = path.join(__dirname, 'data');
const DELAY_BETWEEN_KEYWORDS = 3000;

async function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function today() {
  return new Date().toISOString().slice(0, 10);
}

async function runClient(clientKey, config) {
  console.log(`\n=== ${config.label} ===`);
  console.log(`Keywords: ${config.keywords.join(', ')}`);

  const allAds = [];

  for (const keyword of config.keywords) {
    console.log(`  Scraping: "${keyword}"...`);
    try {
      const ads = await scrapeKeyword(keyword, { headless: true, scrollCycles: 3 });
      console.log(`    Found ${ads.length} ads`);
      allAds.push(...ads);
    } catch (err) {
      console.error(`    Error scraping "${keyword}":`, err.message);
    }
    await sleep(DELAY_BETWEEN_KEYWORDS);
  }

  if (allAds.length === 0) {
    console.warn(`  [WARN] No ads found for any keyword — skipping report generation.`);
    return;
  }

  // Save raw data
  const rawPath = path.join(DATA_DIR, `${clientKey}-raw-${today()}.json`);
  fs.writeFileSync(rawPath, JSON.stringify(allAds, null, 2));
  console.log(`  Raw data saved: ${rawPath}`);

  // Aggregate
  const competitors = aggregateAds(allAds, 20);
  console.log(`  Found ${competitors.length} unique competitors`);

  // Generate report
  const html = generateReport(config, competitors, {
    keywords: config.keywords,
    generatedAt: today(),
  });

  // Ensure output dir exists
  fs.mkdirSync(config.reportPath, { recursive: true });
  const reportFile = path.join(config.reportPath, `competitor-report-${today()}.html`);
  fs.writeFileSync(reportFile, html, 'utf-8');
  console.log(`  Report saved: ${reportFile}`);
}

async function main() {
  const allConfigs = JSON.parse(fs.readFileSync(KEYWORDS_PATH, 'utf-8'));
  fs.mkdirSync(DATA_DIR, { recursive: true });

  const arg = process.argv[2] || 'all';
  const targets = arg === 'all' ? Object.keys(allConfigs) : [arg];

  for (const key of targets) {
    if (!allConfigs[key]) { console.error(`Unknown client: ${key}`); continue; }
    await runClient(key, allConfigs[key]);
  }

  console.log('\nDone!');
}

main().catch(err => { console.error(err); process.exit(1); });
