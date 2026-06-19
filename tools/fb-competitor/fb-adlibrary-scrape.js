'use strict';
const { chromium } = require('playwright');

const BASE_URL = 'https://www.facebook.com/ads/library/';
const DELAY_MS = 3000;

async function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

/**
 * Scrape Facebook Ad Library for a single keyword.
 * Returns array of Ad objects.
 * @param {string} keyword
 * @param {{ headless?: boolean, scrollCycles?: number }} opts
 * @returns {Promise<Array<{advertiser,advertiserUrl,adCopy,startDate,keyword}>>}
 */
async function scrapeKeyword(keyword, opts = {}) {
  const { headless = true, scrollCycles = 3 } = opts;
  const browser = await chromium.launch({ headless });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    locale: 'en-US',
  });
  const page = await context.newPage();

  const url = `${BASE_URL}?active_status=active&ad_type=all&country=MY&q=${encodeURIComponent(keyword)}&search_type=keyword_unordered&media_type=all`;

  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
    await sleep(DELAY_MS);

    // Scroll to load more results
    for (let i = 0; i < scrollCycles; i++) {
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await sleep(DELAY_MS);
    }

    const ads = await page.evaluate((kw) => {
      const results = [];
      const seen = new Set();

      // Find all "Started running on" text nodes — each is inside an ad card
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const startedNodes = [];
      let node;
      while ((node = walker.nextNode())) {
        if (node.textContent.includes('Started running on')) {
          startedNodes.push(node);
        }
      }

      for (const textNode of startedNodes) {
        // Walk up to find the ad card container (look for a div with a link)
        let card = textNode.parentElement;
        let depth = 0;
        let advertiserLink = null;

        while (card && depth < 15) {
          // Look for the first external link (not Ad Library itself)
          const links = card.querySelectorAll('a[href]');
          for (const link of links) {
            const href = link.href || '';
            if (href.includes('facebook.com/') &&
                !href.includes('/ads/library') &&
                !href.includes('facebook.com/help') &&
                link.innerText && link.innerText.trim().length > 1) {
              advertiserLink = link;
              break;
            }
          }
          if (advertiserLink) break;
          card = card.parentElement;
          depth++;
        }

        if (!advertiserLink) continue;

        const advertiser = advertiserLink.innerText.trim();
        const advertiserUrl = advertiserLink.href.split('?')[0];

        // Dedup by advertiser+startDate
        const key = `${advertiser}::${textNode.textContent.trim()}`;
        if (seen.has(key)) continue;
        seen.add(key);

        // Extract ad copy — look for a sizeable paragraph near the card
        let adCopy = '';
        if (card) {
          const paras = card.querySelectorAll('p, [data-ad-preview="message"]');
          for (const p of paras) {
            const txt = p.innerText.trim();
            if (txt.length > 20) { adCopy = txt; break; }
          }
          // Fallback: find longest text node in card
          if (!adCopy) {
            const divs = card.querySelectorAll('div, span');
            let longest = '';
            for (const d of divs) {
              if (d.childElementCount === 0 && d.innerText && d.innerText.trim().length > longest.length) {
                longest = d.innerText.trim();
              }
            }
            adCopy = longest;
          }
        }

        const startDate = textNode.textContent.replace('Started running on', '').trim();

        results.push({ advertiser, advertiserUrl, adCopy, startDate, keyword: kw });
      }

      return results;
    }, keyword);

    return ads;
  } finally {
    await browser.close();
  }
}

module.exports = { scrapeKeyword };
