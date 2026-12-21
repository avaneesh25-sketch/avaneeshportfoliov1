/**
 * THE KIT, ON A 3D MECHANICAL KEYBOARD (AP·65)
 * Chunky sculpted 3D molded PBT keycaps in real staggered mechanical keyboard rows
 * (ESC, TAB, CAPS, BACKSPACE, ENTER, CTRL, ALT, FN, and wide chamfered SPACEBAR)
 * with subtle WebAudio mechanical switch "thock" sound and Avaneesh's signature
 * rising circular logo medallion on every key press!
 */

export const KIT_CATEGORIES = [
  { id: "all", label: "All", count: 22, color: "#D7AD79" },
  { id: "ai", label: "AI & Local", count: 6, color: "#38BDF8" },
  { id: "eng", label: "Engineering", count: 6, color: "#34D399" },
  { id: "web", label: "Product & Web", count: 6, color: "#F59E0B" },
  { id: "ops", label: "Strategy & Ops", count: 4, color: "#FB7185" }
];

// Each tool defines real molded PBT keycap top, skirt, shadow, and crisp legend ink colors!
export const KIT_TOOLS = [
  {
    id: "ollama",
    name: "Ollama",
    short: "OLLAMA",
    cat: "ai",
    catLabel: "AI & Local",
    color: "#38BDF8",
    capTop: "#1f2937",
    capWall: "#0f172a",
    capInk: "#f8fafc",
    tilt: -0.9,
    usage: "Local LLM inference runtime powering everyday vs. reasoning model routing on consumer hardware with zero cloud API spend.",
    projects: ["dobby"],
    icon: `<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="18" r="8.2" stroke="currentColor" stroke-width="2.1"/><path d="M11 11.5C10.5 7.5 12.5 6 13.8 8.5M21 11.5C21.5 7.5 19.5 6 18.2 8.5" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/><circle cx="13" cy="17.5" r="1.5" fill="currentColor"/><circle cx="19" cy="17.5" r="1.5" fill="currentColor"/></svg>`
  },
  {
    id: "mcp",
    name: "MCP",
    short: "MCP",
    cat: "ai",
    catLabel: "AI & Local",
    color: "#06B6D4",
    capTop: "#0e7490",
    capWall: "#083344",
    capInk: "#ecfeff",
    tilt: 0.7,
    usage: "Model Context Protocol server integrations giving Dobby structured tool calling behind explicit human-in-the-loop approval gates.",
    projects: ["dobby"],
    icon: `<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="4" stroke="currentColor" stroke-width="2.1"/><circle cx="7" cy="9" r="2.5" fill="currentColor"/><circle cx="25" cy="9" r="2.5" fill="currentColor"/><circle cx="7" cy="23" r="2.5" fill="currentColor"/><circle cx="25" cy="23" r="2.5" fill="currentColor"/><path d="M9 10.5L13 13.5M23 10.5L19 13.5M9 21.5L13 18.5M23 21.5L19 18.5" stroke="currentColor" stroke-width="1.8"/></svg>`
  },
  {
    id: "python",
    name: "Python",
    short: "PY",
    cat: "ai",
    catLabel: "AI & Local",
    color: "#3B82F6",
    capTop: "#2563eb",
    capWall: "#1e3a8a",
    capInk: "#ffffff",
    tilt: -0.6,
    usage: "Core language behind Dobby’s local AI orchestrator, Blender V16 scene automation pipelines, and data analysis scripts.",
    projects: ["dobby", "cinematic-portfolio"],
    icon: `<svg viewBox="0 0 32 32" fill="none"><path d="M15.5 6h4a4 4 0 0 1 4 4v5h-9a3 3 0 0 0-3 3v3h-2a4 4 0 0 1-4-4v-3a4 4 0 0 1 4-4h7V9h-5V6h4Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M16.5 26h-4a4 4 0 0 1-4-4v-5h9a3 3 0 0 0 3-3v-3h2a4 4 0 0 1 4 4v3a4 4 0 0 1-4 4h-7v1h5v3h-4Z" stroke="#fde047" stroke-width="2" stroke-linejoin="round"/></svg>`
  },
  {
    id: "qt",
    name: "Qt Desktop",
    short: "Qt",
    cat: "ai",
    catLabel: "AI & Local",
    color: "#22C55E",
    capTop: "#15803d",
    capWall: "#052e16",
    capInk: "#f0fdf4",
    tilt: 1.0,
    usage: "Built Dobby’s lightweight native Windows desktop companion interface, approval prompts, and animated sprite layer.",
    projects: ["dobby"],
    icon: `<svg viewBox="0 0 32 32" fill="none"><rect x="5" y="7" width="22" height="18" rx="4" stroke="currentColor" stroke-width="2.1"/><text x="16" y="20" text-anchor="middle" fill="currentColor" font-family="monospace" font-weight="700" font-size="11">Qt</text></svg>`
  },
  {
    id: "sqlite",
    name: "SQLite",
    short: "SQLITE",
    cat: "ai",
    catLabel: "AI & Local",
    color: "#60A5FA",
    capTop: "#1d4ed8",
    capWall: "#172554",
    capInk: "#eff6ff",
    tilt: -0.8,
    usage: "Zero-dependency local persistence storing Dobby’s task inbox, user guidance history, and tool execution records.",
    projects: ["dobby"],
    icon: `<svg viewBox="0 0 32 32" fill="none"><ellipse cx="16" cy="9" rx="9" ry="3.6" stroke="currentColor" stroke-width="2"/><path d="M7 9v14c0 2 4 3.6 9 3.6s9-1.6 9-3.6V9" stroke="currentColor" stroke-width="2"/><path d="M7 16c0 2 4 3.6 9 3.6s9-1.6 9-3.6" stroke="currentColor" stroke-width="1.6" stroke-opacity=".8"/></svg>`
  },
  {
    id: "ai-models",
    name: "Claude · GPT · Codex",
    short: "AI",
    cat: "ai",
    catLabel: "AI & Local",
    color: "#FB923C",
    capTop: "#d97742",
    capWall: "#7c2d12",
    capInk: "#fff7ed",
    tilt: 0.6,
    usage: "Daily AI copilots for rapid prototyping, product teardowns, code reviews, and agentic workflow experiments.",
    projects: ["dobby", "wayfare-copilot", "chrysalis"],
    icon: `<svg viewBox="0 0 32 32" fill="none"><path d="M16 5v22M5 16h22M8.2 8.2l15.6 15.6M23.8 8.2L8.2 23.8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`
  },
  {
    id: "prosafe",
    name: "PROSAFE-RS",
    short: "PROSAFE",
    cat: "eng",
    catLabel: "Engineering",
    color: "#34D399",
    capTop: "#0f766e",
    capWall: "#042f2e",
    capInk: "#f0fdfa",
    tilt: 0.9,
    usage: "Yokogawa certified safety-instrumented system configuration & zero-defect commissioning across international refinery deployments.",
    projects: [],
    orgNote: "Yokogawa India · Certified",
    icon: `<svg viewBox="0 0 32 32" fill="none"><path d="M16 5l9 3.6v7.4c0 5.4-3.7 9.4-9 11-5.3-1.6-9-5.6-9-11V8.6L16 5Z" stroke="currentColor" stroke-width="2.1"/><path d="M12.5 16l2.4 2.5 4.8-5.2" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  },
  {
    id: "centum",
    name: "CENTUM VP",
    short: "DCS",
    cat: "eng",
    catLabel: "Engineering",
    color: "#38BDF8",
    capTop: "#0369a1",
    capWall: "#082f49",
    capInk: "#f0f9ff",
    tilt: -1.0,
    usage: "Distributed Control System (DCS) engineering and 100+ operator HMI graphics shaped directly by 10+ client discovery calls.",
    projects: [],
    orgNote: "Yokogawa India · Certified",
    icon: `<svg viewBox="0 0 32 32" fill="none"><rect x="5" y="7" width="22" height="14" rx="2.5" stroke="currentColor" stroke-width="2"/><path d="M9 16l4-5 4 3 5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 25h10M16 21v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`
  },
  {
    id: "esp32",
    name: "ESP32 & Arduino",
    short: "ESP32",
    cat: "eng",
    catLabel: "Engineering",
    color: "#2DD4BF",
    capTop: "#0d9488",
    capWall: "#134e4a",
    capInk: "#f0fdfa",
    tilt: 0.5,
    usage: "Embedded microcontroller prototyping, ECG/DHT11 sensor acquisition, and arrhythmia detection pipeline for the Wearable Bio-Tracker.",
    projects: ["wearable-bio-tracker"],
    icon: `<svg viewBox="0 0 32 32" fill="none"><rect x="9" y="9" width="14" height="14" rx="2.5" stroke="currentColor" stroke-width="2"/><path d="M13 5v4M19 5v4M13 23v4M19 23v4M5 13h4M5 19h4M23 13h4M23 19h4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="16" cy="16" r="2.2" fill="currentColor"/></svg>`
  },
  {
    id: "fusion360",
    name: "Fusion 360",
    short: "CAD",
    cat: "eng",
    catLabel: "Engineering",
    color: "#F97316",
    capTop: "#ea580c",
    capWall: "#7c2d12",
    capInk: "#fff7ed",
    tilt: -0.7,
    usage: "3D mechanical CAD modeling translating physiotherapist gait observations into clinical specifications for the Therapeutic Exoskeleton.",
    projects: ["therapeutic-exoskeleton", "tesla-turbine"],
    icon: `<svg viewBox="0 0 32 32" fill="none"><polygon points="16,5 26,11 26,21 16,27 6,21 6,11" stroke="currentColor" stroke-width="2"/><path d="M16 5v11m0 0l10-5m-10 5L6 11m10 5v11" stroke="currentColor" stroke-width="1.6" stroke-opacity=".85"/></svg>`
  },
  {
    id: "cpp",
    name: "C++",
    short: "C++",
    cat: "eng",
    catLabel: "Engineering",
    color: "#818CF8",
    capTop: "#4f46e5",
    capWall: "#1e1b4b",
    capInk: "#eef2ff",
    tilt: 0.9,
    usage: "Systems fundamentals and embedded firmware logic for real-time hardware sensor loops.",
    projects: ["wearable-bio-tracker"],
    icon: `<svg viewBox="0 0 32 32" fill="none"><text x="16" y="21" text-anchor="middle" fill="currentColor" font-family="monospace" font-weight="800" font-size="13">C++</text></svg>`
  },
  {
    id: "blender",
    name: "Blender",
    short: "3D",
    cat: "eng",
    catLabel: "Engineering",
    color: "#FB923C",
    capTop: "#f97316",
    capWall: "#9a3412",
    capInk: "#ffffff",
    tilt: -0.8,
    usage: "Authored the V16 interactive 3D studio workstation environment, camera choreography, and the original obsidian SPILL ceramic mug.",
    projects: ["cinematic-portfolio", "spill"],
    icon: `<svg viewBox="0 0 32 32" fill="none"><circle cx="17.5" cy="18" r="6.5" stroke="currentColor" stroke-width="2.2"/><circle cx="17.5" cy="18" r="2.4" fill="currentColor"/><path d="M12.5 14L7 11M11 18H5.5M13 21.5L8.5 25" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg>`
  },
  {
    id: "threejs",
    name: "Three.js · WebGL",
    short: "3JS",
    cat: "web",
    catLabel: "Product & Web",
    color: "#E5D5B5",
    capTop: "#27272a",
    capWall: "#09090b",
    capInk: "#f4ede2",
    tilt: -0.6,
    usage: "Built this `/work` portfolio’s real-time 3D props (PCB, exploded wearable, SPILL mug + GLSL steam) and CatmullRomCurve3 filmstrip.",
    projects: ["cinematic-portfolio"],
    icon: `<svg viewBox="0 0 32 32" fill="none"><polygon points="16,5 27,25 5,25" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><polygon points="16,12 21.5,22 10.5,22" stroke="currentColor" stroke-width="1.5" stroke-opacity=".8"/></svg>`
  },
  {
    id: "figma",
    name: "Figma",
    short: "FIGMA",
    cat: "web",
    catLabel: "Product & Web",
    color: "#A855F7",
    capTop: "#7e22ce",
    capWall: "#3b0764",
    capInk: "#faf5ff",
    tilt: 0.8,
    usage: "Product UX wireframing, customer journey mapping, onboarding teardown flows, and interface prototyping.",
    projects: ["casify", "7-senses", "pepperfry"],
    icon: `<svg viewBox="0 0 32 32" fill="none"><rect x="10.5" y="5" width="5.5" height="7" rx="2.75" stroke="currentColor" stroke-width="1.8"/><rect x="16" y="5" width="5.5" height="7" rx="2.75" stroke="currentColor" stroke-width="1.8"/><rect x="10.5" y="12" width="5.5" height="7" rx="2.75" stroke="currentColor" stroke-width="1.8"/><circle cx="18.75" cy="15.5" r="3" stroke="currentColor" stroke-width="1.8"/><path d="M10.5 22.5a3 3 0 0 1 3-3H16v3a3 3 0 1 1-5.5 0Z" stroke="currentColor" stroke-width="1.8"/></svg>`
  },
  {
    id: "web",
    name: "HTML · CSS · JS",
    short: "JS",
    cat: "web",
    catLabel: "Product & Web",
    color: "#FACC15",
    capTop: "#ca8a04",
    capWall: "#713f12",
    capInk: "#fefce8",
    tilt: -0.9,
    usage: "Zero-framework ES modules powering this interactive portfolio, Ship or Kill swipe deck, and Casify’s interactive mockups.",
    projects: ["cinematic-portfolio", "casify"],
    icon: `<svg viewBox="0 0 32 32" fill="none"><path d="M11 10l-5 6 5 6M21 10l5 6-5 6M18 8l-4 16" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  },
  {
    id: "github",
    name: "GitHub",
    short: "GIT",
    cat: "web",
    catLabel: "Product & Web",
    color: "#E2E8F0",
    capTop: "#18181b",
    capWall: "#000000",
    capInk: "#ffffff",
    tilt: 0.7,
    usage: "Version control and public repositories for `dobby-local-ai-agent`, `CASSIFY`, and `avaneeshportfoliov1`.",
    projects: ["dobby", "casify", "cinematic-portfolio"],
    icon: `<svg viewBox="0 0 32 32" fill="none"><path d="M16 6a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.2-3.4-1.2-.5-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.2-.2-4.6-1.1-4.6-4.9 0-1.1.4-2 1-2.7-.1-.2-.4-1.3.1-2.6 0 0 .8-.3 2.7 1a9.4 9.4 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .5 1.3.2 2.4.1 2.6.6.7 1 1.6 1 2.7 0 3.8-2.4 4.7-4.6 4.9.4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5A10 10 0 0 0 16 6Z" fill="currentColor"/></svg>`
  },
  {
    id: "shopify",
    name: "Shopify",
    short: "SHOP",
    cat: "web",
    catLabel: "Product & Web",
    color: "#4ADE80",
    capTop: "#1b3a2d",
    capWall: "#0a1b14",
    capInk: "#eef1ea",
    tilt: -0.5,
    usage: "Customized the 7 Senses storefront theme, 30+ SKU catalogue UX, and checkout/payment integration reaching 1,000+ users.",
    projects: ["7-senses"],
    icon: `<svg viewBox="0 0 32 32" fill="none"><path d="M9 11h14l1.5 15H7.5L9 11Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12.5 11V9a3.5 3.5 0 0 1 7 0v2" stroke="currentColor" stroke-width="2"/></svg>`
  },
  {
    id: "meta-ads",
    name: "Meta Ads",
    short: "META",
    cat: "web",
    catLabel: "Product & Web",
    color: "#60A5FA",
    capTop: "#1d4ed8",
    capWall: "#172554",
    capInk: "#ffffff",
    tilt: 0.9,
    usage: "Owned paid acquisition creatives, audience targeting, and conversion experiments scaling 7 Senses storefront traffic.",
    projects: ["7-senses", "perfora"],
    icon: `<svg viewBox="0 0 32 32" fill="none"><path d="M6.5 19.5c0-4.4 2.4-8.5 5.2-8.5 2.4 0 4.3 3.2 4.3 3.2s1.9-3.2 4.3-3.2c2.8 0 5.2 4.1 5.2 8.5 0 2.5-1.3 4-3 4-2.2 0-3.7-2.6-6.5-7.2-2.8 4.6-4.3 7.2-6.5 7.2-1.7 0-3-1.5-3-4Z" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/></svg>`
  },
  {
    id: "sql",
    name: "SQL",
    short: "SQL",
    cat: "ops",
    catLabel: "Strategy & Ops",
    color: "#E2C59F",
    capTop: "#e8dfd0",
    capWall: "#9c8f7b",
    capInk: "#161412",
    tilt: -0.7,
    usage: "Product metrics querying, cohort retention diagnostics, and structured funnel analysis.",
    projects: ["perfora", "7-senses"],
    icon: `<svg viewBox="0 0 32 32" fill="none"><text x="16" y="21" text-anchor="middle" fill="currentColor" font-family="monospace" font-weight="800" font-size="12">SQL</text></svg>`
  },
  {
    id: "excel",
    name: "Excel Modeling",
    short: "XLS",
    cat: "ops",
    catLabel: "Strategy & Ops",
    color: "#22C55E",
    capTop: "#16a34a",
    capWall: "#14532d",
    capInk: "#ffffff",
    tilt: 0.6,
    usage: "Unit economics, CAC/ROAS sensitivity scenarios, and 3-year growth P&L models for Perfora, Chrysalis, and 7 Senses.",
    projects: ["perfora", "chrysalis", "7-senses"],
    icon: `<svg viewBox="0 0 32 32" fill="none"><rect x="6" y="6" width="20" height="20" rx="3" stroke="currentColor" stroke-width="2"/><path d="M12 11l8 10M20 11l-8 10" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`
  },
  {
    id: "ppt",
    name: "Executive Decks",
    short: "PPT",
    cat: "ops",
    catLabel: "Strategy & Ops",
    color: "#F43F5E",
    capTop: "#dc2626",
    capWall: "#7f1d1d",
    capInk: "#fff1f2",
    tilt: -0.8,
    usage: "Decision-ready leadership dashboards at Yokogawa and competition/consulting decks for Chrysalis, Pepperfry, Perfora, SPILL, and Coffee Koffee.",
    projects: ["chrysalis", "pepperfry", "perfora", "spill", "coffee-koffee"],
    icon: `<svg viewBox="0 0 32 32" fill="none"><rect x="5" y="7" width="22" height="15" rx="2.5" stroke="currentColor" stroke-width="2"/><path d="M10 15h5M10 18h9M16 22v4M12 26h8" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`
  },
  {
    id: "blynk",
    name: "Blynk IoT",
    short: "BLYNK",
    cat: "ops",
    catLabel: "Strategy & Ops",
    color: "#34D399",
    capTop: "#059669",
    capWall: "#064e3b",
    capInk: "#ecfdf5",
    tilt: 0.7,
    usage: "Real-time cloud telemetry pipeline streaming heart rate, SpO2, muscle activation, and arrhythmia alerts from the Wearable Bio-Tracker.",
    projects: ["wearable-bio-tracker"],
    icon: `<svg viewBox="0 0 32 32" fill="none"><path d="M9.5 21.5a6 6 0 0 1 1-11.8 7 7 0 0 1 13.3 2.3A4.5 4.5 0 0 1 23 21.5H9.5Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="16" cy="16.5" r="2.2" fill="currentColor"/></svg>`
  }
];

