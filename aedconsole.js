// WorkSafeBC OFA & Mine Rescue — Interactive ZOLL AED 3 Console (aedconsole.js)
(function (OFA) {
  "use strict";

  let timerInterval = null;

  function injectStyles() {
    if (document.getElementById("zollAedStyles")) return;
    const style = document.createElement("style");
    style.id = "zollAedStyles";
    style.textContent = `
      .zoll-card {
        width: 100%;
        max-width: 370px;
        background: linear-gradient(165deg, #b5d945 0%, #98bf2c 55%, #7ea31d 100%);
        border: 3px solid #638214;
        border-radius: 26px;
        box-shadow: 0 22px 55px rgba(0, 0, 0, 0.8), inset 0 2px 4px rgba(255, 255, 255, 0.4);
        padding: 12px 14px 14px;
        color: #0f172a;
        position: relative;
        align-self: center;
      }
      .zoll-handle {
        width: 110px;
        height: 10px;
        background: linear-gradient(180deg, #f97316, #c2410c);
        border-radius: 999px;
        margin: -6px auto 10px;
        box-shadow: 0 3px 6px rgba(0, 0, 0, 0.35);
      }
      .zoll-top-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 10px;
        padding: 0 4px;
      }
      .zoll-top-left {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .zoll-pwr-btn {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        border: 3px solid #f8fafc;
        background: linear-gradient(180deg, #1d4ed8, #1e3a8a);
        color: #ffffff;
        font-size: 20px;
        font-weight: 800;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: 0 3px 8px rgba(0, 0, 0, 0.4);
        transition: transform 0.1s, box-shadow 0.2s;
      }
      .zoll-pwr-btn:active { transform: scale(0.94); }
      .zoll-pwr-btn.on {
        box-shadow: 0 0 12px rgba(56, 189, 248, 0.9), 0 3px 8px rgba(0, 0, 0, 0.4);
      }
      .zoll-status-win {
        width: 42px;
        height: 28px;
        border-radius: 999px;
        background: #334155;
        border: 2px solid #475569;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        font-weight: 900;
        color: #22c55e;
        box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.6);
      }
      .zoll-status-win.off { color: #64748b; }
      .zoll-brand {
        font-size: 21px;
        font-weight: 900;
        letter-spacing: 1px;
        color: #0369a1;
        text-shadow: 0 1px 0 rgba(255, 255, 255, 0.35);
        user-select: none;
      }
      .zoll-bezel {
        background: linear-gradient(180deg, #374151 0%, #1f2937 100%);
        border: 2px solid #111827;
        border-radius: 18px;
        padding: 10px 10px 12px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
        box-shadow: inset 0 2px 8px rgba(0, 0, 0, 0.5);
      }
      .zoll-lcd {
        width: 100%;
        min-height: 158px;
        background: #070b10;
        border: 2px solid #0f172a;
        border-radius: 10px;
        padding: 8px 10px;
        color: #f8fafc;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        box-shadow: inset 0 0 18px rgba(0, 0, 0, 0.9);
      }
      .zoll-lcd.off {
        background: #11161d;
        color: #475569;
      }
      .zoll-lcd-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 11px;
        font-weight: 700;
        color: #c084fc;
      }
      .zoll-mode-pill {
        background: rgba(56, 189, 248, 0.18);
        color: #7dd3fc;
        padding: 1px 6px;
        border-radius: 4px;
        font-size: 10px;
      }
      .zoll-mode-pill.child {
        background: rgba(245, 158, 11, 0.25);
        color: #fcd34d;
      }
      .zoll-ecg-wrap {
        width: 100%;
        height: 44px;
        margin: 4px 0;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .zoll-ecg-svg {
        width: 100%;
        height: 44px;
      }
      .zoll-prompt-main {
        text-align: center;
        font-size: 13px;
        font-weight: 900;
        letter-spacing: 0.4px;
        color: #ffffff;
        line-height: 1.25;
        min-height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .zoll-prompt-main.warn { color: #fb923c; }
      .zoll-prompt-main.danger { color: #f87171; }
      .zoll-prompt-main.good { color: #4ade80; }
      .zoll-prompt-sub {
        text-align: center;
        font-size: 10.5px;
        color: #94a3b8;
        margin-top: 2px;
      }
      .zoll-lcd-bottom {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 12px;
        font-weight: 800;
        border-top: 1px solid #1e293b;
        padding-top: 5px;
        margin-top: 4px;
      }
      .zoll-shock-count { color: #fb923c; }
      .zoll-elapsed { color: #cbd5e1; }

      .zoll-shock-btn {
        width: 62px;
        height: 62px;
        border-radius: 50%;
        border: 4px solid #7c2d12;
        background: radial-gradient(circle at 35% 30%, #ea580c, #9a3412);
        color: #fed7aa;
        font-size: 28px;
        font-weight: 900;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.55);
        transition: transform 0.1s;
      }
      .zoll-shock-btn:active { transform: scale(0.93); }
      .zoll-shock-btn.armed {
        border-color: #fef08a;
        background: radial-gradient(circle at 35% 30%, #ff7a18, #dc2626);
        color: #ffffff;
        animation: zollShockFlash 0.65s infinite;
      }
      @keyframes zollShockFlash {
        0%, 100% { box-shadow: 0 0 8px #f97316, 0 0 22px #ef4444; transform: scale(1); }
        50% { box-shadow: 0 0 18px #fef08a, 0 0 36px #f97316; transform: scale(1.06); }
      }

      .zoll-bottom-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: 8px;
        padding: 0 6px;
      }
      .zoll-speaker {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        background: radial-gradient(#365314 18%, transparent 22%) 0 0 / 8px 8px;
        opacity: 0.7;
      }
      .zoll-aed-logo {
        font-size: 28px;
        font-weight: 900;
        letter-spacing: 1px;
        color: #0369a1;
        user-select: none;
      }
      .zoll-child-btn {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        border: 2px solid #4d6b10;
        background: rgba(255, 255, 255, 0.25);
        color: #1e293b;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        line-height: 1.05;
      }
      .zoll-child-btn.active {
        background: #f59e0b;
        border-color: #fef08a;
        color: #0f172a;
        box-shadow: 0 0 12px rgba(245, 158, 11, 0.8);
      }

      .zoll-controls {
        margin-top: 12px;
        background: #0f172a;
        border: 1px solid #334155;
        border-radius: 12px;
        padding: 10px;
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }
      .zoll-ctrl-btn {
        border: 1px solid #334155;
        border-radius: 9px;
        padding: 10px 8px;
        font-size: 12.5px;
        font-weight: 700;
        cursor: pointer;
        background: #1e293b;
        color: #f8fafc;
      }
      .zoll-ctrl-btn.primary {
        background: #0284c7;
        border-color: #38bdf8;
        color: #ffffff;
      }
      .zoll-ctrl-btn.clear-btn {
        background: rgba(245, 158, 11, 0.18);
        border-color: rgba(245, 158, 11, 0.55);
        color: #fcd34d;
      }
      .zoll-ctrl-btn.clear-btn.done {
        background: rgba(34, 197, 94, 0.18);
        border-color: rgba(34, 197, 94, 0.55);
        color: #86efac;
      }
      .zoll-ctrl-btn.close-span {
        grid-column: 1 / -1;
        background: transparent;
        color: #94a3b8;
      }
    `;
    document.head.appendChild(style);
  }

  function ensureModal() {
    let modal = document.getElementById("zollAedModal");
    if (modal) return modal;

    injectStyles();
    modal = document.createElement("div");
    modal.id = "zollAedModal";
    modal.className = "modal-backdrop hidden";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", "ZOLL AED 3 Console");

    modal.innerHTML = `
      <div class="zoll-card">
        <div class="zoll-handle"></div>
        <div class="zoll-top-row">
          <div class="zoll-top-left">
            <button id="zollPwrBtn" class="zoll-pwr-btn" type="button" title="Power ON / OFF">&#x23FB;</button>
            <div id="zollStatusWin" class="zoll-status-win" title="Self-Test Status">&#x2714;</div>
          </div>
          <div class="zoll-brand">ZOLL</div>
        </div>

        <div class="zoll-bezel">
          <div id="zollLcd" class="zoll-lcd">
            <div class="zoll-lcd-top">
              <span id="zollTopLeft">UNIT OK</span>
              <span id="zollModePill" class="zoll-mode-pill">ADULT</span>
            </div>
            <div class="zoll-ecg-wrap">
              <svg id="zollEcgSvg" class="zoll-ecg-svg" viewBox="0 0 300 44" preserveAspectRatio="none"></svg>
            </div>
            <div id="zollPromptMain" class="zoll-prompt-main">ATTACH PADS TO PATIENT'S BARE CHEST</div>
            <div id="zollPromptSub" class="zoll-prompt-sub"></div>
            <div class="zoll-lcd-bottom">
              <span id="zollShockCount" class="zoll-shock-count">&#x26A1; 0</span>
              <span id="zollElapsed" class="zoll-elapsed">00:00</span>
            </div>
          </div>

          <button id="zollShockBtn" class="zoll-shock-btn" type="button" title="Press to Deliver Shock">&#x26A1;</button>
        </div>

        <div class="zoll-bottom-row">
          <div class="zoll-speaker"></div>
          <div class="zoll-aed-logo">AED</div>
          <button id="zollChildBtn" class="zoll-child-btn" type="button" title="Toggle Child Mode"><span>CHILD</span></button>
        </div>

        <div class="zoll-controls">
          <button id="zollStandClearBtn" class="zoll-ctrl-btn clear-btn" type="button">Don't Touch, Stand Clear!</button>
          <button id="zollAnalyzeBtn" class="zoll-ctrl-btn primary" type="button">Analyze Rhythm</button>
          <button id="zollCloseBtn" class="zoll-ctrl-btn close-span" type="button">Close AED Console</button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeAedConsole();
    });
    document.getElementById("zollCloseBtn").addEventListener("click", closeAedConsole);
    document.getElementById("zollPwrBtn").addEventListener("click", handlePowerToggle);
    document.getElementById("zollChildBtn").addEventListener("click", handleChildToggle);
    document.getElementById("zollStandClearBtn").addEventListener("click", handleStandClear);
    document.getElementById("zollAnalyzeBtn").addEventListener("click", handleAnalyze);
    document.getElementById("zollShockBtn").addEventListener("click", handleShockPress);

    return modal;
  }

  function formatElapsed(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
  }

  function getEcgPath(kind) {
    if (kind === "vf") {
      return "M0,22 Q8,4 16,24 T32,16 T48,30 T64,12 T80,32 T96,10 T112,28 T128,14 T144,34 T160,12 T176,30 T192,16 T208,32 T224,10 T240,28 T256,14 T272,30 T288,18 L300,22";
    }
    if (kind === "nsr") {
      return "M0,26 L22,26 L26,22 L30,26 L36,26 L39,30 L43,6 L47,34 L50,26 L58,26 Q64,18 70,26 L98,26 L102,22 L106,26 L112,26 L115,30 L119,6 L123,34 L126,26 L134,26 Q140,18 146,26 L174,26 L178,22 L182,26 L188,26 L191,30 L195,6 L199,34 L202,26 L210,26 Q216,18 222,26 L250,26 L254,22 L258,26 L264,26 L267,30 L271,6 L275,34 L278,26 L286,26 Q292,18 300,26";
    }
    if (kind === "asystole") {
      return "M0,24 L60,24 L64,23 L68,25 L140,24 L210,24 L214,25 L218,23 L300,24";
    }
    return "";
  }

  function renderAedConsole(tempPrompt, tempClass) {
    const state = OFA.state;
    if (!state) return;
    const sc = OFA.getActiveScenario();
    const f = state.flags;

    const pwrBtn = document.getElementById("zollPwrBtn");
    const statusWin = document.getElementById("zollStatusWin");
    const lcd = document.getElementById("zollLcd");
    const topLeft = document.getElementById("zollTopLeft");
    const modePill = document.getElementById("zollModePill");
    const ecgSvg = document.getElementById("zollEcgSvg");
    const promptMain = document.getElementById("zollPromptMain");
    const promptSub = document.getElementById("zollPromptSub");
    const shockCount = document.getElementById("zollShockCount");
    const elapsedEl = document.getElementById("zollElapsed");
    const shockBtn = document.getElementById("zollShockBtn");
    const childBtn = document.getElementById("zollChildBtn");
    const clearBtn = document.getElementById("zollStandClearBtn");

    const isOn = !!state.aedPoweredOn;
    const isArrest = !!(sc.isCardiacArrest || state.dynamicArrest);
    const padsOn = !!f.aedApplied;
    const armed = isOn && padsOn && state.aedPhase === "awaiting_clear_shock";

    pwrBtn.classList.toggle("on", isOn);
    statusWin.classList.toggle("off", !isOn);
    lcd.classList.toggle("off", !isOn);
    shockBtn.classList.toggle("armed", armed);
    childBtn.classList.toggle("active", !!state.aedChildMode);

    clearBtn.classList.toggle("done", !!state.standClearAdvised);
    clearBtn.textContent = state.standClearAdvised ? "Stand Clear: YES" : "Don't Touch, Stand Clear!";

    modePill.textContent = state.aedChildMode ? "CHILD (50-85J)" : "ADULT (120-200J)";
    modePill.className = "zoll-mode-pill" + (state.aedChildMode ? " child" : "");

    shockCount.innerHTML = "&#x26A1; " + (state.aedShocksDelivered || 0);
    elapsedEl.textContent = (isOn && state.aedStartTime) ? formatElapsed(Date.now() - state.aedStartTime) : "00:00";

    if (!isOn) {
      topLeft.textContent = "STANDBY";
      ecgSvg.innerHTML = "";
      promptMain.className = "zoll-prompt-main";
      promptMain.textContent = "UNIT OFF — PRESS POWER";
      promptSub.textContent = "Green ✔ = Self-Test Passed";
      return;
    }

    // Determine ECG trace & main prompt
    let ecgKind = "";
    let ecgColor = "#4ade80";
    let mainText = "";
    let mainCls = "zoll-prompt-main";
    let subText = "";

    const hintsOn = !!state.hintsEnabled;

    if (!padsOn) {
      topLeft.textContent = "UNIT OK";
      mainText = (hintsOn && !f.exposed)
        ? "CUT OR TEAR CLOTHING TO EXPOSE PATIENT'S BARE CHEST"
        : (hintsOn ? "ATTACH PADS TO PATIENT'S BARE CHEST" : "CHECK PADS");
      mainCls = "zoll-prompt-main warn";
      subText = hintsOn
        ? (!f.exposed ? "Use Trauma Shears (Cut) in Kit, then Apply AED Pads in Actions -> Devices" : "Apply AED Pads in Actions -> Devices")
        : "";
    } else if (state.roscAchieved) {
      topLeft.textContent = "MONITORING";
      ecgKind = "nsr";
      ecgColor = "#4ade80";
      mainText = "NO SHOCK ADVISED";
      mainCls = "zoll-prompt-main good";
      subText = hintsOn ? "Check pulse & breathing — maintain airway / O2" : "";
    } else if (!isArrest) {
      topLeft.textContent = "MONITORING";
      ecgKind = "nsr";
      ecgColor = "#4ade80";
      mainText = "NO SHOCK ADVISED";
      mainCls = "zoll-prompt-main good";
      subText = hintsOn ? "Organized rhythm detected — do not shock" : "";
    } else if (state.aedPhase === "awaiting_clear_shock") {
      const nextJ = state.aedChildMode
        ? ([50, 70, 85][Math.min(2, state.aedShocksDelivered || 0)])
        : ([120, 150, 200][Math.min(2, state.aedShocksDelivered || 0)]);
      topLeft.textContent = "CHARGED " + nextJ + "J";
      ecgKind = "vf";
      ecgColor = "#f87171";
      mainText = "SHOCK ADVISED";
      mainCls = "zoll-prompt-main danger";
      subText = hintsOn
        ? (state.standClearAdvised ? "Everyone clear — press flashing ⚡ button now" : "DON'T TOUCH PATIENT! Call 'Advise Stand Clear' first")
        : "";
    } else if (state.aedPhase === "cpr") {
      topLeft.textContent = "DEPTH 2.1 in • RATE 107 cpm";
      ecgKind = (sc.aedNoShockCount && (state.aedAnalyzeCount || 0) <= sc.aedNoShockCount) ? "asystole" : "vf";
      ecgColor = "#c084fc";
      mainText = "START CPR";
      mainCls = "zoll-prompt-main";
      subText = hintsOn ? "Perform 30:2 compressions, then re-analyze rhythm" : "";
    } else {
      topLeft.textContent = "ECG READY";
      ecgKind = (sc.aedNoShockCount && (state.aedAnalyzeCount || 0) < sc.aedNoShockCount) ? "asystole" : "vf";
      ecgColor = "#fb923c";
      mainText = "DON'T TOUCH PATIENT. ANALYZING";
      mainCls = "zoll-prompt-main warn";
      subText = hintsOn
        ? (state.standClearAdvised ? "Stand Clear confirmed — tap Analyze Rhythm" : "Tap 'Advise Stand Clear', then 'Analyze Rhythm'")
        : "";
    }

    if (tempPrompt) {
      mainText = tempPrompt;
      mainCls = "zoll-prompt-main " + (tempClass || "danger");
    }

    promptMain.className = mainCls;
    promptMain.textContent = mainText;
    promptSub.textContent = subText;

    const d = getEcgPath(ecgKind);
    ecgSvg.innerHTML = d
      ? '<path d="' + d + '" fill="none" stroke="' + ecgColor + '" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>'
      : '<line x1="0" y1="22" x2="300" y2="22" stroke="#334155" stroke-width="1.5" stroke-dasharray="6 6"/>';
  }

  function handlePowerToggle() {
    const state = OFA.state;
    if (!state) return;
    if (state.kitAvailable === false) {
      OFA.showToast("AED has not arrived on scene yet!");
      return;
    }
    state.aedPoweredOn = !state.aedPoweredOn;
    if (state.aedPoweredOn) {
      if (!state.aedStartTime) state.aedStartTime = Date.now();
      OFA.addMessage("Team", "ZOLL AED 3 powered ON — self-test passed: 'UNIT OK.'", "team");
    } else {
      OFA.addMessage("Observation", "ZOLL AED 3 powered OFF ('UNIT POWERING OFF').", "observation");
    }
    OFA.saveSession();
    renderAedConsole();
  }

  function handleChildToggle() {
    const state = OFA.state;
    if (!state || !state.aedPoweredOn) {
      renderAedConsole("PRESS POWER FIRST", "warn");
      return;
    }
    state.aedChildMode = !state.aedChildMode;
    if (state.aedChildMode) {
      OFA.addMessage("Observation", "ZOLL AED 3 switched to CHILD MODE (50–85 J). Note: Mine workers are adults — use Adult Mode (120–200 J) unless treating a child <8 yrs / <25 kg.", "emergency", true);
    } else {
      OFA.addMessage("Observation", "ZOLL AED 3 switched back to ADULT MODE (120–200 J).", "observation");
    }
    OFA.saveSession();
    renderAedConsole();
  }

  function handleStandClear() {
    const state = OFA.state;
    if (!state) return;
    state.standClearAdvised = true;
    OFA.addMessage("You", "Don't touch the patient, stand clear!", "user");
    OFA.addMessage("Team", "You call out: 'I'm clear, you're clear, everyone stand clear — do not touch the patient!' Team steps back.", "team");
    OFA.advanceTurnEvents("advise_stand_clear");
    OFA.updateGameHeader();
    OFA.renderHints();
    OFA.saveSession();
    renderAedConsole();
  }

  function handleAnalyze() {
    const state = OFA.state;
    if (!state) return;
    const sc = OFA.getActiveScenario();
    const f = state.flags;

    if (!state.aedPoweredOn) {
      renderAedConsole("UNIT OFF — PRESS POWER", "warn");
      return;
    }
    if (!f.aedApplied) {
      const msg = state.hintsEnabled
        ? (!f.exposed ? "CUT OR TEAR CLOTHING TO EXPOSE PATIENT'S BARE CHEST" : "ATTACH PADS TO PATIENT'S BARE CHEST")
        : "CHECK PADS";
      renderAedConsole(msg, "warn");
      OFA.addMessage("Observation", "ZOLL AED 3: '" + msg + ".'", "observation");
      return;
    }
    if (!(sc.isCardiacArrest || state.dynamicArrest)) {
      OFA.addMessage("Observation", "ZOLL AED 3: 'DON'T TOUCH PATIENT. ANALYZING... NO SHOCK ADVISED.' Patient has a perfusing rhythm.", "observation");
      renderAedConsole("NO SHOCK ADVISED", "good");
      return;
    }
    if (!state.standClearAdvised) {
      OFA.addMessage("Observation", "ZOLL AED 3: 'ANALYSIS HALTED, KEEP PATIENT STILL.' Advise everyone to stand clear before analyzing!", "emergency", true);
      renderAedConsole("ANALYSIS HALTED, KEEP PATIENT STILL", "danger");
      return;
    }

    state.standClearAdvised = false;
    state.aedAnalyzeCount = (state.aedAnalyzeCount || 0) + 1;
    const noShockLimit = sc.aedNoShockCount || 0;
    if (state.aedAnalyzeCount <= noShockLimit) {
      state.aedPhase = "cpr";
      OFA.addMessage("Observation", "ZOLL AED 3: 'ANALYZING... NO SHOCK ADVISED. START CPR.'", "observation");
    } else {
      state.aedPhase = "awaiting_clear_shock";
      OFA.addMessage("Team", "ZOLL AED 3: 'SHOCK ADVISED. DON'T TOUCH PATIENT. PRESS THE FLASHING SHOCK BUTTON.'", "team");
    }
    OFA.advanceTurnEvents("shock_patient");
    OFA.updateGameHeader();
    OFA.renderHints();
    OFA.saveSession();
    renderAedConsole();
  }

  function handleShockPress() {
    const state = OFA.state;
    if (!state) return;
    const sc = OFA.getActiveScenario();
    const f = state.flags;

    if (!state.aedPoweredOn) {
      renderAedConsole("UNIT OFF — PRESS POWER", "warn");
      return;
    }
    if (!f.aedApplied) {
      renderAedConsole("ATTACH PADS FIRST", "warn");
      return;
    }
    if (state.aedPhase !== "awaiting_clear_shock") {
      OFA.addMessage("Observation", "ZOLL AED 3: 'RELEASE SHOCK BUTTON.' Do not press Shock until the unit finishes analyzing and the Shock button is flashing.", "observation");
      renderAedConsole("RELEASE SHOCK BUTTON", "warn");
      return;
    }

    const energyJ = state.aedChildMode
      ? ([50, 70, 85][Math.min(2, state.aedShocksDelivered || 0)])
      : ([120, 150, 200][Math.min(2, state.aedShocksDelivered || 0)]);

    if (!state.standClearAdvised) {
      f.shockDelivered = true;
      f.shockWithoutClear = true;
      state.aedShocksDelivered = (state.aedShocksDelivered || 0) + 1;
      state.aedPhase = "cpr";
      OFA.addMessage("Observation", "Shock (" + energyJ + " J) delivered WITHOUT advising everyone to stand clear! Always call 'Stand Clear' before pressing the flashing shock button. ZOLL AED 3: 'SHOCK DELIVERED. START CPR.'", "emergency", true);
    } else {
      f.shockDelivered = true;
      state.standClearAdvised = false;
      state.aedShocksDelivered = (state.aedShocksDelivered || 0) + 1;
      state.aedPhase = "cpr";
      OFA.addMessage("Team", "Everyone clear — flashing Shock button pressed (" + energyJ + " J). ZOLL AED 3: 'SHOCK DELIVERED (Shock " + state.aedShocksDelivered + "). START CPR.'", "team");
    }

    OFA.advanceTurnEvents("shock_patient");
    OFA.updateGameHeader();
    OFA.renderHints();
    OFA.saveSession();
    renderAedConsole("SHOCK DELIVERED — START CPR", "good");
  }

  function openAedConsole() {
    const state = OFA.state;
    if (!state) return;
    if (state.kitAvailable === false) {
      OFA.addMessage("Observation", "The ZOLL AED 3 has not arrived on scene yet — continue CPR until your team arrives with the kit.", "observation");
      return;
    }
    const modal = ensureModal();
    modal.classList.remove("hidden");
    renderAedConsole();
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      if (!modal.classList.contains("hidden") && OFA.state && OFA.state.aedPoweredOn && OFA.state.aedStartTime) {
        const el = document.getElementById("zollElapsed");
        if (el) el.textContent = formatElapsed(Date.now() - OFA.state.aedStartTime);
      }
    }, 1000);
  }

  function closeAedConsole() {
    const modal = document.getElementById("zollAedModal");
    if (modal) modal.classList.add("hidden");
    clearInterval(timerInterval);
  }

  OFA.openAedConsole = openAedConsole;
  OFA.closeAedConsole = closeAedConsole;
})(window.OFA = window.OFA || {});
