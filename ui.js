// WorkSafeBC OFA & Mine Rescue — Main Menu, Session & Core UI (ui.js)
(function (OFA) {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const STORAGE_KEY = "ofa_mr_trainer_session_v2";

  const POSITION_LABELS = {
    supine: "Supine",
    prone: "Prone",
    seated: "Seated",
    side: "Side-Lying"
  };

  const POSITION_DESCRIPTIONS = {
    supine: "Patient is flat on their back. Direct access to airway, face, chest, and abdomen. Log-roll onto side to inspect the back.",
    prone: "Patient is face-down. Airway and anterior torso are restricted; roll supine to assess airway, chest, and abdomen (use a 2-stage roll with head stabilization if MOI indicates C-spine).",
    seated: "Patient is upright/seated. Good airway access if conscious; lower to supine if unresponsive, in shock, or requiring full spinal packaging.",
    side: "Patient is lying on their side. Gravity assists airway drainage; roll supine for full anterior exam or CPR (use C-spine control if indicated by MOI)."
  };

  const DIFFICULTY_DESCS = {
    easy: "Easy: Practice mode — zero point deductions in Debrief, with full Constructive Criticism & Clinical Notes.",
    medium: "Medium: Standard WorkSafeBC OFA / Mine Rescue grading with scored checklist and MOI C-spine evaluation.",
    hard: "Hard: Strict grading plus live deteriorating vitals (with Pulse Ox trend arrows) and random vomiting / airway emergencies."
  };

  OFA.POSITION_LABELS = POSITION_LABELS;
  OFA.state = null;
  let selectedDiff = "medium";
  let hintsEnabledMenu = false;

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getCommandLabel(cmd) {
    const state = OFA.state;
    if (!cmd) return "";
    if (state && state.difficulty === "easy" && cmd.easyLabel) {
      return cmd.easyLabel;
    }
    return cmd.label;
  }

  function showToast(msg) {
    const t = $("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.remove("hidden");
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.add("hidden"), 3400);
  }

  function toggleFullscreen() {
    try {
      const docEl = document.documentElement;
      if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        if (docEl.requestFullscreen) {
          docEl.requestFullscreen().catch(() => {
            showToast("Tip: On iPhone Safari, tap Share -> Add to Home Screen for full screen.");
          });
        } else if (docEl.webkitRequestFullscreen) {
          docEl.webkitRequestFullscreen();
        } else {
          showToast("Tip: On iPhone Safari, tap Share -> Add to Home Screen for full screen.");
        }
      } else {
        if (document.exitFullscreen) document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      }
    } catch (e) {
      showToast("Tap Share -> Add to Home Screen to launch full screen.");
    }
  }

  // ==================== POSITION & DISPATCH SYNC ====================
  function getEffectivePosition(scenario, overrideVal) {
    if (!scenario) return "supine";
    return overrideVal && overrideVal !== "default" ? overrideVal : scenario.defaultPosition;
  }

  function getPositionSceneText(scenario, pos) {
    const base = scenario.dispatch;
    if (pos === scenario.defaultPosition) return base;
    const postureNote = {
      supine: "On arrival, the patient is lying supine on their back.",
      prone: "On arrival, the patient is lying prone (face-down).",
      seated: "On arrival, the patient is in a seated position.",
      side: "On arrival, the patient is lying on their side."
    }[pos] || "";
    return base + " " + postureNote;
  }

  function getSelectedScenario() {
    const list = window.SCENARIOS || [];
    const val = $("scenarioSelect") ? $("scenarioSelect").value : "";
    return list.find((s) => s.id === val) || list[0];
  }

  function updateSetupPreview() {
    const sc = getSelectedScenario();
    if (!sc) return;
    const override = $("startPositionSelect").value;
    const pos = getEffectivePosition(sc, override);
    const posLabel = POSITION_LABELS[pos] || "Supine";

    const box = $("positionDescBox");
    if (box) {
      const prefix = override === "default"
        ? "<strong>Uses scenario default: " + posLabel + "</strong> — "
        : "<strong>Selected Position: " + posLabel + "</strong> — ";
      box.innerHTML = prefix + POSITION_DESCRIPTIONS[pos];
    }

    $("previewTitle").textContent = sc.title;
    $("previewPositionBadge").textContent = posLabel;
    $("previewDispatch").textContent = getPositionSceneText(sc, pos);
    $("difficultyDesc").textContent = DIFFICULTY_DESCS[selectedDiff] || "";
  }

  function checkSavedSession() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        $("resumeBanner").classList.add("hidden");
        return;
      }
      const saved = JSON.parse(raw);
      if (!saved || !saved.scenarioId) {
        $("resumeBanner").classList.add("hidden");
        return;
      }
      const sc = (window.SCENARIOS || []).find((s) => s.id === saved.scenarioId);
      if (!sc) {
        $("resumeBanner").classList.add("hidden");
        return;
      }
      $("resumeDesc").textContent = sc.title + " • " + saved.difficulty.toUpperCase() + " • Turn " + (saved.turn || 0);
      $("resumeBanner").classList.remove("hidden");
    } catch (e) {
      $("resumeBanner").classList.add("hidden");
    }
  }

  function saveSession() {
    const state = OFA.state;
    try {
      if (state) localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function clearSavedSession() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
    $("resumeBanner").classList.add("hidden");
  }

  function buildInitialKitCounts() {
    const counts = {};
    (window.KIT_ITEMS || []).forEach((it) => {
      counts[it.id] = it.qty;
    });
    return counts;
  }

  // ==================== START / RESUME SCENARIO ====================

  function startNewScenario(scenarioId, posOverride, diff, hintsOn) {
    const sc = (window.SCENARIOS || []).find((s) => s.id === scenarioId) || window.SCENARIOS[0];
    const startPos = getEffectivePosition(sc, posOverride);

    const state = OFA.state = {
      scenarioId: sc.id,
      difficulty: diff,
      hintsEnabled: !!hintsOn,
      turn: 0,
      kitAvailable: !sc.kitDelayed,
      dynamicArrest: !!sc.isCardiacArrest,
      coughRelievedTurn: -1,
      cprRounds: 0,
      aedAnalyzeCount: 0,
      aedShocksDelivered: 0,
      aedPhase: "off",
      aedPoweredOn: false,
      aedChildMode: false,
      aedStartTime: 0,
      roscAchieved: false,
      standClearAdvised: false,
      position: startPos,
      teamCount: sc.startingTeam || 3,
      merpCalledTurn: -1,
      teamArrived: false,
      emsEta: sc.emsEtaMinutes || 35,
      expectedTransportOverride: "",
      scheduledEvents: (function () {
        if (!sc.randomEvents || !sc.randomEvents.length) return [];
        const pool = sc.randomEvents.slice();
        const picked = [];
        pool.forEach((ev) => {
          const chance = typeof ev.chance === "number" ? ev.chance : 1.0;
          if (Math.random() <= chance) {
            const minT = ev.minTurn || 3;
            const maxT = ev.maxTurn || (minT + 4);
            const triggerTurn = minT + Math.floor(Math.random() * (maxT - minT + 1));
            picked.push(Object.assign({}, ev, { triggerTurn, fired: false }));
          }
        });
        return picked;
      })(),
      o2TankOpen: false,
      o2Flow: "Off",
      o2Device: "none",
      pulseOxAttached: false,
      lastVitalsTurn: -99,
      kitCounts: buildInitialKitCounts(),
      kitApplied: {},
      liveVitals: {
        hr: sc.vitals.hr,
        spo2: sc.vitals.spo2,
        rr: sc.vitals.rr,
        bp: sc.vitals.bp,
        skin: sc.vitals.skin,
        hrTrend: "",
        spo2Trend: ""
      },
      contactTurns: 0,
      padAppliedTurn: -1,
      maskAppliedTurn: -1,
      blanketAppliedTurn: -1,
      opaInsertedTurn: -1,
      curveballPlan: null,
      curveballType: "",
      curveballTriggered: false,
      vomitTriggerTurn: -1,
      vomitTriggered: false,
      vomitingActive: false,
      vomitCleared: false,
      vomitDelayTurns: 0,
      vomitPenalty: false,
      turnedSideForVomit: false,
      seizureTriggered: false,
      seizureActive: false,
      seizureCleared: false,
      seizureRestraintError: false,
      flags: {
        ppeMedical: false,
        glovesContaminated: false,
        ppeGasMonitor: false,
        ppeScba: false,
        sceneSafety: false,
        patientsChecked: false,
        moiAssessed: false,
        gasesChecked: false,
        sdsChecked: false,
        merpCalled: false,
        introConsent: false,
        locChecked: false,
        sternumRubDone: false,
        cSpineHeld: false,
        cSpinePassedOff: false,
        cSpineBroken: false,
        cSpineHolder: "",
        cSpineGrip: "",
        selfGripSwitchError: false,
        stage1Done: false,
        teamSetupMove: false,
        moveGripHeld: false,
        trapSqueezeActive: false,
        cSpineRollOccurred: false,
        rolledWithoutTrapSqueeze: false,
        limbSupported: false,
        legsElevated: false,
        limbElevated: false,
        unsafeElevation: false,
        headSupported: false,
        teamJawThrust: false,
        bigMoveOccurred: false,
        abcDueAfterMove: false,
        abcReassessedAfterMove: false,
        postMoveA: false,
        postMoveB: false,
        postMoveC: false,
        collarApplied: false,
        airwayOpened: false,
        airwayChecked: false,
        breathingChecked: false,
        opaInserted: false,
        bvmDone: false,
        cprStarted: false,
        aedApplied: false,
        aedPadsOverClothing: false,
        shockDelivered: false,
        shockWithoutClear: false,
        rescueBreathsGiven: false,
        rbsDone: false,
        padApplied: false,
        directPressureDone: false,
        pressurePassedOff: false,
        bleedControlled: sc.bleedType === "none",
        tourniquetApplied: false,
        unnecessaryTourniquet: false,
        woundDressed: false,
        chemicalFlushed: false,
        burnCooled: false,
        nonOcclusiveGauzeReady: false,
        chestWoundCovered: false,
        impaledSupported: false,
        impaledStabilized: false,
        amputationPackaged: false,
        medicAlertChecked: false,
        naloxoneGiven: false,
        epipenGiven: false,
        coughEncouraged: false,
        backBlowsDone: false,
        abThrustsDone: false,
        foreAftLiftDone: false,
        blanketApplied: false,
        comfortPillow: false,
        pillowWarning: false,
        glucoseGiven: false,
        unsafeGlucose: false,
        medsGiven: false,
        pulseChecked: false,
        vitalsChecked: false,
        headToToeDone: false,
        hiddenHttFound: false,
        hiddenHttTreated: false,
        exposed: false,
        exposedZones: [],
        discoveredZones: [],
        askedWhatHappened: false,
        askedOrientation: false,
        askedPain: false,
        askedSample: false,
        askedNeuro: false,
        fastChecked: false,
        sevenRsChecked: false,
        o2Explained: false,
        secondaryBeforePrimaryOrTransport: false,
        transportDecision: "",
        packaged: false,
        boardTiltedForVomit: false,
        starsCalled: false,
        rendezvousDone: false,
        handoverDone: false
      },
      messages: []
    };

    OFA.addMessage("Dispatch", getPositionSceneText(sc, startPos), "dispatch");
    enterGameScreen();
    saveSession();
  }

  function resumeSavedScenario() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const state = OFA.state = JSON.parse(raw);
      if (!state.kitCounts) state.kitCounts = buildInitialKitCounts();
      if (!state.kitApplied) state.kitApplied = {};
      if (state.flags && !state.flags.exposedZones) state.flags.exposedZones = [];
      if (state.flags && !state.flags.discoveredZones) state.flags.discoveredZones = [];
      enterGameScreen();
    } catch (e) {
      clearSavedSession();
    }
  }

  function enterGameScreen() {
    $("setupScreen").classList.remove("active");
    $("gameScreen").classList.add("active");
    OFA.renderAllMessages();
    OFA.updateGameHeader();
    OFA.renderHints();
    $("commandInput").value = "";
    OFA.hideAutocomplete();
  }

  function returnToMenu() {
    $("gameScreen").classList.remove("active");
    $("setupScreen").classList.add("active");
    checkSavedSession();
  }

  function getActiveScenario() {
    const state = OFA.state;
    return (window.SCENARIOS || []).find((s) => s.id === state.scenarioId) || window.SCENARIOS[0];
  }

  // ==================== CHAT & HEADER RENDERING ====================

  function init() {
    try {
      const sel = $("scenarioSelect");
      const scenarios = window.SCENARIOS || [];
      sel.innerHTML = "";
      scenarios.forEach((s) => {
        const opt = document.createElement("option");
        opt.value = s.id;
        opt.textContent = s.title;
        sel.appendChild(opt);
      });

      sel.addEventListener("change", updateSetupPreview);
      $("startPositionSelect").addEventListener("change", updateSetupPreview);

      $("randomScenarioBtn").addEventListener("click", () => {
        const idx = Math.floor(Math.random() * scenarios.length);
        sel.value = scenarios[idx].id;
        updateSetupPreview();
      });

      document.querySelectorAll("#difficultyGroup .seg-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          document.querySelectorAll("#difficultyGroup .seg-btn").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          selectedDiff = btn.getAttribute("data-diff") || "medium";
          updateSetupPreview();
        });
      });

      const hintsBtn = $("hintsToggleBtn");
      hintsEnabledMenu = false;
      hintsBtn.setAttribute("aria-checked", "false");
      hintsBtn.addEventListener("click", () => {
        hintsEnabledMenu = !hintsEnabledMenu;
        hintsBtn.setAttribute("aria-checked", String(hintsEnabledMenu));
      });

      $("startScenarioBtn").addEventListener("click", () => {
        startNewScenario(sel.value, $("startPositionSelect").value, selectedDiff, hintsEnabledMenu);
      });
      $("resumeBtn").addEventListener("click", resumeSavedScenario);
      $("discardSaveBtn").addEventListener("click", clearSavedSession);

      $("menuFullscreenBtn").addEventListener("click", toggleFullscreen);
      $("gameFullscreenBtn").addEventListener("click", toggleFullscreen);
      $("backToMenuBtn").addEventListener("click", returnToMenu);
      $("endScenarioBtn").addEventListener("click", () => OFA.openDebrief());
      if ($("pillAedQuick")) $("pillAedQuick").addEventListener("click", () => {
        if (typeof OFA.openAedConsole === "function") OFA.openAedConsole();
      });

      $("openRefBtn").addEventListener("click", () => OFA.openRefModal("sds"));
      $("closeRefBtn").addEventListener("click", () => $("refModal").classList.add("hidden"));
      $("tabSdsBtn").addEventListener("click", () => OFA.renderRefTab("sds"));
      $("tabGasesBtn").addEventListener("click", () => OFA.renderRefTab("gases"));

      $("closeDebriefBtn").addEventListener("click", () => $("debriefModal").classList.add("hidden"));
      $("retryScenarioBtn").addEventListener("click", () => {
        $("debriefModal").classList.add("hidden");
        if (OFA.state) startNewScenario(OFA.state.scenarioId, $("startPositionSelect").value, OFA.state.difficulty, OFA.state.hintsEnabled);
      });
      $("debriefMenuBtn").addEventListener("click", () => {
        $("debriefModal").classList.add("hidden");
        clearSavedSession();
        returnToMenu();
      });

      // Actions Drawer
      $("openDrawerBtn").addEventListener("click", () => OFA.openDrawer());
      $("closeDrawerBtn").addEventListener("click", () => OFA.closeDrawer());
      $("drawerFilterInput").addEventListener("input", (e) => OFA.renderDrawer(e.target.value));

      // First Aid Kit Drawer
      $("openKitBtn").addEventListener("click", () => OFA.openKitDrawer());
      $("closeKitBtn").addEventListener("click", () => OFA.closeKitDrawer());
      $("kitFilterInput").addEventListener("input", (e) => OFA.renderKitDrawer(e.target.value));

      // Command Input & Unified Autocomplete
      const input = $("commandInput");
      input.addEventListener("input", (e) => OFA.showAutocomplete(e.target.value));
      input.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown" && OFA.getAcMatches().length) {
          e.preventDefault();
          OFA.moveAcSelection(1);
        } else if (e.key === "ArrowUp" && OFA.getAcMatches().length) {
          e.preventDefault();
          OFA.moveAcSelection(-1);
        } else if (e.key === "Enter") {
          e.preventDefault();
          OFA.submitCommandInput();
        } else if (e.key === "Escape") {
          OFA.hideAutocomplete();
        }
      });
      $("sendCommandBtn").addEventListener("click", () => OFA.submitCommandInput());

      updateSetupPreview();
      checkSavedSession();
    } catch (err) {
      console.error("Init error:", err);
      showToast("Initialization error — please reload.");
    }
  }


  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  OFA.escapeHtml = escapeHtml;
  OFA.getCommandLabel = getCommandLabel;
  OFA.showToast = showToast;
  OFA.toggleFullscreen = toggleFullscreen;
  OFA.getEffectivePosition = getEffectivePosition;
  OFA.getPositionSceneText = getPositionSceneText;
  OFA.getSelectedScenario = getSelectedScenario;
  OFA.updateSetupPreview = updateSetupPreview;
  OFA.checkSavedSession = checkSavedSession;
  OFA.saveSession = saveSession;
  OFA.clearSavedSession = clearSavedSession;
  OFA.buildInitialKitCounts = buildInitialKitCounts;
  OFA.startNewScenario = startNewScenario;
  OFA.resumeSavedScenario = resumeSavedScenario;
  OFA.enterGameScreen = enterGameScreen;
  OFA.returnToMenu = returnToMenu;
  OFA.getActiveScenario = getActiveScenario;
})(window.OFA = window.OFA || {});
