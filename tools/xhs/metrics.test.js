const {
  calcAverages,
  calcEngagementRate,
  calcSaveLikeRatio,
  calcViralRate,
  calcStabilityScore,
  calcAdDensity,
} = require('./metrics');

const samplePosts = [
  { title: '好物推荐', likes: 1200, collections: 900, comments: 50 },
  { title: '日常分享 #广告', likes: 800, collections: 200, comments: 20 },
  { title: '穿搭inspo', likes: 500, collections: 400, comments: 15 },
  { title: '咖啡探店', likes: 300, collections: 250, comments: 8 },
  { title: '护肤心得', likes: 2100, collections: 1800, comments: 120 },
  { title: '减肥打卡', likes: 180, collections: 90, comments: 5 },
  { title: '旅游vlog', likes: 950, collections: 700, comments: 45 },
  { title: '美食探店', likes: 670, collections: 420, comments: 30 },
  { title: '家居好物 #合作', likes: 450, collections: 380, comments: 18 },
  { title: '健身日记', likes: 290, collections: 200, comments: 10 },
];

describe('calcAverages', () => {
  test('returns correct averages for 10 posts', () => {
    const result = calcAverages(samplePosts);
    expect(result.avg_likes).toBeCloseTo(744, 0);
    expect(result.avg_collections).toBeCloseTo(534, 0);
    expect(result.avg_comments).toBeCloseTo(32.1, 0);
  });

  test('returns zero averages for empty array', () => {
    const result = calcAverages([]);
    expect(result.avg_likes).toBe(0);
    expect(result.avg_collections).toBe(0);
    expect(result.avg_comments).toBe(0);
  });
});

describe('calcEngagementRate', () => {
  test('calculates (avg_likes + avg_collections + avg_comments) / followers * 100', () => {
    const er = calcEngagementRate(samplePosts, 10000);
    expect(er).toBeCloseTo(13.1, 0);
  });

  test('returns 0 when followers is 0', () => {
    expect(calcEngagementRate(samplePosts, 0)).toBe(0);
  });
});

describe('calcSaveLikeRatio', () => {
  test('calculates total_collections / total_likes', () => {
    const ratio = calcSaveLikeRatio(samplePosts);
    expect(ratio).toBeCloseTo(0.718, 2);
  });

  test('returns 0 when total likes is 0', () => {
    const zeroPosts = samplePosts.map(p => ({ ...p, likes: 0 }));
    expect(calcSaveLikeRatio(zeroPosts)).toBe(0);
  });
});

describe('calcViralRate', () => {
  test('counts posts with likes >= 1000 by default', () => {
    // likes >= 1000: 1200 and 2100 only (950 < 1000) = 2/10
    expect(calcViralRate(samplePosts)).toBe(0.2);
  });

  test('respects custom threshold', () => {
    // likes >= 500: 1200, 800, 500, 2100, 950, 670 = 6/10
    expect(calcViralRate(samplePosts, 500)).toBe(0.6);
  });

  test('returns 0 for empty array', () => {
    expect(calcViralRate([])).toBe(0);
  });
});

describe('calcStabilityScore', () => {
  test('returns lower score for consistent posts than spikey posts', () => {
    const stable = Array(10).fill({ title: 'x', likes: 1000, collections: 500, comments: 50 });
    const unstable = [
      ...Array(9).fill({ title: 'x', likes: 100, collections: 50, comments: 5 }),
      { title: 'x', likes: 10000, collections: 5000, comments: 500 },
    ];
    expect(calcStabilityScore(stable)).toBeLessThan(calcStabilityScore(unstable));
  });

  test('returns 0 for all-zero likes', () => {
    const zeroPosts = samplePosts.map(p => ({ ...p, likes: 0 }));
    expect(calcStabilityScore(zeroPosts)).toBe(0);
  });
});

describe('calcAdDensity', () => {
  test('detects posts with #广告 or #合作 in title', () => {
    // samplePosts has 2 ad posts out of 10
    expect(calcAdDensity(samplePosts)).toBeCloseTo(0.2, 2);
  });

  test('returns 0 when no ad keywords present', () => {
    const cleanPosts = samplePosts.map(p => ({ ...p, title: '普通标题' }));
    expect(calcAdDensity(cleanPosts)).toBe(0);
  });

  test('returns 0 for empty array', () => {
    expect(calcAdDensity([])).toBe(0);
  });

  test('handles posts with null title gracefully', () => {
    const posts = [{ title: null, likes: 100, collections: 50, comments: 5 }];
    expect(calcAdDensity(posts)).toBe(0);
  });
});
