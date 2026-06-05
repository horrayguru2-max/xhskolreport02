# XHS KOL 数据输入 App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a local Node.js web app where the user manually enters data for up to 23 XiaoHongShu KOL accounts and copies formatted output for `/xhs-influencer-analyzer` analysis.

**Architecture:** Express server serves a single-page HTML app and provides a REST API backed by a local JSON file. The frontend is pure HTML/CSS/JS (no build tools). Auto-save debounces writes to the server on every input change.

**Tech Stack:** Node.js, Express, vanilla HTML/CSS/JS, local JSON file persistence.

---

## File Structure

| File | Responsibility |
|------|---------------|
| `tools/xhs-analyzer-app/package.json` | Dependencies (express only) |
| `tools/xhs-analyzer-app/server.js` | Express server + all 4 REST API endpoints + JSON file read/write |
| `tools/xhs-analyzer-app/public/index.html` | Complete SPA: layout, form, auto-save, copy logic |
| `tools/xhs-analyzer-app/data/influencers.json` | Data store (auto-created by server on first run) |

---

## Task 1: Project Scaffold

**Files:**
- Create: `tools/xhs-analyzer-app/package.json`
- Create: `tools/xhs-analyzer-app/server.js` (basic skeleton)
- Create: `tools/xhs-analyzer-app/public/index.html` (placeholder)

- [ ] **Step 1: Create directory structure**

```bash
mkdir -p tools/xhs-analyzer-app/public
mkdir -p tools/xhs-analyzer-app/data
```

- [ ] **Step 2: Create package.json**

Create `tools/xhs-analyzer-app/package.json`:

```json
{
  "name": "xhs-analyzer-app",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "start": "node server.js"
  },
  "dependencies": {
    "express": "^4.19.0"
  }
}
```

- [ ] **Step 3: Install dependencies**

```bash
cd tools/xhs-analyzer-app && npm install
```

Expected: `node_modules/` created, no errors.

- [ ] **Step 4: Create server.js skeleton**

Create `tools/xhs-analyzer-app/server.js`:

```javascript
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data', 'influencers.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function readData() {
  if (!fs.existsSync(DATA_FILE)) return [];
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

app.listen(PORT, () => {
  console.log(`XHS Analyzer App running at http://localhost:${PORT}`);
});
```

- [ ] **Step 5: Create placeholder index.html**

Create `tools/xhs-analyzer-app/public/index.html`:

```html
<!DOCTYPE html>
<html lang="zh">
<head><meta charset="UTF-8"><title>XHS KOL 分析工具</title></head>
<body><h1>XHS KOL 分析工具</h1><p>即将完成...</p></body>
</html>
```

- [ ] **Step 6: Verify server starts**

```bash
node tools/xhs-analyzer-app/server.js
```

Expected output:
```
XHS Analyzer App running at http://localhost:3000
```

Open `http://localhost:3000` in browser — should show "XHS KOL 分析工具 即将完成..."

Stop server with Ctrl+C.

- [ ] **Step 7: Commit**

```bash
git add tools/xhs-analyzer-app/
git commit -m "feat: scaffold xhs kol analyzer app"
```

---

## Task 2: REST API

**Files:**
- Modify: `tools/xhs-analyzer-app/server.js` (add all 4 CRUD endpoints)

- [ ] **Step 1: Replace server.js with full API implementation**

Replace the content of `tools/xhs-analyzer-app/server.js` with:

