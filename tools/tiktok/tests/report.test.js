'use strict';
const { strict: assert } = require('assert');
const { test } = require('node:test');
const { formatNum, trendArrow, buildReport } = require('../tiktok-insights');

test('formatNum formats millions', () => {
  assert.equal(formatNum(890000000), '890M');
});

test('formatNum formats thousands', () => {
  assert.equal(formatNum(125000), '125K');
});

test('formatNum handles small numbers', () => {
  assert.equal(formatNum(500), '500');
});

test('trendArrow maps up', () => {
  assert.equal(trendArrow('up'), '↑');
});

test('trendArrow maps down', () => {
  assert.equal(trendArrow('down'), '↓');
});

test('trendArrow maps stable', () => {
  assert.equal(trendArrow('stable'), '→');
});

test('buildReport returns markdown string with all sections', () => {
  const data = {
    generated_at: '2026-06-15T10:00:00Z',
    country: 'MY',
    period_days: 7,
    hashtags: [{ tag: 'aircon', posts: 125000, views: 890000000, trend: 'up', related: ['airconmalaysia'] }],
    keywords: [{ keyword: 'aircon malaysia', volume: 890000, volume_level: 'High', competition: 'Medium', related: [] }],
    trending_videos: [{ title: 'Test video', views: 2500000, likes: 45000, hashtags: ['#aircon'], url: 'https://tiktok.com/x' }],
    creator_search: [{ keyword: 'aircon smell', volume_level: 'High', trend: 'rising', related: [] }],
  };
  const md = buildReport(data);
  assert.ok(md.includes('# TikTok Insights Report'));
  assert.ok(md.includes('## 🔥 Top Hashtags'));
  assert.ok(md.includes('## 🔍 Keyword Search Volume'));
  assert.ok(md.includes('## 🎬 Trending Videos'));
  assert.ok(md.includes('## 🔎 Creator Search Insights'));
  assert.ok(md.includes('#aircon'));
  assert.ok(md.includes('890M'));
  assert.ok(md.includes('https://tiktok.com/x'));
});
