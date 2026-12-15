// WorkSafeBC OFA & Mine Rescue — Clinical Commands & First Aid Kit Actions (actions.js)
(function (OFA) {
  "use strict";

  const $ = (id) => document.getElementById(id);

  function stripSpeechSpoiler(str) {
    return String(str || "")
      .replace(/^Patient\s*\([^)]*\):\s*/i, "")
      .replace(/^Patient\s+(?:mumbles|mutters|groans|whispers|shakes head)[^:]*:\s*/i, "")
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


  function describePulse(sc, state) {
    const hr = state.liveVitals.hr || 80;
    const isShocky = sc.bleedType === "arterial" || sc.bleedType === "crush" || state.liveVitals.spo2 < 90 || (state.liveVitals.skin || "").toLowerCase().includes("pale");
    if (hr >= 120) return isShocky ? "rapid and weak/thready" : "rapid and strong";
    if (hr >= 100) return isShocky ? "rapid and slightly weak" : "rapid and regular";
    if (hr <= 55) return "slow and weak";
    return "regular and strong";
  }

  function describeBreathing(sc, state) {
    const rr = state.liveVitals.rr || 16;
    const labored = sc.isCopd || state.liveVitals.spo2 < 92 || rr >= 26;
    if (rr >= 24) return labored ? "rapid and labored" : "rapid and shallow";
    if (rr <= 10) return "slow and shallow";
    if (rr >= 20) return "slightly fast";
    return "regular and unlabored";
  }

  function executeCommand(cmd, target) {
    const state = OFA.state;
    const { getCommandLabel, getActiveScenario, addMessage, addClinicalCue, hideAutocomplete, closeDrawer, closeKitDrawer, advanceTurnEvents, updateGameHeader, renderHints, saveSession, showToast, openDebrief, markBigMove, checkCSpineRoll, handleCSpineHandoff, isCoOrSmokeScenario, getGcsDisplay, checkSecondaryOrder, checkPostMoveABCComplete } = OFA;
    if (!state || !cmd) return;
    hideAutocomplete();
    $("commandInput").value = "";
    closeDrawer();
    closeKitDrawer();

    const sc = getActiveScenario();
    const f = state.flags;
    const talkTarget = target || "";
    const targetPrefix = talkTarget === "lpo" ? "[To LPO] " : (talkTarget === "patient" ? "[To Patient] " : "");

    const MODAL_CMDS = ["set_o2_flow", "open_aed_console", "inspect_body", "elevate_patient", "team_elevate_patient", "direct_pressure", "team_direct_pressure"];
    if (!MODAL_CMDS.includes(cmd.id)) addMessage("You", targetPrefix + getCommandLabel(cmd), "user");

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
            addMessage("Observation", "No response from the patient — ask the LPO to check the CANUTEC ERG.", "observation");
          } else if (sc.locType === "semi") {
            addMessage("Patient", "\"E-R... wha'...? Can't... read nuthin'...\"", "patient");
          } else {
            addMessage("Patient", "\"Sure, let me just flip through the orange book while I'm sitting here hurt — ask the LPO!\"", "patient");
          }
        } else {
          f.sdsChecked = true;
          addMessage("LPO / CANUTEC ERG",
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
        addMessage("Dispatch", sc.merpMessage || (sc.kitDelayed
          ? "MERP activated. Mine Rescue backup with trauma kit and ZOLL AED 3, plus BC EHS ambulance (ETA ~" + state.emsEta + " min), are en route to your location."
          : "MERP activated. Mine Rescue backup and BC EHS ambulance (ETA ~" + state.emsEta + " min) are en route. You are responding in the ETV with your First Aid Kit and ZOLL AED 3."), "dispatch");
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
          const firstArrival = !f.introConsent;
          f.introConsent = true;
          if (firstArrival && !sc.kitDelayed) {
            addMessage("Team", "You arrive on scene in the ETV with your First Aid Kit and ZOLL AED 3 and approach the patient.", "team");
          }
          if (sc.locType === "conscious") {
            addMessage("Patient", "\"Okay, I'm staying still — yeah, please help me!\"", "patient");
          } else if (sc.locType === "semi") {
            addMessage("Patient", "\"Uhhh... okay... yeah... help...\"", "patient");
            addClinicalCue("Patient's speech is slow and slurred — check LOC/orientation and consider hypoxia, hypoglycemia, stroke, or head injury.");
          } else {
            addMessage("Observation", "No verbal response — patient does not move. Implied consent applies.", "observation");
            addClinicalCue("No response to voice — apply a painful stimulus (nail bed pinch / trapezius squeeze) to confirm true unresponsiveness, unless an immediate airway emergency takes priority.");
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
          addMessage("Observation", "Patient is actively seizing — holding C-spine or restraining them is unsafe while they are convulsing.", "emergency", true);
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
      case "support_impaled":
        f.impaledSupported = true;
        addMessage("Observation", "You manually steady and support the impaled object with both hands so it cannot shift or twist.", "observation");
        break;
      case "team_support_impaled":
        f.impaledSupported = true;
        addMessage("Team", "Teammate manually steadies and supports the impaled object so it cannot shift during movement or bandaging. Your hands are free.", "team");
        break;
      case "elevate_patient":
      case "team_elevate_patient": {
        const byTeam = (cmd.id === "team_elevate_patient");
        if (typeof OFA.openBodyPicker === "function") {
          OFA.openBodyPicker({
            title: byTeam ? "Team: Elevate Patient" : "Elevate Patient",
            subtitle: "Tap Both Legs or the specific limb to elevate",
            showBothLegs: true,
            respectPosition: false,
            onSelect: (zonePick) => OFA.performElevate(byTeam, zonePick)
          });
          return;
        }
        break;
      }
      case "elevate_legs":
      case "team_elevate_legs": {
        const byTeam = (cmd.id === "team_elevate_legs");
        const sender = byTeam ? "Team" : "Observation";
        const tag = byTeam ? "team" : "observation";
        const who = byTeam ? "Teammate props" : "You prop";
        const legContraIds = [
          "s6_cardiac_chest", "s7_crush_leg", "s8_h2s_sump", "s14_breakroom_choking",
          "s16_anaphylaxis", "s17_open_pneumo", "s18_impaled_abdomen", "s22_stroke_golden_hour",
          "s23_copd_exacerbation", "s24_off_the_rails_abdomen", "s27_flail_chest", "s28_chlorine_leak"
        ];
        if (sc.isCardiacArrest || state.dynamicArrest) {
          f.unsafeElevation = true;
          addMessage("Observation", "Keep the patient flat (supine) on a firm surface for high-quality CPR — do not elevate the legs.", "emergency", true);
        } else if (sc.cSpineRequired) {
          f.unsafeElevation = true;
          addMessage("Observation", "Raising the legs can shift the spine — keep a suspected spinal patient flat and inline.", "emergency", true);
          addClinicalCue("WorkSafeBC 2024: Do not elevate legs on suspected spinal trauma.");
        } else if (legContraIds.includes(sc.id)) {
          f.unsafeElevation = true;
          addMessage("Observation", who + " the legs up, but the patient immediately looks more uncomfortable — elevating legs is contraindicated with chest/respiratory distress, stroke, cardiac, abdominal, or lower-limb crush injuries.", "emergency", true);
          addClinicalCue("WorkSafeBC 2024: Avoid leg elevation for chest/breathing emergencies, stroke, heart attack, abdominal trauma, or leg fractures/crush.");
        } else if (sc.suspensionTrauma) {
          f.unsafeElevation = true;
          addMessage("Observation", who + " the legs up rapidly — caution: after prolonged harness suspension, aggressively dumping pooled venous blood back to the heart can worsen orthostatic/reflow stress. Keep semi-recumbent or flat per local medical direction.", "emergency", true);
          addClinicalCue("Suspension trauma: loosen harness leg straps and monitor closely rather than aggressively elevating the legs.");
        } else if (state.position !== "supine") {
          addMessage("Observation", "Position the patient supine first before elevating their legs/feet.", "observation");
        } else if (sc.legElevationHelps && state.expectedTransportOverride !== "load_and_go") {
          f.legsElevated = true;
          state.liveVitals.hr = Math.max(68, state.liveVitals.hr - 6);
          addMessage(sender, who + " the patient's legs/feet up ~20–30 cm while supine. Blood flow returns to the core and the patient reports feeling less dizzy.", tag);
        } else {
          f.legsElevated = true;
          addMessage(sender, who + " the legs up slightly while supine. Note: per WorkSafeBC 2024 guidelines, routine leg elevation is no longer required for trauma shock — keeping the patient flat, still, and warm with bleeding controlled takes priority.", tag);
        }
        break;
      }
      case "elevate_limb":
      case "team_elevate_limb": {
        const byTeam = (cmd.id === "team_elevate_limb");
        const sender = byTeam ? "Team" : "Observation";
        const tag = byTeam ? "team" : "observation";
        const who = byTeam ? "Teammate gently elevates" : "You gently elevate";
        if (sc.bleedType === "arterial" || sc.bleedType === "crush") {
          if (sc.id === "s7_crush_leg" && f.hiddenHttFound) {
            f.limbElevated = true;
            addMessage(sender, who + " and supports the swollen right wrist (keeping the crushed right leg flat on the ground). Swelling and throbbing in the wrist ease slightly.", tag);
          } else {
            addMessage("Observation", "Full limb elevation does NOT stop severe arterial/amputation or crush bleeding (WorkSafeBC 2024: keep the limb supported low/on the ground and rely on direct pinpoint pressure + windlass tourniquet).", "emergency", true);
            addClinicalCue("WorkSafeBC 2024 Lesson 13.4: Do not fully elevate an amputated or arterial-bleeding limb — focus on direct pressure and tourniquet.");
          }
        } else if (sc.limbElevationHelps) {
          f.limbElevated = true;
          if (sc.id === "s30_minor_cut_wildcard") {
            addMessage(sender, who + " the left forearm slightly while keeping pressure over the sterile pad, helping slow the minor venous ooze and ease throbbing.", tag);
          } else {
            addMessage(sender, who + " and supports the swollen injured limb, helping reduce localized swelling and throbbing.", tag);
          }
        } else {
          addMessage("Observation", "No minor extremity swelling or sprain requires limb elevation on this call.", "observation");
        }
        break;
      }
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
        if ((sc.id === "s18_impaled_abdomen" || (sc.moiClue && sc.moiClue.toLowerCase().includes("impaled"))) && !f.impaledSupported && !f.impaledStabilized) {
          addMessage("Observation", "Patient was rolled without the impaled object supported or packed — the object shifted slightly.", "emergency", true);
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
          addMessage("Observation", "Breathing: Present — " + describeBreathing(sc, state) + ".", "observation");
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
            "• Breathing: " + describeBreathing(sc, state) + "\n" +
            "• Circulation: Pulse " + describePulse(sc, state) + ", skin " + state.liveVitals.skin.toLowerCase() + (sc.bleedType !== "none" ? (f.bleedControlled ? " (bleeding controlled)" : " (ACTIVE BLEEDING!)") : ""),
            "observation");
        }
        break;
      case "clear_airway":
        if (state.vomitingActive) {
          if (["nrb", "rebreather", "pocket", "bvm"].includes(state.o2Device)) {
            addMessage("Observation", "The oxygen mask is still strapped over the patient's face and filling with emesis, blocking access to the mouth.", "emergency", true);
          } else if (f.packaged && !f.boardTiltedForVomit) {
            addMessage("Observation", "Patient is strapped supine on the board — fluid continues pooling in the back of the throat.", "emergency", true);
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
            addMessage("Observation", "Round " + state.cprRounds + ": During compressions, the patient groans softly and takes a spontaneous breath.", "observation");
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
          addMessage("Team", "You call out: 'Stand clear!' Everyone releases the patient (including C-spine), clears hard objects away, and lets them seize safely. After ~60 seconds, convulsions stop and the patient lies limp and post-ictal.", "team");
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
          : "Carotid pulse: Present — " + describePulse(sc, state) + ".", "observation");
        break;
      case "check_pulse_radial_rh":
        f.pulseChecked = true;
        if (f.abcDueAfterMove) { f.postMoveC = true; checkPostMoveABCComplete(); }
        addMessage("Observation", (sc.isCardiacArrest || state.dynamicArrest)
          ? "Right radial pulse: Absent."
          : "Right radial pulse: Present — " + describePulse(sc, state) + ".", "observation");
        break;
      case "check_pulse_radial_lh":
        f.pulseChecked = true;
        if (f.abcDueAfterMove) { f.postMoveC = true; checkPostMoveABCComplete(); }
        addMessage("Observation", (sc.isCardiacArrest || state.dynamicArrest)
          ? "Left radial pulse: Absent."
          : "Left radial pulse: Present — " + describePulse(sc, state) + ".", "observation");
        break;
      case "check_pulse_pedal":
        f.pulseChecked = true;
        if (f.abcDueAfterMove) { f.postMoveC = true; checkPostMoveABCComplete(); }
        addMessage("Observation", (sc.isCardiacArrest || state.dynamicArrest)
          ? "Pedal pulses: Absent."
          : "Pedal pulses: Present bilaterally — " + describePulse(sc, state) + ".", "observation");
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
        if (typeof OFA.recordFindingsFromText === "function") OFA.recordFindingsFromText(sc.rbsFindings, null);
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
        let cueHttNow = false;
        if (typeof OFA.recordFindingsFromText === "function") {
          ["head", "neck", "chest", "abdomen", "arms", "legs", "back"].forEach((zk) => {
            if (zk === "back" && state.position === "supine") return;
            if ((zk === "chest" || zk === "abdomen" || zk === "head") && state.position === "prone") return;
            OFA.recordFindingsFromText(sc.inspectZones[zk], zk);
          });
        }
        if (sc.hiddenHtt && !(sc.hiddenHtt.zone === "back" && state.position === "supine")) {
          if (!f.hiddenHttFound) cueHttNow = true;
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
        if (cueHttNow && sc.hiddenHtt) {
          addClinicalCue("Secondary finding spotted (" + sc.hiddenHtt.title + ") — " + sc.hiddenHtt.note);
        }
        break;
      case "inspect_body":
        if (typeof OFA.openBodyPicker === "function") {
          OFA.openBodyPicker({
            title: "Inspect Body Part",
            subtitle: "Tap the area you want to inspect",
            respectPosition: true,
            onSelect: (zonePick) => OFA.performInspectZone(zonePick)
          });
          return;
        }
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
          let cueZoneNow = false;
          if (sc.hiddenHtt && sc.hiddenHtt.zone === zone) {
            if (!f.hiddenHttFound) cueZoneNow = true;
            f.hiddenHttFound = true;
          }
          if (typeof OFA.recordFindingsFromText === "function") OFA.recordFindingsFromText(sc.inspectZones[zone], zone);
          addMessage("Observation", "Inspect " + zone + ": " + sc.inspectZones[zone], "observation");
          if (cueZoneNow && sc.hiddenHtt) {
            addClinicalCue("Secondary finding spotted (" + sc.hiddenHtt.title + ") — " + sc.hiddenHtt.note);
          }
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
      case "open_aed_console":
        if (typeof OFA.openAedConsole === "function") {
          OFA.openAedConsole();
        }
        return;
      case "apply_aed_pads":
        if (state.kitAvailable === false) {
          addMessage("Observation", "The AED and pads have not arrived on scene yet — continue CPR until your team arrives with the kit.", "observation");
        } else if (state.position !== "supine") {
          addMessage("Observation", "Chest is not fully accessible for AED pad placement while patient is " + state.position + ".", "observation");
        } else if (!f.exposed) {
          f.aedPadsOverClothing = true;
          addMessage("Observation", "AED pads placed over the coveralls — the pads fail to make proper contact." + (state.aedPoweredOn ? " ZOLL AED 3: 'CHECK PADS.'" : ""), "observation");
        } else {
          f.aedPadsOverClothing = false;
          f.aedApplied = true;
          state.standClearAdvised = false;
          if (sc.isCardiacArrest || state.dynamicArrest) {
            state.aedPhase = "awaiting_clear_analyze";
            addMessage("Team", "AED pads applied to the bare, dry chest." + (state.aedPoweredOn ? " ZOLL AED 3: 'DON'T TOUCH PATIENT. ANALYZING.'" : ""), "team");
          } else {
            addMessage("Team", "AED pads applied to the bare chest." + (state.aedPoweredOn ? " ZOLL AED 3: 'NO SHOCK ADVISED.'" : ""), "team");
          }
        }
        break;
      case "remove_aed_pads":
        if (!f.aedApplied && !f.aedPadsOverClothing) {
          addMessage("Observation", "No AED pads are currently applied.", "observation");
        } else {
          f.aedApplied = false;
          f.aedPadsOverClothing = false;
          state.aedPhase = "off";
          addMessage("Observation", "AED pads removed.", "observation");
        }
        break;
      case "adjust_pulse_ox":
        if (!state.pulseOxAttached) {
          addMessage("Observation", "Pulse oximeter is not attached yet — apply it from the First Aid Kit first.", "observation");
        } else if (sc.isCardiacArrest || state.dynamicArrest) {
          addMessage("Observation", "You reposition the pulse oximeter, but there is no perfusing waveform (patient is in cardiac arrest).", "observation");
        } else {
          const coWarn = isCoOrSmokeScenario(sc)
            ? " Reminder: in CO or smoke exposure, SpO2 can still read falsely high despite tissue hypoxia."
            : "";
          const coldWarn = (sc.id === "s25_hypothermia" || state.liveVitals.skin.toLowerCase().includes("cool"))
            ? " Moved to a warmer finger / opposite hand for a cleaner pleth waveform."
            : " Repositioned cleanly with a strong, steady waveform.";
          addMessage("Observation", "Pulse oximeter adjusted." + coldWarn + " Current reading — SpO2: " + state.liveVitals.spo2 + "% | HR: " + state.liveVitals.hr + " bpm." + coWarn, "observation");
        }
        break;
      case "check_gas_monitor":
        if (!f.ppeGasMonitor) {
          addMessage("Observation", "Your personal 5-gas monitor isn't turned on yet — turn it on under PPE & Decisions first.", "observation");
        } else {
          f.gasesChecked = true;
          addMessage("Gas Monitor",
            "Live 5-Gas Monitor Readout — O2: " + sc.gases.readings.O2 +
            " | CO: " + sc.gases.readings.CO +
            " | H2S: " + sc.gases.readings.H2S +
            " | LEL: " + sc.gases.readings.LEL +
            "\n" + sc.gases.summary,
            "gas");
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

      // 8. Bleeding & Trauma (Direct Pressure via Body Map + Contaminated Gloves PPE Rule!)
      case "direct_pressure":
      case "team_direct_pressure": {
        const byTeam = (cmd.id === "team_direct_pressure");
        if (typeof OFA.openBodyPicker === "function") {
          OFA.openBodyPicker({
            title: byTeam ? "Team: Apply Direct Pressure" : "Apply Direct Pressure",
            subtitle: "Tap where to apply firm direct pressure",
            respectPosition: true,
            onSelect: (zonePick) => OFA.performDirectPressure(byTeam, zonePick)
          });
          return;
        }
        break;
      }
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
          if (sc.bleedType !== "arterial" && sc.bleedType !== "crush") f.bleedControlled = true;
          if (sc.id === "s17_open_pneumo") {
            state.liveVitals.spo2 = Math.min(98, state.liveVitals.spo2 + 3);
            state.liveVitals.rr = Math.max(16, state.liveVitals.rr - 3);
            state.liveVitals.hr = Math.max(78, state.liveVitals.hr - 5);
            state.liveVitals.spo2Trend = "up";
            state.liveVitals.hrTrend = "down";
          }
          addMessage("Observation", "You cover the open chest wound with the sterile gauze dressing, leaving one side unsealed so air can escape. Breathing eases noticeably.", "observation");
        }
        break;
      case "stabilize_impaled":
        if (!f.padApplied && !f.nonOcclusiveGauzeReady) {
          addMessage("Observation", "Select dressings or gauze from the Kit before stabilizing the impaled object.", "observation");
        } else {
          f.impaledStabilized = true;
          f.woundDressed = true;
          if (sc.bleedType !== "arterial" && sc.bleedType !== "crush") f.bleedControlled = true;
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
            addClinicalCue("Patient is slurring words and sounds confused about what happened — check LOC/orientation and assess for hypoxia, hypoglycemia, or head injury.");
          } else {
            const ptReply = sc.whatHappened.startsWith("Patient:")
              ? stripSpeechSpoiler(sc.whatHappened)
              : stripSpeechSpoiler(sc.questions.pain || sc.questions.orientation);
            addMessage("Patient", ptReply, "patient");
            if (sc.isCopd || state.liveVitals.spo2 < 90 || state.liveVitals.rr >= 26) {
              addClinicalCue("Patient is speaking in short bursts / struggling to catch their breath — sign of severe respiratory distress/hypoxia.");
            } else if (sc.id === "s22_stroke_golden_hour") {
              addClinicalCue("Speech is garbled with one-sided deficit — run a FAST exam and note exact onset time (Golden Hour RTC).");
            }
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
          if (sc.locType === "semi") {
            addClinicalCue("Patient is disoriented and slurring words — decreased LOC (AVPU: Verbal). Consider hypoxia, hypoglycemia, hypothermia, or post-ictal state.");
          } else if (sc.id === "s22_stroke_golden_hour") {
            addClinicalCue("Slurred speech and left-sided weakness — classic acute stroke presentation. Perform FAST and prioritize rapid transport / ETV rendezvous.");
          }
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
        addMessage("Dispatch", "Paramedics receive your handover report (MOI, LOC, vitals, interventions, ERG/gas exposure) and assume care.", "dispatch");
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
    const { getCommandLabel, getActiveScenario, addMessage, addClinicalCue, hideAutocomplete, closeDrawer, closeKitDrawer, advanceTurnEvents, updateGameHeader, renderHints, saveSession, showToast, openDebrief, markBigMove, checkCSpineRoll, handleCSpineHandoff, isCoOrSmokeScenario, getGcsDisplay, checkSecondaryOrder, checkPostMoveABCComplete } = OFA;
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

    if (!state.kitApplied) state.kitApplied = {};
    const DRESSING_ACT_IDS = ["kit_ab_pad_use", "kit_comp_4_use", "kit_comp_6_use", "kit_gauze_3_use", "kit_gauze_4_use", "kit_non_adh_use"];
    const ZONE_KIT_ACT_IDS = ["kit_shears_cut", "kit_tq_apply", "kit_splint_apply", "kit_cold_apply"];

    if (!act.isRemove && item.consumable && left <= 0) {
      showToast("Out of " + item.name + " in kit!");
      return;
    }

    if (!act.isRemove && DRESSING_ACT_IDS.includes(act.id) && typeof OFA.openBandageMenu === "function") {
      OFA.openBandageMenu(item, act, (mode, zonePick) => {
        OFA.applyBandageAction(item, act, mode, zonePick);
      });
      return;
    }

    if (!act.isRemove && ZONE_KIT_ACT_IDS.includes(act.id) && typeof OFA.openBodyPicker === "function") {
      OFA.openBodyPicker({
        title: item.name + " (" + act.label + ")",
        subtitle: "Tap the body area for " + item.name,
        respectPosition: true,
        onSelect: (zonePick) => {
          OFA.applyZoneKitAction(item, act, zonePick);
        }
      });
      return;
    }

    if (act.isRemove) {
      if (typeof OFA.isKitItemApplied === "function" && !OFA.isKitItemApplied(item)) {
        addMessage("Observation", item.name + " is not currently applied.", "observation");
        return;
      }
    } else if (item.consumable) {
      state.kitCounts[item.id] = Math.max(0, left - 1);
    }

    if (act.id !== "kit_aed_open") addMessage("You", "Kit: " + item.name + " (" + act.label + ")", "user");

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
        state.maskAppliedTurn = state.contactTurns || 0;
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
      case "kit_aed_open":
        if (typeof OFA.openAedConsole === "function") {
          OFA.openAedConsole();
        }
        return;
      case "kit_aed_apply":
        if (state.position !== "supine") {
          addMessage("Observation", "Chest is not fully accessible for AED pad placement while patient is " + state.position + ".", "observation");
        } else if (!f.exposed) {
          state.aedPoweredOn = true;
          if (!state.aedStartTime) state.aedStartTime = Date.now();
          addMessage("Team", "ZOLL AED 3 powered on ('UNIT OK'). Prompt: 'CUT OR TEAR CLOTHING TO EXPOSE PATIENT'S BARE CHEST.' Use Trauma Shears (Cut) from the Kit to expose the chest before applying AED pads.", "team");
          if (typeof OFA.openAedConsole === "function") {
            setTimeout(() => OFA.openAedConsole(), 120);
          }
        } else {
          f.aedApplied = true;
          state.aedPoweredOn = true;
          if (!state.aedStartTime) state.aedStartTime = Date.now();
          state.standClearAdvised = false;
          if (sc.isCardiacArrest || state.dynamicArrest) {
            state.aedPhase = "awaiting_clear_analyze";
            addMessage("Team", "ZOLL AED 3 pads applied to the exposed, dry chest. Prompt: 'DON'T TOUCH PATIENT. ANALYZING.'", "team");
          } else {
            addMessage("Team", "ZOLL AED 3 pads applied to the exposed chest. Prompt: 'NO SHOCK ADVISED.'", "team");
          }
          if (typeof OFA.openAedConsole === "function") {
            setTimeout(() => OFA.openAedConsole(), 120);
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
          addMessage("Observation", "Patient is actively seizing — teeth are clenched and an oral airway cannot be safely inserted.", "emergency", true);
        } else if (sc.locType === "conscious" || sc.locType === "semi") {
          state.vomitTriggered = true;
          state.vomitingActive = true;
          state.turnedSideForVomit = false;
          addMessage("Observation", "Patient gags violently on the OPA and begins vomiting!", "emergency", true);
        } else if (state.position === "prone") {
          addMessage("Observation", "Roll patient supine before inserting an oral airway (OPA).", "observation");
        } else {
          f.opaInserted = true;
          state.opaInsertedTurn = state.contactTurns || 0;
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
          if (["nrb", "rebreather", "pocket", "bvm"].includes(state.o2Device)) {
            addMessage("Observation", "The oxygen mask is still strapped over the patient's mouth, blocking suction access.", "emergency", true);
          } else if (f.packaged && !f.boardTiltedForVomit) {
            addMessage("Observation", "Patient is strapped supine on the board — fluid continues pooling in the throat faster than suction can clear it.", "emergency", true);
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
        state.kitApplied.kit_eye_pad = true;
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
        state.kitApplied.kit_splint = true;
      case "kit_tri_use":
      case "kit_elastic_wrap":
        addMessage("Observation", item.name + " applied to support and immobilize the injured extremity; distal circulation/sensation rechecked.", "observation");
        break;
      case "kit_cold_apply":
        state.kitApplied.kit_cold_pack = true;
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
            addMessage("Observation", "Patient is unresponsive — thick oral glucose pools in the back of the throat, causing loud gurgling and airway obstruction!", "emergency", true);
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
        if (state.blanketAppliedTurn < 0) state.blanketAppliedTurn = state.contactTurns || 0;
        state.kitApplied[item.id] = true;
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
      // Remove / Close actions for applied Kit items
      case "kit_o2_close":
        state.o2TankOpen = false;
        state.o2Flow = "Off";
        addMessage("Observation", "Oxygen cylinder valve closed and flow bled back to Off (0 LPM).", "observation");
        break;
      case "kit_pulse_ox_remove":
        state.pulseOxAttached = false;
        addMessage("Observation", "Digital Pulse Oximeter removed from the patient's finger.", "observation");
        break;
      case "kit_nrb_remove":
      case "kit_rebreather_remove":
      case "kit_nc_remove":
      case "kit_pocket_mask_remove":
      case "kit_bvm_remove":
        state.o2Device = "none";
        addMessage("Observation", item.name + " removed from the patient's face." + (state.vomitingActive ? " Mouth is now accessible for suctioning and clearing!" : ""), "observation");
        break;
      case "kit_aed_remove":
        f.aedApplied = false;
        state.aedPoweredOn = false;
        state.aedPhase = "off";
        addMessage("Observation", "AED pads removed from the patient's chest and ZOLL AED 3 powered off.", "observation");
        break;
      case "kit_tq_remove":
        addMessage("Observation", "STOP: Never loosen or remove a tourniquet in the field once applied — doing so can restart fatal hemorrhage. Leave it secured and visible for hospital staff.", "emergency", true);
        addClinicalCue("WorkSafeBC 2024: Once a tourniquet is applied and bleeding is controlled, never remove it in the field.");
        break;
      case "kit_eye_pad_remove":
        state.kitApplied.kit_eye_pad = false;
        addMessage("Observation", "Eye Dressing Pad & Shield removed for reassessment.", "observation");
        break;
      case "kit_splint_remove":
        state.kitApplied.kit_splint = false;
        addMessage("Observation", "Padded Malleable Splint removed from the limb.", "observation");
        break;
      case "kit_cold_remove":
        state.kitApplied.kit_cold_pack = false;
        addMessage("Observation", "Instant Cold Pack removed from the injury site.", "observation");
        break;
      case "kit_collar_remove":
        f.collarApplied = false;
        addMessage("Observation", "Cervical Collar removed." + (sc.cSpineRequired ? " Maintain manual inline C-spine stabilization!" : ""), sc.cSpineRequired ? "emergency" : "observation", sc.cSpineRequired);
        break;
      case "kit_emerg_blanket_remove":
        state.kitApplied.kit_emerg_blanket = false;
        if (!state.kitApplied.kit_wool_blanket) f.blanketApplied = false;
        addMessage("Observation", "Emergency Blanket pulled back / removed.", "observation");
        break;
      case "kit_wool_remove":
        state.kitApplied.kit_wool_blanket = false;
        f.comfortPillow = false;
        if (!state.kitApplied.kit_emerg_blanket) f.blanketApplied = false;
        addMessage("Observation", "Wool Blanket removed.", "observation");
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
        addMessage("Observation", "Oxygen regulator set to Off (0 LPM). The patient appears increasingly short of breath.", "emergency", true);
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
        addMessage("Observation", "Oxygen flowing at " + label + " — the patient's breathing rate slows noticeably and becomes shallower.", "emergency", true);
      } else {
        if (!sc.isCopd && state.liveVitals.spo2 < 96) {
          const bump = val >= 15 ? 3 : (val >= 10 ? 2 : 1);
          const cap = (sc.id === "s17_open_pneumo" && !state.flags.chestWoundCovered) ? (val >= 15 ? 93 : 91) : 98;
          state.liveVitals.spo2 = Math.min(cap, state.liveVitals.spo2 + bump);
          state.liveVitals.spo2Trend = "up";
        }
        addMessage("Observation", "Oxygen flowing at " + label + " through " + state.o2Device.toUpperCase() + ".", "observation");
      }
    }

    advanceTurnEvents("set_o2_flow");
    updateGameHeader();
    renderHints();
    saveSession();
  }


  // ==================== BODY MAP & BANDAGE SUB-MENU HANDLERS ====================
  function finishActionTurn(sc, actionId) {
    const state = OFA.state;
    const f = state.flags;
    if (sc.hiddenHtt && Array.isArray(sc.hiddenHtt.treatActions) && sc.hiddenHtt.treatActions.includes(actionId)) {
      if (f.hiddenHttFound) f.hiddenHttTreated = true;
    }
    OFA.advanceTurnEvents(actionId);
    OFA.updateGameHeader();
    OFA.renderHints();
    OFA.saveSession();
  }

  function performInspectZone(zonePick) {
    const state = OFA.state;
    if (!state || !zonePick) return;
    const sc = OFA.getActiveScenario();
    const f = state.flags;
    const zone = zonePick.inspectKey || "chest";

    OFA.addMessage("You", "Inspect: " + zonePick.label, "user");
    if (zone === "back" && state.position === "supine") {
      OFA.addMessage("Observation", "Back is not accessible while patient is supine. Roll the patient onto their side to inspect the back.", "observation");
    } else if ((zone === "chest" || zone === "abdomen" || zone === "head") && state.position === "prone") {
      OFA.addMessage("Observation", "Anterior " + zonePick.label.toLowerCase() + " is not accessible while patient is prone. Roll supine first.", "observation");
    } else {
      let cueZoneNow = false;
      if (sc.hiddenHtt && sc.hiddenHtt.zone === zone) {
        if (!f.hiddenHttFound) cueZoneNow = true;
        f.hiddenHttFound = true;
      }
      if (typeof OFA.recordFindingsFromText === "function") OFA.recordFindingsFromText(sc.inspectZones[zone], zonePick.id);
      OFA.addMessage("Observation", "Inspect " + zonePick.label + ": " + sc.inspectZones[zone], "observation");
      if (cueZoneNow && sc.hiddenHtt) {
        OFA.addClinicalCue("Secondary finding spotted (" + sc.hiddenHtt.title + ") — " + sc.hiddenHtt.note);
      }
    }
    finishActionTurn(sc, "inspect_" + zone);
  }

  function performDirectPressure(byTeam, zonePick) {
    const state = OFA.state;
    if (!state || !zonePick) return;
    const sc = OFA.getActiveScenario();
    const f = state.flags;
    const loc = zonePick.label;

    OFA.addMessage("You", (byTeam ? "Team: Hold direct pressure" : "Apply direct pressure") + " — " + loc, "user");
    if (zonePick.inspectKey === "back" && state.position === "supine") {
      OFA.addMessage("Observation", "Cannot access the back while patient is supine.", "observation");
      finishActionTurn(sc, byTeam ? "team_direct_pressure" : "direct_pressure");
      return;
    }

    f.directPressureDone = true;
    if (byTeam) f.pressurePassedOff = true;

    const who = byTeam ? "Teammate holds" : "You hold";
    const sender = byTeam ? "Team" : "Observation";
    const tag = byTeam ? "team" : "observation";

    if (sc.bleedType === "none" && !f.hiddenHttFound) {
      OFA.addMessage("Observation", "No active external bleeding requires direct pressure on " + loc + ".", "observation");
    } else if (!f.padApplied) {
      f.ppeMedical = false;
      f.glovesContaminated = true;
      OFA.addMessage("Observation", who + " direct pressure on " + loc + " with bare gloved hands (no sterile pad) — blood saturates the gloves!", "emergency", true);
    } else if (sc.bleedType === "arterial") {
      OFA.addMessage("Observation", who + " firm direct pressure over the pad on " + loc + ", but bright red pulsing blood rapidly soaks through.", "emergency", true);
    } else if (sc.bleedType === "crush") {
      OFA.addMessage(sender, who + " direct pressure on " + loc + " — slows surface oozing, though heavy bleeding continues from the crush site.", tag);
    } else {
      f.bleedControlled = true;
      OFA.addMessage(sender, who + " firm direct pressure over the sterile pad on " + loc + ", controlling the venous bleeding.", tag);
    }
    finishActionTurn(sc, byTeam ? "team_direct_pressure" : "direct_pressure");
  }

  function performElevate(byTeam, zonePick) {
    const state = OFA.state;
    if (!state || !zonePick) return;
    const sc = OFA.getActiveScenario();
    const f = state.flags;
    const loc = zonePick.label;
    const sender = byTeam ? "Team" : "Observation";
    const tag = byTeam ? "team" : "observation";
    const who = byTeam ? "Teammate elevates" : "You elevate";

    OFA.addMessage("You", (byTeam ? "Team: Elevate" : "Elevate") + " — " + loc, "user");

    const isBothLegs = zonePick.id === "both_legs";
    const legContraIds = [
      "s6_cardiac_chest", "s7_crush_leg", "s8_h2s_sump", "s14_breakroom_choking",
      "s16_anaphylaxis", "s17_open_pneumo", "s18_impaled_abdomen", "s22_stroke_golden_hour",
      "s23_copd_exacerbation", "s24_off_the_rails_abdomen", "s27_flail_chest", "s28_chlorine_leak"
    ];

    if (isBothLegs) {
      if (sc.isCardiacArrest || state.dynamicArrest) {
        f.unsafeElevation = true;
        OFA.addMessage("Observation", "Keep the patient flat (supine) on a firm surface for high-quality CPR — do not elevate the legs.", "emergency", true);
      } else if (sc.cSpineRequired) {
        f.unsafeElevation = true;
        OFA.addMessage("Observation", "Raising the legs can shift the spine — keep a suspected spinal patient flat and inline.", "emergency", true);
      } else if (legContraIds.includes(sc.id)) {
        f.unsafeElevation = true;
        OFA.addMessage("Observation", who + " both legs, but the patient becomes more uncomfortable — leg elevation is contraindicated with chest/breathing distress, stroke, cardiac, abdominal, or lower-limb crush injuries.", "emergency", true);
      } else if (sc.suspensionTrauma) {
        f.unsafeElevation = true;
        OFA.addMessage("Observation", "Caution: after prolonged harness suspension, aggressively elevating both legs can worsen reflow stress. Keep flat or semi-recumbent.", "emergency", true);
      } else if (state.position !== "supine") {
        OFA.addMessage("Observation", "Position the patient supine first before elevating their legs/feet.", "observation");
      } else if (sc.legElevationHelps && state.expectedTransportOverride !== "load_and_go") {
        f.legsElevated = true;
        state.liveVitals.hr = Math.max(68, state.liveVitals.hr - 6);
        OFA.addMessage(sender, who + " both legs ~20–30 cm while supine. Blood flow returns to the core and dizziness improves.", tag);
      } else {
        f.legsElevated = true;
        OFA.addMessage(sender, who + " both legs slightly while supine. Note: WorkSafeBC 2024 no longer requires routine leg elevation for trauma shock — keeping the patient flat, still, and warm takes priority.", tag);
      }
      finishActionTurn(sc, byTeam ? "team_elevate_legs" : "elevate_legs");
      return;
    }

    // Single limb elevation
    if (["head", "neck", "chest", "abdomen", "back"].includes(zonePick.id)) {
      OFA.addMessage("Observation", "Select a limb (arm, leg, foot) or Both Legs to elevate.", "observation");
    } else if (sc.bleedType === "arterial" || sc.bleedType === "crush") {
      if (sc.id === "s7_crush_leg" && f.hiddenHttFound && zonePick.id === "right_arm") {
        f.limbElevated = true;
        OFA.addMessage(sender, who + " and supports the swollen Right Arm/wrist (keeping the crushed right leg flat on the ground). Swelling and throbbing ease slightly.", tag);
      } else {
        OFA.addMessage("Observation", "Full limb elevation does NOT stop severe arterial or crush bleeding — keep the limb low/supported and rely on direct pressure + tourniquet.", "emergency", true);
      }
    } else if (sc.limbElevationHelps || f.hiddenHttFound) {
      f.limbElevated = true;
      OFA.addMessage(sender, who + " and supports the " + loc + ", helping reduce swelling, oozing, and throbbing.", tag);
    } else {
      f.limbElevated = true;
      OFA.addMessage(sender, who + " the " + loc + " slightly to support it.", tag);
    }
    finishActionTurn(sc, byTeam ? "team_elevate_limb" : "elevate_limb");
  }

  function applyBandageAction(item, act, mode, zonePick) {
    const state = OFA.state;
    if (!state || !item || !mode || !zonePick) return;
    const sc = OFA.getActiveScenario();
    const f = state.flags;
    const left = state.kitCounts[item.id] ?? item.qty;
    if (item.consumable && left <= 0) {
      OFA.showToast("Out of " + item.name + " in kit!");
      return;
    }
    if (item.consumable) {
      state.kitCounts[item.id] = Math.max(0, left - 1);
    }

    const loc = zonePick.label;
    OFA.addMessage("You", "Kit: " + item.name + " — " + mode.label + " (" + loc + ")", "user");

    f.padApplied = true;
    f.nonOcclusiveGauzeReady = true;
    if (state.padAppliedTurn < 0) state.padAppliedTurn = state.contactTurns || 0;

    let trackedId = act.id;
    switch (mode.id) {
      case "direct_pressure":
        f.directPressureDone = true;
        if (sc.bleedType === "arterial") {
          OFA.addMessage("Observation", item.name + " pressed firmly onto " + loc + ", but bright red pulsing blood rapidly soaks through.", "emergency", true);
        } else if (sc.bleedType === "crush") {
          OFA.addMessage("Observation", item.name + " pressed over " + loc + " — slows surface oozing, though heavy crush bleeding continues.", "observation");
        } else {
          f.bleedControlled = true;
          OFA.addMessage("Observation", item.name + " placed on " + loc + " with firm direct pressure — bleeding is controlled.", "observation");
        }
        trackedId = "direct_pressure";
        break;
      case "bandage":
        f.woundDressed = true;
        OFA.addMessage("Observation", item.name + " applied cleanly to bandage/dress the wound on " + loc + ".", "observation");
        break;
      case "cover":
        f.woundDressed = true;
        OFA.addMessage("Observation", item.name + " placed gently to cover and protect " + loc + ".", "observation");
        break;
      case "wet_burn":
        f.woundDressed = true;
        f.burnCooled = true;
        OFA.addMessage("Observation", item.name + " moistened with clean cool water/saline and applied gently over the burn on " + loc + ".", "observation");
        trackedId = "cool_burn";
        break;
      case "open_chest":
        if (state.position === "prone") {
          OFA.addMessage("Observation", "Anterior chest is not accessible while patient is prone.", "observation");
        } else {
          f.chestWoundCovered = true;
          f.woundDressed = true;
          if (sc.bleedType !== "arterial" && sc.bleedType !== "crush") f.bleedControlled = true;
          if (sc.id === "s17_open_pneumo") {
            state.liveVitals.spo2 = Math.min(98, state.liveVitals.spo2 + 3);
            state.liveVitals.rr = Math.max(16, state.liveVitals.rr - 3);
            state.liveVitals.hr = Math.max(78, state.liveVitals.hr - 5);
            state.liveVitals.spo2Trend = "up";
            state.liveVitals.hrTrend = "down";
          }
          OFA.addMessage("Observation", item.name + " applied over the open chest wound on " + loc + ", leaving one side unsealed (vented) so trapped air can escape. Breathing eases noticeably.", "observation");
          trackedId = "cover_chest_wound";
        }
        break;
      case "pack_impaled":
        f.impaledStabilized = true;
        f.woundDressed = true;
        if (sc.bleedType !== "arterial" && sc.bleedType !== "crush") f.bleedControlled = true;
        OFA.addMessage("Observation", item.name + " packed snugly around the base of the impaled object on " + loc + " to prevent movement without pressing on the object.", "observation");
        trackedId = "stabilize_impaled";
        break;
    }

    finishActionTurn(sc, trackedId);
  }

  function applyZoneKitAction(item, act, zonePick) {
    const state = OFA.state;
    if (!state || !item || !act || !zonePick) return;
    const sc = OFA.getActiveScenario();
    const f = state.flags;
    const left = state.kitCounts[item.id] ?? item.qty;
    if (item.consumable && left <= 0) {
      OFA.showToast("Out of " + item.name + " in kit!");
      return;
    }
    if (item.consumable) {
      state.kitCounts[item.id] = Math.max(0, left - 1);
    }

    const loc = zonePick.label;
    OFA.addMessage("You", "Kit: " + item.name + " (" + act.label + " — " + loc + ")", "user");

    switch (act.id) {
      case "kit_shears_cut":
        if (state.position === "prone" && ["chest", "abdomen", "head"].includes(zonePick.id)) {
          OFA.addMessage("Observation", "Limited anterior access while prone — roll supine to cut and expose " + loc + ".", "observation");
        } else {
          f.exposed = true;
          if (!Array.isArray(f.exposedZones)) f.exposedZones = [];
          if (!f.exposedZones.includes(zonePick.id)) f.exposedZones.push(zonePick.id);
          OFA.addMessage("Observation", "Trauma shears used to cut and expose coveralls/clothing around " + loc + ".", "observation");
        }
        break;
      case "kit_tq_apply":
        f.tourniquetApplied = true;
        if (["head", "neck", "chest", "abdomen", "back"].includes(zonePick.id)) {
          OFA.addMessage("Observation", "A tourniquet can only be applied to an extremity (arm or leg), not " + loc + "!", "emergency", true);
        } else if (sc.bleedType === "arterial" || sc.bleedType === "crush") {
          f.bleedControlled = true;
          OFA.addMessage("Observation", "Arterial Bleed Tourniquet applied high and tight on " + loc + ", windlass tightened until bleeding stops, and time noted. Hemorrhage controlled.", "observation");
        } else {
          f.unnecessaryTourniquet = true;
          OFA.addMessage("Observation", "Tourniquet applied to " + loc + ", though no life-threatening extremity arterial bleed or crush injury was present.", "observation");
        }
        break;
      case "kit_splint_apply":
        if (!state.kitApplied) state.kitApplied = {};
        state.kitApplied.kit_splint = true;
        OFA.addMessage("Observation", "Padded Malleable Splint applied to immobilize " + loc + "; distal circulation/sensation rechecked.", "observation");
        break;
      case "kit_cold_apply":
        if (!state.kitApplied) state.kitApplied = {};
        state.kitApplied.kit_cold_pack = true;
        OFA.addMessage("Observation", "Instant Cold Pack activated, wrapped, and applied to " + loc + " to reduce localized swelling.", "observation");
        break;
    }

    finishActionTurn(sc, act.id);
  }

  OFA.performInspectZone = performInspectZone;
  OFA.performDirectPressure = performDirectPressure;
  OFA.performElevate = performElevate;
  OFA.applyBandageAction = applyBandageAction;
  OFA.applyZoneKitAction = applyZoneKitAction;
  OFA.executeCommand = executeCommand;
  OFA.executeKitAction = executeKitAction;
  OFA.applyO2Flow = applyO2Flow;
})(window.OFA = window.OFA || {});
