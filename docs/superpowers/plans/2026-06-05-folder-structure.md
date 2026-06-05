# Folder Structure Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reorganize `OneDrive\Ginn\` and `GinnAIAgent\` into a clean, client-first structure with no scattered folders.

**Architecture:** Minimum-disruption approach — keep existing top-level client folders, add consistent internal subfolders, consolidate scattered video/content folders, add Freelance and Personal, rename two GinnAIAgent internals.

**Tech Stack:** PowerShell (Windows), file system operations only.

---

## Task 1: Create internal subfolders inside client folders

**Files:**
- Create: `OneDrive\Ginn\Ban Leng\Content\`
- Create: `OneDrive\Ginn\Ban Leng\Video\`
- Create: `OneDrive\Ginn\Ban Leng\Reports\`
- Create: `OneDrive\Ginn\Kalt\Content\`
- Create: `OneDrive\Ginn\Kalt\Video\`
- Create: `OneDrive\Ginn\Kalt\Reports\`
- Create: `OneDrive\Ginn\Kalt\Website\`
- Create: `OneDrive\Ginn\Chillhub\Content\`
- Create: `OneDrive\Ginn\Chillhub\Video\`
- Create: `OneDrive\Ginn\Chillhub\Reports\`
- Create: `OneDrive\Ginn\Chillhub\Mockup\`

- [ ] **Step 1: Create Ban Leng subfolders**

```powershell
New-Item -ItemType Directory -Path "C:\Users\ginng\OneDrive\Ginn\Ban Leng\Content"
New-Item -ItemType Directory -Path "C:\Users\ginng\OneDrive\Ginn\Ban Leng\Video"
New-Item -ItemType Directory -Path "C:\Users\ginng\OneDrive\Ginn\Ban Leng\Reports"
```

Expected: Three new folders created with no error.

- [ ] **Step 2: Create Kalt subfolders**

Note: Do NOT create `Website\` here — Task 3 will move the existing `kalt website` folder directly as `Website`.

```powershell
New-Item -ItemType Directory -Path "C:\Users\ginng\OneDrive\Ginn\Kalt\Content"
New-Item -ItemType Directory -Path "C:\Users\ginng\OneDrive\Ginn\Kalt\Video"
New-Item -ItemType Directory -Path "C:\Users\ginng\OneDrive\Ginn\Kalt\Reports"
```

Expected: Three new folders created.

- [ ] **Step 3: Create Chillhub subfolders**

Note: Do NOT create `Mockup\` here — Task 3 will move the existing `Chillhub-mockup` folder directly as `Mockup`.

```powershell
New-Item -ItemType Directory -Path "C:\Users\ginng\OneDrive\Ginn\Chillhub\Content"
New-Item -ItemType Directory -Path "C:\Users\ginng\OneDrive\Ginn\Chillhub\Video"
New-Item -ItemType Directory -Path "C:\Users\ginng\OneDrive\Ginn\Chillhub\Reports"
```

Expected: Three new folders created.

---

## Task 2: Create Freelance and Personal folders

**Files:**
- Create: `OneDrive\Ginn\Freelance\`
- Create: `OneDrive\Ginn\Personal\`

- [ ] **Step 1: Create top-level Freelance and Personal folders**

```powershell
New-Item -ItemType Directory -Path "C:\Users\ginng\OneDrive\Ginn\Freelance"
New-Item -ItemType Directory -Path "C:\Users\ginng\OneDrive\Ginn\Personal"
```

Expected: Two new folders at `OneDrive\Ginn\` root.

---

## Task 3: Move scattered video and project folders into client subfolders

- [ ] **Step 1: Check what is inside each folder before moving**

```powershell
Get-ChildItem "C:\Users\ginng\OneDrive\Ginn\BanLengVideo" | Select-Object Name | Select-Object -First 10
Get-ChildItem "C:\Users\ginng\OneDrive\Ginn\KaltVideo" | Select-Object Name | Select-Object -First 10
Get-ChildItem "C:\Users\ginng\OneDrive\Ginn\Chillhub Video" | Select-Object Name | Select-Object -First 10
```

Expected: Lists of files in each folder. Confirm they are video files for the right client before proceeding.

- [ ] **Step 2: Move BanLengVideo contents into Ban Leng\Video\**

```powershell
Get-ChildItem "C:\Users\ginng\OneDrive\Ginn\BanLengVideo" | Move-Item -Destination "C:\Users\ginng\OneDrive\Ginn\Ban Leng\Video\"
```

Expected: All files moved. Verify with:
```powershell
Get-ChildItem "C:\Users\ginng\OneDrive\Ginn\Ban Leng\Video" | Select-Object Name
```

- [ ] **Step 3: Remove empty BanLengVideo folder**

```powershell
Remove-Item "C:\Users\ginng\OneDrive\Ginn\BanLengVideo" -Confirm:$false
```

Expected: Folder gone. Verify: `Test-Path "C:\Users\ginng\OneDrive\Ginn\BanLengVideo"` returns False.

- [ ] **Step 4: Move KaltVideo contents into Kalt\Video\**

```powershell
Get-ChildItem "C:\Users\ginng\OneDrive\Ginn\KaltVideo" | Move-Item -Destination "C:\Users\ginng\OneDrive\Ginn\Kalt\Video\"
Remove-Item "C:\Users\ginng\OneDrive\Ginn\KaltVideo" -Confirm:$false
```

Expected: Files in `Kalt\Video\`, `KaltVideo` folder gone.

- [ ] **Step 5: Move Chillhub Video contents into Chillhub\Video\**

```powershell
Get-ChildItem "C:\Users\ginng\OneDrive\Ginn\Chillhub Video" | Move-Item -Destination "C:\Users\ginng\OneDrive\Ginn\Chillhub\Video\"
Remove-Item "C:\Users\ginng\OneDrive\Ginn\Chillhub Video" -Confirm:$false
```

Expected: Files in `Chillhub\Video\`, `Chillhub Video` folder gone.

- [ ] **Step 6: Move kalt website folder into Kalt\ as Website**

This renames the folder during the move. `Kalt\Website` must NOT already exist.

```powershell
Move-Item -Path "C:\Users\ginng\OneDrive\Ginn\kalt website" -Destination "C:\Users\ginng\OneDrive\Ginn\Kalt\Website"
```

Expected: `kalt website` folder is now `Kalt\Website\` with all its original contents intact.
Verify: `Get-ChildItem "C:\Users\ginng\OneDrive\Ginn\Kalt\Website" | Select-Object Name`

- [ ] **Step 7: Move Chillhub-mockup folder into Chillhub\ as Mockup**

```powershell
Move-Item -Path "C:\Users\ginng\OneDrive\Ginn\Chillhub-mockup" -Destination "C:\Users\ginng\OneDrive\Ginn\Chillhub\Mockup"
```

Expected: `Chillhub-mockup` folder is now `Chillhub\Mockup\` with all its original contents intact.
Verify: `Get-ChildItem "C:\Users\ginng\OneDrive\Ginn\Chillhub\Mockup" | Select-Object Name`

---

## Task 4: Consolidate Personal folder

- [ ] **Step 1: Check what is inside Receipt, Son, Son Worksheet**

```powershell
Get-ChildItem "C:\Users\ginng\OneDrive\Ginn\Receipt" | Select-Object Name | Select-Object -First 5
Get-ChildItem "C:\Users\ginng\OneDrive\Ginn\Son" | Select-Object Name | Select-Object -First 5
Get-ChildItem "C:\Users\ginng\OneDrive\Ginn\Son Worksheet" | Select-Object Name | Select-Object -First 5
```

Expected: Confirms these are personal files.

- [ ] **Step 2: Move Receipt into Personal\**

```powershell
Move-Item -Path "C:\Users\ginng\OneDrive\Ginn\Receipt" -Destination "C:\Users\ginng\OneDrive\Ginn\Personal\Receipt"
```

- [ ] **Step 3: Move Son and Son Worksheet into Personal\**

```powershell
Move-Item -Path "C:\Users\ginng\OneDrive\Ginn\Son" -Destination "C:\Users\ginng\OneDrive\Ginn\Personal\Son"
Move-Item -Path "C:\Users\ginng\OneDrive\Ginn\Son Worksheet" -Destination "C:\Users\ginng\OneDrive\Ginn\Personal\Son Worksheet"
```

- [ ] **Step 4: Check if Personal folder already existed with content, move that too**

```powershell
# If there was already a Personal folder with items before we created the new one, it would have been merged.
# Verify the final state:
Get-ChildItem "C:\Users\ginng\OneDrive\Ginn\Personal" | Select-Object Name
```

Expected: Receipt, Son, Son Worksheet visible inside Personal\.

---

## Task 5: Rename GinnAIAgent internals

**Files:**
- Rename: `GinnAIAgent\.claude\agent-memory\` → `memory\`
- Rename: `GinnAIAgent\tools\xhs-analyzer-app\` → `xhs-analyzer\`
- Modify: `GinnAIAgent.code-workspace` (if it references old paths)

- [ ] **Step 1: Rename agent-memory to memory**

```powershell
Rename-Item -Path "C:\Users\ginng\OneDrive\Ginn\GinnAIAgent\.claude\agent-memory" -NewName "memory"
```

Expected: Folder now at `.claude\memory\`.
Verify: `Test-Path "C:\Users\ginng\OneDrive\Ginn\GinnAIAgent\.claude\memory"` returns True.

- [ ] **Step 2: Rename xhs-analyzer-app to xhs-analyzer**

```powershell
Rename-Item -Path "C:\Users\ginng\OneDrive\Ginn\GinnAIAgent\tools\xhs-analyzer-app" -NewName "xhs-analyzer"
```

Expected: Folder now at `tools\xhs-analyzer\`.
Verify: `Test-Path "C:\Users\ginng\OneDrive\Ginn\GinnAIAgent\tools\xhs-analyzer"` returns True.

- [ ] **Step 3: Check GinnAIAgent.code-workspace for stale paths**

Open `C:\Users\ginng\OneDrive\Ginn\GinnAIAgent.code-workspace` and check if it references `Chillhub/Chillhub-mockup`. Since that folder moved to `Chillhub/Mockup`, update the path:

Old line:
```json
{ "path": "Chillhub/Chillhub-mockup" }
```

New line:
```json
{ "path": "Chillhub/Mockup" }
```

Note: The workspace file uses relative paths from `OneDrive\Ginn\`, so `Chillhub/Mockup` is correct.

- [ ] **Step 4: Create memory\freelance\ subfolder**

```powershell
New-Item -ItemType Directory -Path "C:\Users\ginng\OneDrive\Ginn\GinnAIAgent\.claude\memory\freelance"
```

Expected: New folder for future freelance client context.

---

## Task 6: Verify final structure

- [ ] **Step 1: Verify OneDrive\Ginn\ root is clean**

```powershell
Get-ChildItem "C:\Users\ginng\OneDrive\Ginn" -Depth 0 | Where-Object { $_.PSIsContainer } | Select-Object Name | Sort-Object Name
```

Expected output should only contain:
- Ban Leng
- Chillhub
- Distributor *(leave as-is, not in scope)*
- Freelance
- GinnAIAgent
- Kalt
- Personal
- Project Testimonial *(leave as-is, not in scope)*

Scattered folders (BanLengVideo, KaltVideo, kalt website, Chillhub Video, Chillhub-mockup, Receipt, Son, Son Worksheet) should be gone.

- [ ] **Step 2: Verify each client has standard subfolders**

```powershell
Get-ChildItem "C:\Users\ginng\OneDrive\Ginn\Ban Leng" | Select-Object Name
Get-ChildItem "C:\Users\ginng\OneDrive\Ginn\Kalt" | Select-Object Name
Get-ChildItem "C:\Users\ginng\OneDrive\Ginn\Chillhub" | Select-Object Name
```

Expected: Each shows Content, Video, Reports (plus client-specific extras).

- [ ] **Step 3: Commit GinnAIAgent changes**

```powershell
cd "C:\Users\ginng\OneDrive\Ginn\GinnAIAgent"
git add -A
git commit -m "chore: rename agent-memory to memory, xhs-analyzer-app to xhs-analyzer"
```
