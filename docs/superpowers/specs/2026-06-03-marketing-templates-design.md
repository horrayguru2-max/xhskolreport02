# Marketing Specialist Templates — Design Spec

**Date:** 2026-06-03
**Status:** Approved

---

## Overview

A set of 19 files (18 templates + 1 index) that the `marketing-specialist` agent reads before producing any deliverable. Templates provide structure, brand voice, and trilingual example content so the agent produces consistent, on-brand output without re-deriving conventions from scratch each time.

---

## Folder Structure

```
.claude/agents/templates/marketing/
├── INDEX.md
├── ban-leng/
│   ├── campaign-brief.md
│   ├── image-creative-brief.md
│   ├── video-script.md
│   ├── blog-post.md
│   ├── xiaohongshu.md
│   └── campaign-report.md
├── kalt/
│   ├── campaign-brief.md
│   ├── image-creative-brief.md
│   ├── video-script.md
│   ├── blog-post.md
│   ├── xiaohongshu.md
│   └── campaign-report.md
└── chillhub/
    ├── campaign-brief.md
    ├── image-creative-brief.md
    ├── video-script.md
    ├── blog-post.md
    ├── xiaohongshu.md
    └── campaign-report.md
```

---

## Brands

| Brand | Tone | Audience | Key Message |
|---|---|---|---|
| Ban Leng Air Conditioning | Trustworthy, established, warm | Homeowners, families | Reliable quality you can count on |
| Kalt Air Cond Maintenance | Professional, technical, dependable | Property managers, offices | Expert care for your cooling system |
| Chillhub System | Modern, energetic, innovative | Young professionals, tech-savvy | Smart cooling for smarter living |

---

## Template File Structure

Every one of the 18 templates follows this layout:

1. **Brand Header** — tone reminder, target audience, key message, and the brand tagline
2. **English Section** — full structural scaffold with section headers and filled example copy
3. **Mandarin (中文) Section** — same structure with example copy in Simplified Chinese
4. **Malay (Bahasa Malaysia) Section** — same structure with example copy in Bahasa Malaysia

---

## Template Types

### 1. Campaign Brief
Sections: Campaign Name, Objective, Target Audience, Key Message, Channel Mix, Timeline, Budget Range, KPIs, Creative Direction Notes.

### 2. Image Creative Brief
Sections: Platform & Dimensions, Visual Style/Mood, Color Palette, Typography, Hero Visual, Copy Overlay (Headline / Subheading / CTA), Brand Elements, Designer Notes.

### 3. Video Script
Two-column format (Visual | Audio/Script). Sections: Duration & Platform, Hook (0–3s), Problem/Pain Point (3–10s), Solution/Brand (10–20s), CTA (last 3–5s), On-Screen Text, Music Suggestion, Pacing Notes.

### 4. Blog Post
Sections: Title, Meta Description, Target Keywords, Introduction, H2 Body Sections (×3), Conclusion, CTA.

### 5. XiaoHongShu Post
Sections: Eye-catching Title, Personal Hook, Main Content (tips/story), Product/Service Mention, Hashtags (10–15 tags).

### 6. Campaign Report
Sections: Executive Summary, Key Metrics Table, Performance Highlights, Areas of Concern, Actionable Recommendations, Next Steps.

---

## INDEX.md

A lookup table listing every template file with brand, type, path, and one-line description. The agent reads this first to locate the correct file before loading the full template.

---

## How the Agent Uses Templates

1. Identify the brand and output type from the user request.
2. Read `INDEX.md` to find the correct file path.
3. Load the brand-specific template file.
4. Select the language section matching the user's language preference (default English; default Mandarin for XiaoHongShu).
5. Populate placeholders and adapt example copy to the specific campaign brief.
