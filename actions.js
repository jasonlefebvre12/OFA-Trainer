// WorkSafeBC OFA & Mine Rescue — Clinical Commands & First Aid Kit Actions (actions.js)
(function (OFA) {
  "use strict";

  const $ = (id) => document.getElementById(id);

  function stripSpeechSpoiler(str) {
    return String(str || "")
      .replace(/^Patient\s*\([^)]*\):\s*/i, "")
      .replace(/^Patient:\s*/i, "")
      .replace(/\(slurred\)/gi, "")
      .replace(/\(2-word bursts\)/gi, "")
      .trim();
  }

  function slurText(str) {
    const clean = stripSpeechSpoiler(str).replace(/^"+|"+$/g, "");
    if (!clean) return "\"Uhh... dunno... wha' happened...?\"";
    const words = clean.split(/\s+/).slice(0, 14);
    const slurred = words.map((w, i) => {
      let out = w.replace(/ing\b/gi, "in'").replace(/the\b/gi, "th'");
      if (i % 4 === 2) out += "...";
      return out;
    }).join(" ");
    return "\"" + slurred + "...\"";
  }

  function executeCommand(cmd, target) {
    const state = OFA.state;
    const { getCommandLabel, getActiveScenario, addMessage, hideAutocomplete, closeDrawer, closeKitDrawer, advanceTurnEvents, updateGameHeader, renderHints, saveSession, showToast, openDebrief, markBigMove, checkCSpineRoll, handleCSpineHandoff, isCoOrSmokeScenario, getGcsDisplay, checkSecondaryOrder, checkPostMoveABCComplete } = OFA;
    if (!state || !cmd) return;
    hideAutocomplete();
    $("commandInput").value = "";
    closeDrawer();
    closeKitDrawer();

    const sc = getActiveScenario();
    const f = state.flags;
    const talkTarget = target || "";
    const targetPrefix = talkTarget === "lpo" ? "[To LPO] " : (talkTarget === "patient" ? "[To Patient] " : "");

    if (cmd.id !== "set_o2_flow") addMessage("You", targetPrefix + getCommandLabel(cmd), "user");

    switch (cmd.id) {
      // 1. PPE
      case "ppe_medical": {
        const wasSoiled = f.glovesContaminated;
        f.ppeMedical = true;
        f.glovesContaminated = false;
        addMessage("Observation", wasSoiled
          ? "You safely doff your blood-saturated gloves and don fresh medical PPE (clean nitrile gloves, mask, and eye protection)."
          : "You put on nitrile medical gloves, eye protection, and mask.", "observation");
        break;
      }
      case "ppe_gas_monitor":
        f.ppeGasMonitor = true;
        addMessage("Gas Monitor", "Personal 5-gas monitor powered on, bump-checked, and clipped to your breathing zone. Live readings: O2 " + sc.gases.readings.O2 + " | CO " + sc.gases.readings.CO + " | H2S " + sc.gases.readings.H2S + " | LEL " + sc.gases.readings.LEL + ".", "gas");
        break;
      case "ppe_scba":
        f.ppeScba = true;
        addMessage("Observation", "SCBA donned and air supply verified. You are protected for IDLH/toxic gas hot zones.", "observation");
        break;

      // 2. Scene Safety & Survey (with LPO vs Patient routing)
      case "scene_safety":
        if (talkTarget === "patient") {
          if (sc.locType === "unconscious_pain" || sc.locType === "unresponsive_arrest") {
            addMessage("Observation", "No response from the patient — ask the LPO or check the scene yourself.", "observation");
          } else if (sc.locType === "semi") {
            addMessage("Patient", "\"Uhh... dunno... room's spinnin'...\"", "patient");
          } else {
            addMessage("Patient", "\"I'm kind of busy being hurt here — maybe ask the LPO if the scene is safe!\"", "patient");
          }
        } else {
          f.sceneSafety = true;
          addMessage("LPO", sc.gases.summary, "bystander");
        }
        break;
      case "assess_moi":
        f.moiAssessed = true;
        addMessage("LPO", "Mechanism of Injury (MOI): " + sc.moiClue, "bystander");
        break;
      case "check_patients":
        if (talkTarget === "patient") {
          if (sc.locType === "unconscious_pain" || sc.locType === "unresponsive_arrest") {
            addMessage("Observation", "No response from the patient — ask the LPO for a headcount.", "observation");
          } else if (sc.locType === "semi") {
            addMessage("Patient", "\"Jus'... me... I think...\"", "patient");
          } else {
            addMessage("Patient", "\"Pretty sure it's just me, unless someone else went down while I wasn't looking!\"", "patient");
          }
        } else {
          f.patientsChecked = true;
          addMessage("LPO", sc.patientCount, "bystander");
        }
        break;
      case "check_gases":
        if (talkTarget === "patient") {
          if (sc.locType === "unconscious_pain" || sc.locType === "unresponsive_arrest") {
            addMessage("Observation", "No response from the patient — check with the LPO or your 5-gas monitor.", "observation");
          } else if (sc.locType === "semi") {
            addMessage("Patient", "\"Smells... kinda weird... dunno...\"", "patient");
          } else {
            addMessage("Patient", "\"I'm not wearing the area monitor — ask the LPO what's in the air here!\"", "patient");
          }
        } else {
          f.gasesChecked = true;
          addMessage("LPO / Gas Monitor",
            "Common / Suspected Gases: " + sc.gases.suspected.join(", ") +
            "\nReadings — O2: " + sc.gases.readings.O2 + " | CO: " + sc.gases.readings.CO + " | H2S: " + sc.gases.readings.H2S + " | LEL: " + sc.gases.readings.LEL +
            "\n" + sc.gases.summary,
            "gas");
        }
        break;
      case "lookup_sds":
        if (talkTarget === "patient") {
          if (sc.locType === "unconscious_pain" || sc.locType === "unresponsive_arrest") {
            addMessage("Observation", "No response from the patient — ask the LPO to pull the SDS sheet.", "observation");
          } else if (sc.locType === "semi") {
            addMessage("Patient", "\"S-D... wha'...? Can't... read nuthin'...\"", "patient");
          } else {
            addMessage("Patient", "\"Sure, let me just pull out my laptop while I'm sitting here hurt — ask the LPO!\"", "patient");
          }
        } else {
          f.sdsChecked = true;
          addMessage("LPO / SDS",
            "Product: " + sc.sds.productName + " (" + sc.sds.unNumber + ")" +
            "\nHazards: " + sc.sds.hazards +
            "\nPPE: " + sc.sds.ppeRequired +
            "\nFirst Aid: " + sc.sds.firstAid,
            "sds");
        }
        break;
      case "call_merp":
        f.merpCalled = true;
        if (state.merpCalledTurn < 0) state.merpCalledTurn = state.turn;
        addMessage("Dispatch", sc.merpMessage || "MERP activated. Mine Rescue backup, ambulance (ETA ~" + state.emsEta + " min), and AED/trauma kit are en route to your location.", "dispatch");
        break;
      case "call_stars": {
        f.starsCalled = true;
        const advice = [];
        if (state.vomitingActive) {
          advice.push(f.packaged
            ? "Airway first — tilt the packaged spine board as a unit onto its side immediately, suction/clear the mouth, and reassess ABCs."
            : "Roll the patient onto their side immediately to drain the airway, suction/clear, and reassess ABCs.");
        } else if (sc.isCardiacArrest || state.dynamicArrest) {
          advice.push("Keep high-quality 30:2 chest compressions going with minimal pauses; follow AED voice prompts and call Stand Clear before every analysis and shock.");
        } else {
          if (sc.bleedType !== "none" && !f.bleedControlled) advice.push("Priority is hemorrhage control — direct pressure with a sterile pad, or tourniquet high and tight if arterial/crush.");
          if (sc.isCopd && (state.o2Flow === "10 LPM" || state.o2Flow === "15 LPM")) advice.push("Watch respiratory drive on COPD — titrate O2 down to a nasal cannula (3–5 LPM) rather than shutting O2 off.");
          else if (state.o2Flow === "Off" && state.liveVitals.spo2 < 94) advice.push("Patient is hypoxic (SpO2 " + state.liveVitals.spo2 + "%) — get supplemental oxygen flowing.");
          if (sc.meds && sc.meds.epipenIndicated && !f.epipenGiven) advice.push("Anaphylaxis — administer Epinephrine auto-injector into the mid-outer thigh right away.");
          if (sc.meds && sc.meds.naloxoneIndicated && !f.naloxoneGiven) advice.push("Suspected opioid overdose — support ventilations and administer Naloxone nasal spray.");
          if (sc.goldenHour && !f.rendezvousDone) advice.push("This is a time-critical Golden Hour call — package and consider driving the ETV down to rendezvous with the ambulance.");
        }
        if (!advice.length) advice.push("Your primary interventions look solid. Keep monitoring ABCs, maintain warmth, and prepare a concise handover for EMS (ETA " + (f.merpCalled ? state.emsEta + " min" : "MERP not called yet") + ").");
        addMessage("STARS Consult", "STARS Flight Medic on phone: \"" + advice.join(" ") + "\"", "dispatch");
        break;
      }

      // 3. Initial Contact & LOC
      case "dont_move_intro":
        if (talkTarget === "lpo") {
          addMessage("LPO", "\"Relax, I'm not the one hurt — I'm the one who called you! Go talk to the patient.\"", "bystander");
        } else {
          f.introConsent = true;
          if (sc.locType === "conscious") {
            addMessage("Patient", "\"Okay, I'm staying still — yeah, please help me!\"", "patient");
          } else if (sc.locType === "semi") {
            addMessage("Patient", "\"Uhhh... okay... yeah... help...\"", "patient");
          } else {
            addMessage("Observation", "No verbal response — patient does not move. Implied consent applies.", "observation");
          }
        }
        break;
      case "check_loc":
        f.locChecked = true;
        if (sc.locType === "conscious") addMessage("Observation", "AVPU: Alert & verbal (conscious). Speaks in full sentences.", "observation");
        else if (sc.locType === "semi") addMessage("Observation", "AVPU: Verbal (semi-conscious). Eyes open to loud voice; drowsy, slurred speech.", "observation");
        else addMessage("Observation", "No response to voice.", "observation");
        break;
      case "sternum_rub":
        f.sternumRubDone = true;
        f.locChecked = true;
        if (sc.locType === "conscious") addMessage("Patient", "\"Ow—hey! I'm awake, you don't need to pinch my finger!\"", "patient");
        else if (sc.locType === "semi") addMessage("Patient", "Patient winces, groans loudly, and pulls their hand away from the nail bed pinch.", "patient");
        else if (sc.locType === "unconscious_pain") addMessage("Observation", "Fingernail bed pinch elicits a facial grimace and slight withdrawal (AVPU: Pain-responsive).", "observation");
        else addMessage("Observation", "No response to fingernail bed pinch / trapezius squeeze — patient is limp and unresponsive (AVPU: Unresponsive).", "observation");
        break;

      // 4. Positioning, C-Spine & Support
      case "take_cspine":
        if (state.seizureActive) {
          state.seizureRestraintError = true;
          addMessage("Observation", "Patient is actively seizing! Do NOT hold C-spine or restrain them — call 'Advise stand clear of patient' and let them seize safely.", "emergency", true);
        } else {
          handleCSpineHandoff(sc, "you", "cspine", "Observation", "You take manual inline C-spine stabilization of the patient's head and neck.", "observation");
        }
        break;
      case "team_take_cspine":
        handleCSpineHandoff(sc, "team", "cspine", "Team", "Teammate takes manual inline C-spine stabilization at the head. Your hands are free.", "team");
        break;
      case "take_trap_squeeze":
        handleCSpineHandoff(sc, "you", "trap", "Observation", "You lock into a trap squeeze with forearms along the sides of the head and hands gripping the upper traps.", "observation");
        break;
      case "team_trap_squeeze":
        handleCSpineHandoff(sc, "team", "trap", "Team", "Teammate takes the trap squeeze at the head for the move. Your hands are free.", "team");
        break;
      case "take_sternum_spine":
        handleCSpineHandoff(sc, "you", "sternum", "Observation", "You lock into a sternum-spine grip, sandwiching the head, chest, and upper back inline.", "observation");
        break;
      case "team_sternum_spine":
        handleCSpineHandoff(sc, "team", "sternum", "Team", "Teammate takes the sternum-spine grip for the move. Your hands are free.", "team");
        break;
      case "support_limb":
        f.limbSupported = true;
        addMessage("Observation", "You manually support and stabilize the injured limb above and below the injury site.", "observation");
        break;
      case "team_support_limb":
        f.limbSupported = true;
        addMessage("Team", "Teammate supports and stabilizes the injured limb. Your hands are free.", "team");
        break;
      case "support_head":
        f.headSupported = true;
        addMessage("Observation", "You support the patient's head in a neutral position.", "observation");
        break;
      case "team_support_head":
        f.headSupported = true;
        addMessage("Team", "Teammate supports the patient's head. Your hands are free.", "team");
        break;
      case "team_setup_move":
        f.teamSetupMove = true;
        addMessage("Team", "Team positioned along the patient's shoulders, hips, and legs, ready to move on your count.", "team");
        break;
      case "move_side":
        if (sc.cSpineRequired && !f.cSpineHeld) {
          f.cSpineBroken = true;
          addMessage("Observation", "Patient is moved onto their side without manual head/neck stabilization.", "observation");
        } else {
          addMessage("Observation", "Patient positioned smoothly onto their side" + (f.cSpineHeld ? " with inline C-spine control." : "."), "observation");
        }
        checkCSpineRoll(sc);
        state.position = "side";
        f.stage1Done = true;
        markBigMove();
        if (state.vomitingActive) {
          state.turnedSideForVomit = true;
          addMessage("Observation", "Emesis drains outward from the mouth.", "observation");
        }
        break;
      case "move_supine":
        if (sc.cSpineRequired && !f.cSpineHeld) f.cSpineBroken = true;
        if (state.position === "prone" && sc.cSpineRequired && !f.stage1Done) {
          addMessage("Observation", "Patient is prone; unable to roll directly to supine in a single move.", "observation");
        } else {
          checkCSpineRoll(sc);
          state.position = "supine";
          markBigMove();
          addMessage("Observation", "Patient is now lying supine" + (f.cSpineHeld ? " with inline C-spine control maintained." : "."), "observation");
        }
        break;
      case "move_prone":
        if (sc.cSpineRequired && !f.cSpineHeld) f.cSpineBroken = true;
        checkCSpineRoll(sc);
        state.position = "prone";
        markBigMove();
        addMessage("Observation", "Patient is positioned prone (face-down). Note: anterior airway and chest access are restricted while prone.", "observation");
        break;
      case "tilt_board_vomit":
        if (!f.packaged) {
          addMessage("Observation", "Patient is not currently packaged on a board — use 'Move patient to recovery position' or 'Move patient: Side' instead.", "observation");
        } else {
          f.boardTiltedForVomit = true;
          state.turnedSideForVomit = true;
          markBigMove();
          addMessage("Team", "Team tilts the packaged spine board / scoop stretcher smoothly onto its side as a single unit, keeping spinal alignment intact while emesis drains outward.", "team");
        }
        break;
      case "move_recovery":
        if (sc.cSpineRequired && !f.cSpineHeld) f.cSpineBroken = true;
        checkCSpineRoll(sc);
        state.position = "side";
        markBigMove();
        if (state.vomitingActive) {
          state.turnedSideForVomit = true;
          addMessage("Observation", "Patient rolled into recovery position (side-lying)" + (f.cSpineHeld ? " with C-spine control" : "") + ". Emesis drains outward.", "observation");
        } else {
          addMessage("Observation", "Patient rolled into the side-lying recovery position.", "observation");
        }
        break;
      case "move_comfort":
        if (sc.cSpineRequired) {
          f.cSpineBroken = true;
          addMessage("Observation", "Patient moved into a seated/upright position despite suspected spinal trauma.", "emergency", true);
        } else {
          addMessage("Observation", "Patient positioned semi-sitting / upright in a position of comfort to ease breathing.", "observation");
        }
        state.position = "seated";
        markBigMove();
        break;

      // 5. Airway & Breathing
      case "open_airway":
        if (state.position === "prone") {
          addMessage("Observation", "Airway cannot be properly opened while face-down (prone). Roll patient supine first.", "observation");
        } else {
          f.airwayOpened = true;
          addMessage("Observation", f.cSpineHeld ? "Airway opened using a modified jaw-thrust maneuver." : "Airway opened using head-tilt, chin-lift.", "observation");
        }
        break;
      case "team_jaw_thrust":
        if (state.position === "prone") {
          addMessage("Observation", "Airway is not accessible for a jaw-thrust while patient is prone.", "observation");
        } else {
          f.airwayOpened = true;
          f.teamJawThrust = true;
          addMessage("Team", "Teammate maintains a continuous modified jaw-thrust to keep the airway open. Your hands are free.", "team");
        }
        break;
      case "check_airway":
        f.airwayChecked = true;
        if (f.abcDueAfterMove) { f.postMoveA = true; checkPostMoveABCComplete(); }
        if (state.position === "prone") {
          addMessage("Observation", "Cannot visually inspect inside the mouth while patient is prone. Roll supine first.", "observation");
        } else if (state.vomitingActive) {
          addMessage("Observation", "Liquid emesis pooling in the mouth with loud gurgling.", "emergency", true);
        } else {
          addMessage("Observation", "Airway checked: mouth is clear of blood, vomit, or foreign objects." + (f.opaInserted ? " OPA is seated cleanly." : ""), "observation");
        }
        break;
      case "check_breathing":
        f.breathingChecked = true;
        if (f.abcDueAfterMove) { f.postMoveB = true; checkPostMoveABCComplete(); }
        if ((sc.isCardiacArrest || state.dynamicArrest)) {
          addMessage("Observation", "No normal breathing detected — only an isolated agonal gasp.", "emergency", true);
        } else {
          addMessage("Observation", "Breathing present — rate approx. " + state.liveVitals.rr + " /min.", "observation");
        }
        break;
      case "reassess_abcs":
        f.airwayChecked = true;
        f.breathingChecked = true;
        f.pulseChecked = true;
        if (f.abcDueAfterMove) {
          f.abcDueAfterMove = false;
          f.abcReassessedAfterMove = true;
        }
        if ((sc.isCardiacArrest || state.dynamicArrest)) {
          addMessage("Observation", "ABC Reassessment: Airway open, no normal breathing, no carotid pulse.", "emergency", true);
        } else {
          addMessage("Observation",
            "ABC Reassessment" + (f.bigMoveOccurred ? " (post-move)" : "") + ":\n" +
            "• Airway: " + (state.vomitingActive ? "OBSTRUCTED (emesis/gurgling!)" : "Patent" + (f.opaInserted ? " (OPA seated)" : "")) + "\n" +
            "• Breathing: " + state.liveVitals.rr + " /min\n" +
            "• Circulation: Pulse " + state.liveVitals.hr + " bpm, skin " + state.liveVitals.skin.toLowerCase() + (sc.bleedType !== "none" ? (f.bleedControlled ? " (bleeding controlled)" : " (ACTIVE BLEEDING!)") : ""),
            "observation");
        }
        break;
      case "clear_airway":
        if (state.vomitingActive) {
          if (f.packaged && !f.boardTiltedForVomit) {
            addMessage("Observation", "Patient is strapped supine on the board — fluid continues pooling in the throat! Tilt/roll the packaged board as a unit onto its side first.", "emergency", true);
          } else if (!state.turnedSideForVomit && state.position !== "side") {
            addMessage("Observation", "Fluid continues to pool in the back of the throat while the patient is supine.", "emergency", true);
          } else {
            state.vomitingActive = false;
            state.vomitCleared = true;
            addMessage("Observation", "Airway wiped and cleared on their side. Gurgling stops and respirations sound clear.", "observation");
          }
        } else {
          addMessage("Observation", "Mouth checked and cleared — no secretions or obstructions present.", "observation");
        }
        break;
      case "encourage_cough":
        f.coughEncouraged = true;
        if (sc.locType === "unconscious_pain" || sc.locType === "unresponsive_arrest") {
          addMessage("Observation", "Patient is unresponsive and unable to cough.", "observation");
        } else if (sc.chokingType === "partial") {
          if (sc.delayedArrestOnCough && state.coughRelievedTurn < 0) {
            state.coughRelievedTurn = state.turn;
            addMessage("Patient", "Patient coughs hard and spits out a chunk of food: \"Whoa... okay, I think that cleared it... I feel a bit better...\" He is still pale, sweating, and breathing heavily.", "patient");
          } else {
            addMessage("Observation", "You encourage the patient to keep coughing forcefully to clear the airway.", "observation");
          }
        } else if (sc.chokingType === "complete") {
          addMessage("Observation", "Patient cannot speak or produce an effective cough — complete airway obstruction.", "emergency", true);
        } else {
          addMessage("Observation", "Patient coughs lightly; airway remains clear.", "observation");
        }
        break;
      case "back_blows":
        f.backBlowsDone = true;
        if (sc.locType === "unconscious_pain" || sc.locType === "unresponsive_arrest") {
          addMessage("Observation", "Patient is unresponsive — back blows are for conscious foreign-body obstructions.", "observation");
        } else if (sc.chokingType === "complete") {
          addMessage("Observation", "You support the patient's upper body and deliver 5 firm back blows between the shoulder blades.", "observation");
        } else {
          addMessage("Observation", "No complete foreign-body airway obstruction is present.", "observation");
        }
        break;
      case "ab_thrusts":
        f.abThrustsDone = true;
        if (sc.locType === "unconscious_pain" || sc.locType === "unresponsive_arrest") {
          addMessage("Observation", "Patient is unresponsive — lay supine and begin chest compressions if obstructed.", "observation");
        } else if (sc.chokingType === "complete") {
          addMessage("Observation", "You deliver 5 firm inward-and-upward abdominal thrusts (or chest thrusts if required).", "observation");
        } else {
          addMessage("Observation", "No complete foreign-body airway obstruction is present.", "observation");
        }
        break;
      case "start_cpr":
        if (state.position !== "supine") {
          addMessage("Observation", "Roll the patient flat (supine) onto a firm surface before starting chest compressions.", "observation");
        } else if (sc.isCardiacArrest || state.dynamicArrest) {
          f.cprStarted = true;
          state.cprRounds = (state.cprRounds || 0) + 1;
          if (sc.roscAfterShocks && (state.aedShocksDelivered || 0) >= sc.roscAfterShocks && !state.roscAchieved) {
            state.roscAchieved = true;
            state.dynamicArrest = false;
            state.aedPhase = "rosc";
            state.liveVitals.hr = 76;
            state.liveVitals.rr = 10;
            state.liveVitals.spo2 = 91;
            addMessage("Observation", "Round " + state.cprRounds + ": During compressions, the patient groans softly and takes a spontaneous breath! Pause compressions — check carotid pulse and breathing, maintain airway/O2, and prepare for rapid transport.", "observation");
          } else if (f.aedApplied && state.aedPhase === "cpr") {
            state.aedPhase = "awaiting_clear_analyze";
            addMessage("Team", "Round " + state.cprRounds + ": 30 high-quality chest compressions delivered (100–120/min, 5–6 cm depth, full chest recoil). After 2 minutes of CPR, AED prompts: 'Don't touch patient. Analyzing.'", "team");
          } else {
            addMessage("Team", "Round " + state.cprRounds + ": 30 high-quality chest compressions delivered (100–120/min, 5–6 cm depth, full chest recoil).", "team");
          }
        } else {
          addMessage("Observation", "Patient has a palpable pulse — chest compressions are not indicated.", "observation");
        }
        break;
      case "team_take_cpr":
        if (state.position !== "supine") {
          addMessage("Observation", "Patient must be supine on a firm surface for chest compressions.", "observation");
        } else {
          f.cprStarted = true;
          addMessage("Team", (sc.isCardiacArrest || state.dynamicArrest)
            ? "Teammate takes over chest compressions cleanly. Your hands are free."
            : "Patient has a palpable pulse — chest compressions are not indicated.", (sc.isCardiacArrest || state.dynamicArrest) ? "team" : "observation");
        }
        break;
      case "shock_patient":
        if (!f.aedApplied) {
          addMessage("Observation", "AED pads are not attached yet — apply the AED from the Kit first.", "observation");
        } else if (!(sc.isCardiacArrest || state.dynamicArrest)) {
          addMessage("Observation", "AED: 'Don't touch patient. Analyzing... No shock advised.' Patient has a pulse and is not in cardiac arrest.", "observation");
        } else if (state.aedPhase === "awaiting_clear_shock") {
          if (!state.standClearAdvised) {
            f.shockDelivered = true;
            f.shockWithoutClear = true;
            state.aedShocksDelivered = (state.aedShocksDelivered || 0) + 1;
            state.aedPhase = "cpr";
            addMessage("Observation", "Shock delivered WITHOUT advising everyone to stand clear! Always call 'Stand clear' before pressing the flashing shock button. AED: 'Shock delivered. Start CPR.'", "emergency", true);
          } else {
            f.shockDelivered = true;
            state.standClearAdvised = false;
            state.aedShocksDelivered = (state.aedShocksDelivered || 0) + 1;
            state.aedPhase = "cpr";
            addMessage("Team", "Everyone is clear — flashing shock button pressed. AED: 'Shock delivered (Shock " + state.aedShocksDelivered + "). Start CPR.'", "team");
          }
        } else {
          if (!state.standClearAdvised) {
            addMessage("Observation", "AED: 'Motion detected — don't touch patient!' Advise everyone to stand clear before analyzing rhythm.", "emergency", true);
          } else {
            state.standClearAdvised = false;
            state.aedAnalyzeCount = (state.aedAnalyzeCount || 0) + 1;
            const noShockLimit = sc.aedNoShockCount || 0;
            if (state.aedAnalyzeCount <= noShockLimit) {
              state.aedPhase = "cpr";
              addMessage("Observation", "AED: 'Analyzing... No shock advised. Start CPR.'", "observation");
            } else {
              state.aedPhase = "awaiting_clear_shock";
              addMessage("Team", "AED: 'Shock advised. Don't touch patient. Press flashing shock button.' (Advise stand clear, then press Analyze / Shock patient.)", "team");
            }
          }
        }
        break;
      case "advise_stand_clear":
        state.standClearAdvised = true;
        if (state.seizureActive) {
          state.seizureActive = false;
          state.seizureCleared = true;
          f.cSpineHeld = false;
          f.cSpinePassedOff = false;
          f.cSpineHolder = "";
          f.cSpineGrip = "";
          addMessage("Team", "You call out: 'Stand clear!' Everyone releases the patient (including C-spine), clears hard objects away, and lets them seize safely. After ~60 seconds, convulsions stop and the patient is post-ictal — reassess ABCs and protect the airway.", "team");
        } else {
          addMessage("Team", "You call out: 'I'm clear, you're clear, everyone stand clear — do not touch the patient!' Team steps back.", "team");
        }
        break;


      // 6. Physical Assessment & Vitals
      case "check_pulse_carotid":
        f.pulseChecked = true;
        if (f.abcDueAfterMove) { f.postMoveC = true; checkPostMoveABCComplete(); }
        addMessage("Observation", (sc.isCardiacArrest || state.dynamicArrest)
          ? "Carotid pulse: Absent."
          : "Carotid pulse: Present, " + state.liveVitals.hr + " bpm.", "observation");
        break;
      case "check_pulse_radial_rh":
        f.pulseChecked = true;
        if (f.abcDueAfterMove) { f.postMoveC = true; checkPostMoveABCComplete(); }
        addMessage("Observation", (sc.isCardiacArrest || state.dynamicArrest)
          ? "Right radial pulse: Absent."
          : "Right radial pulse: Present, " + state.liveVitals.hr + " bpm.", "observation");
        break;
      case "check_pulse_radial_lh":
        f.pulseChecked = true;
        if (f.abcDueAfterMove) { f.postMoveC = true; checkPostMoveABCComplete(); }
        addMessage("Observation", (sc.isCardiacArrest || state.dynamicArrest)
          ? "Left radial pulse: Absent."
          : "Left radial pulse: Present, " + state.liveVitals.hr + " bpm.", "observation");
        break;
      case "check_pulse_pedal":
        f.pulseChecked = true;
        if (f.abcDueAfterMove) { f.postMoveC = true; checkPostMoveABCComplete(); }
        addMessage("Observation", (sc.isCardiacArrest || state.dynamicArrest)
          ? "Pedal pulses: Absent."
          : "Pedal pulses: Present bilaterally, " + state.liveVitals.hr + " bpm.", "observation");
        break;
      case "check_pulse_distal":
        f.pulseChecked = true;
        if (f.abcDueAfterMove) { f.postMoveC = true; checkPostMoveABCComplete(); }
        if ((sc.isCardiacArrest || state.dynamicArrest)) {
          addMessage("Observation", "Distal pulse: Absent.", "observation");
        } else if (f.tourniquetApplied) {
          addMessage("Observation", "Distal pulse below tourniquet: Absent.", "observation");
        } else if (sc.bleedType === "arterial" || sc.bleedType === "crush") {
          addMessage("Observation", "Distal pulse to injury: Weak and thready.", "observation");
        } else {
          addMessage("Observation", "Distal pulse to injury: Present and strong.", "observation");
        }
        break;
      case "check_skin":
        addMessage("Observation", "Skin condition: " + state.liveVitals.skin + ".", "observation");
        break;
      case "check_vitals": {
        checkSecondaryOrder(sc);
        f.vitalsChecked = true;
        state.lastVitalsTurn = state.turn;
        const coNote = isCoOrSmokeScenario(sc) ? " (unreliable in CO/smoke — may read falsely high)" : "";
        addMessage("Observation",
          "Secondary Survey Vital Signs:\n" +
          "• GCS: " + getGcsDisplay(sc) + "\n" +
          "• RR: " + state.liveVitals.rr + " /min\n" +
          "• SpO2: " + ((sc.isCardiacArrest || state.dynamicArrest) ? "0%" : state.liveVitals.spo2 + "%") + coNote + "\n" +
          "• Pulse (HR): " + state.liveVitals.hr + " bpm\n" +
          "• Pupils: " + sc.vitals.pupils + "\n" +
          "• Skin: " + state.liveVitals.skin,
          "observation");
        break;
      }
      case "rbs":
        f.rbsDone = true;
        addMessage("Observation", "Rapid Body Search (RBS): " + sc.rbsFindings, "observation");
        break;
      case "check_medicalert":
        f.medicAlertChecked = true;
        if (sc.medicAlert) {
          addMessage("Observation", "MedicAlert ID check: " + sc.medicAlert, "observation");
        } else if (sc.meds && sc.meds.glucoseIndicated) {
          addMessage("Observation", "MedicAlert ID check: Wrist bracelet found indicating Insulin-Dependent Diabetes.", "observation");
        } else {
          addMessage("Observation", "MedicAlert ID check: Wrists, neck, and pockets checked — no medical alert tags found.", "observation");
        }
        break;
      case "head_to_toe":
        checkSecondaryOrder(sc);
        f.headToToeDone = true;
        if (sc.hiddenHtt && !(sc.hiddenHtt.zone === "back" && state.position === "supine")) {
          f.hiddenHttFound = true;
        }
        addMessage("Observation",
          "Head-to-Toe Secondary Survey:\n" +
          "• Head: " + sc.inspectZones.head + "\n" +
          "• Neck: " + sc.inspectZones.neck + "\n" +
          "• Chest: " + sc.inspectZones.chest + "\n" +
          "• Abdomen: " + sc.inspectZones.abdomen + "\n" +
          "• Arms: " + sc.inspectZones.arms + "\n" +
          "• Legs: " + sc.inspectZones.legs +
          (state.position === "supine" ? "\n• Back: Not visible while supine." : "\n• Back: " + sc.inspectZones.back),
          "observation");
        break;
      case "inspect_head":
      case "inspect_neck":
      case "inspect_chest":
      case "inspect_abdomen":
      case "inspect_back":
      case "inspect_arms":
      case "inspect_legs": {
        const zone = cmd.id.replace("inspect_", "");
        if (zone === "back" && state.position === "supine") {
          addMessage("Observation", "Back is not accessible while patient is supine.", "observation");
        } else if ((zone === "chest" || zone === "abdomen" || zone === "head") && state.position === "prone") {
          addMessage("Observation", "Anterior " + zone + " is not accessible while patient is prone.", "observation");
        } else {
          if (sc.hiddenHtt && sc.hiddenHtt.zone === zone) {
            f.hiddenHttFound = true;
          }
          addMessage("Observation", "Inspect " + zone + ": " + sc.inspectZones[zone], "observation");
        }
        break;
      }

      // 7. Oxygen (Flow rates & explanation)
      case "ask_explain_o2":
        if (talkTarget === "lpo") {
          addMessage("LPO", "\"Appreciate the offer, but my lungs are fine. Explain it to the patient!\"", "bystander");
        } else {
          f.o2Explained = true;
          const isTalking = sc.locType === "conscious" || sc.locType === "semi";
          addMessage(isTalking ? "Patient" : "Observation", isTalking ? stripSpeechSpoiler(sc.questions.o2Explain) : sc.questions.o2Explain, isTalking ? "patient" : "observation");
        }
        break;
      case "set_o2_flow":
        if (typeof OFA.openO2Dial === "function") {
          OFA.openO2Dial();
        }
        return;
      case "provide_rescue_breaths":
        if (state.position === "prone") {
          addMessage("Observation", "Cannot deliver effective rescue breaths while patient is prone. Roll patient supine first.", "observation");
        } else {
          f.rescueBreathsGiven = true;
          f.bvmDone = true;
          const flowNote = state.o2Flow !== "Off"
            ? " Supplemental O2 flowing at " + state.o2Flow + "."
            : (state.kitAvailable === false ? " (Room air — O2 cylinder not on scene yet.)" : " (Room air — O2 flow is currently Off.)");
          addMessage("Observation", "You seal the barrier/pocket mask and deliver 2 controlled rescue breaths (1 second each) — visible chest rise and fall confirmed." + flowNote, "observation");
        }
        break;

      // 8. Bleeding & Trauma (Direct Pressure + Contaminated Gloves PPE Rule!)
      case "direct_pressure":
        f.directPressureDone = true;
        if (sc.bleedType === "none") {
          addMessage("Observation", "No active external bleeding requires direct pressure on this call.", "observation");
        } else if (!f.padApplied) {
          // Bare gloved hands without an abdominal pad / dressing
          f.ppeMedical = false;
          f.glovesContaminated = true;
          addMessage("Observation",
            "You press directly onto the wound with bare gloved hands — it does little to slow the flow, and blood saturates your gloves.",
            "emergency", true);
        } else if (sc.bleedType === "arterial") {
          addMessage("Observation", "Firm direct pressure held over the pad, but bright red pulsing blood rapidly soaks through.", "emergency", true);
        } else if (sc.bleedType === "crush") {
          addMessage("Observation", "Direct pressure slows surface oozing; heavy bleeding continues from the crush site.", "observation");
        } else if (sc.bleedType === "venous") {
          f.bleedControlled = true;
          addMessage("Observation", "Firm direct pressure over the sterile pad controls the dark venous bleeding.", "observation");
        }
        break;
      case "team_direct_pressure":
        if (!f.directPressureDone) {
          addMessage("Observation", "You aren't currently holding direct pressure — place a pad and apply direct pressure first.", "observation");
        } else {
          f.pressurePassedOff = true;
          addMessage("Team", "Teammate takes over holding firm direct pressure on the dressing so your hands are free.", "team");
        }
        break;
      case "flush_chemical":
        f.chemicalFlushed = true;
        f.woundDressed = true;
        addMessage("Observation", sc.id === "s9_battery_acid"
          ? "Continuous copious water irrigation initiated at the eyewash/shower (flushing left eye inner-to-outer and forearm for 15–20 minutes) while removing the acid-soaked sleeve."
          : "Area irrigated thoroughly with clean water/saline.", "observation");
        break;
      case "cool_burn":
        f.burnCooled = true;
        addMessage("Observation", "Cool water applied continuously over the burned area to reduce heat, swelling, and pain.", "observation");
        break;
      case "cover_chest_wound":
        if (state.position === "prone") {
          addMessage("Observation", "Anterior chest is not accessible while patient is prone.", "observation");
        } else if (!f.nonOcclusiveGauzeReady) {
          addMessage("Observation", "You need to select a sterile gauze dressing from the Kit before covering the open chest wound.", "observation");
        } else {
          f.chestWoundCovered = true;
          f.woundDressed = true;
          addMessage("Observation", "You cover the open chest wound with the sterile gauze dressing, leaving one side unsealed so air can escape.", "observation");
        }
        break;
      case "stabilize_impaled":
        if (!f.padApplied && !f.nonOcclusiveGauzeReady) {
          addMessage("Observation", "Select dressings or gauze from the Kit before stabilizing the impaled object.", "observation");
        } else {
          f.impaledStabilized = true;
          f.woundDressed = true;
          addMessage("Observation", "You leave the impaled object in place, pack bulky dressings around its base to prevent movement, and secure them without pressing on the object.", "observation");
        }
        break;
      case "package_amputation":
        f.amputationPackaged = true;
        addMessage("Observation", "You gently brush away gross debris, wrap the amputated part in moist sterile gauze, seal it in a waterproof bag, place it on ice/cold pack, and label it with the date and time.", "observation");
        break;
      case "assist_meds":
        if (sc.locType === "unconscious_pain" || sc.locType === "unresponsive_arrest") {
          addMessage("Observation", "Patient is unconscious — cannot take oral or sublingual medications.", "observation");
        } else {
          f.medsGiven = true;
          addMessage("Observation", sc.meds.response, "observation");
        }
        break;

      // 9. Patient Questions
      case "ask_what_happened":
        f.askedWhatHappened = true;
        if (talkTarget === "lpo") {
          f.moiAssessed = true;
          const witnessText = sc.whatHappened.startsWith("Patient:")
            ? sc.moiClue
            : sc.moiClue + " " + sc.whatHappened.replace(/^(Coworker|Operator|Senior Electrician|Supervisor|Mechanic|Safety Watch|Journeyman|Attendant|Haul Truck Driver|Teammate|Security Officer|Plant Operator|Apprentice):\s*/i, "");
          addMessage("LPO", witnessText, "bystander");
        } else if (talkTarget === "patient") {
          if (sc.locType === "unconscious_pain" || sc.locType === "unresponsive_arrest") {
            addMessage("Observation", "No verbal response from the patient.", "observation");
          } else if (sc.locType === "semi") {
            const rawPt = sc.whatHappened.startsWith("Patient:") ? sc.whatHappened : sc.questions.orientation;
            addMessage("Patient", slurText(rawPt), "patient");
          } else {
            const ptReply = sc.whatHappened.startsWith("Patient:")
              ? stripSpeechSpoiler(sc.whatHappened)
              : stripSpeechSpoiler(sc.questions.pain || sc.questions.orientation);
            addMessage("Patient", ptReply, "patient");
          }
        } else {
          // Default (if typed via search bar without LPO/Patient button)
          addMessage(sc.whatHappened.startsWith("Patient:") ? "Patient" : "LPO", sc.whatHappened.replace(/^(Patient|Coworker|Operator|Senior Electrician|Supervisor|Mechanic|Safety Watch|Journeyman|Attendant|Haul Truck Driver|Teammate|Security Officer|Plant Operator|Apprentice):\s*/i, ""), sc.whatHappened.startsWith("Patient:") ? "patient" : "bystander");
        }
        break;
      case "ask_orientation":
        if (talkTarget === "lpo") {
          addMessage("LPO", "\"I'm the LPO, it's shift time, and we're at the mine. I'm fine — check the patient's orientation!\"", "bystander");
        } else {
          f.askedOrientation = true;
          const isTalking = sc.locType === "conscious" || sc.locType === "semi";
          const txtOut = isTalking ? stripSpeechSpoiler(sc.questions.orientation) : sc.questions.orientation;
          addMessage(isTalking ? "Patient" : "Observation", txtOut, isTalking ? "patient" : "observation");
        }
        break;
      case "acr_ppqrrst":
        f.askedPain = true;
        addMessage(sc.locType === "conscious" || sc.locType === "semi" ? "Patient" : "Observation", sc.questions.pain, sc.locType === "conscious" || sc.locType === "semi" ? "patient" : "observation");
        break;
      case "acr_samples":
        f.askedSample = true;
        addMessage(sc.locType === "conscious" || sc.locType === "semi" ? "Patient" : "Observation", sc.questions.sample, sc.locType === "conscious" || sc.locType === "semi" ? "patient" : "observation");
        break;
      case "acr_champ":
        f.askedSample = true;
        addMessage(sc.locType === "conscious" || sc.locType === "semi" ? "Patient" : "Observation", sc.questions.sample, sc.locType === "conscious" || sc.locType === "semi" ? "patient" : "observation");
        break;
      case "acr_herds":
        f.askedSample = true;
        addMessage(sc.locType === "conscious" || sc.locType === "semi" ? "Patient" : "Observation", "Medical history (HERDS): " + sc.questions.sample, sc.locType === "conscious" || sc.locType === "semi" ? "patient" : "observation");
        break;
      case "acr_aeiou_trips":
        addMessage("Observation", "AEIOU-TRIPS review completed against scene findings, MOI, and history.", "observation");
        break;
      case "acr_dcap_bls":
        addMessage("Observation", "DCAP-BLS trauma check: " + sc.rbsFindings, "observation");
        break;
      case "acr_7rs":
        f.sevenRsChecked = true;
        addMessage("Observation", "RRRRRRR medication check completed.", "observation");
        break;
      case "acr_sharp":
        addMessage("Observation", "SHARP infection check: No localized pus, heat, or signs of prior infection observed.", "observation");
        break;
      case "acr_asa":
        if (sc.locType === "unconscious_pain" || sc.locType === "unresponsive_arrest") {
          addMessage("Observation", "Patient is unresponsive and unable to answer ASA screening questions.", "observation");
        } else {
          addMessage("Patient", sc.id === "s6_cardiac_chest"
            ? "\"Not allergic to ASA, I'm over 19, no stroke history, no stomach ulcers or GI bleeds, and no asthma.\""
            : "\"Not allergic, over 19, no stroke, no ulcers, no asthma.\"", "patient");
        }
        break;
      case "acr_systems":
        addMessage("Observation",
          "Systems Review:\n" +
          "• Neuro: " + sc.questions.neuro + "\n" +
          "• Resp/Chest: " + sc.inspectZones.chest + "\n" +
          "• Skin: " + state.liveVitals.skin,
          "observation");
        break;
      case "acr_nexus": {
        const unreliable = sc.locType !== "conscious";
        addMessage("Observation",
          "NEXUS / Canadian Spinal Rule check:\n" +
          "• Reliable / Alert: " + (unreliable ? "No (decreased LOC)" : "Yes") + "\n" +
          "• C-Spine / Neuro: " + sc.questions.neuro + "\n" +
          "• MOI / Distracting Trauma: " + sc.moiClue,
          "observation");
        break;
      }
      case "acr_fast":
        f.fastChecked = true;
        if (sc.locType === "unconscious_pain" || sc.locType === "unresponsive_arrest") {
          addMessage("Observation", "Patient is unresponsive; unable to perform full FAST commands.", "observation");
        } else {
          addMessage("Observation", "FAST check: Face symmetrical, no arm drift, speech clear.", "observation");
        }
        break;
      case "acr_tics":
        if (state.position === "prone") {
          addMessage("Observation", "Anterior chest is not accessible while patient is prone.", "observation");
        } else {
          addMessage("Observation", "TICS chest check: " + sc.inspectZones.chest, "observation");
        }
        break;
      case "acr_dirt":
        if (state.position === "prone") {
          addMessage("Observation", "Abdomen is not accessible while patient is prone.", "observation");
        } else {
          addMessage("Observation", "DIRT abdominal check: " + sc.inspectZones.abdomen, "observation");
        }
        break;
      case "acr_cms":
        if (sc.locType === "unconscious_pain" || sc.locType === "unresponsive_arrest") {
          addMessage("Observation", "CMS check: Circulation present; patient unresponsive to motor/sensory commands.", "observation");
        } else {
          addMessage("Observation", "CMS check: Distal circulation checked. " + sc.questions.neuro, "observation");
        }
        break;
      case "ask_neuro":
        if (talkTarget === "lpo") {
          addMessage("LPO", "\"Only when you ask me that — you're a real pain in my neck! Might want to ask the patient.\"", "bystander");
        } else {
          f.askedNeuro = true;
          const isTalking = sc.locType === "conscious" || sc.locType === "semi";
          const txtOut = isTalking ? stripSpeechSpoiler(sc.questions.neuro) : sc.questions.neuro;
          addMessage(isTalking ? "Patient" : "Observation", txtOut, isTalking ? "patient" : "observation");
        }
        break;

      // 10. Transport & Packaging
      case "trans_load_go":
        f.transportDecision = "load_and_go";
        addMessage("Team", "Transport Decision logged: RAPID TRANSPORT CATEGORY (RTC). Preparing for rapid packaging and transport.", "team");
        break;
      case "trans_collar_load_go":
        f.transportDecision = "collar_load_and_go";
        addMessage("Team", "Transport Decision logged: RAPID TRANSPORT CATEGORY (RTC) + SPINAL MOTION RESTRICTION (SMR). Preparing collar and spinal packaging for rapid transport.", "team");
        break;
      case "trans_stay_stab":
        f.transportDecision = "stay_and_stabilize";
        addMessage("Team", "Transport Decision logged: MEDICAL AID (Non-RTC). Proceeding with secondary survey and stabilization on scene.", "team");
        break;
      case "trans_rtw":
        f.transportDecision = "return_to_work";
        addMessage("Team", "Transport Decision logged: RETURN TO WORK after minor injury assessment and care.", "team");
        break;
      case "package_supine":
        f.packaged = true;
        state.position = "supine";
        markBigMove();
        addMessage("Team", "Patient packaged supine on spine board / scoop stretcher with straps secured.", "team");
        break;
      case "package_prone":
        f.packaged = true;
        state.position = "prone";
        markBigMove();
        addMessage("Team", "Patient packaged prone on board / stretcher with padding and straps secured.", "team");
        break;
      case "package_recovery":
        f.packaged = true;
        state.position = "side";
        markBigMove();
        addMessage("Team", "Patient packaged in the recovery (side-lying) position on board / stretcher with straps secured.", "team");
        break;
      case "fore_aft_lift":
        f.foreAftLiftDone = true;
        if (sc.cSpineRequired) {
          f.cSpineBroken = true;
          addMessage("Observation", "Fore-and-aft lift performed on a patient with suspected spinal trauma — spinal alignment was not maintained.", "emergency", true);
        } else {
          f.packaged = true;
          markBigMove();
          addMessage("Team", "With a teammate scooping under the knees and you reaching under the arms to grasp opposite wrists from behind, you smoothly lift and transfer the patient into the basket stretcher.", "team");
        }
        break;
      case "check_ambulance":
        if (!f.merpCalled) {
          addMessage("Dispatch", "MERP has not been activated yet — no ambulance has been dispatched.", "dispatch");
        } else if (state.emsEta <= 0) {
          addMessage("Dispatch", "Ambulance / Paramedics are ON SCENE and ready for your handover report.", "dispatch");
        } else {
          addMessage("Dispatch", "BC EHS Ambulance status: En route — estimated ETA " + state.emsEta + " minutes" + (f.rendezvousDone ? " (ETV rendezvous in progress)." : " to mine site gate."), "dispatch");
        }
        break;
      case "rendezvous_ems":
        if (!f.merpCalled) {
          addMessage("Observation", "Activate MERP first so dispatch can coordinate an ambulance rendezvous point.", "observation");
        } else if (f.rendezvousDone) {
          addMessage("Team", "ETV is already en route to the highway rendezvous point (Ambulance ETA: " + state.emsEta + " min).", "team");
        } else {
          f.rendezvousDone = true;
          state.emsEta = Math.max(2, Math.floor(state.emsEta / 2));
          addMessage("Team", "Patient loaded into the Emergency Transport Vehicle (ETV). Driving down to rendezvous with BC EHS — ambulance ETA cut in half to " + state.emsEta + " minutes.", "team");
        }
        break;
      case "handover_ems":
        f.handoverDone = true;
        addMessage("Dispatch", "Paramedics receive your handover report (MOI, LOC, vitals, interventions, SDS/gas exposure) and assume care.", "dispatch");
        openDebrief();
        break;
    }

    if (sc.hiddenHtt && Array.isArray(sc.hiddenHtt.treatActions) && sc.hiddenHtt.treatActions.includes(cmd.id)) {
      if (f.hiddenHttFound) f.hiddenHttTreated = true;
    }

    advanceTurnEvents(cmd.id);
    updateGameHeader();
    renderHints();
    saveSession();
  }

  // ==================== FIRST AID KIT EXECUTION ====================
  function executeKitAction(item, act) {
    const state = OFA.state;
    const { getCommandLabel, getActiveScenario, addMessage, hideAutocomplete, closeDrawer, closeKitDrawer, advanceTurnEvents, updateGameHeader, renderHints, saveSession, showToast, openDebrief, markBigMove, checkCSpineRoll, handleCSpineHandoff, isCoOrSmokeScenario, getGcsDisplay, checkSecondaryOrder, checkPostMoveABCComplete } = OFA;
    if (!state || !item || !act) return;
    hideAutocomplete();
    $("commandInput").value = "";
    closeKitDrawer();
    closeDrawer();

    const sc = getActiveScenario();
    const f = state.flags;
    if (state.kitAvailable === false && act.id !== "kit_pocket_mask_apply") {
      addMessage("Observation", "The First Aid Kit and AED have not arrived on scene yet — continue care with your pocket mask and CPR until your team arrives.", "observation");
      advanceTurnEvents("kit_wait");
      updateGameHeader();
      renderHints();
      saveSession();
      return;
    }
    const left = state.kitCounts[item.id] ?? item.qty;

    if (item.consumable && left <= 0) {
      showToast("Out of " + item.name + " in kit!");
      return;
    }

    if (item.consumable) {
      state.kitCounts[item.id] = Math.max(0, left - 1);
    }

    addMessage("You", "Kit: " + item.name + " (" + act.label + ")", "user");

    switch (act.id) {
      // Oxygen & Airway
      case "kit_o2_open":
        state.o2TankOpen = true;
        addMessage("Observation", "Oxygen cylinder valve opened. Regulator gauge reads full (green zone).", "observation");
        break;
      case "kit_pulse_ox_apply": {
        state.pulseOxAttached = true;
        const coCaution = isCoOrSmokeScenario(sc)
          ? " Caution: Pulse oximetry can read falsely high with CO or toxic smoke inhalation (carboxyhemoglobin) — rely on clinical signs and high-flow O2."
          : "";
        addMessage("Observation", "Digital Pulse Oximeter clipped to finger. Live readout active in top status bar (SpO2: " + ((sc.isCardiacArrest || state.dynamicArrest) ? "0%" : state.liveVitals.spo2 + "%") + ", HR: " + ((sc.isCardiacArrest || state.dynamicArrest) ? "0" : state.liveVitals.hr) + ")." + coCaution, "observation");
        break;
      }
      case "kit_nrb_apply":
        state.o2Device = "nrb";
        if (sc.claustrophobic && sc.locType === "conscious") {
          addMessage("Patient", "Patient pulls nervously at the Non-Rebreather mask: \"I can't stand this tight mask over my face—I feel claustrophobic! Can we switch to a nasal cannula?\"", "patient");
        } else {
          addMessage("Observation", "Non-Rebreather Mask fitted over nose and mouth." + (state.o2Flow === "Off" ? " Reservoir bag is flat (O2 Off)." : " Reservoir bag inflating at " + state.o2Flow + "."), "observation");
        }
        break;
      case "kit_rebreather_apply":
        state.o2Device = "rebreather";
        addMessage("Observation", "Rebreather Mask applied to patient." + (state.o2Flow === "Off" ? " (O2 Off)." : " Flowing at " + state.o2Flow + "."), "observation");
        break;
      case "kit_nc_apply":
        state.o2Device = "nc";
        addMessage("Observation", "Nasal Cannula fitted." + (sc.claustrophobic ? " Patient visibly relaxes." : "") + (state.o2Flow === "Off" ? " (O2 Off)." : " Flowing at " + state.o2Flow + "."), "observation");
        break;
      case "kit_pocket_mask_apply":
        state.o2Device = "pocket";
        addMessage("Observation", "CPR Pocket Mask sealed over patient's nose and mouth with one-way valve ready.", "observation");
        break;
      case "kit_aed_apply":
        if (state.position !== "supine") {
          addMessage("Observation", "Chest is not fully accessible for AED pad placement while patient is " + state.position + ".", "observation");
        } else {
          f.aedApplied = true;
          state.standClearAdvised = false;
          if (sc.isCardiacArrest || state.dynamicArrest) {
            state.aedPhase = "awaiting_clear_analyze";
            addMessage("Team", "AED powered on and pads applied to bare, dry chest. AED: 'Don't touch patient. Analyzing.'", "team");
          } else {
            addMessage("Team", "AED powered on and pads applied to bare chest. AED: 'No shock advised.'", "team");
          }
        }
        break;
      case "kit_bvm_use":
        if (state.position === "prone") {
          addMessage("Observation", "Cannot ventilate effectively with a BVM while prone. Roll patient supine first.", "observation");
        } else {
          state.o2Device = "bvm";
          f.bvmDone = true;
          addMessage("Observation", "Bag-Valve Mask (BVM) sealed with E-C grip; delivering controlled ventilations with visible chest rise.", "observation");
        }
        break;
      case "kit_opa_insert":
        if (state.seizureActive) {
          state.seizureRestraintError = true;
          addMessage("Observation", "Patient is actively seizing! NEVER force an OPA or anything into the mouth during a seizure — call 'Advise stand clear of patient' and wait until convulsions stop.", "emergency", true);
        } else if (sc.locType === "conscious" || sc.locType === "semi") {
          state.vomitTriggered = true;
          state.vomitingActive = true;
          state.turnedSideForVomit = false;
          addMessage("Observation", "Patient gags violently on the OPA and begins vomiting! Oral airways are contraindicated with an intact gag reflex — manage the airway immediately!", "emergency", true);
        } else if (state.position === "prone") {
          addMessage("Observation", "Roll patient supine before inserting an oral airway (OPA).", "observation");
        } else {
          f.opaInserted = true;
          addMessage("Observation", "OPA measured from corner of mouth to earlobe and inserted cleanly with no gag reflex.", "observation");
        }
        break;
      case "kit_opa_remove":
        if (f.opaInserted) {
          f.opaInserted = false;
          addMessage("Observation", "Oropharyngeal airway (OPA) removed smoothly along the natural curve of the airway.", "observation");
        } else {
          addMessage("Observation", "No OPA is currently inserted.", "observation");
        }
        break;
      case "kit_suction_use":
        if (state.vomitingActive) {
          if (f.packaged && !f.boardTiltedForVomit) {
            addMessage("Observation", "Patient is strapped supine on the board — suction alone cannot stop pooling! Tilt/roll the packaged board as a unit onto its side first.", "emergency", true);
          } else if (!state.turnedSideForVomit && state.position !== "side") {
            addMessage("Observation", "Suction clears some fluid, but emesis continues pooling in the throat while supine.", "emergency", true);
          } else {
            state.vomitingActive = false;
            state.vomitCleared = true;
            addMessage("Observation", "Portable suction clears the airway thoroughly on their side. Gurgling stops and respirations sound clear.", "observation");
          }
        } else {
          addMessage("Observation", "Suction unit tested and airway checked — clear of fluids or secretions.", "observation");
        }
        break;

      // Bleeding & Wound Care
      case "kit_tq_apply":
        f.tourniquetApplied = true;
        if (sc.bleedType === "arterial" || sc.bleedType === "crush") {
          f.bleedControlled = true;
          addMessage("Observation", "Arterial Bleed Tourniquet applied high and tight proximal to the injury, windlass tightened until bleeding stops, and time noted. Hemorrhage controlled.", "observation");
        } else {
          f.unnecessaryTourniquet = true;
          addMessage("Observation", "Tourniquet applied, though no life-threatening extremity arterial bleed or crush injury was present.", "observation");
        }
        break;
      case "kit_ab_pad_use":
      case "kit_comp_4_use":
      case "kit_comp_6_use":
        f.padApplied = true;
        addMessage("Observation",
          item.name + " selected and placed.",
          "observation");
        break;
      case "kit_gauze_3_use":
      case "kit_gauze_4_use":
        f.padApplied = true;
        f.nonOcclusiveGauzeReady = true;
        addMessage("Observation",
          item.name + " selected from the Kit and ready to apply.",
          "observation");
        break;
      case "kit_non_adh_use":
        f.woundDressed = true;
        f.nonOcclusiveGauzeReady = true;
        addMessage("Observation", "Non-adherent dressing selected from the Kit and ready to apply.", "observation");
        break;
      case "kit_roll_2_wrap":
      case "kit_roll_3_wrap":
      case "kit_tape_use":
        f.woundDressed = true;
        addMessage("Observation", item.name + " used to secure the dressing cleanly in place.", "observation");
        break;
      case "kit_eye_pad_apply":
        f.woundDressed = true;
        addMessage("Observation", "Eye Dressing Pad & Shield applied gently over the injured eye.", "observation");
        break;
      case "kit_shears_cut":
        if (state.position === "prone") {
          addMessage("Observation", "Limited anterior access while prone — roll supine to fully cut and expose anterior injuries.", "observation");
        } else {
          f.exposed = true;
          addMessage("Observation", "Trauma shears used to cut and expose coveralls/clothing around the injured site.", "observation");
        }
        break;

      // Splinting & Spinal
      case "kit_splint_apply":
      case "kit_tri_use":
      case "kit_elastic_wrap":
        addMessage("Observation", item.name + " applied to support and immobilize the injured extremity; distal circulation/sensation rechecked.", "observation");
        break;
      case "kit_cold_apply":
        addMessage("Observation", "Instant Cold Pack activated, wrapped, and applied to reduce localized swelling.", "observation");
        break;
      case "kit_collar_apply":
        if (state.position === "prone") {
          addMessage("Observation", "Cannot properly size and fit a cervical collar while the patient is prone. Roll supine with manual C-spine first.", "observation");
        } else {
          f.collarApplied = true;
          addMessage("Observation", "Adjustable Cervical Collar sized and applied while maintaining manual inline head stabilization.", "observation");
        }
        break;

      // Medical & Diagnostics
      case "kit_glucose_give":
        if (sc.locType === "unconscious_pain" || sc.locType === "unresponsive_arrest") {
          if (sc.meds.glucoseIndicated && state.position === "side") {
            f.glucoseGiven = true;
            addMessage("Observation", "With the unresponsive diabetic in the 3/4-prone / lateral drainage position, oral glucose is placed in the lower cheek pocket while closely monitoring the airway.", "observation");
          } else if (sc.meds.glucoseIndicated) {
            f.unsafeGlucose = true;
            addMessage("Observation", "Patient is unresponsive and not in the 3/4-prone / lateral drainage position — place them 3/4-prone before putting glucose in the lower cheek pocket.", "emergency", true);
          } else {
            f.unsafeGlucose = true;
            state.vomitTriggered = true;
            state.vomitingActive = true;
            state.turnedSideForVomit = false;
            addMessage("Observation", "Patient is unresponsive — thick oral glucose pools in the back of the throat, causing loud gurgling and airway obstruction! Roll onto side and clear/suction immediately.", "emergency", true);
          }
        } else {
          f.glucoseGiven = true;
          addMessage("Observation", sc.meds.glucoseIndicated
            ? sc.meds.response
            : "Patient is not hypoglycemic; oral glucose is not indicated here.", "observation");
        }
        break;
      case "kit_naloxone_give":
        f.naloxoneGiven = true;
        if (sc.meds && sc.meds.naloxoneIndicated) {
          addMessage("Observation", sc.meds.naloxoneResponse || "Naloxone nasal spray administered. Over the next couple of minutes, respiratory drive begins to improve.", "observation");
        } else {
          addMessage("Observation", "Naloxone nasal spray administered. No immediate change in respiratory effort or responsiveness.", "observation");
        }
        break;
      case "kit_epipen_give":
        f.epipenGiven = true;
        if (sc.meds && sc.meds.epipenIndicated) {
          addMessage("Observation", sc.meds.epipenResponse || "Epinephrine auto-injector pressed firmly into the mid-outer thigh and held until activated. Airway tightness and wheezing begin to ease.", "observation");
        } else {
          addMessage("Observation", "Epinephrine auto-injector administered into the mid-outer thigh.", "observation");
        }
        break;
      case "kit_penlight_check":
        addMessage("Observation", "Penlight pupil check: " + sc.vitals.pupils + ".", "observation");
        break;
      case "kit_antiseptic_use":
      case "kit_hand_wipe_use":
      case "kit_bandaid_apply":
      case "kit_forceps_use":
        addMessage("Observation", item.name + " used.", "observation");
        break;

      // More (Blankets & Pillow Comfort Bonus)
      case "kit_emerg_blanket_cover":
      case "kit_wool_cover":
        f.blanketApplied = true;
        addMessage("Observation", item.name + " tucked around the patient to preserve body heat and manage shock.", "observation");
        break;
      case "kit_wool_pillow":
        if (sc.cSpineRequired) {
          f.pillowWarning = true;
          addMessage("Observation", "Blanket tucked under the patient's head, flexing the neck forward.", "emergency", true);
        } else {
          f.comfortPillow = true;
          addMessage(sc.locType === "conscious" ? "Patient" : "Observation",
            sc.locType === "conscious"
              ? "You fold the wool blanket neatly under their head. \"Thanks, that actually feels a lot better.\""
              : "Wool blanket folded neatly under the patient's head for support and comfort.",
            sc.locType === "conscious" ? "patient" : "observation");
        }
        break;
    }

    if (sc.hiddenHtt && Array.isArray(sc.hiddenHtt.treatActions) && sc.hiddenHtt.treatActions.includes(act.id)) {
      if (f.hiddenHttFound) f.hiddenHttTreated = true;
    }

    advanceTurnEvents(act.id);
    updateGameHeader();
    renderHints();
    saveSession();
  }

  // ==================== ACTIONS DRAWER ====================

  function applyO2Flow(lpmVal) {
    const state = OFA.state;
    const { getActiveScenario, addMessage, advanceTurnEvents, updateGameHeader, renderHints, saveSession } = OFA;
    if (!state) return;
    const sc = getActiveScenario();
    const val = Number(lpmVal) || 0;
    const wasOn = state.o2Flow && state.o2Flow !== "Off";

    if (val <= 0) {
      addMessage("You", "Set oxygen flow: Off (0 LPM)", "user");
      state.o2Flow = "Off";
      if (sc.isCopd && wasOn) {
        addMessage("Observation", "Oxygen regulator set to Off (0 LPM) — CAUTION: Never stop oxygen therapy abruptly on a COPD patient once started; reduce/taper the flow rate instead.", "emergency", true);
      } else {
        addMessage("Observation", "Oxygen regulator flow set to Off (0 LPM).", "observation");
      }
    } else {
      const label = (val === 0.5 || val === 1.5 ? val.toFixed(1) : String(val)) + " LPM";
      addMessage("You", "Set oxygen flow: " + label, "user");
      state.o2Flow = label;
      state.o2TankOpen = true;
      if (state.o2Device === "none") {
        addMessage("Observation", "Oxygen flow set to " + label + " (no delivery device attached).", "observation");
      } else if (state.o2Device === "nc" && val > 5) {
        addMessage("Observation", "Oxygen set to " + label + " — note: Nasal Cannula maximum recommended flow is 5 LPM (higher flows cause drying/nosebleeds; switch to a mask).", "observation");
      } else if (sc.isCopd && val >= 10) {
        state.liveVitals.rr = Math.max(8, state.liveVitals.rr - 4);
        addMessage("Observation", "Oxygen flowing at " + label + " — CAUTION: Patient has severe COPD and their breathing rate slows noticeably to " + state.liveVitals.rr + "/min. Monitor closely and reduce flow rate (do NOT shut O2 off).", "emergency", true);
      } else {
        addMessage("Observation", "Oxygen flowing at " + label + " through " + state.o2Device.toUpperCase() + ".", "observation");
      }
    }

    advanceTurnEvents("set_o2_flow");
    updateGameHeader();
    renderHints();
    saveSession();
  }

  OFA.executeCommand = executeCommand;
  OFA.executeKitAction = executeKitAction;
  OFA.applyO2Flow = applyO2Flow;
})(window.OFA = window.OFA || {});
