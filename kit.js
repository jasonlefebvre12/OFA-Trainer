// WorkSafeBC OFA Level 3 — First Aid Kit Inventory & Actions (WorkSafeBC 2024 Aligned)
// Edit quantities or items here without touching the clinical engine or scenarios.
// Items applied to the patient include a Remove/Close button that stays disabled until applied.

window.KIT_CATEGORIES = [
  "Oxygen & Airway",
  "Bleeding & Wound Care",
  "Splinting & Spinal",
  "Medical & Diagnostics",
  "More"
];

window.KIT_ITEMS = [
  {
    "id": "kit_o2_cyl",
    "cat": "Oxygen & Airway",
    "name": "Portable Oxygen Cylinder & Regulator",
    "qty": 1,
    "minLevel": 3,
    "consumable": false,
    "actions": [
      {
        "id": "kit_o2_open",
        "label": "Open",
        "style": "primary",
        "aliases": [
          "oxygen cylinder",
          "o2 tank",
          "regulator",
          "open tank"
        ]
      },
      {
        "id": "kit_o2_close",
        "label": "Close",
        "style": "secondary",
        "isRemove": true,
        "aliases": [
          "close o2",
          "close tank",
          "shut off tank",
          "close cylinder"
        ]
      }
    ]
  },
  {
    "id": "kit_pulse_ox",
    "cat": "Oxygen & Airway",
    "name": "Digital Pulse Oximeter",
    "qty": 1,
    "minLevel": 3,
    "consumable": false,
    "actions": [
      {
        "id": "kit_pulse_ox_apply",
        "label": "Apply",
        "style": "primary",
        "aliases": [
          "pulse ox",
          "pulse oximeter",
          "spo2",
          "oxygen saturation",
          "sat",
          "finger clip"
        ]
      },
      {
        "id": "kit_pulse_ox_remove",
        "label": "Remove",
        "style": "secondary",
        "isRemove": true,
        "aliases": [
          "remove pulse ox",
          "take off pulse ox"
        ]
      }
    ]
  },
  {
    "id": "kit_nrb",
    "cat": "Oxygen & Airway",
    "name": "Non-Rebreather Mask",
    "qty": 2,
    "minLevel": 3,
    "consumable": true,
    "actions": [
      {
        "id": "kit_nrb_apply",
        "label": "Apply",
        "style": "primary",
        "aliases": [
          "nrb",
          "non-rebreather",
          "non rebreather",
          "oxygen mask",
          "high flow mask"
        ]
      },
      {
        "id": "kit_nrb_remove",
        "label": "Remove",
        "style": "secondary",
        "isRemove": true,
        "aliases": [
          "remove nrb",
          "remove mask",
          "take off mask",
          "remove oxygen mask"
        ]
      }
    ]
  },
  {
    "id": "kit_rebreather",
    "cat": "Oxygen & Airway",
    "name": "Rebreather Mask",
    "qty": 2,
    "minLevel": 3,
    "consumable": true,
    "actions": [
      {
        "id": "kit_rebreather_apply",
        "label": "Apply",
        "style": "primary",
        "aliases": [
          "rebreather",
          "partial rebreather",
          "rebreather mask"
        ]
      },
      {
        "id": "kit_rebreather_remove",
        "label": "Remove",
        "style": "secondary",
        "isRemove": true,
        "aliases": [
          "remove rebreather",
          "remove mask",
          "take off mask",
          "remove oxygen mask"
        ]
      }
    ]
  },
  {
    "id": "kit_nc",
    "cat": "Oxygen & Airway",
    "name": "Nasal Cannula",
    "qty": 2,
    "minLevel": 3,
    "consumable": true,
    "actions": [
      {
        "id": "kit_nc_apply",
        "label": "Apply",
        "style": "primary",
        "aliases": [
          "nc",
          "nasal cannula",
          "nose prongs",
          "claustrophobic",
          "cannula"
        ]
      },
      {
        "id": "kit_nc_remove",
        "label": "Remove",
        "style": "secondary",
        "isRemove": true,
        "aliases": [
          "remove nc",
          "remove nasal cannula",
          "take off cannula"
        ]
      }
    ]
  },
  {
    "id": "kit_pocket_mask",
    "cat": "Oxygen & Airway",
    "name": "CPR Pocket Mask",
    "qty": 2,
    "minLevel": 1,
    "consumable": true,
    "actions": [
      {
        "id": "kit_pocket_mask_apply",
        "label": "Apply",
        "style": "primary",
        "aliases": [
          "pocket mask",
          "cpr mask",
          "rescue mask"
        ]
      },
      {
        "id": "kit_pocket_mask_remove",
        "label": "Remove",
        "style": "secondary",
        "isRemove": true,
        "aliases": [
          "remove pocket mask",
          "take off pocket mask"
        ]
      }
    ]
  },
  {
    "id": "kit_bvm",
    "cat": "Oxygen & Airway",
    "name": "Bag-Valve Mask (BVM)",
    "qty": 2,
    "minLevel": 3,
    "consumable": true,
    "actions": [
      {
        "id": "kit_bvm_use",
        "label": "Use",
        "style": "primary",
        "aliases": [
          "bvm",
          "bag valve mask",
          "ambu bag",
          "ventilate"
        ]
      },
      {
        "id": "kit_bvm_remove",
        "label": "Remove",
        "style": "secondary",
        "isRemove": true,
        "aliases": [
          "remove bvm",
          "take off bvm"
        ]
      }
    ]
  },
  {
    "id": "kit_aed",
    "cat": "Oxygen & Airway",
    "name": "Automated External Defibrillator (AED)",
    "qty": 1,
    "minLevel": 1,
    "consumable": false,
    "actions": [
      {
        "id": "kit_aed_apply",
        "label": "Apply",
        "style": "primary",
        "aliases": [
          "aed",
          "defib",
          "defibrillator",
          "shock",
          "pads"
        ]
      },
      {
        "id": "kit_aed_remove",
        "label": "Remove",
        "style": "secondary",
        "isRemove": true,
        "aliases": [
          "remove aed",
          "remove pads"
        ]
      }
    ]
  },
  {
    "id": "kit_opa",
    "cat": "Oxygen & Airway",
    "name": "Oropharyngeal Airway (OPA) Kit",
    "qty": 1,
    "minLevel": 3,
    "consumable": false,
    "actions": [
      {
        "id": "kit_opa_insert",
        "label": "Insert",
        "style": "primary",
        "aliases": [
          "opa",
          "oral airway",
          "insert opa",
          "oropharyngeal airway"
        ]
      },
      {
        "id": "kit_opa_remove",
        "label": "Remove",
        "style": "secondary",
        "aliases": [
          "remove opa",
          "pull opa",
          "take out opa",
          "remove oral airway"
        ],
        "isRemove": true
      }
    ]
  },
  {
    "id": "kit_suction",
    "cat": "Oxygen & Airway",
    "name": "Portable Suction Unit",
    "qty": 1,
    "minLevel": 3,
    "consumable": false,
    "actions": [
      {
        "id": "kit_suction_use",
        "label": "Suction",
        "style": "primary",
        "aliases": [
          "suction",
          "suction airway",
          "vomit",
          "secretions"
        ]
      }
    ]
  },
  {
    "id": "kit_tourniquet",
    "cat": "Bleeding & Wound Care",
    "name": "Arterial Bleed Tourniquet",
    "qty": 2,
    "minLevel": 1,
    "consumable": true,
    "actions": [
      {
        "id": "kit_tq_apply",
        "label": "Apply",
        "style": "primary",
        "aliases": [
          "tourniquet",
          "tq",
          "cat tourniquet",
          "arterial",
          "crush"
        ]
      },
      {
        "id": "kit_tq_remove",
        "label": "Remove",
        "style": "secondary",
        "isRemove": true,
        "aliases": [
          "remove tourniquet",
          "loosen tourniquet"
        ]
      }
    ]
  },
  {
    "id": "kit_ab_pad",
    "cat": "Bleeding & Wound Care",
    "name": "Abdominal Pad (5\" x 9\")",
    "qty": 2,
    "minLevel": 2,
    "consumable": true,
    "actions": [
      {
        "id": "kit_ab_pad_use",
        "label": "Use",
        "style": "primary",
        "aliases": [
          "abdominal pad",
          "ab pad",
          "pad",
          "dressing",
          "bleed pad"
        ]
      }
    ]
  },
  {
    "id": "kit_comp_4",
    "cat": "Bleeding & Wound Care",
    "name": "Compress Dressing (4\" x 4\")",
    "qty": 2,
    "minLevel": 1,
    "consumable": true,
    "actions": [
      {
        "id": "kit_comp_4_use",
        "label": "Use",
        "style": "primary",
        "aliases": [
          "compress",
          "pressure dressing",
          "4x4 compress",
          "dressing"
        ]
      }
    ]
  },
  {
    "id": "kit_comp_6",
    "cat": "Bleeding & Wound Care",
    "name": "Compress Dressing (6\" x 6\")",
    "qty": 2,
    "minLevel": 1,
    "consumable": true,
    "actions": [
      {
        "id": "kit_comp_6_use",
        "label": "Use",
        "style": "primary",
        "aliases": [
          "compress",
          "pressure dressing",
          "6x6 compress",
          "dressing"
        ]
      }
    ]
  },
  {
    "id": "kit_gauze_3",
    "cat": "Bleeding & Wound Care",
    "name": "Sterile Gauze Pad (3\" x 3\")",
    "qty": 24,
    "minLevel": 1,
    "consumable": true,
    "actions": [
      {
        "id": "kit_gauze_3_use",
        "label": "Use",
        "style": "primary",
        "aliases": [
          "gauze",
          "3x3 gauze",
          "sterile gauze"
        ]
      }
    ]
  },
  {
    "id": "kit_gauze_4",
    "cat": "Bleeding & Wound Care",
    "name": "Sterile Gauze Pad (4\" x 4\")",
    "qty": 12,
    "minLevel": 1,
    "consumable": true,
    "actions": [
      {
        "id": "kit_gauze_4_use",
        "label": "Use",
        "style": "primary",
        "aliases": [
          "gauze",
          "4x4 gauze",
          "sterile gauze"
        ]
      }
    ]
  },
  {
    "id": "kit_non_adh",
    "cat": "Bleeding & Wound Care",
    "name": "Non-Adherent Dressing (2\" x 3\")",
    "qty": 8,
    "minLevel": 2,
    "consumable": true,
    "actions": [
      {
        "id": "kit_non_adh_use",
        "label": "Use",
        "style": "primary",
        "aliases": [
          "non-adherent",
          "burn dressing",
          "telfa"
        ]
      }
    ]
  },
  {
    "id": "kit_roll_2",
    "cat": "Bleeding & Wound Care",
    "name": "Conforming Stretch Bandage (2\" roll)",
    "qty": 2,
    "minLevel": 1,
    "consumable": true,
    "actions": [
      {
        "id": "kit_roll_2_wrap",
        "label": "Wrap",
        "style": "primary",
        "aliases": [
          "bandage",
          "wrap",
          "roller bandage",
          "dress wound",
          "2 inch"
        ]
      }
    ]
  },
  {
    "id": "kit_roll_3",
    "cat": "Bleeding & Wound Care",
    "name": "Conforming Stretch Bandage (3\" roll)",
    "qty": 2,
    "minLevel": 1,
    "consumable": true,
    "actions": [
      {
        "id": "kit_roll_3_wrap",
        "label": "Wrap",
        "style": "primary",
        "aliases": [
          "bandage",
          "wrap",
          "roller bandage",
          "dress wound",
          "3 inch"
        ]
      }
    ]
  },
  {
    "id": "kit_tape",
    "cat": "Bleeding & Wound Care",
    "name": "Adhesive Tape (1\" roll)",
    "qty": 2,
    "minLevel": 1,
    "consumable": true,
    "actions": [
      {
        "id": "kit_tape_use",
        "label": "Use",
        "style": "primary",
        "aliases": [
          "tape",
          "medical tape",
          "secure dressing"
        ]
      }
    ]
  },
  {
    "id": "kit_eye_pad",
    "cat": "Bleeding & Wound Care",
    "name": "Eye Dressing Pad & Shield Set",
    "qty": 2,
    "minLevel": 2,
    "consumable": true,
    "actions": [
      {
        "id": "kit_eye_pad_apply",
        "label": "Apply",
        "style": "primary",
        "aliases": [
          "eye pad",
          "eye shield",
          "eye dressing"
        ]
      },
      {
        "id": "kit_eye_pad_remove",
        "label": "Remove",
        "style": "secondary",
        "isRemove": true,
        "aliases": [
          "remove eye pad",
          "remove eye shield"
        ]
      }
    ]
  },
  {
    "id": "kit_shears",
    "cat": "Bleeding & Wound Care",
    "name": "Trauma Shears / Bandage Scissors",
    "qty": 1,
    "minLevel": 1,
    "consumable": false,
    "actions": [
      {
        "id": "kit_shears_cut",
        "label": "Cut",
        "style": "primary",
        "aliases": [
          "shears",
          "scissors",
          "cut",
          "expose",
          "cut and expose",
          "coveralls"
        ]
      }
    ]
  },
  {
    "id": "kit_splint",
    "cat": "Splinting & Spinal",
    "name": "Padded Malleable Splint",
    "qty": 1,
    "minLevel": 2,
    "consumable": true,
    "actions": [
      {
        "id": "kit_splint_apply",
        "label": "Apply",
        "style": "primary",
        "aliases": [
          "splint",
          "sam splint",
          "immobilize limb",
          "fracture"
        ]
      },
      {
        "id": "kit_splint_remove",
        "label": "Remove",
        "style": "secondary",
        "isRemove": true,
        "aliases": [
          "remove splint",
          "take off splint"
        ]
      }
    ]
  },
  {
    "id": "kit_triangular",
    "cat": "Splinting & Spinal",
    "name": "Triangular Bandage",
    "qty": 4,
    "minLevel": 1,
    "consumable": true,
    "actions": [
      {
        "id": "kit_tri_use",
        "label": "Use",
        "style": "primary",
        "aliases": [
          "triangular bandage",
          "sling",
          "tie splint"
        ]
      }
    ]
  },
  {
    "id": "kit_elastic",
    "cat": "Splinting & Spinal",
    "name": "Elastic Support Bandage (3\")",
    "qty": 2,
    "minLevel": 2,
    "consumable": true,
    "actions": [
      {
        "id": "kit_elastic_wrap",
        "label": "Wrap",
        "style": "primary",
        "aliases": [
          "elastic bandage",
          "tensor",
          "compression wrap"
        ]
      }
    ]
  },
  {
    "id": "kit_cold_pack",
    "cat": "Splinting & Spinal",
    "name": "Instant Cold Pack",
    "qty": 2,
    "minLevel": 2,
    "consumable": true,
    "actions": [
      {
        "id": "kit_cold_apply",
        "label": "Apply",
        "style": "primary",
        "aliases": [
          "cold pack",
          "ice pack",
          "swelling"
        ]
      },
      {
        "id": "kit_cold_remove",
        "label": "Remove",
        "style": "secondary",
        "isRemove": true,
        "aliases": [
          "remove cold pack",
          "remove ice pack"
        ]
      }
    ]
  },
  {
    "id": "kit_collar",
    "cat": "Splinting & Spinal",
    "name": "Adjustable Cervical Collar",
    "qty": 1,
    "minLevel": 3,
    "consumable": true,
    "actions": [
      {
        "id": "kit_collar_apply",
        "label": "Apply",
        "style": "primary",
        "aliases": [
          "collar",
          "c-collar",
          "cervical collar",
          "neck brace"
        ]
      },
      {
        "id": "kit_collar_remove",
        "label": "Remove",
        "style": "secondary",
        "isRemove": true,
        "aliases": [
          "remove collar",
          "take off collar",
          "remove c-collar"
        ]
      }
    ]
  },
  {
    "id": "kit_glucose",
    "cat": "Medical & Diagnostics",
    "name": "Oral Glucose",
    "qty": 2,
    "minLevel": 2,
    "consumable": true,
    "actions": [
      {
        "id": "kit_glucose_give",
        "label": "Give",
        "style": "primary",
        "aliases": [
          "glucose",
          "oral glucose",
          "sugar",
          "diabetic",
          "hypoglycemia",
          "dex4"
        ]
      }
    ]
  },
  {
    "id": "kit_naloxone",
    "cat": "Medical & Diagnostics",
    "name": "Naloxone Nasal Spray (Narcan)",
    "qty": 2,
    "minLevel": 1,
    "consumable": true,
    "actions": [
      {
        "id": "kit_naloxone_give",
        "label": "Administer",
        "style": "primary",
        "aliases": [
          "naloxone",
          "narcan",
          "opioid",
          "overdose",
          "fentanyl",
          "nasal spray"
        ]
      }
    ]
  },
  {
    "id": "kit_epipen",
    "cat": "Medical & Diagnostics",
    "name": "Epinephrine Auto-Injector",
    "qty": 2,
    "minLevel": 1,
    "consumable": true,
    "actions": [
      {
        "id": "kit_epipen_give",
        "label": "Administer",
        "style": "primary",
        "aliases": [
          "epipen",
          "epinephrine",
          "auto-injector",
          "autoinjector",
          "anaphylaxis",
          "allergic reaction",
          "bee sting"
        ]
      }
    ]
  },
  {
    "id": "kit_penlight",
    "cat": "Medical & Diagnostics",
    "name": "Penlight",
    "qty": 1,
    "minLevel": 3,
    "consumable": false,
    "actions": [
      {
        "id": "kit_penlight_check",
        "label": "Check",
        "style": "primary",
        "aliases": [
          "penlight",
          "pupils",
          "pearl",
          "eyes"
        ]
      }
    ]
  },
  {
    "id": "kit_antiseptic",
    "cat": "Medical & Diagnostics",
    "name": "Antiseptic Cleansing Towelette",
    "qty": 50,
    "minLevel": 1,
    "consumable": true,
    "actions": [
      {
        "id": "kit_antiseptic_use",
        "label": "Use",
        "style": "primary",
        "aliases": [
          "antiseptic",
          "wipe",
          "clean wound"
        ]
      }
    ]
  },
  {
    "id": "kit_hand_wipe",
    "cat": "Medical & Diagnostics",
    "name": "Hand Cleansing Towelette",
    "qty": 12,
    "minLevel": 1,
    "consumable": true,
    "actions": [
      {
        "id": "kit_hand_wipe_use",
        "label": "Use",
        "style": "primary",
        "aliases": [
          "hand wipe",
          "clean hands"
        ]
      }
    ]
  },
  {
    "id": "kit_bandaids",
    "cat": "Medical & Diagnostics",
    "name": "Assorted Adhesive Bandages",
    "qty": 50,
    "minLevel": 1,
    "consumable": true,
    "actions": [
      {
        "id": "kit_bandaid_apply",
        "label": "Apply",
        "style": "primary",
        "aliases": [
          "bandaid",
          "adhesive bandage",
          "minor cut"
        ]
      }
    ]
  },
  {
    "id": "kit_forceps",
    "cat": "Medical & Diagnostics",
    "name": "Splinter Forceps",
    "qty": 1,
    "minLevel": 1,
    "consumable": false,
    "actions": [
      {
        "id": "kit_forceps_use",
        "label": "Use",
        "style": "primary",
        "aliases": [
          "forceps",
          "tweezers",
          "splinter"
        ]
      }
    ]
  },
  {
    "id": "kit_emerg_blanket",
    "cat": "More",
    "name": "Emergency Blanket",
    "qty": 2,
    "minLevel": 1,
    "consumable": true,
    "actions": [
      {
        "id": "kit_emerg_blanket_cover",
        "label": "Cover",
        "style": "primary",
        "aliases": [
          "emergency blanket",
          "foil blanket",
          "mylar",
          "blanket",
          "boa",
          "warm"
        ]
      },
      {
        "id": "kit_emerg_blanket_remove",
        "label": "Remove",
        "style": "secondary",
        "isRemove": true,
        "aliases": [
          "remove emergency blanket",
          "remove blanket"
        ]
      }
    ]
  },
  {
    "id": "kit_wool_blanket",
    "cat": "More",
    "name": "Wool Blanket",
    "qty": 2,
    "minLevel": 1,
    "consumable": true,
    "actions": [
      {
        "id": "kit_wool_cover",
        "label": "Cover",
        "style": "primary",
        "aliases": [
          "wool blanket",
          "blanket",
          "cover",
          "boa",
          "keep warm",
          "shock"
        ]
      },
      {
        "id": "kit_wool_pillow",
        "label": "Pillow",
        "style": "secondary",
        "aliases": [
          "pillow",
          "blanket as pillow",
          "head comfort",
          "wool pillow"
        ]
      },
      {
        "id": "kit_wool_remove",
        "label": "Remove",
        "style": "secondary",
        "isRemove": true,
        "aliases": [
          "remove wool blanket",
          "remove blanket",
          "remove pillow"
        ]
      }
    ]
  }
];
