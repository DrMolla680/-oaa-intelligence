# Android Deployment & Testing Guide — OAA Stage 3 (Milestones 2 + 3)

## 1. Deploy to Netlify (Takes ~30 Seconds)
1. Extract `oaa-stage3-m2-m3.zip` to a folder named `oaa-stage3-m2-m3`.
   - Confirm `index.html`, `sw.js`, `manifest.webmanifest`, `css/`, `js/`, and `icons/` are directly inside that folder.
2. **Updating an existing Netlify site (recommended to keep existing localStorage data):**
   - Open your existing OAA site in Netlify -> **Deploys** -> drag and drop the extracted `oaa-stage3-m2-m3` folder onto the manual deploy drop zone.
   - Deploying to the **same Netlify URL** lets Chrome keep your existing `localStorage` records automatically so you can test the v3 -> v4 upgrade live!
3. **Or fresh test deploy:** Open `https://app.netlify.com/drop` and drag the `oaa-stage3-m2-m3` folder onto the upload zone.

## 2. Android Chrome Testing Checklist
Perform these checks on your Android phone after opening the `https://` URL:

### A. Upgrade & Data Safety Test (Critical)
1. Before updating, export a JSON backup from Stage 3A (**Settings -> Export data**).
2. Open the newly deployed Stage 3 build on the same domain (or import your Stage 3A JSON backup via **Settings -> Import backup**).
3. Verify:
   - Existing users are **NOT** forced through onboarding again.
   - Historical assessments, daily logs, lab attempts, and goals appear intact in **Command -> Archive** and **Command -> Development**.
   - **Settings -> System Status** shows `App version 3.2.0-m2m3 · schema v4` and `Pre-v4 migration backup: saved safely` (if upgraded in-place).
   - Test **Export JSON backup**, then **Erase all records** (type `ERASE`), then tap **Restore previous data** and confirm every record returns intact.

### B. Theme & Visual Identity Test
1. Tap the top-bar **Obsidian / Clarity** pill button and confirm the theme switches **instantly without page reload**.
2. Refresh Chrome and confirm your selected theme persists with zero flash of the wrong theme.
3. Inspect all 5 tabs (`Command`, `Assess`, `Lab`, `Daily`, `Settings`) in both **OAA Obsidian** and **OAA Clarity**.

### C. Scoring Dashboard & Letter-Grade Test
1. Open **Assess**, answer all 24 questions (test closing & reopening midway to confirm auto-draft restore works), and tap **Calculate OAA Baseline**.
2. On **Command -> Scoring Hub**, verify:
   - Central gauge displays the prominent **Letter Grade** (`O`–`F`), secondary numeric score (`XX / 100`), and colour + text status badge.
   - All **4 Core OAA Pillars** (`Academic Ability`, `Physical Ability`, `Adaptability`, `Social Contribution`) display derived grades, scores, progress bars, and transparent sub-domain chips.
   - **Strongest Domain**, **Weakest Domain**, and **Improvement Priorities** show clear explanations and recommended actions.
   - Tap points and labels on the **8-Subdomain Radar** and confirm the readout updates smoothly.

### D. Android Scroll Performance & Offline PWA Test
1. Scroll rapidly up and down through **Command -> Scoring Hub** and **Assess** (24 questions) in both themes — check for smooth 60fps scrolling with zero frosted-glass stutter.
2. Wait 5 seconds on the page, check **Settings -> System Status** confirms `App files cached for offline use (3.2.0-m2m3)`, turn on **Airplane Mode**, reload Chrome, and verify OAA still opens and works fully offline.
3. Optional: tap Chrome **⋮ -> Install app / Add to Home screen** to launch standalone.
