import {
  PROJECTS,
  LENSES,
  CAPABILITIES,
  CAPABILITY_BRIDGES,
  CERTIFICATIONS,
  JOURNEY_TIMELINE
} from "./data/projects.js";
import { initGlobePalm } from "./components/globe-palm.js";
import { initPmSwipeGame } from "./components/pm-swipe.js";
import { initKitKeyboard } from "./components/kit-keyboard.js";

const ENTER_EVENT = "portfolio:work-enter";
const EXIT_EVENT = "portfolio:return-to-room";
const READY_EVENT = "portfolio:work-ready";

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[ch]);
}

function playEnter() {
  const veil = document.getElementById("awPowerVeil");
  document.documentElement.classList.remove("aw-skip-enter");
  if (!veil) return;
  veil.style.animation = "none";
  void veil.offsetWidth;
  veil.style.animation = "";
}

function emitExit() {
  const detail = {
    route: "/work",
    child: null,
    marker: "WORK | RETURN PREVIEW",
    resume: "RETURN TO ROOM",
    previewPath: location.pathname
  };
  window.dispatchEvent(new CustomEvent(EXIT_EVENT, { detail }));
  if (window.parent && window.parent !== window) {
    window.parent.postMessage({ type: EXIT_EVENT, detail }, location.origin);
  }
}

window.portfolioWork = { route: "/work", enter: playEnter, exit: emitExit };
window.addEventListener(ENTER_EVENT, playEnter);
window.addEventListener("message", (e) => {
  if (e.origin === location.origin && e.data?.type === ENTER_EVENT) playEnter();
});

// --- Metallic Silver Trophy SVG (1st Runners Up Badge) ---
const SILVER_TROPHY_SVG = `<svg class="aw-trophy-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <defs>
    <linearGradient id="awSilverGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="35%" stop-color="#D7DFE8"/>
      <stop offset="68%" stop-color="#96A1AE"/>
      <stop offset="100%" stop-color="#EEF3F8"/>
    </linearGradient>
  </defs>
  <path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" fill="url(#awSilverGrad)" stroke="#F4F7FA" stroke-width="1.2"/>
  <path d="M7 6H4.5a1.5 1.5 0 0 0 0 3C4.5 10.6 5.6 11.7 7 11.9M17 6h2.5a1.5 1.5 0 0 1 0 3c0 1.6-1.1 2.7-2.5 2.9" stroke="url(#awSilverGrad)" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M12 14v3.5M8.5 20h7M9.5 17.5h5" stroke="url(#awSilverGrad)" stroke-width="1.7" stroke-linecap="round"/>
</svg>`;

function renderAwardBadge(award) {
  if (!award) return "";
  return `<span class="aw-silver-trophy" title="${esc(award.event)} — ${esc(award.label)}">
    ${SILVER_TROPHY_SVG}
    <span>${esc(award.label)}</span>
  </span>`;
}

