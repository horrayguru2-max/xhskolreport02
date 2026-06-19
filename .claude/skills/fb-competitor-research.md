---
name: fb-competitor-research
description: Run bi-weekly Facebook Ad Library competitor research for Ban Leng, Kalt, and Chillhub. Generates HTML reports in each client's Reports/competitor/ folder.
---

# FB Competitor Research

Run this every two weeks to refresh competitor intelligence.

## Steps

1. Run the scraper:
   ```powershell
   cd C:\Users\ginng\OneDrive\Ginn\GinnAIAgent\tools\fb-competitor
   node run.js all
   ```

2. Open and review the three reports:
   - `C:\Users\ginng\OneDrive\Ginn\Ban Leng\Reports\competitor\competitor-report-[DATE].html`
   - `C:\Users\ginng\OneDrive\Ginn\Kalt\Reports\competitor\competitor-report-[DATE].html`
   - `C:\Users\ginng\OneDrive\Ginn\Chillhub\Reports\competitor\competitor-report-[DATE].html`

3. Note any new competitors or top-performing ad copy for content strategy.
