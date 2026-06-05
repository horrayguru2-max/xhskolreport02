# Folder Structure Design
Date: 2026-06-05

## Context

Ginn is a Marketing Specialist managing three retained clients (Ban Leng, Kalt, Chillhub) and freelance work (SEO, SEM, Website Design). Work output lives in `OneDrive\Ginn\`. AI tools and configs live in `GinnAIAgent\`. The goal is to reduce confusion between scattered folders and clarify what goes where.

## Approach: Minimum-disruption client-first structure

Keep existing top-level client folders. Add consistent internal structure. Consolidate scattered video/content folders. Add Freelance. Leave GinnAIAgent internals mostly intact with minor renames.

---

## Part 1: `OneDrive\Ginn\` Top Level

### Final structure
```
OneDrive\Ginn\
├── Ban Leng\
├── Chillhub\
├── Kalt\
├── Freelance\        ← new
├── Personal\         ← consolidate Receipt, Son, Son Worksheet, Personal
└── GinnAIAgent\      ← unchanged (AI tools repo)
```

### Moves required

| From | To |
|------|----|
| `BanLengVideo\` | `Ban Leng\Video\` |
| `KaltVideo\` | `Kalt\Video\` |
| `kalt website\` | `Kalt\Website\` |
| `Chillhub Video\` | `Chillhub\Video\` |
| `Chillhub-mockup\` | `Chillhub\Mockup\` |
| `Video\` | Sort contents into relevant client or `Personal\` |
| `Receipt\`, `Son\`, `Son Worksheet\` | `Personal\` |

### Per-client internal standard
Each client folder uses the same subfolders:
```
[Client]\
├── Content\     ← FB, IG, TikTok, XHS posts, blog drafts
├── Video\       ← video files and footage
├── Reports\     ← analytics reports, ad performance
└── [extras]\    ← client-specific (e.g. Kalt\Website\, Chillhub\Mockup\)
```

### Freelance structure
```
Freelance\
└── [ClientName]\
    ├── SEO\
    ├── SEM\
    └── Website\
```

---

## Part 2: `GinnAIAgent\` Internal Structure

### Naming principles
- `tools/` → by tool function (what the script does)
- `.claude/agents/` → by role (what AI persona it is)
- `.claude/skills/` → by workflow (what task it executes)
- `.claude/memory/` → by client (whose info it holds)

### Final structure
```
GinnAIAgent\
├── .claude\
│   ├── agents\
│   │   ├── marketing-specialist.md      ← content creation, copywriting, scheduling
│   │   ├── digital-marketing-analyst.md ← data analysis, ad reports
│   │   └── web-design.md                ← website design (Kalt + Freelance)
│   ├── skills\
│   │   ├── xhs-kol-workflow.md
│   │   ├── xhs-influencer.md
│   │   └── video-script.md              ← future
│   ├── memory\                          ← renamed from agent-memory
│   │   ├── banleng\
│   │   ├── kalt\
│   │   ├── chillhub\
│   │   └── freelance\                   ← new
│   ├── settings.json
│   └── settings.local.json
├── tools\
│   ├── xhs\
│   ├── xhs-analyzer\                    ← renamed from xhs-analyzer-app
│   └── video\
└── docs\
    └── superpowers\
        ├── plans\
        └── specs\
```

---

## Global vs Project `.claude` — Rule

| Location | Purpose |
|----------|---------|
| `C:\Users\ginng\.claude\skills\` | Skills used across ALL projects |
| `GinnAIAgent\.claude\skills\` | Skills only for this marketing workspace |
| `C:\Users\ginng\.claude\settings.json` | Global permissions, global MCP servers |
| `GinnAIAgent\.claude\settings.json` | Settings that only apply in GinnAIAgent |

**Simple rule: cross-project → global `.claude`. Marketing-work-only → GinnAIAgent.**
