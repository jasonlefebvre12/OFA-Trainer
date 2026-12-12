// WorkSafeBC OFA & Mine Rescue — Turn Loop, Random Events, Live Vitals & Spinal Helpers (events.js)
(function (OFA) {
  "use strict";

  const $ = (id) => document.getElementById(id);

  function advanceTurnEvents(actionId) {
    const state = OFA.state;
    const { getActiveScenario, addMessage } = OFA;
    state.turn += 1;
    const sc = getActiveScenario();
    const f = state.flags;

    if (sc.delayedArrestOnCough && state.coughRelievedTurn > 0 && !state.dynamicArrest && state.turn >= state.coughRelievedTurn + 1) {
      state.dynamicArrest = true;
      state.position = "supine";
      state.liveVitals.hr = 0;
      state.liveVitals.rr = 0;
      state.liveVitals.spo2 = 0;
      addMessage("Observation", "Suddenly the patient's eyes roll back and he slumps forward unresponsive! A coworker helps ease him flat (supine) onto the breakroom floor — he is not breathing normally and appears pulseless.", "emergency", true);
    }

    // Scenario-driven team & kit arrival (no global hardcoded turn-4 trigger)
    if (sc.teamArrival && !state.teamArrived) {
      const ta = sc.teamArrival;
      let shouldArrive = false;
      if (ta.trigger === "cprRounds") {
        shouldArrive = state.dynamicArrest && (state.cprRounds || 0) >= (ta.value || 2);
      } else if (ta.trigger === "merp") {
        shouldArrive = state.merpCalledTurn >= 0 && state.turn >= state.merpCalledTurn + (ta.delay || 3);
      } else if (ta.trigger === "turn") {
        shouldArrive = state.turn >= (ta.value || 4);
      }
      if (shouldArrive) {
        state.teamArrived = true;
        if (ta.newTeamCount) state.teamCount = ta.newTeamCount;
        if (ta.bringsKit) state.kitAvailable = true;
        addMessage("Team", ta.message || "Mine rescue backup crew arrives on scene.", "team");
      }
    }

    // Countdown EMS ETA once MERP is activated
    if (f.merpCalled && state.emsEta > 0) {
      const step = f.rendezvousDone ? 6 : 3;
      state.emsEta = Math.max(0, state.emsEta - step);
    }

    // Fire scenario-specific randomized events (including mild-to-RTC escalations)
    if (state.scheduledEvents && state.scheduledEvents.length) {
      state.scheduledEvents.forEach((ev) => {
        if (!ev.fired && state.turn >= ev.triggerTurn) {
          ev.fired = true;
          if (ev.type === "vomit") {
            state.vomitTriggered = true;
            state.vomitingActive = true;
            state.turnedSideForVomit = false;
            f.boardTiltedForVomit = false;
          } else if (ev.type === "arrest") {
            state.dynamicArrest = true;
            state.position = "supine";
            state.liveVitals.hr = 0;
            state.liveVitals.rr = 0;
            state.liveVitals.spo2 = 0;
          } else if (ev.type === "seizure") {
            state.seizureTriggered = true;
            state.seizureActive = true;
            state.seizureCleared = false;
          } else if (ev.type === "escalate_rtc") {
            state.expectedTransportOverride = ev.newTransport || "load_and_go";
            if (ev.hr) state.liveVitals.hr = ev.hr;
            if (ev.rr) state.liveVitals.rr = ev.rr;
            if (ev.spo2) state.liveVitals.spo2 = ev.spo2;
            if (ev.skin) state.liveVitals.skin = ev.skin;
          }
          const maskWarn = (ev.type === "vomit" && ["nrb", "rebreather", "pocket", "bvm"].includes(state.o2Device)) ? " Vomit is filling the oxygen mask — remove it from the Kit to clear the airway!" : "";
          addMessage("Observation", ev.message + maskWarn, "emergency", true);
        }
      });
    }

    if (state.vomitingActive) {
      const airwayIds = ["move_recovery", "move_side", "tilt_board_vomit", "kit_suction_use", "clear_airway", "take_cspine", "open_airway", "kit_opa_remove", "kit_nrb_remove", "kit_rebreather_remove", "kit_nc_remove", "kit_pocket_mask_remove", "kit_bvm_remove"];
      if (!airwayIds.includes(actionId)) {
        state.vomitDelayTurns += 1;
        if (state.vomitDelayTurns >= 2) {
          state.vomitPenalty = true;
          addMessage("Observation", "Patient continues to gurgle with fluid pooling in the airway.", "emergency", true);
        }
      }
    }

    if (state.difficulty === "hard" && !state.vomitTriggered && state.vomitTriggerTurn > 0 && state.turn >= state.vomitTriggerTurn) {
      state.vomitTriggered = true;
      state.vomitingActive = true;
      const hasMask = ["nrb", "rebreather", "pocket", "bvm"].includes(state.o2Device);
      addMessage("Observation", "The patient suddenly gags and begins vomiting." + (hasMask ? " Vomit is filling the oxygen mask! Remove the mask immediately and clear the airway!" : " Liquid emesis is pooling in the mouth with loud gurgling respirations."), "emergency", true);
    }

    if (state.difficulty === "hard" && !(sc.isCardiacArrest || state.dynamicArrest) && state.turn % 2 === 0) {
      const lv = state.liveVitals;
      const tr = sc.vitals.trend || { hrDelta: 0, spo2Delta: 0, rrDelta: 0 };
      const o2On = state.o2Flow !== "Off" && state.o2Device !== "none";
      const bleedUncontrolled = sc.bleedType !== "none" && !f.bleedControlled;

      let prevHr = lv.hr;
      let prevSpo2 = lv.spo2;

      if (bleedUncontrolled) {
        lv.hr = Math.min(165, lv.hr + Math.max(4, tr.hrDelta));
        lv.spo2 = Math.max(76, lv.spo2 - 2);
        lv.rr = Math.min(36, lv.rr + 1);
        addMessage("Observation", "Skin looks noticeably paler and cooler; patient appears increasingly restless as bleeding/shock progresses.", "observation");
      } else if (!o2On && lv.spo2 < 95) {
        lv.spo2 = Math.max(76, lv.spo2 + (tr.spo2Delta || -2));
        lv.hr = Math.min(155, lv.hr + Math.max(2, tr.hrDelta));
        addMessage("Observation", "Breathing looks more labored and lips appear slightly duskier without supplemental oxygen.", "observation");
      } else if (o2On && lv.spo2 < 98) {
        lv.spo2 = Math.min(99, lv.spo2 + 2);
        lv.hr = Math.max(78, lv.hr - 2);
      }

      if (state.vomitingActive) {
        lv.spo2 = Math.max(72, lv.spo2 - 3);
      }

      lv.hrTrend = lv.hr > prevHr ? "up" : (lv.hr < prevHr ? "down" : "");
      lv.spo2Trend = lv.spo2 < prevSpo2 ? "down" : (lv.spo2 > prevSpo2 ? "up" : "");
    }
  }

  function markBigMove() {
    const state = OFA.state;
    const { getActiveScenario, addMessage } = OFA;
    const f = state.flags;
    f.bigMoveOccurred = true;
    f.abcDueAfterMove = true;
    f.postMoveA = false;
    f.postMoveB = false;
    f.postMoveC = false;
  }

  function checkCSpineRoll(sc) {
    const state = OFA.state;
    const { getActiveScenario, addMessage } = OFA;
    const f = state.flags;
    if (!sc.cSpineRequired) return;
    f.cSpineRollOccurred = true;
    if (!f.cSpineHeld) f.cSpineBroken = true;
    if (!f.trapSqueezeActive) f.rolledWithoutTrapSqueeze = true;
    // Reset trap squeeze after the 90-degree roll so the next roll requires re-applying it
    f.trapSqueezeActive = false;
  }

  function handleCSpineHandoff(sc, newHolder, newGrip, successSender, successMsg, tagType) {
    const state = OFA.state;
    const { getActiveScenario, addMessage } = OFA;
    const f = state.flags;
    // If someone is already holding C-spine and the SAME person tries to switch to a different grip
    if (f.cSpineHeld && f.cSpineHolder === newHolder && f.cSpineGrip && f.cSpineGrip !== newGrip) {
      if (sc.cSpineRequired) {
        f.cSpineBroken = true;
        f.selfGripSwitchError = true;
      }
      f.cSpineHolder = newHolder;
      f.cSpineGrip = newGrip;
      f.cSpinePassedOff = (newHolder === "team");
      f.moveGripHeld = (newGrip === "trap" || newGrip === "sternum");
      f.trapSqueezeActive = (newGrip === "trap");
      const who = newHolder === "you" ? "You let go of C-spine" : "Your teammate lets go of C-spine";
      addMessage("Observation", who + " to switch grips without a handoff — head and neck briefly lose stabilization.", "emergency", true);
      return;
    }

    f.cSpineHeld = true;
    f.cSpineHolder = newHolder;
    f.cSpineGrip = newGrip;
    f.cSpinePassedOff = (newHolder === "team");
    if (newGrip === "trap" || newGrip === "sternum") f.moveGripHeld = true;
    f.trapSqueezeActive = (newGrip === "trap");
    addMessage(successSender, successMsg, tagType);
  }

  function isCoOrSmokeScenario(sc) {
    const state = OFA.state;
    const { getActiveScenario, addMessage } = OFA;
    if (!sc || !sc.gases) return false;
    const susp = (sc.gases.suspected || []).join(" ").toLowerCase();
    const coVal = String((sc.gases.readings && sc.gases.readings.CO) || "0").toLowerCase();
    const hasNonZeroCo = coVal !== "0" && coVal !== "0 ppm" && !coVal.startsWith("0 ");
    return susp.includes("carbon monoxide") || susp.includes("smoke") || /\bco\b/.test(susp) || hasNonZeroCo;
  }

  function getGcsDisplay(sc) {
    const state = OFA.state;
    const { getActiveScenario, addMessage } = OFA;
    if (sc && sc.vitals && sc.vitals.gcs) return sc.vitals.gcs;
    switch (sc.locType) {
      case "conscious": return "15 (E4 + V5 + M6)";
      case "semi": return "12 (E3 + V4 + M5)";
      case "unconscious_pain": return "8 (E2 + V2 + M4)";
      case "unresponsive_arrest": return "3 (E1 + V1 + M1)";
      default: return "15 (E4 + V5 + M6)";
    }
  }

  function checkSecondaryOrder(sc) {
    const state = OFA.state;
    const { getActiveScenario, addMessage } = OFA;
    const f = state.flags;
    const primaryDone = (f.airwayChecked || f.breathingChecked) && (f.rbsDone || f.askedPain || (sc.isCardiacArrest || state.dynamicArrest));
    if (!primaryDone || !f.transportDecision) {
      f.secondaryBeforePrimaryOrTransport = true;
    }
  }

  function checkPostMoveABCComplete() {
    const state = OFA.state;
    const { getActiveScenario, addMessage } = OFA;
    const f = state.flags;
    if (f.abcDueAfterMove && f.postMoveA && f.postMoveB && f.postMoveC) {
      f.abcDueAfterMove = false;
      f.abcReassessedAfterMove = true;
    }
  }

  // ==================== CLINICAL ACTION EXECUTION ====================

  OFA.advanceTurnEvents = advanceTurnEvents;
  OFA.markBigMove = markBigMove;
  OFA.checkCSpineRoll = checkCSpineRoll;
  OFA.handleCSpineHandoff = handleCSpineHandoff;
  OFA.isCoOrSmokeScenario = isCoOrSmokeScenario;
  OFA.getGcsDisplay = getGcsDisplay;
  OFA.checkSecondaryOrder = checkSecondaryOrder;
  OFA.checkPostMoveABCComplete = checkPostMoveABCComplete;
})(window.OFA = window.OFA || {});
