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

const { parseUserInfo, parseUserPosts } = require('./xhs-scrape');

describe('parseUserInfo', () => {
  const sample = {
    success: true,
    data: {
      basic_info: { nickname: '测试博主', desc: '这是简介' },
      interactions: [
        { type: 'fans', count: '1.2万' },
        { type: 'follows', count: '300' },
        { type: 'interaction', count: '8.5万' },
      ],
      official_verify: { type: 0 },
    },
  };

  test('parses username', () => {
    expect(parseUserInfo(sample).username).toBe('测试博主');
  });
  test('parses followers (万)', () => {
    expect(parseUserInfo(sample).followers).toBe(12000);
  });
  test('parses following', () => {
    expect(parseUserInfo(sample).following).toBe(300);
  });
  test('parses total_likes (万)', () => {
    expect(parseUserInfo(sample).total_likes).toBe(85000);
  });
  test('parses bio', () => {
    expect(parseUserInfo(sample).bio).toBe('这是简介');
  });
  test('verified true when official_verify.type >= 0', () => {
    expect(parseUserInfo(sample).verified).toBe(true);
  });
  test('verified false when official_verify.type is -1', () => {
    const d = JSON.parse(JSON.stringify(sample));
    d.data.official_verify.type = -1;
    expect(parseUserInfo(d).verified).toBe(false);
  });
  test('throws "Session expired" when success false and code -301', () => {
    expect(() => parseUserInfo({ success: false, code: -301 })).toThrow('Session expired');
  });
  test('throws generic API error for other codes', () => {
    expect(() => parseUserInfo({ success: false, code: -9999 })).toThrow('API error');
  });
});

describe('parseUserPosts', () => {
  const sample = {
    success: true,
    data: {
      notes: [
        {
          note_id: 'abc123',
          display_title: '这是标题',
          type: 'normal',
          interact_info: { liked_count: '1200', collected_count: '340', comment_count: '56', share_count: '10' },
          time: 1716192000000,
        },
        {
          note_id: 'def456',
          display_title: '视频帖',
          type: 'video',
          interact_info: { liked_count: '500', collected_count: '100', comment_count: '20', share_count: '0' },
          time: 1715000000000,
        },
      ],
      has_more: false,
    },
  };

  test('returns 2 posts', () => {
    expect(parseUserPosts(sample)).toHaveLength(2);
  });
  test('parses title', () => {
    expect(parseUserPosts(sample)[0].title).toBe('这是标题');
  });
  test('maps normal → 图文', () => {
    expect(parseUserPosts(sample)[0].type).toBe('图文');
  });
  test('maps video → 视频', () => {
    expect(parseUserPosts(sample)[1].type).toBe('视频');
  });
  test('parses likes as number', () => {
    expect(parseUserPosts(sample)[0].likes).toBe(1200);
  });
  test('parses date from unix ms timestamp', () => {
    expect(parseUserPosts(sample)[0].date).toBe('2024-05-20');
  });
  test('constructs url from note_id', () => {
    expect(parseUserPosts(sample)[0].url).toBe('https://www.xiaohongshu.com/explore/abc123');
  });
  test('returns empty array for empty notes', () => {
    const empty = { success: true, data: { notes: [], has_more: false } };
    expect(parseUserPosts(empty)).toEqual([]);
  });
  test('throws "Session expired" when success false', () => {
    expect(() => parseUserPosts({ success: false, code: -301 })).toThrow('Session expired');
  });
});

const { parseBatchFile } = require('./xhs-scrape');

describe('parseBatchFile', () => {
  const origExists = fs.existsSync.bind(fs);
  const origRead = fs.readFileSync.bind(fs);
  afterEach(() => { fs.existsSync = origExists; fs.readFileSync = origRead; });

  test('returns URLs from file', () => {
    fs.existsSync = () => true;
    fs.readFileSync = () => [
      'https://www.xiaohongshu.com/user/profile/aaa',
      'https://www.xiaohongshu.com/user/profile/bbb',
    ].join('\n');
    expect(parseBatchFile('urls.txt')).toHaveLength(2);
  });

  test('ignores blank lines', () => {
    fs.existsSync = () => true;
    fs.readFileSync = () => 'https://www.xiaohongshu.com/user/profile/aaa\n\n  \n';
    expect(parseBatchFile('urls.txt')).toHaveLength(1);
  });

  test('ignores lines starting with #', () => {
    fs.existsSync = () => true;
    fs.readFileSync = () => '# comment\nhttps://www.xiaohongshu.com/user/profile/aaa';
    expect(parseBatchFile('urls.txt')).toHaveLength(1);
  });

  test('throws if file not found', () => {
    fs.existsSync = () => false;
    expect(() => parseBatchFile('missing.txt')).toThrow('not found');
  });
});
