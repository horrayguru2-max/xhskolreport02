---
name: xhs-kol-workflow
description: |
  XiaoHongShu KOL 全流程工作流：从数据抓取到品牌合作分析报告。
  当用户说「分析博主」「KOL报告」「scraper 跑完了」「有新一批博主」「比较博主」时触发。
  自动读取 tools/xhs/results.json（抓取结果）+ tools/xhs-analyzer-app/data/influencers.json（手动补录），
  运行脚本计算指标，生成中文分析 + 好看的 HTML 排名报告，并支持和上次结果对比。
---

# XHS KOL 分析工作流

## 文件路径（相对于项目根目录）

| 用途 | 路径 |
|------|------|
| 抓取结果 | `tools/xhs/results.json` |
| 手动补录 | `tools/xhs-analyzer-app/data/influencers.json` |
| 指标计算脚本 | `tools/xhs/compute-metrics.js` |
| 当次指标输出 | `tools/xhs/metrics.json` |
| 历史对比存档 | `tools/xhs/metrics-YYYY-MM-DD.json`（分析完成后存档） |
| HTML 报告输出 | `tools/xhs/kol-report.html` |

---

## Step 1 — 运行计算脚本（省 token 关键步骤）

**先跑脚本，不要直接读 results.json。** 原始文件含每人 30 篇帖子，脚本把它压缩成只有聚合指标的精简 JSON。

```bash
node tools/xhs/compute-metrics.js
```

可选参数：
- `--results path/to/results.json` — 指定抓取结果路径
- `--output path/to/metrics.json` — 指定输出路径
- `--no-manual` — 跳过手动补录数据

脚本完成后读取 `tools/xhs/metrics.json`。

---

## Step 2 — 理解数据结构

`metrics.json` 每个 KOL 字段：

| 字段 | 说明 |
|------|------|
| `name` | 账号名 |
| `followers` | 粉丝数 |
| `er` | 互动率 = (avgLikes + avgCollections + avgComments) / followers × 100 |
| `stability` | 稳定度 = std(likes) / mean(likes)，越低越稳 |
| `viralRate` | 爆文率 = 点赞 ≥ 1000 的帖子占比 |
| `adDensity` | 广告密度 = 含广告关键词的帖子占比 |
| `fakeFlags` | 疑似买粉异常标记（数组，空=正常） |
| `source` | `scraper`（自动抓取）或 `manual`（手动录入） |

---

## Step 3 — 检查是否有历史对比文件

如果存在 `tools/xhs/metrics-YYYY-MM-DD.json`（上一批数据），读取它并做对比分析：
- 同名 KOL：对比 ER / 粉丝 / 稳定度变化
- 新增 KOL：标记为「新入组」
- 消失 KOL：标记为「不再候选」

---

## Step 4 — 品牌适配度评分

### Kalt 品牌产品线

| 产品 | 功能 | 理想受众 | 内容契合点 |
|------|------|---------|----------|
| **kdry** | 家居烘干/除湿 | 家庭主妇、宝妈 | 衣物护理、育儿、家居整洁 |
| **nostink** | 去味剂（冷气/家居） | 冷气用户、有孩子/宠物家庭 | 冷气保养、家居清洁、异味痛点 |
| **air+** | 空气质量提升 | 注重健康的家庭 | 健康生活、母婴安全、家居升级 |

评分维度（综合判断，不是死规则）：
- bio 关键词：宝妈/妈咪/麻麻/母婴 → kdry/air+ 高分
- 有冷气/家电相关历史内容 → nostink 高分
- 产品评测/好物分享账号 → 三款均有分
- 旅游/美妆/选美 → 均低分

### 其他品牌扩展
如需分析非 Kalt 品牌，用户说明品牌+产品+受众，临时替换上面的评分维度即可。

---

## Step 5 — 选出推荐合作名单

默认选出 **10 位**（用户可指定数量）。选人逻辑：
1. ER ≥ 2%（首要门槛）
2. 内容与产品契合（bio + 历史内容判断）
3. 稳定度 < 1.0 优先（数据可预期）
4. 至少包含 1 位粉丝较多的账号（覆盖面）
5. 排除 `fakeFlags` 严重的账号

---

## Step 6 — 生成 HTML 报告

输出文件：`tools/xhs/kol-report.html`

### 报告必须包含的模块

1. **顶部 Header** — 品牌名称、分析日期、总博主数/入选数
2. **产品专属推荐** — 每款产品 Top 3，卡片展示
3. **对比摘要**（如有历史数据）— 变化亮点，几句话
4. **全排名**（所有 KOL，按 ER 降序）：
   - 入选 → 蓝色高亮卡片 + `入选` 徽章
   - 未选 → 灰色卡片 + `未选` + 落选原因
   - 每张卡片含：粉丝数、均点赞、ER（带颜色进度条）、稳定度、三款产品契合度（●星）、分析文字

### 视觉规范（保持一致性）

```
ER 颜色：>5% → #16A34A绿 | 2-5% → #D97706黄 | <2% → #DC2626红
稳定度颜色：≤0.5 → 绿 | 0.5-1.0 → 黄 | >1.0 → 红
背景：#F0F4F8 | 卡片：#FFFFFF | 高亮卡片背景：#EFF6FF
Header渐变：#0D1B2A → #1565C0
```

---

## Step 7 — 存档当次指标

分析完成后，保存当次快照：

```bash
# 例：2026-06-05 这批数据
cp tools/xhs/metrics.json tools/xhs/metrics-2026-06-05.json
```

下次分析新一批时，脚本自动检测是否有同名博主并生成对比。

---

## 常见场景快速参考

| 场景 | 操作 |
|------|------|
| 全新一批博主 | 跑 scraper → Step 1~6 → Step 7 存档 |
| 部分博主抓取失败 | 在 xhs-analyzer-app 手动填写 → Step 1 自动合并 |
| 同一批博主隔几个月追踪 | 重新跑 scraper → Step 1 + Step 3（对比历史）|
| 换品牌分析 | 替换 Step 4 的品牌配置，其余不变 |
| 只要文字摘要不要 HTML | 跳过 Step 6，直接输出中文排名表格 |