// --- Rich Visual Emblems & Real Photos for Editorial Showcase Cards ---
const PROJECT_VISUALS = {
  dobby: `<div class="aw-frame-visual aw-frame-visual--dobby">
    <span class="aw-frame-dobby-sprite" aria-hidden="true"></span>
    <span class="aw-frame-badge">LOCAL · OLLAMA · MCP</span>
  </div>`,
  perfora: `<div class="aw-frame-visual">
    <svg class="aw-thumb-svg" viewBox="0 0 112 52" fill="none">
      <rect x="8" y="34" width="12" height="12" rx="2.5" fill="#5046E5"/>
      <rect x="24" y="31" width="12" height="4" rx="1.5" fill="#10B981"/>
      <rect x="40" y="25" width="12" height="6" rx="1.5" fill="#10B981"/>
      <rect x="56" y="20" width="12" height="5" rx="1.5" fill="#10B981"/>
      <rect x="72" y="13" width="12" height="7" rx="1.5" fill="#E86A33"/>
      <rect x="88" y="7" width="14" height="39" rx="2.5" fill="#5046E5"/>
    </svg>
    <span class="aw-frame-badge">₹2.07Cr → ₹6.00Cr</span>
  </div>`,
  spill: `<div class="aw-frame-visual aw-frame-visual--spill">
    <img src="./assets/spill-logo.png" alt="SPILL logo" loading="lazy" />
    <span class="aw-frame-badge">3D CERAMIC · BRAND</span>
  </div>`,
  casify: `<div class="aw-frame-visual">
    <svg class="aw-thumb-svg" viewBox="0 0 112 52" fill="none"><rect x="10" y="9" width="24" height="32" rx="5" stroke="#B87542" stroke-width="1.6"/><rect x="44" y="6" width="26" height="38" rx="6" stroke="#D7AD79" stroke-width="1.8"/><rect x="80" y="13" width="22" height="24" rx="5" stroke="#72B8CB" stroke-width="1.6"/><path d="M34 25h10M70 25h10" stroke="#F2EDE4" stroke-opacity=".45" stroke-width="1.5"/></svg>
    <span class="aw-frame-badge">UX FLOWS</span>
  </div>`,
  "7-senses": `<div class="aw-frame-visual aw-frame-visual--shopify">
    <div class="aw-shopify-mini">
      <div class="aw-shopify-nav">
        <b>7 SENSES</b>
        <i>30+ SKUs</i>
      </div>
      <span class="aw-shopify-pill">✦ ALL IN ONE. MADE FOR YOU.</span>
      <strong>Everything you <em>need</em>.<br/>All in <em>one place</em></strong>
      <span class="aw-shopify-cta">shop now</span>
    </div>
  </div>`,
  "coffee-koffee": `<div class="aw-frame-visual">
    <svg class="aw-thumb-svg" viewBox="0 0 112 52" fill="none"><path d="M12 42C32 40 48 28 66 22C80 17 90 12 100 8" stroke="#D7AD79" stroke-width="2.4" stroke-linecap="round"/><circle cx="100" cy="8" r="4" fill="#D7AD79"/><circle cx="66" cy="22" r="3" fill="#72B8CB"/></svg>
    <span class="aw-frame-badge">0 → 50 CUPS/DAY</span>
  </div>`,
  "wearable-bio-tracker": `<div class="aw-frame-visual">
    <svg class="aw-thumb-svg" viewBox="0 0 112 52" fill="none"><path d="M6 28h22l8-16 10 28 9-20 6 8h45" stroke="#7CB897" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="61" cy="28" r="3.6" fill="#72B8CB"/></svg>
    <span class="aw-frame-badge">15 ATHLETES</span>
  </div>`,
  "therapeutic-exoskeleton": `<div class="aw-frame-visual">
    <svg class="aw-thumb-svg" viewBox="0 0 112 52" fill="none"><path d="M18 40L44 16L76 24L96 11" stroke="#72B8CB" stroke-width="2.2" stroke-linecap="round"/><circle cx="44" cy="16" r="4.8" stroke="#D7AD79" stroke-width="1.8" fill="#090909"/><circle cx="76" cy="24" r="4.8" stroke="#72B8CB" stroke-width="1.8" fill="#090909"/></svg>
    <span class="aw-frame-badge">CLINICAL CAD</span>
  </div>`,
  "tesla-turbine": `<div class="aw-frame-visual">
    <svg class="aw-thumb-svg" viewBox="0 0 112 52" fill="none"><circle cx="56" cy="26" r="18" stroke="#A69E91" stroke-width="1.6" stroke-dasharray="6 4"/><circle cx="56" cy="26" r="11" stroke="#72B8CB" stroke-width="1.6"/><circle cx="56" cy="26" r="3.6" fill="#D7AD79"/></svg>
    <span class="aw-frame-badge">95% ACCURACY</span>
  </div>`,
  "cinematic-portfolio": `<div class="aw-frame-visual">
    <svg class="aw-thumb-svg" viewBox="0 0 112 52" fill="none"><polygon points="56,6 82,18 82,37 56,47 30,37 30,18" stroke="#D7AD79" stroke-width="1.8" fill="none"/><path d="M56 6V27M56 27L82 18M56 27L30 18M56 27V47" stroke="#72B8CB" stroke-opacity=".72" stroke-width="1.3"/></svg>
    <span class="aw-frame-badge">BLENDER · WEBGL</span>
  </div>`
};

