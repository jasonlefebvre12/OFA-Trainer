// WorkSafeBC OFA & Mine Rescue — Scenarios, SDS Sheets, and Mine Gases Data
// Edit this file to add/update scenarios, gas readings, or SDS sheets without touching the UI or engine.

window.MINE_GASES_REF = [
  {
    "name": "Oxygen (O2)",
    "symbol": "O2",
    "sg": "1.105 (Near air)",
    "limits": "Normal: 20.9% | Low Alarm: 19.5% | Enriched: >23.5%",
    "properties": "Colorless, odorless, tasteless; supports combustion.",
    "effects": "16\u201319.5%: impaired judgment/tachypnea; 12\u201316%: rapid fatigue, cyanosis; <10%: loss of consciousness, fatal."
  },
  {
    "name": "Carbon Monoxide (CO)",
    "symbol": "CO",
    "sg": "0.967 (Slightly lighter than air \u2014 mixes evenly)",
    "limits": "BC 8h TWA: 25 ppm | STEL: 100 ppm | IDLH: 1,200 ppm",
    "properties": "Colorless, odorless, tasteless ('Whitedamp'); product of incomplete combustion, diesel exhaust, mine fires.",
    "effects": "Binds hemoglobin 200x tighter than O2. Headache, nausea, confusion, collapse. Pulse Ox can read falsely high!"
  },
  {
    "name": "Hydrogen Sulfide (H2S)",
    "symbol": "H2S",
    "sg": "1.19 (Heavier than air \u2014 settles in sumps/pits)",
    "limits": "BC Ceiling: 10 ppm | IDLH: 100 ppm",
    "properties": "Colorless, flammable, rotten-egg odor at low ppm ('Stinkdamp'); causes rapid olfactory fatigue (loss of smell) >=100 ppm.",
    "effects": "Eye/airway irritation, knockdown, respiratory paralysis, pulmonary edema. Requires SCBA in hot zone."
  },
  {
    "name": "Methane (CH4)",
    "symbol": "CH4",
    "sg": "0.554 (Lighter than air \u2014 collects at roofs/backs)",
    "limits": "LEL: 5.0% | UEL: 15.0% | WorkSafeBC action: >=1% (20% LEL)",
    "properties": "Colorless, odorless, explosive ('Firedamp'); simple asphyxiant displacing oxygen.",
    "effects": "Explosion hazard; high concentrations displace O2 causing hypoxia."
  },
  {
    "name": "Carbon Dioxide (CO2)",
    "symbol": "CO2",
    "sg": "1.529 (Heavier than air \u2014 settles in low spots)",
    "limits": "BC 8h TWA: 5,000 ppm (0.5%) | STEL: 15,000 ppm (1.5%) | IDLH: 40,000 ppm",
    "properties": "Colorless, odorless, acidic taste at high levels ('Blackdamp' component).",
    "effects": "Increases respiratory rate/depth, headache, dizziness, narcosis, asphyxiation."
  },
  {
    "name": "Nitrogen Dioxide (NO2)",
    "symbol": "NO2",
    "sg": "1.589 (Heavier than air)",
    "limits": "BC Ceiling: 1 ppm | IDLH: 20 ppm",
    "properties": "Reddish-brown gas, pungent bleach-like odor; from diesel exhaust & blasting fumes.",
    "effects": "Severe delayed pulmonary edema (can worsen 4\u201324 hours post-exposure), coughing, chest tightness."
  },
  {
    "name": "Sulfur Dioxide (SO2)",
    "symbol": "SO2",
    "sg": "2.264 (Much heavier than air)",
    "limits": "BC 8h TWA: 2 ppm | STEL: 5 ppm | IDLH: 100 ppm",
    "properties": "Colorless, sharp suffocating sulfur odor; sulfide ore blasting/fires.",
    "effects": "Intense eye/throat burning, bronchospasm, laryngeal edema."
  }
];

