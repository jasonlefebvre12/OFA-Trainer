// WorkSafeBC OFA & Mine Rescue — Scenarios Pack 1 (Scenarios 11–20)
// Appends cleanly to window.SCENARIOS without touching scenarios_0.js.

window.SCENARIOS = (window.SCENARIOS || []).concat([
  {
    "id": "s11_confined_o2",
    "title": "11. Ball Mill Chute \u2014 Unresponsive Worker",
    "category": "Oxygen Deficiency / Confined Space",
    "defaultPosition": "prone",
    "dispatch": "Mill floor outside chute hatch: worker has just been hoisted out onto the deck by the rescue tripod.",
    "patientCount": "1 patient on the deck. 2 confined-space attendants are at the tripod.",
    "moiClue": "Worker collapsed inside a purged steel tank chute with low oxygen (14.2% O2); hoisted out cleanly in a full-body harness.",
    "whatHappened": "Attendant: \"The tank had nitrogen purge residue\u2014his monitor went off for low O2 at 14.2% and he passed out before he could climb out. We winched him straight out on the tripod.\"",
    "cSpineRequired": false,
    "cSpineReason": "Hypoxic collapse in confined space with controlled tripod extraction; no high-impact fall.",
    "locType": "unresponsive_arrest",
    "isCardiacArrest": false,
    "needsAirway": true,
    "claustrophobic": false,
    "bleedType": "none",
    "expectedTransport": "load_and_go",
    "gases": {
      "suspected": [
        "Oxygen Deficiency (N2 purge)",
        "Carbon Dioxide (CO2)"
      ],
      "readings": {
        "O2": "20.8% (deck) / 14.2% (inside hatch)",
        "CO": "0 ppm",
        "H2S": "0 ppm",
        "LEL": "0%"
      },
      "summary": "Deck is safe; keep everyone clear of the open hatch without SCBA."
    },
    "sds": {
      "productName": "Nitrogen (N2 \u2014 Simple Asphyxiant / Purge Gas)",
      "unNumber": "UN 1066",
      "hazards": "Colorless, odorless asphyxiant; displaces oxygen rapidly with little warning.",
      "ppeRequired": "Medical PPE + Personal 4-Gas Monitor on deck; SCBA inside vessel.",
      "firstAid": "Roll supine, open airway, insert OPA if no gag reflex, ventilate with BVM + 15 LPM O2 if respirations are slow/shallow, rapid transport.",
      "notes": "Reassess pulse and breathing every 2 minutes."
    },
    "vitals": {
      "hr": 122,
      "spo2": 82,
      "rr": 8,
      "bp": "102/64",
      "skin": "Pale, cool, clammy (cyanotic lips)",
      "pupils": "5mm, sluggish",
      "temp": "36.4 C",
      "trend": {
        "hrDelta": 4,
        "spo2Delta": -3,
        "rrDelta": -1
      }
    },
    "rbsFindings": "No external bleeding or deformity. Deeply unresponsive; weak shallow breathing.",
    "inspectZones": {
      "head": "Cyanotic around mouth; harness clear of neck. Palpation of the back of the scalp reveals a 3 cm oozing occipital laceration from hitting the chute ladder.",
      "neck": "Trachea midline, carotid pulse fast and weak.",
      "chest": "Very shallow rise at 8/min; requires assisted ventilations.",
      "abdomen": "Soft.",
      "back": "Harness straps intact; no spinal bruising.",
      "arms": "Cool, dusky nail beds.",
      "legs": "No trauma."
    },
    "questions": {
      "orientation": "Unresponsive.",
      "pain": "Unresponsive.",
      "sample": "Attendant: \"No known medical issues; he was fine 10 minutes ago.\"",
      "neuro": "Unresponsive.",
      "o2Explain": "Unresponsive; open airway and assist breathing with high-flow O2."
    },
    "meds": {
      "hasMeds": false,
      "medType": "",
      "glucoseIndicated": false,
      "response": "Unresponsive; no oral medications."
    },
    "hiddenHtt": {
      "zone": "head",
      "title": "3 cm oozing occipital scalp laceration",
      "treatActions": [
        "kit_gauze_3_use",
        "kit_gauze_4_use",
        "kit_comp_4_use",
        "kit_comp_6_use",
        "kit_roll_2_wrap",
        "kit_roll_3_wrap"
      ],
      "note": "Head-to-Toe revealed a 3 cm oozing scalp laceration on the occiput \u2014 dress and bandage it cleanly once airway/breathing are managed."
    }
  },
  {
    "id": "s12_rollover_lv",
    "title": "12. Pit Access Road \u2014 Light Vehicle Rollover",
    "category": "Multi-System Trauma / Spinal",
    "defaultPosition": "supine",
    "dispatch": "Haul road ditch at km 4: pickup truck is on its roof; driver is lying on the gravel shoulder 10 feet away.",
    "patientCount": "1 patient on the shoulder (lone occupant confirmed). 1 haul truck driver stopped with beacons flashing.",
    "moiClue": "High-speed light-vehicle rollover off the pit access road; driver was partially ejected through the side window.",
    "whatHappened": "Haul Truck Driver: \"The pickup hit black ice, rolled twice into the ditch, and he got thrown clear onto the gravel. I blocked traffic with my truck and called MERP.\"",
    "cSpineRequired": true,
    "cSpineReason": "High-speed vehicle rollover with ejection \u2014 textbook severe spinal and multi-system trauma MOI.",
    "locType": "unresponsive_arrest",
    "isCardiacArrest": false,
    "needsAirway": true,
    "claustrophobic": false,
    "bleedType": "venous",
    "expectedTransport": "collar_load_and_go",
    "gases": {
      "suspected": [
        "Gasoline / Fuel vapor near overturned pickup"
      ],
      "readings": {
        "O2": "20.9%",
        "CO": "0 ppm",
        "H2S": "0 ppm",
        "LEL": "1% near hood (0% at patient)"
      },
      "summary": "Slight fuel odor near wrecked pickup; stage fire extinguisher and keep ignition sources away."
    },
    "sds": {
      "productName": "Unleaded Gasoline (Fuel Leak Hazard)",
      "unNumber": "UN 1203",
      "hazards": "Highly flammable liquid/vapor; skin irritant.",
      "ppeRequired": "Medical PPE, hi-vis, fire extinguisher staged.",
      "firstAid": "Full C-spine immobilization, airway/OPA, control scalp bleeding, high-flow O2 (15 LPM), BOA blanket, Collar Load & Go.",
      "notes": "Watch for rapidly developing internal shock."
    },
    "vitals": {
      "hr": 132,
      "spo2": 89,
      "rr": 28,
      "bp": "88/54",
      "skin": "Pale, cool, clammy",
      "pupils": "Left 5mm sluggish, right 3mm",
      "temp": "35.8 C",
      "trend": {
        "hrDelta": 6,
        "spo2Delta": -3,
        "rrDelta": 2
      }
    },
    "rbsFindings": "Dark venous bleeding from a 6 cm scalp laceration and bruising across the left abdomen/pelvis. Deeply unresponsive.",
    "inspectZones": {
      "head": "6 cm bleeding scalp laceration on left parietal area; unequal pupils (L 5mm, R 3mm).",
      "neck": "Maintain strict manual C-spine stabilization; trachea midline.",
      "chest": "Rapid, shallow rise; bruising across left ribs.",
      "abdomen": "Firm, bruised over left upper quadrant (internal bleeding suspected).",
      "back": "Check on log-roll: abrasions across mid-back.",
      "arms": "Deformed left wrist; weak thready radial pulses.",
      "legs": "Right thigh swollen and tense."
    },
    "questions": {
      "orientation": "Unresponsive.",
      "pain": "Unresponsive.",
      "sample": "Bystander: \"Don't know his medical history; he was driving solo.\"",
      "neuro": "Unresponsive; unequal pupils suggest head injury.",
      "o2Explain": "Unresponsive; protect airway and apply 15 LPM O2."
    },
    "meds": {
      "hasMeds": false,
      "medType": "",
      "glucoseIndicated": false,
      "response": "Unresponsive; no oral medications."
    },
    "hiddenHtt": {
      "zone": "arms",
      "title": "Deformed left wrist fracture",
      "treatActions": [
        "kit_splint_apply",
        "kit_tri_use",
        "support_limb",
        "team_support_limb",
        "check_pulse_distal"
      ],
      "note": "Head-to-Toe revealed a deformed left wrist \u2014 check distal pulse and support/immobilize during packaging or transport."
    }
  },
  {
    "id": "s13_harness_suspension",
    "title": "13. Conveyor Tower \u2014 Post-Suspension Rescue",
    "category": "Suspension Trauma / Rescue",
    "defaultPosition": "seated",
    "dispatch": "Conveyor transfer tower base: rigger is sitting on the concrete pad in a full-body fall-arrest harness, looking pale and woozy.",
    "patientCount": "1 patient. 2 rope-rescue teammates who just lowered him are standing by.",
    "moiClue": "Worker slipped off a beam and hung immobile in his fall-arrest harness for approximately 18 minutes before rope rescue lowered him.",
    "whatHappened": "Teammate: \"His lanyard caught him cleanly\u2014he didn't hit the steel\u2014but he hung motionless in his harness for about 18 minutes before we got the haul system rigged and lowered him down.\"",
    "cSpineRequired": false,
    "cSpineReason": "Clean fall-arrest catch without impact or head strike; primary risk is suspension trauma / orthostatic shock.",
    "locType": "conscious",
    "isCardiacArrest": false,
    "needsAirway": false,
    "claustrophobic": false,
    "bleedType": "none",
    "expectedTransport": "load_and_go",
    "gases": {
      "suspected": [
        "None \u2014 outdoor tower base"
      ],
      "readings": {
        "O2": "20.9%",
        "CO": "0 ppm",
        "H2S": "0 ppm",
        "LEL": "0%"
      },
      "summary": "Outdoor tower base; overhead work halted, atmosphere normal."
    },
    "sds": {
      "productName": "No Chemical Hazard (Suspension Trauma / Harness Hang Syndrome)",
      "unNumber": "N/A",
      "hazards": "Venous pooling in legs causing sudden hypotension, syncope, or post-rescue shock.",
      "ppeRequired": "Standard medical PPE.",
      "firstAid": "Loosen harness leg straps once safely down. Monitor closely for syncope/shock, give O2 if hypoxic/symptomatic, keep warm (BOA), and transport to hospital for cardiac/renal monitoring even if symptoms improve.",
      "notes": "Follow local medical direction on positioning (supine vs. semi-recumbent if conscious and stable; prioritize airway/perfusion if fainting)."
    },
    "vitals": {
      "hr": 116,
      "spo2": 95,
      "rr": 22,
      "bp": "94/62",
      "skin": "Pale, cool, clammy",
      "pupils": "4mm PEARL",
      "temp": "36.3 C",
      "trend": {
        "hrDelta": 4,
        "spo2Delta": -1,
        "rrDelta": 1
      }
    },
    "rbsFindings": "No external bleeding. Tight harness leg straps digging into both thighs. Patient winces: \"Ugh, my legs are completely numb and aching, and my vision is greying out.\"",
    "inspectZones": {
      "head": "Pale, sweaty, looks dizzy.",
      "neck": "No tenderness, trachea midline.",
      "chest": "Rapid breathing, clear.",
      "abdomen": "Soft, mildly nauseous.",
      "back": "No bruising or tenderness.",
      "arms": "Left forearm has a swollen, tender abrasion from scraping the steel beam during the initial slip; rapid weak radial pulses.",
      "legs": "Both thighs bruised along harness strap lines; legs feel heavy and numb."
    },
    "questions": {
      "orientation": "Patient: \"I'm Chris... under conveyor 3... I feel like I'm gonna black out.\"",
      "pain": "Patient: \"Aching 6 out of 10 in both thighs from the leg straps.\"",
      "sample": "Patient: \"No allergies, no meds, healthy.\"",
      "neuro": "Patient: \"No neck or back pain\u2014just pins and needles in both legs from hanging.\"",
      "o2Explain": "Patient: \"Yeah, oxygen sounds good, I feel super lightheaded.\""
    },
    "meds": {
      "hasMeds": false,
      "medType": "",
      "glucoseIndicated": false,
      "response": "No patient medications; loosen leg straps, manage shock/O2, and transport for medical evaluation."
    },
    "hiddenHtt": {
      "zone": "arms",
      "title": "Swollen, abraded left forearm",
      "treatActions": [
        "kit_cold_apply",
        "kit_gauze_3_use",
        "kit_gauze_4_use",
        "kit_non_adh_use",
        "kit_splint_apply",
        "elevate_limb",
        "team_elevate_limb"
      ],
      "note": "Head-to-Toe revealed a swollen, abraded left forearm \u2014 dress/clean or apply a cold pack while managing suspension shock."
    },
    "limbElevationHelps": true,
    "suspensionTrauma": true
  },
  {
    "id": "s14_breakroom_choking",
    "title": "14. Mine Breakroom \u2014 Choking & Delayed Collapse",
    "defaultPosition": "seated",
    "dispatch": "You walk into the breakroom and find a coworker leaning over a table, coughing hard and wheezing after biting into a sandwich.",
    "whatHappened": "Coworker: \"He's been like that for a couple minutes now\u2014he took a bite of his sandwich and started choking and coughing hard. His lips are starting to look a bit dusky.\"",
    "patientCount": "1 patient (the choking worker) and 2 fellow coworkers in the breakroom.",
    "moiClue": "Coworker says he's been like that for a couple minutes now after biting into a sandwich\u2014partial foreign-body airway obstruction with developing hypoxia; no fall or spinal trauma.",
    "cSpineRequired": false,
    "cSpineReason": "No trauma or fall mechanism\u2014medical choking/hypoxia emergency.",
    "locType": "conscious",
    "bleedType": "none",
    "isCardiacArrest": false,
    "chokingType": "partial",
    "kitDelayed": true,
    "delayedArrestOnCough": true,
    "aedNoShockCount": 2,
    "claustrophobic": false,
    "expectedTransport": "load_and_go",
    "vitals": {
      "hr": 116,
      "rr": 26,
      "bp": "138/86",
      "spo2": 87,
      "skin": "Flushed face, slightly dusky lips, sweaty",
      "pupils": "PEARL 4mm",
      "trend": {
        "hrDelta": 4,
        "spo2Delta": -3,
        "rrDelta": 2
      }
    },
    "gases": {
      "suspected": [
        "None (clean breakroom air)"
      ],
      "readings": {
        "O2": "20.9%",
        "CO": "0 ppm",
        "H2S": "0 ppm",
        "LEL": "0%"
      },
      "summary": "Quick scan of the breakroom: clear floor, tables and chairs nearby, no electrical, mechanical, or atmospheric hazards. Scene is safe."
    },
    "sds": {
      "productName": "No Hazardous Material",
      "unNumber": "N/A",
      "hazards": "None",
      "ppeRequired": "Standard medical PPE (gloves, pocket mask/barrier, eye protection).",
      "firstAid": "Encourage coughing for partial obstruction; if patient collapses into arrest, start immediate CPR, apply AED when kit arrives, advise stand clear, and shock if advised.",
      "notes": "Monitor closely even after coughing appears to clear the airway\u2014severe hypoxia can trigger sudden collapse."
    },
    "rbsFindings": "No external bleeding or fractures. Chest heaving with labored breaths.",
    "inspectZones": {
      "head": "Dusky lips; no head or facial trauma.",
      "neck": "Trachea midline; no swelling or trauma.",
      "chest": "Labored breathing; equal chest rise before collapse.",
      "abdomen": "Soft, non-tender.",
      "back": "Unremarkable.",
      "arms": "Cool, sweaty hands.",
      "legs": "Unremarkable."
    },
    "questions": {
      "orientation": "Patient: \"I'm... Mike... breakroom...\"",
      "pain": "Patient: \"Throat feels tight... can't catch my breath...\"",
      "sample": "Patient: \"No allergies... no meds... just choked on lunch...\"",
      "neuro": "Patient: \"No neck pain... just dizzy...\"",
      "o2Explain": "Patient nods weakly for oxygen."
    },
    "meds": {
      "hasMeds": false,
      "medType": "",
      "glucoseIndicated": false,
      "response": "No patient medications."
    },
    "merpMessage": "You direct the fellow coworkers to run for the First Aid Kit and AED, and to contact the LPO immediately to activate MERP and get mine rescue backup en route.",
    "startingTeam": 1,
    "teamArrival": {
      "trigger": "cprRounds",
      "value": 2,
      "newTeamCount": 6,
      "bringsKit": true,
      "message": "Your coworkers and the rest of the mine rescue team burst into the breakroom with the First Aid Kit, oxygen, and AED! Kit supplies and backup are now available."
    },
    "roscAfterShocks": 2
  },
  {
    "id": "s15_opioid_od",
    "title": "15. Dry Room \u2014 Unresponsive Worker",
    "defaultPosition": "supine",
    "dispatch": "Called to the mine dry / locker room. A worker was found slumped on a bench and gently lowered to the floor by a coworker. Breathing is very slow and shallow, and an unmarked pill bottle is on the bench.",
    "whatHappened": "Coworker: \"Found him slumped over by his locker\u2014he didn't fall or hit his head, we eased him onto the floor. He's barely breathing and turning blue.\"",
    "patientCount": "1 patient, 2 coworkers on scene.",
    "moiClue": "Suspected opioid overdose with respiratory depression; lowered gently with no trauma.",
    "cSpineRequired": false,
    "cSpineReason": "No trauma or fall mechanism\u2014medical overdose.",
    "locType": "unresponsive_arrest",
    "bleedType": "none",
    "isCardiacArrest": false,
    "claustrophobic": false,
    "expectedTransport": "load_and_go",
    "vitals": {
      "hr": 56,
      "rr": 5,
      "bp": "98/62",
      "spo2": 80,
      "skin": "Pale, cool, clammy (cyanotic lips and nail beds)",
      "pupils": "Pinpoint (1mm) bilaterally",
      "trend": {
        "hrDelta": -2,
        "spo2Delta": -3,
        "rrDelta": -1
      }
    },
    "gases": {
      "suspected": [
        "None (clean dry room air)"
      ],
      "readings": {
        "O2": "20.9%",
        "CO": "0 ppm",
        "H2S": "0 ppm",
        "LEL": "0%"
      },
      "summary": "Dry room is safe. Watch for sharps or loose pills around the bench."
    },
    "sds": {
      "productName": "Suspected Opioid (Fentanyl / Prescription Narcotic)",
      "unNumber": "N/A",
      "hazards": "Severe respiratory depression, hypoxia, cardiac arrest.",
      "ppeRequired": "Nitrile gloves, eye protection, pocket mask.",
      "firstAid": "Open airway, assist ventilations (1 breath every 5 sec with O2), insert OPA if tolerated, administer Naloxone nasal spray, RTC.",
      "notes": "Naloxone can wear off before the opioid\u2014keep monitoring ABCs and transport rapidly."
    },
    "rbsFindings": "No external bleeding or trauma. Very slow, shallow respirations; pinpoint pupils.",
    "inspectZones": {
      "head": "Cyanotic lips, pinpoint pupils; no head trauma.",
      "neck": "Carotid pulse present, slow.",
      "chest": "Minimal chest rise (5 breaths/min).",
      "abdomen": "Soft, non-tender.",
      "back": "Unremarkable.",
      "arms": "Cool, sweaty; no fractures.",
      "legs": "Unremarkable."
    },
    "questions": {
      "orientation": "No response \u2014 patient is deeply unresponsive.",
      "pain": "No response to painful stimulus.",
      "sample": "Coworker: \"No idea on allergies, just saw that pill bottle on the bench.\"",
      "neuro": "No response.",
      "o2Explain": "Patient is unresponsive."
    },
    "meds": {
      "hasMeds": false,
      "medType": "",
      "glucoseIndicated": false,
      "naloxoneIndicated": true,
      "naloxoneResponse": "Naloxone nasal spray administered. Within 2 minutes, respiratory rate rises to 12/min and color begins improving.",
      "response": "Administer Naloxone from the First Aid Kit."
    }
  },
  {
    "id": "s16_anaphylaxis",
    "title": "16. Pit Access Road \u2014 Severe Allergic Reaction",
    "defaultPosition": "seated",
    "dispatch": "Called to a survey truck on the pit access road. A surveyor was stung by a wasp on the neck 5 minutes ago and is now wheezing, flushed, and struggling to breathe.",
    "whatHappened": "Patient: \"A wasp stung my neck... my throat feels tight... I'm allergic and left my EpiPen in camp!\"",
    "patientCount": "1 patient, 1 survey partner.",
    "moiClue": "Insect sting with rapid systemic anaphylaxis; no fall or trauma.",
    "cSpineRequired": false,
    "cSpineReason": "Medical allergic emergency\u2014no spinal mechanism.",
    "locType": "conscious",
    "bleedType": "none",
    "isCardiacArrest": false,
    "claustrophobic": false,
    "expectedTransport": "load_and_go",
    "medicAlert": "Medical alert bracelet: Severe Allergy \u2014 Bee/Wasp Stings (Anaphylaxis).",
    "vitals": {
      "hr": 128,
      "rr": 28,
      "bp": "92/58",
      "spo2": 90,
      "skin": "Flushed red, hives on neck/chest, sweaty",
      "pupils": "PEARL 4mm",
      "trend": {
        "hrDelta": 5,
        "spo2Delta": -2,
        "rrDelta": 2
      }
    },
    "gases": {
      "suspected": [
        "None (open pit road)"
      ],
      "readings": {
        "O2": "20.9%",
        "CO": "0 ppm",
        "H2S": "0 ppm",
        "LEL": "0%"
      },
      "summary": "Survey truck pulled off haul road with hazards on; traffic clear."
    },
    "sds": {
      "productName": "Biological \u2014 Hymenoptera (Wasp) Venom",
      "unNumber": "N/A",
      "hazards": "Airway swelling, bronchospasm, distributive (anaphylactic) shock.",
      "ppeRequired": "Nitrile gloves.",
      "firstAid": "Position of comfort (upright/semi-sitting), administer Epinephrine auto-injector into mid-outer thigh, high-flow O2, RTC.",
      "notes": "Be prepared to give a second epinephrine dose if symptoms return or fail to improve."
    },
    "rbsFindings": "No bleeding or fractures. Red welt on right neck, widespread hives, audible wheezing.",
    "inspectZones": {
      "head": "Swelling around lips and eyelids; anxious.",
      "neck": "Red sting mark on right neck; voice hoarse.",
      "chest": "Audible wheezing, rapid shallow respirations.",
      "abdomen": "Patient reports mild cramping.",
      "back": "Hives across upper back.",
      "arms": "Medical alert bracelet on left wrist ('Severe Allergy \u2014 Bee/Wasp Stings') and a second red, swollen wasp sting on the left forearm; radial pulse rapid and weak.",
      "legs": "Unremarkable."
    },
    "questions": {
      "orientation": "Patient: \"I'm Sarah... pit road... please hurry, my throat is closing!\"",
      "pain": "Patient: \"Tightness in my throat and chest... 7 out of 10.\"",
      "sample": "Patient: \"Allergic to wasps... no other meds... stung 5 minutes ago.\"",
      "neuro": "Patient: \"No neck injury, just tingling around my mouth.\"",
      "o2Explain": "Patient: \"Yes, please give me oxygen!\""
    },
    "meds": {
      "hasMeds": false,
      "medType": "",
      "glucoseIndicated": false,
      "epipenIndicated": true,
      "epipenResponse": "Epinephrine auto-injector pressed firmly into the mid-outer thigh and held until activated. Within 2 minutes, wheezing softens and breathing eases.",
      "response": "Administer Epinephrine Auto-Injector from the First Aid Kit."
    },
    "hiddenHtt": {
      "zone": "arms",
      "title": "MedicAlert bracelet & second wasp sting on left forearm",
      "treatActions": [
        "kit_cold_apply",
        "check_medicalert",
        "kit_epipen_give",
        "elevate_limb",
        "team_elevate_limb"
      ],
      "note": "Head-to-Toe on the arms revealed the MedicAlert bracelet and a second swollen sting site \u2014 note for handover and apply a cold pack if stable."
    },
    "limbElevationHelps": true
  },
  {
    "id": "s17_open_pneumo",
    "title": "17. Welding Shop \u2014 Penetrating Chest Wound",
    "defaultPosition": "seated",
    "dispatch": "Called to the heavy welding shop. A grinder disc shattered and threw a sharp metal fragment into a welder's right anterior chest. The welder is sitting on the floor holding their chest, gasping for air.",
    "whatHappened": "Coworker: \"The 9-inch grinder disc exploded and a shard punched straight into his right chest\u2014there's a hissing sound when he breathes!\"",
    "patientCount": "1 patient, 2 shop coworkers.",
    "moiClue": "Penetrating chest trauma (open pneumothorax); no fall or spinal MOI.",
    "cSpineRequired": false,
    "cSpineReason": "Isolated penetrating chest injury from flying grinder fragment; did not fall.",
    "locType": "conscious",
    "bleedType": "venous",
    "isCardiacArrest": false,
    "claustrophobic": false,
    "expectedTransport": "load_and_go",
    "vitals": {
      "hr": 124,
      "rr": 30,
      "bp": "102/68",
      "spo2": 88,
      "skin": "Pale, cool, clammy",
      "pupils": "PEARL 4mm",
      "trend": {
        "hrDelta": 4,
        "spo2Delta": -2,
        "rrDelta": 2
      }
    },
    "gases": {
      "suspected": [
        "None (shop bay ventilated)"
      ],
      "readings": {
        "O2": "20.9%",
        "CO": "0 ppm",
        "H2S": "0 ppm",
        "LEL": "0%"
      },
      "summary": "Grinder unplugged and area clear of sparks."
    },
    "sds": {
      "productName": "No Chemical Hazard",
      "unNumber": "N/A",
      "hazards": "Open pneumothorax / tension pneumothorax risk.",
      "ppeRequired": "Nitrile gloves, eye protection.",
      "firstAid": "Expose chest, cover open chest wound with sterile gauze leaving one side unsealed (never seal airtight), high-flow O2, position of comfort, RTC.",
      "notes": "Watch for tension pneumothorax (worsening dyspnea, JVD, tracheal shift) and lift dressing if air is trapped."
    },
    "rbsFindings": "3 cm penetrating wound on right anterior chest with bubbling blood and audible air movement.",
    "inspectZones": {
      "head": "Anxious, pale; no head trauma.",
      "neck": "Trachea midline; no JVD yet.",
      "chest": "Open sucking wound on right anterior chest; asymmetrical chest rise.",
      "abdomen": "Soft, non-tender.",
      "back": "No exit wound.",
      "arms": "Cool, clammy hands.",
      "legs": "Unremarkable."
    },
    "questions": {
      "orientation": "Patient: \"Dave... welding bay... can't breathe...\"",
      "pain": "Patient: \"Sharp stabbing pain in my right chest\u20149 out of 10 every breath.\"",
      "sample": "Patient: \"No allergies, no meds, healthy.\"",
      "neuro": "Patient: \"No neck or back pain.\"",
      "o2Explain": "Patient: \"Yes, put the mask on!\""
    },
    "meds": {
      "hasMeds": false,
      "medType": "",
      "glucoseIndicated": false,
      "response": "No patient medications."
    }
  },
  {
    "id": "s18_impaled_abdomen",
    "title": "18. Mill Maintenance Bay \u2014 Impaled Rebar",
    "defaultPosition": "supine",
    "dispatch": "Called to the mill concrete pad. A millwright slipped on wet rebar staging and landed on an uncapped 12mm steel rebar rod, which is impaled in the lower-right abdomen. Maintenance has cut the rod free from the base.",
    "whatHappened": "Coworker: \"He slipped off the low form and got impaled on the rebar\u2014we cut the rod free with a zip disc so it's sticking out about 6 inches. Nobody pulled it out.\"",
    "patientCount": "1 patient, 3 millwrights.",
    "moiClue": "Penetrating abdominal trauma with impaled object; low slip, no head/neck impact.",
    "cSpineRequired": false,
    "cSpineReason": "Low slip onto rebar with isolated abdominal impalement; no head/neck impact.",
    "locType": "conscious",
    "bleedType": "venous",
    "isCardiacArrest": false,
    "claustrophobic": false,
    "expectedTransport": "load_and_go",
    "vitals": {
      "hr": 118,
      "rr": 24,
      "bp": "104/66",
      "spo2": 95,
      "skin": "Pale, cool, clammy",
      "pupils": "PEARL 4mm",
      "trend": {
        "hrDelta": 4,
        "spo2Delta": -1,
        "rrDelta": 1
      }
    },
    "gases": {
      "suspected": [
        "None (open mill bay)"
      ],
      "readings": {
        "O2": "20.9%",
        "CO": "0 ppm",
        "H2S": "0 ppm",
        "LEL": "0%"
      },
      "summary": "Tools shut off; rebar cut cleanly; scene safe."
    },
    "sds": {
      "productName": "No Chemical Hazard",
      "unNumber": "N/A",
      "hazards": "Severe internal abdominal hemorrhage and shock.",
      "ppeRequired": "Nitrile gloves, eye protection.",
      "firstAid": "Do NOT remove impaled object. Pack bulky dressings around the base to stabilize, manage shock, high-flow O2, RTC.",
      "notes": "Keep patient still and supine with knees slightly bent/supported if comfortable."
    },
    "rbsFindings": "Steel rebar impaled in RLQ of abdomen with moderate dark bleeding around entry site.",
    "inspectZones": {
      "head": "Pale, sweating; no head injury.",
      "neck": "Normal.",
      "chest": "Clear, equal rise.",
      "abdomen": "12mm rebar protruding 15 cm from RLQ; abdomen guarding and tender.",
      "back": "No exit wound.",
      "arms": "Radial pulse rapid and weak.",
      "legs": "Hidden 4 cm dark-oozing laceration on the back of the right calf from another rebar end (masked by the abdominal impalement during RBS); pedal pulses intact."
    },
    "questions": {
      "orientation": "Patient: \"I'm Tyler... mill pad... don't touch it, it hurts!\"",
      "pain": "Patient: \"Deep burning pain in my lower right stomach\u20148 out of 10.\"",
      "sample": "Patient: \"No allergies, no meds, ate breakfast 2 hours ago.\"",
      "neuro": "Patient: \"No neck or back pain, can move my toes.\"",
      "o2Explain": "Patient: \"Okay, oxygen is fine.\""
    },
    "meds": {
      "hasMeds": false,
      "medType": "",
      "glucoseIndicated": false,
      "response": "No patient medications."
    },
    "hiddenHtt": {
      "zone": "legs",
      "title": "Hidden 4 cm oozing laceration on right calf",
      "treatActions": [
        "kit_comp_4_use",
        "kit_comp_6_use",
        "kit_gauze_3_use",
        "kit_gauze_4_use",
        "kit_roll_2_wrap",
        "kit_roll_3_wrap"
      ],
      "note": "Head-to-Toe revealed a hidden 4 cm oozing laceration on the right calf \u2014 dress and bandage it while keeping the impaled rebar stabilized."
    }
  },
  {
    "id": "s19_amputation",
    "title": "19. Carpentry Shop \u2014 Complete Hand Amputation",
    "defaultPosition": "seated",
    "dispatch": "Called to the mine carpentry shop. A worker's left hand was completely amputated at the wrist by a miter saw. Bright-red blood is spurting from the stump and soaking the shop floor.",
    "whatHappened": "Coworker: \"The saw grabbed his glove and took his left hand clean off at the wrist! The power is locked out and his hand is sitting on the bench.\"",
    "patientCount": "1 patient, 2 coworkers.",
    "moiClue": "Complete traumatic amputation at wrist with massive arterial hemorrhage; no fall.",
    "cSpineRequired": false,
    "cSpineReason": "Isolated extremity saw amputation; worker did not fall or strike head.",
    "locType": "conscious",
    "bleedType": "arterial",
    "isCardiacArrest": false,
    "claustrophobic": false,
    "expectedTransport": "load_and_go",
    "vitals": {
      "hr": 134,
      "rr": 26,
      "bp": "90/56",
      "spo2": 94,
      "skin": "Pale, cool, clammy",
      "pupils": "PEARL 4mm",
      "trend": {
        "hrDelta": 6,
        "spo2Delta": -2,
        "rrDelta": 2
      }
    },
    "gases": {
      "suspected": [
        "None (wood shop)"
      ],
      "readings": {
        "O2": "20.9%",
        "CO": "0 ppm",
        "H2S": "0 ppm",
        "LEL": "0%"
      },
      "summary": "Saw unplugged and locked out. Blood pool on floor\u2014watch footing."
    },
    "sds": {
      "productName": "No Chemical Hazard",
      "unNumber": "N/A",
      "hazards": "Life-threatening arterial hemorrhage and hypovolemic shock.",
      "ppeRequired": "Nitrile gloves, eye protection (arterial spray risk).",
      "firstAid": "Direct pressure -> windlass tourniquet proximal to wrist (record time), high-flow O2, blanket, package amputated hand (moist gauze -> waterproof bag -> ice -> label), RTC.",
      "notes": "Do not cover the tourniquet with bandages."
    },
    "rbsFindings": "Complete left hand amputation at wrist with pulsing bright-red arterial bleeding.",
    "inspectZones": {
      "head": "Pale, anxious, sweating.",
      "neck": "Normal.",
      "chest": "Rapid breathing, equal rise.",
      "abdomen": "Soft, non-tender.",
      "back": "Unremarkable.",
      "arms": "Left wrist completely amputated with severe arterial bleed; right radial pulse rapid/weak.",
      "legs": "Unremarkable."
    },
    "questions": {
      "orientation": "Patient: \"I'm Greg... wood shop... oh god my hand!\"",
      "pain": "Patient: \"10 out of 10 burning pain in my left arm!\"",
      "sample": "Patient: \"No allergies, no meds.\"",
      "neuro": "Patient: \"No neck pain, didn't fall.\"",
      "o2Explain": "Patient: \"Yeah, give me oxygen!\""
    },
    "meds": {
      "hasMeds": false,
      "medType": "",
      "glucoseIndicated": false,
      "response": "No patient medications."
    }
  },
  {
    "id": "s20_steam_burn",
    "title": "20. Wash Bay \u2014 Major Steam Line Burn",
    "defaultPosition": "seated",
    "dispatch": "Called to the heavy equipment wash bay. A high-pressure steam hose burst, scalding a mechanic across the entire right arm and anterior chest (approx. 18% BSA partial-thickness blisters).",
    "whatHappened": "Coworker: \"The steam lance coupling blew off and blasted his right arm and chest. We shut the steam valve off right away.\"",
    "patientCount": "1 patient, 1 coworker.",
    "moiClue": "High-temperature thermal steam burn covering >10% BSA (RTC criteria); no fall.",
    "cSpineRequired": false,
    "cSpineReason": "Thermal steam scald without fall or impact trauma.",
    "locType": "conscious",
    "bleedType": "none",
    "isCardiacArrest": false,
    "claustrophobic": false,
    "expectedTransport": "load_and_go",
    "vitals": {
      "hr": 118,
      "rr": 24,
      "bp": "126/78",
      "spo2": 97,
      "skin": "Blistered, mottled red on right arm & chest; elsewhere pale, cool, clammy",
      "pupils": "PEARL 4mm",
      "trend": {
        "hrDelta": 3,
        "spo2Delta": 0,
        "rrDelta": 1
      }
    },
    "gases": {
      "suspected": [
        "None (steam isolated)"
      ],
      "readings": {
        "O2": "20.9%",
        "CO": "0 ppm",
        "H2S": "0 ppm",
        "LEL": "0%"
      },
      "summary": "Steam valve isolated and locked out; wet floor hazard."
    },
    "sds": {
      "productName": "Pressurized Steam / Hot Water",
      "unNumber": "N/A",
      "hazards": "Major thermal burn (>10% 2nd-degree BSA), fluid loss/shock, infection.",
      "ppeRequired": "Nitrile gloves.",
      "firstAid": "Cool burn with cool water, remove jewelry/non-stuck clothing, cover loosely with sterile non-adherent dressing, blanket for warmth, RTC.",
      "notes": "Do not break blisters or pull off clothing stuck to burned skin."
    },
    "rbsFindings": "No bleeding or fractures. Extensive 2nd-degree blistering across right arm (9%) and anterior chest (9%) = ~18% BSA.",
    "inspectZones": {
      "head": "Face spared; airway clear, no soot or singed hairs.",
      "neck": "Normal.",
      "chest": "Large blistered 2nd-degree scald across anterior chest (~9% BSA).",
      "abdomen": "Unremarkable.",
      "back": "Unremarkable.",
      "arms": "Entire right arm red and blistered (~9% BSA); distal pulse present.",
      "legs": "Unremarkable."
    },
    "questions": {
      "orientation": "Patient: \"I'm Jordan... wash bay... it's burning so bad!\"",
      "pain": "Patient: \"9 out of 10 searing pain across my arm and chest!\"",
      "sample": "Patient: \"No allergies, no meds.\"",
      "neuro": "Patient: \"No neck or back pain.\"",
      "o2Explain": "Patient: \"Sure, oxygen is fine.\""
    },
    "meds": {
      "hasMeds": false,
      "medType": "",
      "glucoseIndicated": false,
      "response": "No patient medications."
    }
  }
]);