function renderProjectVisual(p) {
  const thumb = p.cardImage || (p.imageIsDiagram ? null : p.image);
  if (thumb) {
    const pos = p.cardImagePos ? ` style="object-position:${esc(p.cardImagePos)};"` : "";
    return `<div class="aw-frame-visual aw-frame-visual--photo">
      <img src="${esc(thumb)}" alt="${esc(p.cardImageAlt || p.imageAlt || p.title)}" loading="lazy"${pos} />
    </div>`;
  }
  return PROJECT_VISUALS[p.id] || "";
}

// --- Accessible Editorial Case Study Modal ---
const dialog = document.getElementById("awProjectDialog");
const dialogBody = document.getElementById("awDialogBody");

function openProjectPreview(proj) {
  if (!dialog || !dialogBody) return;
  const outcomesHtml = (proj.outcomes || [])
    .map((item) => `<li>${esc(item)}</li>`)
    .join("");

  dialogBody.innerHTML = `
    <div class="aw-dialog-head">
      <div>
        <span class="aw-kicker">${esc(proj.number)} / ${esc(proj.tag)} · ${esc(proj.category)}</span>
        <h3>${esc(proj.title)}</h3>
      </div>
      <div class="aw-dialog-head-right">
        ${renderAwardBadge(proj.award)}
        <button type="button" class="aw-btn" id="awDialogClose" aria-label="Close case study">Close ✕</button>
      </div>
    </div>

    ${
      proj.image
        ? `<figure class="aw-dialog-media${proj.imageIsDiagram ? " aw-dialog-media--diagram" : ""}">
             <a href="${esc(proj.image)}" target="_blank" rel="noopener" title="Open full size in new tab">
               <img src="${esc(proj.image)}" alt="${esc(proj.imageAlt || proj.title)}" />
             </a>
             ${proj.imageCaption ? `<figcaption>${esc(proj.imageCaption)}</figcaption>` : ""}
           </figure>`
        : ""
    }

    ${
      proj.secondaryImage
        ? `<figure class="aw-dialog-media aw-dialog-media--poster">
             <a href="${esc(proj.secondaryImage)}" target="_blank" rel="noopener" title="Open poster full size">
               <img src="${esc(proj.secondaryImage)}" alt="${esc(proj.secondaryCaption || proj.title)}" />
             </a>
             ${proj.secondaryCaption ? `<figcaption>${esc(proj.secondaryCaption)}</figcaption>` : ""}
           </figure>`
        : ""
    }

    <blockquote class="aw-dialog-question">“${esc(proj.question)}”</blockquote>

    <p class="aw-dialog-lead">${esc(proj.verifiedSummary)}</p>

    <div class="aw-dialog-grid">
      <div class="aw-dialog-block">
        <span class="aw-dialog-label">MY ROLE</span>
        <p>${esc(proj.role)}</p>
      </div>
      <div class="aw-dialog-block">
        <span class="aw-dialog-label">KEY SIGNAL</span>
        <p class="aw-dialog-metric">${esc(proj.verifiedMetric)}</p>
      </div>
      <div class="aw-dialog-block">
        <span class="aw-dialog-label">THE PROBLEM</span>
        <p>${esc(proj.problem)}</p>
      </div>
      <div class="aw-dialog-block">
        <span class="aw-dialog-label">APPROACH</span>
        <p>${esc(proj.approach)}</p>
      </div>
    </div>

    ${
      outcomesHtml
        ? `<div class="aw-dialog-section">
             <span class="aw-dialog-label">VERIFIED OUTCOMES</span>
             <ul class="aw-bridge-list">${outcomesHtml}</ul>
           </div>`
        : ""
    }

    <div class="aw-dialog-learned">
      <span class="aw-dialog-label">WHAT I LEARNED</span>
      <p>${esc(proj.learned)}</p>
    </div>

    ${
      proj.deckHref || proj.repoHref || (proj.extraLinks && proj.extraLinks.length)
        ? `<div class="aw-dialog-actions">
             ${
               proj.deckHref
                 ? `<a class="aw-btn aw-btn--primary" href="${esc(proj.deckHref)}" target="_blank" rel="noopener">${esc(proj.deckLabel || "Open Presentation Deck")} ↗</a>`
                 : ""
             }
             ${
               proj.repoHref
                 ? `<a class="aw-btn" href="${esc(proj.repoHref)}" target="_blank" rel="noopener">${esc(proj.repoLabel || "GitHub Repository")} ↗</a>`
                 : ""
             }
             ${(proj.extraLinks || [])
               .map(
                 (lnk) =>
                   `<a class="aw-btn" href="${esc(lnk.href)}" target="_blank" rel="noopener">${esc(lnk.label)} ↗</a>`
               )
               .join("")}
           </div>`
        : ""
    }
  `;
  dialog.showModal();
  document.getElementById("awDialogClose")?.addEventListener("click", () => dialog.close());
}

