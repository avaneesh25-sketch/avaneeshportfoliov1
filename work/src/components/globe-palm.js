import { props } from "./props.js";
import { createHeroRibbon, createShowcaseFilmstrip } from "./filmstrip.js";

/**
 * Master Scroll-Driven Cinematic Choreography for /work
 * Unified reversible timeline (0.00 -> 1.00):
 *  0.00–0.12  Scene 01: Crossed arms + depth-sorted glass project tiles with collision avoidance
 *  0.12–0.23  Scene 02: 3D helical spiral + 4-stage multi-frame arm uncrossing -> palm sphere
 *  0.23–0.30  Scene 03: Particle dissolution -> empty palm + First Principles editorial quote
 *  0.30–0.42  Scene 04: Electrical Engineer + realistic 3D PCB & animated trace pulses
 *  0.42–0.54  Scene 05: Product Guy + exploded-view Wearable Bio-Tracker
 *  0.54–0.66  Scene 06: Founder + original Blender SPILL mug & volumetric shader steam
 *  0.66–0.78  Scene 07: AI Builder + Dobby sprite greeting & 7-node local AI constellation
 *  0.78–0.86  Scene 08: Return to tailored suit + 4 miniatures -> returning tiles
 *  0.86–0.93  Scene 09: Second tighter spiral + camera push-in
 *  0.93–1.00  Scene 10: Continuous Three.js 3D unrolling filmstrip -> S-shaped showcase
 */

const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / Math.max(1e-6, b - a));
  return t * t * (3 - 2 * t);
};
const smootherstep = (a, b, x) => {
  const t = clamp((x - a) / Math.max(1e-6, b - a));
  return t * t * t * (t * (t * 6 - 15) + 10);
};
const mix = (a, b, t) => a + (b - a) * t;

const SCENE_BEATS = [
  {
    id: "first-principles",
    start: 0.235,
    end: 0.302,
    role: -1,
    kicker: "FIRST PRINCIPLES",
    headline: "“I take things apart to understand why they work. Then I ask which pieces we actually need.”",
    subline: "",
    attribution: "— Avaneesh Pramod",
    meta: "",
    tone: "quiet"
  },
  {
    id: "engineer",
    start: 0.302,
    end: 0.42,
    role: 0,
    kicker: "01 / ELECTRICAL ENGINEER",
    headline: "“I started by understanding how things work.”",
    subline: "Give me a circuit board and I’ll follow the signal, one trace at a time.",
    attribution: "",
    meta: "Electrical Engineering · Industrial Automation · Control Systems · Yokogawa",
    tone: "tech"
  },
  {
    id: "product",
    start: 0.42,
    end: 0.54,
    role: 1,
    kicker: "02 / PRODUCT GUY",
    headline: "“Then I started questioning why they work that way.”",
    subline: "I could fit a dozen sensors on a wrist. Talking to athletes taught me which readings mattered.",
    attribution: "",
    meta: "Product Discovery · 15 Athlete Interviews · Roadmap Prioritisation",
    tone: "warm-tech"
  },
  {
    id: "founder",
    start: 0.54,
    end: 0.66,
    role: 2,
    kicker: "03 / FOUNDER",
    headline: "“I learned that an idea becomes a business when someone comes back for more.”",
    subline: "I could change a coffee recipe in minutes. The real test was whether someone came back tomorrow.",
    attribution: "",
    meta: "Coffee Koffee · SPILL · 7 Senses",
    tone: "amber"
  },
  {
    id: "ai-builder",
    start: 0.66,
    end: 0.78,
    role: 3,
    kicker: "04 / AI BUILDER",
    headline: "“Now I build systems that can think and act alongside me.”",
    subline: "I built Dobby to work on my machine. I decide what it can do on its own and when it needs to ask.",
    attribution: "",
    meta: "Local Inference · Ollama · MCP · Human Approval Gates",
    tone: "cyan"
  },
  {
    id: "convergence",
    start: 0.78,
    end: 0.858,
    role: 4,
    kicker: "AVANEESH PRAMOD",
    headline: "“Different disciplines. One way of thinking.”",
    subline: "Engineer by training. Builder by instinct.",
    attribution: "",
    meta: "",
    tone: "studio"
  }
];

