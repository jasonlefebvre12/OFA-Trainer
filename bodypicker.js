// WorkSafeBC OFA & Mine Rescue — Interactive Front/Back Body Map, Red X Injury Markers & Bandage Sub-Menu (bodypicker.js)
(function (OFA) {
  "use strict";

  const ZONES = [
    { id: "head",       label: "Head & Face",      short: "Head",     inspectKey: "head",    side: "front", fx: 80,  fy: 24,  bx: 80,  by: 24  },
    { id: "neck",       label: "Neck",             short: "Neck",     inspectKey: "neck",    side: "front", fx: 80,  fy: 51,  bx: 80,  by: 51  },
    { id: "chest",      label: "Chest",            short: "Chest",    inspectKey: "chest",   side: "front", fx: 80,  fy: 82,  bx: null,by: null},
    { id: "abdomen",    label: "Abdomen & Pelvis", short: "Abdomen",  inspectKey: "abdomen", side: "front", fx: 80,  fy: 127, bx: null,by: null},
    { id: "back",       label: "Back & Spine",     short: "Back",     inspectKey: "back",    side: "back",  fx: null,fy: null,bx: 80,  by: 104 },
    { id: "right_arm",  label: "Right Arm",        short: "R Arm",    inspectKey: "arms",    side: "both",  fx: 34,  fy: 112, bx: 126, by: 112 },
    { id: "left_arm",   label: "Left Arm",         short: "L Arm",    inspectKey: "arms",    side: "both",  fx: 126, fy: 112, bx: 34,  by: 112 },
    { id: "right_leg",  label: "Right Leg",        short: "R Leg",    inspectKey: "legs",    side: "both",  fx: 66,  fy: 194, bx: 94,  by: 194 },
    { id: "left_leg",   label: "Left Leg",         short: "L Leg",    inspectKey: "legs",    side: "both",  fx: 94,  fy: 194, bx: 66,  by: 194 },
    { id: "right_foot", label: "Right Foot",       short: "R Foot",   inspectKey: "legs",    side: "both",  fx: 64,  fy: 250, bx: 96,  by: 250 },
    { id: "left_foot",  label: "Left Foot",        short: "L Foot",   inspectKey: "legs",    side: "both",  fx: 96,  fy: 250, bx: 64,  by: 250 }
  ];

  const BOTH_LEGS_ZONE = {
    id: "both_legs",
    label: "Both Legs / Feet",
    short: "Both Legs",
    inspectKey: "legs",
    side: "both"
  };

  const BANDAGE_MODES = [
    { id: "direct_pressure", label: "Apply direct pressure",       sub: "Hold firm pressure over bleeding site" },
    { id: "bandage",         label: "Bandage / dress wound",       sub: "Clean dressing over laceration or scrape" },
    { id: "cover",           label: "Cover area",                  sub: "Protect exposed tissue or injury site" },
    { id: "wet_burn",        label: "Wet & apply (burns)",         sub: "Moist sterile dressing for thermal burns" },
    { id: "open_chest",      label: "Cover open chest wound",      sub: "Non-occlusive dressing (3-sided / vented)" },
    { id: "pack_impaled",    label: "Pack around impaled object",  sub: "Bulk dressings around base without pressing object" }
  ];

  const INJURY_RE = /\b(bleed|bleeding|blood|burn|burned|charred|scald|lacerat|cut|gash|wound|fractur|broken|deform|swell|swollen|impaled|rebar|rod|crush|crushed|amputat|severed|bruis|contus|tender|pain|ooz|oozing|sucking|flail|puncture|avuls|sprain|dislocat|acid|chemical|blister|sting|hive|rash|frostbite|abrasion|scrape|hematoma|crepitus|rigid|guarding|entry|exit)\w*/i;
  const NEGATIVE_ONLY_RE = /^(no |none|normal|clear|intact|unremarkable|symmetrical|soft|flat|nontender|non-tender)/i;

  let activeCallback = null;

  function markDiscoveredZone(zoneId) {
    const state = OFA.state;
    if (!state || !state.flags || !zoneId) return;
    if (!Array.isArray(state.flags.discoveredZones)) state.flags.discoveredZones = [];
    if (!state.flags.discoveredZones.includes(zoneId)) {
      state.flags.discoveredZones.push(zoneId);
    }
  }

  function hasInjurySignal(text) {
    if (!text) return false;
    const t = String(text).trim();
    // Strip phrases like "no active bleeding", "no external bleeding", "no obvious deformities"
    const cleaned = t.replace(/\bno\s+(?:major\s+|active\s+|external\s+|obvious\s+|visible\s+|other\s+)?(?:bleeding|blood|deformities|injuries|wounds|burns|bruising|swelling|tenderness|trauma)\b/gi, "");
    if (!INJURY_RE.test(cleaned)) return false;
    if (NEGATIVE_ONLY_RE.test(cleaned) && cleaned.length < 48) return false;
    return true;
  }

  function recordFindingsFromText(text, fallbackInspectKey) {
    if (!text || !hasInjurySignal(text)) return;
    const lower = String(text).toLowerCase();
    const matched = [];

    // Side-specific extremities
    if (/\bright\s+(?:arm|forearm|wrist|hand|palm|finger|elbow|shoulder|bicep)/i.test(lower)) matched.push("right_arm");
    if (/\bleft\s+(?:arm|forearm|wrist|hand|palm|finger|elbow|shoulder|bicep)/i.test(lower)) matched.push("left_arm");
    if (/\bright\s+(?:leg|thigh|calf|knee|shin|femur|tibia)/i.test(lower)) matched.push("right_leg");
    if (/\bleft\s+(?:leg|thigh|calf|knee|shin|femur|tibia)/i.test(lower)) matched.push("left_leg");
    if (/\bright\s+(?:foot|ankle|heel|toe)/i.test(lower)) matched.push("right_foot");
    if (/\bleft\s+(?:foot|ankle|heel|toe)/i.test(lower)) matched.push("left_foot");

    // Torso / head / neck / back
    if (/\b(?:head|face|facial|scalp|forehead|eye|eyes|ear|nose|jaw|cheek|chin)\b/i.test(lower)) matched.push("head");
    if (/\b(?:neck|cervical|throat|trachea)\b/i.test(lower)) matched.push("neck");
    if (/\b(?:chest|rib|ribs|sternum|thorax|clavicle|collarbone|pneumo)\b/i.test(lower)) matched.push("chest");
    if (/\b(?:abdomen|abdominal|stomach|belly|pelvis|pelvic|hip|groin|flank)\b/i.test(lower)) matched.push("abdomen");
    if (/\b(?:back|spine|spinal|lumbar|thoracic|scapula|shoulder blade)\b/i.test(lower)) matched.push("back");

    // Unsided arm/leg/foot fallback
    if (!matched.length && fallbackInspectKey) {
      if (fallbackInspectKey === "arms") {
        matched.push("right_arm", "left_arm");
      } else if (fallbackInspectKey === "legs") {
        matched.push("right_leg", "left_leg");
      } else {
        matched.push(fallbackInspectKey);
      }
    }

    matched.forEach(markDiscoveredZone);
  }

  function injectStyles() {
    if (document.getElementById("bodyPickerStyles")) return;
    const style = document.createElement("style");
    style.id = "bodyPickerStyles";
    style.textContent = `
      .bp-card {
        width: 100%;
        max-width: 420px;
        background: #0f172a;
        border: 1px solid #334155;
        border-radius: 18px;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.85);
        overflow: hidden;
        color: #f8fafc;
        display: flex;
        flex-direction: column;
        max-height: 92vh;
      }
      .bp-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 16px;
        border-bottom: 1px solid #1e293b;
        background: #131c31;
      }
      .bp-title {
        margin: 0;
        font-size: 15px;
        font-weight: 800;
        color: #f8fafc;
      }
      .bp-sub {
        font-size: 11.5px;
        color: #94a3b8;
        margin-top: 2px;
      }
      .bp-body {
        padding: 12px 14px 14px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .bp-legend {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        font-size: 11px;
        font-weight: 700;
        color: #fca5a5;
        background: rgba(239, 68, 68, 0.12);
        border: 1px solid rgba(239, 68, 68, 0.35);
        border-radius: 8px;
        padding: 5px 10px;
      }
      .bp-svg-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }
      .bp-view-box {
        background: #131c31;
        border: 1px solid #26334d;
        border-radius: 12px;
        padding: 8px 6px 6px;
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
      }
      .bp-view-box.dimmed {
        opacity: 0.45;
      }
      .bp-view-hdr {
        width: 100%;
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 10.5px;
        font-weight: 800;
        letter-spacing: 0.06em;
        color: #94a3b8;
        padding: 0 6px 4px;
        text-transform: uppercase;
      }
      .bp-view-hdr .bp-side-tag {
        color: #38bdf8;
        font-weight: 900;
      }
      .bp-dim-badge {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(15, 23, 42, 0.9);
        border: 1px solid #475569;
        color: #fbbf24;
        font-size: 10.5px;
        font-weight: 800;
        padding: 4px 8px;
        border-radius: 8px;
        text-align: center;
        pointer-events: none;
        white-space: nowrap;
      }
      .bp-svg {
        width: 100%;
        max-width: 150px;
        height: 235px;
        display: block;
      }
      .bp-zone {
        fill: #1e293b;
        stroke: #64748b;
        stroke-width: 1.6;
        cursor: pointer;
        transition: fill 0.12s, stroke 0.12s;
      }
      .bp-zone.injured {
        fill: rgba(239, 68, 68, 0.22);
        stroke: #ef4444;
        stroke-width: 2;
      }
      .bp-zone:hover, .bp-zone:active {
        fill: rgba(56, 189, 248, 0.35);
        stroke: #38bdf8;
        stroke-width: 2.2;
      }
      .bp-zone-lbl {
        fill: #cbd5e1;
        font-size: 8.5px;
        font-weight: 700;
        text-anchor: middle;
        pointer-events: none;
        user-select: none;
      }
      .bp-red-x {
        pointer-events: none;
      }
      .bp-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        justify-content: center;
      }
      .bp-chip {
        background: #1e293b;
        border: 1px solid #334155;
        color: #e2e8f0;
        border-radius: 8px;
        padding: 7px 10px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
      }
      .bp-chip.injured {
        background: rgba(239, 68, 68, 0.18);
        border-color: #ef4444;
        color: #fecaca;
      }
      .bp-chip:active, .bp-chip:hover {
        background: #0284c7;
        border-color: #38bdf8;
        color: #ffffff;
      }
      .bp-chip.accent {
        background: rgba(2, 132, 199, 0.22);
        border-color: #38bdf8;
        color: #7dd3fc;
      }
      .bp-mode-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .bp-mode-btn {
        text-align: left;
        background: #1e293b;
        border: 1px solid #334155;
        border-radius: 11px;
        padding: 11px 13px;
        color: #f8fafc;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .bp-mode-btn:hover, .bp-mode-btn:active {
        background: #0284c7;
        border-color: #38bdf8;
      }
      .bp-mode-name {
        font-size: 13.5px;
        font-weight: 800;
      }
      .bp-mode-sub {
        font-size: 11.5px;
        color: #94a3b8;
      }
      .bp-mode-btn:hover .bp-mode-sub {
        color: #e0f2fe;
      }
    `;
    document.head.appendChild(style);
  }

  function buildRedXMarkers(view, discovered) {
    if (!discovered || !discovered.length) return "";
    return discovered.map((zId) => {
      const z = ZONES.find((item) => item.id === zId);
      if (!z) return "";
      const x = view === "front" ? z.fx : z.bx;
      const y = view === "front" ? z.fy : z.by;
      if (x === null || y === null) return "";
      return (
        '<g class="bp-red-x" transform="translate(' + x + ',' + y + ')">' +
        '<line x1="-8" y1="-8" x2="8" y2="8" stroke="#0f172a" stroke-width="5.5" stroke-linecap="round"/>' +
        '<line x1="8" y1="-8" x2="-8" y2="8" stroke="#0f172a" stroke-width="5.5" stroke-linecap="round"/>' +
        '<line x1="-7" y1="-7" x2="7" y2="7" stroke="#ef4444" stroke-width="3.2" stroke-linecap="round"/>' +
        '<line x1="7" y1="-7" x2="-7" y2="7" stroke="#ef4444" stroke-width="3.2" stroke-linecap="round"/>' +
        '</g>'
      );
    }).join("");
  }

  function zoneCls(zId, discovered) {
    return "bp-zone" + (discovered.includes(zId) ? " injured" : "");
  }

  function buildFrontSvg(discovered) {
    return `
      <svg class="bp-svg" viewBox="0 0 160 270" role="img" aria-label="Front of patient">
        <ellipse class="${zoneCls("head", discovered)}" data-zone="head" cx="80" cy="24" rx="18" ry="20"/>
        <text class="bp-zone-lbl" x="80" y="27">HEAD</text>
        <rect class="${zoneCls("neck", discovered)}" data-zone="neck" x="69" y="44" width="22" height="14" rx="4"/>
        <path class="${zoneCls("chest", discovered)}" data-zone="chest" d="M52,58 L108,58 L105,104 L55,104 Z"/>
        <text class="bp-zone-lbl" x="80" y="84">CHEST</text>
        <path class="${zoneCls("abdomen", discovered)}" data-zone="abdomen" d="M55,104 L105,104 L107,150 L53,150 Z"/>
        <text class="bp-zone-lbl" x="80" y="130">ABD</text>
        <path class="${zoneCls("right_arm", discovered)}" data-zone="right_arm" d="M52,60 L36,64 L22,126 L18,154 L32,156 L38,128 L50,86 Z"/>
        <text class="bp-zone-lbl" x="33" y="114">R</text>
        <path class="${zoneCls("left_arm", discovered)}" data-zone="left_arm" d="M108,60 L124,64 L138,126 L142,154 L128,156 L122,128 L110,86 Z"/>
        <text class="bp-zone-lbl" x="127" y="114">L</text>
        <path class="${zoneCls("right_leg", discovered)}" data-zone="right_leg" d="M54,150 L78,150 L75,238 L58,238 Z"/>
        <text class="bp-zone-lbl" x="66" y="198">R</text>
        <path class="${zoneCls("left_leg", discovered)}" data-zone="left_leg" d="M82,150 L106,150 L102,238 L85,238 Z"/>
        <text class="bp-zone-lbl" x="94" y="198">L</text>
        <path class="${zoneCls("right_foot", discovered)}" data-zone="right_foot" d="M56,238 L76,238 L76,260 L50,260 Z"/>
        <path class="${zoneCls("left_foot", discovered)}" data-zone="left_foot" d="M84,238 L104,238 L110,260 L84,260 Z"/>
        ${buildRedXMarkers("front", discovered)}
      </svg>
    `;
  }

  function buildBackSvg(discovered) {
    return `
      <svg class="bp-svg" viewBox="0 0 160 270" role="img" aria-label="Back of patient">
        <ellipse class="${zoneCls("head", discovered)}" data-zone="head" cx="80" cy="24" rx="18" ry="20"/>
        <text class="bp-zone-lbl" x="80" y="27">HEAD</text>
        <rect class="${zoneCls("neck", discovered)}" data-zone="neck" x="69" y="44" width="22" height="14" rx="4"/>
        <path class="${zoneCls("back", discovered)}" data-zone="back" d="M52,58 L108,58 L106,150 L54,150 Z"/>
        <text class="bp-zone-lbl" x="80" y="106">BACK</text>
        <path class="${zoneCls("left_arm", discovered)}" data-zone="left_arm" d="M52,60 L36,64 L22,126 L18,154 L32,156 L38,128 L50,86 Z"/>
        <text class="bp-zone-lbl" x="33" y="114">L</text>
        <path class="${zoneCls("right_arm", discovered)}" data-zone="right_arm" d="M108,60 L124,64 L138,126 L142,154 L128,156 L122,128 L110,86 Z"/>
        <text class="bp-zone-lbl" x="127" y="114">R</text>
        <path class="${zoneCls("left_leg", discovered)}" data-zone="left_leg" d="M54,150 L78,150 L75,238 L58,238 Z"/>
        <text class="bp-zone-lbl" x="66" y="198">L</text>
        <path class="${zoneCls("right_leg", discovered)}" data-zone="right_leg" d="M82,150 L106,150 L102,238 L85,238 Z"/>
        <text class="bp-zone-lbl" x="94" y="198">R</text>
        <path class="${zoneCls("left_foot", discovered)}" data-zone="left_foot" d="M56,238 L76,238 L76,260 L50,260 Z"/>
        <path class="${zoneCls("right_foot", discovered)}" data-zone="right_foot" d="M84,238 L104,238 L110,260 L84,260 Z"/>
        ${buildRedXMarkers("back", discovered)}
      </svg>
    `;
  }

  function ensureModal() {
    let modal = document.getElementById("bodyPickerModal");
    if (modal) return modal;
    injectStyles();

    modal = document.createElement("div");
    modal.id = "bodyPickerModal";
    modal.className = "modal-backdrop hidden";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.innerHTML = `
      <div class="bp-card">
        <div class="bp-header">
          <div>
            <h3 id="bpTitle" class="bp-title">Select Body Area</h3>
            <div id="bpSub" class="bp-sub">Tap the patient diagram or a quick button below</div>
          </div>
          <button id="bpCloseBtn" class="icon-btn icon-btn-sm" type="button" aria-label="Close">&times;</button>
        </div>
        <div id="bpBody" class="bp-body"></div>
      </div>
    `;
    document.body.appendChild(modal);

    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeBodyPicker();
    });
    document.getElementById("bpCloseBtn").addEventListener("click", closeBodyPicker);
    return modal;
  }

  function closeBodyPicker() {
    const modal = document.getElementById("bodyPickerModal");
    if (modal) modal.classList.add("hidden");
    activeCallback = null;
  }

  function findZone(zoneId) {
    if (zoneId === "both_legs") return BOTH_LEGS_ZONE;
    return ZONES.find((z) => z.id === zoneId) || ZONES[0];
  }

  function openBodyPicker(options) {
    const opts = options || {};
    const modal = ensureModal();
    const state = OFA.state;
    const pos = state ? state.position : "supine";
    const discovered = (state && state.flags && Array.isArray(state.flags.discoveredZones))
      ? state.flags.discoveredZones
      : [];
    const respectPos = opts.respectPosition !== false;
    const dimBack = respectPos && pos === "supine";
    const dimFront = respectPos && pos === "prone";

    document.getElementById("bpTitle").textContent = opts.title || "Select Body Area";
    document.getElementById("bpSub").textContent = opts.subtitle || "Tap the diagram or a quick button below";

    const legendHtml = discovered.length
      ? '<div class="bp-legend">&#x2716; Red X marks findings discovered on RBS / Head-to-Toe</div>'
      : "";

    const body = document.getElementById("bpBody");
    body.innerHTML = `
      ${legendHtml}
      <div class="bp-svg-grid">
        <div class="bp-view-box${dimFront ? " dimmed" : ""}">
          <div class="bp-view-hdr">
            <span class="bp-side-tag">R</span>
            <span>Front</span>
            <span class="bp-side-tag">L</span>
          </div>
          ${buildFrontSvg(discovered)}
          ${dimFront ? '<div class="bp-dim-badge">Prone — roll supine</div>' : ''}
        </div>
        <div class="bp-view-box${dimBack ? " dimmed" : ""}">
          <div class="bp-view-hdr">
            <span class="bp-side-tag">L</span>
            <span>Back</span>
            <span class="bp-side-tag">R</span>
          </div>
          ${buildBackSvg(discovered)}
          ${dimBack ? '<div class="bp-dim-badge">Supine — roll to access</div>' : ''}
        </div>
      </div>
      <div id="bpChips" class="bp-chips"></div>
    `;

    activeCallback = typeof opts.onSelect === "function" ? opts.onSelect : null;

    function pickZone(zId) {
      const cb = activeCallback;
      closeBodyPicker();
      if (cb) cb(findZone(zId));
    }

    body.querySelectorAll(".bp-zone").forEach((el) => {
      el.addEventListener("click", () => pickZone(el.getAttribute("data-zone")));
    });

    const chips = document.getElementById("bpChips");
    const chipList = opts.showBothLegs ? [BOTH_LEGS_ZONE].concat(ZONES) : ZONES;
    chipList.forEach((z) => {
      const isInj = discovered.includes(z.id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "bp-chip" + (z.id === "both_legs" ? " accent" : (isInj ? " injured" : ""));
      btn.textContent = (isInj ? "✕ " : "") + z.short;
      btn.addEventListener("click", () => pickZone(z.id));
      chips.appendChild(btn);
    });

    modal.classList.remove("hidden");
  }

  function openBandageMenu(item, act, onComplete) {
    const modal = ensureModal();
    document.getElementById("bpTitle").textContent = item.name;
    document.getElementById("bpSub").textContent = "Step 1 of 2: How do you want to use this dressing?";

    const body = document.getElementById("bpBody");
    const list = document.createElement("div");
    list.className = "bp-mode-list";

    BANDAGE_MODES.forEach((m) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "bp-mode-btn";
      btn.innerHTML =
        '<span class="bp-mode-name">' + OFA.escapeHtml(m.label) + '</span>' +
        '<span class="bp-mode-sub">' + OFA.escapeHtml(m.sub) + '</span>';
      btn.addEventListener("click", () => {
        openBodyPicker({
          title: m.label,
          subtitle: "Step 2 of 2: Tap where to apply " + item.name,
          respectPosition: true,
          onSelect: (zonePick) => {
            if (typeof onComplete === "function") {
              onComplete(m, zonePick);
            }
          }
        });
      });
      list.appendChild(btn);
    });

    body.innerHTML = "";
    body.appendChild(list);
    modal.classList.remove("hidden");
  }

  OFA.markDiscoveredZone = markDiscoveredZone;
  OFA.recordFindingsFromText = recordFindingsFromText;
  OFA.openBodyPicker = openBodyPicker;
  OFA.closeBodyPicker = closeBodyPicker;
  OFA.openBandageMenu = openBandageMenu;
})(window.OFA = window.OFA || {});