dialog?.addEventListener("click", (e) => {
  if (e.target === dialog) dialog.close();
});

// --- Editorial S-Filmstrip Project Showcase ---
const projGrid = document.getElementById("awProjectsGrid");
const projFilterGroup = document.getElementById("awProjectFilterGroup");

function renderProjectsGrid(filterLens = "recent") {
  if (!projGrid) return;
  const filtered =
    filterLens === "recent"
      ? PROJECTS.filter((p) => p.recentFlow)
      : filterLens === "all"
      ? PROJECTS
      : PROJECTS.filter((p) => p.lenses.includes(filterLens));

  projGrid.innerHTML = filtered
    .map((p, idx) => {
      const side = idx % 2 === 0 ? "left" : "right";
      const displayNum = String(idx + 1).padStart(2, "0");
      return `
      <article
        class="aw-project-card aw-project-frame aw-project-frame--${side}${p.award ? " has-award" : ""}"
        style="--frame-accent: ${esc(p.accent)}"
        tabindex="0"
        role="button"
        data-project-id="${esc(p.id)}"
        aria-label="${esc(p.title)} — ${esc(p.category)}. Open project details."
      >
        ${renderAwardBadge(p.award)}
        <div class="aw-frame-header">
          <span class="aw-frame-index">${esc(displayNum)}</span>
          <span class="aw-frame-tag">${esc(p.tag)}</span>
          <span class="aw-frame-cat">${esc(p.category)}</span>
        </div>
        <div class="aw-frame-body">
          <div class="aw-frame-copy">
            <h3>${esc(p.title)}</h3>
            <p class="aw-frame-question">“${esc(p.question)}”</p>
            <p class="aw-frame-summary">${esc(p.verifiedSummary)}</p>
          </div>
          ${renderProjectVisual(p)}
        </div>
        <div class="aw-project-foot">
          <span class="aw-frame-metric">${esc(p.verifiedMetric)}</span>
          <span class="aw-frame-cta">${
            p.deckHref || p.repoHref || (p.extraLinks && p.extraLinks.length)
              ? "Case, Media & Links ↗"
              : "View case study ↗"
          }</span>
        </div>
      </article>`;
    })
    .join("");
}