// Crisp miniature SVG emblems for floating product showcase tiles
const TILE_VISUALS = {
  dobby: () => `<span class="aw-tile-dobby" aria-hidden="true"></span>`,
  chrysalis: () =>
    `<img class="aw-tile-logo" src="./assets/projects/chrysalis-award.jpg" alt="" loading="eager" decoding="async" />`,
  "wayfare-copilot": () =>
    `<img class="aw-tile-logo" src="./assets/projects/wayfare-img-1.jpg" alt="" loading="eager" decoding="async" />`,
  spill: () =>
    `<img class="aw-tile-logo" src="./assets/spill-logo.png" alt="" loading="eager" decoding="async" />`,
  casify: () =>
    `<svg class="aw-tile-emblem" viewBox="0 0 64 36" fill="none"><rect x="6" y="6" width="16" height="24" rx="3.5" stroke="#B87542" stroke-width="1.4"/><rect x="24" y="4" width="18" height="28" rx="4" stroke="#D7AD79" stroke-width="1.6"/><rect x="46" y="8" width="12" height="20" rx="3" stroke="#72B8CB" stroke-width="1.4"/></svg>`,
  "7-senses": () =>
    `<svg class="aw-tile-emblem" viewBox="0 0 64 36" fill="none"><rect x="8" y="22" width="8" height="10" rx="2" fill="#72B8CB" fill-opacity=".45"/><rect x="20" y="16" width="8" height="16" rx="2" fill="#72B8CB" fill-opacity=".75"/><rect x="32" y="10" width="8" height="22" rx="2" fill="#B87542" fill-opacity=".85"/><rect x="44" y="4" width="8" height="28" rx="2" fill="#D7AD79"/></svg>`,
  "coffee-koffee": () =>
    `<svg class="aw-tile-emblem" viewBox="0 0 64 36" fill="none"><path d="M8 28C20 26 28 19 38 15C46 12 52 8 56 6" stroke="#D7AD79" stroke-width="2" stroke-linecap="round"/><circle cx="56" cy="6" r="3" fill="#D7AD79"/><circle cx="38" cy="15" r="2.2" fill="#72B8CB"/></svg>`,
  "wearable-bio-tracker": () =>
    `<svg class="aw-tile-emblem" viewBox="0 0 64 36" fill="none"><path d="M4 20h14l5-11 6 20 5-14 4 5h22" stroke="#7CB897" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="38" cy="20" r="2.6" fill="#72B8CB"/></svg>`,
  "therapeutic-exoskeleton": () =>
    `<svg class="aw-tile-emblem" viewBox="0 0 64 36" fill="none"><path d="M10 28L26 11L44 16L56 8" stroke="#72B8CB" stroke-width="1.8" stroke-linecap="round"/><circle cx="26" cy="11" r="3.4" stroke="#D7AD79" stroke-width="1.6" fill="#090909"/><circle cx="44" cy="16" r="3.4" stroke="#72B8CB" stroke-width="1.6" fill="#090909"/></svg>`,
  "tesla-turbine": () =>
    `<svg class="aw-tile-emblem" viewBox="0 0 64 36" fill="none"><circle cx="32" cy="18" r="13" stroke="#A69E91" stroke-width="1.4" stroke-dasharray="5 3"/><circle cx="32" cy="18" r="8" stroke="#72B8CB" stroke-width="1.4"/><circle cx="32" cy="18" r="2.6" fill="#D7AD79"/></svg>`,
  "cinematic-portfolio": () =>
    `<svg class="aw-tile-emblem" viewBox="0 0 64 36" fill="none"><polygon points="32,4 49,12 49,26 32,33 15,26 15,12" stroke="#D7AD79" stroke-width="1.5" fill="none"/><path d="M32 4V18M32 18L49 12M32 18L15 12M32 18V33" stroke="#72B8CB" stroke-opacity=".7" stroke-width="1.2"/></svg>`
};

// Carefully composed non-overlapping orbital seeds distributed cleanly on left & right flanks (keeping face, tie & crossed arms 100% clear!)
const ORBIT_SLOTS = [
  { angle: -2.78, radiusX: 0.41, radiusY: 0.24, yBias: -0.25, speed: 0.14, drift: 0.7 },
  { angle: -2.96, radiusX: 0.40, radiusY: 0.23, yBias: -0.02, speed: 0.13, drift: 1.05 },
  { angle: 2.86, radiusX: 0.42, radiusY: 0.24, yBias: 0.26, speed: 0.15, drift: 0.85 },
  { angle: -2.26, radiusX: 0.35, radiusY: 0.23, yBias: -0.15, speed: 0.12, drift: 1.15 },
  { angle: -0.44, radiusX: 0.41, radiusY: 0.26, yBias: -0.22, speed: 0.14, drift: 1.2 },
  { angle: 0.06, radiusX: 0.42, radiusY: 0.24, yBias: 0.04, speed: 0.13, drift: 0.9 },
  { angle: 0.56, radiusX: 0.39, radiusY: 0.25, yBias: 0.24, speed: 0.15, drift: 1.05 },
  { angle: 2.34, radiusX: 0.35, radiusY: 0.22, yBias: 0.11, speed: 0.14, drift: 0.8 },
  { angle: -0.84, radiusX: 0.37, radiusY: 0.24, yBias: -0.04, speed: 0.13, drift: 0.95 }
];

// Fibonacci sphere points for balanced miniature palm constellation
function fibonacciSpherePoint(i, n) {
  const golden = Math.PI * (3 - Math.sqrt(5));
  const y = 1 - (i / Math.max(1, n - 1)) * 2;
  const r = Math.sqrt(Math.max(0, 1 - y * y));
  const theta = golden * i;
  return { x: Math.cos(theta) * r, y, z: Math.sin(theta) * r };
}

