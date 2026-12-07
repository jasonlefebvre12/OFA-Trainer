# WorkSafeBC OFA & Mine Rescue Practical Scenario Trainer

Modular, phone-friendly web trainer built for GitHub Pages.

## File Structure
- `index.html` — Main Menu, Active Scenario UI, Modals, and PWA tags
- `styles.css` — Mobile-first dark theme and full-screen safe-area layout
- `scenarios.js` — All 13 scenarios, SDS sheets, and Mine Gases reference data
- `commands.js` — 10-category command catalog and multi-word search aliases
- `engine.js` — Clinical rules, positioning/C-spine logic, Hard Mode vitals & vomiting, and Debrief grading
- `manifest.json`, `icon-192.png`, `icon-512.png` — Full-screen Add-to-Home-Screen support
- `FEATURES.md` — Master feature checklist to prevent regressions

## Deploy to GitHub Pages (No Software Needed)
1. Sign in at https://github.com and click **+ -> New repository**.
2. Name it (for example, `mine-rescue-trainer`), set visibility to **Public**, and click **Create repository**.
3. Click **Add file -> Upload files**, drag all files from this folder into the upload box (making sure `index.html` is at the top level, not inside a subfolder), and click **Commit changes**.
4. Open **Settings -> Pages**. Under **Source**, choose **Deploy from a branch**, select **main** and **/ (root)**, then click **Save**.
5. Wait 1–2 minutes and open `https://<your-username>.github.io/<repo-name>/`.
6. On a phone, tap **Share -> Add to Home Screen** (iPhone) or **Menu -> Add to Home Screen / Install app** (Android) to run edge-to-edge full screen.
