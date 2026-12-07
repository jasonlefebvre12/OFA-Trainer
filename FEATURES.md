# Master Feature Checklist — OFA & Mine Rescue Trainer

Use this checklist whenever updating `scenarios.js`, `commands.js`, or `engine.js` so no feature is accidentally dropped.

## 1. Main Menu & App Shell (`index.html`, `styles.css`, `manifest.json`)
- [x] 13 complete WorkSafeBC OFA & Mine Rescue scenarios + Random selector
- [x] Clean Start Position dropdown (`Scenario Default`, `Supine`, `Prone`, `Seated`, `Side-Lying`) with no extra parentheticals
- [x] Live spoiler-free Position Description box (`#positionDescBox`)
- [x] Spoiler-free Dispatch Preview Card synced with Start Position override
- [x] Difficulty selector (`Easy`, `Medium`, `Hard`)
- [x] **Next-Step Hints** toggle on Main Menu, defaulted to **OFF**
- [x] Defensive `localStorage` Auto-Save & Resume banner
- [x] `manifest.json` + square non-transparent PNG icons (`192x192`, `512x512`) for iOS/Android Add to Home Screen full-screen mode
- [x] In-app Full-Screen toggle button (`⛶`) on Main Menu and Active Screen

## 2. Hazards, Gases & SDS (`scenarios.js`)
- [x] Dedicated **PPE** category (`Medical PPE`, `Personal Gas Monitor`, `SCBA`)
- [x] **Known / Suspected Mine Gases** reference table (O2, CO, H2S, CH4, CO2, NO2, SO2) + per-scenario gas monitor readings
- [x] **SDS Sheets** for all 13 scenarios accessible via `Look up SDS` command and the in-app **Ref** modal

## 3. Clinical Realism & Positioning (`engine.js`)
- [x] Minimal dispatch calls — MOI & scene history revealed via `Ask what happened` and `Assess mechanism of injury (MOI)`
- [x] Zero C-spine spoilers prior to Debrief
- [x] `Check number of patients & bystanders` tracked per scenario
- [x] 4-tier LOC pain reactions (Conscious, Semi-Conscious, Unconscious Pain-Responsive, Deeply Unresponsive/Arrest) on RBS, regional `Inspect`, and Head-to-Toe
- [x] Position-locked `Inspect` & `Cut and expose` with 2-stage C-spine rolls vs. 1-stage non-C-spine rolls
- [x] 2-step bleeding control: `Apply direct pressure` (arterial soak-through escalation) vs. `Apply tourniquet` (severe arterial / crush injury)
- [x] Separated **`Give`** (`Blanket / BOA`, `Oral Glucose`, `Medication`) and **`Administer`** (`Oxygen at 3/6/10/15 LPM`, `Nasal Cannula 6 LPM max`)
- [x] Claustrophobic NRB-to-NC switching logic
- [x] Transport Decisions (`Load and Go`, `Collar, Load and Go`, `Stay and Stabilize`)
- [x] 10-Category Actions Drawer with **Patient Questions** positioned right before **Transport & Packaging**
- [x] Multi-word & individual-word token search with expanded abbreviations (OPA, NRB, RBS, MERP, PPE, BVM, SDS, etc.)

## 4. Hard Mode & Debrief Grading (`engine.js`)
- [x] Hard Mode Dynamic Vitals (live HR/SpO2/RR/BP shifts every 2 turns with trend arrows on Pulse Ox)
- [x] Hard Mode Random Vomiting / Airway Emergency (pulsing `AIRWAY` pill, side-roll + suction/clear airway resolution, `-12 pts` delay/unresolved penalty)
- [x] Easy Mode (0 point deductions + Constructive Criticism & Clinical Notes) vs. Medium/Hard scored Debrief with MOI C-Spine Determination
