# Video Script Workflow Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Claude Code skill that generates complete video production packages (scene script + bilingual 即梦 prompts + HTML report) from a user's idea.

**Architecture:** Single skill file at `.claude/skills/video-script-workflow.md` containing all generation logic and the HTML template. Output goes to `tools/video/{YYYY-MM-DD-topic}/` with `script.md` and `report.html`. No external scripts — Claude generates everything inline using the Write tool.

**Tech Stack:** Markdown skill file, inline HTML/CSS template, Claude Code Write tool

---

## File Map

| Action | Path | Purpose |
|--------|------|---------|
| Create | `.claude/skills/video-script-workflow.md` | Main skill — trigger, flow, templates, prompt rules |
| Create | `tools/video/.gitkeep` | Scaffold output directory |

---

### Task 1: Scaffold output directory

**Files:**
- Create: `tools/video/.gitkeep`

- [ ] **Step 1: Create directory and placeholder**

```bash
mkdir -p tools/video
touch tools/video/.gitkeep
```

- [ ] **Step 2: Commit**

```bash
git add tools/video/.gitkeep
git commit -m "chore: scaffold tools/video output directory"
```

---

### Task 2: Write the video-script-workflow skill

**Files:**
- Create: `.claude/skills/video-script-workflow.md`

- [ ] **Step 1: Write the skill file with the exact content below**

Write the following to `.claude/skills/video-script-workflow.md`:

````markdown
---
name: video-script-workflow
description: |
  视频脚本生成工作流：从创意想法到完整制作包（分镜脚本 + 即梦 prompts + HTML报告）。
  当用户说「做视频」「视频脚本」「短视频」「拍片」「CapCut」「即梦生图」「分镜」「拍视频」「制作视频」时触发。
  询问视频类型和目标受众后，生成含即梦双语 prompt、旁白、字幕、时长建议的完整分镜脚本，
  输出 script.md（存档）和 report.html（浏览器查看，方便复制 prompt）。
---

# 视频脚本工作流

## 触发条件

当用户提到以下任意关键词时使用此 skill：
做视频、视频脚本、短视频、拍片、CapCut、即梦生图、分镜、拍视频、制作视频

## 交互流程

按顺序问以下两个问题，每次只问一个，等待用户回答再问下一个：

**问题 1：**
> "这是**短视频**（15-60秒，小红书/TikTok 竖屏）还是**品牌宣传片**（1-3分钟，横屏）？"

**问题 2：**
> "目标受众是谁？想要什么风格/基调？（例如：25-35岁女性，清新活泼）"

收到两个答案后，直接生成完整脚本包，不再追问。

---

## 输出路径规则

```
tools/video/{YYYY-MM-DD-{topic}}/
  script.md      ← 分镜脚本存档
  report.html    ← 可视化报告，浏览器打开
```

- `{YYYY-MM-DD}` 用当天日期
- `{topic}` 用中文短语（如「防晒产品」「品牌宣传」），空格改连字符

---

## script.md 模板

文件开头写项目元数据，然后每个场景一个区块：

```
# {主题} 视频脚本

**类型：** 短视频 / 品牌宣传片
**时长：** X–Y 秒 / X–Y 分钟
**受众：** {目标受众}
**风格：** {风格基调}
**场景数：** N
**生成日期：** YYYY-MM-DD

---

## Scene 1 — {场景标题}

| 字段 | 内容 |
|------|------|
| 时长 | X–Y 秒 |
| 画面描述 | （中文，描述画面内容、构图、氛围） |
| Prompt (EN) | （英文即梦 prompt） |
| Prompt (CN) | （中文即梦 prompt 对照） |
| 旁白 / 配音 | （口播文字） |
| 字幕 | （画面显示的文字） |

---

## Scene 2 — {场景标题}
...（以此类推）
```

---

## 场景数量参考

| 类型 | 总时长 | 场景数 |
|------|--------|--------|
| 短视频 | 15–60 秒 | 3–8 个场景 |
| 品牌宣传片 | 1–3 分钟 | 8–20 个场景 |

---

## 即梦 Prompt 规则

**英文 prompt 结构：**
```
{subject}, {environment}, {lighting}, {camera angle}, {visual style}, {mood}, {aspect ratio}
```

**示例（短视频，9:16）：**
```
young woman applying sunscreen on beach, golden hour sunlight, warm backlight, close-up shot, clean aesthetic lifestyle photography, fresh and carefree mood, 9:16 vertical
```

**示例（宣传片，16:9）：**
```
minimalist skincare product on white marble surface, soft diffused studio light, overhead flat lay, high-end commercial photography style, clean and premium feel, 16:9 landscape
```