window.SCENARIOS = [
  {
    "id": "s1_co_pit",
    "title": "1. Shop Bay \u2014 Unresponsive Mechanic",
    "category": "Toxic Gas / Medical",
    "defaultPosition": "supine",
    "dispatch": "Heavy shop bay 3: mechanic collapsed and is unresponsive on the concrete apron beside a service bay.",
    "patientCount": "1 patient on the concrete apron. 2 shop coworkers are standing back near the bay door.",
    "moiClue": "No fall height or struck-by impact observed; coworkers pulled him out of the recessed lube pit after noticing a running diesel power pack.",
    "whatHappened": "Coworker: \"He was down in the lube pit running a portable diesel pump with the exhaust hose loose. He didn't answer the radio, so two of us dragged him up onto the bay floor about two minutes ago.\"",
    "cSpineRequired": false,
    "cSpineReason": "Medical/toxic inhalation (CO) without significant fall or blunt trauma. Coworkers dragged him horizontally onto the bay floor; airway and high-flow O2 take priority.",
    "locType": "unresponsive_arrest",
    "isCardiacArrest": false,
    "needsAirway": true,
    "claustrophobic": false,
    "bleedType": "none",
    "expectedTransport": "load_and_go",
    "gases": {
      "suspected": [
        "Carbon Monoxide (CO)",
        "Nitrogen Dioxide (NO2)",
        "Oxygen Deficiency (O2)"
      ],
      "readings": {
        "O2": "20.8% (bay floor)",
        "CO": "38 ppm residual near pit edge (145 ppm inside pit)",
        "H2S": "0 ppm",
        "LEL": "0%"
      },
      "summary": "Bay apron is safe with bay doors open; lube pit remains hazardous (elevated CO). Keep crew out of pit without SCBA."
    },
    "sds": {
      "productName": "Diesel Exhaust / Carbon Monoxide (CO)",
      "unNumber": "UN 1016 (Carbon Monoxide)",
      "hazards": "Extremely toxic by inhalation; displaces oxygen on hemoglobin. Pulse oximetry may read falsely normal despite severe tissue hypoxia.",
      "ppeRequired": "Medical PPE + Personal 4-Gas Monitor; SCBA required to enter confined pit.",
      "firstAid": "Move to fresh air immediately. Maintain patent airway (OPA if no gag reflex). Administer 15 LPM O2 via Non-Rebreather or BVM if respirations are inadequate. Rapid transport.",
      "notes": "Monitor closely for respiratory arrest or seizures."
    },
    "vitals": {
      "hr": 118,
      "spo2": 97,
      "rr": 8,
      "bp": "104/66",
      "skin": "Pale, cool, slightly clammy",
      "pupils": "4mm, sluggish",
      "temp": "36.5 C",
      "trend": {
        "hrDelta": 4,
        "spo2Delta": -1,
        "rrDelta": -1
      }
    },
    "rbsFindings": "No external bleeding or obvious deformities found during Rapid Body Search. Patient is deeply unresponsive with slow, shallow respirations.",
    "inspectZones": {
      "head": "No scalp lacerations or bruising. Lips appear dusky despite pulse ox reading.",
      "neck": "Trachea midline, no JVD, no step deformity.",
      "chest": "Shallow, slow chest rise at 8/min. No bruising or crepitus.",
      "abdomen": "Soft, non-distended, no guarding.",
      "back": "Skin intact, no bruising or spinal deformity.",
      "arms": "No injuries; faint radial pulse bilaterally.",
      "legs": "No injuries or swelling."
    },
    "questions": {
      "orientation": "Patient is unresponsive to voice and pain.",
      "pain": "Patient is unresponsive and cannot report pain.",
      "sample": "Coworker: \"No known allergies or meds. He complained of a pounding headache 20 minutes ago before going back into the pit.\"",
      "neuro": "Patient is unresponsive; unable to test sensation.",
      "o2Explain": "Patient is unresponsive; proceed directly with airway management and high-flow O2."
    },
    "meds": {
      "hasMeds": false,
      "medType": "",
      "glucoseIndicated": false,
      "response": "No patient medications indicated; patient is unresponsive."
    }
  },
  {
    "id": "s2_hyd_arterial",
    "title": "2. Wash Bay \u2014 Severe Forearm Laceration",
    "category": "Major Trauma / Bleeding",
    "defaultPosition": "seated",
    "dispatch": "Wash bay apron: worker is holding his right forearm with bright red blood pooling on the concrete.",
    "patientCount": "1 patient. 1 coworker is standing nearby holding a shop rag.",
    "moiClue": "A high-pressure hydraulic fitting blew while bleeding a cylinder; steel shroud edge lacerated the right forearm with hydraulic oil spray on coveralls.",
    "whatHappened": "Patient: \"A hose fitting let go when I cracked the bleed screw\u2014the guard sliced my right forearm open and hydraulic oil sprayed my sleeve!\"",
    "cSpineRequired": false,
    "cSpineReason": "Isolated extremity trauma with no fall, head strike, or spinal mechanism.",
    "locType": "conscious",
    "isCardiacArrest": false,
    "needsAirway": false,
    "claustrophobic": false,
    "bleedType": "arterial",
    "expectedTransport": "load_and_go",
    "gases": {
      "suspected": [
        "Hydrocarbon mist (localized)"
      ],
      "readings": {
        "O2": "20.9%",
        "CO": "0 ppm",
        "H2S": "0 ppm",
        "LEL": "0%"
      },
      "summary": "Atmospheric readings normal in open wash bay. Slip hazard from hydraulic oil on floor."
    },
    "sds": {
      "productName": "AW-46 Anti-Wear Hydraulic Fluid",
      "unNumber": "Not Regulated (Petroleum Hydrocarbon)",
      "hazards": "High-pressure skin injection hazard (surgical emergency); mild skin/eye irritant; slip hazard.",
      "ppeRequired": "Medical gloves (nitrile), eye protection, impervious barrier.",
      "firstAid": "Control life-threatening hemorrhage immediately (Direct Pressure -> Tourniquet if arterial bleed soaks through). Note any high-pressure injection site for surgical handover. Flush eyes if splashed.",
      "notes": "Do not delay tourniquet if bright red spurting blood soaks through direct pressure."
    },
    "vitals": {
      "hr": 124,
      "spo2": 95,
      "rr": 24,
      "bp": "96/60",
      "skin": "Pale, cool, diaphoretic",
      "pupils": "4mm PEARL",
      "temp": "36.4 C",
      "trend": {
        "hrDelta": 6,
        "spo2Delta": -2,
        "rrDelta": 2
      }
    },
    "rbsFindings": "Bright red pulsing blood soaking through the right forearm coverall sleeve. Patient winces sharply and pulls back: \"Whoa\u2014watch that arm, it's throbbing like crazy!\"",
    "inspectZones": {
      "head": "Alert, anxious, pale face, beads of sweat on forehead.",
      "neck": "No pain, trachea midline.",
      "chest": "Rapid, symmetrical chest rise; no bruising.",
      "abdomen": "Soft, non-tender.",
      "back": "Intact, no tenderness.",
      "arms": "Deep 8 cm laceration on right anterior forearm with bright red arterial bleeding and hydraulic oil contamination. Patient winces: \"Ow! Don't squeeze right on the cut!\"",
      "legs": "No injuries, strong pedal pulses."
    },
    "questions": {
      "orientation": "Patient: \"I'm Mark, it's Tuesday afternoon at the wash bay\u2014I'm starting to feel lightheaded.\"",
      "pain": "Patient: \"Sharp, burning 9 out of 10 in my right forearm, shooting down to my hand.\"",
      "sample": "Patient: \"No allergies, no meds, healthy. Ate lunch two hours ago.\"",
      "neuro": "Patient: \"No neck or back pain. Fingers on my right hand feel tingly and cold.\"",
      "o2Explain": "Patient: \"Okay, yeah, I'm feeling dizzy\u2014put the mask on.\""
    },
    "meds": {
      "hasMeds": false,
      "medType": "",
      "glucoseIndicated": false,
      "response": "No patient medications are indicated for traumatic hemorrhage."
    }
  },
  {
    "id": "s3_fall_ladder",
    "title": "3. Crusher Deck \u2014 Worker Down by Stairs",
    "category": "Spinal / Trauma",
    "defaultPosition": "prone",
    "dispatch": "Primary crusher deck: millwright is down on the steel grating near the lower catwalk stairs.",
    "patientCount": "1 patient on the grating. 1 operator is waiting at the top of the stairs to guide you.",
    "moiClue": "Fell approximately 10 feet (3 meters) from an upper maintenance platform onto steel grating.",
    "whatHappened": "Operator: \"He slipped on wet coal fines on the upper catwalk and fell about ten feet down onto the grating. He landed hard on his shoulder and back.\"",
    "cSpineRequired": true,
    "cSpineReason": "Fall from height (~10 ft / 3 m) onto steel grating with back/neck tenderness \u2014 high-risk MOI requiring full C-spine stabilization and 2-stage roll.",
    "locType": "conscious",
    "isCardiacArrest": false,
    "needsAirway": false,
    "claustrophobic": true,
    "bleedType": "none",
    "expectedTransport": "collar_load_and_go",
    "gases": {
      "suspected": [
        "Coal Dust (particulate)",
        "Methane (trace near hopper)"
      ],
      "readings": {
        "O2": "20.9%",
        "CO": "2 ppm",
        "H2S": "0 ppm",
        "LEL": "0%"
      },
      "summary": "Atmosphere clear; wet coal fines create slip hazard on grating."
    },
    "sds": {
      "productName": "Bituminous Coal Dust / Fines",
      "unNumber": "UN 1361 (Coal)",
      "hazards": "Combustible dust hazard; mechanical eye/respiratory irritant.",
      "ppeRequired": "Medical PPE, safety glasses, dust/respiratory protection if airborne.",
      "firstAid": "Standard trauma care; flush eyes with saline if dust enters eyes.",
      "notes": "Keep ignition sources away from heavy dust accumulations."
    },
    "vitals": {
      "hr": 108,
      "spo2": 94,
      "rr": 22,
      "bp": "116/74",
      "skin": "Cool, mildly pale",
      "pupils": "3mm PEARL",
      "temp": "36.6 C",
      "trend": {
        "hrDelta": 3,
        "spo2Delta": -1,
        "rrDelta": 1
      }
    },
    "rbsFindings": "No major external bleeding. Patient groans and tightens up when sweeping upper back/left shoulder: \"Ugh\u2014easy on my upper back and neck, it feels jammed up!\"",
    "inspectZones": {
      "head": "Small abrasion above left eyebrow; hard hat cracked nearby.",
      "neck": "Midline cervical tenderness at C5-C6. Patient winces: \"Ow, right there in the middle of my neck\u2014please don't press that.\"",
      "chest": "Tenderness over left lateral ribs; equal air entry.",
      "abdomen": "Soft, non-tender.",
      "back": "Bruising across left scapula and midline tenderness along upper thoracic spine. Patient winces sharply.",
      "arms": "Left shoulder bruised and painful with movement; radial pulses present bilaterally.",
      "legs": "No deformity; patient reports mild tingling in left toes."
    },
    "questions": {
      "orientation": "Patient: \"I'm Dave, we're at the crusher deck. I know what day it is, my neck just really hurts.\"",
      "pain": "Patient: \"Dull, deep 8 out of 10 in my neck and upper back, sharper when I take a deep breath.\"",
      "sample": "Patient: \"Allergic to penicillin. Take ramipril for blood pressure. Ate breakfast at 6.\"",
      "neuro": "Patient: \"Yeah, my neck hurts right in the middle and my left toes feel a bit pins-and-needles.\"",
      "o2Explain": "Patient: \"I really hate things strapped tight over my face, I get claustrophobic\u2014can we use the nose tubes if I need oxygen?\""
    },
    "meds": {
      "hasMeds": false,
      "medType": "",
      "glucoseIndicated": false,
      "response": "No medications indicated; prioritize spinal immobilization and transport."
    }
  },
  {
    "id": "s4_elec",
    "title": "4. Substation 4 \u2014 Electrical Contact",
    "category": "Electrical / Burns",
    "defaultPosition": "side",
    "dispatch": "Substation 4: electrician is down on the rubber mat outside an open MCC cabinet.",
    "patientCount": "1 patient. 1 senior electrician is holding the lockout key by the main disconnect.",
    "moiClue": "High-voltage 600V arc/contact; main breaker is now locked out and verified dead by site electrician.",
    "whatHappened": "Senior Electrician: \"He contacted a live 600-volt busbar inside the MCC and got thrown back about five feet. I hit the E-stop, racked out the breaker, and verified zero energy before calling you in.\"",
    "cSpineRequired": true,
    "cSpineReason": "High-voltage electrical shock throwing the worker 5 feet can cause violent muscle contraction and spinal fractures.",
    "locType": "unconscious_pain",
    "isCardiacArrest": false,
    "needsAirway": true,
    "claustrophobic": false,
    "bleedType": "none",
    "expectedTransport": "collar_load_and_go",
    "gases": {
      "suspected": [
        "Ozone / Arc flash fumes (dissipating)"
      ],
      "readings": {
        "O2": "20.9%",
        "CO": "4 ppm",
        "H2S": "0 ppm",
        "LEL": "0%"
      },
      "summary": "Power confirmed locked out and verified zero-energy. Slight acrid electrical odor; gas monitor normal."
    },
    "sds": {
      "productName": "Electrical Arc Flash / Copper & Insulation Decomposition Fumes",
      "unNumber": "N/A (Thermal / Electrical Hazard)",
      "hazards": "Deep internal tissue/cardiac injury, arrhythmia risk, thermal entry/exit burns.",
      "ppeRequired": "Verify LOTO/zero energy before approach; medical PPE.",
      "firstAid": "Treat for spinal trauma, monitor cardiac rhythm/pulse closely (AED ready), dry sterile dressings on entry/exit burns, high-flow O2.",
      "notes": "Always inspect for both entry and exit burn wounds."
    },
    "vitals": {
      "hr": 116,
      "spo2": 93,
      "rr": 14,
      "bp": "110/70",
      "skin": "Warm, flushed on face, cool extremities",
      "pupils": "4mm, sluggish",
      "temp": "36.8 C",
      "trend": {
        "hrDelta": 5,
        "spo2Delta": -2,
        "rrDelta": -1
      }
    },
    "rbsFindings": "No active bleeding. Silent brow furrow and brief facial grimace when palpating the right palm and lower back.",
    "inspectZones": {
      "head": "Contusion on right forehead; patient silently furrows brow when touched.",
      "neck": "Trachea midline, no visible burn.",
      "chest": "Regular rise and fall; keep AED pads nearby due to arrhythmia risk.",
      "abdomen": "Soft, no bruising.",
      "back": "Charred 4 cm exit burn over left lower lumbar area; slight involuntary twitch and grimace on palpation.",
      "arms": "Charred entry burn across right palm and fingers; brief facial grimace when touched.",
      "legs": "No deformity; pulses present bilaterally."
    },
    "questions": {
      "orientation": "Patient is unconscious (responds only with silent grimace to painful stimuli).",
      "pain": "Unconscious\u2014no verbal response; grimaces silently when burned palm or lower back is palpated.",
      "sample": "Coworker: \"No medical issues I know of, no allergies.\"",
      "neuro": "Unconscious; unable to report numbness or tingling.",
      "o2Explain": "Patient is unconscious; apply high-flow O2 and protect airway."
    },
    "meds": {
      "hasMeds": false,
      "medType": "",
      "glucoseIndicated": false,
      "response": "Patient is unconscious; no oral meds."
    }
  },
  {
    "id": "s5_hypoglycemia",
    "title": "5. Haul Truck Cab \u2014 Drowsy Operator",
    "category": "Medical / Diabetic",
    "defaultPosition": "seated",
    "dispatch": "Ready-line haul truck 412: operator is slumped in the cab seat, mumbling and sweating heavily.",
    "patientCount": "1 patient in the cab. 1 supervisor is standing on the deck outside the door.",
    "moiClue": "Truck was parked and chocked on the ready-line; no collision or trauma occurred.",
    "whatHappened": "Supervisor: \"He pulled into the ready-line, set the park brake, and then didn't come down for shift change. When I climbed up, he was drenched in sweat and barely making sense.\"",
    "cSpineRequired": false,
    "cSpineReason": "Non-traumatic medical emergency (hypoglycemia) in a parked vehicle.",
    "locType": "semi",
    "isCardiacArrest": false,
    "needsAirway": false,
    "claustrophobic": false,
    "bleedType": "none",
    "expectedTransport": "stay_and_stabilize",
    "gases": {
      "suspected": [
        "None \u2014 outdoor ready-line"
      ],
      "readings": {
        "O2": "20.9%",
        "CO": "0 ppm",
        "H2S": "0 ppm",
        "LEL": "0%"
      },
      "summary": "Outdoor ready-line; truck shut down, wheels chocked, atmosphere normal."
    },
    "sds": {
      "productName": "No Hazardous Chemical Exposure (Medical Call)",
      "unNumber": "N/A",
      "hazards": "Risk of rapid neurological decline or airway compromise if blood glucose drops further.",
      "ppeRequired": "Standard medical PPE.",
      "firstAid": "If conscious and able to swallow safely, give oral glucose (15\u201320 g). Reassess LOC and vitals. Do NOT give anything by mouth if unable to swallow.",
      "notes": "Check medical alert tag / insulin pump or pen."
    },
    "vitals": {
      "hr": 112,
      "spo2": 98,
      "rr": 18,
      "bp": "126/78",
      "skin": "Pale, cool, drenched in sweat",
      "pupils": "4mm PEARL",
      "temp": "36.2 C",
      "trend": {
        "hrDelta": 3,
        "spo2Delta": 0,
        "rrDelta": 1
      }
    },
    "rbsFindings": "No bleeding or trauma. Patient furrows brow, grimaces, and lets out a low drowsy groan when shoulders are tapped: \"Mmph... leave me... tired...\"",
    "inspectZones": {
      "head": "Drenched in sweat, drowsy eyes opening to voice.",
      "neck": "No trauma; medical alert necklace visible: 'Type 1 Diabetic'.",
      "chest": "Normal breathing, no injury.",
      "abdomen": "Soft; insulin pump tubing clipped to waistband.",
      "back": "Intact, no pain.",
      "arms": "Trembling slightly; strong radial pulses.",
      "legs": "No injuries."
    },
    "questions": {
      "orientation": "Patient mumbles sluggishly: \"I'm... Sam... wait, where's my lunch...\"",
      "pain": "Patient shakes head slowly and groans: \"No pain... just spinning...\"",
      "sample": "Supervisor: \"He's Type 1 diabetic and skipped lunch during a breakdown. Takes insulin.\"",
      "neuro": "Patient mutters: \"No... neck's fine... just shaky.\"",
      "o2Explain": "Patient blinks slowly and nods faintly."
    },
    "meds": {
      "hasMeds": true,
      "medType": "oral_glucose",
      "glucoseIndicated": true,
      "response": "Patient is able to swallow safely with coaching. After oral glucose, his alertness gradually improves over the next few minutes."
    }
  },
  {
    "id": "s6_cardiac_chest",
    "title": "6. Dry / Locker Room \u2014 Chest Pain",
    "category": "Medical / Cardiac",
    "defaultPosition": "seated",
    "dispatch": "Main dry locker bench: 56-year-old miner is sitting hunched forward clutching his chest.",
    "patientCount": "1 patient on the bench. 2 coworkers are nearby.",
    "moiClue": "Sudden onset heavy chest pressure while walking up the stairs from the dry; no trauma.",
    "whatHappened": "Patient: \"I was walking up the stairs after shift and got this crushing tightness right in the middle of my chest. It won't go away.\"",
    "cSpineRequired": false,
    "cSpineReason": "Non-traumatic acute coronary syndrome / cardiac medical emergency.",
    "locType": "conscious",
    "isCardiacArrest": false,
    "needsAirway": false,
    "claustrophobic": true,
    "bleedType": "none",
    "expectedTransport": "load_and_go",
    "gases": {
      "suspected": [
        "None \u2014 indoor dry facility"
      ],
      "readings": {
        "O2": "20.9%",
        "CO": "0 ppm",
        "H2S": "0 ppm",
        "LEL": "0%"
      },
      "summary": "Indoor change room; air quality normal."
    },
    "sds": {
      "productName": "No Hazardous Chemical Exposure (Cardiac Medical Call)",
      "unNumber": "N/A",
      "hazards": "High risk of sudden cardiac arrest; keep AED staged immediately.",
      "ppeRequired": "Standard medical PPE.",
      "firstAid": "Keep patient at complete rest in position of comfort. Assist with patient's own prescribed Nitroglycerin (check BP >=100 systolic, no PDE-5 inhibitors) and/or chewed ASA 160\u2013325 mg if no allergy/bleeding contraindication. O2 if SpO2 <94% or dyspneic.",
      "notes": "Do not let the patient walk to the ambulance."
    },
    "vitals": {
      "hr": 98,
      "spo2": 93,
      "rr": 22,
      "bp": "148/92",
      "skin": "Ashen grey, cool, clammy",
      "pupils": "3mm PEARL",
      "temp": "36.5 C",
      "trend": {
        "hrDelta": 4,
        "spo2Delta": -2,
        "rrDelta": 2
      }
    },
    "rbsFindings": "No external bleeding or injury. Patient winces clutching sternum: \"Ugh, it's like a vice squeezing my chest and down my left jaw.\"",
    "inspectZones": {
      "head": "Pale, grey complexion, anxious expression.",
      "neck": "No trauma; mild discomfort radiating into left jaw.",
      "chest": "No bruising or deformity; pain is internal substernal pressure.",
      "abdomen": "Soft, mildly nauseous.",
      "back": "No trauma.",
      "arms": "Left arm feels heavy and achy; radial pulses equal.",
      "legs": "No swelling or injury."
    },
    "questions": {
      "orientation": "Patient: \"I'm Rick, I'm in the main dry\u2014I think I'm having a heart attack.\"",
      "pain": "Patient: \"Crushing 8 out of 10 right behind my breastbone, spreading into my left jaw and shoulder.\"",
      "sample": "Patient: \"No allergies. I have nitro spray and chewable aspirin in my locker bag! Had a stent put in 3 years ago. Haven't taken any erectile dysfunction meds.\"",
      "neuro": "Patient: \"No neck injury, just that jaw ache.\"",
      "o2Explain": "Patient: \"A tight mask makes me feel like I'm suffocating\u2014can we try a nasal cannula instead?\""
    },
    "meds": {
      "hasMeds": true,
      "medType": "asa_nitro",
      "glucoseIndicated": false,
      "response": "Patient confirms no ASA allergy and no PDE-5 inhibitors; BP is 148/92. You assist him with chewed ASA (160 mg) and 1 spray of his prescribed sublingual Nitroglycerin. Pain eases slightly from 8/10 to 6/10."
    }
  },
  {
    "id": "s7_crush_leg",
    "title": "7. Maintenance Yard \u2014 Pinned Lower Leg",
    "category": "Crush Injury / Trauma",
    "defaultPosition": "supine",
    "dispatch": "Heavy equipment yard: worker is lying beside a loader bucket with a severely deformed right lower leg.",
    "patientCount": "1 patient. 2 mechanics who jacked the attachment off him are standing back.",
    "moiClue": "Right lower leg was pinned under a heavy steel wear-plate for approximately 25 minutes before coworkers lifted it off.",
    "whatHappened": "Mechanic: \"A 900-pound cutting edge slipped off the cribbing and pinned his right shin for about 25 minutes. We just got the hydraulic jack under it and lifted it clear.\"",
    "cSpineRequired": false,
    "cSpineReason": "Localized lower-extremity crush while kneeling beside cribbing; no head strike or fall.",
    "locType": "conscious",
    "isCardiacArrest": false,
    "needsAirway": false,
    "claustrophobic": false,
    "bleedType": "crush",
    "expectedTransport": "load_and_go",
    "gases": {
      "suspected": [
        "None \u2014 outdoor yard"
      ],
      "readings": {
        "O2": "20.9%",
        "CO": "0 ppm",
        "H2S": "0 ppm",
        "LEL": "0%"
      },
      "summary": "Outdoor yard; load is now cribbed and secured. Atmosphere clear."
    },
    "sds": {
      "productName": "No Chemical Hazard (Crush Syndrome / Trauma)",
      "unNumber": "N/A",
      "hazards": "Crush syndrome (hyperkalemia/rhabdomyolysis/shock) and severe internal/external hemorrhage.",
      "ppeRequired": "Medical PPE, steel-toe boots, hi-vis.",
      "firstAid": "Apply tourniquet proximal to severe crush/bleeding injury per Mine Rescue / OFA crush protocol, high-flow O2 (15 LPM), aggressive shock management (BOA), rapid Load & Go.",
      "notes": "Monitor closely for sudden cardiac arrest after crush release."
    },
    "vitals": {
      "hr": 128,
      "spo2": 94,
      "rr": 26,
      "bp": "92/58",
      "skin": "Pale, cold, clammy",
      "pupils": "4mm PEARL",
      "temp": "36.1 C",
      "trend": {
        "hrDelta": 6,
        "spo2Delta": -2,
        "rrDelta": 2
      }
    },
    "rbsFindings": "Dark red oozing and severe swelling/deformity along the right lower leg. Patient cries out and guards: \"Ow\u2014don't touch my leg, it feels completely crushed!\"",
    "inspectZones": {
      "head": "Alert, distressed, pale.",
      "neck": "No pain, trachea midline.",
      "chest": "Rapid breathing, clear.",
      "abdomen": "Soft, non-tender.",
      "back": "Intact.",
      "arms": "Gripping his thigh; weak, rapid radial pulses.",
      "legs": "Right tibia/fibula visibly crushed and swollen with steady bleeding through torn coveralls; absent distal pedal pulse. Patient winces: \"God, it's throbbing!\""
    },
    "questions": {
      "orientation": "Patient: \"I'm Tyler, I'm in the yard\u2014my leg is wrecked.\"",
      "pain": "Patient: \"10 out of 10 crushing pain in my right shin.\"",
      "sample": "Patient: \"No allergies, no meds, healthy.\"",
      "neuro": "Patient: \"No neck or back pain. I can't feel my right foot at all.\"",
      "o2Explain": "Patient: \"Yeah, give me the oxygen, I feel lightheaded.\""
    },
    "meds": {
      "hasMeds": false,
      "medType": "",
      "glucoseIndicated": false,
      "response": "No patient medications indicated; manage crush hemorrhage, shock, and rapid transport."
    }
  },
  {
    "id": "s8_h2s_sump",
    "title": "8. Tailings Pump Sump \u2014 Gas Exposure",
    "category": "Toxic Gas / H2S",
    "defaultPosition": "side",
    "dispatch": "Tailings pump house doorway: operator is coughing violently and clutching his eyes on the concrete pad.",
    "patientCount": "1 patient on the outside pad. 1 safety watch is upwind at 15 meters.",
    "moiClue": "Worker entered the lower sump room briefly when a stagnant slurry line vented sour gas; exited immediately on personal H2S alarm.",
    "whatHappened": "Safety Watch: \"His H2S monitor went into high alarm at 45 ppm down by the sump valve. He scrambled up the stairs himself and collapsed coughing on the outside pad.\"",
    "cSpineRequired": false,
    "cSpineReason": "Toxic gas inhalation without fall from height or blunt trauma.",
    "locType": "conscious",
    "isCardiacArrest": false,
    "needsAirway": false,
    "claustrophobic": false,
    "bleedType": "none",
    "expectedTransport": "load_and_go",
    "gases": {
      "suspected": [
        "Hydrogen Sulfide (H2S)",
        "Methane (CH4)"
      ],
      "readings": {
        "O2": "20.9% (upwind pad)",
        "CO": "0 ppm",
        "H2S": "0 ppm upwind / 35 ppm inside doorway",
        "LEL": "2% inside doorway"
      },
      "summary": "Upwind pad is clear; DO NOT enter pump house doorway without SCBA. Move patient further upwind if wind shifts."
    },
    "sds": {
      "productName": "Hydrogen Sulfide (H2S / Sour Gas)",
      "unNumber": "UN 1053",
      "hazards": "Fatal if inhaled; rapid olfactory fatigue above 100 ppm; severe eye/airway chemical irritation and delayed pulmonary edema; flammable.",
      "ppeRequired": "Personal 4-Gas Monitor + Medical PPE upwind; SCBA mandatory inside hot zone.",
      "firstAid": "Ensure patient is in fresh upwind air. High-flow O2 (15 LPM NRB). Flush burning eyes with copious water/saline. Monitor airway for swelling/bronchospasm. Rapid transport.",
      "notes": "Never enter an H2S alarm zone without SCBA and backup."
    },
    "vitals": {
      "hr": 118,
      "spo2": 90,
      "rr": 28,
      "bp": "134/84",
      "skin": "Flushed, sweaty",
      "pupils": "3mm, eyes red and tearing",
      "temp": "36.7 C",
      "trend": {
        "hrDelta": 4,
        "spo2Delta": -3,
        "rrDelta": 2
      }
    },
    "rbsFindings": "No external bleeding. Patient coughs harshly and winces: \"My chest and eyes are on fire!\"",
    "inspectZones": {
      "head": "Eyes red, tearing heavily; coughing fits.",
      "neck": "No trauma; mild hoarseness.",
      "chest": "Labored breathing, audible wheezing, diffuse tightness.",
      "abdomen": "Soft.",
      "back": "Intact.",
      "arms": "No injuries; rapid radial pulse.",
      "legs": "No injuries."
    },
    "questions": {
      "orientation": "Patient: \"I'm Josh... outside pump house 2... can't catch my breath.\"",
      "pain": "Patient: \"Burning 7 out of 10 in my eyes and deep in my lungs.\"",
      "sample": "Patient: \"Mild asthma as a kid, no allergies, no meds on me.\"",
      "neuro": "Patient: \"No neck or back pain, just dizzy.\"",
      "o2Explain": "Patient: \"Please\u2014get that oxygen on me now!\""
    },
    "meds": {
      "hasMeds": false,
      "medType": "",
      "glucoseIndicated": false,
      "response": "No patient inhalers on scene; administer 15 LPM high-flow O2 and rapid transport."
    }
  },
  {
    "id": "s9_battery_acid",
    "title": "9. Battery Shop \u2014 Chemical Splash",
    "category": "Hazmat / Chemical Burn",
    "defaultPosition": "seated",
    "dispatch": "Battery charging bay: apprentice is crouched near the eyewash station holding his face and left arm.",
    "patientCount": "1 patient. 1 journeyman is turning on the emergency shower valve.",
    "moiClue": "A 24V haul-truck battery vented and ruptured while disconnecting jumper cables, splashing sulfuric acid onto face, eyes, and left forearm.",
    "whatHappened": "Journeyman: \"The battery popped when a wrench arced across the post\u2014acid splashed right across his left cheek, eye, and forearm!\"",
    "cSpineRequired": false,
    "cSpineReason": "Chemical splash injury without fall or blast throw.",
    "locType": "conscious",
    "isCardiacArrest": false,
    "needsAirway": false,
    "claustrophobic": false,
    "bleedType": "none",
    "expectedTransport": "load_and_go",
    "gases": {
      "suspected": [
        "Hydrogen (H2 \u2014 explosive near charging)",
        "Sulfuric Acid Mist"
      ],
      "readings": {
        "O2": "20.9%",
        "CO": "0 ppm",
        "H2S": "0 ppm",
        "LEL": "4% near bench (0% at eyewash)"
      },
      "summary": "Eliminate all ignition sources near battery bench. Eyewash area is safe."
    },
    "sds": {
      "productName": "Sulfuric Acid (Battery Electrolyte, 30\u201338%)",
      "unNumber": "UN 2796",
      "hazards": "Severe corrosive chemical burns to eyes and skin; violent reaction with water if concentrated (always use copious continuous flush); charging produces explosive hydrogen gas.",
      "ppeRequired": "Chemical-resistant gloves (nitrile/neoprene), splash goggles/face shield.",
      "firstAid": "Flush eyes and skin continuously with copious clean water for at least 15\u201320 minutes. Remove contaminated clothing/jewelry while flushing. Do NOT neutralize with baking soda/alkalis. Loosely cover burns after flushing and transport.",
      "notes": "Flush from inner corner of eye outward so runoff does not contaminate the uninjured eye."
    },
    "vitals": {
      "hr": 114,
      "spo2": 98,
      "rr": 22,
      "bp": "138/86",
      "skin": "Red, blistered patches on left cheek and forearm",
      "pupils": "Right 3mm PEARL; left eye swollen shut",
      "temp": "36.7 C",
      "trend": {
        "hrDelta": 2,
        "spo2Delta": 0,
        "rrDelta": 1
      }
    },
    "rbsFindings": "No hemorrhage. Red chemical burn patches on left cheek and forearm. Patient winces: \"Ah! Don't touch my arm, it's burning!\"",
    "inspectZones": {
      "head": "Redness on left cheek; left eye tearing and squeezed shut from acid splash.",
      "neck": "Clear, no inhalation burn signs.",
      "chest": "Normal breathing, uninjured.",
      "abdomen": "Soft.",
      "back": "Intact.",
      "arms": "Acid-soaked left sleeve with reddened, stinging skin on forearm.",
      "legs": "No injuries."
    },
    "questions": {
      "orientation": "Patient: \"I'm Kyle, I'm in the battery bay\u2014my eye is on fire!\"",
      "pain": "Patient: \"9 out of 10 searing burn in my left eye and arm.\"",
      "sample": "Patient: \"No allergies, no meds, no contact lenses.\"",
      "neuro": "Patient: \"No neck or back pain.\"",
      "o2Explain": "Patient: \"My breathing is okay, just keep flushing my eye!\""
    },
    "meds": {
      "hasMeds": false,
      "medType": "",
      "glucoseIndicated": false,
      "response": "No medications; continuous copious water irrigation (15\u201320 min) is the priority."
    }
  },
  {
    "id": "s10_cardiac_arrest",
    "title": "10. Lunchroom \u2014 Witnessed Collapse",
    "category": "Cardiac Arrest / CPR-AED",
    "defaultPosition": "supine",
    "dispatch": "Shop lunchroom: 59-year-old welder collapsed out of his chair and is not moving on the floor.",
    "patientCount": "1 patient on the tile floor. 3 coworkers are standing around looking panicked.",
    "moiClue": "Witnessed sudden medical collapse from a seated lunch table chair; no significant trauma.",
    "whatHappened": "Coworker: \"He stood up to grab his coffee, grabbed his chest, and dropped straight to the floor about 60 seconds ago. Nobody has started CPR yet.\"",
    "cSpineRequired": false,
    "cSpineReason": "Witnessed medical cardiac arrest from standing/seated height; immediate CPR and AED defibrillation take absolute priority.",
    "locType": "unresponsive_arrest",
    "isCardiacArrest": true,
    "needsAirway": true,
    "claustrophobic": false,
    "bleedType": "none",
    "expectedTransport": "load_and_go",
    "gases": {
      "suspected": [
        "None \u2014 indoor lunchroom"
      ],
      "readings": {
        "O2": "20.9%",
        "CO": "0 ppm",
        "H2S": "0 ppm",
        "LEL": "0%"
      },
      "summary": "Indoor lunchroom; scene safe, AED wall cabinet is 5 meters away."
    },
    "sds": {
      "productName": "No Hazardous Chemical Exposure (Sudden Cardiac Arrest)",
      "unNumber": "N/A",
      "hazards": "Immediate life threat \u2014 brain injury begins within 4\u20136 minutes without CPR.",
      "ppeRequired": "Medical gloves + pocket mask / BVM with HEPA filter.",
      "firstAid": "Confirm unresponsive & absent normal breathing/pulse (<=10 sec). Start high-quality CPR (30:2, 100\u2013120/min, 5\u20136 cm depth) immediately. Apply AED as soon as it arrives and follow prompts. Deliver BVM ventilations with 15 LPM O2.",
      "notes": "Minimize interruptions in chest compressions."
    },
    "vitals": {
      "hr": 0,
      "spo2": 0,
      "rr": 0,
      "bp": "0/0",
      "skin": "Cyanotic, cool, mottled",
      "pupils": "6mm, fixed",
      "temp": "36.3 C",
      "trend": {
        "hrDelta": 0,
        "spo2Delta": 0,
        "rrDelta": 0
      }
    },
    "rbsFindings": "No external bleeding. Patient is completely limp and unresponsive \u2014 no wince, no carotid pulse, no normal breathing (occasional agonal gasp).",
    "inspectZones": {
      "head": "Cyanotic lips, unresponsive.",
      "neck": "Absent carotid pulse.",
      "chest": "No chest rise; bare chest ready for AED pads.",
      "abdomen": "Soft.",
      "back": "Intact.",
      "arms": "Pulseless, cool.",
      "legs": "No injuries."
    },
    "questions": {
      "orientation": "Patient is in cardiac arrest \u2014 unresponsive.",
      "pain": "Unresponsive.",
      "sample": "Coworker: \"He's had high blood pressure and mentioned heartburn this morning.\"",
      "neuro": "Unresponsive.",
      "o2Explain": "Patient is in cardiac arrest \u2014 ventilate via BVM with 15 LPM O2 during CPR."
    },
    "meds": {
      "hasMeds": false,
      "medType": "",
      "glucoseIndicated": false,
      "response": "No oral meds; immediate CPR and AED."
    }
  },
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
      "skin": "Cyanotic lips, cool, clammy",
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
      "head": "Cyanotic around mouth; harness clear of neck.",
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
      "skin": "Pale, cold, clammy",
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
      "skin": "Pale, cool, sweaty",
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
      "arms": "No trauma; rapid weak radial pulses.",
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
    }
  }
];
