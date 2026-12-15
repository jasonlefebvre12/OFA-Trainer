// WorkSafeBC OFA & Mine Rescue — 6-Bucket Functional Actions Catalog
// Sorted alphabetically inside each bucket so the UI never gives away the clinical sequence.
// Only 'What happened?' has [LPO]/[Patient] buttons; multi-part actions open the interactive Body Map.

window.COMMAND_CATEGORIES = [
  "Talk & Radio",
  "Check & Assess",
  "Move & Position",
  "Treat & Intervene",
  "Devices",
  "PPE & Decisions"
];

window.COMMAND_CATALOG = [
  {
    "id": "call_merp",
    "cat": "Talk & Radio",
    "minLevel": 1,
    "label": "Activate MERP, have an ambulance inbound and second team standing by.",
    "aliases": [
      "merp",
      "activate merp",
      "911",
      "ambulance",
      "ems",
      "backup",
      "second team",
      "radio",
      "dispatch",
      "mine emergency response plan"
    ]
  },
  {
    "id": "ask_explain_o2",
    "cat": "Talk & Radio",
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
    "id": "ask_neuro",
    "cat": "Talk & Radio",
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
    "id": "ask_orientation",
    "cat": "Talk & Radio",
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
    "id": "call_stars",
    "cat": "Talk & Radio",
    "minLevel": 1,
    "label": "Call STARS for a medical consult.",
    "aliases": [
      "stars",
      "call stars",
      "flight medic",
      "medical control",
      "medical consult",
      "consult",
      "phone",
      "help",
      "air ambulance"
    ]
  },
  {
    "id": "lookup_sds",
    "cat": "Talk & Radio",
    "minLevel": 1,
    "label": "Can you check the CANUTEC ERG guide for suspected chemical or gas?",
    "aliases": [
      "erg",
      "canutec",
      "emergency response guidebook",
      "orange book",
      "sds",
      "sds sheet",
      "msds",
      "safety data sheet",
      "chemical",
      "hazmat",
      "acid",
      "hydraulic",
      "diesel",
      "gas"
    ]
  },
  {
    "id": "check_ambulance",
    "cat": "Talk & Radio",
    "minLevel": 1,
    "label": "Check ambulance / EMS status & ETA",
    "aliases": [
      "ambulance",
      "ems",
      "eta",
      "status",
      "check ambulance",
      "how far",
      "bc ehs"
    ]
  },
  {
    "id": "dont_move_intro",
    "cat": "Talk & Radio",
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
    "id": "advise_stand_clear",
    "cat": "Talk & Radio",
    "minLevel": 1,
    "label": "Don't touch the patient, stand clear!",
    "aliases": [
      "stand clear",
      "clear",
      "everyone clear",
      "advise stand clear",
      "don't touch",
      "aed clear",
      "dont touch",
      "dont touch the patient",
      "don't touch the patient"
    ]
  },
  {
    "id": "handover_ems",
    "cat": "Talk & Radio",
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
  },
  {
    "id": "check_patients",
    "cat": "Talk & Radio",
    "minLevel": 1,
    "label": "How many patients and bystanders?",
    "aliases": [
      "how many patients",
      "number of patients",
      "patients",
      "bystanders",
      "triage",
      "count",
      "witnesses"
    ]
  },
  {
    "id": "scene_safety",
    "cat": "Talk & Radio",
    "minLevel": 1,
    "label": "Is the scene safe?",
    "aliases": [
      "scene safe",
      "is the scene safe",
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
    "id": "ask_what_happened",
    "cat": "Talk & Radio",
    "minLevel": 1,
    "label": "What happened?",
    "aliases": [
      "what happened",
      "ask",
      "moi",
      "mechanism",
      "mechanism of injury",
      "how injured",
      "fall",
      "impact",
      "bystander",
      "story",
      "witness",
      "lpo"
    ],
    "talkPair": true
  },
  {
    "id": "sternum_rub",
    "cat": "Check & Assess",
    "minLevel": 2,
    "label": "Apply painful stimulus (nail bed pinch / trapezius squeeze)",
    "aliases": [
      "painful stimulus",
      "nail bed",
      "fingernail",
      "pinch",
      "trapezius squeeze",
      "trapezius pinch",
      "pain response",
      "sternum",
      "sternum rub",
      "avpu",
      "gcs"
    ]
  },
  {
    "id": "check_airway",
    "cat": "Check & Assess",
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
    "cat": "Check & Assess",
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
    "id": "check_medicalert",
    "cat": "Check & Assess",
    "minLevel": 1,
    "label": "Check for MedicAlert ID",
    "aliases": [
      "medicalert",
      "medic alert",
      "bracelet",
      "necklace",
      "medical id",
      "tag"
    ]
  },
  {
    "id": "check_vitals",
    "cat": "Check & Assess",
    "minLevel": 2,
    "label": "Check full vital signs (GCS, RR, SpO2, HR, pupils, skin)",
    "aliases": [
      "vitals",
      "vital signs",
      "gcs",
      "glasgow",
      "spo2",
      "pupils",
      "pearl",
      "skin",
      "check v",
      "blood pressure",
      "bp"
    ]
  },
  {
    "id": "check_loc",
    "cat": "Check & Assess",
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
    "id": "check_pulse_carotid",
    "cat": "Check & Assess",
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
    "id": "check_pulse_distal",
    "cat": "Check & Assess",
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
    "id": "check_pulse_pedal",
    "cat": "Check & Assess",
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
    "id": "check_pulse_radial_lh",
    "cat": "Check & Assess",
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
    "id": "check_pulse_radial_rh",
    "cat": "Check & Assess",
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
    "id": "check_skin",
    "cat": "Check & Assess",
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
    "id": "inspect_abdomen",
    "cat": "Check & Assess",
    "minLevel": 1,
    "label": "Inspect abdomen & pelvis",
    "aliases": [
      "inspect",
      "abdomen",
      "stomach",
      "pelvis",
      "hips"
    ],
    "hiddenInDrawer": true
  },
  {
    "id": "inspect_arms",
    "cat": "Check & Assess",
    "minLevel": 1,
    "label": "Inspect arms & hands",
    "aliases": [
      "inspect",
      "arms",
      "hands",
      "forearm",
      "wrist",
      "palm"
    ],
    "hiddenInDrawer": true
  },
  {
    "id": "inspect_back",
    "cat": "Check & Assess",
    "minLevel": 1,
    "label": "Inspect back & spine",
    "aliases": [
      "inspect",
      "back",
      "spine",
      "lumbar",
      "scapula"
    ],
    "hiddenInDrawer": true
  },
  {
    "id": "inspect_body",
    "cat": "Check & Assess",
    "minLevel": 1,
    "label": "Inspect body part (Body Map)",
    "aliases": [
      "inspect",
      "inspect body",
      "body map",
      "check body",
      "look at",
      "head",
      "neck",
      "chest",
      "abdomen",
      "back",
      "arm",
      "leg",
      "foot"
    ]
  },
  {
    "id": "inspect_chest",
    "cat": "Check & Assess",
    "minLevel": 1,
    "label": "Inspect chest",
    "aliases": [
      "inspect",
      "chest",
      "ribs",
      "lungs",
      "thorax"
    ],
    "hiddenInDrawer": true
  },
  {
    "id": "inspect_head",
    "cat": "Check & Assess",
    "minLevel": 1,
    "label": "Inspect head & face",
    "aliases": [
      "inspect",
      "head",
      "face",
      "scalp",
      "eyes",
      "ears"
    ],
    "hiddenInDrawer": true
  },
  {
    "id": "inspect_legs",
    "cat": "Check & Assess",
    "minLevel": 1,
    "label": "Inspect legs & feet",
    "aliases": [
      "inspect",
      "legs",
      "feet",
      "shin",
      "thigh",
      "ankle"
    ],
    "hiddenInDrawer": true
  },
  {
    "id": "inspect_neck",
    "cat": "Check & Assess",
    "minLevel": 1,
    "label": "Inspect neck",
    "aliases": [
      "inspect",
      "neck",
      "trachea",
      "jvd",
      "cervical"
    ],
    "hiddenInDrawer": true
  },
  {
    "id": "head_to_toe",
    "cat": "Check & Assess",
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
    "id": "rbs",
    "cat": "Check & Assess",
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
    "id": "reassess_abcs",
    "cat": "Check & Assess",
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
    "id": "elevate_patient",
    "cat": "Move & Position",
    "minLevel": 1,
    "label": "Elevate patient (legs / limb)",
    "aliases": [
      "elevate",
      "elevate patient",
      "elevate limb",
      "elevate legs",
      "raise legs",
      "raise feet",
      "raise limb",
      "raise arm",
      "raise leg",
      "shock position",
      "swelling",
      "sprain"
    ],
    "teamId": "team_elevate_patient"
  },
  {
    "id": "move_recovery",
    "cat": "Move & Position",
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
    "id": "move_comfort",
    "cat": "Move & Position",
    "minLevel": 1,
    "label": "Move patient: Position of comfort",
    "aliases": [
      "move comfort",
      "position of comfort",
      "semi-sitting",
      "semi sitting",
      "upright",
      "sit up",
      "ease of breathing"
    ]
  },
  {
    "id": "move_prone",
    "cat": "Move & Position",
    "minLevel": 1,
    "label": "Move patient: Prone",
    "aliases": [
      "move prone",
      "face down",
      "prone"
    ]
  },
  {
    "id": "move_side",
    "cat": "Move & Position",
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
    "cat": "Move & Position",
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
    "id": "package_prone",
    "cat": "Move & Position",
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
    "cat": "Move & Position",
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
    "id": "package_supine",
    "cat": "Move & Position",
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
    "id": "fore_aft_lift",
    "cat": "Move & Position",
    "minLevel": 2,
    "label": "Perform fore-and-aft lift",
    "aliases": [
      "fore and aft",
      "fore-and-aft",
      "lift",
      "carry",
      "basket stretcher",
      "seated lift"
    ]
  },
  {
    "id": "rendezvous_ems",
    "cat": "Move & Position",
    "minLevel": 1,
    "label": "Rendezvous: Drive ETV down to meet ambulance",
    "aliases": [
      "rendezvous",
      "drive down",
      "meet ambulance",
      "etv",
      "golden hour",
      "meet ems",
      "drive"
    ]
  },
  {
    "id": "support_head",
    "cat": "Move & Position",
    "minLevel": 1,
    "label": "Support head",
    "aliases": [
      "support",
      "support head",
      "hold head",
      "cradle head"
    ],
    "teamId": "team_support_head"
  },
  {
    "id": "support_impaled",
    "cat": "Move & Position",
    "minLevel": 1,
    "label": "Support impaled object",
    "aliases": [
      "support",
      "support impaled",
      "hold impaled",
      "stabilize impaled",
      "hold rebar",
      "hold object",
      "impaled"
    ],
    "teamId": "team_support_impaled"
  },
  {
    "id": "support_limb",
    "cat": "Move & Position",
    "minLevel": 1,
    "label": "Support injured limb",
    "aliases": [
      "support",
      "support limb",
      "hold limb",
      "stabilize limb",
      "fracture support"
    ],
    "teamId": "team_support_limb"
  },
  {
    "id": "take_cspine",
    "cat": "Move & Position",
    "minLevel": 1,
    "label": "Take C-spine (manual head & cervical stabilization)",
    "aliases": [
      "take c-spine",
      "c-spine",
      "cspine",
      "cervical spine",
      "hold head",
      "stabilize head",
      "manual inline"
    ],
    "teamId": "team_take_cspine"
  },
  {
    "id": "take_sternum_spine",
    "cat": "Move & Position",
    "minLevel": 3,
    "label": "Take sternum-spine grip",
    "aliases": [
      "sternum spine",
      "sternum-spine",
      "sternum clamp",
      "head body sandwich",
      "chest spine grip",
      "move grip"
    ],
    "teamId": "team_sternum_spine"
  },
  {
    "id": "take_trap_squeeze",
    "cat": "Move & Position",
    "minLevel": 3,
    "label": "Take trap squeeze",
    "aliases": [
      "trap squeeze",
      "trapezius squeeze",
      "move grip",
      "c-spine move",
      "roll grip"
    ],
    "teamId": "team_trap_squeeze"
  },
  {
    "id": "team_elevate_patient",
    "cat": "Move & Position",
    "minLevel": 1,
    "label": "Team: Elevate patient (legs / limb)",
    "aliases": [
      "team",
      "team elevate",
      "team elevate legs",
      "team elevate limb"
    ],
    "hiddenInDrawer": true
  },
  {
    "id": "team_setup_move",
    "cat": "Move & Position",
    "minLevel": 1,
    "label": "Team: Set up for move",
    "aliases": [
      "team",
      "set up",
      "setup move",
      "set team up",
      "prepare roll",
      "position team",
      "log roll setup"
    ]
  },
  {
    "id": "team_support_head",
    "cat": "Move & Position",
    "minLevel": 1,
    "label": "Team: Support head",
    "aliases": [
      "team",
      "team support head",
      "teammate support head"
    ],
    "hiddenInDrawer": true
  },
  {
    "id": "team_support_impaled",
    "cat": "Move & Position",
    "minLevel": 1,
    "label": "Team: Support impaled object",
    "aliases": [
      "team",
      "team support impaled",
      "teammate hold impaled",
      "teammate support impaled"
    ],
    "hiddenInDrawer": true
  },
  {
    "id": "team_support_limb",
    "cat": "Move & Position",
    "minLevel": 1,
    "label": "Team: Support injured limb",
    "aliases": [
      "team",
      "team support limb",
      "teammate hold limb"
    ],
    "hiddenInDrawer": true
  },
  {
    "id": "team_take_cspine",
    "cat": "Move & Position",
    "minLevel": 1,
    "label": "Team: Take C-spine",
    "aliases": [
      "team",
      "team c-spine",
      "pass off",
      "pass c-spine",
      "hand off c-spine",
      "teammate hold head",
      "switch c-spine"
    ],
    "hiddenInDrawer": true
  },
  {
    "id": "team_sternum_spine",
    "cat": "Move & Position",
    "minLevel": 3,
    "label": "Team: Take sternum-spine grip",
    "aliases": [
      "team",
      "team sternum",
      "team sternum spine",
      "team sternum clamp",
      "team move grip"
    ],
    "hiddenInDrawer": true
  },
  {
    "id": "team_trap_squeeze",
    "cat": "Move & Position",
    "minLevel": 3,
    "label": "Team: Take trap squeeze",
    "aliases": [
      "team",
      "team trap squeeze",
      "trapezius squeeze",
      "team move grip"
    ],
    "hiddenInDrawer": true
  },
  {
    "id": "tilt_board_vomit",
    "cat": "Move & Position",
    "minLevel": 3,
    "label": "Tilt / roll packaged board as a unit (drain airway)",
    "aliases": [
      "tilt board",
      "roll board",
      "packaged vomit",
      "drain board",
      "spine board tilt",
      "unpackage",
      "vomit board"
    ]
  },
  {
    "id": "direct_pressure",
    "cat": "Treat & Intervene",
    "minLevel": 1,
    "label": "Apply direct pressure",
    "aliases": [
      "direct pressure",
      "apply pressure",
      "control bleed",
      "stop bleeding",
      "press wound"
    ],
    "teamId": "team_direct_pressure"
  },
  {
    "id": "assist_meds",
    "cat": "Treat & Intervene",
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
    "id": "stabilize_impaled",
    "cat": "Treat & Intervene",
    "minLevel": 1,
    "label": "Bandage / pack impaled object",
    "aliases": [
      "impaled",
      "embedded",
      "stabilize object",
      "penetrating",
      "object",
      "bandage impaled",
      "pack impaled",
      "dress impaled"
    ]
  },
  {
    "id": "clear_airway",
    "cat": "Treat & Intervene",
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
    "id": "cool_burn",
    "cat": "Treat & Intervene",
    "minLevel": 1,
    "label": "Cool thermal burn",
    "aliases": [
      "cool burn",
      "thermal burn",
      "water",
      "scald",
      "steam",
      "flash burn",
      "burn"
    ]
  },
  {
    "id": "cover_chest_wound",
    "cat": "Treat & Intervene",
    "minLevel": 2,
    "label": "Cover open chest wound",
    "aliases": [
      "chest wound",
      "open chest",
      "sucking chest",
      "pneumothorax",
      "cover chest"
    ]
  },
  {
    "id": "ab_thrusts",
    "cat": "Treat & Intervene",
    "minLevel": 1,
    "label": "Deliver abdominal / chest thrusts",
    "aliases": [
      "abdominal thrusts",
      "chest thrusts",
      "heimlich",
      "choking",
      "obstruction"
    ]
  },
  {
    "id": "back_blows",
    "cat": "Treat & Intervene",
    "minLevel": 1,
    "label": "Deliver back blows",
    "aliases": [
      "back blows",
      "choking",
      "obstruction",
      "five back blows"
    ]
  },
  {
    "id": "encourage_cough",
    "cat": "Treat & Intervene",
    "minLevel": 1,
    "label": "Encourage coughing",
    "aliases": [
      "cough",
      "encourage coughing",
      "choking",
      "partial obstruction"
    ]
  },
  {
    "id": "flush_chemical",
    "cat": "Treat & Intervene",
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
    "id": "open_airway",
    "cat": "Treat & Intervene",
    "minLevel": 3,
    "label": "Open airway (jaw-thrust / head-tilt chin-lift)",
    "aliases": [
      "open airway",
      "jaw thrust",
      "head tilt",
      "chin lift",
      "airway"
    ],
    "teamId": "team_jaw_thrust"
  },
  {
    "id": "package_amputation",
    "cat": "Treat & Intervene",
    "minLevel": 1,
    "label": "Package amputated part",
    "aliases": [
      "amputation",
      "amputated",
      "severed",
      "finger",
      "hand",
      "limb"
    ]
  },
  {
    "id": "start_cpr",
    "cat": "Treat & Intervene",
    "minLevel": 1,
    "label": "Perform chest compressions (30)",
    "aliases": [
      "chest compressions",
      "compressions",
      "start cpr",
      "cpr",
      "30 compressions",
      "resuscitation"
    ],
    "teamId": "team_take_cpr"
  },
  {
    "id": "provide_rescue_breaths",
    "cat": "Treat & Intervene",
    "minLevel": 1,
    "label": "Provide rescue breaths",
    "aliases": [
      "rescue breaths",
      "provide rescue breaths",
      "ventilate",
      "give breaths",
      "2 breaths",
      "pocket mask breaths"
    ]
  },
  {
    "id": "team_direct_pressure",
    "cat": "Treat & Intervene",
    "minLevel": 1,
    "label": "Team: Hold direct pressure",
    "aliases": [
      "team",
      "team direct pressure",
      "hold direct pressure",
      "pass off",
      "pass pressure",
      "hand off pressure",
      "teammate hold pressure"
    ],
    "hiddenInDrawer": true
  },
  {
    "id": "team_jaw_thrust",
    "cat": "Treat & Intervene",
    "minLevel": 3,
    "label": "Team: Hold jaw-thrust",
    "aliases": [
      "team",
      "team jaw thrust",
      "hold jaw thrust",
      "rejected opa",
      "maintain airway",
      "airway hold"
    ],
    "hiddenInDrawer": true
  },
  {
    "id": "team_take_cpr",
    "cat": "Treat & Intervene",
    "minLevel": 1,
    "label": "Team: Take over CPR",
    "aliases": [
      "team",
      "team cpr",
      "switch cpr",
      "take over compressions",
      "pass off cpr"
    ],
    "hiddenInDrawer": true
  },
  {
    "id": "adjust_pulse_ox",
    "cat": "Devices",
    "minLevel": 2,
    "label": "Adjust / reposition pulse oximeter",
    "aliases": [
      "adjust pulse ox",
      "reposition pulse ox",
      "pulse ox",
      "pulse oximeter",
      "spo2",
      "move pulse ox",
      "warm finger",
      "waveform",
      "poor signal",
      "finger clip"
    ]
  },
  {
    "id": "apply_aed_pads",
    "cat": "Devices",
    "minLevel": 1,
    "label": "Apply AED pads to chest",
    "aliases": [
      "apply aed",
      "apply pads",
      "aed pads",
      "attach pads",
      "place pads",
      "defib pads",
      "zoll pads",
      "pads"
    ]
  },
  {
    "id": "check_gas_monitor",
    "cat": "Devices",
    "minLevel": 1,
    "label": "Check 5-gas monitor readings",
    "aliases": [
      "check gas monitor",
      "read gas monitor",
      "5 gas",
      "five gas",
      "gas readings",
      "o2 reading",
      "co reading",
      "h2s reading",
      "lel reading",
      "detector"
    ]
  },
  {
    "id": "remove_aed_pads",
    "cat": "Devices",
    "minLevel": 1,
    "label": "Remove AED pads from chest",
    "aliases": [
      "remove aed pads",
      "remove pads",
      "take off pads",
      "pull pads"
    ]
  },
  {
    "id": "set_o2_flow",
    "cat": "Devices",
    "minLevel": 3,
    "label": "Set oxygen flow (0\u201315 LPM dial)",
    "aliases": [
      "set oxygen",
      "set flow",
      "o2",
      "oxygen",
      "flow",
      "flow rate",
      "dial",
      "regulator",
      "o2 off",
      "turn off oxygen",
      "0 lpm",
      "0.5 lpm",
      "1 lpm",
      "1.5 lpm",
      "2 lpm",
      "3 lpm",
      "4 lpm",
      "5 lpm",
      "6 lpm",
      "8 lpm",
      "10 lpm",
      "15 lpm",
      "high flow"
    ]
  },
  {
    "id": "ppe_scba",
    "cat": "PPE & Decisions",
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
    "id": "ppe_medical",
    "cat": "PPE & Decisions",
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
    "id": "trans_stay_stab",
    "cat": "PPE & Decisions",
    "minLevel": 1,
    "label": "Transport decision: Medical Aid (Non-RTC)",
    "aliases": [
      "transport",
      "medical aid",
      "non-rtc",
      "non rtc",
      "stay and stabilize",
      "stabilize on scene"
    ]
  },
  {
    "id": "trans_load_go",
    "cat": "PPE & Decisions",
    "minLevel": 1,
    "label": "Transport decision: Rapid Transport Category (RTC)",
    "aliases": [
      "transport",
      "rtc",
      "rapid transport",
      "load and go",
      "evacuate"
    ]
  },
  {
    "id": "trans_collar_load_go",
    "cat": "PPE & Decisions",
    "minLevel": 3,
    "label": "Transport decision: Rapid Transport Category (RTC) + Spinal Motion Restriction (SMR)",
    "aliases": [
      "transport",
      "rtc",
      "smr",
      "spinal motion restriction",
      "collar",
      "collar load and go",
      "rapid transport",
      "spinal transport"
    ]
  },
  {
    "id": "trans_rtw",
    "cat": "PPE & Decisions",
    "minLevel": 1,
    "label": "Transport decision: Return to Work",
    "aliases": [
      "transport",
      "return to work",
      "rtw",
      "minor injury"
    ]
  },
  {
    "id": "ppe_gas_monitor",
    "cat": "PPE & Decisions",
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
    "id": "acr_aeiou_trips",
    "cat": "Acronyms & Assessments",
    "minLevel": 2,
    "label": "AEIOU-TRIPS",
    "easyLabel": "AEIOU-TRIPS (Alcohol, Epilepsy, Insulin, Overdose, Uremia / Trauma, Respirations, Infections, Poisoning, Stroke)",
    "aliases": [
      "aeiou",
      "trips",
      "aeiou trips",
      "aeiou-trips",
      "altered loc",
      "unconscious causes",
      "overdose",
      "insulin",
      "uremia"
    ]
  },
  {
    "id": "acr_asa",
    "cat": "Acronyms & Assessments",
    "minLevel": 2,
    "label": "ASA Questions",
    "easyLabel": "ASA Questions (Not allergic, Over 19, Stroke, GI/bleeding ulcer, Asthma)",
    "aliases": [
      "asa",
      "asa questions",
      "aspirin",
      "chest pain meds",
      "ulcer",
      "asthma",
      "over 19"
    ]
  },
  {
    "id": "acr_champ",
    "cat": "Acronyms & Assessments",
    "minLevel": 1,
    "label": "CHAMP",
    "easyLabel": "CHAMP (Chief Complaint, History, Allergies, Medications, Past/Present Hx)",
    "aliases": [
      "champ",
      "chief complaint",
      "history",
      "allergies",
      "medications"
    ]
  },
  {
    "id": "acr_cms",
    "cat": "Acronyms & Assessments",
    "minLevel": 1,
    "label": "CMS",
    "easyLabel": "CMS (Circulation, Motor, Sensory)",
    "aliases": [
      "cms",
      "circulation",
      "motor",
      "sensory",
      "neurovascular",
      "wiggle toes",
      "squeeze fingers"
    ]
  },
  {
    "id": "acr_dcap_bls",
    "cat": "Acronyms & Assessments",
    "minLevel": 1,
    "label": "DCAP-BLS",
    "easyLabel": "DCAP-BLS (Deformities, Contusion, Abrasions, Penetrations, Burns, Lacerations, Swelling)",
    "aliases": [
      "dcap",
      "dcap bls",
      "dcap-bls",
      "dcap btls",
      "deformities",
      "contusion",
      "abrasions",
      "penetrations",
      "lacerations"
    ]
  },
  {
    "id": "acr_dirt",
    "cat": "Acronyms & Assessments",
    "minLevel": 2,
    "label": "DIRT",
    "easyLabel": "DIRT (Distension, Irregularity, Rigidity, Tenderness)",
    "aliases": [
      "dirt",
      "abdomen exam",
      "distension",
      "irregularity",
      "rigidity",
      "tenderness"
    ]
  },
  {
    "id": "acr_fast",
    "cat": "Acronyms & Assessments",
    "minLevel": 1,
    "label": "FAST",
    "easyLabel": "FAST (Facial droop, Arm drift, Speech, Timing)",
    "aliases": [
      "fast",
      "stroke",
      "facial droop",
      "arm drift",
      "speech",
      "timing"
    ]
  },
  {
    "id": "acr_herds",
    "cat": "Acronyms & Assessments",
    "minLevel": 1,
    "label": "HERDS",
    "easyLabel": "HERDS (Heart Problems, Epilepsy, Respiratory Problems, Diabetes, Strokes/Surgeries)",
    "aliases": [
      "herds",
      "heart",
      "epilepsy",
      "respiratory",
      "diabetes",
      "strokes",
      "surgeries",
      "medical history"
    ]
  },
  {
    "id": "acr_nexus",
    "cat": "Acronyms & Assessments",
    "minLevel": 3,
    "label": "NEXUS / Canadian Spinal Rule",
    "easyLabel": "NEXUS / Canadian Spinal Rule (DLOC, Intoxication, Distracting Injuries, C-Spine Discomfort, Neuro Deficit, >65, Pre-existing, Multi-system)",
    "aliases": [
      "nexus",
      "modified nexus",
      "canadian spinal",
      "spinal rule",
      "c-spine clearance",
      "clear c-spine",
      "dloc",
      "distracting"
    ]
  },
  {
    "id": "acr_ppqrrst",
    "cat": "Acronyms & Assessments",
    "minLevel": 1,
    "label": "PPQRRST",
    "easyLabel": "PPQRRST (Position, Provoke, Quality, Radiate, Relief, Severity, Timing)",
    "aliases": [
      "ppqrrst",
      "opqrst",
      "pain",
      "chest pain",
      "ask pain",
      "position",
      "provoke",
      "radiate",
      "relief",
      "severity",
      "timing"
    ]
  },
  {
    "id": "acr_7rs",
    "cat": "Acronyms & Assessments",
    "minLevel": 1,
    "label": "RRRRRRR",
    "easyLabel": "RRRRRRR (Right medication, person, dose, route, time, to refuse, documentation)",
    "aliases": [
      "rrrrrrr",
      "7 rs",
      "7rs",
      "7 rights",
      "seven rights",
      "medication check",
      "right person",
      "right to refuse",
      "right dose"
    ]
  },
  {
    "id": "acr_samples",
    "cat": "Acronyms & Assessments",
    "minLevel": 1,
    "label": "SAMPLES",
    "easyLabel": "SAMPLES (Symptoms, Allergies, Medications, Past/Present Hx, Last Oral Intake, Events, Systems Review)",
    "aliases": [
      "sample",
      "samples",
      "allergies",
      "medications",
      "history",
      "last oral intake",
      "events",
      "systems review"
    ]
  },
  {
    "id": "acr_sharp",
    "cat": "Acronyms & Assessments",
    "minLevel": 1,
    "label": "SHARP",
    "easyLabel": "SHARP (Swollen, Heat, Aches, Redness, Pus)",
    "aliases": [
      "sharp",
      "infection",
      "swollen",
      "heat",
      "aches",
      "redness",
      "pus"
    ]
  },
  {
    "id": "acr_systems",
    "cat": "Acronyms & Assessments",
    "minLevel": 2,
    "label": "SYSTEMS",
    "easyLabel": "SYSTEMS (Neurological, Respiratory, Cardio Vascular, Digestive, GI/GU, Muscle/Skeletal, Skin)",
    "aliases": [
      "systems",
      "systems review",
      "neurological",
      "cardiovascular",
      "digestive",
      "gi gu",
      "musculoskeletal"
    ]
  },
  {
    "id": "acr_tics",
    "cat": "Acronyms & Assessments",
    "minLevel": 2,
    "label": "TICS",
    "easyLabel": "TICS (Tenderness, Instability, Crepitus, Subcutaneous emphysema)",
    "aliases": [
      "tics",
      "chest exam",
      "tenderness",
      "instability",
      "crepitus",
      "subcutaneous emphysema"
    ]
  }
];
