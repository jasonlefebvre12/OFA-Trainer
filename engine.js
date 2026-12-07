// WorkSafeBC OFA & Mine Rescue — Clinical Engine, Search & UI Controller
(function () {
  "use strict";

  const STORAGE_KEY = "ofa_mr_trainer_session_v1";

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

  const GROUP_PREFIXES = ["dont", "check p", "ask", "give", "administer", "support", "inspect"];

  let state = null;
  let selectedDiff = "medium";
  let hintsEnabledMenu = false;
  let acMatches = [];
  let acIndex = 0;

  // ==================== DOM HELPERS ====================
  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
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

  // ==================== MAIN MENU ====================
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

  // ==================== START / RESUME SCENARIO ====================
  function startNewScenario(scenarioId, posOverride, diff, hintsOn) {
    const sc = (window.SCENARIOS || []).find((s) => s.id === scenarioId) || window.SCENARIOS[0];
    const startPos = getEffectivePosition(sc, posOverride);

    state = {
      scenarioId: sc.id,
      difficulty: diff,
      hintsEnabled: !!hintsOn,
      turn: 0,
      position: startPos,
      teamCount: 3,
      o2Flow: "Off",
      o2Device: "none",
      pulseOxAttached: false,
      lastVitalsTurn: -99,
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
        dontMove: false,
        cSpineHeld: false,
        cSpineBroken: false,
        stage1Done: false,
        collarApplied: false,
        airwayOpened: false,
        breathingChecked: false,
        opaInserted: false,
        bvmDone: false,
        cprStarted: false,
        rbsDone: false,
        directPressureDone: false,
        bleedControlled: sc.bleedType === "none",
        tourniquetApplied: false,
        unnecessaryTourniquet: false,
        woundDressed: false,
        blanketApplied: false,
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
        o2Explained: false,
        transportDecision: "",
        packaged: false,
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
    $("activeScenarioTitle").textContent = sc.title;

    // Pulse Ox Pill
    const pox = $("pillPulseOx");
    if (state.pulseOxAttached) {
      const lv = state.liveVitals;
      const spo2Txt = sc.isCardiacArrest ? "0%" : (lv.spo2 + "%");
      const hrTxt = sc.isCardiacArrest ? "0" : String(lv.hr);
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
    o2p.textContent = "O2: " + state.o2Flow;
    o2p.className = "pill " + (state.o2Flow === "Off" ? "pill-slate" : "pill-blue");

    // Team Pill
    const tp = $("pillTeam");
    tp.textContent = "Team: " + (state.teamCount >= 6 ? "6+" : state.teamCount);
    tp.className = "pill " + (state.teamCount >= 6 ? "pill-green" : "pill-blue");

    // Vitals Due Pill
    const vp = $("pillVitals");
    const turnsSince = state.turn - state.lastVitalsTurn;
    if (!state.flags.vitalsChecked) {
      vp.textContent = "Vitals: Due";
      vp.className = "pill pill-amber";
    } else if (turnsSince >= 5) {
      vp.textContent = "Vitals: Reassess";
      vp.className = "pill pill-amber";
    } else {
      vp.textContent = "Vitals: OK";
      vp.className = "pill pill-green";
    }

    // Airway Alert Pill
    const ap = $("pillAirwayAlert");
    if (state.vomitingActive) ap.classList.remove("hidden");
    else ap.classList.add("hidden");

    // Access Bar
    $("statusPosition").textContent = POSITION_LABELS[state.position] || state.position;
    $("statusCSpine").textContent = state.flags.collarApplied ? "Collar + Held" : (state.flags.cSpineHeld ? "Manual Hold" : "Unheld");

    const tMap = {
      load_and_go: "Load & Go",
      collar_load_and_go: "Collar, Load & Go",
      stay_and_stabilize: "Stay & Stabilize"
    };
    $("statusTransport").textContent = tMap[state.flags.transportDecision] || "Pending";

    const ppeList = [];
    if (state.flags.ppeMedical) ppeList.push("Med");
    if (state.flags.ppeGasMonitor) ppeList.push("4-Gas");
    if (state.flags.ppeScba) ppeList.push("SCBA");
    $("statusPPE").textContent = ppeList.length ? ppeList.join(" + ") : "None";
    $("statusDiff").textContent = state.difficulty.charAt(0).toUpperCase() + state.difficulty.slice(1);
  }

  function getActiveScenario() {
    return (window.SCENARIOS || []).find((s) => s.id === state.scenarioId) || window.SCENARIOS[0];
  }

  // ==================== HINTS BAR ====================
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
      suggestions.push("suction_airway", "clear_airway");
    } else {
      if (!f.ppeMedical) suggestions.push("ppe_medical");
      if (!f.sceneSafety) suggestions.push("scene_safety");
      if (!f.askedWhatHappened) suggestions.push("ask_what_happened");
      if (!f.locChecked) suggestions.push("check_loc");
      if (sc.isCardiacArrest && !f.cprStarted) suggestions.push("start_cpr_aed");
      if (!f.rbsDone) suggestions.push("rbs");
      if (sc.bleedType !== "none" && !f.bleedControlled) {
        suggestions.push(sc.bleedType === "crush" ? "tourniquet" : (f.directPressureDone ? "tourniquet" : "direct_pressure"));
      }
      if (!f.breathingChecked) suggestions.push("check_breathing");
      if (!state.pulseOxAttached) suggestions.push("apply_pulse_ox");
      if (!f.vitalsChecked) suggestions.push("check_vitals");
      if (!f.blanketApplied && f.rbsDone) suggestions.push("give_blanket");
      if (!f.transportDecision && f.vitalsChecked) suggestions.push("trans_load_go", "trans_collar_load_go", "trans_stay_stab");
    }

    const topIds = suggestions.slice(0, 4);
    if (!topIds.length) {
      bar.classList.add("hidden");
      return;
    }
    bar.innerHTML = "";
    topIds.forEach((id) => {
      const cmd = (window.COMMAND_CATALOG || []).find((c) => c.id === id);
      if (!cmd) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hint-chip";
      btn.textContent = cmd.label;
      btn.addEventListener("click", () => executeCommand(cmd));
      bar.appendChild(btn);
    });
    bar.classList.remove("hidden");
  }

  // ==================== MULTI-WORD TOKEN SEARCH ====================
  function normalize(str) {
    return String(str || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
  }

  function rankCommands(rawQuery) {
    const q = normalize(rawQuery);
    const catalog = window.COMMAND_CATALOG || [];
    if (!q) return [];
    const tokens = q.split(" ").filter(Boolean);
    const isGroupPrefix = GROUP_PREFIXES.some((p) => q === p || p.startsWith(q));

    const scored = [];
    for (const cmd of catalog) {
      const labelNorm = normalize(cmd.label);
      const aliasesNorm = (cmd.aliases || []).map(normalize);
      const fullHaystack = labelNorm + " " + aliasesNorm.join(" ");

      // Every token must match somewhere in label or aliases
      const allMatch = tokens.every((t) => fullHaystack.includes(t));
      if (!allMatch) continue;

      let score = 0;
      let matchedAlias = "";

      if (labelNorm.startsWith(q)) score += 120;
      else if (tokens.every((t) => labelNorm.includes(t))) score += 80;
      else score += 45;

      if (isGroupPrefix && labelNorm.startsWith(q)) score += 50;

      // Exact alias match boost
      for (let i = 0; i < aliasesNorm.length; i++) {
        if (aliasesNorm[i] === q) {
          score += 95;
          matchedAlias = cmd.aliases[i];
          break;
        } else if (aliasesNorm[i].includes(q) && !labelNorm.includes(q)) {
          score += 35;
          if (!matchedAlias) matchedAlias = cmd.aliases[i];
        }
      }
      if (!matchedAlias && !tokens.every((t) => labelNorm.includes(t))) {
        const hit = (cmd.aliases || []).find((a) => tokens.some((t) => normalize(a).includes(t)));
        if (hit) matchedAlias = hit;
      }

      scored.push({ cmd, score, matchedAlias });
    }

    scored.sort((a, b) => b.score - a.score || a.cmd.label.localeCompare(b.cmd.label));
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
    acMatches = rankCommands(query);
    acIndex = 0;
    if (!acMatches.length) {
      hideAutocomplete();
      return;
    }
    listEl.innerHTML = "";
    acMatches.forEach((m, idx) => {
      const item = document.createElement("div");
      item.className = "ac-item" + (idx === 0 ? " selected" : "");
      item.innerHTML =
        '<div class="ac-label">' + highlightLabel(m.cmd.label, query) + '</div>' +
        '<div class="ac-meta"><span>' + escapeHtml(m.cmd.cat) + '</span>' +
        (m.matchedAlias ? '<span class="ac-alias-tag">matched: ' + escapeHtml(m.matchedAlias) + '</span>' : '') +
        '</div>';
      item.addEventListener("mousedown", (e) => {
        e.preventDefault();
        executeCommand(m.cmd);
      });
      listEl.appendChild(item);
    });
    listEl.classList.remove("hidden");
  }

  function hideAutocomplete() {
    $("autocompleteList").classList.add("hidden");
    acMatches = [];
    acIndex = 0;
  }

  // ==================== HARD MODE: DYNAMIC VITALS & VOMITING ====================
  function advanceTurnEvents(cmdId) {
    state.turn += 1;
    const sc = getActiveScenario();
    const f = state.flags;

    // Team arrival 3 -> 6+
    if (state.turn === 4 && state.teamCount < 6) {
      state.teamCount = 6;
      addMessage("Team", "Mine rescue backup crew arrives on scene (Team size now 6+). Extra hands available for packaging, spine board, and equipment.", "team");
    }

    // Hard Mode Vomiting Delay Check
    if (state.vomitingActive) {
      const airwayIds = ["move_recovery", "move_stage1", "suction_airway", "clear_airway", "support_cspine", "open_airway"];
      if (!airwayIds.includes(cmdId)) {
        state.vomitDelayTurns += 1;
        if (state.vomitDelayTurns >= 2) {
          state.vomitPenalty = true;
          addMessage("Observation", "Patient continues to gurgle and aspirate emesis — turn onto their side and suction/clear the airway immediately!", "emergency", true);
        }
      }
    }

    // Trigger Hard Mode Vomiting Event
    if (state.difficulty === "hard" && !state.vomitTriggered && state.vomitTriggerTurn > 0 && state.turn >= state.vomitTriggerTurn) {
      state.vomitTriggered = true;
      state.vomitingActive = true;
      addMessage("Observation", "AIRWAY EMERGENCY: The patient suddenly gags and begins vomiting! Liquid emesis is pooling in the mouth with loud gurgling respirations. Turn the patient onto their side and clear/suction the airway.", "emergency", true);
    }

    // Hard Mode Dynamic Vitals (every 2 turns)
    if (state.difficulty === "hard" && !sc.isCardiacArrest && state.turn % 2 === 0) {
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

  // ==================== COMMAND EXECUTION ENGINE ====================
  function executeCommand(cmd) {
    if (!state || !cmd) return;
    hideAutocomplete();
    $("commandInput").value = "";
    closeDrawer();

    const sc = getActiveScenario();
    const f = state.flags;

    addMessage("You", cmd.label, "user");

    switch (cmd.id) {
      // 1. PPE
      case "ppe_medical":
        f.ppeMedical = true;
        addMessage("Observation", "You put on nitrile medical gloves, eye protection, and mask.", "observation");
        break;
      case "ppe_gas_monitor":
        f.ppeGasMonitor = true;
        addMessage("Gas Monitor", "Personal 4-gas monitor powered on, bump-checked, and clipped to your breathing zone. Live readings: O2 " + sc.gases.readings.O2 + " | CO " + sc.gases.readings.CO + " | H2S " + sc.gases.readings.H2S + " | LEL " + sc.gases.readings.LEL + ".", "gas");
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
      case "check_patients":
        f.patientsChecked = true;
        addMessage("Observation", sc.patientCount, "observation");
        break;
      case "assess_moi":
        f.moiAssessed = true;
        addMessage("Observation", "Mechanism of Injury (MOI): " + sc.moiClue, "observation");
        break;
      case "check_gases":
        f.gasesChecked = true;
        addMessage("Gas Monitor",
          "Suspected / Known Mine Gases: " + sc.gases.suspected.join(", ") +
          "\nReadings — O2: " + sc.gases.readings.O2 + " | CO: " + sc.gases.readings.CO + " | H2S: " + sc.gases.readings.H2S + " | LEL: " + sc.gases.readings.LEL +
          "\n" + sc.gases.summary +
          (f.ppeGasMonitor ? "" : "\n(Tip: Turn on & wear your Personal Gas Monitor under PPE to keep continuous monitoring active.)"),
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
        addMessage("Dispatch", "MERP activated. Mine Rescue backup, ambulance, and AED/trauma kit are en route to your location.", "dispatch");
        break;

      // 3. Initial Contact & LOC
      case "intro_consent":
        f.introConsent = true;
        if (sc.locType === "conscious") {
          addMessage("Patient", "\"Yeah, please help me!\"", "patient");
        } else if (sc.locType === "semi") {
          addMessage("Patient", "Patient blinks sluggishly and mumbles faintly, nodding.", "patient");
        } else {
          addMessage("Observation", "No verbal response — implied consent applies.", "observation");
        }
        break;
      case "check_loc":
        f.locChecked = true;
        if (sc.locType === "conscious") addMessage("Observation", "AVPU: Alert & verbal (conscious). Speaks in full sentences.", "observation");
        else if (sc.locType === "semi") addMessage("Observation", "AVPU: Verbal (semi-conscious). Eyes open to loud voice; drowsy, slurred speech.", "observation");
        else if (sc.locType === "unconscious_pain") addMessage("Observation", "AVPU: Pain-responsive (unconscious). No response to voice; silent facial grimace and slight twitch to trapezius pinch.", "observation");
        else addMessage("Observation", "AVPU: Unresponsive. Completely limp with no verbal or physical reaction to voice or painful stimulus.", "observation");
        break;
      case "dont_move":
        f.dontMove = true;
        if (sc.locType === "conscious") addMessage("Patient", "\"Okay, I'm staying still.\"", "patient");
        else if (sc.locType === "semi") addMessage("Patient", "Patient groans softly and remains still.", "patient");
        else addMessage("Observation", "Patient is unresponsive and does not move.", "observation");
        break;

      // 4. Positioning, C-Spine & Support
      case "support_cspine":
        f.cSpineHeld = true;
        addMessage("Team", "Teammate takes manual inline C-spine stabilization of the head and neck.", "team");
        break;
      case "move_stage1":
        if (sc.cSpineRequired && !f.cSpineHeld) {
          f.cSpineBroken = true;
          addMessage("Observation", "Patient is moved onto their side without manual head/neck stabilization.", "observation");
        } else {
          addMessage("Observation", "Stage 1 complete: Patient smoothly positioned onto their side" + (f.cSpineHeld ? " with inline C-spine control." : "."), "observation");
        }
        state.position = "side";
        f.stage1Done = true;
        if (state.vomitingActive) {
          state.turnedSideForVomit = true;
          addMessage("Observation", "Turning the patient onto their side allows emesis to drain outward. Now suction or clear the airway.", "observation");
        }
        break;
      case "move_stage2":
        if (sc.cSpineRequired && !f.cSpineHeld) f.cSpineBroken = true;
        if (state.position === "prone" && sc.cSpineRequired && !f.stage1Done) {
          addMessage("Observation", "From prone with spinal precautions, complete Stage 1 (roll to side) first before Stage 2 (roll supine).", "observation");
        } else {
          state.position = "supine";
          addMessage("Observation", "Stage 2 complete: Patient is now lying supine" + (f.cSpineHeld ? " with inline C-spine control maintained." : "."), "observation");
        }
        break;
      case "move_recovery":
        if (sc.cSpineRequired && !f.cSpineHeld) f.cSpineBroken = true;
        state.position = "side";
        if (state.vomitingActive) {
          state.turnedSideForVomit = true;
          addMessage("Observation", "Patient rolled onto their side (recovery position)" + (f.cSpineHeld ? " with C-spine control" : "") + ". Emesis drains outward — suction or clear the airway now.", "observation");
        } else {
          addMessage("Observation", "Patient rolled into the side-lying recovery position.", "observation");
        }
        break;
      case "apply_collar":
        if (state.position === "prone") {
          addMessage("Observation", "Cannot properly size and fit a cervical collar while the patient is prone. Maintain manual stabilization and roll supine first.", "observation");
        } else {
          f.collarApplied = true;
          addMessage("Observation", "Cervical collar sized and applied while maintaining manual inline head stabilization.", "observation");
        }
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
      case "check_breathing":
        f.breathingChecked = true;
        if (sc.isCardiacArrest) {
          addMessage("Observation", "No normal breathing detected — only an isolated agonal gasp. Absent carotid pulse. Start CPR & AED immediately!", "emergency", true);
        } else {
          addMessage("Observation", "Airway " + (state.vomitingActive ? "obstructed with gurgling emesis!" : "patent.") + " Respiratory rate: " + state.liveVitals.rr + "/min. " + sc.inspectZones.chest, "observation");
        }
        break;
      case "insert_opa":
        if (sc.locType === "conscious" || sc.locType === "semi") {
          addMessage("Observation", "Patient gags and pushes the OPA away — oral airway is contraindicated in conscious or semi-conscious patients with an intact gag reflex.", "observation");
        } else if (state.position === "prone") {
          addMessage("Observation", "Roll patient supine before inserting an oral airway (OPA).", "observation");
        } else {
          f.opaInserted = true;
          addMessage("Observation", "Oropharyngeal airway (OPA) measured from corner of mouth to earlobe and inserted cleanly with no gag reflex.", "observation");
        }
        break;
      case "suction_airway":
      case "clear_airway":
        if (state.vomitingActive) {
          if (!state.turnedSideForVomit && state.position !== "side") {
            addMessage("Observation", "You clear some fluid, but emesis keeps pooling in the back of the throat while supine — turn the patient onto their side first!", "emergency", true);
          } else {
            state.vomitingActive = false;
            state.vomitCleared = true;
            addMessage("Observation", "Airway thoroughly cleared and suctioned on their side. Gurgling stops and respirations sound clear.", "observation");
          }
        } else {
          addMessage("Observation", "Mouth and airway checked — clear of secretions or foreign objects.", "observation");
        }
        break;
      case "blow_flow_show_know":
        if (state.position === "prone") {
          addMessage("Observation", "Cannot deliver effective BVM / pocket mask ventilations while prone. Roll patient supine first.", "observation");
        } else {
          f.bvmDone = true;
          state.o2Flow = "6+ LPM (BVM)";
          state.o2Device = "bvm";
          addMessage("Observation", "Blow, Flow, Show, Know complete: pocket mask / BVM sealed with supplemental O2 flowing, visible chest rise confirmed.", "observation");
        }
        break;
      case "start_cpr_aed":
        if (state.position !== "supine") {
          addMessage("Observation", "Roll the patient flat (supine) onto a firm surface before starting chest compressions.", "observation");
        } else {
          f.cprStarted = true;
          addMessage("Observation", sc.isCardiacArrest
            ? "High-quality CPR initiated (30:2 at 100–120/min). AED pads applied to bare chest — AED advises 'Shock Advised — Stand Clear!' Shock delivered, resuming compressions."
            : "Patient has a palpable pulse — CPR is not indicated.", sc.isCardiacArrest ? "team" : "observation");
        }
        break;

      // 6. Oxygen
      case "apply_pulse_ox":
        state.pulseOxAttached = true;
        addMessage("Observation", "Pulse oximeter clipped to finger. Live readout active in top status bar (SpO2: " + (sc.isCardiacArrest ? "0%" : state.liveVitals.spo2 + "%") + ", HR: " + (sc.isCardiacArrest ? "0" : state.liveVitals.hr) + ").", "observation");
        break;
      case "admin_o2_3":
      case "admin_o2_6":
      case "admin_o2_10":
      case "admin_o2_15":
      case "admin_o2_nc": {
        const flowMap = {
          admin_o2_3: "3 LPM",
          admin_o2_6: "6 LPM",
          admin_o2_10: "10 LPM (NRB)",
          admin_o2_15: "15 LPM (NRB)",
          admin_o2_nc: "6 LPM (NC)"
        };
        const isNrb = cmd.id === "admin_o2_10" || cmd.id === "admin_o2_15";
        if (isNrb && sc.claustrophobic && sc.locType === "conscious") {
          state.o2Flow = flowMap[cmd.id];
          state.o2Device = "nrb";
          addMessage("Patient", "Patient pulls nervously at the Non-Rebreather mask: \"I can't stand this tight mask over my face—I feel claustrophobic! Can we switch to a nasal cannula?\"", "patient");
        } else {
          state.o2Flow = flowMap[cmd.id];
          state.o2Device = cmd.id === "admin_o2_nc" ? "nc" : (isNrb ? "nrb" : "standard");
          addMessage("Observation", "Oxygen administered at " + state.o2Flow + ". " + (cmd.id === "admin_o2_nc" && sc.claustrophobic ? "Patient relaxes visibly with the nasal cannula." : "Flow verified."), "observation");
        }
        break;
      }

      // 7. Bleeding, Trauma & Give
      case "rbs":
        f.rbsDone = true;
        addMessage("Observation", "Rapid Body Search (RBS): " + sc.rbsFindings, "observation");
        break;
      case "direct_pressure":
        f.directPressureDone = true;
        if (sc.bleedType === "arterial") {
          addMessage("Observation", "You apply firm direct pressure with sterile gauze, but bright red pulsing arterial blood rapidly soaks right through the dressing! Escalate to a tourniquet.", "emergency", true);
        } else if (sc.bleedType === "crush") {
          addMessage("Observation", "Direct pressure slows the surface oozing, but severe crush trauma and deep bleeding remain — a tourniquet is indicated.", "observation");
        } else if (sc.bleedType === "venous") {
          f.bleedControlled = true;
          addMessage("Observation", "Firm direct pressure with sterile gauze controls the dark venous bleeding.", "observation");
        } else {
          addMessage("Observation", "No active external hemorrhage requires direct pressure on this call.", "observation");
        }
        break;
      case "tourniquet":
        f.tourniquetApplied = true;
        if (sc.bleedType === "arterial" || sc.bleedType === "crush") {
          f.bleedControlled = true;
          addMessage("Observation", "Tourniquet applied high and tight proximal to the injury, windlass tightened until bleeding stops, and time noted on the strap. Hemorrhage controlled.", "observation");
        } else {
          f.unnecessaryTourniquet = true;
          addMessage("Observation", "Tourniquet applied, though no life-threatening extremity arterial bleed or crush injury was present.", "observation");
        }
        break;
      case "dress_wound":
        f.woundDressed = true;
        addMessage("Observation", sc.id === "s9_battery_acid"
          ? "Continuous copious water irrigation initiated at the eyewash/shower (flushing left eye inner-to-outer and forearm for 15–20 minutes) while removing acid-soaked sleeve."
          : "Sterile dressing and bandage applied securely to the injured area.", "observation");
        break;
      case "splint_limb":
        addMessage("Observation", "Injured extremity immobilized and padded; distal circulation/sensation rechecked.", "observation");
        break;
      case "give_blanket":
        f.blanketApplied = true;
        addMessage("Observation", "Blanket tucked around patient (BOA / thermal shock management) to preserve body heat.", "observation");
        break;
      case "give_glucose":
        if (sc.locType === "unconscious_pain" || sc.locType === "unresponsive_arrest") {
          f.unsafeGlucose = true;
          addMessage("Observation", "DANGER: Never give oral glucose to an unconscious patient — severe aspiration risk!", "emergency", true);
        } else {
          f.glucoseGiven = true;
          addMessage("Observation", sc.meds.glucoseIndicated
            ? sc.meds.response
            : "Patient is not hypoglycemic; oral glucose is not indicated here.", "observation");
        }
        break;
      case "give_meds":
        if (sc.locType === "unconscious_pain" || sc.locType === "unresponsive_arrest") {
          addMessage("Observation", "Patient is unconscious — cannot take oral/sublingual medications.", "observation");
        } else {
          f.medsGiven = true;
          addMessage("Observation", sc.meds.hasMeds ? sc.meds.response : sc.meds.response, "observation");
        }
        break;

      // 8. Physical Assessment & Vitals
      case "check_pulse":
        f.pulseChecked = true;
        addMessage("Observation", sc.isCardiacArrest
          ? "Carotid pulse: ABSENT (0 bpm). Radial pulses (RH & LH): ABSENT."
          : "Pulse check — Rate: " + state.liveVitals.hr + " bpm. Radial pulses (RH & LH) checked; skin is " + state.liveVitals.skin.toLowerCase() + ".", "observation");
        break;
      case "check_vitals":
        f.vitalsChecked = true;
        state.lastVitalsTurn = state.turn;
        addMessage("Observation",
          "Full Vital Signs:\n" +
          "• HR: " + state.liveVitals.hr + " bpm\n" +
          "• RR: " + state.liveVitals.rr + " /min\n" +
          "• BP: " + state.liveVitals.bp + " mmHg\n" +
          "• SpO2: " + (sc.isCardiacArrest ? "0%" : state.liveVitals.spo2 + "%") + "\n" +
          "• Skin: " + state.liveVitals.skin + "\n" +
          "• Pupils: " + sc.vitals.pupils,
          "observation");
        break;
      case "head_to_toe":
        f.headToToeDone = true;
        addMessage("Observation",
          "Head-to-Toe Secondary Survey:\n" +
          "• Head: " + sc.inspectZones.head + "\n" +
          "• Neck: " + sc.inspectZones.neck + "\n" +
          "• Chest: " + sc.inspectZones.chest + "\n" +
          "• Abdomen: " + sc.inspectZones.abdomen + "\n" +
          "• Arms: " + sc.inspectZones.arms + "\n" +
          "• Legs: " + sc.inspectZones.legs +
          (state.position === "supine" ? "\n• Back: (Log-roll to inspect back)" : "\n• Back: " + sc.inspectZones.back),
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
          addMessage("Observation", "Cannot inspect the back while the patient is lying flat (supine). Use Stage 1 / log-roll onto their side first.", "observation");
        } else if ((zone === "chest" || zone === "abdomen" || zone === "head") && state.position === "prone") {
          addMessage("Observation", "Patient is face-down (prone) — cannot properly inspect the " + zone + ". Roll patient supine first.", "observation");
        } else {
          addMessage("Observation", "Inspect " + zone + ": " + sc.inspectZones[zone], "observation");
        }
        break;
      }
      case "cut_expose":
        if (state.position === "prone") {
          addMessage("Observation", "Limited anterior access while prone — roll supine to fully cut and expose anterior injuries.", "observation");
        } else {
          f.exposed = true;
          addMessage("Observation", "Coveralls/clothing cut and exposed around the injured site for clear visual inspection and treatment.", "observation");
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
      case "ask_pain":
        f.askedPain = true;
        addMessage(sc.locType === "conscious" || sc.locType === "semi" ? "Patient" : "Observation", sc.questions.pain, sc.locType === "conscious" || sc.locType === "semi" ? "patient" : "observation");
        break;
      case "ask_sample":
        f.askedSample = true;
        addMessage("Patient", sc.questions.sample, "patient");
        break;
      case "ask_neuro":
        f.askedNeuro = true;
        addMessage(sc.locType === "conscious" || sc.locType === "semi" ? "Patient" : "Observation", sc.questions.neuro, sc.locType === "conscious" || sc.locType === "semi" ? "patient" : "observation");
        break;
      case "ask_explain_o2":
        f.o2Explained = true;
        addMessage(sc.locType === "conscious" || sc.locType === "semi" ? "Patient" : "Observation", sc.questions.o2Explain, sc.locType === "conscious" || sc.locType === "semi" ? "patient" : "observation");
        break;

      // 10. Transport & Packaging
      case "trans_load_go":
        f.transportDecision = "load_and_go";
        addMessage("Team", "Transport Decision logged: LOAD AND GO. Preparing for rapid evacuation.", "team");
        break;
      case "trans_collar_load_go":
        f.transportDecision = "collar_load_and_go";
        addMessage("Team", "Transport Decision logged: COLLAR, LOAD AND GO. Preparing full spinal packaging for rapid transport.", "team");
        break;
      case "trans_stay_stab":
        f.transportDecision = "stay_and_stabilize";
        addMessage("Team", "Transport Decision logged: STAY AND STABILIZE on scene before transport.", "team");
        break;
      case "package_patient":
        f.packaged = true;
        addMessage("Team", "Patient packaged securely onto spine board / scoop stretcher with straps and head blocks ready for transport.", "team");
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
        b.textContent = cmd.label;
        b.addEventListener("click", () => executeCommand(cmd));
        grid.appendChild(b);
      });
      sec.appendChild(grid);
      container.appendChild(sec);
    });

    if (!container.innerHTML) {
      container.innerHTML = '<p class="helper-text">No matching commands found.</p>';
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

    gradeItem("Medical PPE donned", f.ppeMedical, 8, "Always don medical PPE (gloves/eye protection) before patient contact.");
    gradeItem("Scene safety & hazards assessed", f.sceneSafety, 8, "Check scene safety and hazards immediately on arrival.");
    gradeItem("Number of patients & bystanders checked", f.patientsChecked, 5, "Confirm total patient count and bystander availability early.");
    gradeItem("MOI & 'What happened' gathered", f.askedWhatHappened || f.moiAssessed, 8, "Ask what happened / assess MOI to determine C-spine and hidden trauma risk.");
    gradeItem("MERP / ambulance & backup requested", f.merpCalled, 6, "Activate MERP early for backup, AED, and ambulance.");
    gradeItem("LOC (AVPU) checked", f.locChecked, 6, "Assess Level of Consciousness immediately on patient contact.");
    gradeItem("Airway & Breathing assessed", f.breathingChecked, 8, "Always check airway patency and breathing quality.");
    gradeItem("Rapid Body Search (RBS) performed", f.rbsDone, 8, "Perform a Rapid Body Search to rule out hidden deadly bleeding.");
    gradeItem("Full Vital Signs obtained", f.vitalsChecked, 8, "Obtain a baseline set of full vital signs (HR, RR, BP, skin, pupils).");
    gradeItem("Blanket / BOA shock management", f.blanketApplied, 5, "Keep trauma and shock patients warm (BOA).");

    // Scenario-specific checks
    if (sc.cSpineRequired) {
      gradeItem("C-Spine stabilization maintained (MOI indicated)", f.cSpineHeld && !f.cSpineBroken, 12, "MOI indicated spinal risk — hold manual inline C-spine before moving the patient.");
    }
    if (sc.bleedType === "arterial" || sc.bleedType === "crush") {
      gradeItem("Severe hemorrhage / crush controlled with tourniquet", f.tourniquetApplied && f.bleedControlled, 12, "Arterial soak-through or severe crush injury requires prompt tourniquet application.");
    }
    if (sc.isCardiacArrest) {
      gradeItem("Immediate CPR & AED initiated", f.cprStarted, 20, "Witnessed cardiac arrest requires immediate high-quality CPR and AED.");
    }
    if (sc.meds.glucoseIndicated) {
      gradeItem("Oral glucose administered safely", f.glucoseGiven && !f.unsafeGlucose, 10, "Conscious/semi-conscious hypoglycemic patients who can swallow need oral glucose.");
    }
    if (sc.gases.suspected.length && !sc.gases.suspected[0].startsWith("None")) {
      gradeItem("Mine gases / SDS hazards checked", f.gasesChecked || f.sdsChecked || f.ppeGasMonitor, 8, "Check personal gas monitor readings and SDS on gas/chemical scenes.");
    }
    if (f.unsafeGlucose) {
      items.push({ label: "SAFETY ERROR: Oral glucose given to unconscious patient", passed: false, pts: isEasy ? 0 : 15 });
      if (!isEasy) score -= 15;
      notes.push("Never give anything by mouth to an unconscious patient.");
    }
    if (f.unnecessaryTourniquet) {
      items.push({ label: "Unnecessary tourniquet on non-bleed/non-crush call", passed: false, pts: isEasy ? 0 : 6 });
      if (!isEasy) score -= 6;
    }

    // Transport Decision
    const tMatch = f.transportDecision === sc.expectedTransport;
    const tNames = { load_and_go: "Load and Go", collar_load_and_go: "Collar, Load and Go", stay_and_stabilize: "Stay and Stabilize" };
    gradeItem("Transport Decision (" + tNames[sc.expectedTransport] + ")", tMatch, 8, "Expected transport decision for this call: " + tNames[sc.expectedTransport] + ".");

    // Hard Mode Vomiting Check
    if (state.vomitTriggered) {
      const vomitOk = state.vomitCleared && !state.vomitPenalty;
      gradeItem("Hard Mode Airway Emergency (side-roll + clear/suction)", vomitOk, 12, "When vomiting occurs, immediately roll the patient onto their side (with C-spine control if indicated) and suction/clear the airway.");
    }

    score = Math.max(0, Math.min(100, score));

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
      '<strong>' + (it.passed ? "OK" : (isEasy ? "Note" : "-" + it.pts + " pts")) + '</strong>' +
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

      // Difficulty buttons
      document.querySelectorAll("#difficultyGroup .seg-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          document.querySelectorAll("#difficultyGroup .seg-btn").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          selectedDiff = btn.getAttribute("data-diff") || "medium";
          updateSetupPreview();
        });
      });

      // Next-Step Hints toggle (Default OFF)
      const hintsBtn = $("hintsToggleBtn");
      hintsEnabledMenu = false;
      hintsBtn.setAttribute("aria-checked", "false");
      hintsBtn.addEventListener("click", () => {
        hintsEnabledMenu = !hintsEnabledMenu;
        hintsBtn.setAttribute("aria-checked", String(hintsEnabledMenu));
      });

      // Start & Resume buttons
      $("startScenarioBtn").addEventListener("click", () => {
        startNewScenario(sel.value, $("startPositionSelect").value, selectedDiff, hintsEnabledMenu);
      });
      $("resumeBtn").addEventListener("click", resumeSavedScenario);
      $("discardSaveBtn").addEventListener("click", clearSavedSession);

      // Header & Fullscreen buttons
      $("menuFullscreenBtn").addEventListener("click", toggleFullscreen);
      $("gameFullscreenBtn").addEventListener("click", toggleFullscreen);
      $("backToMenuBtn").addEventListener("click", returnToMenu);
      $("endScenarioBtn").addEventListener("click", openDebrief);

      // Reference modal
      $("openRefBtn").addEventListener("click", () => openRefModal("sds"));
      $("closeRefBtn").addEventListener("click", () => $("refModal").classList.add("hidden"));
      $("tabSdsBtn").addEventListener("click", () => renderRefTab("sds"));
      $("tabGasesBtn").addEventListener("click", () => renderRefTab("gases"));

      // Debrief modal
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

      // Command Input & Autocomplete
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
    const matches = acMatches.length ? acMatches : rankCommands(val);
    if (matches.length) {
      executeCommand(matches[acIndex] ? matches[acIndex].cmd : matches[0].cmd);
    } else {
      showToast("No matching command — tap ☰ to browse all 10 categories.");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
