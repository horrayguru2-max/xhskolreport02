function calcAverages(posts) {
  if (posts.length === 0) return { avg_likes: 0, avg_collections: 0, avg_comments: 0 };
  const n = posts.length;
  return {
    avg_likes: posts.reduce((s, p) => s + p.likes, 0) / n,
    avg_collections: posts.reduce((s, p) => s + p.collections, 0) / n,
    avg_comments: posts.reduce((s, p) => s + p.comments, 0) / n,
  };
}

function calcEngagementRate(posts, followers) {
  if (followers === 0) return 0;
  const { avg_likes, avg_collections, avg_comments } = calcAverages(posts);
  return ((avg_likes + avg_collections + avg_comments) / followers) * 100;
}

function calcSaveLikeRatio(posts) {
  const totalLikes = posts.reduce((s, p) => s + p.likes, 0);
  if (totalLikes === 0) return 0;
  return posts.reduce((s, p) => s + p.collections, 0) / totalLikes;
}

function calcViralRate(posts, threshold = 1000) {
  if (posts.length === 0) return 0;
  return posts.filter(p => p.likes >= threshold).length / posts.length;
}

function calcStabilityScore(posts) {
  const likes = posts.map(p => p.likes);
  const avg = likes.reduce((s, v) => s + v, 0) / likes.length;
  if (avg === 0) return 0;
  const variance = likes.reduce((s, v) => s + Math.pow(v - avg, 2), 0) / likes.length;
  return Math.sqrt(variance) / avg;
}

function calcAdDensity(posts) {
  if (posts.length === 0) return 0;
  const adKeywords = ['#广告', '#合作', '#sponsored', '推广', '品牌合作'];
  return posts.filter(p =>
    p.title && adKeywords.some(kw => p.title.toLowerCase().includes(kw.toLowerCase()))
  ).length / posts.length;
}

module.exports = {
  calcAverages,
  calcEngagementRate,
  calcSaveLikeRatio,
  calcViralRate,
  calcStabilityScore,
  calcAdDensity,
};
