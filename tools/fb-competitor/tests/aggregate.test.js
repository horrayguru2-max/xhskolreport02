'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { aggregateAds } = require('../aggregate');

const MOCK_ADS = [
  { advertiser: 'Daikin Malaysia', advertiserUrl: 'https://facebook.com/daikin', adCopy: 'Best inverter aircond', startDate: '2026-01-01', keyword: 'aircond' },
  { advertiser: 'Daikin Malaysia', advertiserUrl: 'https://facebook.com/daikin', adCopy: 'Energy saving aircond', startDate: '2026-02-01', keyword: 'inverter aircond' },
  { advertiser: 'Midea Malaysia', advertiserUrl: 'https://facebook.com/midea', adCopy: 'Midea sale now', startDate: '2026-03-01', keyword: 'aircond' },
];

test('aggregateAds groups by advertiser and counts appearances', () => {
  const result = aggregateAds(MOCK_ADS);
  assert.equal(result.length, 2);
  const daikin = result.find(r => r.advertiser === 'Daikin Malaysia');
  assert.equal(daikin.totalAds, 2);
  assert.equal(daikin.keywords.length, 2);
  assert.equal(daikin.sampleAds.length, 2);
});

test('aggregateAds sorts by totalAds descending', () => {
  const result = aggregateAds(MOCK_ADS);
  assert.equal(result[0].advertiser, 'Daikin Malaysia');
});
