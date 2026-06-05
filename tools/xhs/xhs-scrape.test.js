const { loadCookie, extractUserId } = require('./xhs-scrape');
const fs = require('fs');

describe('loadCookie', () => {
  const origExists = fs.existsSync.bind(fs);
  const origRead = fs.readFileSync.bind(fs);
  afterEach(() => { fs.existsSync = origExists; fs.readFileSync = origRead; });

  test('returns cookie string when web_session present', () => {
    fs.existsSync = () => true;
    fs.readFileSync = () => 'a1=abc; web_session=xyz123; other=val';
    expect(loadCookie()).toBe('a1=abc; web_session=xyz123; other=val');
  });

  test('trims whitespace', () => {
    fs.existsSync = () => true;
    fs.readFileSync = () => '  a1=abc; web_session=xyz  \n';
    expect(loadCookie()).toBe('a1=abc; web_session=xyz');
  });

  test('throws when cookie.txt not found', () => {
    fs.existsSync = () => false;
    expect(() => loadCookie()).toThrow('cookie.txt not found');
  });

  test('throws when web_session missing', () => {
    fs.existsSync = () => true;
    fs.readFileSync = () => 'a1=abc; other=val';
    expect(() => loadCookie()).toThrow('web_session missing');
  });
});

describe('extractUserId', () => {
  test('extracts id from standard profile URL', () => {
    expect(extractUserId('https://www.xiaohongshu.com/user/profile/5e7d8db3000000000100dcb7'))
      .toBe('5e7d8db3000000000100dcb7');
  });

  test('extracts id from URL with trailing slash', () => {
    expect(extractUserId('https://www.xiaohongshu.com/user/profile/5e7d8db3000000000100dcb7/'))
      .toBe('5e7d8db3000000000100dcb7');
  });

  test('throws for non-profile URL', () => {
    expect(() => extractUserId('https://www.xiaohongshu.com/explore/abc'))
      .toThrow('Invalid profile URL');
  });
});
