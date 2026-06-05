# Video Script Workflow — Design Spec

**Date:** 2026-06-05  
**Status:** Approved

---

## Overview

A Claude Code skill that takes a user's video idea and generates a complete production package: scene-by-scene script, bilingual 即梦 (Dreamina) prompts, voiceover copy, subtitle copy, and scene duration guidance. Output is both a Markdown file (archive) and an HTML report (browser-friendly, easy copy-paste).

---

## Scope

- Content types: short social videos (15–60s, 小红书 / TikTok / Reels) and brand/product promos (1–3 min)
- Language: Chinese interface, bilingual prompts (EN + CN)
- 即梦 integration: prompt generation only (manual paste into 即梦 web); CLI auto-call reserved for future when Maestro VIP is available
- CapCut integration: structured output that maps directly to CapCut timeline (scene order, durations, subtitles)

---

## Skill

**File:** `.claude/skills/video-script-workflow.md`  
**Trigger:** when user mentions 做视频、视频脚本、短视频、拍片、CapCut、即梦生图、分镜

### Interaction Flow

```
1. User gives topic/idea
2. Skill asks: short video (15-60s) or promo (1-3min)?
3. Skill asks: target audience + tone/style (one question)
4. Claude generates full script package
5. Files written to tools/video/{YYYY-MM-DD-topic}/
```

---

## Output Files

```
tools/video/
  {YYYY-MM-DD-{topic-slug}}/
    script.md       ← master script, archive
    report.html     ← visual card layout, copy-paste friendly
```

---

## Script Structure (per scene)

Each scene in `script.md` follows this template:

```markdown
## Scene {N} — {Title}

| Field        | Content |
|--------------|---------|
| Duration     | X–Y seconds |
| Visual (CN)  | 画面描述（中文） |
| Prompt (EN)  | Dreamina English prompt |
| Prompt (CN)  | 即梦中文 prompt 对照 |
| Voiceover    | 旁白 / 配音文案 |
| Subtitle     | 字幕文案 |
```

### Scene Count Guidelines

| Type | Total Duration | Scene Count |
|------|---------------|-------------|
| Short video | 15–60s | 3–8 scenes |
| Promo | 1–3 min | 8–20 scenes |

---

## HTML Report

Card-based layout (one card per scene), styled consistently with existing `kol-report.html`. Each card includes:
- Scene number + title chip
- Duration badge
- Visual description block
- Prompt pair (EN + CN) with copy button per prompt
- Voiceover + subtitle in collapsible section

Header section shows: video type, topic, total duration estimate, scene count.

---

## 即梦 Prompt Quality Rules

Prompts must follow these rules to produce consistent, high-quality outputs:

- **EN prompt format:** `[subject], [environment], [lighting], [camera angle], [style], [mood]`
- **Avoid:** vague adjectives ("beautiful", "nice"), text-in-image requests, real people's names
- **Include:** aspect ratio hint (`16:9 landscape` for promo, `9:16 vertical` for short video)
- **CN prompt:** concise Chinese restatement of the EN prompt, not a direct translation

---

## File Naming

- Directory slug: lowercase, hyphens, no spaces — e.g. `2026-06-05-防晒产品` (Chinese OK in dirname)
- If topic is all Chinese: keep Chinese in dirname for readability

---

## Future Extension Points

- When 即梦 Maestro VIP is available: add a step after script generation to auto-submit prompts via `dreamina text2image` CLI
- CapCut API/MCP: if CapCut releases an official MCP, map scene data to timeline import format

---

## Non-Goals

- No video editing automation (CapCut is manual for now)
- No 即梦 CLI calls (requires Maestro VIP upgrade)
- No BGM suggestions (not in scope)
