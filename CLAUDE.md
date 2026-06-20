# GinnAIAgent Workspace

## About
Ginn is a Marketing Specialist managing three retained clients and running freelance digital marketing services. This repo is the AI operations hub — tools, scripts, and agent configs. Client content files live in `C:\Users\ginng\OneDrive\Ginn\`.

Communicate with Ginn in **Chinese (Mandarin)** by default.

---

## Retained Clients

### Ban Leng Air Conditioning
Penang-based company that sells air conditioners.
- **Marketing:** FB, IG, TikTok, XHS content; video; ad campaigns (Meta + Google)
- **Tone:** Friendly, local, approachable
- **Files:** `C:\Users\ginng\OneDrive\Ginn\Ban Leng\`

### Kalt
Creates and sells next-generation AC maintenance products sold to technicians and end users.
- **Products:**
  - **KDry** — filter pad placed on AC unit to stop water leakage
  - **Air+** — spray applied to AC that kills bacteria and acts as an air purifier
  - **NoStink** — eliminates AC mold smell and bacteria
- **Marketing:** Product education, FB/IG/TikTok/XHS content, video, ad campaigns, website
- **Tone:** Educational, product-focused, trust-building
- **Files:** `C:\Users\ginng\OneDrive\Ginn\Kalt\`

### Chillhub
All-in-one field service management SaaS for service companies and trading businesses in Southeast Asia. Covers scheduling, invoicing, sales documents, expenses, inventory, accounting, and financial reporting.
- **Marketing:** B2B content, product demos, XHS, social media, case studies
- **Tone:** Professional, solution-focused, B2B
- **Files:** `C:\Users\ginng\OneDrive\Ginn\Chillhub\`

---

## Freelance Work
Website content, SEO, SEM, and digital marketing for external clients.
- **Files:** `C:\Users\ginng\OneDrive\Ginn\Freelance\[ClientName]\`

### TheGuruboss
Ginn's personal brand company offering website design and Google SEM marketing services in Malaysia.
- **Services:** Web design, Google Ads (SEM), digital marketing consulting
- **Website:** https://theguruboss.com/
- **Files:** `C:\Users\ginng\OneDrive\Ginn\Freelance\TheGuruboss\`

---

## Tools in This Repo
- `tools/xhs/` — XiaoHongShu scraper and KOL analysis scripts
  - `xhs-keyword-search.js` — Playwright keyword search; `node xhs-keyword-search.js --keywords "kw1,kw2" --output out.json`
  - `xhs-scrape.js` / `xhs-pw-scrape.js` — KOL profile scrapers
  - `generate-xhs-report.js` — Generate HTML report from search JSON
- `tools/xhs-analyzer/` — XHS analytics web app
- `tools/video/` — Video script outputs
- `tools/tiktok/` — TikTok insights scraper (Creative Center + Creator Center); MCP server at `tiktok-mcp-server.js`
- `tools/fb-competitor/` — Facebook Ad Library competitor scraper; run with `node run.js [ban-leng|kalt|chillhub|all]`; reports saved to each client's `Reports\competitor\`
- `claude-seo` plugin — Google SEO audit suite (25 sub-skills); invoke via `claude-seo:seo-audit`, `claude-seo:seo-geo`, `claude-seo:seo-local`, etc.; installed via `/plugin install claude-seo@agricidaniel-claude-seo`

## Agents

### Social Media Content (by platform)
- `fb-content-writer` — Facebook posts for Ban Leng, Kalt, and Chillhub (saves to [Client]\Copy\ on approve)
- `tiktok-content-writer` — TikTok captions for Ban Leng (BM), Kalt (BM), and Chillhub (English) (saves to [Client]\Copy\ on approve)
- `xhs-content-writer` — 小红书文案 for Ban Leng, Kalt, and Chillhub (saves to [Client]\Copy\ on approve)
- `iamaircondgirl-agent` — Personal brand content for @iamaircondgirl on IG (English) and XHS (Chinese); story-driven, not hard sell (saves to iamaircondgirl\Copy\ on approve)

### Analytics & Strategy
- `digital-marketing-analyst` — Ad performance analysis, Meta/Google reporting, weekly/monthly HTML reports
- `tiktok-insights-analyst` — TikTok trend research (Creative Center + Creator Center); hashtag/keyword data for Ban Leng, Kalt, Chillhub; saves briefs to [Client]\Reports\
- `fb-competitor-research` — Bi-weekly FB Ad Library competitor scraping for Ban Leng, Kalt, Chillhub; generates HTML reports with ad images/copy/links + content strategy recommendations
- `xhs-research-agent` — XHS viral post research by keyword for Ban Leng, Kalt, Chillhub, Freelance Web; generates **separate** HTML reports per client saved to [Client]\Reports\xhs-research\
- `seo-analyst-agent` — Quarterly Google SEO & SEM competitor analysis for Ban Leng, Kalt, Chillhub, TheGuruboss; uses claude-seo plugin for technical/GEO audits + WebSearch for competitor intelligence; generates standalone HTML reports per client saved to [Client]\Reports\
- `social-media-hub-agent` — Integrated tabbed HTML dashboard per company combining FB competitor research + TikTok insights + XHS research + SEO analysis; Overview tab has 10 cross-platform ideas; FB/IG/TikTok/XHS/SEO Blog tabs each have analysis + 5 platform-specific recommendations; saved to [Client]\Reports\social-media-hub-YYYY-MM.html
- `marketing-specialist` — Content strategy, campaign planning, content calendar

### Web
- `kalt-web-design-agent` — kalt.com.my frontend, PageSpeed, Core Web Vitals
- `chillhub-web-editor-agent` — Chillhub website content editing

---

## Key Rules
- Always confirm which client and platform before creating content
- Save content drafts to `[Client]\Content\`, reports to `[Client]\Reports\`, videos to `[Client]\Video\`
- Freelance client work goes under `Freelance\[ClientName]\`
