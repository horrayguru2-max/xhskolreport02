'use strict';

/**
 * Group raw ads by advertiser, rank by ad count.
 * @param {Array<{advertiser,advertiserUrl,adCopy,startDate,keyword}>} ads
 * @param {number} topN
 * @returns {Array<{advertiser,advertiserUrl,totalAds,keywords,sampleAds}>}
 */
function aggregateAds(ads, topN = 20) {
  const map = new Map();

  for (const ad of ads) {
    const key = ad.advertiser.toLowerCase().trim();
    if (!map.has(key)) {
      map.set(key, {
        advertiser: ad.advertiser,
        advertiserUrl: ad.advertiserUrl,
        totalAds: 0,
        keywords: [],
        sampleAds: [],
      });
    }
    const entry = map.get(key);
    entry.totalAds++;
    if (!entry.keywords.includes(ad.keyword)) entry.keywords.push(ad.keyword);
    if (entry.sampleAds.length < 5) entry.sampleAds.push(ad);
  }

  return Array.from(map.values())
    .sort((a, b) => b.totalAds - a.totalAds)
    .slice(0, topN);
}

module.exports = { aggregateAds };
