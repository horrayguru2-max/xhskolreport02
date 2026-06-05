'use strict';
const fs = require('fs');
const path = require('path');
const { get } = require('./xhs-sign');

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

function parseCount(text) {
  if (!text) return 0;
  const clean = String(text).replace(/,/g, '').replace(/\+/g, '').trim();
  if (clean.includes('万')) return Math.round(parseFloat(clean) * 10000);
  if (clean.includes('千')) return Math.round(parseFloat(clean) * 1000);
  const n = parseInt(clean, 10);
  return isNaN(n) ? 0 : n;
}

function checkSuccess(json) {
  if (json.success) return;
  const code = json.code;
  if (code === -301 || code === -100 || code === -200 || code === -3) {
    throw new Error('Session expired. Re-copy cookie from browser DevTools.');
  }
  throw new Error(`API error code ${code}: ${JSON.stringify(json)}`);
}

function parseUserInfo(json) {
  checkSuccess(json);
  const d = json.data;
  const interactions = d.interactions || [];
  const fans = interactions.find(i => i.type === 'fans');
  const follows = interactions.find(i => i.type === 'follows');
  const interaction = interactions.find(i => i.type === 'interaction');
  return {
    username: d.basic_info?.nickname || '',
    followers: parseCount(fans?.count),
    following: parseCount(follows?.count),
    total_likes: parseCount(interaction?.count),
    bio: d.basic_info?.desc || '',
    verified: (d.official_verify?.type ?? -1) >= 0,
  };
}

function parseUserPosts(json) {
  checkSuccess(json);
  return (json.data.notes || []).map(note => ({
    title: note.display_title || '',
    type: note.type === 'video' ? '视频' : '图文',
    date: new Date(note.time).toISOString().split('T')[0],
    likes: parseCount(note.interact_info?.liked_count),
    collections: parseCount(note.interact_info?.collected_count),
    comments: parseCount(note.interact_info?.comment_count),
    shares: note.interact_info?.share_count != null
      ? parseCount(note.interact_info.share_count)
      : null,
    url: `https://www.xiaohongshu.com/explore/${note.note_id}`,
  }));
}

async function fetchUserInfo(userId, cookie) {
  const json = await get(`/api/sns/web/v1/user/otherinfo?target_user_id=${userId}`, cookie);
  return parseUserInfo(json);
}

async function fetchUserPosts(userId, cookie) {
  const json = await get(
    `/api/sns/web/v1/user_posted?user_id=${userId}&cursor=&num=30&image_formats=jpg,webp,avif`,
    cookie
  );
  return parseUserPosts(json);
}

module.exports = { loadCookie, extractUserId, parseUserInfo, parseUserPosts, fetchUserInfo, fetchUserPosts };
