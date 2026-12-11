// WorkSafeBC OFA & Mine Rescue — Click-Style Oxygen Regulator Scroll Wheel (o2dial.js)
(function (OFA) {
  "use strict";

  const O2_STEPS = [0, 0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 15];
  const ITEM_H = 48;
  let currentIdx = 0;
  let scrollTimer = null;

  function formatStep(val) {
    if (val === 0) return "0";
    if (val === 0.5 || val === 1.5) return val.toFixed(1);
    return String(val);
  }

  function injectStyles() {
    if (document.getElementById("o2DialStyles")) return;
    const style = document.createElement("style");
    style.id = "o2DialStyles";
    style.textContent = `
      .o2-modal-card {
        width: 100%;
        max-width: 340px;
        background: linear-gradient(180deg, #1e242c 0%, #151a21 100%);
        border: 1px solid #334155;
        border-radius: 16px;
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.75);
        overflow: hidden;
        color: #f1f5f9;
      }
      .o2-modal-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 14px 16px 10px;
        border-bottom: 1px solid #293241;
        background: rgba(15, 23, 42, 0.5);
      }
      .o2-modal-title {
        font-size: 0.92rem;
        font-weight: 800;
        letter-spacing: 0.06em;
        color: #f8fafc;
        margin: 0;
      }
      .o2-modal-sub {
        font-size: 0.72rem;
        color: #94a3b8;
        letter-spacing: 0.04em;
        margin-top: 2px;
      }
      .o2-body {
        padding: 18px 16px 16px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 16px;
      }
      .o2-rig {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 14px;
        width: 100%;
      }
      .o2-badge {
        font-size: 1.5rem;
        font-weight: 800;
        color: #4ade80;
        text-shadow: 0 0 12px rgba(74, 222, 128, 0.35);
        min-width: 36px;
        text-align: center;
        user-select: none;
      }
      .o2-badge sub {
        font-size: 0.65em;
      }
      .o2-wheel-shell {
        position: relative;
        width: 138px;
        height: 240px;
        border-radius: 14px;
        background: linear-gradient(90deg, #0f1318 0%, #272f3a 16%, #141920 30%, #141920 70%, #272f3a 84%, #0f1318 100%);
        border: 1px solid #3b4656;
        box-shadow: inset 0 12px 24px rgba(0, 0, 0, 0.85), inset 0 -12px 24px rgba(0, 0, 0, 0.85), 0 6px 18px rgba(0, 0, 0, 0.45);
        overflow: hidden;
      }
      .o2-knurl-left, .o2-knurl-right {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 18px;
        pointer-events: none;
        z-index: 3;
        background: repeating-linear-gradient(
          to bottom,
          rgba(255,255,255,0.14) 0px,
          rgba(255,255,255,0.14) 2px,
          rgba(0,0,0,0.65) 2px,
          rgba(0,0,0,0.65) 5px
        );
      }
      .o2-knurl-left { left: 0; border-right: 1px solid rgba(255,255,255,0.08); }
      .o2-knurl-right { right: 0; border-left: 1px solid rgba(255,255,255,0.08); }
      .o2-window-frame {
        position: absolute;
        left: 6px;
        right: 6px;
        top: 50%;
        height: 54px;
        transform: translateY(-50%);
        border-radius: 10px;
        border: 2px solid #64748b;
        background: linear-gradient(180deg, rgba(74,222,128,0.10) 0%, rgba(15,23,42,0.12) 50%, rgba(74,222,128,0.10) 100%);
        box-shadow: 0 0 14px rgba(74, 222, 128, 0.22), inset 0 0 8px rgba(74, 222, 128, 0.25);
        pointer-events: none;
        z-index: 4;
      }
      .o2-window-frame::before, .o2-window-frame::after {
        content: "";
        position: absolute;
        top: 50%;
        width: 14px;
        height: 2px;
        background: #4ade80;
        box-shadow: 0 0 6px #4ade80;
        transform: translateY(-50%);
      }
      .o2-window-frame::before { left: 6px; }
      .o2-window-frame::after { right: 6px; }
      .o2-wheel-list {
        height: 100%;
        overflow-y: auto;
        scroll-snap-type: y mandatory;
        -webkit-overflow-scrolling: touch;
        scrollbar-width: none;
        padding: 96px 0;
        box-sizing: border-box;
      }
      .o2-wheel-list::-webkit-scrollbar { display: none; }
      .o2-wheel-item {
        height: 48px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        scroll-snap-align: center;
        font-size: 1.25rem;
        font-weight: 700;
        color: #64748b;
        cursor: pointer;
        user-select: none;
        transition: color 0.12s, transform 0.12s;
      }
      .o2-wheel-item.active {
        color: #f8fafc;
        font-size: 1.45rem;
        text-shadow: 0 0 10px rgba(74, 222, 128, 0.45);
      }
      .o2-wheel-item .o2-unit {
        display: none;
        font-size: 0.62rem;
        font-weight: 700;
        letter-spacing: 0.1em;
        color: #86efac;
        margin-top: -2px;
      }
      .o2-wheel-item.active .o2-unit {
        display: block;
      }
      .o2-nudge-col {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        height: 220px;
      }
      .o2-nudge-btn {
        width: 30px;
        height: 30px;
        border-radius: 8px;
        border: 1px solid #334155;
        background: #1e293b;
        color: #cbd5e1;
        font-size: 0.85rem;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .o2-nudge-btn:active { background: #334155; }
      .o2-scale {
        display: flex;
        flex-direction: column;
        gap: 2px;
        font-size: 0.68rem;
        color: #64748b;
        user-select: none;
      }
      .o2-scale-dot {
        padding: 1px 5px;
        border-radius: 4px;
        cursor: pointer;
        text-align: left;
      }
      .o2-scale-dot.active {
        color: #4ade80;
        font-weight: 800;
        background: rgba(74, 222, 128, 0.14);
      }
      .o2-confirm-btn {
        width: 100%;
        padding: 12px 16px;
        border: none;
        border-radius: 10px;
        background: linear-gradient(180deg, #22c55e 0%, #15803d 100%);
        color: #ffffff;
        font-size: 0.95rem;
        font-weight: 800;
        letter-spacing: 0.04em;
        cursor: pointer;
        box-shadow: 0 4px 14px rgba(34, 197, 94, 0.35);
      }
      .o2-confirm-btn:active {
        transform: scale(0.98);
      }
    `;
    document.head.appendChild(style);
  }

  function ensureModal() {
    injectStyles();
    let backdrop = document.getElementById("o2DialModal");
    if (backdrop) return backdrop;

    backdrop = document.createElement("div");
    backdrop.id = "o2DialModal";
    backdrop.className = "modal-backdrop hidden";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-label", "Set Oxygen Flow Rate");

    backdrop.innerHTML =
      '<div class="o2-modal-card">' +
        '<div class="o2-modal-header">' +
          '<div>' +
            '<h3 class="o2-modal-title">SET OXYGEN FLOW RATE</h3>' +
            '<div class="o2-modal-sub">0 &ndash; 15 LPM &bull; CLICK-STYLE REGULATOR</div>' +
          '</div>' +
          '<button id="o2DialCloseBtn" class="icon-btn icon-btn-sm" type="button" aria-label="Close">&times;</button>' +
        '</div>' +
        '<div class="o2-body">' +
          '<div class="o2-rig">' +
            '<div class="o2-badge">O<sub>2</sub></div>' +
            '<div class="o2-wheel-shell">' +
              '<div class="o2-knurl-left"></div>' +
              '<div class="o2-knurl-right"></div>' +
              '<div class="o2-window-frame"></div>' +
              '<div id="o2WheelList" class="o2-wheel-list"></div>' +
            '</div>' +
            '<div class="o2-nudge-col">' +
              '<button id="o2UpBtn" class="o2-nudge-btn" type="button" aria-label="Decrease flow">&#x25B2;</button>' +
              '<div id="o2ScaleList" class="o2-scale"></div>' +
              '<button id="o2DownBtn" class="o2-nudge-btn" type="button" aria-label="Increase flow">&#x25BC;</button>' +
            '</div>' +
          '</div>' +
          '<button id="o2ConfirmBtn" class="o2-confirm-btn" type="button">&#x2713; CONFIRM: OFF (0 LPM)</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(backdrop);

    const list = document.getElementById("o2WheelList");
    const scale = document.getElementById("o2ScaleList");

    O2_STEPS.forEach((val, idx) => {
      const item = document.createElement("div");
      item.className = "o2-wheel-item";
      item.dataset.idx = String(idx);
      item.innerHTML = '<span>' + formatStep(val) + '</span><span class="o2-unit">' + (val === 0 ? "OFF" : "LPM") + '</span>';
      item.addEventListener("click", () => selectIndex(idx, true));
      list.appendChild(item);

      const dot = document.createElement("div");
      dot.className = "o2-scale-dot";
      dot.dataset.idx = String(idx);
      dot.textContent = "• " + formatStep(val);
      dot.addEventListener("click", () => selectIndex(idx, true));
      scale.appendChild(dot);
    });

    list.addEventListener("scroll", () => {
      const idx = Math.max(0, Math.min(O2_STEPS.length - 1, Math.round(list.scrollTop / ITEM_H)));
      if (idx !== currentIdx) {
        currentIdx = idx;
        syncHighlight();
      }
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        list.scrollTo({ top: currentIdx * ITEM_H, behavior: "smooth" });
      }, 90);
    });

    document.getElementById("o2UpBtn").addEventListener("click", () => selectIndex(Math.max(0, currentIdx - 1), true));
    document.getElementById("o2DownBtn").addEventListener("click", () => selectIndex(Math.min(O2_STEPS.length - 1, currentIdx + 1), true));
    document.getElementById("o2DialCloseBtn").addEventListener("click", closeO2Dial);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeO2Dial();
    });
    document.getElementById("o2ConfirmBtn").addEventListener("click", () => {
      const val = O2_STEPS[currentIdx];
      closeO2Dial();
      if (typeof OFA.applyO2Flow === "function") {
        OFA.applyO2Flow(val);
      }
    });

    return backdrop;
  }

  function syncHighlight() {
    const val = O2_STEPS[currentIdx];
    document.querySelectorAll("#o2WheelList .o2-wheel-item").forEach((el, i) => {
      el.classList.toggle("active", i === currentIdx);
    });
    document.querySelectorAll("#o2ScaleList .o2-scale-dot").forEach((el, i) => {
      el.classList.toggle("active", i === currentIdx);
    });
    const btn = document.getElementById("o2ConfirmBtn");
    if (btn) {
      btn.innerHTML = val === 0
        ? "&#x2713; CONFIRM: OFF (0 LPM)"
        : "&#x2713; CONFIRM: " + formatStep(val) + " LPM";
    }
  }

  function selectIndex(idx, smooth) {
    currentIdx = Math.max(0, Math.min(O2_STEPS.length - 1, idx));
    syncHighlight();
    const list = document.getElementById("o2WheelList");
    if (list) {
      list.scrollTo({ top: currentIdx * ITEM_H, behavior: smooth ? "smooth" : "auto" });
    }
  }

  function openO2Dial() {
    const backdrop = ensureModal();
    const state = OFA.state;
    let startVal = 0;
    if (state && state.o2Flow && state.o2Flow !== "Off") {
      const parsed = parseFloat(state.o2Flow);
      if (!isNaN(parsed)) startVal = parsed;
    }
    let idx = O2_STEPS.indexOf(startVal);
    if (idx < 0) idx = 0;

    backdrop.classList.remove("hidden");
    requestAnimationFrame(() => selectIndex(idx, false));
  }

  function closeO2Dial() {
    const backdrop = document.getElementById("o2DialModal");
    if (backdrop) backdrop.classList.add("hidden");
  }

  OFA.openO2Dial = openO2Dial;
  OFA.closeO2Dial = closeO2Dial;
})(window.OFA = window.OFA || {});
