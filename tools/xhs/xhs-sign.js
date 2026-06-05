'use strict';
const https = require('https');

const BASE_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'Accept': 'application/json, text/plain, */*',
  'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
  'Origin': 'https://www.xiaohongshu.com',
};

function get(urlPath, cookie) {
  return new Promise((resolve, reject) => {
    const url = new URL(`https://www.xiaohongshu.com${urlPath}`);
    const options = {
      hostname: url.hostname,
      path: url.pathname + url.search,
      method: 'GET',
      headers: {
        ...BASE_HEADERS,
        'Cookie': cookie,
        'Referer': 'https://www.xiaohongshu.com/',
      },
    };
    const req = https.request(options, res => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(new Error(`Non-JSON response (status ${res.statusCode}): ${data.slice(0, 300)}`));
        }
      });
    });
    req.setTimeout(15000, () => { req.destroy(new Error('Request timed out after 15s')); });
    req.on('error', reject);
    req.end();
  });
}

module.exports = { get };
