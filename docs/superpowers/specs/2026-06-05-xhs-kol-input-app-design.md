# XHS KOL 数据输入 App 设计文档

**日期：** 2026-06-05  
**状态：** 已批准，待实现

---

## 背景

由于小红书网页版在马来西亚有地区限制，自动抓取不可行。本 App 提供一个中文界面，让用户手动输入最多 23 个 KOL 账号的数据，然后格式化输出供 `/xhs-influencer-analyzer` skill 分析。

---

## 架构

```
tools/xhs-analyzer-app/
├── server.js              ← Express 服务器（静态文件 + REST API）
├── package.json
├── public/
│   └── index.html         ← 单页应用（纯 HTML/CSS/JS，中文界面）
└── data/
    └── influencers.json   ← 本地持久化数据
```

运行方式：`node server.js` → 访问 `http://localhost:3000`

---

## 数据模型

每个账号对象：

```json
{
  "id": "uuid",
  "name": "账号名称",
  "followers": 0,
  "following": 0,
  "total_likes": 0,
  "notes": "备注文字",
  "posts": [
    { "title": "", "likes": 0, "collections": 0, "comments": 0 }
  ]
}
```

- 最多支持 23 个账号（可添加/删除）
- `posts` 最多 10 条
- 所有字段可为空（除 `name` 外）

---

## 界面

### 布局（两栏）

**左侧栏（220px）：**
- 标题：账号列表 (N)
- 可滚动账号列表，每项显示账号名 + 完成状态（✅已填 / ⬜未填）
- 点击切换右侧表单
- "+ 添加账号"入口
- 底部两个复制按钮

**右侧主区：**
- 基本资料区：账号名、粉丝数、关注数、获赞与收藏（2列网格）
- 备注区：多行文本框
- 笔记表格：10行 × 4列（标题/赞/收藏/评论）
- 操作按钮：保存 + 下一个账号

### 完成状态判断

账号被判为"已填"的条件：粉丝数 > 0 且至少 1 篇笔记有赞数。

---

## 功能

### 自动保存
每次 `input` 事件后 500ms debounce，调用 `PUT /api/influencers/:id` 保存到 `influencers.json`。页面加载时从 `GET /api/influencers` 读取。

### 复制按钮（左下角）

**📋 复制此账号**：格式化当前账号数据为以下格式：
```
账号：[name]
粉丝：[followers] | 关注：[following] | 获赞与收藏：[total_likes]
备注：[notes]

笔记数据：
1. [title] — 赞[likes] 收藏[collections] 评论[comments]
2. ...
```

**📋 复制全部（N）**：将所有已填账号依次格式化，中间用分隔线隔开，一次复制。

### API 端点

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/influencers | 读取所有账号 |
| POST | /api/influencers | 新建账号 |
| PUT | /api/influencers/:id | 更新账号 |
| DELETE | /api/influencers/:id | 删除账号 |

---

## 技术栈

- **后端**：Node.js + Express（无需额外框架）
- **前端**：纯 HTML/CSS/JS，不使用构建工具
- **持久化**：本地 JSON 文件（`data/influencers.json`）
- **依赖**：仅 `express`

---

## 不在范围内

- 用户认证
- 云端同步
- 直接调用 Claude API（用户手动复制到 Claude Code）
- 自动抓取小红书数据