if (projGrid) {
  renderProjectsGrid("recent");
  projGrid.addEventListener("pointermove", (e) => {
    const card = e.target.closest(".aw-project-frame");
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${(e.clientX - r.left).toFixed(0)}px`);
    card.style.setProperty("--my", `${(e.clientY - r.top).toFixed(0)}px`);
  });
  projGrid.addEventListener("click", (e) => {
    const card = e.target.closest("[data-project-id]");
    if (!card) return;
    const found = PROJECTS.find((x) => x.id === card.dataset.projectId);
    if (found) openProjectPreview(found);
  });
  projGrid.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const card = e.target.closest("[data-project-id]");
    if (!card) return;
    e.preventDefault();
    const found = PROJECTS.find((x) => x.id === card.dataset.projectId);
    if (found) openProjectPreview(found);
  });
}

// --- Interactive Exploded 4-Layer Capability Stack ---
const stackCol = document.getElementById("awStackColumn");
const bridgePanel = document.getElementById("awBridgePanel");
const explodeToggleBtn = document.getElementById("awExplodeToggle");
let selectedCaps = ["feasibility", "desirability"];
let isExploded = true;

function renderTeardown() {
  if (!stackCol || !bridgePanel) return;
  stackCol.classList.toggle("is-exploded", isExploded);
  if (explodeToggleBtn) {
    explodeToggleBtn.textContent = isExploded ? "Collapse Stack" : "Explode Stack";
  }

  stackCol.innerHTML = CAPABILITIES.map((cap) => {
    const active = selectedCaps.includes(cap.id);
    return `
      <button type="button" class="aw-layer-btn" data-cap-id="${esc(cap.id)}" aria-pressed="${active}">
        <div class="aw-layer-top">
          <span>${esc(cap.code)}</span>
          <span>${active ? "SELECTED" : "SELECT TO COMBINE"}</span>
        </div>
        <strong>${esc(cap.title)}</strong>
        <small>${esc(cap.subtitle)}</small>
      </button>`;
  }).join("");

  if (selectedCaps.length === 2) {
    const key = [...selectedCaps].sort().join("+");
    const bridge = CAPABILITY_BRIDGES[key];
    const c1 = CAPABILITIES.find((c) => c.id === selectedCaps[0]);
    const c2 = CAPABILITIES.find((c) => c.id === selectedCaps[1]);
    if (bridge) {
      bridgePanel.classList.remove("is-flash");
      void bridgePanel.offsetWidth;
      bridgePanel.classList.add("is-flash");
      bridgePanel.innerHTML = `
        <span class="aw-kicker">CROSS-CAPABILITY BRIDGE · ${esc(c1.title)} + ${esc(c2.title)}</span>
        <h3>${esc(bridge.title)}</h3>
        <p>${esc(bridge.summary)}</p>
        <ul class="aw-bridge-list">
          ${bridge.examples.map((ex) => `<li>${esc(ex)}</li>`).join("")}
        </ul>
        <div class="aw-chip-row">
          ${[...c1.items, ...c2.items].map((it) => `<span class="aw-tag-chip">${esc(it)}</span>`).join("")}
        </div>
      `;
      return;
    }
  }

  const single = CAPABILITIES.find((c) => c.id === selectedCaps[0]) || CAPABILITIES[0];
  bridgePanel.innerHTML = `
    <span class="aw-kicker">${esc(single.code)} · ${esc(single.subtitle)}</span>
    <h3>${esc(single.title)}</h3>
    <p>Select a second layer on the left to inspect how two capabilities work together in practice.</p>
    <ul class="aw-bridge-list">
      ${single.proof.map((p) => `<li>${esc(p)}</li>`).join("")}
    </ul>
    <div class="aw-chip-row">
      ${single.items.map((it) => `<span class="aw-tag-chip">${esc(it)}</span>`).join("")}
    </div>
  `;
}

stackCol?.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-cap-id]");
  if (!btn) return;
  const id = btn.dataset.capId;
  if (selectedCaps.includes(id)) {
    if (selectedCaps.length > 1) selectedCaps = selectedCaps.filter((x) => x !== id);
  } else {
    selectedCaps = selectedCaps.length >= 2 ? [selectedCaps[1], id] : [...selectedCaps, id];
  }
  renderTeardown();
});

explodeToggleBtn?.addEventListener("click", () => {
  isExploded = !isExploded;
  renderTeardown();
});
renderTeardown();

// --- "Where I Built What" Vertical Journey Timeline ---
const journeyEl = document.getElementById("awJourneyTimeline");
if (journeyEl) {
  const projById = new Map(PROJECTS.map((p) => [p.id, p]));
  journeyEl.innerHTML = JOURNEY_TIMELINE.map((stop) => {
    const builtProjects = (stop.projectIds || []).map((id) => projById.get(id)).filter(Boolean);
    const highlights = stop.highlights || [];
    const totalCount = builtProjects.length || highlights.length;
    const hasDrawer = Boolean(stop.drawerLabel && totalCount > 0);
    const drawerId = `awDrawer_${stop.id}`;

    const miniDots = builtProjects
      .slice(0, 4)
      .map((p) => `<i style="background:${esc(p.accent)}"></i>`)
      .join("");

    const cardsHtml = builtProjects.length
      ? builtProjects
          .map(
            (p) => `
          <button
            type="button"
            class="aw-tl-card${p.award ? " has-award" : ""}"
            style="--tl-accent:${esc(p.accent)}"
            data-tl-project="${esc(p.id)}"
          >
            ${p.award ? `<span class="aw-tl-silver">${SILVER_TROPHY_SVG} 1st Runners Up</span>` : ""}
            <span class="aw-tl-card-tag">${esc(p.tag)}</span>
            <strong>${esc(p.title)}</strong>
            <p>${esc(p.verifiedMetric)}</p>
            <small>Inspect build ↗</small>
          </button>`
          )
          .join("")
      : highlights
          .map(
            (h) => `
          <div class="aw-tl-card aw-tl-card--static" style="--tl-accent:${esc(stop.accent)}">
            <span class="aw-tl-card-tag">${esc(h.tag)}</span>
            <strong>${esc(h.title)}</strong>
            <p>${esc(h.detail)}</p>
          </div>`
          )
          .join("");

    return `
      <li class="aw-tl-item" style="--stop-accent:${esc(stop.accent)}">
        <div class="aw-tl-year">${esc(stop.year)}</div>
        <div class="aw-tl-rail" aria-hidden="true"><span class="aw-tl-node"></span></div>
        <div class="aw-tl-content">
          <div class="aw-tl-head">
            <h3>${esc(stop.org)}</h3>
            <span class="aw-tl-loc">${esc(stop.location)}</span>
          </div>
          <p class="aw-tl-role">${esc(stop.role)}</p>
          <div class="aw-tl-badges">
            ${stop.badges.map((b) => `<span class="aw-tl-badge">${esc(b)}</span>`).join("")}
          </div>
          ${
            hasDrawer
              ? `
                <button
                  type="button"
                  class="aw-tl-drawer-btn"
                  aria-expanded="${stop.defaultOpen ? "true" : "false"}"
                  aria-controls="${drawerId}"
                >
                  <em>${esc(stop.drawerLabel)}</em>
                  <span class="aw-tl-count">${totalCount} ${totalCount === 1 ? "item" : "builds"}</span>
                  ${miniDots ? `<span class="aw-tl-dots" aria-hidden="true">${miniDots}</span>` : ""}
                  <span class="aw-tl-chev" aria-hidden="true">⌄</span>
                </button>
                <div class="aw-tl-drawer" id="${drawerId}" ${stop.defaultOpen ? "" : "hidden"}>
                  <div class="aw-tl-cards">${cardsHtml}</div>
                </div>
              `
              : ""
          }
        </div>
      </li>`;
  }).join("");

  journeyEl.addEventListener("click", (e) => {
    const toggle = e.target.closest(".aw-tl-drawer-btn");
    if (toggle) {
      const panel = document.getElementById(toggle.getAttribute("aria-controls"));
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      if (panel) panel.hidden = expanded;
      return;
    }
    const projBtn = e.target.closest("[data-tl-project]");
    if (projBtn) {
      const found = projById.get(projBtn.dataset.tlProject);
      if (found) openProjectPreview(found);
    }
  });
}

const certChips = document.getElementById("awCertChips");
if (certChips) {
  certChips.innerHTML = CERTIFICATIONS.map((c) => `<span class="aw-tag-chip">${esc(c)}</span>`).join("");
}

// --- Cinematic Hero + 3D Props + S-Filmstrip ---
const stageEl = document.getElementById("awHeroSticky");
const portraitWrapEl = document.getElementById("awPortraitWrap");
const palmMarkerEl = document.getElementById("awPalmMarker");
const statusEl = document.getElementById("awStageStatus");
const hoverCardEl = document.getElementById("awHoverCard");
const focusCardEl = document.getElementById("awFocusCard");
const lensGroupEl = document.getElementById("awLensGroup");

let activeFocusedId = null;

const heroProjects = PROJECTS.filter((p) => p.heroOrbit !== false);

const globe = initGlobePalm({
  stageEl,
  portraitWrapEl,
  palmMarkerEl,
  statusEl,
  hoverCardEl,
  projects: heroProjects,
  onFocusChange: (proj) => {
    activeFocusedId = proj ? proj.id : null;
    if (!focusCardEl) return;
    if (!proj) {
      focusCardEl.hidden = true;
      return;
    }
    focusCardEl.hidden = false;
    focusCardEl.innerHTML = `
      <span class="aw-hover-tag">${esc(proj.tag)}</span>
      <strong>${esc(proj.title)}</strong>
      <p>${esc(proj.verifiedSummary)}</p>
      <div class="aw-focus-actions">
        <button type="button" class="aw-btn aw-btn--primary" id="awFocusOpenBtn">View case study →</button>
        <button type="button" class="aw-btn" id="awFocusReleaseBtn">Close</button>
      </div>
    `;
    document.getElementById("awFocusOpenBtn")?.addEventListener("click", () => openProjectPreview(proj));
    document.getElementById("awFocusReleaseBtn")?.addEventListener("click", () => globe.focusProject(null));
  },
  onInspectSlot: openProjectPreview,
  onSkip: () => {
    document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
  }
});

// Wire Lens Filters (both hero dock & showcase header)
function wireLensGroup(groupEl, onSelect) {
  if (!groupEl) return;
  groupEl.innerHTML = LENSES.map(
    (l, i) => `<button type="button" data-lens-id="${esc(l.id)}" aria-pressed="${i === 0}">${esc(l.label)}</button>`
  ).join("");
  groupEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-lens-id]");
    if (!btn) return;
    groupEl.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", "false"));
    btn.setAttribute("aria-pressed", "true");
    onSelect(btn.dataset.lensId);
  });
}

wireLensGroup(lensGroupEl, (id) => globe.setLens(id));
wireLensGroup(projFilterGroup, (id) => {
  renderProjectsGrid(id);
  // Immediately mark filtered cards visible & refresh S-ribbon geometry
  projGrid?.querySelectorAll(".aw-project-card").forEach((c) => c.classList.add("arrived"));
  requestAnimationFrame(() => globe.refreshLayout());
});

document.getElementById("awReplayBtn")?.addEventListener("click", () => globe.replay());
document.getElementById("awSkipBtn")?.addEventListener("click", () => globe.skip());
document.getElementById("awReturnRoom")?.addEventListener("click", emitExit);
document.getElementById("awFooterReturnRoom")?.addEventListener("click", emitExit);

// Recruiter 30s Brief vs Interactive Mode toggle
function setBriefMode(isBrief) {
  document.body.classList.toggle("aw-brief-mode", isBrief);
  document.querySelectorAll("[data-recruiter-mode]").forEach((b) => {
    b.setAttribute("aria-pressed", String((b.dataset.recruiterMode === "brief") === isBrief));
  });
  if (isBrief) {
    // Reveal all sections cleanly right away for fast recruiter scanning
    document.querySelectorAll(".aw-reveal").forEach((el) => el.classList.add("is-visible"));
    document.querySelectorAll(".aw-project-card").forEach((el) => el.classList.add("arrived"));
    window.scrollTo({ top: 0, behavior: "smooth" });
    requestAnimationFrame(() => globe.refreshLayout());
  } else {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  syncFloatDock();
}

document.querySelectorAll("[data-recruiter-mode]").forEach((btn) => {
  btn.addEventListener("click", () => setBriefMode(btn.dataset.recruiterMode === "brief"));
});
document.getElementById("awBriefToInteractive")?.addEventListener("click", () => setBriefMode(false));

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && (!dialog || !dialog.open)) {
    if (activeFocusedId) {
      globe.focusProject(null);
    } else {
      emitExit();
    }
  }
});

// --- Initialize Interactive PM Swipe Deck ("Ship or Kill?") ---
initPmSwipeGame(document.getElementById("awPmSwipeRoot"));

// --- Initialize Tactile 3D Tools Keyboard ("The kit, on a keyboard.") ---
initKitKeyboard(document.getElementById("awKitKeyboardRoot"), {
  projects: PROJECTS,
  onOpenProject: openProjectPreview
});

// --- Smooth Scroll-Reveal for Lower Sections ---
const revealEls = [...document.querySelectorAll(".aw-reveal")];
if ("IntersectionObserver" in window) {
  const revObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          revObs.unobserve(e.target);
        }
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.04 }
  );
  revealEls.forEach((el) => revObs.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("is-visible"));
}

// --- Floating Bottom Section Dock ---
const floatDock = document.getElementById("awFloatDock");
const heroTrackEl = document.getElementById("top");
const dockLinks = [...document.querySelectorAll("[data-dock-id]")];
const trackedSections = dockLinks
  .map((a) => ({ link: a, el: document.getElementById(a.dataset.dockId) }))
  .filter((x) => x.el);

function syncFloatDock() {
  // Guarantee scroll-reveal sections & project frames become visible even on rapid anchor jumps
  for (const el of revealEls) {
    if (!el.classList.contains("is-visible")) {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 1.05 && r.bottom > -40) {
        el.classList.add("is-visible");
      }
    }
  }
  if (projGrid) {
    for (const card of projGrid.children) {
      if (!card.classList.contains("arrived")) {
        const r = card.getBoundingClientRect();
        if (r.top < window.innerHeight * 1.1 && r.bottom > -40) {
          card.classList.add("arrived");
        }
      }
    }
  }
  if (!floatDock) return;
  const briefMode = document.body.classList.contains("aw-brief-mode");
  const pastHero = heroTrackEl ? heroTrackEl.getBoundingClientRect().bottom < window.innerHeight * 0.92 : true;
  floatDock.classList.toggle("is-visible", briefMode || pastHero);

  let activeId = trackedSections[0]?.el.id;
  const probeY = window.innerHeight * 0.42;
  for (const s of trackedSections) {
    const r = s.el.getBoundingClientRect();
    if (r.top <= probeY) activeId = s.el.id;
  }
  for (const s of trackedSections) {
    s.link.classList.toggle("is-active", s.el.id === activeId);
  }
}
window.addEventListener("scroll", syncFloatDock, { passive: true });
window.addEventListener("resize", syncFloatDock, { passive: true });
syncFloatDock();

// --- One-Click Email Copy ---
const copyEmailBtn = document.getElementById("awCopyEmailBtn");
const copyEmailHint = document.getElementById("awCopyEmailHint");
copyEmailBtn?.addEventListener("click", async () => {
  const email = copyEmailBtn.dataset.email || "avaneeshpramod25@gmail.com";
  try {
    await navigator.clipboard.writeText(email);
    if (copyEmailHint) {
      copyEmailHint.textContent = "Copied to clipboard ✓";
      setTimeout(() => {
        copyEmailHint.textContent = "Copy to clipboard ⌘C";
      }, 2200);
    }
  } catch {
    location.href = `mailto:${email}`;
  }
});

try {
  sessionStorage.setItem("work-preview-seen", "1");
} catch (err) {}
window.dispatchEvent(
  new CustomEvent(READY_EVENT, {
    detail: {
      route: "/work",
      child: null,
      marker: "WORK | WEB TAKEOVER",
      previewPath: location.pathname
    }
  })
);
