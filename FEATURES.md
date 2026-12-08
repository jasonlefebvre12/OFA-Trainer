# Master Feature Checklist — OFA & Mine Rescue Trainer (v2)

## 1. Main Menu & App Shell (`index.html`, `styles.css`, `manifest.json`)
- [x] 13 WorkSafeBC OFA & Mine Rescue scenarios + Random selector
- [x] Clean Start Position dropdown (`Scenario Default`, `Supine`, `Prone`, `Seated`, `Side-Lying`) + live spoiler-free description
- [x] Difficulty selector (`Easy`, `Medium`, `Hard`) + **Next-Step Hints** toggle (default OFF)
- [x] Defensive `localStorage` Auto-Save & Resume banner
- [x] Full-screen PWA (`manifest.json`, `icon-192.png`, `icon-512.png`) + in-app Full-Screen toggle (`⛶`)

## 2. Deduplicated Actions (`commands.js`) + First Aid Kit Quick Button (`kit.js`)
- [x] Dedicated **Kit** button next to `☰` Actions in the bottom command bar
- [x] Standard WorkSafeBC OFA Level 3 First Aid Kit with live quantity counters on the left and separate action buttons on the right
- [x] Zero duplicates between `commands.js` (Actions) and `kit.js` (Supplies/Equipment)
- [x] Unified multi-word search autocomplete across both Actions and Kit items
- [x] `minLevel` (OFA 1 / 2 / 3) metadata pre-tagged on all commands and kit items for future level filtering
- [x] 5-Gas monitor in PPE, Sternum Rub, Pass off C-Spine, Pass off Direct Pressure, split Check Airway / Breathing, split CPR / AED, OPA Insert / Remove
- [x] **Abdominal Pad + Direct Pressure + Soiled Gloves PPE rule:** Applying direct pressure without an abdominal pad/dressing does little, saturates gloves, marks PPE soiled, and requires re-donning fresh Medical PPE
- [x] **Wool Blanket (`Cover` / `Pillow`):** `Pillow` awards +5 Patient Comfort Bonus on non-spinal calls, or flags a spinal warning on C-spine calls

## 3. Hazards, Gases, SDS & Hard Mode (`scenarios.js`, `engine.js`)
- [x] Known / Suspected Mine Gases reference table + per-scenario gas readings & SDS sheets
- [x] 4-tier LOC pain reactions, position-locked Inspect, claustrophobic NRB-to-NC switching
- [x] Hard Mode Dynamic Vitals (trend arrows) + Random Vomiting Airway Emergency
- [x] Easy / Medium / Hard Debrief grading with MOI C-Spine Determination

- [x] Removed top `Vitals: Due` pill (vitals checked while awaiting ambulance)
- [x] **Post-Move ABC Reassessment:** Tracks `Reassess ABCs (Airway, Breathing, Circulation)` after any big move or packaging, graded in Debrief
