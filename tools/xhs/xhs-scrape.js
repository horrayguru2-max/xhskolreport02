'use strict';
const fs = require('fs');
const path = require('path');

const COOKIE_PATH = path.join(__dirname, 'cookie.txt');

function loadCookie() {
  if (!fs.existsSync(COOKIE_PATH)) {
    throw new Error('cookie.txt not found. Copy Cookie header from browser DevTools → Network tab → any request.');
  }
  const cookie = fs.readFileSync(COOKIE_PATH, 'utf-8').trim();
  if (!cookie.includes('web_session=')) {
    throw new Error('web_session missing in cookie.txt. Re-copy the full Cookie header from browser.');
  }
  return cookie;
}

function extractUserId(profileUrl) {
  const match = profileUrl.match(/user\/profile\/([0-9a-f]+)/i);
  if (!match) throw new Error(`Invalid profile URL: ${profileUrl}`);
  return match[1];
}

module.exports = { loadCookie, extractUserId };
