// WorkSafeBC OFA & Mine Rescue — Debrief Grading & Clinical Notes (debrief.js)
(function (OFA) {
  "use strict";

  const $ = (id) => document.getElementById(id);

  function openDebrief() {
    const state = OFA.state;
    const { getActiveScenario, escapeHtml } = OFA;
    if (!state) return;
    const sc = getActiveScenario();
    const f = state.flags;
    const isEasy = state.difficulty === "easy";
    let score = 100;
    const items = [];
    const notes = [];

    function gradeItem(label, passed, pts, note) {
      items.push({ label, passed, pts: isEasy ? 0 : pts });
      if (!passed) {
        if (!isEasy) score -= pts;
        if (note) notes.push(note);
      }
    }

    gradeItem("Medical PPE clean & donned", f.ppeMedical && !f.glovesContaminated, 8, f.glovesContaminated ? "Your gloves were saturated with blood after pressing without a pad — always re-don fresh Medical PPE." : "Always don medical PPE (gloves/eye protection) before patient contact.");
    gradeItem("Scene safety & hazards assessed", f.sceneSafety, 8, "Check scene safety and hazards immediately on arrival.");
    gradeItem("Number of patients & bystanders checked", f.patientsChecked, 5, "Confirm total patient count and bystander availability early.");
    gradeItem("MOI & 'What happened' gathered", f.askedWhatHappened || f.moiAssessed, 8, "Ask what happened / assess MOI to determine C-spine and hidden trauma risk.");
    gradeItem("MERP / ambulance & backup requested", f.merpCalled, 6, "Activate MERP early for backup, AED, and ambulance.");
    const isUnresponsiveToVoice = (sc.locType === "unconscious_pain" || sc.locType === "unresponsive_arrest");
    const locPassed = isUnresponsiveToVoice
      ? (f.sternumRubDone || f.locChecked || (f.introConsent && state.vomitTriggered))
      : (f.introConsent || f.locChecked || f.sternumRubDone || f.askedWhatHappened || f.askedOrientation);
    const locNote = isUnresponsiveToVoice
      ? "When a patient doesn't respond to your intro, apply a painful stimulus (nail bed pinch / trapezius squeeze) to confirm they are truly unresponsive — unless an immediate airway emergency (like vomiting) takes priority."
      : "Make verbal contact on approach (your intro counts as your first LOC check).";
    gradeItem("LOC assessed (verbal contact / painful stimulus if unresponsive)", locPassed, 6, locNote);
    const verbalABConfirmed = (sc.locType === "conscious" && !sc.chokingType && !(sc.isCardiacArrest || state.dynamicArrest)) && (f.introConsent || f.locChecked || f.askedWhatHappened || f.askedOrientation);
    gradeItem("Airway & Breathing assessed", f.breathingChecked || f.airwayChecked || verbalABConfirmed, 8, "Always check airway patency and breathing quality (or confirm via verbal contact on a conscious, talking patient).");
    if (sc.id === "s6_cardiac_chest") {
      gradeItem("Chest pain assessment (PPQRRST / RBS)", f.askedPain || f.rbsDone, 8, "On chest pain calls, perform a PPQRRST pain assessment (part of SAMPLES) in place of a trauma RBS.");
    } else {
      gradeItem("Rapid Body Search (RBS) performed", f.rbsDone, 8, "Perform a Rapid Body Search to rule out hidden deadly bleeding.");
    }
    gradeItem("Secondary Survey Vital Signs obtained (GCS, RR, SpO2, HR, pupils, skin)", f.vitalsChecked, 8, "Obtain a baseline set of Secondary Survey vital signs (GCS, RR, SpO2, HR, pupils, skin) while awaiting transport or en route.");
    if (f.vitalsChecked || f.headToToeDone) {
      gradeItem("Order of operations (Primary Survey & Transport Decision before Secondary Survey)", !f.secondaryBeforePrimaryOrTransport, 6, "Complete the Primary Survey and Transport Decision (and packaging if RTC) before starting Secondary Survey vitals or head-to-toe.");
    }
    if (f.bigMoveOccurred) {
      gradeItem("Reassessed ABCs after major patient move / packaging", f.abcReassessedAfterMove && !f.abcDueAfterMove, 10, "Always reassess ABCs (Airway, Breathing, Circulation) after any big patient move (log roll, supine roll, recovery position, or spinal packaging).");
    }
    gradeItem("Blanket applied for warmth / shock", f.blanketApplied, 5, "Keep trauma and shock patients warm using an Emergency or Wool Blanket from the Kit.");

    if (sc.hiddenHtt) {
      gradeItem("Head-to-Toe: Hidden secondary finding discovered (" + sc.hiddenHtt.zone + ")", !!f.hiddenHttFound, 6, "Perform a thorough Head-to-Toe exam (including inspecting the " + sc.hiddenHtt.zone + ") to catch secondary injuries missed during the RBS.");
      if (f.hiddenHttFound) {
        gradeItem("Hidden finding managed: " + sc.hiddenHtt.title, !!f.hiddenHttTreated, 6, sc.hiddenHtt.note);
      }
    }

    if (sc.cSpineRequired) {
      gradeItem("C-Spine stabilization maintained (MOI indicated)", f.cSpineHeld && !f.cSpineBroken, 12, f.selfGripSwitchError ? "C-spine was briefly lost when switching grips without handing off — always alternate back and forth between you and your team." : "MOI indicated spinal risk — hold manual inline C-spine before moving the patient.");
      if (f.cSpineRollOccurred) {
        gradeItem("Trap squeeze applied before roll", !f.rolledWithoutTrapSqueeze, 8, "On spinal rolls, lock in a trap squeeze (you or Team) before each roll.");
      }
    }
    if (sc.bleedType === "arterial" || sc.bleedType === "crush") {
      gradeItem("Severe hemorrhage / crush controlled with tourniquet", f.tourniquetApplied && f.bleedControlled, 12, "Arterial soak-through or severe crush injury requires prompt tourniquet application from the Kit.");
    }
    if ((sc.isCardiacArrest || state.dynamicArrest)) {
      gradeItem("Immediate CPR & AED initiated", f.cprStarted && f.aedApplied, 20, "Cardiac arrest requires immediate high-quality CPR and AED.");
      if (f.shockWithoutClear) {
        gradeItem("Advised 'Stand Clear' before delivering AED shock", false, 10, "Always advise everyone to stand clear and verify no one is touching the patient before shocking.");
      }
    }
    if (sc.meds.glucoseIndicated) {
      gradeItem("Oral glucose administered safely", f.glucoseGiven && !f.unsafeGlucose, 10, "Hypoglycemic patients need oral glucose (if unresponsive, place 3/4-prone and put glucose in the lower cheek pocket while monitoring the airway).");
    }
    if (sc.meds && sc.meds.naloxoneIndicated) {
      gradeItem("Naloxone administered for suspected opioid overdose", f.naloxoneGiven, 12, "Suspected opioid overdose with respiratory depression requires Naloxone from the Kit alongside airway/ventilation support.");
    }
    if (sc.meds && sc.meds.epipenIndicated) {
      gradeItem("Epinephrine auto-injector administered for anaphylaxis", f.epipenGiven, 12, "Anaphylactic shock requires prompt Epinephrine auto-injector administration from the Kit.");
    }
    if (state.o2Flow !== "Off" && state.o2Device === "none") {
      gradeItem("Oxygen delivery device attached (mask / nasal cannula)", false, 8, "Oxygen flow was turned on (" + state.o2Flow + ") without attaching a mask or nasal cannula from the Kit to the patient.");
    }
    if (f.unsafeGlucose) {
      items.push({ label: "SAFETY ERROR: Oral glucose given to unconscious patient", passed: false, pts: isEasy ? 0 : 15 });
      if (!isEasy) score -= 15;
      notes.push("For an unresponsive known diabetic, place them 3/4-prone (lateral drainage) before putting glucose in the lower cheek pocket; never give oral glucose to a supine or non-diabetic unresponsive patient.");
    }
    if (f.unnecessaryTourniquet) {
      items.push({ label: "Unnecessary tourniquet on non-bleed/non-crush call", passed: false, pts: isEasy ? 0 : 6 });
      if (!isEasy) score -= 6;
    }
    if (f.pillowWarning) {
      items.push({ label: "SPINAL CAUTION: Pillow placed under head on spinal MOI", passed: false, pts: isEasy ? 0 : 6 });
      if (!isEasy) score -= 6;
      notes.push("Avoid placing a pillow under the head when cervical spine injury is suspected.");
    }
    if (f.comfortPillow && !sc.cSpineRequired) {
      items.push({ label: "BONUS: Wool blanket used as pillow for patient comfort", passed: true, pts: 5, isBonus: true });
      if (!isEasy) score += 5;
    }
    if (f.unsafeElevation) {
      items.push({ label: "CAUTION: Contraindicated leg/limb elevation", passed: false, pts: isEasy ? 0 : 6 });
      if (!isEasy) score -= 6;
      notes.push("Per WorkSafeBC 2024 guidelines, avoid elevating legs on spinal, chest/respiratory, cardiac, stroke, abdominal, suspension-trauma, or leg-crush calls, and do not rely on full elevation for arterial bleeding.");
    }
    if (f.legsElevated && sc.legElevationHelps && !f.unsafeElevation) {
      items.push({ label: "Appropriate supine leg elevation for dizziness / presyncope", passed: true, pts: 0 });
    }

    const targetTransport = state.expectedTransportOverride || sc.expectedTransport;
    const tMatch = f.transportDecision === targetTransport;
    const tNames = {
      load_and_go: "Rapid Transport Category (RTC)",
      collar_load_and_go: "Rapid Transport Category (RTC) + Spinal Motion Restriction (SMR)",
      stay_and_stabilize: "Medical Aid (Non-RTC)",
      return_to_work: "Return to Work"
    };
    const expectedName = tNames[targetTransport] || targetTransport;
    gradeItem("Transport Decision (" + expectedName + ")", tMatch, 8, "Expected transport decision for this call: " + expectedName + ".");

    if (state.vomitTriggered) {
      const vomitOk = state.vomitCleared && !state.vomitPenalty;
      gradeItem("Hard Mode Airway Emergency (side-roll + clear/suction)", vomitOk, 12, "When vomiting occurs, immediately roll the patient onto their side (with C-spine control if indicated) and suction/clear the airway.");
    }
    if (state.seizureTriggered) {
      const seizureOk = state.seizureCleared && !state.seizureRestraintError;
      gradeItem("Seizure Management (advised stand clear, let patient seize safely)", seizureOk, 12, "During an active seizure, call 'Advise stand clear of patient', release all holds (including C-spine), never put anything in the mouth, and reassess ABCs once convulsions stop.");
    }

    score = Math.max(0, Math.min(105, score));

    const bannerHtml = isEasy
      ? '<div class="score-banner"><div class="score-num">Practice Complete</div><div class="score-label">Easy Mode — 0 Point Deductions • Review Clinical Notes Below</div></div>'
      : '<div class="score-banner"><div class="score-num">' + score + ' / 100</div><div class="score-label">' + state.difficulty.toUpperCase() + ' Mode Debrief • ' + (score >= 80 ? "Competent Pass" : "Needs Review") + '</div></div>';

    const cSpineHtml =
      '<div class="debrief-section">' +
      '<h4>MOI C-Spine Determination</h4>' +
      '<div class="check-item ' + (sc.cSpineRequired ? "check-warn" : "check-pass") + '">' +
      '<span><strong>' + (sc.cSpineRequired ? "C-Spine Precautions REQUIRED" : "C-Spine NOT Required") + ':</strong> ' + escapeHtml(sc.cSpineReason) + '</span>' +
      '</div></div>';

    const listHtml = items.map((it) =>
      '<div class="check-item ' + (it.passed ? "check-pass" : "check-miss") + '">' +
      '<span>' + (it.passed ? "&#x2705; " : "&#x274C; ") + escapeHtml(it.label) + '</span>' +
      '<strong>' + (it.isBonus ? "+5 pts" : (it.passed ? "OK" : (isEasy ? "Note" : "-" + it.pts + " pts"))) + '</strong>' +
      '</div>'
    ).join("");

    const notesHtml = notes.length
      ? '<div class="debrief-section"><h4>Constructive Criticism &amp; Clinical Notes</h4><ul>' + notes.map((n) => '<li>' + escapeHtml(n) + '</li>').join("") + '</ul></div>'
      : '<div class="debrief-section"><h4>Constructive Criticism &amp; Clinical Notes</h4><p>Strong clinical execution — all primary safety, assessment, and intervention checkpoints were met.</p></div>';

    $("debriefBody").innerHTML = bannerHtml + cSpineHtml + '<div class="debrief-section"><h4>Checklist Breakdown</h4>' + listHtml + '</div>' + notesHtml;
    $("debriefModal").classList.remove("hidden");
  }

  // ==================== INITIALIZATION ====================

  OFA.openDebrief = openDebrief;
})(window.OFA = window.OFA || {});