```javascript
const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data', 'influencers.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function readData() {
  if (!fs.existsSync(DATA_FILE)) return [];
  try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8')); }
  catch { return []; }
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function newInfluencer(name = '新账号') {
  return {
    id: crypto.randomUUID(),
    name,
    followers: 0,
    following: 0,
    total_likes: 0,
    notes: '',
    posts: Array.from({ length: 10 }, () => ({ title: '', likes: 0, collections: 0, comments: 0 })),
  };
}

// GET all
app.get('/api/influencers', (req, res) => {
  res.json(readData());
});

// POST create
app.post('/api/influencers', (req, res) => {
  const data = readData();
  const item = { ...newInfluencer(req.body.name || '新账号'), ...req.body, id: crypto.randomUUID() };
  data.push(item);
  writeData(data);
  res.status(201).json(item);
});

// PUT update
app.put('/api/influencers/:id', (req, res) => {
  const data = readData();
  const idx = data.findIndex(x => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'not found' });
  data[idx] = { ...data[idx], ...req.body, id: req.params.id };
  writeData(data);
  res.json(data[idx]);
});

// DELETE
app.delete('/api/influencers/:id', (req, res) => {
  const data = readData();
  const idx = data.findIndex(x => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'not found' });
  data.splice(idx, 1);
  writeData(data);
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`XHS Analyzer App running at http://localhost:${PORT}`);
});
```

- [ ] **Step 2: Start server and test API with curl**

Start server in one terminal:
```bash
node tools/xhs-analyzer-app/server.js
```

In another terminal, run these tests:

```bash
# Create an influencer
curl -s -X POST http://localhost:3000/api/influencers \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"测试账号\"}" | node -e "const d=require('fs').readFileSync(0,'utf8'); const j=JSON.parse(d); console.log('Created ID:', j.id, 'Name:', j.name)"
```

Expected: `Created ID: <uuid> Name: 测试账号`

```bash
# Get all
curl -s http://localhost:3000/api/influencers | node -e "const d=require('fs').readFileSync(0,'utf8'); console.log('Count:', JSON.parse(d).length)"
```

Expected: `Count: 1`

- [ ] **Step 3: Commit**

```bash
git add tools/xhs-analyzer-app/server.js
git commit -m "feat: add crud rest api for xhs kol data"
```

---

## Task 3: Frontend UI

**Files:**
- Modify: `tools/xhs-analyzer-app/public/index.html` (full SPA implementation)

- [ ] **Step 1: Replace index.html with full SPA**

Replace `tools/xhs-analyzer-app/public/index.html` with the complete app:

```html
<!DOCTYPE html>
<html lang="zh">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>XHS KOL 分析工具</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f1f5f9; color: #0f172a; height: 100vh; display: flex; flex-direction: column; }

  /* Header */
  .header { background: #fff; border-bottom: 1px solid #e2e8f0; padding: 12px 20px; display: flex; align-items: center; gap: 12px; }
  .header h1 { font-size: 16px; font-weight: 700; color: #0f172a; }
  .header .subtitle { font-size: 12px; color: #94a3b8; }

  /* Layout */
  .layout { display: flex; flex: 1; overflow: hidden; }

  /* Sidebar */
  .sidebar { width: 220px; background: #fff; border-right: 1px solid #e2e8f0; display: flex; flex-direction: column; flex-shrink: 0; }
  .sidebar-header { padding: 12px; border-bottom: 1px solid #e2e8f0; font-size: 11px; color: #64748b; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; }
  .account-list { flex: 1; overflow-y: auto; }
  .account-item { padding: 10px 12px; cursor: pointer; border-left: 3px solid transparent; border-bottom: 1px solid #f8fafc; transition: background .1s; }
  .account-item:hover { background: #f8fafc; }
  .account-item.active { background: #fff5f6; border-left-color: #f43f5e; }
  .account-item .acct-name { font-size: 13px; font-weight: 600; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .account-item .acct-status { font-size: 11px; color: #94a3b8; margin-top: 2px; }
  .add-btn { padding: 10px 12px; color: #f43f5e; font-size: 13px; cursor: pointer; border-top: 1px dashed #e2e8f0; }
  .add-btn:hover { background: #fff5f6; }

  /* Sidebar footer */
  .sidebar-footer { padding: 10px; border-top: 1px solid #e2e8f0; display: flex; flex-direction: column; gap: 6px; }
  .copy-btn { padding: 8px 10px; border: none; border-radius: 6px; font-size: 12px; cursor: pointer; font-weight: 600; transition: background .15s; }
  .copy-btn.single { background: #f43f5e; color: #fff; }
  .copy-btn.single:hover { background: #e11d48; }
  .copy-btn.all { background: #0f172a; color: #fff; }
  .copy-btn.all:hover { background: #1e293b; }
  .copy-btn:disabled { opacity: .4; cursor: not-allowed; }

  /* Main form */
  .main { flex: 1; overflow-y: auto; padding: 20px; }
  .empty-state { display: flex; align-items: center; justify-content: center; height: 100%; color: #94a3b8; font-size: 14px; }

  .section-title { font-size: 14px; font-weight: 700; color: #0f172a; margin-bottom: 12px; padding-bottom: 6px; border-bottom: 2px solid #f43f5e; display: inline-block; }

  .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 20px; }
  .form-group { display: flex; flex-direction: column; gap: 4px; }
  .form-group.full { grid-column: 1 / -1; }
  label { font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: .04em; }
  input[type="text"], input[type="number"], textarea {
    padding: 8px 10px; border: 1px solid #e2e8f0; border-radius: 6px; font-size: 13px; color: #0f172a;
    background: #fff; transition: border-color .15s; outline: none; font-family: inherit;
  }
  input[type="text"]:focus, input[type="number"]:focus, textarea:focus { border-color: #f43f5e; box-shadow: 0 0 0 2px #fce7eb; }
  textarea { resize: vertical; min-height: 60px; }

  /* Posts table */
  .posts-section { margin-top: 4px; }
  .posts-table { width: 100%; border-collapse: collapse; font-size: 12px; background: #fff; border-radius: 8px; overflow: hidden; border: 1px solid #e2e8f0; }
  .posts-table th { padding: 8px 10px; text-align: left; background: #f8fafc; color: #64748b; font-weight: 700; font-size: 11px; text-transform: uppercase; letter-spacing: .04em; border-bottom: 1px solid #e2e8f0; }
  .posts-table th.num-col { text-align: center; width: 80px; }
  .posts-table td { padding: 4px 6px; border-bottom: 1px solid #f1f5f9; }
  .posts-table tr:last-child td { border-bottom: none; }
  .posts-table td.row-num { text-align: center; color: #94a3b8; font-size: 12px; }
  .posts-table input { width: 100%; padding: 5px 7px; border: 1px solid transparent; border-radius: 4px; font-size: 12px; background: transparent; }
  .posts-table input:focus { border-color: #f43f5e; background: #fff; outline: none; }
  .posts-table input[type="number"] { text-align: center; }

  /* Action row */
  .action-row { display: flex; gap: 8px; margin-top: 16px; align-items: center; }
  .save-indicator { font-size: 12px; color: #94a3b8; margin-left: auto; }
  .save-indicator.saving { color: #f59e0b; }
  .save-indicator.saved { color: #10b981; }
  .del-btn { padding: 7px 12px; border: 1px solid #fca5a5; background: #fff; color: #ef4444; border-radius: 6px; font-size: 12px; cursor: pointer; }
  .del-btn:hover { background: #fef2f2; }
  .next-btn { padding: 7px 14px; background: #f1f5f9; color: #64748b; border: none; border-radius: 6px; font-size: 12px; cursor: pointer; font-weight: 600; }
  .next-btn:hover { background: #e2e8f0; }

  /* Toast */
  .toast { position: fixed; bottom: 20px; right: 20px; background: #0f172a; color: #fff; padding: 10px 16px; border-radius: 8px; font-size: 13px; opacity: 0; transition: opacity .3s; pointer-events: none; }
  .toast.show { opacity: 1; }
</style>
</head>
<body>

<div class="header">
  <div>
    <h1>🌸 XHS KOL 分析工具</h1>
    <div class="subtitle">手动填写数据，一键复制给 Claude 分析</div>
  </div>
</div>

<div class="layout">
  <!-- Sidebar -->
  <div class="sidebar">
    <div class="sidebar-header">账号列表 (<span id="count">0</span>)</div>
    <div class="account-list" id="accountList"></div>
    <div class="add-btn" onclick="addAccount()">＋ 添加账号</div>
    <div class="sidebar-footer">
      <button class="copy-btn single" id="copySingleBtn" onclick="copySingle()" disabled>📋 复制此账号</button>
      <button class="copy-btn all" id="copyAllBtn" onclick="copyAll()" disabled>📋 复制全部 (<span id="filledCount">0</span>)</button>
    </div>
  </div>

  <!-- Main -->
  <div class="main" id="main">
    <div class="empty-state" id="emptyState">← 点击左侧账号开始填写，或添加新账号</div>
    <div id="formPanel" style="display:none">

      <div class="section-title">账号基本资料</div>
      <div class="form-grid">
        <div class="form-group">
          <label>账号名称 *</label>
          <input type="text" id="f-name" placeholder="例：纶佳分享好物" oninput="scheduleSave()">
        </div>
        <div class="form-group">
          <label>粉丝数</label>
          <input type="number" id="f-followers" placeholder="0" min="0" oninput="scheduleSave()">
        </div>
        <div class="form-group">
          <label>关注数</label>
          <input type="number" id="f-following" placeholder="0" min="0" oninput="scheduleSave()">
        </div>
        <div class="form-group">
          <label>获赞与收藏</label>
          <input type="number" id="f-total_likes" placeholder="0" min="0" oninput="scheduleSave()">
        </div>
        <div class="form-group full">
          <label>备注</label>
          <textarea id="f-notes" placeholder="例：马来西亚美食博主，内容以家庭料理为主，适合Ban Leng" oninput="scheduleSave()"></textarea>
        </div>
      </div>

      <div class="posts-section">
        <div class="section-title">最近笔记数据（最多10篇）</div>
        <table class="posts-table">
          <thead>
            <tr>
              <th class="num-col">#</th>
              <th>标题（选填）</th>
              <th class="num-col">❤️ 赞</th>
              <th class="num-col">⭐ 收藏</th>
              <th class="num-col">💬 评论</th>
            </tr>
          </thead>
          <tbody id="postsBody"></tbody>
        </table>
      </div>

      <div class="action-row">
        <button class="del-btn" onclick="deleteAccount()">🗑 删除此账号</button>
        <button class="next-btn" onclick="goNext()">下一个 →</button>
        <span class="save-indicator" id="saveIndicator">已自动保存</span>
      </div>
    </div>
  </div>
</div>

<div class="toast" id="toast"></div>

<script>
let influencers = [];
let currentId = null;
let saveTimer = null;

// ── Init ──────────────────────────────────────────────
async function init() {
  influencers = await fetch('/api/influencers').then(r => r.json());
  renderList();
  if (influencers.length > 0) selectAccount(influencers[0].id);
}

// ── Render sidebar list ───────────────────────────────
function renderList() {
  const list = document.getElementById('accountList');
  const count = document.getElementById('count');
  const filledCount = document.getElementById('filledCount');
  const copyAllBtn = document.getElementById('copyAllBtn');

  count.textContent = influencers.length;
  const filled = influencers.filter(isFilled);
  filledCount.textContent = filled.length;
  copyAllBtn.disabled = filled.length === 0;

  list.innerHTML = influencers.map(inf => `
    <div class="account-item ${inf.id === currentId ? 'active' : ''}" onclick="selectAccount('${inf.id}')">
      <div class="acct-name">${escHtml(inf.name || '未命名')}</div>
      <div class="acct-status">${isFilled(inf) ? '✅ 已填写' : '⬜ 未填写'}</div>
    </div>
  `).join('');
}

function isFilled(inf) {
  return inf.followers > 0 && inf.posts && inf.posts.some(p => p.likes > 0);
}

// ── Select account ────────────────────────────────────
function selectAccount(id) {
  currentId = id;
  const inf = influencers.find(x => x.id === id);
  if (!inf) return;

  document.getElementById('emptyState').style.display = 'none';
  document.getElementById('formPanel').style.display = 'block';
  document.getElementById('copySingleBtn').disabled = false;

  document.getElementById('f-name').value = inf.name || '';
  document.getElementById('f-followers').value = inf.followers || '';
  document.getElementById('f-following').value = inf.following || '';
  document.getElementById('f-total_likes').value = inf.total_likes || '';
  document.getElementById('f-notes').value = inf.notes || '';

  const posts = inf.posts || [];
  const tbody = document.getElementById('postsBody');
  tbody.innerHTML = Array.from({ length: 10 }, (_, i) => {
    const p = posts[i] || { title: '', likes: '', collections: '', comments: '' };
    return `<tr>
      <td class="row-num">${i + 1}</td>
      <td><input type="text" data-pi="${i}" data-pf="title" value="${escAttr(p.title || '')}" placeholder="（选填）" oninput="scheduleSave()"></td>
      <td><input type="number" data-pi="${i}" data-pf="likes" value="${p.likes || ''}" min="0" oninput="scheduleSave()"></td>
      <td><input type="number" data-pi="${i}" data-pf="collections" value="${p.collections || ''}" min="0" oninput="scheduleSave()"></td>
      <td><input type="number" data-pi="${i}" data-pf="comments" value="${p.comments || ''}" min="0" oninput="scheduleSave()"></td>
    </tr>`;
  }).join('');

  renderList();
  setSaveIndicator('saved');
}

// ── Auto-save ─────────────────────────────────────────
function scheduleSave() {
  setSaveIndicator('saving');
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, 500);
}

async function saveNow() {
  if (!currentId) return;
  const posts = Array.from({ length: 10 }, (_, i) => ({
    title: document.querySelector(`[data-pi="${i}"][data-pf="title"]`)?.value.trim() || '',
    likes: parseInt(document.querySelector(`[data-pi="${i}"][data-pf="likes"]`)?.value) || 0,
    collections: parseInt(document.querySelector(`[data-pi="${i}"][data-pf="collections"]`)?.value) || 0,
    comments: parseInt(document.querySelector(`[data-pi="${i}"][data-pf="comments"]`)?.value) || 0,
  }));

  const body = {
    name: document.getElementById('f-name').value.trim() || '未命名',
    followers: parseInt(document.getElementById('f-followers').value) || 0,
    following: parseInt(document.getElementById('f-following').value) || 0,
    total_likes: parseInt(document.getElementById('f-total_likes').value) || 0,
    notes: document.getElementById('f-notes').value.trim(),
    posts,
  };

  const updated = await fetch(`/api/influencers/${currentId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).then(r => r.json());

  const idx = influencers.findIndex(x => x.id === currentId);
  if (idx !== -1) influencers[idx] = updated;
  renderList();
  setSaveIndicator('saved');
}

function setSaveIndicator(state) {
  const el = document.getElementById('saveIndicator');
  el.className = 'save-indicator ' + state;
  el.textContent = state === 'saving' ? '保存中...' : '已自动保存';
}

// ── Add / Delete ──────────────────────────────────────
async function addAccount() {
  const created = await fetch('/api/influencers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: '新账号' }),
  }).then(r => r.json());
  influencers.push(created);
  renderList();
  selectAccount(created.id);
}

async function deleteAccount() {
  if (!currentId) return;
  if (!confirm('确定删除此账号？')) return;
  await fetch(`/api/influencers/${currentId}`, { method: 'DELETE' });
  influencers = influencers.filter(x => x.id !== currentId);
  currentId = null;
  document.getElementById('formPanel').style.display = 'none';
  document.getElementById('emptyState').style.display = 'flex';
  document.getElementById('copySingleBtn').disabled = true;
  renderList();
}

// ── Navigation ────────────────────────────────────────
function goNext() {
  const idx = influencers.findIndex(x => x.id === currentId);
  if (idx < influencers.length - 1) selectAccount(influencers[idx + 1].id);
  else showToast('已是最后一个账号');
}

// ── Format for /xhs-influencer-analyzer ──────────────
function formatInfluencer(inf) {
  const header = [
    `账号：${inf.name}`,
    `粉丝：${inf.followers} | 关注：${inf.following} | 获赞与收藏：${inf.total_likes}`,
    inf.notes ? `备注：${inf.notes}` : null,
    '',
    '笔记数据：',
  ].filter(x => x !== null).join('\n');

  const filledPosts = (inf.posts || []).filter(p => p.likes > 0 || p.collections > 0 || p.comments > 0);
  if (filledPosts.length === 0) return header + '\n（无笔记数据）';

  const rows = filledPosts.map((p, i) => {
    const title = p.title ? `${p.title} — ` : '';
    return `${i + 1}. ${title}赞${p.likes} 收藏${p.collections} 评论${p.comments}`;
  }).join('\n');

  return header + '\n' + rows;
}

function copySingle() {
  const inf = influencers.find(x => x.id === currentId);
  if (!inf) return;
  navigator.clipboard.writeText(formatInfluencer(inf)).then(() => showToast('✅ 已复制！粘贴给 Claude 后输入 /xhs-influencer-analyzer'));
}

function copyAll() {
  const filled = influencers.filter(isFilled);
  if (filled.length === 0) { showToast('没有已填写的账号'); return; }
  const text = filled.map(formatInfluencer).join('\n\n' + '─'.repeat(40) + '\n\n');
  navigator.clipboard.writeText(text).then(() => showToast(`✅ 已复制 ${filled.length} 个账号的数据！`));
}

// ── Helpers ───────────────────────────────────────────
function escHtml(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function escAttr(s) { return s.replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}

// ── Start ─────────────────────────────────────────────
init();
</script>
</body>
</html>
```

- [ ] **Step 2: Start server and verify the app**

```bash
node tools/xhs-analyzer-app/server.js
```

Open `http://localhost:3000` and verify:
- [ ] Page loads with sidebar and header
- [ ] Click "+ 添加账号" → new account appears in sidebar
- [ ] Fill in 账号名称 → sidebar name updates after save
- [ ] Fill in 粉丝数 > 0 and at least 1 post with 赞 > 0 → status changes to "✅ 已填写"
- [ ] 备注 field saves correctly
- [ ] "下一个 →" button moves to next account
- [ ] "📋 复制此账号" button copies formatted text (paste into a text editor to verify)
- [ ] "📋 复制全部" button copies all filled accounts

- [ ] **Step 3: Add to .gitignore**

Add `data/influencers.json` to `tools/xhs-analyzer-app/` so user data isn't committed:

Create `tools/xhs-analyzer-app/.gitignore`:
```
node_modules/
data/influencers.json
```

- [ ] **Step 4: Commit**

```bash
git add tools/xhs-analyzer-app/public/index.html tools/xhs-analyzer-app/.gitignore
git commit -m "feat: add xhs kol analyzer frontend with auto-save and copy"
```

---

## Usage Instructions

After implementation, the user runs:

```bash
node tools/xhs-analyzer-app/server.js
```

Then opens `http://localhost:3000`, fills in data for each KOL account, and:
- Clicks **📋 复制此账号** to analyze one account → pastes into Claude Code → types `/xhs-influencer-analyzer`
- Clicks **📋 复制全部** to analyze all filled accounts in batch
