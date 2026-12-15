// WorkSafeBC OFA & Mine Rescue — Interactive Spotlight Walkthrough (howto.js)
(function (OFA) {
  "use strict";

  let active = false;
  let stepIdx = 0;
  let savedState = null;
  let wasOnGameScreen = false;
  let resizeHandler = null;

  const STEPS = [
    {
      screen: "setup",
      selector: "#scenarioSelect",
      expandParent: ".card",
      title: "1. Pick a Scenario",
      text: "Choose from 30 WorkSafeBC OFA & Mine Rescue scenarios, or tap Random to get a surprise call."
    },
    {
      screen: "setup",
      selector: "#startPositionSelect",
      expandParent: ".card",
      title: "2. Starting Position",
      text: "Leave on Scenario Default or override to Supine, Prone, Seated, or Side-Lying to practice log rolls, 2-stage rolls, and airway access."
    },
    {
      screen: "setup",
      selector: "#difficultyGroup",
      expandParent: ".card",
      title: "3. Difficulty & Clinical Cues",
      text: "Easy = practice mode (0 deductions). Medium = standard grading. Hard = live deteriorating vitals + scenario-based curveballs. Toggle Clinical Cues & Hints on if you want coaching prompts."
    },
    {
      screen: "setup",
      selector: ".preview-card",
      title: "4. Incoming Dispatch",
      text: "Read your radio dispatch before heading out, then tap Start Scenario. Your session auto-saves so you can resume anytime."
    },
    {
      screen: "game",
      selector: "#chatLog",
      title: "5. En Route vs. On Scene",
      text: "Questions before greeting the patient are radio info en route. Once you say \"Don't move, I'm with mine rescue...\", you arrive in the ETV with your Kit & AED and the scenario clock starts."
    },
    {
      screen: "game",
      selector: ".status-strip",
      title: "6. Pulse Ox & Live Telemetry",
      text: "Clip on the Digital Pulse Oximeter from the Kit to see live SpO2 and HR here (with trend arrows in Hard Mode), alongside O2 flow, Team size, and Airway alerts."
    },
    {
      screen: "game",
      selector: ".access-bar",
      title: "7. Position, C-Spine & Status",
      text: "Track the patient's current position, whether C-spine is held, your PPE status, and your logged Transport Decision (RTC, Medical Aid, or RTW)."
    },
    {
      screen: "game",
      selector: "#openDrawerBtn",
      title: "8. Clinical Actions Menu (☰)",
      text: "Tap ☰ to browse all 10 clinical categories: PPE, Scene Survey, LOC, Move & Position, Airway/CPR, Assessment, Devices, Bleeding, Patient Questions, and Transport."
    },
    {
      screen: "game",
      selector: "#openKitBtn",
      title: "9. First Aid Kit (OFA 3)",
      text: "Tap Kit to open your OFA 3 trauma kit — oxygen masks, pulse ox, ZOLL AED 3, OPA, suction, dressings, shears, tourniquets, splints, collar, meds, and blankets."
    },
    {
      screen: "game",
      modal: "kit",
      selector: "#kitDrawer .drawer-sheet",
      title: "10. Inside the Kit",
      text: "Items are grouped by use (Oxygen & Airway, Bleeding & Wound Care, Splinting & Spinal, Meds, Blankets). Selecting dressings, shears, tourniquets, or splints opens the Body Map so you choose where to apply them."
    },
    {
      screen: "game",
      modal: "body",
      selector: ".bp-card",
      title: "11. Updating Body Map (Red X)",
      text: "Starts clean with no spoilers. As you find injuries on RBS, Head-to-Toe, or Inspect, a Red X appears on the Front/Back map so you can target bandages, shears, tourniquets, and splints."
    },
    {
      screen: "game",
      selector: "#commandInput",
      title: "12. Quick Search Bar",
      text: "Know what you want? Type any action or kit item (like \"rbs\", \"direct pressure\", \"nrb\", or \"erg\") and tap Go to fire it fast without scrolling menus."
    },
    {
      screen: "game",
      selector: "#gameScreen .header-right-btns",
      title: "13. ERG & Debrief",
      text: "Tap ERG anytime to check the CANUTEC Emergency Response Guidebook & Mine Gases. When finished (or after EMS handover), tap Debrief for your scored checklist and clinical notes."
    },
    {
      screen: "game",
      modal: "o2",
      selector: "#o2DialModal > div, .o2-dial-card, .o2-card",
      title: "14. Oxygen Regulator Dial",
      text: "Use Actions → Devices → Set Oxygen Flow to spin the regulator dial from Off up to 15 LPM. Remember to attach a mask or nasal cannula from the Kit so O2 reaches the patient."
    },
    {
      screen: "game",
      modal: "aed",
      selector: ".zoll-card",
      title: "15. ZOLL AED 3 Console",
      text: "Power on the AED, follow the screen prompts, call Stand Clear before analyzing or shocking, and press the flashing ⚡ Shock button when advised."
    },
    {
      screen: "game",
      selector: "#pillAedQuick",
      title: "16. Quick-Access AED Button",
      text: "Once the AED is powered on, this ⚡ AED button stays right under Debrief so you can jump straight back into the console between CPR rounds and Stand Clear calls without digging back into the Kit."
    }
  ];

  function injectStyles() {
    if (document.getElementById("howToStyles")) return;
    const style = document.createElement("style");
    style.id = "howToStyles";
    style.textContent = `
      .ht-scrim {
        position: fixed;
        background: rgba(7, 11, 20, 0.74);
        backdrop-filter: blur(4px);
        -webkit-backdrop-filter: blur(4px);
        z-index: 9500;
        transition: all 0.22s ease;
      }
      .ht-ring {
        position: fixed;
        z-index: 9501;
        border: 2.5px solid #38bdf8;
        border-radius: 12px;
        box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.25), 0 0 24px rgba(56, 189, 248, 0.55);
        pointer-events: none;
        transition: all 0.22s ease;
      }
      .ht-card {
        position: fixed;
        left: 50%;
        transform: translateX(-50%);
        width: calc(100% - 28px);
        max-width: 400px;
        background: #0f172a;
        border: 1.5px solid #38bdf8;
        border-radius: 16px;
        padding: 14px 16px 12px;
        color: #f8fafc;
        z-index: 9502;
        box-shadow: 0 18px 48px rgba(0, 0, 0, 0.85);
        transition: top 0.22s ease, bottom 0.22s ease;
      }
      .ht-card.pos-bottom {
        bottom: max(14px, env(safe-area-inset-bottom));
        top: auto;
      }
      .ht-card.pos-top {
        top: max(14px, env(safe-area-inset-top));
        bottom: auto;
      }
      .ht-top-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 6px;
      }
      .ht-badge {
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.05em;
        text-transform: uppercase;
        color: #38bdf8;
      }
      .ht-skip {
        background: transparent;
        border: none;
        color: #94a3b8;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        padding: 2px 6px;
      }
      .ht-skip:hover { color: #f8fafc; }
      .ht-title {
        margin: 0 0 6px;
        font-size: 15.5px;
        font-weight: 800;
        color: #ffffff;
      }
      .ht-text {
        margin: 0 0 12px;
        font-size: 13px;
        line-height: 1.45;
        color: #cbd5e1;
      }
      .ht-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .ht-dots {
        display: flex;
        gap: 4px;
        flex-wrap: wrap;
        max-width: 150px;
      }
      .ht-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #334155;
      }
      .ht-dot.active {
        background: #38bdf8;
        transform: scale(1.25);
      }
      .ht-btns {
        display: flex;
        gap: 8px;
      }
      .ht-btn {
        border: 1px solid #334155;
        background: #1e293b;
        color: #f8fafc;
        border-radius: 9px;
        padding: 8px 14px;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
      }
      .ht-btn.primary {
        background: #0284c7;
        border-color: #38bdf8;
        color: #ffffff;
      }
      .ht-btn:disabled {
        opacity: 0.4;
        cursor: default;
      }
    `;
    document.head.appendChild(style);
  }

  function ensureOverlay() {
    if (document.getElementById("htRoot")) return;
    injectStyles();
    const root = document.createElement("div");
    root.id = "htRoot";
    root.innerHTML = `
      <div id="htTop" class="ht-scrim"></div>
      <div id="htBottom" class="ht-scrim"></div>
      <div id="htLeft" class="ht-scrim"></div>
      <div id="htRight" class="ht-scrim"></div>
      <div id="htRing" class="ht-ring"></div>
      <div id="htCard" class="ht-card pos-bottom" role="dialog" aria-modal="true">
        <div class="ht-top-bar">
          <span id="htBadge" class="ht-badge">Step 1 of 16</span>
          <button id="htSkipBtn" class="ht-skip" type="button">Close &times;</button>
        </div>
        <h3 id="htTitle" class="ht-title"></h3>
        <p id="htText" class="ht-text"></p>
        <div class="ht-footer">
          <div id="htDots" class="ht-dots"></div>
          <div class="ht-btns">
            <button id="htPrevBtn" class="ht-btn" type="button">Back</button>
            <button id="htNextBtn" class="ht-btn primary" type="button">Next</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(root);

    document.getElementById("htSkipBtn").addEventListener("click", closeHowTo);
    document.getElementById("htPrevBtn").addEventListener("click", () => {
      if (stepIdx > 0) { stepIdx -= 1; showStep(); }
    });
    document.getElementById("htNextBtn").addEventListener("click", () => {
      if (stepIdx < STEPS.length - 1) { stepIdx += 1; showStep(); }
      else closeHowTo();
    });
  }

  function closeAllDemoModals() {
    if (typeof OFA.closeO2Dial === "function") OFA.closeO2Dial();
    if (typeof OFA.closeAedConsole === "function") OFA.closeAedConsole();
    if (typeof OFA.closeBodyPicker === "function") OFA.closeBodyPicker();
    if (typeof OFA.closeDrawer === "function") OFA.closeDrawer();
    if (typeof OFA.closeKitDrawer === "function") OFA.closeKitDrawer();
  }

  function setupDemoGameState() {
    const sc = (window.SCENARIOS && window.SCENARIOS[1]) || (window.SCENARIOS && window.SCENARIOS[0]);
    if (!sc) return;
    OFA.state = {
      scenarioId: sc.id,
      difficulty: "medium",
      hintsEnabled: false,
      turn: 3,
      contactTurns: 2,
      kitAvailable: true,
      dynamicArrest: false,
      position: "supine",
      teamCount: 3,
      emsEta: 30,
      o2TankOpen: true,
      o2Flow: "15 LPM",
      o2Device: "nrb",
      pulseOxAttached: true,
      aedPoweredOn: true,
      aedPhase: "awaiting_clear_analyze",
      aedShocksDelivered: 0,
      aedStartTime: Date.now() - 45000,
      kitCounts: OFA.buildInitialKitCounts ? OFA.buildInitialKitCounts() : {},
      kitApplied: {},
      liveVitals: {
        hr: 118,
        spo2: 94,
        rr: 22,
        bp: "108/70",
        skin: "Pale, cool, clammy",
        hrTrend: "down",
        spo2Trend: "up"
      },
      flags: {
        ppeMedical: true,
        introConsent: true,
        cSpineHeld: false,
        exposed: true,
        exposedZones: ["right_arm"],
        discoveredZones: ["right_arm"],
        transportDecision: "load_and_go"
      },
      messages: [
        { sender: "Dispatch", text: sc.dispatch, type: "dispatch" },
        { sender: "You", text: "Don't move, I'm with mine rescue trained in first aid, may I help you?", type: "user" },
        { sender: "Team", text: "You arrive on scene in the ETV with your First Aid Kit and ZOLL AED 3 and approach the patient.", type: "team" },
        { sender: "Observation", text: "Rapid Body Search (RBS): Bright red pulsing blood soaking through the right forearm coverall sleeve.", type: "observation" }
      ]
    };
  }

  function resolveTarget(step) {
    let target = document.querySelector(step.selector);
    if (!target && step.modal) {
      target = document.querySelector(".modal-backdrop:not(.hidden) > div");
    }
    if (target && step.expandParent) {
      const parent = target.closest(step.expandParent);
      if (parent) target = parent;
    }
    return target;
  }

  function positionSpotlight(targetEl, step) {
    const topEl = document.getElementById("htTop");
    const botEl = document.getElementById("htBottom");
    const leftEl = document.getElementById("htLeft");
    const rightEl = document.getElementById("htRight");
    const ringEl = document.getElementById("htRing");
    const cardEl = document.getElementById("htCard");
    if (!topEl || !cardEl) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;

    if (!targetEl) {
      topEl.style.cssText = "top:0;left:0;width:100vw;height:100vh;";
      botEl.style.cssText = "display:none;";
      leftEl.style.cssText = "display:none;";
      rightEl.style.cssText = "display:none;";
      ringEl.style.display = "none";
      cardEl.className = "ht-card pos-bottom";
      return;
    }

    const r = targetEl.getBoundingClientRect();
    const pad = 6;
    const top = Math.max(0, r.top - pad);
    const left = Math.max(0, r.left - pad);
    const right = Math.min(vw, r.right + pad);
    const bottom = Math.min(vh, r.bottom + pad);
    const w = Math.max(0, right - left);
    const h = Math.max(0, bottom - top);

    topEl.style.cssText = "top:0;left:0;width:100vw;height:" + top + "px;";
    botEl.style.cssText = "top:" + bottom + "px;left:0;width:100vw;height:" + Math.max(0, vh - bottom) + "px;";
    leftEl.style.cssText = "top:" + top + "px;left:0;width:" + left + "px;height:" + h + "px;";
    rightEl.style.cssText = "top:" + top + "px;left:" + right + "px;width:" + Math.max(0, vw - right) + "px;height:" + h + "px;";

    ringEl.style.display = "block";
    ringEl.style.top = top + "px";
    ringEl.style.left = left + "px";
    ringEl.style.width = w + "px";
    ringEl.style.height = h + "px";

    // Place card on opposite half of screen; for Kit drawer (bottom sheet), put card at top
    const centerY = (top + bottom) / 2;
    if (step && step.modal === "kit") {
      cardEl.className = "ht-card pos-top";
    } else if (centerY > vh * 0.52) {
      cardEl.className = "ht-card pos-top";
    } else {
      cardEl.className = "ht-card pos-bottom";
    }
  }

  function showStep() {
    if (!active) return;
    const step = STEPS[stepIdx];
    closeAllDemoModals();

    const setupScreen = document.getElementById("setupScreen");
    const gameScreen = document.getElementById("gameScreen");

    if (step.screen === "setup") {
      gameScreen.classList.remove("active");
      setupScreen.classList.add("active");
    } else {
      setupScreen.classList.remove("active");
      gameScreen.classList.add("active");
      setupDemoGameState();
      if (typeof OFA.renderAllMessages === "function") OFA.renderAllMessages();
      if (typeof OFA.updateGameHeader === "function") OFA.updateGameHeader();
    }

    if (step.modal === "kit" && typeof OFA.openKitDrawer === "function") {
      OFA.openKitDrawer();
    } else if (step.modal === "o2" && typeof OFA.openO2Dial === "function") {
      OFA.openO2Dial();
    } else if (step.modal === "aed" && typeof OFA.openAedConsole === "function") {
      OFA.openAedConsole();
    } else if (step.modal === "body" && typeof OFA.openBodyPicker === "function") {
      OFA.openBodyPicker({
        title: "Updating Body Map (Preview)",
        subtitle: "Red X marks findings discovered on RBS / Head-to-Toe",
        respectPosition: true,
        onSelect: () => {}
      });
    }

    document.getElementById("htBadge").textContent = "Step " + (stepIdx + 1) + " of " + STEPS.length;
    document.getElementById("htTitle").textContent = step.title;
    document.getElementById("htText").textContent = step.text;
    document.getElementById("htPrevBtn").disabled = (stepIdx === 0);
    document.getElementById("htNextBtn").textContent = (stepIdx === STEPS.length - 1) ? "Finish" : "Next";

    const dotsEl = document.getElementById("htDots");
    dotsEl.innerHTML = STEPS.map((_, i) => '<span class="ht-dot' + (i === stepIdx ? " active" : "") + '"></span>').join("");

    setTimeout(() => {
      const target = resolveTarget(step);
      if (target && typeof target.scrollIntoView === "function" && !step.modal) {
        target.scrollIntoView({ block: "center", behavior: "instant" });
      }
      setTimeout(() => positionSpotlight(target, step), 70);
    }, 70);
  }

  function openHowTo() {
    if (active) return;
    active = true;
    stepIdx = 0;
    savedState = OFA.state;
    wasOnGameScreen = document.getElementById("gameScreen").classList.contains("active");

    ensureOverlay();
    document.getElementById("htRoot").style.display = "block";

    resizeHandler = () => {
      if (!active) return;
      const step = STEPS[stepIdx];
      positionSpotlight(resolveTarget(step), step);
    };
    window.addEventListener("resize", resizeHandler);
    showStep();
  }

  function closeHowTo() {
    if (!active) return;
    active = false;
    closeAllDemoModals();

    const root = document.getElementById("htRoot");
    if (root) root.style.display = "none";
    if (resizeHandler) {
      window.removeEventListener("resize", resizeHandler);
      resizeHandler = null;
    }

    OFA.state = savedState;
    const setupScreen = document.getElementById("setupScreen");
    const gameScreen = document.getElementById("gameScreen");
    if (wasOnGameScreen && OFA.state) {
      setupScreen.classList.remove("active");
      gameScreen.classList.add("active");
      if (typeof OFA.renderAllMessages === "function") OFA.renderAllMessages();
      if (typeof OFA.updateGameHeader === "function") OFA.updateGameHeader();
    } else {
      gameScreen.classList.remove("active");
      setupScreen.classList.add("active");
    }
  }

  function bindHowToButton() {
    const btn = document.getElementById("menuHowToBtn");
    if (btn && !btn._htBound) {
      btn._htBound = true;
      btn.addEventListener("click", openHowTo);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindHowToButton);
  } else {
    bindHowToButton();
  }

  OFA.openHowTo = openHowTo;
  OFA.closeHowTo = closeHowTo;
})(window.OFA = window.OFA || {});
