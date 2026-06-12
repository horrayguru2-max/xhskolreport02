'use strict';
const https = require('https');
const http = require('http');

const inputs = [
  { name: 'Yee Huay',   url: 'https://xhslink.com/m/5xQvaB7vOpK' },
  { name: 'yan yan',    url: 'https://xhslink.com/m/9b5EeGe3GUO' },
  { name: 'Cang Yeong', url: 'https://xhslink.com/m/6BPFsdFrmms' },
  { name: 'ZHI XIAN',   url: 'https://www.xiaohongshu.com/user/profile/5ea3ca660000000001002aed' },
  { name: 'Jen Nee',    url: 'https://xhslink.com/m/6xV6gsdjaoB' },
  { name: 'Huei fang',  url: 'https://www.xiaohongshu.com/user/profile/5cab2425000000001702578e' },
  { name: 'KAR YAN',    url: 'https://xhslink.com/m/kUXFIzkO78' },
  { name: 'Yun peng',   url: 'https://xhslink.com/m/4MhL9bjF2zk' },
  { name: 'kar hoay',   url: 'https://www.xiaohongshu.com/user/profile/5e0d557a00000000010087e6' },
  { name: 'Zhu Jun',    url: 'https://xhslink.com/m/8cYwbrfg6a3' },
  { name: 'lynn',       url: 'https://www.xiaohongshu.com/user/profile/5fe9feb80000000001003ad7' },
];

function followRedirects(url, hops = 0) {
  return new Promise((resolve, reject) => {
    if (hops > 6) return reject(new Error('Too many redirects'));
    const lib = url.startsWith('https') ? https : http;
    const req = lib.get(url, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
    }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        const next = res.headers.location.startsWith('http')
          ? res.headers.location
          : new URL(res.headers.location, url).href;
        res.resume();
        resolve(followRedirects(next, hops + 1));
      } else {
        res.resume();
        resolve(url);
      }
    });
    req.setTimeout(10000, () => { req.destroy(); reject(new Error('timeout')); });
    req.on('error', reject);
  });
}

function extractProfileUrl(resolvedUrl) {
  const match = resolvedUrl.match(/(https:\/\/www\.xiaohongshu\.com\/user\/profile\/[0-9a-f]+)/i);
  return match ? match[1] : null;
}

async function main() {
  const results = [];
  for (const item of inputs) {
    process.stderr.write(`Resolving ${item.name}...\n`);
    try {
      const resolved = await followRedirects(item.url);
      const profileUrl = extractProfileUrl(resolved);
      if (profileUrl) {
        results.push({ name: item.name, url: profileUrl });
        process.stderr.write(`  ✓ ${profileUrl}\n`);
      } else {
        results.push({ name: item.name, url: null, raw: resolved });
        process.stderr.write(`  ✗ Could not extract profile URL from: ${resolved}\n`);
      }
    } catch (e) {
      results.push({ name: item.name, url: null, error: e.message });
      process.stderr.write(`  ✗ Error: ${e.message}\n`);
    }
  }

  // Write urls.txt
  const fs = require('fs');
  const lines = results.map(r => r.url ? `# ${r.name}\n${r.url}` : `# ${r.name} — FAILED`).join('\n');
  fs.writeFileSync('urls.txt', lines + '\n');
  process.stderr.write(`\nWrote urls.txt\n`);

  // Summary
  const ok = results.filter(r => r.url).length;
  process.stderr.write(`${ok}/${results.length} resolved successfully\n`);
}

main();