// Synthesize a subtle, authentic tactile mechanical-switch "thock" click via WebAudio API
let audioCtx = null;
function playMechanicalThock(pitch = 1.0) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const now = audioCtx.currentTime;

    // Short damped low-mid body thock
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(195 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(62 * pitch, now + 0.032);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.04);

    // Crisp switch tactile click transient
    const noiseLen = Math.floor(audioCtx.sampleRate * 0.014);
    const buf = audioCtx.createBuffer(1, noiseLen, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / noiseLen);
    }
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    const filt = audioCtx.createBiquadFilter();
    filt.type = "bandpass";
    filt.frequency.value = 1850 * pitch;
    const ng = audioCtx.createGain();
    ng.gain.setValueAtTime(0.08, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.014);
    src.connect(filt);
    filt.connect(ng);
    ng.connect(audioCtx.destination);
    src.start(now);
  } catch {
    // Audio optional
  }
}

export function initKitKeyboard(root, { projects = [], onOpenProject } = {}) {
  if (!root) return;

  let activeCat = "all";
  let selectedId = null;
  let flightToken = 0;
  const projMap = new Map(projects.map((p) => [p.id, p]));
  const toolMap = new Map(KIT_TOOLS.map((t) => [t.id, t]));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function closeDrawer(withSound = false) {
    selectedId = null;
    if (withSound) playMechanicalThock(0.82);
    const drawer = root.querySelector("#kitPopDrawer");
    if (drawer) {
      drawer.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
    }
    const lcdTitle = root.querySelector("#kitLcdTitle");
    const lcdCat = root.querySelector("#kitLcdCat");
    if (lcdTitle) lcdTitle.textContent = "PRESS ANY KEY OR SPACE";
    if (lcdCat) lcdCat.textContent = "22 TOOLS";
    root.querySelectorAll(".kb-key").forEach((k) => {
      k.classList.remove("is-selected", "is-struck");
      k.setAttribute("aria-pressed", "false");
    });
  }

  function launchKeySparks(x, y, color) {
    if (reducedMotion.matches) return;
    for (let i = 0; i < 8; i++) {
      const spark = document.createElement("span");
      spark.className = "kb-key-spark";
      const ang = (i / 8) * Math.PI * 2 + Math.random() * 0.4;
      const dist = 28 + Math.random() * 28;
      spark.style.left = `${x}px`;
      spark.style.top = `${y}px`;
      spark.style.background = color;
      spark.style.boxShadow = `0 0 8px ${color}`;
      document.body.appendChild(spark);
      const anim = spark.animate(
        [
          { transform: "translate(-50%, -50%) scale(1.2)", opacity: 1 },
          {
            transform: `translate(calc(-50% + ${(Math.cos(ang) * dist).toFixed(1)}px), calc(-50% + ${(Math.sin(ang) * dist - 14).toFixed(1)}px)) scale(0.15)`,
            opacity: 0
          }
        ],
        { duration: 360 + Math.random() * 140, easing: "cubic-bezier(0.2, 0.85, 0.25, 1)", fill: "forwards" }
      );
      anim.onfinish = () => spark.remove();
    }
  }

  function flyOrbFromKeyToStage(tool, keyEl, targetOrbEl, myToken) {
    if (reducedMotion.matches || !keyEl || !targetOrbEl) {
      if (targetOrbEl) targetOrbEl.style.opacity = "1";
      return;
    }

    const startRect = keyEl.getBoundingClientRect();
    const startX = startRect.left + startRect.width * 0.5;
    const startY = startRect.top + startRect.height * 0.45;
    launchKeySparks(startX, startY, tool.color);

    // Hold target medallion hidden while the real circular emblem flies up from the keycap!
    targetOrbEl.style.opacity = "0";

    // Measure destination right after layout settles (one frame after drawer opens)
    requestAnimationFrame(() => {
      if (myToken !== flightToken) return;
      const endRect = targetOrbEl.getBoundingClientRect();
      // If drawer is still expanding from height 0, compute predicted landing center cleanly
      const drawerRect = root.querySelector("#kitPopDrawer")?.getBoundingClientRect();
      const endX = endRect.width > 10 ? endRect.left + endRect.width * 0.5 : (drawerRect ? drawerRect.left + 74 : startX);
      const endY = endRect.height > 10 ? endRect.top + endRect.height * 0.5 : (drawerRect ? drawerRect.top + 66 : startY - 170);

      const fly = document.createElement("div");
      fly.className = "kb-flying-orb";
      fly.style.background = `radial-gradient(circle at 30% 25%, rgba(255,255,255,0.28), transparent 58%), ${tool.capTop}`;
      fly.style.color = tool.capInk;
      fly.style.borderColor = tool.color;
      fly.style.boxShadow = `0 0 36px ${tool.color}88, 0 18px 34px rgba(0,0,0,0.65)`;
      fly.innerHTML = tool.icon;
      fly.style.left = `${startX}px`;
      fly.style.top = `${startY}px`;
      document.body.appendChild(fly);

      const dx = endX - startX;
      const dy = endY - startY;
      // Curved energetic arc popping upward out of the keycap before sweeping into the tab!
      const midX = dx * 0.36;
      const midY = Math.min(dy * 0.62, dy - 42);

      const anim = fly.animate(
        [
          { transform: "translate(-50%, -50%) scale(0.42) rotate(-18deg)", opacity: 0.95 },
          { transform: `translate(calc(-50% + ${midX.toFixed(1)}px), calc(-50% + ${midY.toFixed(1)}px)) scale(1.16) rotate(6deg)`, opacity: 1, offset: 0.56 },
          { transform: `translate(calc(-50% + ${dx.toFixed(1)}px), calc(-50% + ${dy.toFixed(1)}px)) scale(1.0) rotate(0deg)`, opacity: 1 }
        ],
        {
          duration: 410,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "forwards"
        }
      );

      anim.onfinish = () => {
        fly.remove();
        if (myToken !== flightToken) return;
        targetOrbEl.style.opacity = "1";
        targetOrbEl.classList.remove("is-landed");
        void targetOrbEl.offsetWidth;
        targetOrbEl.classList.add("is-landed");
      };
    });
  }

  function selectTool(id, animatePop = true, withSound = false) {
    const tool = toolMap.get(id);
    if (!tool) return;
    selectedId = tool.id;
    const myToken = ++flightToken;
    if (withSound) playMechanicalThock(0.92 + Math.random() * 0.16);

    const lcdTitle = root.querySelector("#kitLcdTitle");
    const lcdCat = root.querySelector("#kitLcdCat");
    if (lcdTitle) lcdTitle.textContent = tool.name.toUpperCase();
    if (lcdCat) lcdCat.textContent = tool.catLabel.toUpperCase();

    let pressedKeyEl = null;
    root.querySelectorAll(".kb-key").forEach((k) => {
      const isAct = k.dataset.toolId === tool.id;
      k.classList.toggle("is-selected", isAct);
      k.setAttribute("aria-pressed", String(isAct));
      if (isAct) {
        pressedKeyEl = k;
        k.classList.remove("is-struck");
        void k.offsetWidth;
        k.classList.add("is-struck");
      }
    });

    const drawer = root.querySelector("#kitPopDrawer");
    const stage = root.querySelector("#kitPopStage");
    if (!stage || !drawer) return;

    const projPills = (tool.projects || [])
      .map((pid) => projMap.get(pid))
      .filter(Boolean)
      .map(
        (p) =>
          `<button type="button" class="kb-proj-pill" data-open-proj="${p.id}">${p.title} ↗</button>`
      )
      .join("");

    const orgChip = tool.orgNote
      ? `<span class="kb-org-pill">${tool.orgNote}</span>`
      : "";

    stage.style.setProperty("--pop-color", tool.color);
    stage.innerHTML = `
      <div class="kb-orb-wrap" id="kitOrbTarget">
        <div class="kb-orb-ring" aria-hidden="true"></div>
        <div class="kb-orb-circle" style="background:radial-gradient(circle at 30% 25%, rgba(255,255,255,0.22), transparent 58%), ${tool.capTop}; color:${tool.capInk}; border-color:${tool.color};">
          ${tool.icon}
        </div>
      </div>
      <div class="kb-pop-copy">
        <div class="kb-pop-meta">
          <span class="kb-pop-cat" style="color:${tool.color}">${tool.catLabel}</span>
          <strong>${tool.name}</strong>
        </div>
        <p>${tool.usage}</p>
        ${
          projPills || orgChip
            ? `<div class="kb-pop-links">
                 <span class="kb-pop-used-label">USED IN</span>
                 ${orgChip}${projPills}
               </div>`
            : ""
        }
      </div>
      <button type="button" class="kb-pop-close" id="kitPopClose" aria-label="Close tool panel" title="Close (ESC)">×</button>
    `;

    // Smoothly unfold drawer open on click!
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");

    const targetOrb = stage.querySelector("#kitOrbTarget");
    if (animatePop) {
      flyOrbFromKeyToStage(tool, pressedKeyEl, targetOrb, myToken);
    }

    stage.querySelector("#kitPopClose")?.addEventListener("click", () => closeDrawer(true));
    stage.querySelectorAll("[data-open-proj]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const found = projMap.get(btn.dataset.openProj);
        if (found && onOpenProject) onOpenProject(found);
      });
    });
  }

  function applyFilter(catId) {
    activeCat = catId;
    root.querySelectorAll(".kb-cat-btn").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.cat === catId));
    });
    root.querySelectorAll(".kb-key").forEach((k) => {
      const match = catId === "all" || k.dataset.cat === catId;
      k.classList.toggle("is-dim", !match);
    });
  }

  function renderToolKey(id) {
    const t = toolMap.get(id);
    if (!t) return "";
    return `
      <button
        type="button"
        class="kb-key kb-3d-key"
        data-tool-id="${t.id}"
        data-cat="${t.cat}"
        style="--cap-top:${t.capTop}; --cap-wall:${t.capWall}; --cap-ink:${t.capInk}; --key-color:${t.color}; --key-tilt:${t.tilt}deg;"
        aria-label="${t.name} (${t.catLabel})"
        aria-pressed="false"
      >
        <span class="kb-3d-skirt">
          <span class="kb-3d-dish">
            <span class="kb-key-icon">${t.icon}</span>
            <span class="kb-key-sub">${t.short}</span>
          </span>
        </span>
      </button>`;
  }

  function renderModKey(label, extraClass = "", action = "") {
    return `
      <button
        type="button"
        class="kb-3d-key kb-mod-key ${extraClass}"
        ${action ? `data-mod-action="${action}"` : ""}
        aria-label="${label}"
      >
        <span class="kb-3d-skirt">
          <span class="kb-3d-dish">
            <span class="kb-mod-legend">${label}</span>
          </span>
        </span>
      </button>`;
  }

  // Real staggered 65% mechanical keyboard rows!
  const row1 = ["ollama", "mcp", "python", "qt", "sqlite", "ai-models", "prosafe", "centum"];
  const row2 = ["esp32", "fusion360", "cpp", "blender", "threejs", "figma", "web"];
  const row3 = ["github", "shopify", "meta-ads", "sql", "excel", "ppt", "blynk"];

  root.innerHTML = `
    <div class="kb-shell">
      <!-- Hidden Drawer Until Key/Spacebar Click (Unfolds Smoothly & Catches Flying Circular Logo!) -->
      <div class="kb-pop-drawer" id="kitPopDrawer" aria-hidden="true">
        <div class="kb-pop-drawer-inner">
          <div class="kb-pop-stage" id="kitPopStage" aria-live="polite"></div>
        </div>
      </div>

      <!-- 3D Perspective Machined Mechanical Keyboard Chassis (AP·65) -->
      <div class="kb-desk-wrap">
        <div class="kb-chassis kb-chassis--3d">
          <div class="kb-chassis-top">
            <div class="kb-model-tag">AP · 65</div>
            <div class="kb-lcd" role="status">
              <span id="kitLcdTitle">PRESS ANY KEY OR SPACE</span>
              <span class="kb-lcd-right" id="kitLcdCat">22 TOOLS</span>
            </div>
            <div class="kb-leds" aria-hidden="true">
              <i style="background:#34d399; box-shadow:0 0 8px #34d399;"></i>
              <i style="background:#f59e0b; box-shadow:0 0 8px #f59e0b;"></i>
              <i style="background:#38bdf8; box-shadow:0 0 8px #38bdf8;"></i>
            </div>
            <button type="button" class="kb-knob" id="kitKnob" title="Cycle category filter" aria-label="Cycle tool category">
              <span></span>
            </button>
          </div>

          <div class="kb-cat-bar" role="group" aria-label="Filter keyboard tools">
            ${KIT_CATEGORIES.map(
              (c) => `
              <button type="button" class="kb-cat-btn" data-cat="${c.id}" aria-pressed="${c.id === "all"}">
                <i style="background:${c.color}"></i>
                <span>${c.label}</span>
                <small>${String(c.count).padStart(2, "0")}</small>
              </button>`
            ).join("")}
          </div>

          <div class="kb-plate">
            <!-- Row 1: ESC + 8 tool keys + DEL -->
            <div class="kb-mech-row kb-mech-row--1">
              ${renderModKey("ESC", "kb-mod--accent", "reset")}
              ${row1.map(renderToolKey).join("")}
              ${renderModKey("⌫", "kb-mod--w12", "prev")}
            </div>

            <!-- Row 2: TAB (1.4u) + 7 tool keys + NEXT -->
            <div class="kb-mech-row kb-mech-row--2">
              ${renderModKey("TAB", "kb-mod--w14", "next-cat")}
              ${row2.map(renderToolKey).join("")}
              ${renderModKey("NEXT ⇥", "kb-mod--w15", "next")}
            </div>

            <!-- Row 3: CAPS (1.65u) + 7 tool keys + ENTER (copper accent) -->
            <div class="kb-mech-row kb-mech-row--3">
              ${renderModKey("CAPS", "kb-mod--w16", "all")}
              ${row3.map(renderToolKey).join("")}
              ${renderModKey("ENTER ↵", "kb-mod--accent kb-mod--w18", "open")}
            </div>

            <!-- Row 4: CTRL + ALT + WIDE 3D SPACEBAR + FN + ARROWS -->
            <div class="kb-mech-row kb-mech-row--4">
              ${renderModKey("CTRL", "kb-mod--w12", "all")}
              ${renderModKey("ALT", "kb-mod--w12", "next-cat")}
              <button type="button" class="kb-3d-key kb-spacebar-3d" id="kitSpacebar" aria-label="Press Space for a random tool">
                <span class="kb-3d-skirt">
                  <span class="kb-3d-dish">
                    <span>SPACE</span>
                    <small>launch a random tool</small>
                  </span>
                </span>
              </button>
              ${renderModKey("FN", "kb-mod--w12", "random")}
              ${renderModKey("◀", "kb-mod--w10", "prev")}
              ${renderModKey("▶", "kb-mod--w10", "next")}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  root.querySelectorAll(".kb-key").forEach((btn) => {
    btn.addEventListener("click", () => selectTool(btn.dataset.toolId, true, true));
  });

  root.querySelectorAll(".kb-cat-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      playMechanicalThock(1.18);
      applyFilter(btn.dataset.cat);
    });
  });

  let knobAngle = 0;
  function cycleCategory() {
    knobAngle += 72;
    const knob = root.querySelector("#kitKnob");
    if (knob) knob.style.transform = `rotate(${knobAngle}deg)`;
    const idx = KIT_CATEGORIES.findIndex((c) => c.id === activeCat);
    const next = KIT_CATEGORIES[(idx + 1) % KIT_CATEGORIES.length];
    applyFilter(next.id);
  }
  root.querySelector("#kitKnob")?.addEventListener("click", () => {
    playMechanicalThock(1.22);
    cycleCategory();
  });

  function pickRandomTool() {
    const pool = activeCat === "all" ? KIT_TOOLS : KIT_TOOLS.filter((t) => t.cat === activeCat);
    const others = pool.filter((t) => t.id !== selectedId);
    const chosen = (others.length ? others : pool)[Math.floor(Math.random() * (others.length || pool.length))];
    if (chosen) selectTool(chosen.id, true, true);
  }

  function stepTool(delta) {
    const pool = activeCat === "all" ? KIT_TOOLS : KIT_TOOLS.filter((t) => t.cat === activeCat);
    if (!selectedId) {
      selectTool(pool[0].id, true, true);
      return;
    }
    const curIdx = Math.max(0, pool.findIndex((t) => t.id === selectedId));
    const nxt = pool[(curIdx + delta + pool.length) % pool.length];
    if (nxt) selectTool(nxt.id, true, true);
  }

  root.querySelector("#kitSpacebar")?.addEventListener("click", pickRandomTool);

  root.querySelectorAll("[data-mod-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const act = btn.dataset.modAction;
      if (act === "reset") {
        applyFilter("all");
        closeDrawer(true);
      } else if (act === "all") {
        playMechanicalThock(0.95);
        applyFilter("all");
      } else if (act === "next-cat") {
        playMechanicalThock(1.12);
        cycleCategory();
      } else if (act === "prev") {
        stepTool(-1);
      } else if (act === "next") {
        stepTool(1);
      } else if (act === "random") {
        pickRandomTool();
      } else if (act === "open") {
        playMechanicalThock(0.8);
        const cur = selectedId ? toolMap.get(selectedId) : null;
        const firstProj = cur?.projects?.[0] ? projMap.get(cur.projects[0]) : null;
        if (firstProj && onOpenProject) onOpenProject(firstProj);
        else pickRandomTool();
      }
    });
  });

  // Intentionally start with the drawer CLOSED until the visitor clicks a keycap or Spacebar!
}