**规则：**
- 短视频用 `9:16 vertical`，宣传片用 `16:9 landscape`
- 避免：模糊形容词（beautiful、nice、amazing）、要求画面包含文字、使用真实人名
- CN prompt 是英文 prompt 的简洁中文重述，不是逐字翻译
- 每个场景的 prompt 要具体，不能和其他场景雷同

---

## HTML 报告生成

生成 `report.html` 时，使用以下 HTML 结构和 CSS（将 {占位符} 替换为实际数据）：

```html
<!DOCTYPE html>
<html lang="zh-Hans">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{主题} 视频脚本</title>
<style>
:root {
  --dark: #0D1B2A;
  --purple: #7C3AED;
  --purple-light: #A78BFA;
  --bg: #F0F4F8;
  --card: #FFFFFF;
  --text: #1E293B;
  --muted: #64748B;
  --border: #E2E8F0;
  --en-bg: #F0FDF4;
  --en-border: #16A34A;
  --cn-bg: #FFF7ED;
  --cn-border: #EA580C;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif; background: var(--bg); color: var(--text); font-size: 14px; }

.header {
  background: linear-gradient(135deg, #0D1B2A 0%, #7C3AED 100%);
  color: white;
  padding: 32px 24px 28px;
}
.header-inner { max-width: 900px; margin: 0 auto; }
.header h1 { font-size: 24px; font-weight: 800; margin-bottom: 6px; }
.header .sub { font-size: 14px; color: rgba(255,255,255,0.65); margin-bottom: 16px; }
.chips { display: flex; gap: 10px; flex-wrap: wrap; }
.chip {
  background: rgba(255,255,255,0.12);
  border: 1px solid rgba(255,255,255,0.25);
  border-radius: 20px;
  padding: 4px 14px;
  font-size: 12px;
  color: rgba(255,255,255,0.9);
}
.chip strong { color: #A78BFA; }

.scenes { max-width: 900px; margin: 0 auto; padding: 24px 16px; display: flex; flex-direction: column; gap: 16px; }

.scene-card {
  background: var(--card);
  border-radius: 14px;
  border: 1.5px solid var(--border);
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}
.scene-card:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.10); }

.scene-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
  border-bottom: 1px solid var(--border);
  background: #FAFAFA;
}
.scene-num {
  width: 36px; height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, #7C3AED, #A78BFA);
  color: white;
  font-size: 14px; font-weight: 800;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.scene-title { font-size: 15px; font-weight: 700; flex: 1; }
.duration-badge {
  background: #EDE9FE;
  color: #7C3AED;
  border-radius: 12px;
  padding: 3px 10px;
  font-size: 12px;
  font-weight: 600;
}

.scene-body { padding: 16px 18px; display: flex; flex-direction: column; gap: 12px; }

.visual-block {
  background: #F8FAFC;
  border-left: 3px solid #94A3B8;
  border-radius: 0 8px 8px 0;
  padding: 10px 14px;
  font-size: 13px;
  color: var(--text);
  line-height: 1.6;
}
.visual-label { font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px; }

.prompt-pair { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
@media (max-width: 600px) { .prompt-pair { grid-template-columns: 1fr; } }

.prompt-box {
  border-radius: 10px;
  padding: 12px 14px;
  position: relative;
}
.prompt-box.en { background: var(--en-bg); border: 1.5px solid var(--en-border); }
.prompt-box.cn { background: var(--cn-bg); border: 1.5px solid var(--cn-border); }

.prompt-lang {
  font-size: 10px; font-weight: 800; letter-spacing: 1px;
  text-transform: uppercase; margin-bottom: 6px;
}
.prompt-box.en .prompt-lang { color: #16A34A; }
.prompt-box.cn .prompt-lang { color: #EA580C; }

.prompt-text {
  font-size: 12px;
  line-height: 1.6;
  padding-right: 36px;
  word-break: break-word;
}

.copy-btn {
  position: absolute;
  top: 10px; right: 10px;
  background: rgba(0,0,0,0.08);
  border: none;
  border-radius: 6px;
  padding: 4px 8px;
  font-size: 11px;
  cursor: pointer;
  color: var(--muted);
  transition: background 0.15s;
}
.copy-btn:hover { background: rgba(0,0,0,0.16); color: var(--text); }
.copy-btn.copied { background: #DCF5E7; color: #16A34A; }

.copy-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
@media (max-width: 600px) { .copy-row { grid-template-columns: 1fr; } }

.info-box {
  border-radius: 10px;
  padding: 12px 14px;
  background: #F8FAFC;
  border: 1.5px solid var(--border);
}
.info-label { font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 5px; }
.info-text { font-size: 13px; line-height: 1.6; color: var(--text); }

.footer { text-align: center; padding: 24px; font-size: 12px; color: var(--muted); }
</style>
</head>
<body>

<div class="header">
  <div class="header-inner">
    <h1>{主题}</h1>
    <div class="sub">视频脚本 · {生成日期}</div>
    <div class="chips">
      <div class="chip">类型：<strong>{视频类型}</strong></div>
      <div class="chip">时长：<strong>{总时长}</strong></div>
      <div class="chip">场景数：<strong>{N} 个</strong></div>
      <div class="chip">受众：<strong>{目标受众}</strong></div>
      <div class="chip">风格：<strong>{风格基调}</strong></div>
    </div>
  </div>
</div>

<div class="scenes">

  <!-- 每个场景重复以下 scene-card 结构 -->
  <div class="scene-card">
    <div class="scene-header">
      <div class="scene-num">1</div>
      <div class="scene-title">{场景标题}</div>
      <div class="duration-badge">{X–Y 秒}</div>
    </div>
    <div class="scene-body">

      <div class="visual-block">
        <div class="visual-label">画面描述</div>
        {画面描述中文}
      </div>

      <div class="prompt-pair">
        <div class="prompt-box en">
          <div class="prompt-lang">EN Prompt</div>
          <div class="prompt-text" id="en-1">{English prompt text}</div>
          <button class="copy-btn" onclick="copyPrompt('en-1', this)">复制</button>
        </div>
        <div class="prompt-box cn">
          <div class="prompt-lang">中文 Prompt</div>
          <div class="prompt-text" id="cn-1">{中文 prompt 文字}</div>
          <button class="copy-btn" onclick="copyPrompt('cn-1', this)">复制</button>
        </div>
      </div>

      <div class="copy-row">
        <div class="info-box">
          <div class="info-label">旁白 / 配音</div>
          <div class="info-text">{旁白文案}</div>
        </div>
        <div class="info-box">
          <div class="info-label">字幕</div>
          <div class="info-text">{字幕文案}</div>
        </div>
      </div>

    </div>
  </div>
  <!-- /scene-card -->

</div>

<div class="footer">由 Claude Code · video-script-workflow 生成 · {生成日期}</div>

<script>
function copyPrompt(id, btn) {
  const text = document.getElementById(id).innerText;
  navigator.clipboard.writeText(text).then(() => {
    btn.textContent = '已复制';
    btn.classList.add('copied');
    setTimeout(() => { btn.textContent = '复制'; btn.classList.remove('copied'); }, 1800);
  });
}
</script>
</body>
</html>
```