export function initGlobePalm({
  stageEl,
  portraitWrapEl,
  palmMarkerEl,
  statusEl,
  hoverCardEl,
  projects,
  onFocusChange,
  onInspectSlot,
  onSkip
}) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const isMobileMQ = window.matchMedia("(max-width: 760px)");

  const gallery = document.getElementById("projects");
  const grid = document.getElementById("awProjectsGrid");
  const storyEl = document.getElementById("story");
  const tilesBackEl = document.getElementById("awTilesBack");
  const tilesFrontEl = document.getElementById("awTilesFront");
  const palmGlowEl = document.getElementById("awPalmGlow");
  const studioGlowEl = document.getElementById("awStudioGlow");
  const progressBarEl = document.getElementById("awTimelineFill");
  const dockEl = stageEl.querySelector(".aw-hero-dock");
  const headEl = stageEl.querySelector(".aw-hero-head");

  // Place #projects gallery immediately below the hero track for seamless filmstrip handoff
  if (gallery && stageEl.parentElement) {
    stageEl.parentElement.after(gallery);
  }

  // Build Showcase S-Curve Filmstrip + sequential card arrival observer
  let showcaseFilmstrip = null;
  if (gallery && grid) {
    const cards = [...grid.children];
    cards.forEach((card, i) => {
      card.style.setProperty("--frame-side", i % 2 === 0 ? "left" : "right");
      card.dataset.frameIndex = String(i);
    });
    const arrivalObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) e.target.classList.add("arrived");
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    cards.forEach((card) => arrivalObs.observe(card));
    showcaseFilmstrip = createShowcaseFilmstrip(gallery, grid);
  }

  // Portrait image layers (4-stage arm uncross + 4 role identities + foreground fingers rim)
  const poseImgs = [
    document.getElementById("awPortraitCrossed"),
    document.getElementById("awPortraitUncross1"),
    document.getElementById("awPortraitUncross2"),
    document.getElementById("awPortraitPalm")
  ];
  const roleImgs = [
    document.getElementById("awRoleEngineer"),
    document.getElementById("awRoleProduct"),
    document.getElementById("awRoleFounder"),
    document.getElementById("awRoleAi")
  ];
  const palmFgEl = document.getElementById("awPalmForeground");

  // Shared 3D Props Engine (graceful fallback if WebGL unavailable)
  let propsEngine = null;
  let fallbackPropEl = null;
  try {
    propsEngine = props(stageEl, { isMobile: isMobileMQ.matches });
  } catch {
    fallbackPropEl = document.createElement("div");
    fallbackPropEl.className = "aw-prop-fallback";
    fallbackPropEl.hidden = true;
    stageEl.append(fallbackPropEl);
  }

  // Hero Exit 3D Unrolling Filmstrip Ribbon (Scene 10)
  let heroRibbon = null;
  try {
    heroRibbon = createHeroRibbon(stageEl);
  } catch {
    heroRibbon = null;
  }

  // Lightweight 2D Canvas for Scene 03 particle dissolution + subtle ambient studio motes
  const particleCanvas = document.createElement("canvas");
  particleCanvas.className = "aw-particle-canvas";
  particleCanvas.setAttribute("aria-hidden", "true");
  stageEl.append(particleCanvas);
  const pCtx = particleCanvas.getContext("2d");

  const PARTICLE_COUNT = isMobileMQ.matches ? 72 : 148;
  const burstParticles = Array.from({ length: PARTICLE_COUNT }, (_, i) => {
    const a = (i / PARTICLE_COUNT) * Math.PI * 2 + (i % 7) * 0.23;
    return {
      angle: a,
      speed: 0.55 + ((i * 37) % 100) / 100 * 1.15,
      lift: 0.35 + ((i * 53) % 100) / 100 * 0.95,
      size: 1.2 + ((i * 19) % 100) / 100 * 2.6,
      phase: (i * 1.618) % 6.283,
      gold: i % 3 !== 0
    };
  });

  const AMBIENT_COUNT = isMobileMQ.matches ? 16 : 34;
  const ambientMotes = Array.from({ length: AMBIENT_COUNT }, (_, i) => ({
    x: ((i * 73) % 100) / 100,
    y: ((i * 41) % 100) / 100,
    r: 0.8 + (i % 3) * 0.55,
    vx: (((i % 5) - 2) * 0.004),
    vy: -0.006 - (i % 4) * 0.003,
    phase: i * 0.85
  }));

  // Build 9 bespoke miniature physical glass product showcase tiles
  let activeLens = "all";
  let focusedId = null;

  const tiles = projects.map((project, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "aw-glass-tile";
    btn.style.setProperty("--tile-accent", project.accent || "#D7AD79");
    btn.setAttribute("aria-label", `${project.title} — ${project.category}. Inspect case study.`);
    const visualMarkup = TILE_VISUALS[project.id] ? TILE_VISUALS[project.id]() : `<span>${project.monogram}</span>`;
    btn.innerHTML = `
      <span class="aw-tile-rim" aria-hidden="true"></span>
      <span class="aw-tile-top">
        <span class="aw-tile-num">${project.number || `0${i + 1}`}</span>
        <span class="aw-tile-cat">${project.category}</span>
      </span>
      <span class="aw-tile-visual">${visualMarkup}</span>
      <strong class="aw-tile-title">${project.title}</strong>
    `;

    btn.addEventListener("pointerenter", () => {
      if (!hoverCardEl || isMobileMQ.matches) return;
      hoverCardEl.hidden = false;
      hoverCardEl.innerHTML = `
        <span class="aw-hover-tag">${project.tag}</span>
        <strong>${project.title}</strong>
        <p>${project.question}</p>
        <small>${project.verifiedMetric} · Click to inspect ↗</small>
      `;
    });
    btn.addEventListener("pointerleave", () => {
      if (hoverCardEl) hoverCardEl.hidden = true;
    });
    btn.addEventListener("click", () => {
      if (onInspectSlot) onInspectSlot(project);
    });

    tilesFrontEl.append(btn);
    return {
      button: btn,
      project,
      index: i,
      slot: ORBIT_SLOTS[i % ORBIT_SLOTS.length],
      fib: fibonacciSpherePoint(i, projects.length),
      inBack: false,
      sx: 0,
      sy: 0,
      sz: 0,
      scale: 1,
      rotY: 0,
      rotX: 0,
      opacity: 1
    };
  });

  // Resize particle canvas cleanly
  let stageW = 0;
  let stageH = 0;
  function syncCanvasSize(w, h) {
    if (Math.round(w) === stageW && Math.round(h) === stageH) return;
    stageW = Math.round(w);
    stageH = Math.round(h);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    particleCanvas.width = Math.round(stageW * dpr);
    particleCanvas.height = Math.round(stageH * dpr);
    particleCanvas.style.width = `${stageW}px`;
    particleCanvas.style.height = `${stageH}px`;
    pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // Update editorial beat DOM cleanly only when beat changes
  let renderedBeatId = null;
  function syncBeatMarkup(beat) {
    const id = beat ? beat.id : null;
    if (id === renderedBeatId) return;
    renderedBeatId = id;
    if (!storyEl) return;
    if (!beat) {
      storyEl.innerHTML = "";
      storyEl.dataset.tone = "";
      return;
    }
    storyEl.dataset.tone = beat.tone || "";
    storyEl.innerHTML = `
      <span class="aw-beat-kicker">${beat.kicker}</span>
      <p class="aw-beat-headline">${beat.headline}</p>
      ${beat.subline ? `<p class="aw-beat-sub">${beat.subline}</p>` : ""}
      ${beat.attribution ? `<cite class="aw-beat-cite">${beat.attribution}</cite>` : ""}
      ${beat.meta ? `<span class="aw-beat-meta">${beat.meta}</span>` : ""}
    `;
  }

  // Smooth scroll progress state
  let prevNow = 0;
  let smoothProgress = 0;
  let elapsed = 0;

  function renderFrame(now) {
    requestAnimationFrame(renderFrame);

    const dt = Math.min(0.05, Math.max(0, (now - prevNow) / 1000));
    prevNow = now;

    // Suspend work when hero stage is offscreen or hidden (e.g. Recruiter 30s Brief mode)
    const stageRect = stageEl.getBoundingClientRect();
    if (!stageRect.height || !stageRect.width || stageRect.bottom < -40 || stageRect.top > window.innerHeight + 40) {
      return;
    }

    const still = reducedMotion.matches;
    const isMobile = isMobileMQ.matches;
    const w = stageRect.width;
    const h = stageRect.height;
    syncCanvasSize(w, h);

    // Compute normalized scroll progress p ∈ [0, 1] across the hero track
    const trackRect = stageEl.parentElement.getBoundingClientRect();
    const scrollable = Math.max(1, trackRect.height - stageRect.height);
    const rawProgress = still ? 0 : clamp((stageRect.top - trackRect.top) / scrollable, 0, 1);

    // Responsive snappy damping (settles smoothly in <140ms even after fast wheel jumps!)
    const gap = Math.abs(rawProgress - smoothProgress);
    const damp = still || gap > 0.22 ? 1 : 1 - Math.exp(-24 * dt);
    smoothProgress = mix(smoothProgress, rawProgress, damp);
    if (Math.abs(rawProgress - smoothProgress) < 0.0005) smoothProgress = rawProgress;
    if (!still) elapsed += dt;

    const p = smoothProgress;
    if (progressBarEl) progressBarEl.style.transform = `scaleX(${p.toFixed(4)})`;

    // Dynamic palm anchor calibrated directly against the live rendered portrait rectangle
    const pRect = portraitWrapEl.getBoundingClientRect();
    const handRect = palmMarkerEl.getBoundingClientRect();
    const palmX = handRect.left + handRect.width * 0.5 - stageRect.left;
    const palmY = handRect.top + handRect.height * 0.5 - stageRect.top;
    const portraitCx = pRect.left + pRect.width * 0.5 - stageRect.left;
    const portraitTop = pRect.top - stageRect.top;
    const portraitW = pRect.width;
    const portraitH = pRect.height;

    // Protected exclusion zones covering Avaneesh's head/face AND crossed-arms suit torso during resting orbit
    const faceCx = portraitCx + portraitW * 0.01;
    const faceCy = portraitTop + portraitH * 0.285;
    const faceRx = Math.max(isMobile ? 76 : 124, portraitW * (isMobile ? 0.34 : 0.31));
    const faceRy = Math.max(isMobile ? 96 : 150, portraitH * (isMobile ? 0.26 : 0.25));
    const torsoCy = portraitTop + portraitH * 0.56;
    const torsoRx = Math.max(isMobile ? 90 : 172, portraitW * (isMobile ? 0.38 : 0.41));
    const torsoRy = Math.max(isMobile ? 130 : 255, portraitH * (isMobile ? 0.36 : 0.42));

    // =======================================================================
    // 1. MULTI-STAGE PHOTOREALISTIC ARM ANIMATION & WARDROBE TRANSITIONS
    // =======================================================================
    // Scene 02 arm uncrossing: 0.115 -> 0.205 maps across 4 matched portrait frames!
    const armStage = smootherstep(0.115, 0.208, p) * 3; // 0..3 across [crossed, uncross1, uncross2, suit-palm]

    // Find active narrative beat (Scenes 03..08)
    let activeBeat = null;
    let beatLocal = 0;
    let beatAlpha = 0;
    for (const beat of SCENE_BEATS) {
      if (p >= beat.start && p <= beat.end) {
        activeBeat = beat;
        beatLocal = (p - beat.start) / (beat.end - beat.start);
        beatAlpha = smoothstep(0, 0.16, beatLocal) * smoothstep(0, 0.16, 1 - beatLocal);
        break;
      }
    }

    const activeRole = activeBeat ? activeBeat.role : -1; // -1 = none/FP, 0..3 = 4 roles, 4 = convergence quartet
    const isWardrobeRole = activeRole >= 0 && activeRole <= 3;

    // Camera push-in (Scene 09: 0.86 -> 0.93) and Portrait fade-out (0.90 -> 0.96)
    // Keep Avaneesh rock-solid centered (subtle scale only, zero horizontal drift!)
    const camPush = smootherstep(0.86, 0.94, p);
    const portraitFade = 1 - smoothstep(0.89, 0.955, p);
    const portraitScale = 1 + camPush * (isMobile ? 0.08 : 0.11);

    portraitWrapEl.style.opacity = String(portraitFade);
    portraitWrapEl.style.transform = `scale(${portraitScale.toFixed(4)})`;

    // Cross-blend ONLY consecutive arm frames during uncrossing so movement looks sequential & physical
    const suitBaseMult = isWardrobeRole ? 1 - beatAlpha : 1;
    poseImgs.forEach((img, idx) => {
      if (!img) return;
      let op = 0;
      if (idx === 0) op = clamp(1 - armStage);
      else if (idx === 1) op = armStage <= 1 ? clamp(armStage) : clamp(2 - armStage);
      else if (idx === 2) op = armStage <= 2 ? clamp(armStage - 1) : clamp(3 - armStage);
      else op = clamp(armStage - 2) * suitBaseMult;
      img.style.opacity = String(op.toFixed(3));
    });

    roleImgs.forEach((img, idx) => {
      if (!img) return;
      img.style.opacity = idx === activeRole ? String(beatAlpha.toFixed(3)) : "0";
    });

    // Foreground finger overlay shows whenever open palm is active (holding sphere or 3D prop)
    const palmOpenFactor = clamp(armStage - 2.35) / 0.65;
    if (palmFgEl) {
      const fgOp = palmOpenFactor * portraitFade * (activeRole >= 0 || (p > 0.18 && p < 0.25) || p > 0.84 ? 1 : 0);
      palmFgEl.style.opacity = String(fgOp.toFixed(3));
    }

    // Dynamic ambient studio backdrop glow & warm palm bounce light
    if (studioGlowEl) {
      let glowColor = "rgba(215, 173, 121, 0.10)";
      if (activeRole === 0) glowColor = "rgba(114, 184, 203, 0.13)";
      else if (activeRole === 1) glowColor = "rgba(165, 178, 152, 0.11)";
      else if (activeRole === 2) glowColor = "rgba(184, 117, 66, 0.16)";
      else if (activeRole === 3) glowColor = "rgba(114, 184, 203, 0.16)";
      else if (activeBeat && activeBeat.id === "first-principles") glowColor = "rgba(215, 173, 121, 0.05)";
      studioGlowEl.style.background = `radial-gradient(ellipse 46% 52% at ${portraitCx}px ${portraitTop + portraitH * 0.42}px, ${glowColor}, transparent 72%)`;
    }

    if (palmGlowEl) {
      const holdGlow =
        (smoothstep(0.175, 0.215, p) * (1 - smoothstep(0.232, 0.258, p))) +
        (activeRole >= 0 ? beatAlpha * 0.92 : 0) +
        (smoothstep(0.86, 0.90, p) * (1 - smoothstep(0.94, 0.98, p)));
      palmGlowEl.style.left = `${palmX}px`;
      palmGlowEl.style.top = `${palmY - 6}px`;
      palmGlowEl.style.opacity = String(clamp(holdGlow, 0, 1).toFixed(3));
      const isCoolPalm = activeRole === 0 || activeRole === 3;
      palmGlowEl.style.background = isCoolPalm
        ? "radial-gradient(circle, rgba(114,184,203,0.45) 0%, rgba(114,184,203,0.12) 48%, transparent 74%)"
        : "radial-gradient(circle, rgba(215,173,121,0.52) 0%, rgba(184,117,66,0.16) 48%, transparent 74%)";
    }

    // =======================================================================
    // 2. EDITORIAL QUOTE / IDENTITY COPY PANEL
    // =======================================================================
    syncBeatMarkup(activeBeat);
    if (storyEl) {
      const liftY = (1 - smoothstep(0, 0.24, beatLocal)) * 18 - smoothstep(0.82, 1, beatLocal) * 14;
      storyEl.style.opacity = String(beatAlpha.toFixed(3));
      storyEl.style.transform = `translate3d(0, ${liftY.toFixed(1)}px, 0)`;
    }

    // Hero opening title fades gently as spiral begins, dock dims cleanly during filmstrip handoff
    const introHeadingOp = 1 - smoothstep(0.11, 0.175, p);
    if (headEl) {
      const titleBlock = headEl.querySelector(".aw-hero-title");
      if (titleBlock) titleBlock.style.opacity = String(introHeadingOp.toFixed(3));
    }
    const tapeUnroll = smootherstep(0.925, 1.0, p);
    if (dockEl) dockEl.style.opacity = String((1 - smoothstep(0.91, 0.96, p)).toFixed(3));

    // =======================================================================
    // 3. 3D HERO PROPS ABOVE PALM (SCENES 04–08)
    // =======================================================================
    const propSize = Math.min(h * (isMobile ? 0.36 : 0.42), w * (isMobile ? 0.54 : 0.38), 340);
    const propLiftFactors = [0.29, 0.33, 0.26, 0.33, 0.32];
    const propY = palmY - propSize * (propLiftFactors[Math.max(0, activeRole)] || 0.31);
    const propX = palmX + (activeRole === 1 ? 4 : 0);
    const propProgress = clamp(beatLocal * 1.25);

    if (propsEngine) {
      propsEngine.render(activeRole, elapsed, propProgress, propX, propY, propSize, beatAlpha, { isMobile });
    } else if (fallbackPropEl) {
      const names = ["PCB Prototype", "Exploded Bio-Tracker", "SPILL Ceramic Mug", "Dobby AI Companion", "Discipline Quartet"];
      fallbackPropEl.hidden = activeRole < 0 || beatAlpha < 0.02;
      fallbackPropEl.textContent = names[activeRole] || "";
      fallbackPropEl.style.left = `${propX}px`;
      fallbackPropEl.style.top = `${propY}px`;
      fallbackPropEl.style.opacity = String(beatAlpha);
    }

    // =======================================================================
    // 4. FLOATING GLASS PROJECT TILES — CENTERED VORTEX SPIRAL -> PALM -> CLEAN S-SPIRAL DOWN
    // =======================================================================
    const firstSpiral = smootherstep(0.085, 0.215, p);
    const firstDissolve = smoothstep(0.228, 0.262, p);
    const returnIn = smoothstep(0.835, 0.875, p);
    const secondSpiral = smootherstep(0.855, 0.922, p);
    const isReturnPhase = p >= 0.81;

    const tileVisibility = isReturnPhase ? returnIn : 1 - firstDissolve;
    const sphereRadius = Math.min(w * (isMobile ? 0.14 : 0.092), h * 0.118, 120);
    const sphereCenterX = mix(palmX, w * 0.5, camPush * 0.72);
    const sphereCenterY = mix(palmY - sphereRadius * 0.92, h * 0.34, camPush * 0.52);

    // Pure, unmistakable continuous S-curve matching filmstrip.js (spirals down cleanly with ZERO scatter!)
    const stripAmp = Math.min(w * (isMobile ? 0.25 : 0.27), 270);
    const sCurvePoint = (u) => {
      const sWave = Math.sin(u * Math.PI * 2.0 - Math.PI * 0.12) * Math.sin(u * Math.PI * 0.92 + 0.14);
      return {
        x: w * 0.5 + sWave * stripAmp,
        y: h * (0.12 + u * 0.78),
        z: Math.cos(u * Math.PI * 2.0)
      };
    };

    // Flagship 5 tiles that unspool sequentially along the clean S-curve into "Recent things I've shipped."
    const recentOrder = tiles.filter((it) => it.project.recentFlow);
    const recentIndexMap = new Map(recentOrder.map((it, idx) => [it.project.id, idx]));

    // 4a. Compute target 3D world-projected positions for all tiles
    const tileW = isMobile ? 96 : Math.min(182, Math.max(138, w * 0.128));
    const tileH = isMobile ? 54 : 92;

    // Clean mobile perimeter halo slots framing Avaneesh without covering his face or sleeves
    const mobileOrbitSlots = [
      [0.15, 0.18], [0.85, 0.18],
      [0.14, 0.34], [0.86, 0.34],
      [0.13, 0.52], [0.87, 0.52],
      [0.14, 0.70], [0.86, 0.70],
      [0.50, 0.84]
    ];

    tiles.forEach((item, i) => {
      const { slot, fib } = item;
      const hidden = tileVisibility < 0.01;
      item.button.hidden = hidden;
      item.button.style.display = hidden ? "none" : "flex";
      if (hidden) {
        item.button.style.opacity = "0";
        return;
      }

      let tx = 0;
      let ty = 0;
      let tz = 0;
      let scale = 1;
      let rotY = 0;
      let rotX = 0;
      let op = tileVisibility;

      if (!isReturnPhase) {
        // --- SCENE 01–02 (00–23%): Smooth 3D Orbit around centered Avaneesh -> Tight Vortex Spiral into Open Palm ---
        const stagger = i * 0.014;
        const conv = smootherstep(stagger, 1.0, firstSpiral);
        const orbitAngle = slot.angle + (still ? 0 : elapsed * slot.speed);
        const rxInit = w * (isMobile ? 0.38 : slot.radiusX);
        const ryInit = h * (isMobile ? 0.25 : slot.radiusY);

        // Rich, uninterrupted 2-turn clockwise vortex spiral straight into the palm!
        const turns = still ? 0 : 2.0;
        const spiralAngle = orbitAngle + turns * Math.PI * 2 * conv;
        const spiralR = mix(rxInit, sphereRadius * 0.88, Math.pow(conv, 0.82));
        const spiralDepthR = mix(ryInit * 0.72, sphereRadius * 0.88, conv);

        // Spiral center glides smoothly from Avaneesh's centered torso to his open palm
        const cx = mix(portraitCx, palmX, smootherstep(0.22, 0.92, conv));
        const baseY = portraitTop + portraitH * (0.48 + slot.yBias);
        const helixLift = -Math.sin(conv * Math.PI) * h * 0.11;
        const cy = mix(baseY, palmY - sphereRadius * 0.94, conv) + helixLift;

        let hx = cx + Math.cos(spiralAngle) * spiralR;
        let hz = Math.sin(spiralAngle) * spiralDepthR;
        let hy =
          cy +
          Math.sin(elapsed * slot.drift + i) * (isMobile ? 5 : 10) * (1 - conv) +
          (hz / Math.max(1, spiralDepthR)) * mix(h * 0.10, sphereRadius * 0.28, conv);

        if (isMobile && conv < 0.30) {
          const [mxPct, myPct] = mobileOrbitSlots[i % mobileOrbitSlots.length];
          const mobX = w * mxPct + Math.cos(elapsed * 0.7 + i) * 4;
          const mobY = h * myPct + Math.sin(elapsed * 0.9 + i) * 5;
          const blendOut = smootherstep(0.0, 0.30, conv);
          hx = mix(mobX, hx, blendOut);
          hy = mix(mobY, hy, blendOut);
          hz = mix(i % 2 ? 0.4 : -0.02, hz, blendOut);
        }

        // Final Fibonacci sphere rotating cleanly above his open palm
        const sphereSpin = still ? 0 : elapsed * 0.72;
        const cosS = Math.cos(sphereSpin);
        const sinS = Math.sin(sphereSpin);
        const fx = (fib.x * cosS - fib.z * sinS) * sphereRadius;
        const fz = (fib.x * sinS + fib.z * cosS) * sphereRadius;
        const fy = fib.y * sphereRadius * 0.86;

        const lockSphere = smootherstep(0.76, 1.0, conv);
        tx = mix(hx, palmX + fx, lockSphere);
        ty = mix(hy, palmY - sphereRadius * 0.92 + fy, lockSphere);
        tz = mix(hz, fz, lockSphere);

        const maxZ = Math.max(1, mix(ryInit * 0.72, sphereRadius, conv));
        const normZ = clamp(tz / maxZ, -1, 1);

        const depthScale = 0.86 + 0.22 * ((normZ + 1) * 0.5);
        const sphereScale = isMobile ? 0.44 : 0.48;
        scale = mix(depthScale, sphereScale * (0.82 + 0.34 * ((normZ + 1) * 0.5)), conv);
        scale *= 1 - firstDissolve * 0.38;

        rotY = still ? 0 : clamp((tx - cx) / Math.max(1, w * 0.35), -1, 1) * -22 * (1 - lockSphere * 0.5);
        rotX = still ? 0 : clamp((ty - h * 0.5) / Math.max(1, h * 0.45), -1, 1) * 10;
        item.sz = normZ;
      } else {
        // --- SCENE 08 -> 09 -> 10: ZERO SCATTER! Emerge in a tight palm spiral -> Unspool smoothly DOWN the S-Curve! ---
        const spRot = still ? 0 : elapsed * 0.85 + secondSpiral * Math.PI * 2.4;
        const bigSphereR = sphereRadius * (0.55 + returnIn * 0.45 + camPush * 0.35);
        const fx = (fib.x * Math.cos(spRot) - fib.z * Math.sin(spRot)) * bigSphereR;
        const fz = (fib.x * Math.sin(spRot) + fib.z * Math.cos(spRot)) * bigSphereR;
        const fy = fib.y * bigSphereR * 0.84;

        const px = sphereCenterX + fx;
        const py = sphereCenterY + fy;
        const normZ = clamp(fz / Math.max(1, bigSphereR), -1, 1);

        // Scene 10 (0.925 -> 1.00): The 5 recent builds glide sequentially DOWN the S-curve spline!
        // Non-recent tiles gently taper away into the palm spiral so the S-curve has ZERO clutter or overlap!
        const recentIdx = recentIndexMap.has(item.project.id) ? recentIndexMap.get(item.project.id) : -1;
        if (recentIdx >= 0) {
          const rCount = Math.max(1, recentOrder.length);
          const targetU = rCount === 1 ? 0.5 : 0.07 + (recentIdx / (rCount - 1)) * 0.84;
          // Sequential unspool: top card leads down the S-path, each card follows smoothly along the actual S-spline!
          const cardProg = smootherstep(recentIdx * 0.055, 0.50 + recentIdx * 0.055, tapeUnroll);
          const currentU = targetU * cardProg;
          const ptOnS = sCurvePoint(currentU);

          const enterSpline = smootherstep(0.0, 0.25, cardProg);
          tx = mix(px, ptOnS.x, enterSpline);
          ty = mix(py, ptOnS.y, enterSpline);
          item.sz = mix(normZ, 1.0, enterSpline);

          const spScale = (isMobile ? 0.50 : 0.56) * (0.85 + 0.3 * ((normZ + 1) * 0.5));
          const stripScale = isMobile ? 0.90 : 1.02;
          scale = mix(spScale, stripScale, enterSpline);
          rotY = still ? 0 : mix(normZ * 18, ptOnS.z * -10, enterSpline);
          rotX = still ? 0 : mix(0, 3, enterSpline);
        } else {
          // Supporting orbit tiles stay inside the compact palm spiral and fade cleanly as the S-ribbon unrolls
          tx = px;
          ty = py;
          item.sz = normZ;
          scale = (isMobile ? 0.44 : 0.48) * (1 - tapeUnroll * 0.55);
          op = tileVisibility * (1 - smoothstep(0.02, 0.32, tapeUnroll));
          rotY = still ? 0 : normZ * 20;
          rotX = 0;
        }
      }

      item.sx = tx;
      item.sy = ty;
      item.scale = scale;
      item.rotY = rotY;
      item.rotX = rotX;
      item.opacity = op;
    });

    // 4b. Gentle Face-Clearance Only During Resting Orbit (00%–08%) so the vortex spiral flows completely freely!
    const orbitWeight = !isReturnPhase ? 1 - smoothstep(0.05, 0.11, p) : 0;
    if (!isMobile && orbitWeight > 0.02) {
      const topGuard = isMobile ? 92 : 114;
      const botGuard = h - (isMobile ? 74 : 84);
      const sidePad = tileW * 0.54 + 10;

      for (let iter = 0; iter < 5; iter++) {
        // 1) Push tiles cleanly outside Avaneesh's Face/Eyes AND full suit/crossed-arms torso silhouette!
        for (const item of tiles) {
          if (item.button.hidden) continue;
          const dx = item.sx - faceCx;
          const dy = item.sy - faceCy;
          const rx = faceRx + tileW * 0.48;
          const ry = faceRy + tileH * 0.46;
          const normDist = Math.hypot(dx / rx, dy / ry);
          if (normDist < 1.0) {
            const ang = Math.atan2(dy / ry, dx / rx) || (item.index % 2 ? 0.2 : Math.PI - 0.2);
            const push = (1.0 - normDist) * orbitWeight;
            item.sx += Math.cos(ang) * rx * push * 1.05;
            item.sy += Math.sin(ang) * ry * push * 1.05;
          }

          // Keep resting-orbit tiles cleanly flanking his suit/tie/crossed arms (push left or right to nearest flank!)
          const tdx = item.sx - portraitCx;
          const tdy = item.sy - torsoCy;
          const trx = torsoRx + tileW * 0.50;
          const tryR = torsoRy + tileH * 0.35;
          const tNorm = Math.hypot(tdx / trx, tdy / tryR);
          if (tNorm < 1.0) {
            const flankDir = tdx === 0 ? (item.index % 2 === 0 ? -1 : 1) : Math.sign(tdx);
            const push = (1.0 - tNorm) * orbitWeight;
            item.sx += flankDir * trx * push * 0.92;
          }

          // Clamp within safe viewport margins (protecting top heading & bottom dock)
          item.sx = clamp(item.sx, sidePad, w - sidePad);
          item.sy = clamp(item.sy, topGuard + tileH * 0.45, botGuard - tileH * 0.45);
        }

        // 2) Pairwise collision avoidance so NO two tiles persistently overlap!
        const minDx = tileW * (isMobile ? 0.88 : 0.96);
        const minDy = tileH * (isMobile ? 0.92 : 1.02);
        for (let a = 0; a < tiles.length; a++) {
          const A = tiles[a];
          if (A.button.hidden) continue;
          for (let b = a + 1; b < tiles.length; b++) {
            const B = tiles[b];
            if (B.button.hidden) continue;
            const dx = B.sx - A.sx;
            const dy = B.sy - A.sy;
            const ox = minDx - Math.abs(dx);
            const oy = minDy - Math.abs(dy);
            if (ox > 0 && oy > 0) {
              const pushX = (dx >= 0 ? 1 : -1) * ox * 0.52 * orbitWeight;
              const pushY = (dy >= 0 ? 1 : -1) * oy * 0.52 * orbitWeight;
              if (ox < oy) {
                A.sx -= pushX;
                B.sx += pushX;
              } else {
                A.sy -= pushY;
                B.sy += pushY;
              }
            }
          }
        }
      }
    }

    // 4c. Apply transforms & true portrait-silhouette depth sorting (behind vs. in front of Avaneesh!)
    tiles.forEach((item) => {
      if (item.button.hidden) return;
      const shouldBeBack = !isReturnPhase && item.sz < -0.10 && portraitFade > 0.15;
      if (shouldBeBack !== item.inBack) {
        item.inBack = shouldBeBack;
        (shouldBeBack ? tilesBackEl : tilesFrontEl).append(item.button);
      }

      const depthDim = shouldBeBack ? 0.72 + 0.18 * (item.sz + 1) : 1.0;
      const lensDim = activeLens !== "all" && !item.project.lenses.includes(activeLens) ? 0.28 : 1.0;

      item.button.style.transform = `translate3d(${item.sx.toFixed(1)}px, ${item.sy.toFixed(1)}px, 0) translate(-50%, -50%) perspective(780px) rotateY(${item.rotY.toFixed(1)}deg) rotateX(${item.rotX.toFixed(1)}deg) scale(${item.scale.toFixed(3)})`;
      item.button.style.opacity = String((item.opacity * depthDim * lensDim).toFixed(3));
      item.button.style.zIndex = String(100 + Math.round(item.sz * 60));
      item.button.classList.toggle("is-back-depth", shouldBeBack);
    });

    // =======================================================================
    // 5. HERO EXIT 3D UNROLLING FILMSTRIP RIBBON (SCENE 10: 0.925 -> 1.00)
    // =======================================================================
    if (heroRibbon) {
      const ribbonProg = smootherstep(0.925, 0.995, p);
      const ribbonOp = smoothstep(0.922, 0.955, p);
      heroRibbon.render(w, h, palmX, palmY, ribbonProg, ribbonOp, elapsed);
    }

    // =======================================================================
    // 6. SCENE 03 PARTICLE DISSOLUTION + SUBTLE ATMOSPHERIC STUDIO DUST
    // =======================================================================
    pCtx.clearRect(0, 0, w, h);

    // Subtle atmospheric studio motes (calmed during First Principles)
    const moteAlpha = still ? 0 : activeBeat?.id === "first-principles" ? 0.12 : 0.24;
    if (moteAlpha > 0.01) {
      for (const m of ambientMotes) {
        const mx = (((m.x + elapsed * m.vx) % 1) + 1) % 1 * w;
        const my = (((m.y + elapsed * m.vy) % 1) + 1) % 1 * h;
        const twinkle = 0.5 + 0.5 * Math.sin(elapsed * 1.4 + m.phase);
        pCtx.fillStyle = `rgba(215, 173, 121, ${(moteAlpha * twinkle).toFixed(3)})`;
        pCtx.beginPath();
        pCtx.arc(mx, my, m.r, 0, Math.PI * 2);
        pCtx.fill();
      }
    }

    // Scene 03: Tile sphere dissolves into glowing amber/gold particles dispersing off the palm
    const burst = clamp((p - 0.226) / 0.052);
    if (!still && burst > 0.005 && burst < 0.995) {
      const fade = Math.sin(burst * Math.PI);
      const originX = palmX;
      const originY = palmY - sphereRadius * 0.86;
      for (const pt of burstParticles) {
        const swirl = pt.angle + burst * 2.2;
        const dist = burst * (isMobile ? 95 : 155) * pt.speed;
        const px = originX + Math.cos(swirl) * dist;
        const py = originY + Math.sin(swirl) * dist * 0.62 - burst * (isMobile ? 85 : 135) * pt.lift;
        const r = pt.size * (1 - burst * 0.45);
        pCtx.fillStyle = pt.gold
          ? `rgba(215, 173, 121, ${(fade * 0.88).toFixed(3)})`
          : `rgba(242, 237, 228, ${(fade * 0.72).toFixed(3)})`;
        pCtx.beginPath();
        pCtx.arc(px, py, Math.max(0.5, r), 0, Math.PI * 2);
        pCtx.fill();
      }
    }

    // =======================================================================
    // 7. CLEAN CHAPTER STATUS INDICATOR IN BOTTOM DOCK
    // =======================================================================
    if (statusEl) {
      let label = "Scroll to explore ↓";
      if (p < 0.12) label = "Scroll to explore ↓";
      else if (p < 0.23) label = "01 / My World in My Palm";
      else if (p < 0.30) label = "02 / First Principles";
      else if (p < 0.42) label = "03 / Electrical Engineer";
      else if (p < 0.54) label = "04 / Product Guy";
      else if (p < 0.66) label = "05 / Founder";
      else if (p < 0.78) label = "06 / AI Builder";
      else if (p < 0.86) label = "07 / One Way of Thinking";
      else if (p < 0.93) label = "08 / Everything Converges";
      else label = "Selected Work ↓";
      if (statusEl.textContent !== label) statusEl.textContent = label;
    }
  }

  requestAnimationFrame(renderFrame);

  return {
    skip() {
      if (onSkip) onSkip();
      else gallery?.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth" });
    },
    replay() {
      window.scrollTo({ top: 0, behavior: reducedMotion.matches ? "auto" : "smooth" });
    },
    setLens(id) {
      activeLens = id || "all";
    },
    focusProject(id) {
      focusedId = id;
      const found = id ? projects.find((x) => x.id === id) || null : null;
      if (onFocusChange) onFocusChange(found);
    },
    refreshLayout() {
      showcaseFilmstrip?.refresh();
    },
    dispose() {
      propsEngine?.dispose();
      heroRibbon?.dispose();
      showcaseFilmstrip?.dispose();
    }
  };
}
