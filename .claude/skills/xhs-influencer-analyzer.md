---
name: xhs-influencer-analyzer
description: Analyzes XiaoHongShu influencer JSON data (from xhs-scrape.js) and produces a brand-collaboration assessment report in Chinese
---

XiaoHongShu influencer JSON data from xhs-scrape.js is in this conversation. Produce a complete analysis report.

## Calculations

From the JSON `posts` array and `profile.followers`, calculate:

| Metric | Formula |
|--------|---------|
| avg_likes | mean(post.likes) |
| avg_collections | mean(post.collections) |
| avg_comments | mean(post.comments) |
| engagement_rate | (avg_likes + avg_collections + avg_comments) / profile.followers × 100 |
| save_like_ratio | sum(collections) / sum(likes) |
| viral_rate | count(likes >= 1000) / total posts |
| stability_score | std_dev(likes) / avg_likes — lower means more stable |
| ad_density | count(titles containing any of: #广告 #合作 #sponsored 推广 品牌合作) / total posts |

## Benchmarks

| Metric | Good ✅ | Average ⚠️ | Poor 🔴 |
|--------|--------|-----------|--------|
| Engagement Rate | >5% | 2–5% | <2% |
| Save/Like Ratio | >0.8 | 0.4–0.8 | <0.4 |
| Viral Rate | >30% | 10–30% | <10% |
| Stability Score | <0.5 | 0.5–1.0 | >1.0 |
| Ad Density | <20% | 20–40% | >40% |

## Fake Engagement Flags

Flag suspicious patterns if ANY of:
- ER > 15% with followers > 50,000 (statistical outlier)
- save_like_ratio < 0.05 (bots don't save)
- One post has > 10× avg_likes, rest near-zero (single bought post)
- avg_comments < 0.5% of avg_likes (comment suppression)

## Brand Fit

| Brand | Target Audience | Content Style |
|-------|----------------|--------------|
| Ban Leng 万隆冷气 | Malaysian Chinese homeowners, families | Warm, relatable, lifestyle |
| Kalt 冷气维修 | Homeowners needing maintenance | Professional, trust-building |
| Chillhub System | Younger tech-forward professionals | Modern, lifestyle-forward |

Rate each: Strong Fit / Possible Fit / Not Suitable

## Commercial Value Grade

| Grade | Criteria |
|-------|---------|
| High | ER >5%, save ratio >0.8, viral rate >20%, ad density <30%, no fake flags |
| Medium | ER 2–5%, save ratio 0.4–0.8, some instability OR moderate ad density |
| Low | ER <2%, save ratio <0.4, OR high ad density, OR fake engagement flags triggered |

## Report Format

Output in Chinese (中文):

---
# 小红书博主分析报告

**账号：** @[username]
**分析日期：** [today]
**数据来源：** 最近 [N] 篇笔记（自动抓取）

---

## 一、账号基本数据

| 指标 | 数值 |
|------|------|
| 粉丝数 | [followers] |
| 总获赞与收藏 | [total_likes] |
| 简介 | [bio] |
| 认证状态 | [verified Y/N] |

---

## 二、最近 [N] 篇笔记表现

| 标题 | 类型 | 日期 | 点赞 | 收藏 | 评论 |
|------|------|------|------|------|------|
[one row per post]

---

## 三、互动指标分析

| 指标 | 数值 | 评级 |
|------|------|------|
| 平均点赞 | [avg_likes] | ✅/⚠️/🔴 |
| 平均收藏 | [avg_collections] | ✅/⚠️/🔴 |
| 平均评论 | [avg_comments] | ✅/⚠️/🔴 |
| Engagement Rate | [er]% | ✅/⚠️/🔴 |
| 收藏/点赞比 | [ratio] | ✅/⚠️/🔴 |
| 爆文率 | [viral_rate]% | ✅/⚠️/🔴 |
| 数据稳定度 | [stability] | ✅/⚠️/🔴 |
| 广告浓度 | [ad_density]% | ✅/⚠️/🔴 |

---

## 四、内容定位 + 粉丝画像推测

[Infer from post titles, hashtags, and recurring themes. State: content niche, likely audience age/gender/interest, posting frequency.]

---

## 五、疑似买粉 / 假互动判断

[State which flags triggered (if any), or: "无明显异常信号"]

---

## 六、品牌合作评估

| 品牌 | 适合度 | 理由 |
|------|--------|------|
| Ban Leng 万隆冷气 | [Strong Fit/Possible Fit/Not Suitable] | [reason] |
| Kalt 冷气维修 | [Strong Fit/Possible Fit/Not Suitable] | [reason] |
| Chillhub System | [Strong Fit/Possible Fit/Not Suitable] | [reason] |

**建议内容方向：** [For best-fit brand, suggest content angle based on that brand's XHS template style]

---

## 七、商业价值等级

**等级：[低 / 中 / 高]**

[2–3 sentences of reasoning referencing specific metric values]

---

## 八、合作风险

1. [Risk 1]
2. [Risk 2]
3. [Risk 3 if applicable]

---

## 九、Marketing Specialist 综合判断

**这个账号是真的有影响力，还是只是表面数据漂亮？**
[Honest 2–3 sentence verdict]

**强项：**
[种草力 / 转化力 / 流量 / 品牌感 — name which apply and why]

**弱项和合作风险：**
[Direct assessment — what would make a brand hesitant]