---

## 生成步骤（每次运行时遵循）

1. 询问视频类型（问题 1）
2. 询问受众与风格（问题 2）
3. 确定场景数量（参考场景数量表）
4. 逐场景生成内容（所有字段都必须填写，不留空）
5. 用 Write 工具写出 `script.md`
6. 用 Write 工具写出 `report.html`（将 HTML 模板中的占位符替换为真实数据，每个 scene-card 重复 N 次）
7. 用 PowerShell 打开报告：`Start-Process "tools/video/{dir}/report.html"`

---

## 检查清单（生成后自检）

- [ ] 所有场景的 Prompt (EN) 都包含 aspect ratio（`9:16 vertical` 或 `16:9 landscape`）
- [ ] 所有场景的 Prompt (CN) 是重述，不是逐字翻译
- [ ] 旁白文案和字幕文案不重复（旁白是口播，字幕是精简版）
- [ ] HTML 中每个 `id="en-N"` 和 `id="cn-N"` 的 N 与场景编号一致
- [ ] HTML 报告在浏览器中打开后「复制」按钮可正常使用
````

- [ ] **Step 2: Commit**

```bash
git add .claude/skills/video-script-workflow.md
git commit -m "feat: add video-script-workflow skill"
```

---

### Task 3: Smoke test

**Files:** No new files — verify output under `tools/video/`

- [ ] **Step 1: Trigger the skill**

In Claude Code, say:
> "做一支关于夏日防晒产品的小红书短视频"

- [ ] **Step 2: Answer the two questions**

Expected questions from Claude:
1. "短视频还是品牌宣传片？" → 回答：短视频
2. "目标受众是谁？风格？" → 回答：18-28岁女性，清新活泼

- [ ] **Step 3: Verify output files exist**

```bash
ls tools/video/
# Expected: one directory like 2026-06-05-防晒产品/
ls tools/video/2026-06-05-防晒产品/
# Expected: script.md  report.html
```

- [ ] **Step 4: Verify script.md structure**

```bash
head -30 tools/video/2026-06-05-防晒产品/script.md
```

Expected: metadata block + at least Scene 1 with all 6 fields filled.

- [ ] **Step 5: Open HTML report**

```powershell
Start-Process "tools/video/2026-06-05-防晒产品/report.html"
```

Expected: dark purple gradient header, scene cards with copy buttons that work.

- [ ] **Step 6: Commit generated output (optional)**

```bash
git add tools/video/
git commit -m "test: add smoke test output for video-script-workflow"
```
