'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { generateReport } = require('../generate-report');

const CLIENT = { label: 'Ban Leng Air Conditioning', category: 'Aircon Selling', brandColor: '#1a73e8' };
const COMPETITORS = [
  {
    advertiser: 'Daikin Malaysia',
    advertiserUrl: 'https://facebook.com/daikin',
    totalAds: 5,
    keywords: ['aircond', 'inverter aircond'],
    sampleAds: [
      { adCopy: 'Best inverter aircond in Malaysia', startDate: 'January 1, 2026', keyword: 'aircond' },
    ],
  },
];
const META = { keywords: ['aircond', 'inverter aircond'], generatedAt: '2026-06-19' };

test('generateReport returns a string with client label', () => {
  const html = generateReport(CLIENT, COMPETITORS, META);
  assert.ok(typeof html === 'string');
  assert.ok(html.includes('Ban Leng Air Conditioning'));
});

test('generateReport includes competitor name', () => {
  const html = generateReport(CLIENT, COMPETITORS, META);
  assert.ok(html.includes('Daikin Malaysia'));
});

test('generateReport includes ad copy', () => {
  const html = generateReport(CLIENT, COMPETITORS, META);
  assert.ok(html.includes('Best inverter aircond in Malaysia'));
});
