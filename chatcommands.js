// WorkSafeBC OFA & Mine Rescue — Chat Log, Search, Drawers & Reference Modals (chatcommands.js)
(function (OFA) {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const GROUP_PREFIXES = ["team", "dont", "check p", "ask", "give", "set flow", "support", "inspect", "move", "pass"];
  let acMatches = [];
  let acIndex = 0;

  function getAcMatches() { return acMatches; }
  function moveAcSelection(delta) {
    if (!acMatches.length) return;
    acIndex = (acIndex + delta + acMatches.length) % acMatches.length;
    updateAcSelection();
  }

  function addMessage(sender, text, tagType, isEmergency) {
    const state = OFA.state;
    const { escapeHtml, getCommandLabel, getActiveScenario, getSelectedScenario, executeCommand, executeKitAction, showToast } = OFA;
    if (!state) return;
    state.messages.push({ sender, text, tagType: tagType || "observation", isEmergency: !!isEmergency });
    appendMessageEl(state.messages[state.messages.length - 1]);
    scrollChatToBottom();
  }

  function appendMessageEl(m) {
    const state = OFA.state;
    const { escapeHtml, getCommandLabel, getActiveScenario, getSelectedScenario, executeCommand, executeKitAction, showToast } = OFA;
    const log = $("chatLog");
    if (!log) return;
    const div = document.createElement("div");
    if (m.sender === "You") {
      div.className = "msg msg-user";
      div.textContent = m.text;
    } else {
      div.className = "msg msg-system" + (m.isEmergency ? " msg-emergency-border" : (m.tagType === "cue" ? " msg-cue-border" : ""));
      div.innerHTML =
        '<div class="msg-tag tag-' + escapeHtml(m.tagType) + '">' + escapeHtml(m.sender) + '</div>' +
        '<div>' + escapeHtml(m.text) + '</div>';
    }
    log.appendChild(div);
  }

  function renderAllMessages() {
    const state = OFA.state;
    const { escapeHtml, getCommandLabel, getActiveScenario, getSelectedScenario, executeCommand, executeKitAction, showToast } = OFA;
    const log = $("chatLog");
    if (!log || !state) return;
    log.innerHTML = "";
    state.messages.forEach(appendMessageEl);
    scrollChatToBottom();
  }

  function scrollChatToBottom() {
    const state = OFA.state;
    const { escapeHtml, getCommandLabel, getActiveScenario, getSelectedScenario, executeCommand, executeKitAction, showToast } = OFA;
    const log = $("chatLog");
    if (log) log.scrollTop = log.scrollHeight;
  }

  function updateGameHeader() {
    const state = OFA.state;
    const { escapeHtml, getCommandLabel, getActiveScenario, getSelectedScenario, executeCommand, executeKitAction, showToast } = OFA;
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

    // Quick-Access AED Pill (visible once powered on, right under Debrief)
    const aedP = $("pillAedQuick");
    if (aedP) {
      if (state.aedPoweredOn) {
        const armed = !!f.aedApplied && state.aedPhase === "awaiting_clear_shock";
        aedP.className = "pill " + (armed ? "pill-alert" : "pill-green");
        aedP.innerHTML = armed ? "&#x26A1; SHOCK" : "&#x26A1; AED";
        aedP.classList.remove("hidden");
      } else {
        aedP.classList.add("hidden");
      }
    }

    // Access Bar
    $("statusPosition").textContent = OFA.POSITION_LABELS[state.position] || state.position;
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
    const state = OFA.state;
    const { escapeHtml, getCommandLabel, getActiveScenario, getSelectedScenario, executeCommand, executeKitAction, showToast } = OFA;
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
    const state = OFA.state;
    const { escapeHtml, getCommandLabel, getActiveScenario, getSelectedScenario, executeCommand, executeKitAction, showToast } = OFA;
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
      const maskRemMap = { nrb: "kit_nrb_remove", rebreather: "kit_rebreather_remove", pocket: "kit_pocket_mask_remove", bvm: "kit_bvm_remove" };
      if (maskRemMap[state.o2Device]) suggestions.push(maskRemMap[state.o2Device]);
      if (!state.turnedSideForVomit) suggestions.push(f.packaged ? "tilt_board_vomit" : "move_recovery");
      suggestions.push("kit_suction_use", "clear_airway");
    } else {
      if (!f.ppeMedical) suggestions.push("ppe_medical");
      if (!f.sceneSafety) suggestions.push("scene_safety");
      if (!f.askedWhatHappened) suggestions.push("ask_what_happened");
      if (!f.introConsent) suggestions.push("dont_move_intro");
      else if ((sc.locType === "unconscious_pain" || sc.locType === "unresponsive_arrest") && !f.sternumRubDone && !state.vomitTriggered) suggestions.push("sternum_rub");
      if ((sc.isCardiacArrest || state.dynamicArrest) && !f.cprStarted) suggestions.push("start_cpr", "kit_aed_open");
      if ((sc.isCardiacArrest || state.dynamicArrest) && !f.aedApplied) {
        if (!f.exposed) suggestions.push("kit_shears_cut");
        else suggestions.push("apply_aed_pads");
      }
      if ((sc.isCardiacArrest || state.dynamicArrest) && f.aedApplied && (state.aedPhase === "awaiting_clear_analyze" || state.aedPhase === "awaiting_clear_shock")) {
        if (!state.standClearAdvised) suggestions.push("advise_stand_clear");
        suggestions.push("kit_aed_open");
      }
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
    const state = OFA.state;
    const { escapeHtml, getCommandLabel, getActiveScenario, getSelectedScenario, executeCommand, executeKitAction, showToast } = OFA;
    return String(str || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
  }

  function buildSearchPool() {
    const state = OFA.state;
    const { escapeHtml, getCommandLabel, getActiveScenario, getSelectedScenario, executeCommand, executeKitAction, showToast } = OFA;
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
    const state = OFA.state;
    const { escapeHtml, getCommandLabel, getActiveScenario, getSelectedScenario, executeCommand, executeKitAction, showToast } = OFA;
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
    const state = OFA.state;
    const { escapeHtml, getCommandLabel, getActiveScenario, getSelectedScenario, executeCommand, executeKitAction, showToast } = OFA;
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
    const state = OFA.state;
    const { escapeHtml, getCommandLabel, getActiveScenario, getSelectedScenario, executeCommand, executeKitAction, showToast } = OFA;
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
    const state = OFA.state;
    const { escapeHtml, getCommandLabel, getActiveScenario, getSelectedScenario, executeCommand, executeKitAction, showToast } = OFA;
    if (entry.kind === "cmd") executeCommand(entry.cmd);
    else executeKitAction(entry.item, entry.act);
  }

  function hideAutocomplete() {
    const state = OFA.state;
    const { escapeHtml, getCommandLabel, getActiveScenario, getSelectedScenario, executeCommand, executeKitAction, showToast } = OFA;
    $("autocompleteList").classList.add("hidden");
    acMatches = [];
    acIndex = 0;
  }

  // ==================== HARD MODE: DYNAMIC VITALS & VOMITING ====================

  function openDrawer() {
    const state = OFA.state;
    const { escapeHtml, getCommandLabel, getActiveScenario, getSelectedScenario, executeCommand, executeKitAction, showToast } = OFA;
    $("drawerFilterInput").value = "";
    renderDrawer("");
    $("actionsDrawer").classList.remove("hidden");
  }

  function closeDrawer() {
    const state = OFA.state;
    const { escapeHtml, getCommandLabel, getActiveScenario, getSelectedScenario, executeCommand, executeKitAction, showToast } = OFA;
    $("actionsDrawer").classList.add("hidden");
  }

  function renderDrawer(filterText) {
    const state = OFA.state;
    const { escapeHtml, getCommandLabel, getActiveScenario, getSelectedScenario, executeCommand, executeKitAction, showToast } = OFA;
    const container = $("drawerContent");
    const q = normalize(filterText);
    const tokens = q ? q.split(" ").filter(Boolean) : [];
    const cats = window.COMMAND_CATEGORIES || [];
    const catalog = window.COMMAND_CATALOG || [];
    const byId = {};
    catalog.forEach((c) => { byId[c.id] = c; });

    function matchesFilter(c) {
      if (!tokens.length) return true;
      const hay = normalize(c.label + " " + (c.aliases || []).join(" "));
      return tokens.every((t) => hay.includes(t));
    }

    function buildCommandEl(cmd) {
      // 2-button LPO / Patient row under Talk & Radio
      if (cmd.talkPair) {
        const row = document.createElement("div");
        row.className = "kit-row";
        const nameEl = document.createElement("span");
        nameEl.className = "kit-name";
        nameEl.textContent = getCommandLabel(cmd);
        row.appendChild(nameEl);

        const actWrap = document.createElement("div");
        actWrap.className = "kit-actions";

        const btnLpo = document.createElement("button");
        btnLpo.type = "button";
        btnLpo.className = "kit-act-btn";
        btnLpo.textContent = "LPO";
        btnLpo.addEventListener("click", () => executeCommand(cmd, "lpo"));
        actWrap.appendChild(btnLpo);

        const btnPt = document.createElement("button");
        btnPt.type = "button";
        btnPt.className = "kit-act-btn secondary";
        btnPt.textContent = "Patient";
        btnPt.addEventListener("click", () => executeCommand(cmd, "patient"));
        actWrap.appendChild(btnPt);

        row.appendChild(actWrap);
        return row;
      }

      // 2-button You / Team row for hands-on skills
      if (cmd.teamId && byId[cmd.teamId]) {
        const teamCmd = byId[cmd.teamId];
        const row = document.createElement("div");
        row.className = "kit-row";
        const nameEl = document.createElement("span");
        nameEl.className = "kit-name";
        nameEl.textContent = getCommandLabel(cmd);
        row.appendChild(nameEl);

        const actWrap = document.createElement("div");
        actWrap.className = "kit-actions";

        const btnSelf = document.createElement("button");
        btnSelf.type = "button";
        btnSelf.className = "kit-act-btn";
        btnSelf.textContent = "You";
        btnSelf.addEventListener("click", () => executeCommand(cmd));
        actWrap.appendChild(btnSelf);

        const btnTeam = document.createElement("button");
        btnTeam.type = "button";
        btnTeam.className = "kit-act-btn secondary";
        btnTeam.textContent = "Team";
        btnTeam.addEventListener("click", () => executeCommand(teamCmd));
        actWrap.appendChild(btnTeam);

        row.appendChild(actWrap);
        return row;
      }

      // Standard single button
      const b = document.createElement("button");
      b.type = "button";
      b.className = "drawer-cmd-btn";
      b.textContent = getCommandLabel(cmd);
      b.addEventListener("click", () => executeCommand(cmd));
      return b;
    }

    container.innerHTML = "";
    cats.forEach((catName) => {
      const cmds = catalog.filter((c) => c.cat === catName && !c.hiddenInDrawer && matchesFilter(c));
      const acrCmds = catName === "Check & Assess"
        ? catalog.filter((c) => c.cat === "Acronyms & Assessments" && matchesFilter(c))
        : [];

      if (!cmds.length && !acrCmds.length) return;

      const sec = document.createElement("div");
      sec.className = "drawer-cat";

      const h = document.createElement("h4");
      h.className = "drawer-cat-title";
      h.textContent = catName;
      sec.appendChild(h);

      if (cmds.length) {
        const grid = document.createElement("div");
        grid.className = "drawer-cmd-grid";
        cmds.forEach((cmd) => grid.appendChild(buildCommandEl(cmd)));
        sec.appendChild(grid);
      }

      // Tuck Acronyms & Assessments accordion inside Check & Assess
      if (acrCmds.length) {
        const expanded = tokens.length > 0;
        const accBtn = document.createElement("button");
        accBtn.type = "button";
        accBtn.className = "drawer-accordion-btn";
        accBtn.style.marginTop = "8px";
        accBtn.setAttribute("aria-expanded", String(expanded));
        accBtn.innerHTML = '<span>Acronyms &amp; Assessments</span><span class="drawer-accordion-chevron">&#x25BE;</span>';

        const body = document.createElement("div");
        body.className = "drawer-accordion-body" + (expanded ? "" : " collapsed");

        acrCmds.forEach((cmd) => {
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
      }

      container.appendChild(sec);
    });

    if (!container.innerHTML) {
      container.innerHTML = '<p class="helper-text">No matching actions found. Check the Kit button for supplies.</p>';
    }
  }

  // ==================== FIRST AID KIT DRAWER ====================
  function openKitDrawer() {
    const state = OFA.state;
    const { escapeHtml, getCommandLabel, getActiveScenario, getSelectedScenario, executeCommand, executeKitAction, showToast } = OFA;
    $("kitFilterInput").value = "";
    renderKitDrawer("");
    $("kitDrawer").classList.remove("hidden");
  }

  function closeKitDrawer() {
    const state = OFA.state;
    const { escapeHtml, getCommandLabel, getActiveScenario, getSelectedScenario, executeCommand, executeKitAction, showToast } = OFA;
    $("kitDrawer").classList.add("hidden");
  }

  function isKitItemApplied(item) {
    const state = OFA.state;
    if (!state || !item) return false;
    const f = state.flags || {};
    const app = state.kitApplied || {};
    switch (item.id) {
      case "kit_o2_cyl": return !!state.o2TankOpen;
      case "kit_pulse_ox": return !!state.pulseOxAttached;
      case "kit_nrb": return state.o2Device === "nrb";
      case "kit_rebreather": return state.o2Device === "rebreather";
      case "kit_nc": return state.o2Device === "nc";
      case "kit_pocket_mask": return state.o2Device === "pocket";
      case "kit_bvm": return state.o2Device === "bvm";
      case "kit_aed": return !!f.aedApplied;
      case "kit_opa": return !!f.opaInserted;
      case "kit_tourniquet": return !!f.tourniquetApplied;
      case "kit_collar": return !!f.collarApplied;
      case "kit_wool_blanket": return !!(app.kit_wool_blanket || f.comfortPillow);
      default: return !!app[item.id];
    }
  }

  function renderKitDrawer(filterText) {
    const state = OFA.state;
    const { escapeHtml, getCommandLabel, getActiveScenario, getSelectedScenario, executeCommand, executeKitAction, showToast } = OFA;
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
        const applied = isKitItemApplied(it);
        const depleted = it.consumable && qtyLeft <= 0;

        const row = document.createElement("div");
        row.className = "kit-row" + (depleted && !applied ? " kit-empty" : "");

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
          b.disabled = act.isRemove ? !applied : depleted;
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
    const state = OFA.state;
    const { escapeHtml, getCommandLabel, getActiveScenario, getSelectedScenario, executeCommand, executeKitAction, showToast } = OFA;
    $("refModal").classList.remove("hidden");
    renderRefTab(tab || "sds");
  }

  function renderRefTab(tab) {
    const state = OFA.state;
    const { escapeHtml, getCommandLabel, getActiveScenario, getSelectedScenario, executeCommand, executeKitAction, showToast } = OFA;
    $("tabSdsBtn").classList.toggle("active", tab === "sds");
    $("tabGasesBtn").classList.toggle("active", tab === "gases");
    const body = $("refModalBody");
    const sc = state ? getActiveScenario() : getSelectedScenario();

    if (tab === "sds") {
      body.innerHTML =
        '<div class="debrief-section">' +
        '<h4>CANUTEC ERG — Active Scene Guide</h4>' +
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

  function updateAcSelection() {
    const state = OFA.state;
    const { escapeHtml, getCommandLabel, getActiveScenario, getSelectedScenario, executeCommand, executeKitAction, showToast } = OFA;
    document.querySelectorAll("#autocompleteList .ac-item").forEach((el, i) => {
      el.classList.toggle("selected", i === acIndex);
    });
  }

  function submitCommandInput() {
    const state = OFA.state;
    const { escapeHtml, getCommandLabel, getActiveScenario, getSelectedScenario, executeCommand, executeKitAction, showToast } = OFA;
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


  OFA.getAcMatches = getAcMatches;
  OFA.moveAcSelection = moveAcSelection;
  function addClinicalCue(text) {
    const state = OFA.state;
    if (!state || !state.hintsEnabled || !text) return;
    addMessage("Clinical Cue", text, "cue", false);
  }

  OFA.addMessage = addMessage;
  OFA.addClinicalCue = addClinicalCue;
  OFA.appendMessageEl = appendMessageEl;
  OFA.renderAllMessages = renderAllMessages;
  OFA.scrollChatToBottom = scrollChatToBottom;
  OFA.updateGameHeader = updateGameHeader;
  OFA.findActionOrKit = findActionOrKit;
  OFA.renderHints = renderHints;
  OFA.normalize = normalize;
  OFA.buildSearchPool = buildSearchPool;
  OFA.rankEntries = rankEntries;
  OFA.highlightLabel = highlightLabel;
  OFA.showAutocomplete = showAutocomplete;
  OFA.runSearchEntry = runSearchEntry;
  OFA.hideAutocomplete = hideAutocomplete;
  OFA.updateAcSelection = updateAcSelection;
  OFA.submitCommandInput = submitCommandInput;
  OFA.openDrawer = openDrawer;
  OFA.closeDrawer = closeDrawer;
  OFA.renderDrawer = renderDrawer;
  OFA.openKitDrawer = openKitDrawer;
  OFA.closeKitDrawer = closeKitDrawer;
  OFA.isKitItemApplied = isKitItemApplied;
  OFA.renderKitDrawer = renderKitDrawer;
  OFA.openRefModal = openRefModal;
  OFA.renderRefTab = renderRefTab;
})(window.OFA = window.OFA || {});
