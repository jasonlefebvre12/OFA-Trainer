// WorkSafeBC OFA & Mine Rescue — Scenarios Pack 2 (Scenarios 21–30)
// Features randomized events, seizure stand-clear, COPD O2 titration, Golden Hour stroke, packaged vomit, and mild-to-RTC escalations.

window.SCENARIOS = (window.SCENARIOS || []).concat([
  {
    "id": "s21_seizure",
    "title": "21. Shop Tool Crib \u2014 Sudden Collapse & Seizure",
    "category": "Medical / Neurological (Seizure)",
    "defaultPosition": "supine",
    "dispatch": "Main shop tool crib: a parts technician slumped to the rubber mat beside the counter, staring blankly and twitching.",
    "patientCount": "1 patient on the rubber mat. 2 coworkers are standing beside a rolling tool cart.",
    "moiClue": "Witnessed slump from standing onto a rubber anti-fatigue mat; no fall from height or head impact.",
    "whatHappened": "Coworker: \"He said he smelled something weird and felt dizzy, then dropped onto the rubber mat. He didn't hit the bench\u2014he's just staring blankly and his right arm is starting to jerk.\"",
    "cSpineRequired": false,
    "cSpineReason": "Medical seizure/collapse onto a flat rubber mat without significant fall or blunt trauma.",
    "locType": "semi",
    "isCardiacArrest": false,
    "needsAirway": true,
    "claustrophobic": false,
    "bleedType": "none",
    "expectedTransport": "load_and_go",
    "emsEtaMinutes": 32,
    "medicAlert": "Medical alert necklace: Epilepsy \u2014 Seizure Disorder.",
    "randomEvents": [
      {
        "type": "seizure",
        "minTurn": 2,
        "maxTurn": 4,
        "chance": 1.0,
        "message": "The patient's body stiffens and breaks into a full tonic-clonic seizure! Violent convulsions shake the floor \u2014 do NOT restrain them or put anything in their mouth. Call 'Advise stand clear of patient' and clear hazards!"
      }
    ],
    "gases": {
      "suspected": [
        "None (ventilated shop tool crib)"
      ],
      "readings": {
        "O2": "20.9%",
        "CO": "0 ppm",
        "H2S": "0 ppm",
        "LEL": "0%"
      },
      "summary": "Indoor tool crib; move rolling cart and sharp tools back so the patient cannot strike them."
    },
    "sds": {
      "productName": "No Chemical Hazard (Tonic-Clonic Seizure)",
      "unNumber": "N/A",
      "hazards": "Secondary head/limb trauma during convulsions, post-ictal airway obstruction, hypoxia.",
      "ppeRequired": "Standard medical PPE.",
      "firstAid": "Call 'Advise stand clear of patient', release all holds (including C-spine), clear nearby hazards, time the seizure, never put anything in the mouth. Once convulsions stop, roll to recovery position, reassess ABCs, give O2 if hypoxic, and transport (RTC).",
      "notes": "Monitor closely for repeat seizures (status epilepticus) or post-ictal vomiting."
    },
    "vitals": {
      "hr": 114,
      "spo2": 93,
      "rr": 22,
      "bp": "136/84",
      "skin": "Pale, cool, clammy",
      "pupils": "4mm PEARL",
      "temp": "36.7 C",
      "trend": {
        "hrDelta": 3,
        "spo2Delta": -2,
        "rrDelta": 1
      }
    },
    "rbsFindings": "No external bleeding or fractures. Mild saliva at the corner of the mouth.",
    "inspectZones": {
      "head": "Dazed/post-ictal gaze; palpation reveals a 2 cm oozing laceration above the right temple from clipping a pallet edge during convulsions.",
      "neck": "Trachea midline; MedicAlert necklace visible.",
      "chest": "Rapid, somewhat noisy breathing post-seizure.",
      "abdomen": "Soft, non-tender.",
      "back": "Unremarkable.",
      "arms": "No fractures; radial pulse strong and rapid.",
      "legs": "Unremarkable."
    },
    "questions": {
      "orientation": "Patient mumbles groggily: \"Wha... what happened... my head feels foggy...\"",
      "pain": "Patient: \"Just sore muscles... bit my tongue a little...\"",
      "sample": "Coworker: \"He has epilepsy\u2014forgot his morning dose today, I think.\"",
      "neuro": "Patient: \"No neck pain... just really tired.\"",
      "o2Explain": "Patient nods slowly for oxygen."
    },
    "meds": {
      "hasMeds": false,
      "medType": "",
      "glucoseIndicated": false,
      "response": "No oral medications during or immediately after a seizure."
    },
    "hiddenHtt": {
      "zone": "head",
      "title": "2 cm oozing laceration above right temple",
      "treatActions": [
        "kit_gauze_3_use",
        "kit_gauze_4_use",
        "kit_comp_4_use",
        "kit_bandaid_apply",
        "kit_roll_2_wrap"
      ],
      "note": "Head-to-Toe revealed a small temple laceration sustained during the seizure \u2014 clean and dress once post-ictal airway is secured."
    }
  },
  {
    "id": "s22_stroke_golden_hour",
    "title": "22. Haul Road Scalehouse \u2014 Acute Stroke (Golden Hour)",
    "category": "Medical / Neurological (Stroke)",
    "defaultPosition": "seated",
    "dispatch": "Main gate scalehouse: 58-year-old dispatch clerk is sitting in an office chair, slurring words and unable to lift their left arm.",
    "patientCount": "1 patient in the scalehouse. 1 security officer is on scene.",
    "moiClue": "Sudden onset neurological deficit 15 minutes ago while seated at the desk; no fall or trauma.",
    "whatHappened": "Security Officer: \"About 15 minutes ago he tried to answer the radio and his words came out garbled. The left side of his face drooped and he dropped his pen.\"",
    "cSpineRequired": false,
    "cSpineReason": "Non-traumatic acute medical stroke (CVA) while seated.",
    "locType": "conscious",
    "isCardiacArrest": false,
    "needsAirway": false,
    "claustrophobic": false,
    "bleedType": "none",
    "expectedTransport": "load_and_go",
    "goldenHour": true,
    "emsEtaMinutes": 46,
    "randomEvents": [
      {
        "type": "vomit",
        "minTurn": 6,
        "maxTurn": 10,
        "chance": 0.45,
        "message": "The patient suddenly gags and vomits! Protect the airway immediately \u2014 roll onto their side and clear/suction!"
      }
    ],
    "gases": {
      "suspected": [
        "None (climate-controlled scalehouse)"
      ],
      "readings": {
        "O2": "20.9%",
        "CO": "0 ppm",
        "H2S": "0 ppm",
        "LEL": "0%"
      },
      "summary": "Indoor office; clear access for stretcher and ETV."
    },
    "sds": {
      "productName": "No Chemical Hazard (Acute Stroke \u2014 Golden Hour)",
      "unNumber": "N/A",
      "hazards": "Time-critical brain ischemia/hemorrhage; risk of airway compromise or rapid decline.",
      "ppeRequired": "Standard medical PPE.",
      "firstAid": "Perform FAST exam, note exact 'last seen normal' time (15 min ago), keep head slightly elevated if conscious, give O2 only if hypoxic (<94%), do NOT give ASA or anything by mouth, activate MERP/STARS, and drive ETV to rendezvous with ambulance.",
      "notes": "Time is brain \u2014 document exact onset time for EMS/hospital stroke team."
    },
    "vitals": {
      "hr": 88,
      "spo2": 96,
      "rr": 18,
      "bp": "178/102",
      "skin": "Warm, dry, slightly pale",
      "pupils": "4mm PEARL",
      "temp": "36.6 C",
      "trend": {
        "hrDelta": 2,
        "spo2Delta": -1,
        "rrDelta": 0
      }
    },
    "rbsFindings": "No bleeding or trauma. Pronounced left-sided facial droop and flaccid left arm.",
    "inspectZones": {
      "head": "Left-sided facial droop; unequal smile.",
      "neck": "No trauma; trachea midline.",
      "chest": "Clear, equal chest rise.",
      "abdomen": "Soft, non-tender.",
      "back": "Unremarkable.",
      "arms": "Left arm drifts down immediately when raised; right grip strong. A MedicAlert bracelet on the left wrist reads: 'Atrial Fibrillation \u2014 On Blood Thinners (Warfarin)' (critical for hospital stroke team).",
      "legs": "Left leg feels heavy and weak."
    },
    "questions": {
      "orientation": "Patient (slurred): \"I'm... Ron... scale... house... can't move my left hand...\"",
      "pain": "Patient (slurred): \"No chest pain... mild headache...\"",
      "sample": "Security Officer: \"Takes blood pressure pills, no allergies. Last seen completely normal 15 minutes ago.\"",
      "neuro": "Patient (slurred): \"Left side... totally numb...\"",
      "o2Explain": "Patient nods slowly."
    },
    "meds": {
      "hasMeds": false,
      "medType": "",
      "glucoseIndicated": false,
      "response": "Do NOT give ASA or oral medications to a suspected stroke patient."
    },
    "hiddenHtt": {
      "zone": "arms",
      "title": "MedicAlert bracelet: On Blood Thinners (Warfarin)",
      "treatActions": [
        "check_medicalert",
        "acr_fast",
        "call_stars",
        "handover_ems"
      ],
      "note": "Head-to-Toe on the arms revealed a MedicAlert bracelet for blood thinners (Warfarin) \u2014 verify MedicAlert/FAST and relay immediately to STARS/EMS."
    }
  },
  {
    "id": "s23_copd_exacerbation",
    "title": "23. Warehouse \u2014 Severe COPD Flare-Up",
    "category": "Medical / Respiratory (COPD)",
    "defaultPosition": "seated",
    "dispatch": "Main warehouse receiving desk: 63-year-old shipper is tripodding over a pallet, wheezing and gasping for air.",
    "patientCount": "1 patient. 1 warehouse coworker is standing by.",
    "moiClue": "Gradual onset severe shortness of breath after walking through cold dusty air; long history of COPD (emphysema).",
    "whatHappened": "Coworker: \"He walked back from the cold yard and couldn't catch his breath. He has bad COPD and already used his rescue puffer twice with no relief.\"",
    "cSpineRequired": false,
    "cSpineReason": "Medical respiratory emergency (COPD exacerbation); no trauma.",
    "locType": "conscious",
    "isCardiacArrest": false,
    "isCopd": true,
    "needsAirway": false,
    "claustrophobic": true,
    "bleedType": "none",
    "expectedTransport": "load_and_go",
    "emsEtaMinutes": 34,
    "gases": {
      "suspected": [
        "None (indoor warehouse)"
      ],
      "readings": {
        "O2": "20.9%",
        "CO": "0 ppm",
        "H2S": "0 ppm",
        "LEL": "0%"
      },
      "summary": "Warehouse bay is clear; bay door closed to block cold air."
    },
    "sds": {
      "productName": "No Chemical Hazard (COPD Exacerbation)",
      "unNumber": "N/A",
      "hazards": "Hypoxia, respiratory fatigue, CO2 retention if over-oxygenated.",
      "ppeRequired": "Standard medical PPE.",
      "firstAid": "Keep upright in position of comfort, administer supplemental O2 and monitor breathing closely \u2014 if high flow (10\u201315 LPM) slows respiratory drive, titrate down to nasal cannula (3\u20135 LPM) rather than shutting O2 off. Rapid transport (RTC).",
      "notes": "Per WCMR Manual Ch. 9: Never stop oxygen therapy once started on a COPD patient; reduce flow rate if needed."
    },
    "vitals": {
      "hr": 116,
      "spo2": 87,
      "rr": 26,
      "bp": "146/88",
      "skin": "Pale, cool, clammy",
      "pupils": "3mm PEARL",
      "temp": "36.8 C",
      "trend": {
        "hrDelta": 3,
        "spo2Delta": -2,
        "rrDelta": 1
      }
    },
    "rbsFindings": "No bleeding or trauma. Barrel-chested, pursed-lip breathing, audible expiratory wheezes.",
    "inspectZones": {
      "head": "Anxious, pursed-lip breathing, slightly dusky lips.",
      "neck": "Accessory neck muscles working hard; trachea midline.",
      "chest": "Barrel chest, audible wheezing, prolonged expiration.",
      "abdomen": "Soft.",
      "back": "Unremarkable.",
      "arms": "Mildly dusky nail beds; rapid radial pulse.",
      "legs": "Mild ankle swelling bilaterally."
    },
    "questions": {
      "orientation": "Patient (2-word bursts): \"Art... warehouse... can't... breathe...\"",
      "pain": "Patient: \"Tight... chest... no... stabbing...\"",
      "sample": "Patient: \"Severe... COPD... used... Ventolin... twice...\"",
      "neuro": "Patient shakes head no for neck/back pain.",
      "o2Explain": "Patient: \"Need... air... nose... tubes... mask... too tight...\""
    },
    "meds": {
      "hasMeds": true,
      "medType": "inhaler",
      "glucoseIndicated": false,
      "response": "Patient already took maximum Ventolin doses before arrival; focus on titrated O2 (nasal cannula 3\u20135 LPM) and rapid transport."
    }
  },
  {
    "id": "s24_off_the_rails_abdomen",
    "title": "24. Fuel Bay \u2014 Mild Bump Gone Off the Rails",
    "category": "Escalating Trauma / Internal Bleed",
    "defaultPosition": "seated",
    "dispatch": "Fuel island: lube tech is sitting on a curb holding his left side after slipping and bumping his left ribs/abdomen on a steel bollard.",
    "patientCount": "1 patient. 1 fuel truck driver is standing by.",
    "moiClue": "Slipped on icy concrete and struck left upper abdomen/lower ribs against a steel bollard at walking speed.",
    "whatHappened": "Patient: \"I just slipped on some ice and caught the steel post right under my left ribs. Knocked the wind out of me, I'll probably be fine in a minute.\"",
    "cSpineRequired": false,
    "cSpineReason": "Low-speed slip with localized left upper quadrant impact; no head or neck strike.",
    "locType": "conscious",
    "isCardiacArrest": false,
    "needsAirway": false,
    "claustrophobic": false,
    "bleedType": "none",
    "expectedTransport": "return_to_work",
    "emsEtaMinutes": 38,
    "randomEvents": [
      {
        "type": "escalate_rtc",
        "minTurn": 4,
        "maxTurn": 7,
        "chance": 1.0,
        "newTransport": "load_and_go",
        "hr": 134,
        "rr": 28,
        "spo2": 91,
        "skin": "Pale, cool, clammy",
        "message": "OFF THE RAILS: Suddenly the patient turns pale, cool, and clammy, slumping sideways! \"Whoa... my stomach is cramping hard and my left shoulder hurts... I'm gonna pass out!\" Rapidly developing internal hemorrhage (suspected splenic rupture) \u2014 upgrade immediately to Rapid Transport Category (RTC)!"
      }
    ],
    "gases": {
      "suspected": [
        "Diesel vapour (trace at fuel island)"
      ],
      "readings": {
        "O2": "20.9%",
        "CO": "0 ppm",
        "H2S": "0 ppm",
        "LEL": "0%"
      },
      "summary": "Outdoor fuel island; icy patch near bollard \u2014 watch footing."
    },
    "sds": {
      "productName": "No Chemical Exposure (Suspected Delayed Splenic Rupture)",
      "unNumber": "N/A",
      "hazards": "Rapid hypovolemic shock from occult internal abdominal bleeding.",
      "ppeRequired": "Standard medical PPE.",
      "firstAid": "Reassess vitals frequently; once shock signs appear, lay supine, apply high-flow O2, keep warm with blanket, activate MERP/STARS, and upgrade to RTC / ETV rendezvous.",
      "notes": "Kehr's sign (referred left shoulder pain) + LUQ rigidity = classic internal splenic bleed."
    },
    "vitals": {
      "hr": 84,
      "spo2": 98,
      "rr": 16,
      "bp": "124/78",
      "skin": "Warm, dry, normal",
      "pupils": "3mm PEARL",
      "temp": "36.6 C",
      "trend": {
        "hrDelta": 5,
        "spo2Delta": -1,
        "rrDelta": 2
      }
    },
    "rbsFindings": "No external bleeding. Mild tenderness over left lower ribs/LUQ that worsens sharply if internal bleed escalates.",
    "inspectZones": {
      "head": "Initially normal; becomes pale and anxious on escalation.",
      "neck": "Normal.",
      "chest": "Tenderness over left lower ribs 9\u201310.",
      "abdomen": "Left upper quadrant tender and progressively rigid/guarding.",
      "back": "Unremarkable.",
      "arms": "Radial pulse initially strong; becomes rapid and thready on escalation.",
      "legs": "Unremarkable."
    },
    "questions": {
      "orientation": "Patient: \"I'm Devin, fuel bay... felt fine a second ago...\"",
      "pain": "Patient: \"Deep aching under my left ribs, starting to shoot up into my left shoulder tip.\"",
      "sample": "Patient: \"No allergies, no meds, healthy.\"",
      "neuro": "Patient: \"No neck or back pain.\"",
      "o2Explain": "Patient: \"Yeah, oxygen sounds good.\""
    },
    "meds": {
      "hasMeds": false,
      "medType": "",
      "glucoseIndicated": false,
      "response": "No medications; treat for internal hemorrhage/shock and rapid transport."
    }
  },
  {
    "id": "s25_hypothermia",
    "title": "25. North Pit Bench \u2014 Moderate Hypothermia",
    "category": "Environmental / Cold Stress",
    "defaultPosition": "seated",
    "dispatch": "Upper north pit bench (-22\u00b0C with windchill -34\u00b0C): a surveyor whose snowmobile broke down 3 hours ago is huddled behind a rock berm, shivering violently and slurring speech.",
    "patientCount": "1 patient. 1 pit supervisor just located him in a heated pickup.",
    "moiClue": "Prolonged 3-hour cold/wind exposure in wet snow boots and damp coveralls; no fall or impact trauma.",
    "whatHappened": "Supervisor: \"His radio battery died in the cold and he tried walking out through waist-deep snow. He's soaked to the knees, stumbling, and barely making sense.\"",
    "cSpineRequired": false,
    "cSpineReason": "Environmental cold exposure without fall or impact trauma.",
    "locType": "semi",
    "isCardiacArrest": false,
    "needsAirway": false,
    "claustrophobic": false,
    "bleedType": "none",
    "expectedTransport": "load_and_go",
    "emsEtaMinutes": 40,
    "gases": {
      "suspected": [
        "None (open pit bench)"
      ],
      "readings": {
        "O2": "20.9%",
        "CO": "0 ppm",
        "H2S": "0 ppm",
        "LEL": "0%"
      },
      "summary": "Extreme cold/windchill hazard (-34\u00b0C); get patient out of the wind immediately."
    },
    "sds": {
      "productName": "Environmental Cold Stress (Moderate Hypothermia)",
      "unNumber": "N/A",
      "hazards": "Core temp ~33\u00b0C; cardiac irritability (rough handling can trigger VF), frostbite to extremities.",
      "ppeRequired": "Cold-weather PPE + medical gloves.",
      "firstAid": "Handle gently (avoid rough movement), shelter from wind, remove/cut wet outer layers if sheltered, wrap in wool + emergency blankets (protect head/neck/chest/groin), warm O2 if available, RTC.",
      "notes": "Do NOT rub frostbitten skin or give hot drinks to a drowsy/slurring patient."
    },
    "vitals": {
      "hr": 58,
      "spo2": 93,
      "rr": 12,
      "bp": "104/66",
      "skin": "Pale, cool, clammy",
      "pupils": "4mm, sluggish",
      "temp": "33.2 C",
      "trend": {
        "hrDelta": -2,
        "spo2Delta": -1,
        "rrDelta": -1
      }
    },
    "rbsFindings": "No external bleeding or fractures. Violent shivering, stiff clumsy hands, wet pants/boots.",
    "inspectZones": {
      "head": "Pale cheeks with white, waxy frostnip on the tip of the nose and outer earlobes; sluggish speech.",
      "neck": "Cold; carotid pulse slow and regular.",
      "chest": "Slow, deep respirations.",
      "abdomen": "Cold to touch.",
      "back": "Unremarkable.",
      "arms": "Fingers numb and stiff; weak radial pulses.",
      "legs": "Boots and lower pant legs soaked and freezing."
    },
    "questions": {
      "orientation": "Patient (slurred): \"I'm... Ben... think I'm... by the shop... so cold...\"",
      "pain": "Patient: \"Can't feel... my toes or fingers...\"",
      "sample": "Supervisor: \"Healthy guy, no allergies, no meds.\"",
      "neuro": "Patient: \"Didn't fall... just freezing...\"",
      "o2Explain": "Patient nods sluggishly."
    },
    "meds": {
      "hasMeds": false,
      "medType": "",
      "glucoseIndicated": false,
      "response": "No oral fluids or meds while semi-conscious/slurring."
    },
    "hiddenHtt": {
      "zone": "head",
      "title": "White waxy frostnip on nose tip & earlobes",
      "treatActions": [
        "kit_wool_cover",
        "kit_emerg_blanket_cover",
        "kit_gauze_4_use",
        "kit_non_adh_use"
      ],
      "note": "Head-to-Toe revealed frostnip on the nose and ears \u2014 shelter from wind and warm gently/passively (never rub frostbitten tissue)."
    }
  },
  {
    "id": "s26_comp_packaged_vomit",
    "title": "26. Crusher Tunnel \u2014 Comp Challenge (Packaged Vomit)",
    "category": "Spinal Trauma / Comp-Level Airway",
    "defaultPosition": "supine",
    "dispatch": "Crusher reclaim tunnel: a conveyor mechanic fell 8 feet from a belt tensioning platform onto packed gravel.",
    "patientCount": "1 patient supine on gravel. 1 coworker is holding a flashlight.",
    "moiClue": "8-foot fall onto gravel with head strike (cracked hard hat) and midline cervical pain \u2014 full SMR required.",
    "whatHappened": "Coworker: \"His wrench slipped and he went straight backwards off the 8-foot platform onto the gravel. He was out cold for 20 seconds and now he's nauseous.\"",
    "cSpineRequired": true,
    "cSpineReason": "8-foot fall with brief loss of consciousness, cracked hard hat, and midline neck pain \u2014 full C-spine/SMR required.",
    "locType": "conscious",
    "isCardiacArrest": false,
    "needsAirway": true,
    "claustrophobic": false,
    "bleedType": "none",
    "expectedTransport": "collar_load_and_go",
    "emsEtaMinutes": 35,
    "randomEvents": [
      {
        "type": "vomit",
        "minTurn": 7,
        "maxTurn": 11,
        "chance": 1.0,
        "message": "COMP EVENT: The patient suddenly gags and begins vomiting! If packaged supine on the board, you MUST tilt/roll the packaged board as a unit onto its side, suction/clear the airway, and reassess ABCs!"
      }
    ],
    "gases": {
      "suspected": [
        "Coal Dust",
        "Methane (trace)"
      ],
      "readings": {
        "O2": "20.9%",
        "CO": "0 ppm",
        "H2S": "0 ppm",
        "LEL": "0%"
      },
      "summary": "Conveyor locked out; atmosphere clear; low lighting in tunnel."
    },
    "sds": {
      "productName": "No Chemical Hazard (Spinal Trauma + Concussion)",
      "unNumber": "N/A",
      "hazards": "Cervical spine instability, traumatic brain injury, high risk of sudden vomiting.",
      "ppeRequired": "Medical PPE, headlamp, 5-gas monitor.",
      "firstAid": "Hold manual inline C-spine, apply collar, package supine with SMR, keep suction ready. If vomiting occurs while packaged, tilt the entire board as a unit onto its side, suction/clear, and reassess ABCs.",
      "notes": "Classic Mine Rescue competition curveball \u2014 never unstrap a spinal patient to turn them if you can tilt the board as a unit."
    },
    "vitals": {
      "hr": 106,
      "spo2": 95,
      "rr": 20,
      "bp": "122/76",
      "skin": "Pale, cool, clammy",
      "pupils": "4mm PEARL",
      "temp": "36.5 C",
      "trend": {
        "hrDelta": 3,
        "spo2Delta": -1,
        "rrDelta": 1
      }
    },
    "rbsFindings": "No external bleeding. Midline cervical tenderness and mild nausea.",
    "inspectZones": {
      "head": "Small bump on occiput; hard hat cracked. Closer inspection reveals clear, straw-colored fluid (suspected CSF) trickling from the right ear canal with faint bruising behind the ear.",
      "neck": "Midline tenderness at C4\u2013C5; maintain strict C-spine.",
      "chest": "Clear, equal rise.",
      "abdomen": "Soft, mildly nauseous.",
      "back": "Bruising across upper shoulders.",
      "arms": "Intact; normal grip strength.",
      "legs": "Intact; normal sensation."
    },
    "questions": {
      "orientation": "Patient: \"I'm Lucas... reclaim tunnel... man, my stomach is turning...\"",
      "pain": "Patient: \"7 out of 10 ache in the back of my neck and pounding headache.\"",
      "sample": "Patient: \"No allergies, no meds, just ate lunch 30 minutes ago.\"",
      "neuro": "Patient: \"Midline neck pain, no tingling in hands or feet.\"",
      "o2Explain": "Patient: \"Okay, oxygen is fine.\""
    },
    "meds": {
      "hasMeds": false,
      "medType": "",
      "glucoseIndicated": false,
      "response": "No medications."
    },
    "hiddenHtt": {
      "zone": "head",
      "title": "Clear fluid (suspected CSF) from right ear \u2014 basal skull fracture sign",
      "treatActions": [
        "kit_gauze_3_use",
        "kit_gauze_4_use",
        "kit_non_adh_use",
        "call_stars"
      ],
      "note": "Head-to-Toe revealed clear fluid (suspected CSF) draining from the right ear \u2014 place loose sterile gauze over the ear to catch drainage (NEVER plug/pack the ear) and notify EMS/STARS."
    }
  },
  {
    "id": "s27_flail_chest",
    "title": "27. Heavy Shop \u2014 Flail Chest (Crane Hook Strike)",
    "category": "Major Chest Trauma",
    "defaultPosition": "seated",
    "dispatch": "Heavy shop bay 1: a rigger is leaning against a tire, clutching his right chest and gasping in severe pain after being struck by a swinging overhead crane block.",
    "patientCount": "1 patient. 1 crane operator is standing by.",
    "moiClue": "Blunt high-energy impact to the right lateral chest wall by a swinging 400 lb crane block.",
    "whatHappened": "Crane Operator: \"The sling snagged and the block swung straight into his right ribs. He didn't get knocked off his feet, just doubled over clutching his chest.\"",
    "cSpineRequired": false,
    "cSpineReason": "Isolated blunt lateral chest wall impact; worker remained upright and did not fall or strike head.",
    "locType": "conscious",
    "isCardiacArrest": false,
    "needsAirway": false,
    "claustrophobic": false,
    "bleedType": "none",
    "expectedTransport": "load_and_go",
    "emsEtaMinutes": 30,
    "randomEvents": [
      {
        "type": "escalate_rtc",
        "minTurn": 5,
        "maxTurn": 8,
        "chance": 0.5,
        "newTransport": "load_and_go",
        "hr": 136,
        "rr": 32,
        "spo2": 84,
        "skin": "Pale, cool, clammy",
        "message": "The patient's breathing deteriorates \u2014 lips turn noticeably dusky and chest pain spikes with every shallow gasp!"
      }
    ],
    "gases": {
      "suspected": [
        "None (open shop bay)"
      ],
      "readings": {
        "O2": "20.9%",
        "CO": "0 ppm",
        "H2S": "0 ppm",
        "LEL": "0%"
      },
      "summary": "Overhead crane power isolated and block lowered safely."
    },
    "sds": {
      "productName": "No Chemical Hazard (Flail Chest / Pulmonary Contusion)",
      "unNumber": "N/A",
      "hazards": "Paradoxical chest wall movement, severe hypoxia, underlying lung contusion/pneumothorax.",
      "ppeRequired": "Standard medical PPE.",
      "firstAid": "Position of comfort (semi-sitting/leaning slightly toward injured side), high-flow O2 (15 LPM NRB), gentle bulky pad support over flail segment (do NOT tightly tape/bind the chest), monitor for tension pneumothorax, RTC.",
      "notes": "TICS exam reveals obvious crepitus, instability, and paradoxical movement."
    },
    "vitals": {
      "hr": 126,
      "spo2": 86,
      "rr": 30,
      "bp": "106/68",
      "skin": "Pale, cool, clammy",
      "pupils": "4mm PEARL",
      "temp": "36.4 C",
      "trend": {
        "hrDelta": 4,
        "spo2Delta": -2,
        "rrDelta": 2
      }
    },
    "rbsFindings": "No external bleeding. Right lateral chest wall visibly sinks inward on inspiration (paradoxical flail segment) with palpable crepitus.",
    "inspectZones": {
      "head": "Pale, anxious, dusky lips.",
      "neck": "Trachea midline; no JVD yet.",
      "chest": "Right ribs 4\u20137 unstable with paradoxical movement (flail segment) and bony crepitus.",
      "abdomen": "Right upper quadrant shows faint bruising and localized tenderness/guarding on palpation \u2014 suspected underlying liver contusion from the crane block swing.",
      "back": "Unremarkable.",
      "arms": "Rapid, weak radial pulses.",
      "legs": "Unremarkable."
    },
    "questions": {
      "orientation": "Patient: \"I'm Matt... bay 1... can't take a deep breath!\"",
      "pain": "Patient: \"10 out of 10 grinding pain in my right ribs every time I breathe!\"",
      "sample": "Patient: \"No allergies, no meds, healthy.\"",
      "neuro": "Patient: \"No neck or back pain.\"",
      "o2Explain": "Patient: \"Yes, put the mask on now!\""
    },
    "meds": {
      "hasMeds": false,
      "medType": "",
      "glucoseIndicated": false,
      "response": "No medications; prioritize high-flow O2, gentle flail stabilization, and RTC."
    },
    "hiddenHtt": {
      "zone": "abdomen",
      "title": "Right upper quadrant tenderness/guarding (suspected liver injury)",
      "treatActions": [
        "acr_dirt",
        "kit_wool_cover",
        "kit_emerg_blanket_cover",
        "call_stars"
      ],
      "note": "Head-to-Toe revealed RUQ abdominal guarding/tenderness \u2014 perform a focused DIRT abdominal check, treat aggressively for internal shock, and alert STARS/EMS."
    }
  },
  {
    "id": "s28_chlorine_leak",
    "title": "28. Water Treatment Plant \u2014 Chlorine Gas Exposure",
    "category": "Toxic Gas / Chlorine (Cl2)",
    "defaultPosition": "seated",
    "dispatch": "Water treatment plant exterior pad: an operator staggered out of the chlorine room coughing violently with streaming eyes and chest tightness.",
    "patientCount": "1 patient on the upwind pad. 1 plant operator is upwind at the muster point.",
    "moiClue": "Chlorine cylinder valve packing leaked greenish-yellow gas inside the dosing room; operator evacuated upwind immediately.",
    "whatHappened": "Plant Operator: \"A greenish-yellow cloud hissed out of the Cl2 manifold and smelled like strong bleach. He ran straight out to the upwind pad coughing his lungs out.\"",
    "cSpineRequired": false,
    "cSpineReason": "Toxic gas inhalation without fall or blunt trauma.",
    "locType": "conscious",
    "isCardiacArrest": false,
    "needsAirway": false,
    "claustrophobic": false,
    "bleedType": "none",
    "expectedTransport": "load_and_go",
    "emsEtaMinutes": 36,
    "gases": {
      "suspected": [
        "Chlorine (Cl2 \u2014 Heavier than air, RD 2.49)"
      ],
      "readings": {
        "O2": "20.9% (upwind pad)",
        "CO": "0 ppm",
        "H2S": "0 ppm",
        "LEL": "0% (Cl2 22 ppm inside doorway)"
      },
      "summary": "Upwind pad is clear; Cl2 is heavy (RD 2.49) and hugs low areas. Do NOT enter room without SCBA and do NOT spray water on a chlorine leak."
    },
    "sds": {
      "productName": "Chlorine Gas (Cl2)",
      "unNumber": "UN 1017",
      "hazards": "Greenish-yellow, bleach odour, RD 2.49 (heavier than air). Severe corrosive eye/skin/lung irritant; 16\u201330 ppm causes chest pain, vomiting, and delayed pulmonary oedema. Do NOT apply water to a chlorine leak.",
      "ppeRequired": "Medical PPE upwind; SCBA mandatory inside hot zone.",
      "firstAid": "Keep upwind in fresh air, high-flow O2 (15 LPM NRB), flush eyes with copious saline/water if burning, monitor for delayed pulmonary oedema, RTC.",
      "notes": "Per WCMR Manual Ch. 5: Never apply water to a leaking chlorine cylinder (forms hydrochloric/hypochlorous acid)."
    },
    "vitals": {
      "hr": 122,
      "spo2": 89,
      "rr": 28,
      "bp": "138/88",
      "skin": "Pale, cool, clammy",
      "pupils": "3mm, eyes red and tearing",
      "temp": "36.6 C",
      "trend": {
        "hrDelta": 4,
        "spo2Delta": -2,
        "rrDelta": 2
      }
    },
    "rbsFindings": "No external bleeding. Harsh barking cough, red streaming eyes, audible wheezing.",
    "inspectZones": {
      "head": "Eyes red, tearing; coughing fits.",
      "neck": "Voice hoarse; trachea midline.",
      "chest": "Labored breathing, tight chest, wheezing.",
      "abdomen": "Mild nausea from coughing.",
      "back": "Unremarkable.",
      "arms": "Rapid radial pulse.",
      "legs": "Unremarkable."
    },
    "questions": {
      "orientation": "Patient: \"I'm Evan... water plant... feels like bleach in my lungs!\"",
      "pain": "Patient: \"8 out of 10 burning in my throat, chest, and eyes.\"",
      "sample": "Patient: \"No allergies, no meds.\"",
      "neuro": "Patient: \"No neck or back pain.\"",
      "o2Explain": "Patient: \"Yes, please give me oxygen!\""
    },
    "meds": {
      "hasMeds": false,
      "medType": "",
      "glucoseIndicated": false,
      "response": "No patient medications; high-flow O2, eye irrigation, and RTC."
    }
  },
  {
    "id": "s29_heat_stress",
    "title": "29. Dryer Building \u2014 Heat Exhaustion Escalation",
    "category": "Environmental / Heat Stress",
    "defaultPosition": "seated",
    "dispatch": "Coal dryer mechanical room (42\u00b0C, high humidity): a millwright is sitting on a crate looking pale, drenched in sweat, and complaining of dizziness and leg cramps.",
    "patientCount": "1 patient. 1 apprentice is handing him a water bottle.",
    "moiClue": "Worked 3 hours in heavy FR coveralls near the dryer kiln without water breaks; no fall or trauma.",
    "whatHappened": "Apprentice: \"It's over 40 degrees up by the dryer bearings. He started cramping up, got super dizzy, and had to sit down.\"",
    "cSpineRequired": false,
    "cSpineReason": "Environmental heat stress without fall or blunt trauma.",
    "locType": "conscious",
    "isCardiacArrest": false,
    "needsAirway": false,
    "claustrophobic": false,
    "bleedType": "none",
    "expectedTransport": "stay_and_stabilize",
    "emsEtaMinutes": 34,
    "randomEvents": [
      {
        "type": "escalate_rtc",
        "minTurn": 4,
        "maxTurn": 7,
        "chance": 0.75,
        "newTransport": "load_and_go",
        "hr": 138,
        "rr": 28,
        "spo2": 93,
        "skin": "Hot, dry, flushed (stopped sweating)",
        "message": "ESCALATION: The patient stops sweating \u2014 his skin turns hot, dry, and flushed red, and he starts talking incoherently! Heat exhaustion has progressed to HEAT STROKE \u2014 upgrade to Rapid Transport Category (RTC) and cool aggressively!"
      }
    ],
    "gases": {
      "suspected": [
        "None (hot, humid mechanical room)"
      ],
      "readings": {
        "O2": "20.9%",
        "CO": "0 ppm",
        "H2S": "0 ppm",
        "LEL": "0%"
      },
      "summary": "High ambient heat (42\u00b0C); move patient to a cool shaded/air-conditioned area as soon as possible."
    },
    "sds": {
      "productName": "Environmental Heat Stress (Heat Exhaustion -> Heat Stroke)",
      "unNumber": "N/A",
      "hazards": "Hyperthermia (>41\u00b0C), CNS dysfunction, seizures, shock, cardiac arrest.",
      "ppeRequired": "Standard medical PPE.",
      "firstAid": "Move to cool area, loosen/remove heavy coveralls, apply cold packs to neck/armpits/groin and cool water misting. If confusion or hot dry skin develops (heat stroke), do NOT give oral fluids, apply O2, and transport rapidly (RTC).",
      "notes": "Per WCMR Manual Ch. 3: Absence of sweating + hot dry flushed skin + confusion = Heat Stroke (life threat)."
    },
    "vitals": {
      "hr": 114,
      "spo2": 97,
      "rr": 22,
      "bp": "104/68",
      "skin": "Pale, cool, clammy",
      "pupils": "4mm PEARL",
      "temp": "38.6 C",
      "trend": {
        "hrDelta": 4,
        "spo2Delta": -1,
        "rrDelta": 1
      }
    },
    "rbsFindings": "No bleeding or trauma. Heavy sweating initially; calf cramps.",
    "inspectZones": {
      "head": "Drenched in sweat initially; becomes flushed and confused if escalating to heat stroke.",
      "neck": "Normal.",
      "chest": "Rapid breathing, clear.",
      "abdomen": "Mildly nauseous.",
      "back": "Unremarkable.",
      "arms": "Rapid, weak radial pulse.",
      "legs": "Tight cramping in both calves."
    },
    "questions": {
      "orientation": "Patient: \"I'm Kyle... dryer building... room is spinning...\"",
      "pain": "Patient: \"Throbbing headache and painful calf cramps.\"",
      "sample": "Patient: \"No allergies, no meds, haven't had water since 7 AM.\"",
      "neuro": "Patient: \"No neck or back pain.\"",
      "o2Explain": "Patient: \"Sure, oxygen is fine.\""
    },
    "meds": {
      "hasMeds": false,
      "medType": "",
      "glucoseIndicated": false,
      "response": "No medications; aggressive cooling and RTC if heat stroke develops."
    },
    "legElevationHelps": true
  },
  {
    "id": "s30_minor_cut_wildcard",
    "title": "30. Maintenance Bay \u2014 Minor Forearm Cut (Wildcard)",
    "category": "Minor Trauma / Replayable Wildcard",
    "defaultPosition": "seated",
    "dispatch": "Light-vehicle bay: a mechanic nicked his left forearm on a sharp sheet-metal bracket and walked over to the first aid bench.",
    "patientCount": "1 patient sitting on the bench. 1 coworker is nearby.",
    "moiClue": "Superficial 2 cm laceration from sheet-metal edge while reaching into an engine bay; no fall or deep structure injury.",
    "whatHappened": "Patient: \"Just scraped my left forearm on a heat shield bracket. It's oozing a bit of dark blood, nothing crazy.\"",
    "cSpineRequired": false,
    "cSpineReason": "Isolated minor superficial forearm cut; no fall or spinal MOI.",
    "locType": "conscious",
    "isCardiacArrest": false,
    "needsAirway": false,
    "claustrophobic": false,
    "bleedType": "venous",
    "expectedTransport": "return_to_work",
    "emsEtaMinutes": 35,
    "randomEvents": [
      {
        "type": "vomit",
        "minTurn": 4,
        "maxTurn": 7,
        "chance": 0.4,
        "message": "WILDCARD: The sight of blood hits him hard \u2014 he turns pale, gets nauseous, and suddenly vomits! Protect the airway immediately!"
      },
      {
        "type": "escalate_rtc",
        "minTurn": 5,
        "maxTurn": 8,
        "chance": 0.35,
        "newTransport": "load_and_go",
        "hr": 124,
        "rr": 24,
        "spo2": 93,
        "skin": "Pale, cool, clammy",
        "message": "WILDCARD: Suddenly he slumps sideways on the bench, pale, cool, and clammy, complaining of crushing chest tightness! This minor cut just turned into a medical RTC!"
      }
    ],
    "gases": {
      "suspected": [
        "None (open light-vehicle bay)"
      ],
      "readings": {
        "O2": "20.9%",
        "CO": "0 ppm",
        "H2S": "0 ppm",
        "LEL": "0%"
      },
      "summary": "Clean shop floor; scene safe."
    },
    "sds": {
      "productName": "No Chemical Hazard (Superficial Laceration \u2014 Wildcard Call)",
      "unNumber": "N/A",
      "hazards": "Minor venous bleeding; possible unexpected vasovagal/medical wildcard.",
      "ppeRequired": "Standard medical PPE.",
      "firstAid": "Control minor venous bleed with sterile pad and direct pressure, dress cleanly, confirm CMS/distal pulse. If no wildcard fires, Return to Work; if a wildcard escalation fires, adapt immediately to RTC.",
      "notes": "Designed for replayability \u2014 sometimes it stays a simple Return to Work, sometimes it goes sideways."
    },
    "vitals": {
      "hr": 76,
      "spo2": 99,
      "rr": 14,
      "bp": "122/76",
      "skin": "Warm, dry, normal",
      "pupils": "3mm PEARL",
      "temp": "36.6 C",
      "trend": {
        "hrDelta": 1,
        "spo2Delta": 0,
        "rrDelta": 0
      }
    },
    "rbsFindings": "Superficial 2 cm venous laceration on left forearm; no other injuries.",
    "inspectZones": {
      "head": "Normal, alert.",
      "neck": "Normal.",
      "chest": "Clear, normal breathing.",
      "abdomen": "Soft, non-tender.",
      "back": "Unremarkable.",
      "arms": "2 cm superficial cut on left forearm with slow dark venous ooze; strong radial pulse.",
      "legs": "Unremarkable."
    },
    "questions": {
      "orientation": "Patient: \"I'm Shane, light-vehicle bay, all good.\"",
      "pain": "Patient: \"Just a 3 out of 10 sting on my arm.\"",
      "sample": "Patient: \"No allergies, no meds, healthy.\"",
      "neuro": "Patient: \"No neck or back pain, fingers move fine.\"",
      "o2Explain": "Patient: \"I'm breathing fine unless something changes.\""
    },
    "meds": {
      "hasMeds": false,
      "medType": "",
      "glucoseIndicated": false,
      "response": "No medications indicated."
    },
    "legElevationHelps": true,
    "limbElevationHelps": true
  }
]);
