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

    // Scenario patient-side clock only starts once you arrive on scene ('Don't move...')
    if (!f.introConsent) {
      return;
    }
    state.contactTurns = (state.contactTurns || 0) + 1;

    // Fire scenario-specific randomized events (including mild-to-RTC escalations)
    if (state.scheduledEvents && state.scheduledEvents.length) {
      state.scheduledEvents.forEach((ev) => {
        if (!ev.fired && state.contactTurns >= ev.triggerTurn) {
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
          const maskWarn = (ev.type === "vomit" && ["nrb", "rebreather", "pocket", "bvm"].includes(state.o2Device)) ? " Vomit is filling the oxygen mask." : "";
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

    if (state.difficulty === "hard" && !state.curveballTriggered && !(sc.isCardiacArrest || state.dynamicArrest)) {
      if (!state.curveballPlan) {
        state.curveballPlan = buildScenarioCurveballPlan(sc);
      }
      const plan = state.curveballPlan;
      if (plan && plan.type && plan.type !== "none") {
        const ct = state.contactTurns || 0;
        let ready = false;
        if (plan.trigger === "blanket") {
          ready = f.blanketApplied && state.blanketAppliedTurn >= 0 && ct >= state.blanketAppliedTurn + plan.delay;
        } else if (plan.trigger === "pad") {
          ready = f.padApplied && !f.tourniquetApplied && state.padAppliedTurn >= 0 && ct >= state.padAppliedTurn + plan.delay;
        } else if (plan.trigger === "mask") {
          ready = state.o2Device === "nrb" && state.maskAppliedTurn >= 0 && ct >= state.maskAppliedTurn + plan.delay;
        } else if (plan.trigger === "opa") {
          ready = f.opaInserted && state.opaInsertedTurn >= 0 && ct >= state.opaInsertedTurn + plan.delay;
        } else {
          ready = ct >= plan.delay;
        }

        if (ready) {
          state.curveballTriggered = true;
          state.curveballType = plan.type;
          fireCurveball(plan.type, state, sc, f, addMessage);
        }
      } else {
        state.curveballTriggered = true;
      }
    }

    if (state.difficulty === "hard" && !(sc.isCardiacArrest || state.dynamicArrest) && state.contactTurns % 2 === 0) {
      const lv = state.liveVitals;
      const tr = sc.vitals.trend || { hrDelta: 0, spo2Delta: 0, rrDelta: 0 };
      const o2Lpm = state.o2Flow && state.o2Flow !== "Off" ? (parseFloat(state.o2Flow) || 0) : 0;
      const o2On = o2Lpm > 0 && state.o2Device !== "none";
      const isOpenChest = sc.id === "s17_open_pneumo";
      const chestOpenUnfixed = isOpenChest && !f.chestWoundCovered;
      const bleedUncontrolled = sc.bleedType !== "none" && !f.bleedControlled && !f.chestWoundCovered && !f.impaledStabilized;

      let prevHr = lv.hr;
      let prevSpo2 = lv.spo2;

      if (bleedUncontrolled && !isOpenChest) {
        // Uncontrolled hemorrhage worsens shock, though O2 still partially buffers SpO2
        lv.hr = Math.min(165, lv.hr + Math.max(3, tr.hrDelta));
        lv.spo2 = o2On ? Math.min(95, lv.spo2 + (o2Lpm >= 15 ? 1 : 0)) : Math.max(76, lv.spo2 - 2);
        lv.rr = Math.min(36, lv.rr + 1);
        if (!state.shockObsShown || (state.contactTurns - state.shockObsShown >= 8)) {
          state.shockObsShown = state.contactTurns;
          addMessage("Observation", "Skin looks noticeably paler and cooler; patient appears increasingly restless.", "observation");
        }
      } else if (o2On) {
        // Tiered O2 response: 1-5 LPM (mild), 6-10 LPM (moderate), 12-15 LPM (strong)
        let spo2Gain = 1;
        let spo2Cap = 94;
        let hrDrop = 1;
        let rrDrop = 1;

        if (sc.isCopd) {
          if (o2Lpm <= 5) {
            spo2Gain = 2; spo2Cap = 93; hrDrop = 2; rrDrop = 1;
          } else {
            spo2Gain = 1; spo2Cap = 95; hrDrop = 0; rrDrop = 0;
          }
        } else if (o2Lpm >= 15) {
          spo2Gain = 3; spo2Cap = 99; hrDrop = 3; rrDrop = 2;
        } else if (o2Lpm >= 10) {
          spo2Gain = 2; spo2Cap = 96; hrDrop = 2; rrDrop = 1;
        } else if (o2Lpm >= 6) {
          spo2Gain = 1; spo2Cap = 95; hrDrop = 1; rrDrop = 1;
        }

        // Open chest wound limits max recovery until properly covered/vented
        if (chestOpenUnfixed) {
          spo2Cap = Math.min(spo2Cap, o2Lpm >= 15 ? 93 : 91);
          spo2Gain = Math.min(spo2Gain, o2Lpm >= 15 ? 2 : 1);
          hrDrop = Math.min(hrDrop, 1);
          rrDrop = 0;
        } else if (isOpenChest && f.chestWoundCovered) {
          spo2Gain += 1;
          rrDrop += 1;
        }

        if (f.blanketApplied) hrDrop += 2;

        const canImprove = (lv.spo2 < spo2Cap) || (lv.hr > 82) || (lv.rr > 18);
        if (lv.spo2 < spo2Cap) lv.spo2 = Math.min(spo2Cap, lv.spo2 + spo2Gain);
        if (lv.hr > 78 && hrDrop > 0) lv.hr = Math.max(78, lv.hr - hrDrop);
        if (lv.rr > 16 && rrDrop > 0) lv.rr = Math.max(16, lv.rr - rrDrop);

        if (canImprove && !chestOpenUnfixed && !state.stabilizedObsShown) {
          state.stabilizedObsShown = true;
          addMessage("Observation", "Breathing appears less labored and the patient's colour and restlessness begin to settle.", "observation");
        }
      } else if (!o2On && (lv.spo2 < 95 || chestOpenUnfixed)) {
        lv.spo2 = Math.max(76, lv.spo2 + (tr.spo2Delta || -2));
        lv.hr = Math.min(155, lv.hr + Math.max(2, tr.hrDelta));
        if (!state.hypoxiaObsShown || (state.contactTurns - state.hypoxiaObsShown >= 8)) {
          state.hypoxiaObsShown = state.contactTurns;
          addMessage("Observation", "Breathing looks more labored and lips appear slightly duskier.", "observation");
        }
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


  const SCENARIO_CURVEBALLS = {
    s1_co_pit: {
      chance: 0.60,
      options: [
        { type: "gas_alarm", trigger: "contact", minDelay: 5, maxDelay: 9 },
        { type: "vomit",     trigger: "contact", minDelay: 6, maxDelay: 10 },
        { type: "opa_gag",   trigger: "opa",     minDelay: 2, maxDelay: 5 }
      ]
    },
    s2_hyd_arterial: {
      chance: 0.60,
      options: [
        { type: "rebleed",   trigger: "pad",     minDelay: 2, maxDelay: 5 },
        { type: "loc_drop",  trigger: "contact", minDelay: 6, maxDelay: 10 }
      ]
    },
    s3_fall_ladder: {
      chance: 0.55,
      options: [
        { type: "seizure",   trigger: "contact", minDelay: 6, maxDelay: 10 },
        { type: "vomit",     trigger: "contact", minDelay: 6, maxDelay: 10 }
      ]
    },
    s4_elec: {
      chance: 0.55,
      options: [
        { type: "loc_drop",  trigger: "contact", minDelay: 6, maxDelay: 10 },
        { type: "mask_off",  trigger: "mask",    minDelay: 2, maxDelay: 5 }
      ]
    },
    s5_hypoglycemia: {
      chance: 0.60,
      options: [
        { type: "seizure",   trigger: "contact", minDelay: 6, maxDelay: 10 },
        { type: "opa_gag",   trigger: "opa",     minDelay: 2, maxDelay: 5 }
      ]
    },
    s6_cardiac_chest: {
      chance: 0.55,
      options: [
        { type: "mask_off",  trigger: "mask",    minDelay: 2, maxDelay: 5 },
        { type: "loc_drop",  trigger: "contact", minDelay: 6, maxDelay: 10 }
      ]
    },
    s7_crush_leg: {
      chance: 0.60,
      options: [
        { type: "rebleed",   trigger: "pad",     minDelay: 2, maxDelay: 5 },
        { type: "loc_drop",  trigger: "contact", minDelay: 6, maxDelay: 10 }
      ]
    },
    s8_h2s_sump: {
      chance: 0.60,
      options: [
        { type: "gas_alarm", trigger: "contact", minDelay: 5, maxDelay: 9 },
        { type: "seizure",   trigger: "contact", minDelay: 6, maxDelay: 10 }
      ]
    },
    s9_battery_acid: {
      chance: 0.45,
      options: [
        { type: "mask_off",  trigger: "mask",    minDelay: 2, maxDelay: 5 },
        { type: "loc_drop",  trigger: "contact", minDelay: 7, maxDelay: 11 }
      ]
    },
    s11_confined_o2: {
      chance: 0.60,
      options: [
        { type: "gas_alarm", trigger: "contact", minDelay: 5, maxDelay: 9 },
        { type: "opa_gag",   trigger: "opa",     minDelay: 2, maxDelay: 5 }
      ]
    },
    s12_rollover_lv: {
      chance: 0.55,
      options: [
        { type: "seizure",   trigger: "contact", minDelay: 6, maxDelay: 10 },
        { type: "vomit",     trigger: "contact", minDelay: 6, maxDelay: 10 }
      ]
    },
    s13_harness_suspension: {
      chance: 0.55,
      options: [
        { type: "loc_drop",  trigger: "contact", minDelay: 5, maxDelay: 9 },
        { type: "vomit",     trigger: "contact", minDelay: 6, maxDelay: 10 }
      ]
    },
    s15_opioid_od: {
      chance: 0.60,
      options: [
        { type: "opa_gag",   trigger: "opa",     minDelay: 2, maxDelay: 5 },
        { type: "vomit",     trigger: "contact", minDelay: 6, maxDelay: 10 }
      ]
    },
    s16_anaphylaxis: {
      chance: 0.55,
      options: [
        { type: "mask_off",  trigger: "mask",    minDelay: 2, maxDelay: 5 },
        { type: "loc_drop",  trigger: "contact", minDelay: 6, maxDelay: 10 }
      ]
    },
    s17_open_pneumo: {
      chance: 0.55,
      options: [
        { type: "mask_off",  trigger: "mask",    minDelay: 2, maxDelay: 5 },
        { type: "loc_drop",  trigger: "contact", minDelay: 6, maxDelay: 10 }
      ]
    },
    s18_impaled_abdomen: {
      chance: 0.55,
      options: [
        { type: "vomit",     trigger: "contact", minDelay: 6, maxDelay: 10 },
        { type: "loc_drop",  trigger: "contact", minDelay: 6, maxDelay: 10 }
      ]
    },
    s19_amputation: {
      chance: 0.60,
      options: [
        { type: "rebleed",   trigger: "pad",     minDelay: 2, maxDelay: 5 },
        { type: "loc_drop",  trigger: "contact", minDelay: 6, maxDelay: 10 }
      ]
    },
    s20_steam_burn: {
      chance: 0.45,
      options: [
        { type: "mask_off",  trigger: "mask",    minDelay: 2, maxDelay: 5 },
        { type: "loc_drop",  trigger: "contact", minDelay: 7, maxDelay: 11 }
      ]
    },
    s23_copd_exacerbation: {
      chance: 0.55,
      options: [
        { type: "mask_off",  trigger: "mask",    minDelay: 2, maxDelay: 5 }
      ]
    },
    s25_hypothermia: {
      chance: 0.55,
      options: [
        { type: "vomit",     trigger: "blanket", minDelay: 2, maxDelay: 6 }
      ]
    },
    s28_chlorine_leak: {
      chance: 0.60,
      options: [
        { type: "gas_alarm", trigger: "contact", minDelay: 5, maxDelay: 9 },
        { type: "mask_off",  trigger: "mask",    minDelay: 2, maxDelay: 5 }
      ]
    },
    // Scenarios that already have built-in scripted randomEvents get a light optional curveball only
    s22_stroke_golden_hour: { chance: 0.25, options: [{ type: "mask_off", trigger: "mask", minDelay: 2, maxDelay: 5 }] },
    s27_flail_chest:        { chance: 0.25, options: [{ type: "mask_off", trigger: "mask", minDelay: 2, maxDelay: 5 }] },
    s29_heat_stress:        { chance: 0.25, options: [{ type: "loc_drop", trigger: "contact", minDelay: 6, maxDelay: 10 }] },
    s30_minor_cut_wildcard: { chance: 0.25, options: [{ type: "rebleed",  trigger: "pad", minDelay: 2, maxDelay: 5 }] }
  };

  function buildScenarioCurveballPlan(sc) {
    const cfg = SCENARIO_CURVEBALLS[sc.id];
    if (!cfg || !cfg.options || !cfg.options.length) {
      return { type: "none" };
    }
    if (Math.random() > cfg.chance) {
      return { type: "none" };
    }
    const opt = cfg.options[Math.floor(Math.random() * cfg.options.length)];
    const delay = opt.minDelay + Math.floor(Math.random() * (opt.maxDelay - opt.minDelay + 1));
    return {
      type: opt.type,
      trigger: opt.trigger,
      delay: delay
    };
  }

  function fireCurveball(pick, state, sc, f, addMessage) {
    if (pick === "vomit") {
      state.vomitTriggered = true;
      state.vomitingActive = true;
      state.turnedSideForVomit = false;
      const hasMask = ["nrb", "rebreather", "pocket", "bvm"].includes(state.o2Device);
      const warmNote = sc.id === "s25_hypothermia" ? "As the patient begins warming up under the blanket, they " : "The patient ";
      addMessage("Observation", warmNote + "suddenly gags and begins vomiting." + (hasMask ? " Vomit is filling the oxygen mask." : " Liquid emesis is pooling in the mouth with loud gurgling respirations."), "emergency", true);
    } else if (pick === "rebleed") {
      f.bleedControlled = false;
      addMessage("Observation", "Fresh blood suddenly soaks through the dressing!", "emergency", true);
    } else if (pick === "mask_off") {
      state.o2Device = "none";
      addMessage("Patient", "Patient suddenly panics and pulls the Non-Rebreather mask off their face: \"I can't breathe with that thing strapped on me!\"", "emergency", true);
    } else if (pick === "opa_gag") {
      state.vomitTriggered = true;
      state.vomitingActive = true;
      addMessage("Observation", "Patient's gag reflex returns — they start gagging violently on the OPA!", "emergency", true);
    } else if (pick === "gas_alarm") {
      addMessage("Gas Monitor", "ALARM! Your personal 5-gas monitor begins chirping loudly as a fresh pocket of gas drifts through the area.", "emergency", true);
    } else if (pick === "seizure") {
      state.seizureTriggered = true;
      state.seizureActive = true;
      state.seizureCleared = false;
      addMessage("Observation", "The patient suddenly stiffens and begins having a generalized tonic-clonic seizure!", "emergency", true);
    } else if (pick === "loc_drop") {
      state.liveVitals.spo2 = Math.max(78, state.liveVitals.spo2 - 4);
      addMessage("Observation", "The patient's eyes roll back and they slump limp with loud snoring respirations!", "emergency", true);
    }
  }

  OFA.advanceTurnEvents = advanceTurnEvents;
  OFA.markBigMove = markBigMove;
  OFA.checkCSpineRoll = checkCSpineRoll;
  OFA.handleCSpineHandoff = handleCSpineHandoff;
  OFA.isCoOrSmokeScenario = isCoOrSmokeScenario;
  OFA.getGcsDisplay = getGcsDisplay;
  OFA.checkSecondaryOrder = checkSecondaryOrder;
  OFA.checkPostMoveABCComplete = checkPostMoveABCComplete;
})(window.OFA = window.OFA || {});
