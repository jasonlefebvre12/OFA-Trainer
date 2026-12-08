// WorkSafeBC OFA & Mine Rescue — 10-Category Deduplicated Actions Catalog
// Supplies & equipment live in kit.js (zero duplicates).

window.COMMAND_CATEGORIES = [
  "PPE",
  "Scene Safety & Survey",
  "Initial Contact & LOC",
  "Positioning, C-Spine & Support",
  "Airway & Breathing",
  "Physical Assessment & Vitals",
  "Oxygen",
  "Bleeding & Trauma",
  "Patient Questions",
  "Transport & Packaging"
];

window.COMMAND_CATALOG = [
  {
    "id": "ppe_medical",
    "cat": "PPE",
    "minLevel": 1,
    "label": "Put on medical PPE (gloves, mask, eye protection)",
    "aliases": [
      "ppe",
      "bsi",
      "gloves",
      "fresh gloves",
      "personal protective equipment",
      "goggles",
      "mask"
    ]
  },
  {
    "id": "ppe_gas_monitor",
    "cat": "PPE",
    "minLevel": 1,
    "label": "Turn on & wear personal gas monitor (5-gas)",
    "aliases": [
      "gas monitor",
      "5 gas",
      "five gas",
      "4 gas",
      "personal gas",
      "clip monitor",
      "detector",
      "ppe"
    ]
  },
  {
    "id": "ppe_scba",
    "cat": "PPE",
    "minLevel": 3,
    "label": "Don SCBA (self-contained breathing apparatus)",
    "aliases": [
      "scba",
      "breathing apparatus",
      "air pack",
      "respirator",
      "ppe",
      "bg4"
    ]
  },
  {
    "id": "scene_safety",
    "cat": "Scene Safety & Survey",
    "minLevel": 1,
    "label": "Assess scene safety & hazards",
    "aliases": [
      "scene safe",
      "hazards",
      "survey",
      "lockout",
      "loto",
      "power",
      "traffic",
      "danger"
    ]
  },
  {
    "id": "assess_moi",
    "cat": "Scene Safety & Survey",
    "minLevel": 1,
    "label": "Assess mechanism of injury (MOI)",
    "aliases": [
      "moi",
      "mechanism",
      "mechanism of injury",
      "how injured",
      "fall",
      "impact"
    ]
  },
  {
    "id": "check_patients",
    "cat": "Scene Safety & Survey",
    "minLevel": 1,
    "label": "Check number of patients & bystanders",
    "aliases": [
      "number of patients",
      "how many patients",
      "bystanders",
      "triage",
      "count",
      "witnesses"
    ]
  },
  {
    "id": "check_gases",
    "cat": "Scene Safety & Survey",
    "minLevel": 1,
    "label": "Check known / suspected mine gases & readings",
    "aliases": [
      "mine gases",
      "gas readings",
      "co",
      "h2s",
      "methane",
      "o2",
      "atmosphere",
      "air quality",
      "suspected gases"
    ]
  },
  {
    "id": "lookup_sds",
    "cat": "Scene Safety & Survey",
    "minLevel": 1,
    "label": "Look up SDS (Safety Data Sheet / chemical info)",
    "aliases": [
      "sds",
      "msds",
      "safety data sheet",
      "chemical",
      "hazmat",
      "acid",
      "hydraulic",
      "diesel"
    ]
  },
  {
    "id": "call_merp",
    "cat": "Scene Safety & Survey",
    "minLevel": 1,
    "label": "Call MERP / request ambulance & mine rescue backup",
    "aliases": [
      "merp",
      "911",
      "ambulance",
      "ems",
      "backup",
      "radio",
      "dispatch",
      "mine emergency response plan"
    ]
  },
  {
    "id": "dont_move_intro",
    "cat": "Initial Contact & LOC",
    "minLevel": 1,
    "label": "Don't move, I'm with mine rescue trained in first aid, may I help you?",
    "aliases": [
      "dont",
      "don't move",
      "stay still",
      "mine rescue",
      "first aid",
      "may i help you",
      "consent",
      "introduce",
      "hello",
      "hi"
    ]
  },
  {
    "id": "check_loc",
    "cat": "Initial Contact & LOC",
    "minLevel": 1,
    "label": "Check Level of Consciousness (LOC / AVPU)",
    "aliases": [
      "loc",
      "avpu",
      "conscious",
      "responsive",
      "wake up",
      "tap and shout"
    ]
  },
  {
    "id": "sternum_rub",
    "cat": "Initial Contact & LOC",
    "minLevel": 2,
    "label": "Perform sternum rub",
    "aliases": [
      "sternum",
      "sternum rub",
      "painful stimulus",
      "pain response",
      "trapezius pinch"
    ]
  },
  {
    "id": "take_cspine",
    "cat": "Positioning, C-Spine & Support",
    "minLevel": 1,
    "label": "Take C-spine (manual head & cervical stabilization)",
    "aliases": [
      "take c-spine",
      "support",
      "c-spine",
      "cspine",
      "cervical spine",
      "hold head",
      "stabilize head",
      "manual inline"
    ]
  },
  {
    "id": "pass_off_cspine",
    "cat": "Positioning, C-Spine & Support",
    "minLevel": 1,
    "label": "Pass off C-spine",
    "aliases": [
      "pass off",
      "pass c-spine",
      "hand off c-spine",
      "teammate hold head",
      "switch c-spine"
    ]
  },
  {
    "id": "move_side",
    "cat": "Positioning, C-Spine & Support",
    "minLevel": 1,
    "label": "Move patient: Side",
    "aliases": [
      "move side",
      "stage 1",
      "roll side",
      "log roll",
      "turn on side"
    ]
  },
  {
    "id": "move_supine",
    "cat": "Positioning, C-Spine & Support",
    "minLevel": 1,
    "label": "Move patient: Supine",
    "aliases": [
      "move supine",
      "stage 2",
      "roll supine",
      "lay flat",
      "put on back",
      "supine"
    ]
  },
  {
    "id": "move_prone",
    "cat": "Positioning, C-Spine & Support",
    "minLevel": 1,
    "label": "Move patient: Prone",
    "aliases": [
      "move prone",
      "face down",
      "prone"
    ]
  },
  {
    "id": "move_recovery",
    "cat": "Positioning, C-Spine & Support",
    "minLevel": 1,
    "label": "Move patient to recovery position",
    "aliases": [
      "recovery",
      "recovery position",
      "turn on side",
      "vomit",
      "drain airway"
    ]
  },
  {
    "id": "open_airway",
    "cat": "Airway & Breathing",
    "minLevel": 3,
    "label": "Open airway (jaw-thrust / head-tilt chin-lift)",
    "aliases": [
      "open airway",
      "jaw thrust",
      "head tilt",
      "chin lift",
      "airway"
    ]
  },
  {
    "id": "check_airway",
    "cat": "Airway & Breathing",
    "minLevel": 1,
    "label": "Check airway",
    "aliases": [
      "check airway",
      "look in mouth",
      "airway patency",
      "obstruction"
    ]
  },
  {
    "id": "check_breathing",
    "cat": "Airway & Breathing",
    "minLevel": 1,
    "label": "Check breathing",
    "aliases": [
      "breathing",
      "look listen feel",
      "respirations",
      "chest rise"
    ]
  },
  {
    "id": "reassess_abcs",
    "cat": "Airway & Breathing",
    "minLevel": 1,
    "label": "Reassess ABCs (Airway, Breathing, Circulation)",
    "aliases": [
      "abc",
      "abcs",
      "reassess abc",
      "reassess abcs",
      "big move",
      "check abc",
      "airway breathing circulation"
    ]
  },
  {
    "id": "clear_airway",
    "cat": "Airway & Breathing",
    "minLevel": 1,
    "label": "Clear airway (wipe / finger sweep)",
    "aliases": [
      "clear",
      "clear airway",
      "wipe",
      "finger sweep",
      "vomit"
    ]
  },
  {
    "id": "blow_flow_show_know",
    "cat": "Airway & Breathing",
    "minLevel": 3,
    "label": "Blow, Flow, Show, Know (ventilate \u2014 6 LPM)",
    "aliases": [
      "blow",
      "flow",
      "show",
      "know",
      "ventilate",
      "rescue breaths"
    ]
  },
  {
    "id": "start_cpr",
    "cat": "Airway & Breathing",
    "minLevel": 1,
    "label": "Start CPR",
    "aliases": [
      "cpr",
      "compressions",
      "chest compressions",
      "resuscitation"
    ]
  },
  {
    "id": "check_pulse_carotid",
    "cat": "Physical Assessment & Vitals",
    "minLevel": 1,
    "label": "Check pulse: Carotid",
    "aliases": [
      "check p",
      "pulse",
      "carotid",
      "neck pulse",
      "heart rate"
    ]
  },
  {
    "id": "check_pulse_radial_rh",
    "cat": "Physical Assessment & Vitals",
    "minLevel": 1,
    "label": "Check pulse: Radial (RH)",
    "aliases": [
      "check p",
      "pulse",
      "radial",
      "rh",
      "right hand",
      "right wrist"
    ]
  },
  {
    "id": "check_pulse_radial_lh",
    "cat": "Physical Assessment & Vitals",
    "minLevel": 1,
    "label": "Check pulse: Radial (LH)",
    "aliases": [
      "check p",
      "pulse",
      "radial",
      "lh",
      "left hand",
      "left wrist"
    ]
  },
  {
    "id": "check_pulse_pedal",
    "cat": "Physical Assessment & Vitals",
    "minLevel": 1,
    "label": "Check pulse: Pedal",
    "aliases": [
      "check p",
      "pulse",
      "pedal",
      "foot pulse",
      "feet",
      "dorsalis pedis"
    ]
  },
  {
    "id": "check_pulse_distal",
    "cat": "Physical Assessment & Vitals",
    "minLevel": 1,
    "label": "Check pulse: Distal to injury",
    "aliases": [
      "check p",
      "pulse",
      "distal",
      "distil",
      "distal pulse",
      "cms",
      "circulation",
      "below injury"
    ]
  },
  {
    "id": "check_skin",
    "cat": "Physical Assessment & Vitals",
    "minLevel": 1,
    "label": "Check skin condition",
    "aliases": [
      "skin",
      "skin condition",
      "color",
      "colour",
      "temp",
      "temperature",
      "clammy",
      "pale",
      "cyanotic"
    ]
  },
  {
    "id": "check_vitals",
    "cat": "Physical Assessment & Vitals",
    "minLevel": 2,
    "label": "Check full vital signs (HR, RR, BP, skin, pupils)",
    "aliases": [
      "vitals",
      "vital signs",
      "blood pressure",
      "bp",
      "pupils",
      "pearl",
      "skin",
      "check v"
    ]
  },
  {
    "id": "rbs",
    "cat": "Physical Assessment & Vitals",
    "minLevel": 1,
    "label": "Perform Rapid Body Search (RBS / blood sweep)",
    "aliases": [
      "rbs",
      "rapid body search",
      "blood sweep",
      "deadly bleed",
      "sweep",
      "check bleeding"
    ]
  },
  {
    "id": "head_to_toe",
    "cat": "Physical Assessment & Vitals",
    "minLevel": 2,
    "label": "Perform Head-to-Toe secondary survey",
    "aliases": [
      "head to toe",
      "secondary survey",
      "full exam",
      "htt"
    ]
  },
  {
    "id": "inspect_head",
    "cat": "Physical Assessment & Vitals",
    "minLevel": 1,
    "label": "Inspect head & face",
    "aliases": [
      "inspect",
      "head",
      "face",
      "scalp",
      "eyes",
      "ears"
    ]
  },
  {
    "id": "inspect_neck",
    "cat": "Physical Assessment & Vitals",
    "minLevel": 1,
    "label": "Inspect neck",
    "aliases": [
      "inspect",
      "neck",
      "trachea",
      "jvd",
      "cervical"
    ]
  },
  {
    "id": "inspect_chest",
    "cat": "Physical Assessment & Vitals",
    "minLevel": 1,
    "label": "Inspect chest",
    "aliases": [
      "inspect",
      "chest",
      "ribs",
      "lungs",
      "thorax"
    ]
  },
  {
    "id": "inspect_abdomen",
    "cat": "Physical Assessment & Vitals",
    "minLevel": 1,
    "label": "Inspect abdomen & pelvis",
    "aliases": [
      "inspect",
      "abdomen",
      "stomach",
      "pelvis",
      "hips"
    ]
  },
  {
    "id": "inspect_back",
    "cat": "Physical Assessment & Vitals",
    "minLevel": 1,
    "label": "Inspect back & spine",
    "aliases": [
      "inspect",
      "back",
      "spine",
      "lumbar",
      "scapula"
    ]
  },
  {
    "id": "inspect_arms",
    "cat": "Physical Assessment & Vitals",
    "minLevel": 1,
    "label": "Inspect arms & hands",
    "aliases": [
      "inspect",
      "arms",
      "hands",
      "forearm",
      "wrist",
      "palm"
    ]
  },
  {
    "id": "inspect_legs",
    "cat": "Physical Assessment & Vitals",
    "minLevel": 1,
    "label": "Inspect legs & feet",
    "aliases": [
      "inspect",
      "legs",
      "feet",
      "shin",
      "thigh",
      "ankle"
    ]
  },
  {
    "id": "ask_explain_o2",
    "cat": "Oxygen",
    "minLevel": 3,
    "label": "Ask / explain oxygen before applying mask",
    "aliases": [
      "ask",
      "explain oxygen",
      "mask",
      "claustrophobic",
      "reassure"
    ]
  },
  {
    "id": "admin_o2_0",
    "cat": "Oxygen",
    "minLevel": 3,
    "label": "Set flow to Off (0 LPM)",
    "aliases": [
      "set flow",
      "flow",
      "o2 off",
      "turn off oxygen",
      "0 lpm",
      "0lpm",
      "oxygen off"
    ]
  },
  {
    "id": "admin_o2_3",
    "cat": "Oxygen",
    "minLevel": 3,
    "label": "Set flow to 3 LPM",
    "aliases": [
      "set flow",
      "flow",
      "o2",
      "oxygen",
      "administer",
      "3 lpm",
      "3lpm"
    ]
  },
  {
    "id": "admin_o2_6",
    "cat": "Oxygen",
    "minLevel": 3,
    "label": "Set flow to 6 LPM",
    "aliases": [
      "set flow",
      "flow",
      "o2",
      "oxygen",
      "administer",
      "6 lpm",
      "6lpm"
    ]
  },
  {
    "id": "admin_o2_10",
    "cat": "Oxygen",
    "minLevel": 3,
    "label": "Set flow to 10 LPM",
    "aliases": [
      "set flow",
      "flow",
      "o2",
      "oxygen",
      "administer",
      "10 lpm",
      "10lpm"
    ]
  },
  {
    "id": "admin_o2_15",
    "cat": "Oxygen",
    "minLevel": 3,
    "label": "Set flow to 15 LPM",
    "aliases": [
      "set flow",
      "flow",
      "o2",
      "oxygen",
      "administer",
      "15 lpm",
      "15lpm",
      "high flow"
    ]
  },
  {
    "id": "direct_pressure",
    "cat": "Bleeding & Trauma",
    "minLevel": 1,
    "label": "Apply direct pressure",
    "aliases": [
      "direct pressure",
      "apply pressure",
      "control bleed",
      "stop bleeding",
      "press wound"
    ]
  },
  {
    "id": "pass_off_pressure",
    "cat": "Bleeding & Trauma",
    "minLevel": 1,
    "label": "Pass off direct pressure",
    "aliases": [
      "pass off",
      "pass pressure",
      "hand off pressure",
      "teammate hold pressure"
    ]
  },
  {
    "id": "flush_chemical",
    "cat": "Bleeding & Trauma",
    "minLevel": 1,
    "label": "Flush chemical burn (eyewash / shower)",
    "aliases": [
      "flush",
      "irrigate",
      "eyewash",
      "shower",
      "acid",
      "chemical burn"
    ]
  },
  {
    "id": "assist_meds",
    "cat": "Bleeding & Trauma",
    "minLevel": 1,
    "label": "Assist with patient's own medication (ASA / Nitro / inhaler)",
    "aliases": [
      "give",
      "medication",
      "meds",
      "asa",
      "aspirin",
      "nitro",
      "nitroglycerin",
      "epipen"
    ]
  },
  {
    "id": "ask_what_happened",
    "cat": "Patient Questions",
    "minLevel": 1,
    "label": "Ask what happened",
    "aliases": [
      "ask",
      "what happened",
      "bystander",
      "story",
      "witness"
    ]
  },
  {
    "id": "ask_orientation",
    "cat": "Patient Questions",
    "minLevel": 1,
    "label": "Ask name, date, time, and location (orientation / A&O x4)",
    "aliases": [
      "ask",
      "orientation",
      "name",
      "date",
      "time",
      "location",
      "a&o",
      "alert and oriented"
    ]
  },
  {
    "id": "ask_pain",
    "cat": "Patient Questions",
    "minLevel": 1,
    "label": "Ask about pain (location, quality, 1-10 / OPQRST)",
    "aliases": [
      "ask",
      "pain",
      "opqrst",
      "hurt",
      "scale",
      "1-10"
    ]
  },
  {
    "id": "ask_sample",
    "cat": "Patient Questions",
    "minLevel": 1,
    "label": "Ask SAMPLE history (allergies, meds, past history, last meal)",
    "aliases": [
      "ask",
      "sample",
      "allergies",
      "medications",
      "history",
      "last meal",
      "events"
    ]
  },
  {
    "id": "ask_neuro",
    "cat": "Patient Questions",
    "minLevel": 1,
    "label": "Ask about neck/back pain, numbness, or tingling",
    "aliases": [
      "ask",
      "neck pain",
      "back pain",
      "numbness",
      "tingling",
      "cms",
      "neuro"
    ]
  },
  {
    "id": "trans_load_go",
    "cat": "Transport & Packaging",
    "minLevel": 1,
    "label": "Transport decision: Load and Go",
    "aliases": [
      "transport",
      "load and go",
      "rapid transport",
      "evacuate"
    ]
  },
  {
    "id": "trans_collar_load_go",
    "cat": "Transport & Packaging",
    "minLevel": 3,
    "label": "Transport decision: Collar, Load and Go",
    "aliases": [
      "transport",
      "collar load and go",
      "spinal transport",
      "load and go"
    ]
  },
  {
    "id": "trans_stay_stab",
    "cat": "Transport & Packaging",
    "minLevel": 1,
    "label": "Transport decision: Stay and Stabilize",
    "aliases": [
      "transport",
      "stay and stabilize",
      "stabilize on scene"
    ]
  },
  {
    "id": "package_supine",
    "cat": "Transport & Packaging",
    "minLevel": 3,
    "label": "Package patient: Supine",
    "aliases": [
      "package",
      "package supine",
      "spine board",
      "backboard",
      "scoop",
      "stretcher",
      "supine"
    ]
  },
  {
    "id": "package_prone",
    "cat": "Transport & Packaging",
    "minLevel": 3,
    "label": "Package patient: Prone",
    "aliases": [
      "package",
      "package prone",
      "spine board",
      "backboard",
      "stretcher",
      "prone",
      "impaled"
    ]
  },
  {
    "id": "package_recovery",
    "cat": "Transport & Packaging",
    "minLevel": 3,
    "label": "Package patient: Recovery position",
    "aliases": [
      "package",
      "package recovery",
      "spine board",
      "stretcher",
      "recovery",
      "side lying",
      "overdose",
      "vomit"
    ]
  },
  {
    "id": "handover_ems",
    "cat": "Transport & Packaging",
    "minLevel": 1,
    "label": "Give handover report to EMS / Paramedics",
    "aliases": [
      "handover",
      "handoff",
      "ems",
      "paramedics",
      "report",
      "finish",
      "transfer care"
    ]
  }
];
