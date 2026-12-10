// WorkSafeBC OFA & Mine Rescue — Clinical Engine (Multi-Pack 0-9 + Dynamic AED/Choking Build)
(function () {
  "use strict";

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

  const GROUP_PREFIXES = ["team", "dont", "check p", "ask", "give", "set flow", "support", "inspect", "move", "pass"];

  let state = null;
  let selectedDiff = "medium";
  let hintsEnabledMenu = false;
  let acMatches = [];
  let acIndex = 0;

  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getCommandLabel(cmd) {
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

    state = {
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
      liveVitals: {
        hr: sc.vitals.hr,
        spo2: sc.vitals.spo2,
        rr: sc.vitals.rr,
        bp: sc.vitals.bp,
        skin: sc.vitals.skin,
        hrTrend: "",
        spo2Trend: ""
      },
      vomitTriggerTurn: (diff === "hard" && !sc.isCardiacArrest) ? (4 + Math.floor(Math.random() * 5)) : -1,
      vomitTriggered: false,
      vomitingActive: false,
      vomitCleared: false,
      vomitDelayTurns: 0,
      vomitPenalty: false,
      turnedSideForVomit: false,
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
        exposed: false,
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

    addMessage("Dispatch", getPositionSceneText(sc, startPos), "dispatch");
    enterGameScreen();
    saveSession();
  }

  function resumeSavedScenario() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      state = JSON.parse(raw);
      if (!state.kitCounts) state.kitCounts = buildInitialKitCounts();
      enterGameScreen();
    } catch (e) {
      clearSavedSession();
    }
  }

  function enterGameScreen() {
    $("setupScreen").classList.remove("active");
    $("gameScreen").classList.add("active");
    renderAllMessages();
    updateGameHeader();
    renderHints();
    $("commandInput").value = "";
    hideAutocomplete();
  }

  function returnToMenu() {
    $("gameScreen").classList.remove("active");
    $("setupScreen").classList.add("active");
    checkSavedSession();
  }

  function getActiveScenario() {
    return (window.SCENARIOS || []).find((s) => s.id === state.scenarioId) || window.SCENARIOS[0];
  }

  // ==================== CHAT & HEADER RENDERING ====================
  function addMessage(sender, text, tagType, isEmergency) {
    if (!state) return;
    state.messages.push({ sender, text, tagType: tagType || "observation", isEmergency: !!isEmergency });
    appendMessageEl(state.messages[state.messages.length - 1]);
    scrollChatToBottom();
  }

  function appendMessageEl(m) {
    const log = $("chatLog");
    if (!log) return;
    const div = document.createElement("div");
    if (m.sender === "You") {
      div.className = "msg msg-user";
      div.textContent = m.text;
    } else {
      div.className = "msg msg-system" + (m.isEmergency ? " msg-emergency-border" : "");
      div.innerHTML =
        '<div class="msg-tag tag-' + escapeHtml(m.tagType) + '">' + escapeHtml(m.sender) + '</div>' +
        '<div>' + escapeHtml(m.text) + '</div>';
    }
    log.appendChild(div);
  }

  function renderAllMessages() {
    const log = $("chatLog");
    if (!log || !state) return;
    log.innerHTML = "";
    state.messages.forEach(appendMessageEl);
    scrollChatToBottom();
  }

  function scrollChatToBottom() {
    const log = $("chatLog");
    if (log) log.scrollTop = log.scrollHeight;
  }

  function updateGameHeader() {
    if (!state) return;
    const sc = getActiveScenario();
    const f = state.flags;
    $("activeScenarioTitle").textContent = sc.title;

    // Pulse Ox Pill
    const pox = $("pillPulseOx");
    if (state.pulseOxAttached) {
      const lv = state.liveVitals;
      const spo2Txt = (sc.isCardiacArrest || state.dynamicArrest) ? "0%" : (lv.spo2 + "%");
      const hrTxt = (sc.isCardiacArrest || state.dynamicArrest) ? "0" : String(lv.hr);
      const spo2Arrow = lv.spo2Trend === "down" ? ' <span class="trend-down">&#x2193;</span>' : (lv.spo2Trend === "up" ? ' <span class="trend-good">&#x2191;</span>' : "");
      const hrArrow = lv.hrTrend === "up" ? ' <span class="trend-up">&#x2191;</span>' : (lv.hrTrend === "down" ? ' <span class="trend-good">&#x2193;</span>' : "");
      pox.innerHTML = "SpO2: " + spo2Txt + spo2Arrow + " | HR: " + hrTxt + hrArrow;
      pox.className = "pill " + (lv.spo2 < 92 ? "pill-amber" : "pill-green");
    } else {
      pox.textContent = "SpO2: -- | HR: --";
      pox.className = "pill pill-slate";
    }

    // O2 Pill
    const o2p = $("pillO2");
    const devLabels = { nrb: "NRB", rebreather: "Rebr", nc: "NC", pocket: "Pocket", bvm: "BVM" };
    const devTxt = devLabels[state.o2Device] ? " (" + devLabels[state.o2Device] + ")" : "";
    o2p.textContent = "O2: " + state.o2Flow + (state.o2Flow !== "Off" ? devTxt : (devTxt ? devTxt : ""));
    o2p.className = "pill " + (state.o2Flow === "Off" ? "pill-slate" : "pill-blue");

    // Team Pill
    const tp = $("pillTeam");
    tp.textContent = "Team: " + (state.teamCount >= 6 ? "6+" : state.teamCount);
    tp.className = "pill " + (state.teamCount >= 6 ? "pill-green" : "pill-blue");

    // Airway Alert Pill
    const ap = $("pillAirwayAlert");
    if (state.vomitingActive) ap.classList.remove("hidden");
    else ap.classList.add("hidden");

    // Access Bar
    $("statusPosition").textContent = POSITION_LABELS[state.position] || state.position;
    let cText = "Unheld";
    if (f.collarApplied) cText = "Collar + Held";
    else if (f.cSpinePassedOff) cText = "Teammate Hold";
    else if (f.cSpineHeld) cText = "Manual Hold";
    $("statusCSpine").textContent = cText;

    const tMap = {
      load_and_go: "RTC",
      collar_load_and_go: "RTC + SMR",
      stay_and_stabilize: "Medical Aid",
      return_to_work: "Return to Work"
    };
    $("statusTransport").textContent = tMap[f.transportDecision] || "Pending";

    const ppeEl = $("statusPPE");
    if (f.glovesContaminated) {
      ppeEl.innerHTML = '<span class="ppe-soiled">Gloves Soiled — Re-Don PPE</span>';
    } else {
      const ppeList = [];
      if (f.ppeMedical) ppeList.push("Med");
      if (f.ppeGasMonitor) ppeList.push("5-Gas");
      if (f.ppeScba) ppeList.push("SCBA");
      ppeEl.textContent = ppeList.length ? ppeList.join(" + ") : "None";
    }
    $("statusDiff").textContent = state.difficulty.charAt(0).toUpperCase() + state.difficulty.slice(1);
  }

  // ==================== HINTS BAR ====================
  function findActionOrKit(id) {
    const cmd = (window.COMMAND_CATALOG || []).find((c) => c.id === id);
    if (cmd) return { kind: "cmd", label: getCommandLabel(cmd), cmd };
    for (const item of (window.KIT_ITEMS || [])) {
      for (const act of (item.actions || [])) {
        if (act.id === id) {
          return { kind: "kit", label: "Kit: " + item.name + " (" + act.label + ")", item, act };
        }
      }
    }
    return null;
  }

  function renderHints() {
    const bar = $("hintsBar");
    if (!bar || !state) return;
    if (!state.hintsEnabled) {
      bar.classList.add("hidden");
      return;
    }
    const sc = getActiveScenario();
    const f = state.flags;
    const suggestions = [];

    if (state.vomitingActive) {
      if (!state.turnedSideForVomit) suggestions.push("move_recovery");
      suggestions.push("kit_suction_use", "clear_airway");
    } else {
      if (!f.ppeMedical) suggestions.push("ppe_medical");
      if (!f.sceneSafety) suggestions.push("scene_safety");
      if (!f.askedWhatHappened) suggestions.push("ask_what_happened");
      if (!f.locChecked) suggestions.push("check_loc");
      if ((sc.isCardiacArrest || state.dynamicArrest) && !f.cprStarted) suggestions.push("start_cpr", "kit_aed_apply");
      if (!f.rbsDone) suggestions.push("rbs");
      if (sc.bleedType !== "none" && !f.bleedControlled) {
        if (sc.bleedType === "crush") suggestions.push("kit_tq_apply");
        else if (!f.padApplied) suggestions.push("kit_ab_pad_use");
        else if (!f.directPressureDone) suggestions.push("direct_pressure");
        else suggestions.push("kit_tq_apply");
      }
      if (f.abcDueAfterMove) suggestions.push("reassess_abcs");
      if (!f.breathingChecked) suggestions.push("check_breathing");
      if (!f.blanketApplied && f.rbsDone) suggestions.push("kit_wool_cover");
      if (!f.transportDecision && f.breathingChecked && (f.rbsDone || f.askedPain || (sc.isCardiacArrest || state.dynamicArrest))) {
        suggestions.push("trans_load_go", "trans_collar_load_go", "trans_stay_stab");
      }
      if (f.transportDecision && !state.pulseOxAttached) suggestions.push("kit_pulse_ox_apply");
      if (f.transportDecision && !f.vitalsChecked) suggestions.push("check_vitals");
    }

    const topIds = suggestions.slice(0, 4);
    if (!topIds.length) {
      bar.classList.add("hidden");
      return;
    }
    bar.innerHTML = "";
    topIds.forEach((id) => {
      const entry = findActionOrKit(id);
      if (!entry) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hint-chip";
      btn.textContent = entry.label;
      btn.addEventListener("click", () => {
        if (entry.kind === "cmd") executeCommand(entry.cmd);
        else executeKitAction(entry.item, entry.act);
      });
      bar.appendChild(btn);
    });
    bar.classList.remove("hidden");
  }

  // ==================== UNIFIED MULTI-WORD TOKEN SEARCH (ACTIONS + KIT) ====================
  function normalize(str) {
    return String(str || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
  }

  function buildSearchPool() {
    const pool = [];
    (window.COMMAND_CATALOG || []).forEach((cmd) => {
      pool.push({ kind: "cmd", label: getCommandLabel(cmd), cat: cmd.cat, aliases: cmd.aliases || [], cmd });
    });
    (window.KIT_ITEMS || []).forEach((item) => {
      (item.actions || []).forEach((act) => {
        const displayLabel = item.name + " — " + act.label;
        pool.push({
          kind: "kit",
          label: displayLabel,
          cat: "Kit • " + item.cat,
          aliases: (act.aliases || []).concat([item.name, act.label]),
          item,
          act
        });
      });
    });
    return pool;
  }

  function rankEntries(rawQuery) {
    const q = normalize(rawQuery);
    if (!q) return [];
    const tokens = q.split(" ").filter(Boolean);
    const isGroupPrefix = GROUP_PREFIXES.some((p) => q === p || p.startsWith(q));
    const pool = buildSearchPool();

    const scored = [];
    for (const entry of pool) {
      const labelNorm = normalize(entry.label);
      const aliasesNorm = entry.aliases.map(normalize);
      const fullHaystack = labelNorm + " " + aliasesNorm.join(" ");

      if (!tokens.every((t) => fullHaystack.includes(t))) continue;

      let score = 0;
      let matchedAlias = "";

      if (labelNorm.startsWith(q)) score += 120;
      else if (tokens.every((t) => labelNorm.includes(t))) score += 80;
      else score += 45;

      if (isGroupPrefix && labelNorm.startsWith(q)) score += 50;

      for (let i = 0; i < aliasesNorm.length; i++) {
        if (aliasesNorm[i] === q) {
          score += 95;
          matchedAlias = entry.aliases[i];
          break;
        } else if (aliasesNorm[i].includes(q) && !labelNorm.includes(q)) {
          score += 35;
          if (!matchedAlias) matchedAlias = entry.aliases[i];
        }
      }
      if (!matchedAlias && !tokens.every((t) => labelNorm.includes(t))) {
        const hit = entry.aliases.find((a) => tokens.some((t) => normalize(a).includes(t)));
        if (hit) matchedAlias = hit;
      }

      scored.push({ entry, score, matchedAlias });
    }

    scored.sort((a, b) => b.score - a.score || a.entry.label.localeCompare(b.entry.label));
    return scored.slice(0, 10);
  }

  function highlightLabel(label, rawQuery) {
    const tokens = normalize(rawQuery).split(" ").filter((t) => t.length >= 2);
    let safe = escapeHtml(label);
    if (!tokens.length) return safe;
    tokens.forEach((tok) => {
      const re = new RegExp("(" + tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi");
      safe = safe.replace(re, "<mark>$1</mark>");
    });
    return safe;
  }

  function showAutocomplete(query) {
    const listEl = $("autocompleteList");
    acMatches = rankEntries(query);
    acIndex = 0;
    if (!acMatches.length) {
      hideAutocomplete();
      return;
    }
    listEl.innerHTML = "";
    acMatches.forEach((m, idx) => {
      const e = m.entry;
      const item = document.createElement("div");
      item.className = "ac-item" + (idx === 0 ? " selected" : "");
      let qtyBadge = "";
      if (e.kind === "kit" && state && state.kitCounts) {
        const left = state.kitCounts[e.item.id] ?? e.item.qty;
        qtyBadge = '<span class="ac-kit-tag">KIT: ' + left + '</span>';
      }
      item.innerHTML =
        '<div class="ac-label">' + qtyBadge + highlightLabel(e.label, query) + '</div>' +
        '<div class="ac-meta"><span>' + escapeHtml(e.cat) + '</span>' +
        (m.matchedAlias ? '<span class="ac-alias-tag">matched: ' + escapeHtml(m.matchedAlias) + '</span>' : '') +
        '</div>';
      item.addEventListener("mousedown", (ev) => {
        ev.preventDefault();
        runSearchEntry(e);
      });
      listEl.appendChild(item);
    });
    listEl.classList.remove("hidden");
  }

  function runSearchEntry(entry) {
    if (entry.kind === "cmd") executeCommand(entry.cmd);
    else executeKitAction(entry.item, entry.act);
  }

  function hideAutocomplete() {
    $("autocompleteList").classList.add("hidden");
    acMatches = [];
    acIndex = 0;
  }

  // ==================== HARD MODE: DYNAMIC VITALS & VOMITING ====================
  function advanceTurnEvents(actionId) {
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
          } else if (ev.type === "escalate_rtc") {
            state.expectedTransportOverride = ev.newTransport || "load_and_go";
            if (ev.hr) state.liveVitals.hr = ev.hr;
            if (ev.rr) state.liveVitals.rr = ev.rr;
            if (ev.spo2) state.liveVitals.spo2 = ev.spo2;
            if (ev.skin) state.liveVitals.skin = ev.skin;
          }
          addMessage("Observation", ev.message, "emergency", true);
        }
      });
    }

    if (state.vomitingActive) {
      const airwayIds = ["move_recovery", "move_side", "tilt_board_vomit", "kit_suction_use", "clear_airway", "take_cspine", "open_airway", "kit_opa_remove"];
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
      addMessage("Observation", "The patient suddenly gags and begins vomiting. Liquid emesis is pooling in the mouth with loud gurgling respirations.", "emergency", true);
    }

    if (state.difficulty === "hard" && !(sc.isCardiacArrest || state.dynamicArrest) && state.turn % 2 === 0) {
      const lv = state.liveVitals;
      const tr = sc.vitals.trend || { hrDelta: 0, spo2Delta: 0, rrDelta: 0 };
      const o2On = state.o2Flow !== "Off";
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
    const f = state.flags;
    f.bigMoveOccurred = true;
    f.abcDueAfterMove = true;
    f.postMoveA = false;
    f.postMoveB = false;
    f.postMoveC = false;
  }

  function checkCSpineRoll(sc) {
    const f = state.flags;
    if (!sc.cSpineRequired) return;
    f.cSpineRollOccurred = true;
    if (!f.cSpineHeld) f.cSpineBroken = true;
    if (!f.trapSqueezeActive) f.rolledWithoutTrapSqueeze = true;
    // Reset trap squeeze after the 90-degree roll so the next roll requires re-applying it
    f.trapSqueezeActive = false;
  }

  function handleCSpineHandoff(sc, newHolder, newGrip, successSender, successMsg, tagType) {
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
    if (!sc || !sc.gases) return false;
    const susp = (sc.gases.suspected || []).join(" ").toLowerCase();
    const coVal = String((sc.gases.readings && sc.gases.readings.CO) || "0").toLowerCase();
    const hasNonZeroCo = coVal !== "0" && coVal !== "0 ppm" && !coVal.startsWith("0 ");
    return susp.includes("carbon monoxide") || susp.includes("smoke") || /\bco\b/.test(susp) || hasNonZeroCo;
  }

  function getGcsDisplay(sc) {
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
    const f = state.flags;
    const primaryDone = (f.airwayChecked || f.breathingChecked) && (f.rbsDone || f.askedPain || (sc.isCardiacArrest || state.dynamicArrest));
    if (!primaryDone || !f.transportDecision) {
      f.secondaryBeforePrimaryOrTransport = true;
    }
  }

  function checkPostMoveABCComplete() {
    const f = state.flags;
    if (f.abcDueAfterMove && f.postMoveA && f.postMoveB && f.postMoveC) {
      f.abcDueAfterMove = false;
      f.abcReassessedAfterMove = true;
    }
  }

  // ==================== CLINICAL ACTION EXECUTION ====================
  function executeCommand(cmd) {
    if (!state || !cmd) return;
    hideAutocomplete();
    $("commandInput").value = "";
    closeDrawer();
    closeKitDrawer();

    const sc = getActiveScenario();
    const f = state.flags;

    addMessage("You", getCommandLabel(cmd), "user");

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

      // 2. Scene Safety & Survey
      case "scene_safety":
        f.sceneSafety = true;
        addMessage("Observation", "Scene survey complete: " + sc.gases.summary, "observation");
        break;
      case "assess_moi":
        f.moiAssessed = true;
        addMessage("Observation", "Mechanism of Injury (MOI): " + sc.moiClue, "observation");
        break;
      case "check_patients":
        f.patientsChecked = true;
        addMessage("Observation", sc.patientCount, "observation");
        break;
      case "check_gases":
        f.gasesChecked = true;
        addMessage("Gas Monitor",
          "Suspected / Known Mine Gases: " + sc.gases.suspected.join(", ") +
          "\nReadings — O2: " + sc.gases.readings.O2 + " | CO: " + sc.gases.readings.CO + " | H2S: " + sc.gases.readings.H2S + " | LEL: " + sc.gases.readings.LEL +
          "\n" + sc.gases.summary +
          "",
          "gas");
        break;
      case "lookup_sds":
        f.sdsChecked = true;
        addMessage("SDS",
          "Product: " + sc.sds.productName + " (" + sc.sds.unNumber + ")" +
          "\nHazards: " + sc.sds.hazards +
          "\nPPE: " + sc.sds.ppeRequired +
          "\nFirst Aid: " + sc.sds.firstAid,
          "sds");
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
        f.introConsent = true;
        if (sc.locType === "conscious") {
          addMessage("Patient", "\"Okay, I'm staying still—yeah, please help me!\"", "patient");
        } else if (sc.locType === "semi") {
          addMessage("Patient", "Patient blinks sluggishly, groans softly, and stays still.", "patient");
        } else {
          addMessage("Observation", "No verbal response — patient does not move. Implied consent applies.", "observation");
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
        handleCSpineHandoff(sc, "you", "cspine", "Observation", "You take manual inline C-spine stabilization of the patient's head and neck.", "observation");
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
        addMessage("Team", "You call out: 'I'm clear, you're clear, everyone stand clear — do not touch the patient!' Team steps back.", "team");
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
          addMessage("Observation", "Inspect " + zone + ": " + sc.inspectZones[zone], "observation");
        }
        break;
      }

      // 7. Oxygen (Flow rates & explanation)
      case "ask_explain_o2":
        f.o2Explained = true;
        addMessage(sc.locType === "conscious" || sc.locType === "semi" ? "Patient" : "Observation", sc.questions.o2Explain, sc.locType === "conscious" || sc.locType === "semi" ? "patient" : "observation");
        break;
      case "admin_o2_0":
        state.o2Flow = "Off";
        addMessage("Observation", "Oxygen regulator flow set to Off (0 LPM).", "observation");
        break;
      case "admin_o2_3":
      case "admin_o2_5":
      case "admin_o2_6":
      case "admin_o2_10":
      case "admin_o2_15": {
        const flowMap = { admin_o2_3: "3 LPM", admin_o2_5: "5 LPM", admin_o2_6: "6 LPM", admin_o2_10: "10 LPM", admin_o2_15: "15 LPM" };
        state.o2Flow = flowMap[cmd.id];
        state.o2TankOpen = true;
        if (state.o2Device === "none") {
          addMessage("Observation", "Oxygen flow set to " + state.o2Flow + " (no delivery device attached).", "observation");
        } else if (state.o2Device === "nc" && (cmd.id === "admin_o2_6" || cmd.id === "admin_o2_10" || cmd.id === "admin_o2_15")) {
          addMessage("Observation", "Oxygen set to " + state.o2Flow + " — note: Nasal Cannula maximum recommended flow is 5 LPM (higher flows cause drying/nosebleeds; switch to a mask).", "observation");
        } else if (sc.isCopd && (cmd.id === "admin_o2_10" || cmd.id === "admin_o2_15")) {
          state.liveVitals.rr = Math.max(8, state.liveVitals.rr - 4);
          addMessage("Observation", "Oxygen flowing at " + state.o2Flow + " — CAUTION: Patient has severe COPD and their breathing rate slows noticeably to " + state.liveVitals.rr + "/min. Monitor closely and reduce flow rate (do NOT shut O2 off).", "emergency", true);
        } else {
          addMessage("Observation", "Oxygen flowing at " + state.o2Flow + " through " + state.o2Device.toUpperCase() + ".", "observation");
        }
        break;
      }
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
        addMessage(sc.whatHappened.startsWith("Patient:") ? "Patient" : "Bystander", sc.whatHappened.replace(/^(Patient|Coworker|Operator|Senior Electrician|Supervisor|Mechanic|Safety Watch|Journeyman|Attendant|Haul Truck Driver|Teammate):\s*/i, ""), sc.whatHappened.startsWith("Patient:") ? "patient" : "bystander");
        break;
      case "ask_orientation":
        f.askedOrientation = true;
        addMessage(sc.locType === "conscious" || sc.locType === "semi" ? "Patient" : "Observation", sc.questions.orientation, sc.locType === "conscious" || sc.locType === "semi" ? "patient" : "observation");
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
        f.askedNeuro = true;
        addMessage(sc.locType === "conscious" || sc.locType === "semi" ? "Patient" : "Observation", sc.questions.neuro, sc.locType === "conscious" || sc.locType === "semi" ? "patient" : "observation");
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

    advanceTurnEvents(cmd.id);
    updateGameHeader();
    renderHints();
    saveSession();
  }

  // ==================== FIRST AID KIT EXECUTION ====================
  function executeKitAction(item, act) {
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
        if (sc.locType === "conscious" || sc.locType === "semi") {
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

    advanceTurnEvents(act.id);
    updateGameHeader();
    renderHints();
    saveSession();
  }

  // ==================== ACTIONS DRAWER ====================
  function openDrawer() {
    $("drawerFilterInput").value = "";
    renderDrawer("");
    $("actionsDrawer").classList.remove("hidden");
  }

  function closeDrawer() {
    $("actionsDrawer").classList.add("hidden");
  }

  function renderDrawer(filterText) {
    const container = $("drawerContent");
    const q = normalize(filterText);
    const tokens = q ? q.split(" ").filter(Boolean) : [];
    const cats = window.COMMAND_CATEGORIES || [];
    const catalog = window.COMMAND_CATALOG || [];

    container.innerHTML = "";
    cats.forEach((catName) => {
      const cmds = catalog.filter((c) => {
        if (c.cat !== catName) return false;
        if (!tokens.length) return true;
        const hay = normalize(c.label + " " + (c.aliases || []).join(" "));
        return tokens.every((t) => hay.includes(t));
      });
      if (!cmds.length) return;

      const sec = document.createElement("div");
      sec.className = "drawer-cat";

      if (catName === "Acronyms & Assessments") {
        const expanded = tokens.length > 0;
        const accBtn = document.createElement("button");
        accBtn.type = "button";
        accBtn.className = "drawer-accordion-btn";
        accBtn.setAttribute("aria-expanded", String(expanded));
        accBtn.innerHTML = '<span>Acronyms &amp; Assessments</span><span class="drawer-accordion-chevron">&#x25BE;</span>';

        const body = document.createElement("div");
        body.className = "drawer-accordion-body" + (expanded ? "" : " collapsed");

        cmds.forEach((cmd) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "drawer-cmd-btn";
          b.textContent = getCommandLabel(cmd);
          b.addEventListener("click", () => executeCommand(cmd));
          body.appendChild(b);
        });

        accBtn.addEventListener("click", () => {
          const isOpen = accBtn.getAttribute("aria-expanded") === "true";
          accBtn.setAttribute("aria-expanded", String(!isOpen));
          body.classList.toggle("collapsed", isOpen);
        });

        sec.appendChild(accBtn);
        sec.appendChild(body);
        container.appendChild(sec);
        return;
      }

      const h = document.createElement("h4");
      h.className = "drawer-cat-title";
      h.textContent = catName;
      sec.appendChild(h);

      const grid = document.createElement("div");
      grid.className = "drawer-cmd-grid";
      cmds.forEach((cmd) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "drawer-cmd-btn";
        b.textContent = getCommandLabel(cmd);
        b.addEventListener("click", () => executeCommand(cmd));
        grid.appendChild(b);
      });
      sec.appendChild(grid);
      container.appendChild(sec);
    });

    if (!container.innerHTML) {
      container.innerHTML = '<p class="helper-text">No matching actions found. Check the Kit button for supplies.</p>';
    }
  }

  // ==================== FIRST AID KIT DRAWER ====================
  function openKitDrawer() {
    $("kitFilterInput").value = "";
    renderKitDrawer("");
    $("kitDrawer").classList.remove("hidden");
  }

  function closeKitDrawer() {
    $("kitDrawer").classList.add("hidden");
  }

  function renderKitDrawer(filterText) {
    const container = $("kitContent");
    const q = normalize(filterText);
    const tokens = q ? q.split(" ").filter(Boolean) : [];
    const cats = window.KIT_CATEGORIES || [];
    const items = window.KIT_ITEMS || [];

    container.innerHTML = "";
    cats.forEach((catName) => {
      const matched = items.filter((it) => {
        if (it.cat !== catName) return false;
        if (!tokens.length) return true;
        const actText = (it.actions || []).map((a) => a.label + " " + (a.aliases || []).join(" ")).join(" ");
        const hay = normalize(it.name + " " + actText);
        return tokens.every((t) => hay.includes(t));
      });
      if (!matched.length) return;

      const sec = document.createElement("div");
      sec.className = "drawer-cat";
      const h = document.createElement("h4");
      h.className = "drawer-cat-title";
      h.textContent = catName;
      sec.appendChild(h);

      const grid = document.createElement("div");
      grid.className = "drawer-cmd-grid";
      matched.forEach((it) => {
        const qtyLeft = state && state.kitCounts ? (state.kitCounts[it.id] ?? it.qty) : it.qty;
        const depleted = it.consumable && qtyLeft <= 0;

        const row = document.createElement("div");
        row.className = "kit-row" + (depleted ? " kit-empty" : "");

        const qtyEl = document.createElement("span");
        qtyEl.className = "kit-qty" + (depleted ? " zero" : "");
        qtyEl.textContent = String(qtyLeft);
        row.appendChild(qtyEl);

        const nameEl = document.createElement("span");
        nameEl.className = "kit-name";
        nameEl.textContent = it.name;
        row.appendChild(nameEl);

        const actWrap = document.createElement("div");
        actWrap.className = "kit-actions";
        (it.actions || []).forEach((act) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "kit-act-btn" + (act.style === "secondary" ? " secondary" : "");
          b.textContent = act.label;
          b.disabled = depleted;
          b.addEventListener("click", () => executeKitAction(it, act));
          actWrap.appendChild(b);
        });
        row.appendChild(actWrap);
        grid.appendChild(row);
      });

      sec.appendChild(grid);
      container.appendChild(sec);
    });

    if (!container.innerHTML) {
      container.innerHTML = '<p class="helper-text">No matching kit items found.</p>';
    }
  }

  // ==================== REFERENCE MODAL (SDS & MINE GASES) ====================
  function openRefModal(tab) {
    $("refModal").classList.remove("hidden");
    renderRefTab(tab || "sds");
  }

  function renderRefTab(tab) {
    $("tabSdsBtn").classList.toggle("active", tab === "sds");
    $("tabGasesBtn").classList.toggle("active", tab === "gases");
    const body = $("refModalBody");
    const sc = state ? getActiveScenario() : getSelectedScenario();

    if (tab === "sds") {
      body.innerHTML =
        '<div class="debrief-section">' +
        '<h4>Active Scene SDS Sheet</h4>' +
        '<p><strong>Product:</strong> ' + escapeHtml(sc.sds.productName) + ' (' + escapeHtml(sc.sds.unNumber) + ')</p>' +
        '<p><strong>Hazards:</strong> ' + escapeHtml(sc.sds.hazards) + '</p>' +
        '<p><strong>Required PPE:</strong> ' + escapeHtml(sc.sds.ppeRequired) + '</p>' +
        '<p><strong>First Aid Protocol:</strong> ' + escapeHtml(sc.sds.firstAid) + '</p>' +
        '<p><strong>Field Notes:</strong> ' + escapeHtml(sc.sds.notes) + '</p>' +
        '</div>' +
        '<div class="debrief-section">' +
        '<h4>Scene Suspected Gases</h4>' +
        '<p><strong>Suspected:</strong> ' + escapeHtml(sc.gases.suspected.join(", ")) + '</p>' +
        '<p><strong>Monitor Readings:</strong> O2 ' + escapeHtml(sc.gases.readings.O2) + ' | CO ' + escapeHtml(sc.gases.readings.CO) + ' | H2S ' + escapeHtml(sc.gases.readings.H2S) + ' | LEL ' + escapeHtml(sc.gases.readings.LEL) + '</p>' +
        '</div>';
    } else {
      const rows = (window.MINE_GASES_REF || []).map((g) =>
        '<tr>' +
        '<td><strong>' + escapeHtml(g.name) + '</strong><br><small>' + escapeHtml(g.sg) + '</small></td>' +
        '<td>' + escapeHtml(g.limits) + '</td>' +
        '<td>' + escapeHtml(g.properties) + '<br><em>' + escapeHtml(g.effects) + '</em></td>' +
        '</tr>'
      ).join("");
      body.innerHTML =
        '<table class="ref-table"><thead><tr><th>Gas &amp; Density</th><th>BC / Mine Limits</th><th>Properties &amp; Symptoms</th></tr></thead><tbody>' +
        rows + '</tbody></table>';
    }
  }

  // ==================== DEBRIEF GRADING ====================
  function openDebrief() {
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
    gradeItem("LOC (AVPU / Sternum Rub) checked", f.locChecked || f.sternumRubDone, 6, "Assess Level of Consciousness immediately on patient contact.");
    gradeItem("Airway & Breathing assessed", f.breathingChecked || f.airwayChecked, 8, "Always check airway patency and breathing quality.");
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
    if (sc.gases.suspected.length && !sc.gases.suspected[0].startsWith("None")) {
      gradeItem("Mine gases / SDS hazards checked", f.gasesChecked || f.sdsChecked || f.ppeGasMonitor, 8, "Check personal gas monitor readings and SDS on gas/chemical scenes.");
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
      $("endScenarioBtn").addEventListener("click", openDebrief);

      $("openRefBtn").addEventListener("click", () => openRefModal("sds"));
      $("closeRefBtn").addEventListener("click", () => $("refModal").classList.add("hidden"));
      $("tabSdsBtn").addEventListener("click", () => renderRefTab("sds"));
      $("tabGasesBtn").addEventListener("click", () => renderRefTab("gases"));

      $("closeDebriefBtn").addEventListener("click", () => $("debriefModal").classList.add("hidden"));
      $("retryScenarioBtn").addEventListener("click", () => {
        $("debriefModal").classList.add("hidden");
        if (state) startNewScenario(state.scenarioId, $("startPositionSelect").value, state.difficulty, state.hintsEnabled);
      });
      $("debriefMenuBtn").addEventListener("click", () => {
        $("debriefModal").classList.add("hidden");
        clearSavedSession();
        returnToMenu();
      });

      // Actions Drawer
      $("openDrawerBtn").addEventListener("click", openDrawer);
      $("closeDrawerBtn").addEventListener("click", closeDrawer);
      $("drawerFilterInput").addEventListener("input", (e) => renderDrawer(e.target.value));

      // First Aid Kit Drawer
      $("openKitBtn").addEventListener("click", openKitDrawer);
      $("closeKitBtn").addEventListener("click", closeKitDrawer);
      $("kitFilterInput").addEventListener("input", (e) => renderKitDrawer(e.target.value));

      // Command Input & Unified Autocomplete
      const input = $("commandInput");
      input.addEventListener("input", (e) => showAutocomplete(e.target.value));
      input.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown" && acMatches.length) {
          e.preventDefault();
          acIndex = (acIndex + 1) % acMatches.length;
          updateAcSelection();
        } else if (e.key === "ArrowUp" && acMatches.length) {
          e.preventDefault();
          acIndex = (acIndex - 1 + acMatches.length) % acMatches.length;
          updateAcSelection();
        } else if (e.key === "Enter") {
          e.preventDefault();
          submitCommandInput();
        } else if (e.key === "Escape") {
          hideAutocomplete();
        }
      });
      $("sendCommandBtn").addEventListener("click", submitCommandInput);

      updateSetupPreview();
      checkSavedSession();
    } catch (err) {
      console.error("Init error:", err);
      showToast("Initialization error — please reload.");
    }
  }

  function updateAcSelection() {
    document.querySelectorAll("#autocompleteList .ac-item").forEach((el, i) => {
      el.classList.toggle("selected", i === acIndex);
    });
  }

  function submitCommandInput() {
    const val = $("commandInput").value.trim();
    if (!val) return;
    const matches = acMatches.length ? acMatches : rankEntries(val);
    if (matches.length) {
      const pick = matches[acIndex] ? matches[acIndex].entry : matches[0].entry;
      runSearchEntry(pick);
    } else {
      showToast("No match — tap ☰ for Actions or Kit for supplies.");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
