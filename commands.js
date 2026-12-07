// WorkSafeBC OFA & Mine Rescue — 10-Category Command Catalog & Search Aliases
// Edit this file to add commands or search keywords without touching the engine or scenarios.

window.COMMAND_CATEGORIES = [
  "PPE",
  "Scene Safety & Survey",
  "Initial Contact & LOC",
  "Positioning, C-Spine & Support",
  "Airway & Breathing",
  "Oxygen",
  "Bleeding, Trauma & Give",
  "Physical Assessment & Vitals",
  "Patient Questions",
  "Transport & Packaging"
];

window.COMMAND_CATALOG = [
  {
    "id": "ppe_medical",
    "cat": "PPE",
    "label": "Put on medical PPE (gloves, mask, eye protection)",
    "aliases": [
      "ppe",
      "bsi",
      "gloves",
      "personal protective equipment",
      "goggles",
      "mask",
      "barrier"
    ]
  },
  {
    "id": "ppe_gas_monitor",
    "cat": "PPE",
    "label": "Turn on & wear personal gas monitor (4-gas)",
    "aliases": [
      "gas monitor",
      "4 gas",
      "four gas",
      "personal gas",
      "clip monitor",
      "detector",
      "ppe"
    ]
  },
  {
    "id": "ppe_scba",
    "cat": "PPE",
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
    "id": "check_patients",
    "cat": "Scene Safety & Survey",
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
    "id": "assess_moi",
    "cat": "Scene Safety & Survey",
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
    "id": "check_gases",
    "cat": "Scene Safety & Survey",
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
    "label": "Call MERP / request ambulance & mine rescue backup",
    "aliases": [
      "merp",
      "911",
      "ambulance",
      "ems",
      "backup",
      "radio",
      "dispatch",
      "mine emergency response plan",
      "aed"
    ]
  },
  {
    "id": "intro_consent",
    "cat": "Initial Contact & LOC",
    "label": "Introduce yourself & ask for consent",
    "aliases": [
      "hello",
      "hi",
      "consent",
      "introduce",
      "my name",
      "first aid attendant"
    ]
  },
  {
    "id": "check_loc",
    "cat": "Initial Contact & LOC",
    "label": "Check Level of Consciousness (LOC / AVPU)",
    "aliases": [
      "loc",
      "avpu",
      "conscious",
      "responsive",
      "wake up",
      "tap and shout",
      "check responsiveness"
    ]
  },
  {
    "id": "dont_move",
    "cat": "Initial Contact & LOC",
    "label": "Dont move \u2014 stay still while we check you",
    "aliases": [
      "dont",
      "don't move",
      "stay still",
      "hold still",
      "do not move"
    ]
  },
  {
    "id": "support_cspine",
    "cat": "Positioning, C-Spine & Support",
    "label": "Support C-spine (manual head & cervical stabilization)",
    "aliases": [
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
    "id": "move_stage1",
    "cat": "Positioning, C-Spine & Support",
    "label": "Move patient: Stage 1 (roll to side / lower)",
    "aliases": [
      "stage 1",
      "roll side",
      "log roll",
      "turn on side",
      "lower patient",
      "reposition"
    ]
  },
  {
    "id": "move_stage2",
    "cat": "Positioning, C-Spine & Support",
    "label": "Move patient: Stage 2 (roll supine / flat on back)",
    "aliases": [
      "stage 2",
      "roll supine",
      "lay flat",
      "put on back",
      "supine",
      "log roll"
    ]
  },
  {
    "id": "move_recovery",
    "cat": "Positioning, C-Spine & Support",
    "label": "Move patient to recovery position (side-lying)",
    "aliases": [
      "recovery",
      "recovery position",
      "turn on side",
      "roll on side",
      "vomit",
      "drain airway"
    ]
  },
  {
    "id": "apply_collar",
    "cat": "Positioning, C-Spine & Support",
    "label": "Apply cervical collar (C-collar)",
    "aliases": [
      "collar",
      "c-collar",
      "cervical collar",
      "neck brace"
    ]
  },
  {
    "id": "open_airway",
    "cat": "Airway & Breathing",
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
    "id": "check_breathing",
    "cat": "Airway & Breathing",
    "label": "Check airway & breathing (look, listen, feel)",
    "aliases": [
      "breathing",
      "check airway",
      "look listen feel",
      "respirations",
      "chest rise"
    ]
  },
  {
    "id": "insert_opa",
    "cat": "Airway & Breathing",
    "label": "Insert oral airway (OPA / oropharyngeal airway)",
    "aliases": [
      "opa",
      "oral airway",
      "oropharyngeal airway",
      "airway adjunct",
      "measure airway"
    ]
  },
  {
    "id": "suction_airway",
    "cat": "Airway & Breathing",
    "label": "Suction airway",
    "aliases": [
      "suction",
      "vomit",
      "secretions",
      "clear fluid"
    ]
  },
  {
    "id": "clear_airway",
    "cat": "Airway & Breathing",
    "label": "Clear airway (wipe / finger sweep)",
    "aliases": [
      "clear",
      "clear airway",
      "wipe",
      "finger sweep",
      "vomit",
      "obstructed"
    ]
  },
  {
    "id": "blow_flow_show_know",
    "cat": "Airway & Breathing",
    "label": "Blow, Flow, Show, Know (BVM / Pocket Mask \u2014 6 LPM)",
    "aliases": [
      "blow",
      "flow",
      "show",
      "know",
      "bvm",
      "bag valve mask",
      "pocket mask",
      "ventilate",
      "rescue breaths"
    ]
  },
  {
    "id": "start_cpr_aed",
    "cat": "Airway & Breathing",
    "label": "Start CPR & apply AED (defibrillator)",
    "aliases": [
      "cpr",
      "aed",
      "defib",
      "defibrillator",
      "compressions",
      "chest compressions",
      "resuscitation"
    ]
  },
  {
    "id": "apply_pulse_ox",
    "cat": "Oxygen",
    "label": "Apply pulse oximeter (Pulse Ox / SpO2)",
    "aliases": [
      "pulse ox",
      "pulse oximeter",
      "spo2",
      "oxygen saturation",
      "finger clip",
      "sat"
    ]
  },
  {
    "id": "admin_o2_3",
    "cat": "Oxygen",
    "label": "Administer oxygen at 3 LPM",
    "aliases": [
      "administer",
      "admin",
      "o2",
      "oxygen",
      "3 lpm",
      "3lpm",
      "nasal"
    ]
  },
  {
    "id": "admin_o2_6",
    "cat": "Oxygen",
    "label": "Administer oxygen at 6 LPM",
    "aliases": [
      "administer",
      "admin",
      "o2",
      "oxygen",
      "6 lpm",
      "6lpm"
    ]
  },
  {
    "id": "admin_o2_10",
    "cat": "Oxygen",
    "label": "Administer oxygen at 10 LPM (Non-Rebreather / NRB)",
    "aliases": [
      "administer",
      "admin",
      "o2",
      "oxygen",
      "10 lpm",
      "10lpm",
      "nrb",
      "non-rebreather",
      "mask"
    ]
  },
  {
    "id": "admin_o2_15",
    "cat": "Oxygen",
    "label": "Administer oxygen at 15 LPM (Non-Rebreather / NRB)",
    "aliases": [
      "administer",
      "admin",
      "o2",
      "oxygen",
      "15 lpm",
      "15lpm",
      "nrb",
      "non-rebreather",
      "high flow",
      "mask"
    ]
  },
  {
    "id": "admin_o2_nc",
    "cat": "Oxygen",
    "label": "Administer oxygen via nasal cannula (6 LPM max)",
    "aliases": [
      "administer",
      "admin",
      "o2",
      "oxygen",
      "nc",
      "nasal cannula",
      "claustrophobic",
      "nose prongs"
    ]
  },
  {
    "id": "rbs",
    "cat": "Bleeding, Trauma & Give",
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
    "id": "direct_pressure",
    "cat": "Bleeding, Trauma & Give",
    "label": "Apply direct pressure (control bleeding)",
    "aliases": [
      "direct pressure",
      "control bleed",
      "stop bleeding",
      "pressure dressing",
      "gauze",
      "compress wound"
    ]
  },
  {
    "id": "tourniquet",
    "cat": "Bleeding, Trauma & Give",
    "label": "Apply tourniquet (severe bleed / crush injury)",
    "aliases": [
      "tourniquet",
      "tq",
      "cat tourniquet",
      "arterial",
      "crush",
      "stop bleeding"
    ]
  },
  {
    "id": "dress_wound",
    "cat": "Bleeding, Trauma & Give",
    "label": "Dress / bandage wound or flush chemical burn",
    "aliases": [
      "dress",
      "bandage",
      "gauze",
      "burn dressing",
      "flush",
      "irrigate",
      "eyewash"
    ]
  },
  {
    "id": "splint_limb",
    "cat": "Bleeding, Trauma & Give",
    "label": "Splint / immobilize injured limb",
    "aliases": [
      "splint",
      "immobilize",
      "fracture",
      "sling",
      "brace"
    ]
  },
  {
    "id": "give_blanket",
    "cat": "Bleeding, Trauma & Give",
    "label": "Give blanket (BOA / keep warm)",
    "aliases": [
      "give",
      "blanket",
      "boa",
      "keep warm",
      "shock",
      "hypothermia",
      "warmth"
    ]
  },
  {
    "id": "give_glucose",
    "cat": "Bleeding, Trauma & Give",
    "label": "Give oral glucose",
    "aliases": [
      "give",
      "oral glucose",
      "sugar",
      "diabetic",
      "hypoglycemia",
      "dex4"
    ]
  },
  {
    "id": "give_meds",
    "cat": "Bleeding, Trauma & Give",
    "label": "Give medication (assist with patient's ASA / Nitro / meds)",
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
    "id": "check_pulse",
    "cat": "Physical Assessment & Vitals",
    "label": "Check pulse (carotid / right hand & left hand radial)",
    "aliases": [
      "check p",
      "pulse",
      "carotid",
      "radial",
      "rh",
      "lh",
      "right hand",
      "left hand",
      "heart rate"
    ]
  },
  {
    "id": "check_vitals",
    "cat": "Physical Assessment & Vitals",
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
    "id": "head_to_toe",
    "cat": "Physical Assessment & Vitals",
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
    "id": "cut_expose",
    "cat": "Physical Assessment & Vitals",
    "label": "Cut and expose injured area",
    "aliases": [
      "cut",
      "expose",
      "trauma shears",
      "clothing",
      "coveralls",
      "sleeve"
    ]
  },
  {
    "id": "ask_what_happened",
    "cat": "Patient Questions",
    "label": "Ask what happened",
    "aliases": [
      "ask",
      "what happened",
      "moi",
      "mechanism",
      "bystander",
      "story",
      "witness"
    ]
  },
  {
    "id": "ask_orientation",
    "cat": "Patient Questions",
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
    "id": "ask_explain_o2",
    "cat": "Patient Questions",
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
    "id": "trans_load_go",
    "cat": "Transport & Packaging",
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
    "label": "Transport decision: Stay and Stabilize",
    "aliases": [
      "transport",
      "stay and stabilize",
      "stabilize on scene"
    ]
  },
  {
    "id": "package_patient",
    "cat": "Transport & Packaging",
    "label": "Package patient on spine board / scoop stretcher",
    "aliases": [
      "package",
      "spine board",
      "backboard",
      "scoop",
      "stretcher",
      "basket",
      "spider straps"
    ]
  },
  {
    "id": "handover_ems",
    "cat": "Transport & Packaging",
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
