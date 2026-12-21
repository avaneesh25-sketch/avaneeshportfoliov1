import * as T from "../../work/src/components/three.module.min.js";
import { buildTrack, SECTORS } from "./track.js";
import { createRacer, ITEMS } from "./kart.js";
import { createArcadeAudio } from "./audio.js";
import {
  getLeaderboard,
  recordRaceResult,
  renderDeltaBadge,
  formatLapTime,
  cleanRacerName,
  getSavedRacerName,
  saveRacerName
} from "./leaderboard.js";
import { PERSONAL_MEDIA, VINYL_RECORDS } from "./photos.js";

/**
 * AVANEESH PRAMOD · /PLAY — VINTAGE CRT-96 MONITOR & RETRO DESKTOP OS
 * - Proper old CRT monitor with physical power switch, scanline switch, zoom toggle, and pedestal stand
 * - Separate clickable desktop folders: Mario Kart, Photos, Top 10 Leaderboard, Vinyl Deck
 * - Exact 3-step Mario Kart arc inside the CRT monitor:
 *   1) First game: Avaneesh's 16-bit retro Mario Kart prototype + floating Mini SPILL Coffee Cups
 *   2) Philosophical Product Difference quote ("Copied vs. Great Product" & Product Growth)
 *   3) Full existing MIT-licensed Kart Royale engine customized with SPILL Coffee boosts + Top 10 sync!
 */

const RETURN_EVENT = "portfolio:return-to-room";
const ENTER_EVENT = "portfolio:play-enter";
const READY_EVENT = "portfolio:play-ready";

function emitReturnToRoom() {
  const detail = {
    route: "/play",
    marker: "PLAY | RETURN PREVIEW",
    resume: "RETURN TO ROOM",
    previewPath: location.pathname
  };
  window.dispatchEvent(new CustomEvent(RETURN_EVENT, { detail }));
  if (window.parent && window.parent !== window) {
    try {
      window.parent.postMessage({ type: RETURN_EVENT, detail }, location.origin);
    } catch {}
  }
}

window.portfolioPlay = {
  route: "/play",
  enter() {
    window.dispatchEvent(new CustomEvent(ENTER_EVENT));
  },
  exit: emitReturnToRoom
};

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function ordinal(n) {
  return n === 1 ? "ST" : n === 2 ? "ND" : n === 3 ? "RD" : "TH";
}

// =========================================================================
// 1. CRT HARDWARE CONTROLS & RETRO DESKTOP WINDOW MANAGER
// =========================================================================
const crtMonitor = document.getElementById("crtMonitor");
const crtScreen = document.getElementById("crtScreen");
const crtPowerOff = document.getElementById("crtPowerOff");
const crtPowerLed = document.getElementById("crtPowerLed");
const osClockEl = document.getElementById("osClock");
const osRunTrayEl = document.getElementById("osRunCounterTray");

const WIN_IDS = ["winKart", "winPhotos", "winLeaderboard", "winVinyl"];
let activeWinId = null;

function openWindow(winId) {
  if (!WIN_IDS.includes(winId)) return;
  activeWinId = winId;
  WIN_IDS.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.hidden = id !== winId;
  });
  document.querySelectorAll(".os-task-pill").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.openWin === winId);
  });
  // Begin pre-compiling Kart Royale shaders silently the moment the user opens the Mario Kart folder!
  if (winId === "winKart") {
    preloadKartRoyale();
  }
}

function closeAllWindows() {
  activeWinId = null;
  WIN_IDS.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.hidden = true;
  });
  document.querySelectorAll(".os-task-pill").forEach((btn) => btn.classList.remove("is-active"));
}

document.querySelectorAll("[data-open-win]").forEach((btn) => {
  btn.addEventListener("click", () => openWindow(btn.dataset.openWin));
});
document.querySelectorAll("[data-close-win]").forEach((btn) => {
  btn.addEventListener("click", () => closeAllWindows());
});
document.getElementById("osStartBtn")?.addEventListener("click", () => {
  if (activeWinId) closeAllWindows();
  else openWindow("winKart");
});
document.getElementById("osCloseSticky")?.addEventListener("click", () => {
  const s = document.getElementById("osSticky");
  if (s) s.hidden = true;
});

// Physical CRT Power Switch on monitor chin!
let crtPowered = true;
document.getElementById("crtPowerBtn")?.addEventListener("click", () => {
  crtPowered = !crtPowered;
  crtPowerOff.hidden = crtPowered;
  crtPowerLed?.classList.toggle("is-on", crtPowered);
  if (!crtPowered) {
    exitGameToDesktop();
  }
});

// Physical CRT Zoom button
document.getElementById("crtFullToggle")?.addEventListener("click", (e) => {
  const z = crtMonitor.classList.toggle("is-zoomed");
  e.currentTarget.setAttribute("aria-pressed", String(z));
  requestAnimationFrame(applyCanvasScale);
});

// Physical Scanlines button
document.getElementById("pgCrtToggle")?.addEventListener("click", (e) => {
  const isOff = document.getElementById("pgScanlines").classList.toggle("is-off");
  e.currentTarget.setAttribute("aria-pressed", String(!isOff));
});

// Live Retro OS Clock
function syncClock() {
  if (!osClockEl) return;
  const d = new Date();
  let h = d.getHours();
  const ap = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  osClockEl.textContent = `${String(h).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")} ${ap}`;
}
syncClock();
setInterval(syncClock, 15000);

// =========================================================================
// 2. PHOTOS FOLDER (Separate Personal Photos + Video Reel + Apple Photos Drop-In)
// =========================================================================
const photoGrid = document.getElementById("pgPhotoGrid");
const photoFilters = document.getElementById("pgPhotoFilters");
const lightbox = document.getElementById("pgLightbox");
const lightboxBody = document.getElementById("pgLightboxBody");
let mediaList = [...PERSONAL_MEDIA];
let activePhotoCat = "all";

function openLightbox(item) {
  if (!lightbox || !lightboxBody) return;
  const mediaMarkup =
    item.type === "video"
      ? `<video class="pg-lbx-media" src="${esc(item.src)}" poster="${esc(item.poster || "")}" controls autoplay playsinline></video>`
      : `<img class="pg-lbx-media" src="${esc(item.src)}" alt="${esc(item.title)}" />`;
  lightboxBody.innerHTML = `
    ${mediaMarkup}
    <div class="pg-lbx-foot">
      <div>
        <strong>${esc(item.title)}</strong>
        <p>${esc(item.caption)}</p>
      </div>
      <button type="button" class="pg-btn-ghost" id="pgLbxClose">Close ✕</button>
    </div>
  `;
  lightbox.showModal();
  document.getElementById("pgLbxClose")?.addEventListener("click", () => lightbox.close());
}

lightbox?.addEventListener("click", (e) => {
  if (e.target === lightbox) lightbox.close();
});

function renderPhotoWall() {
  if (!photoGrid) return;
  const items = activePhotoCat === "all" ? mediaList : mediaList.filter((m) => m.cat === activePhotoCat);
  photoGrid.innerHTML = items
    .map(
      (m) => `
      <button type="button" class="pg-polaroid" data-media-id="${esc(m.id)}" style="--p-tilt:${m.tilt || 0}deg;">
        <div class="pg-pol-frame">
          ${
            m.type === "video"
              ? `<img src="${esc(m.poster || m.src)}" alt="${esc(m.title)}" loading="lazy" />
                 <div class="pg-pol-play" aria-hidden="true"><span>▶</span></div>`
              : `<img src="${esc(m.src)}" alt="${esc(m.title)}" loading="lazy" />`
          }
          <span class="pg-pol-badge">${esc(m.tag)}</span>
        </div>
        <div class="pg-pol-meta">
          <strong>${esc(m.title)}</strong>
          <p>${esc(m.caption)}</p>
        </div>
      </button>`
    )
    .join("");
}

photoGrid?.addEventListener("click", (e) => {
  const card = e.target.closest("[data-media-id]");
  if (!card) return;
  const found = mediaList.find((m) => m.id === card.dataset.mediaId);
  if (found) openLightbox(found);
});

photoFilters?.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-pcat]");
  if (!btn) return;
  activePhotoCat = btn.dataset.pcat;
  photoFilters.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
  renderPhotoWall();
});

document.getElementById("pgPhotoUpload")?.addEventListener("change", (e) => {
  const files = [...(e.target.files || [])];
  if (!files.length) return;
  files.forEach((file, idx) => {
    const url = URL.createObjectURL(file);
    mediaList.unshift({
      id: `upload-${Date.now()}-${idx}`,
      type: "image",
      src: url,
      title: file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " "),
      caption: "Added from your local photo library.",
      tag: "ADDED PHOTO",
      cat: "life",
      tilt: (idx % 2 === 0 ? -1 : 1) * 1.4
    });
  });
  activePhotoCat = "all";
  photoFilters?.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.pcat === "all")));
  renderPhotoWall();
});

renderPhotoWall();

// =========================================================================
// 3. VINYL MUSIC FOLDER
// =========================================================================
const vinylGrid = document.getElementById("pgVinylGrid");
let vinylPlayer = null;
let playingVinylId = null;

function renderVinylDeck() {
  if (!vinylGrid) return;
  vinylGrid.innerHTML = VINYL_RECORDS.map((rec) => {
    const isPlaying = playingVinylId === rec.id;
    return `
      <button type="button" class="pg-vinyl-card ${isPlaying ? "is-playing" : ""}" data-vinyl-id="${esc(rec.id)}" style="--v-accent:${rec.accent}">
        <span class="pg-vinyl-disc" aria-hidden="true"></span>
        <span class="pg-vinyl-info">
          <span>${esc(rec.artist)}</span>
          <strong>${esc(rec.track)}</strong>
          <small>${isPlaying ? "● NOW SPINNING" : "▶ PLAY RECORD"}</small>
        </span>
      </button>`;
  }).join("");
}

vinylGrid?.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-vinyl-id]");
  if (!btn) return;
  const rec = VINYL_RECORDS.find((r) => r.id === btn.dataset.vinylId);
  if (!rec) return;
  if (playingVinylId === rec.id && vinylPlayer) {
    vinylPlayer.pause();
    playingVinylId = null;
    renderVinylDeck();
    return;
  }
  if (vinylPlayer) vinylPlayer.pause();
  vinylPlayer = new Audio(rec.src);
  vinylPlayer.volume = 0.35;
  vinylPlayer.play().catch(() => {});
  vinylPlayer.addEventListener("ended", () => {
    playingVinylId = null;
    renderVinylDeck();
  });
  playingVinylId = rec.id;
  renderVinylDeck();
});

renderVinylDeck();

// =========================================================================
// 4. TOP 10 LEADERBOARD + VISITOR RACE TRACKER
// =========================================================================
const racerNameInput = document.getElementById("pgRacerNameInput");
const lbBody = document.getElementById("pgLeaderboardBody");
const miniLbBody = document.getElementById("pgMiniLeaderboardBody");
const finLbBody = document.getElementById("pgFinishLeaderboardBody");
const totalRunsEl = document.getElementById("pgTotalRuns");
const uniqueRacersEl = document.getElementById("pgUniqueRacers");

if (racerNameInput) {
  const saved = getSavedRacerName();
  if (saved) racerNameInput.value = saved;
  racerNameInput.addEventListener("input", () => {
    saveRacerName(cleanRacerName(racerNameInput.value));
  });
}

function getCurrentRacerName() {
  return cleanRacerName(racerNameInput?.value || getSavedRacerName() || "GUEST RACER");
}

function renderLeaderboardTables(highlightId = null) {
  const lb = getLeaderboard();
  if (totalRunsEl) totalRunsEl.textContent = String(lb.totalRuns || 0);
  if (uniqueRacersEl) uniqueRacersEl.textContent = String((lb.uniqueNames || []).length);
  if (osRunTrayEl) osRunTrayEl.textContent = `${lb.totalRuns || 0} RUNS`;

  const fullHtml = lb.entries
    .slice(0, 10)
    .map((entry, idx) => {
      const rank = idx + 1;
      const medal = rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : String(rank);
      const isHi = highlightId && entry.id === highlightId;
      return `
        <tr class="${isHi ? "is-highlight" : ""}">
          <td>${medal}</td>
          <td>${renderDeltaBadge(entry.delta)}</td>
          <td><strong>${esc(entry.name)}</strong></td>
          <td>${formatLapTime(entry.bestLap)}</td>
          <td>${formatLapTime(entry.totalTime)}</td>
        </tr>`;
    })
    .join("");

  const miniHtml = lb.entries
    .slice(0, 5)
    .map((entry, idx) => {
      const rank = idx + 1;
      const medal = rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : String(rank);
      return `
        <tr>
          <td>${medal}</td>
          <td>${renderDeltaBadge(entry.delta)}</td>
          <td><strong>${esc(entry.name)}</strong></td>
          <td>${formatLapTime(entry.bestLap)}</td>
        </tr>`;
    })
    .join("");

  if (lbBody) lbBody.innerHTML = fullHtml;
  if (finLbBody) finLbBody.innerHTML = fullHtml;
  if (miniLbBody) miniLbBody.innerHTML = miniHtml;
}

renderLeaderboardTables();

// =========================================================================
// 5. 3-STEP MARIO KART GAME ENGINE INSIDE THE CRT MONITOR
// =========================================================================
const gameModal = document.getElementById("pgGameModal");
const canvas = document.getElementById("pgCanvas");
const twistOverlay = document.getElementById("pgTwistOverlay");
const royaleStage = document.getElementById("pgRoyaleStage");
const royaleFrame = document.getElementById("pgRoyaleFrame");
const finishOverlay = document.getElementById("pgFinishOverlay");
const hudEl = document.getElementById("pgHud");

let retroPixelMode = true;
const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const scene = new T.Scene();
scene.background = new T.Color(0x56b4ff);
scene.fog = new T.Fog(0x8fd3ff, 180, 620);

const camera = new T.PerspectiveCamera(64, 16 / 10, 0.4, 900);
const hemi = new T.HemisphereLight(0xffffff, 0x3b8c47, 1.35);
const sun = new T.DirectionalLight(0xfff7e6, 2.1);
sun.position.set(140, 220, 90);
scene.add(hemi, sun);

const track = buildTrack(scene);
const audio = createArcadeAudio();

let selectedKartKey = "obsidian";
let mode = "idle"; // "idle" | "countdown" | "racing" | "twist" | "royale" | "finished"
let isFreeRoam = false;
let twistShownThisSession = false;
const TOTAL_LAPS = 3;

let racers = [];
let player = null;
let projectiles = [];
let countdownTimer = 0;
let lastCountdownStep = 4;
let raceTime = 0;
let spillCupsCollected = 0;
let lastSectorIdx = -1;
let zoneToastTimer = 0;
let centerCallTimer = 0;
let rouletteTickTimer = 0;

function applyCanvasScale() {
  const rect = crtScreen?.getBoundingClientRect();
  const w = Math.max(320, Math.round(rect?.width || window.innerWidth));
  const h = Math.max(220, Math.round(rect?.height || window.innerHeight));
  const dpr = retroPixelMode ? 0.54 : Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.setSize(w, h, false);
  canvas.classList.toggle("is-retro-pixel", retroPixelMode);
  camera.aspect = w / Math.max(1, h);
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", applyCanvasScale);
applyCanvasScale();

function spawnRacers() {
  for (const r of racers) scene.remove(r.state.parts.root);
  for (const pr of projectiles) scene.remove(pr.mesh);
  racers = [];
  projectiles = [];

  const rivalDefs = [
    { id: "ai-dobby", name: "DOBBY BOT", specKey: selectedKartKey === "dobby" ? "obsidian" : "dobby", skill: 0.96, t: 0.988, lat: 4.0 },
    { id: "ai-yoko", name: "YOKOGAWA RS", specKey: selectedKartKey === "yokogawa" ? "dobby" : "yokogawa", skill: 0.93, t: 0.980, lat: -4.0 },
    { id: "ai-spill", name: "SPILL BARISTA", specKey: selectedKartKey === "obsidian" ? "yokogawa" : "obsidian", skill: 0.90, t: 0.974, lat: 4.0 }
  ];

  player = createRacer({
    id: "player",
    name: getCurrentRacerName(),
    specKey: selectedKartKey,
    isPlayer: true,
    startT: 0.970,
    startLat: -4.0,
    track,
    scene
  });
  racers.push(player);

  if (!isFreeRoam) {
    for (const def of rivalDefs) {
      racers.push(
        createRacer({
          id: def.id,
          name: def.name,
          specKey: def.specKey,
          isPlayer: false,
          startT: def.t,
          startLat: def.lat,
          aiSkill: def.skill,
          aiLane: def.lat,
          track,
          scene
        })
      );
    }
  }
}

// HUD Refs
const centerCallEl = document.getElementById("pgCenterCall");
const itemBoxEl = document.getElementById("pgItemBox");
const itemIconEl = document.getElementById("pgItemIcon");
const itemLabelEl = document.getElementById("pgItemLabel");
const posNumEl = document.getElementById("pgPosNum");
const posSuffixEl = document.getElementById("pgPosSuffix");
const lapTextEl = document.getElementById("pgLapText");
const timeTextEl = document.getElementById("pgTimeText");
const cupsTextEl = document.getElementById("pgCupsText");
const speedNumEl = document.getElementById("pgSpeedNum");
const driftFillEl = document.getElementById("pgDriftFill");
const speedVigEl = document.getElementById("pgSpeedVignette");
const zoneToastEl = document.getElementById("pgZoneToast");
const zoneKickerEl = document.getElementById("pgZoneKicker");
const zoneTitleEl = document.getElementById("pgZoneTitle");
const minimapCanvas = document.getElementById("pgMinimap");
const minimapCtx = minimapCanvas?.getContext("2d");

function showCenterCall(text, { isGo = false, duration = 0.95 } = {}) {
  if (!centerCallEl) return;
  centerCallEl.textContent = text;
  centerCallEl.classList.toggle("is-go", isGo);
  centerCallEl.classList.add("is-show");
  centerCallTimer = duration;
}

function showZoneToast(kicker, title, dur = 2.4) {
  if (!zoneToastEl) return;
  if (zoneKickerEl) zoneKickerEl.textContent = kicker;
  if (zoneTitleEl) zoneTitleEl.textContent = title;
  zoneToastEl.classList.add("is-show");
  zoneToastTimer = dur;
}

function syncItemHud(state) {
  if (!itemBoxEl || !itemIconEl || !itemLabelEl) return;
  if (state.itemRollTimer > 0) {
    itemBoxEl.classList.add("is-rolling");
    const rand = ITEMS[Math.floor(performance.now() / 75) % ITEMS.length];
    itemIconEl.innerHTML = rand.img ? `<img src="${rand.img}" alt="" />` : rand.icon;
    itemLabelEl.textContent = "ROLLING...";
  } else if (state.item) {
    itemBoxEl.classList.remove("is-rolling");
    itemIconEl.innerHTML = state.item.img
      ? `<img src="${state.item.img}" alt="${esc(state.item.name)}" />`
      : state.item.icon;
    itemLabelEl.textContent = state.item.name;
  } else {
    itemBoxEl.classList.remove("is-rolling");
    itemIconEl.textContent = "?";
    itemLabelEl.textContent = "GRAB ? OR SPILL CUP";
  }
}

// =========================================================================
// 6. 3-STEP ARC CONTROLLER (v0.1 Prototype -> Philosophy Quote -> Kart Royale)
//    Includes silent background pre-warming of Kart Royale shaders at smooth
//    60 FPS web settings (`?quality=medium&mpx=1.1&preload=1`) so switching
//    is INSTANT with zero shader compile wait & zero GPU contention!
// =========================================================================
const ROYALE_URL = "./kart-royale/dist/index.html?quality=medium&mpx=1.1&preload=1";
let royalePreloaded = false;
let royaleReady = false;
const switchBtnEl = document.getElementById("pgSwitchToRoyaleBtn");
const pgStageEl = document.getElementById("pgStage");

function syncSwitchButtonState() {
  if (!switchBtnEl) return;
  switchBtnEl.textContent = royaleReady
    ? "⚡ ENGINE READY · ENTER FULL MARIO KART ▶"
    : "ENTER FULL MARIO KART (KART ROYALE) ▶";
}

function sendRoyaleSuspend(paused) {
  try {
    royaleFrame.contentWindow?.postMessage({ type: "kart-royale:suspend", suspended: paused }, location.origin);
  } catch {}
}

function preloadKartRoyale() {
  if (royalePreloaded || !royaleFrame || !royaleStage) return;
  royalePreloaded = true;
  royaleReady = false;
  // Mount at full CRT dimensions invisibly behind the desktop/prototype so WebGL pre-warms cleanly
  royaleStage.hidden = false;
  royaleStage.classList.add("is-preloading");
  royaleFrame.src = ROYALE_URL;
  syncSwitchButtonState();
}

function openTwistInterlude() {
  if (mode === "twist" || mode === "royale") return;
  twistShownThisSession = true;
  mode = "twist";
  audio.stopEngine();
  audio.stopBgm();
  audio.twistChime();
  preloadKartRoyale();
  syncSwitchButtonState();
  twistOverlay.hidden = false;
}

function launchFullKartRoyale() {
  mode = "royale";
  audio.stopEngine();
  audio.stopBgm();
  twistOverlay.hidden = true;
  finishOverlay.hidden = true;
  hudEl.hidden = true;
  // Hide & halt v0.1 prototype WebGL layer completely so ONLY Kart Royale uses the GPU (60 FPS smooth!)
  if (pgStageEl) pgStageEl.hidden = true;

  if (!royalePreloaded) preloadKartRoyale();
  royaleStage.hidden = false;
  royaleStage.classList.remove("is-preloading");
  sendRoyaleSuspend(false);

  const racerTag = document.getElementById("pgRoyaleRacerTag");
  if (racerTag) racerTag.textContent = getCurrentRacerName();

  setTimeout(() => {
    try {
      sendRoyaleSuspend(false);
      royaleFrame.contentWindow?.focus();
    } catch {}
  }, 120);
}

window.addEventListener("message", (e) => {
  if (e.origin !== location.origin || !e.data || typeof e.data !== "object") return;
  if (e.data.type === "kart-royale:ready") {
    royaleReady = true;
    syncSwitchButtonState();
    // If user is already inside Kart Royale, ensure it stays un-suspended!
    if (mode === "royale") sendRoyaleSuspend(false);
    return;
  }
  if (e.data.type === "kart-royale:finish") {
    const { totalTime, bestLap, place } = e.data;
    const { entryId, placedRank } = recordRaceResult({
      name: getCurrentRacerName(),
      kart: "Kart Royale · SPILL",
      bestLap,
      totalTime
    });
    renderLeaderboardTables(entryId);
    showFinishBanner({
      rank: place || placedRank || 1,
      totalTime,
      bestLap,
      cups: spillCupsCollected,
      entryId,
      placedRank,
      fromRoyale: true
    });
  }
});

function openAndStartPrototype(freeRoam = false) {
  if (vinylPlayer) {
    vinylPlayer.pause();
    playingVinylId = null;
    renderVinylDeck();
  }
  isFreeRoam = freeRoam;
  const rName = getCurrentRacerName();
  const activeTag = document.getElementById("pgActiveRacerTag");
  if (activeTag) activeTag.textContent = rName;

  closeAllWindows();
  gameModal.hidden = false;
  if (pgStageEl) pgStageEl.hidden = false;
  // Start compiling Kart Royale shaders silently in the background WHILE user drives v0.1!
  preloadKartRoyale();
  royaleStage.classList.add("is-preloading");
  sendRoyaleSuspend(true);
  twistOverlay.hidden = true;
  finishOverlay.hidden = true;
  hudEl.hidden = false;
  applyCanvasScale();

  spawnRacers();
  mode = "countdown";
  countdownTimer = 3.1;
  lastCountdownStep = 4;
  raceTime = 0;
  spillCupsCollected = 0;
  lastSectorIdx = -1;
  if (cupsTextEl) cupsTextEl.textContent = "0 ☕";
  track.setStartLight(0);
  syncItemHud(player.state);
  audio.startEngine();
}

function exitGameToDesktop() {
  if (player && player.state && Number.isFinite(player.state.bestLap) && player.state.bestLap < 300 && mode === "racing") {
    const { entryId } = recordRaceResult({
      name: getCurrentRacerName(),
      kart: player.state.spec.name,
      bestLap: player.state.bestLap,
      totalTime: player.state.bestLap * 3
    });
    renderLeaderboardTables(entryId);
  }
  mode = "idle";
  audio.stopEngine();
  audio.stopBgm();
  gameModal.hidden = true;
  // Keep Kart Royale warm & suspended (0% GPU) instead of throwing away compiled shaders!
  royaleStage.classList.add("is-preloading");
  sendRoyaleSuspend(true);
  twistOverlay.hidden = true;
  finishOverlay.hidden = true;
  renderLeaderboardTables();
}

function showFinishBanner({ rank, totalTime, bestLap, cups, entryId, placedRank, fromRoyale = false }) {
  mode = "finished";
  audio.stopEngine();
  audio.stopBgm();
  audio.finish(rank <= 2);

  document.getElementById("pgFinishKicker").textContent = placedRank
    ? `TOP 10 RANK #${placedRank} · SAVED`
    : "CHECKERED FLAG";
  document.getElementById("pgFinishTitle").textContent = `${rank}${ordinal(rank).toLowerCase()} Place!`;
  document.getElementById("pgFinishSub").textContent = fromRoyale
    ? `${getCurrentRacerName()} finished Kart Royale—lap time & rank change saved!`
    : `${getCurrentRacerName()} finished 3 laps on Studio Circuit!`;

  document.getElementById("pgFinTotal").textContent = formatLapTime(totalTime);
  document.getElementById("pgFinBest").textContent = formatLapTime(bestLap);
  document.getElementById("pgFinCups").textContent = `${cups} ☕`;
  renderLeaderboardTables(entryId);
  finishOverlay.hidden = false;
}

// =========================================================================
// 7. INPUTS, ITEMS & MINIMAP
// =========================================================================
function launchSpillShell(shooter) {
  const mesh = new T.Group();
  const body = new T.Mesh(
    new T.CylinderGeometry(0.95, 0.85, 1.5, 14),
    new T.MeshStandardMaterial({ color: 0x121316, emissive: 0xd7ad79, emissiveIntensity: 0.45 })
  );
  const ring = new T.Mesh(new T.TorusGeometry(1.1, 0.16, 8, 16), new T.MeshBasicMaterial({ color: 0xff4d6d }));
  ring.rotation.x = Math.PI / 2;
  mesh.add(body, ring);
  mesh.position.set(shooter.pos.x + Math.sin(shooter.heading) * 4.5, shooter.pos.y + 1.1, shooter.pos.z + Math.cos(shooter.heading) * 4.5);
  scene.add(mesh);
  projectiles.push({ mesh, ownerId: shooter.id, heading: shooter.heading, speed: 125, life: 5.5, trackT: shooter.trackT });
}

function usePlayerItem() {
  if (mode !== "racing" || !player) return;
  const st = player.state;
  if (!st.item || st.itemRollTimer > 0) return;
  const item = st.item;
  st.item = null;
  audio.itemUse();

  if (item.id === "espresso") {
    player.triggerBoost(1.9, 34);
    audio.spillCup();
    showCenterCall("SPILL BOOST! ☕", { isGo: true, duration: 1.0 });
  } else if (item.id === "dobby-shield") {
    st.shieldTimer = 4.6;
    player.triggerBoost(1.2, 18);
    audio.boost();
    showCenterCall("DOBBY STAR!", { isGo: true, duration: 1.1 });
  } else if (item.id === "spill-shot") {
    launchSpillShell(st);
    showCenterCall("SPILL LAUNCH!", { duration: 0.85 });
  } else if (item.id === "tesla-surge") {
    player.triggerBoost(1.4, 24);
    for (const r of racers) {
      if (!r.state.isPlayer) {
        r.state.shockTimer = 2.6;
        r.state.speed *= 0.65;
      }
    }
    showCenterCall("TESLA SURGE ⚡", { isGo: true, duration: 1.0 });
  }
  syncItemHud(st);
}

const keys = { gas: false, brake: false, left: false, right: false, drift: false };
const touchState = { gas: false, brake: false, left: false, right: false, drift: false };
let prevGamepadItem = false;

window.addEventListener("keydown", (e) => {
  if (e.code === "Escape") {
    if (mode !== "idle") exitGameToDesktop();
    else if (activeWinId) closeAllWindows();
    else emitReturnToRoom();
    return;
  }
  if (mode !== "countdown" && mode !== "racing") return;
  if (e.code === "KeyW" || e.code === "ArrowUp") keys.gas = true;
  if (e.code === "KeyS" || e.code === "ArrowDown") keys.brake = true;
  if (e.code === "KeyA" || e.code === "ArrowLeft") keys.left = true;
  if (e.code === "KeyD" || e.code === "ArrowRight") keys.right = true;
  if (e.code === "Space") {
    e.preventDefault();
    keys.drift = true;
  }
  if (e.code === "KeyE" || e.code === "ShiftLeft" || e.code === "ShiftRight") usePlayerItem();
});

window.addEventListener("keyup", (e) => {
  if (e.code === "KeyW" || e.code === "ArrowUp") keys.gas = false;
  if (e.code === "KeyS" || e.code === "ArrowDown") keys.brake = false;
  if (e.code === "KeyA" || e.code === "ArrowLeft") keys.left = false;
  if (e.code === "KeyD" || e.code === "ArrowRight") keys.right = false;
  if (e.code === "Space") keys.drift = false;
});

document.querySelectorAll("[data-touch]").forEach((btn) => {
  const act = btn.dataset.touch;
  const down = (e) => {
    e.preventDefault();
    if (act === "item") usePlayerItem();
    else touchState[act] = true;
  };
  const up = (e) => {
    e.preventDefault();
    if (act !== "item") touchState[act] = false;
  };
  btn.addEventListener("pointerdown", down);
  btn.addEventListener("pointerup", up);
  btn.addEventListener("pointercancel", up);
  btn.addEventListener("pointerleave", up);
});

function readInput() {
  const input = {
    gas: keys.gas || touchState.gas,
    brake: keys.brake || touchState.brake,
    left: keys.left || touchState.left,
    right: keys.right || touchState.right,
    drift: keys.drift || touchState.drift,
    steerAxis: 0
  };
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const gp = pads && pads[0];
  if (gp) {
    if (Math.abs(gp.axes[0]) > 0.12) input.steerAxis = gp.axes[0];
    if (gp.buttons[0]?.pressed || gp.buttons[7]?.pressed) input.gas = true;
    if (gp.buttons[1]?.pressed || gp.buttons[6]?.pressed) input.brake = true;
    if (gp.buttons[5]?.pressed) input.drift = true;
    const itemBtn = Boolean(gp.buttons[4]?.pressed || gp.buttons[2]?.pressed);
    if (itemBtn && !prevGamepadItem) usePlayerItem();
    prevGamepadItem = itemBtn;
  }
  return input;
}

function drawMinimap() {
  if (!minimapCtx || !minimapCanvas) return;
  const w = minimapCanvas.width;
  const h = minimapCanvas.height;
  minimapCtx.clearRect(0, 0, w, h);
  const { minX, maxX, minZ, maxZ } = track.bounds;
  const pad = 14;
  const scale = Math.min((w - pad * 2) / Math.max(1, maxX - minX), (h - pad * 2) / Math.max(1, maxZ - minZ));
  const ox = (w - (maxX - minX) * scale) * 0.5;
  const oz = (h - (maxZ - minZ) * scale) * 0.5;
  const toMap = (x, z) => ({ x: ox + (x - minX) * scale, y: oz + (z - minZ) * scale });

  minimapCtx.beginPath();
  track.samples.forEach((s, idx) => {
    const p = toMap(s.pos.x, s.pos.z);
    if (idx === 0) minimapCtx.moveTo(p.x, p.y);
    else minimapCtx.lineTo(p.x, p.y);
  });
  minimapCtx.closePath();
  minimapCtx.strokeStyle = "rgba(255, 255, 255, 0.34)";
  minimapCtx.lineWidth = 4;
  minimapCtx.stroke();

  for (const r of racers) {
    const p = toMap(r.state.pos.x, r.state.pos.z);
    minimapCtx.beginPath();
    minimapCtx.arc(p.x, p.y, r.state.isPlayer ? 4.8 : 3.2, 0, Math.PI * 2);
    minimapCtx.fillStyle = r.state.isPlayer ? "#ffd93d" : "#38bdf8";
    minimapCtx.fill();
  }
}

// =========================================================================
// 8. BUTTON WIRING
// =========================================================================
document.querySelectorAll("[data-kart]").forEach((btn) => {
  btn.addEventListener("click", () => {
    selectedKartKey = btn.dataset.kart;
    document.querySelectorAll("[data-kart]").forEach((b) => {
      const act = b.dataset.kart === selectedKartKey;
      b.classList.toggle("is-active", act);
      b.setAttribute("aria-pressed", String(act));
    });
  });
});

document.getElementById("pgLaunchRaceBtn")?.addEventListener("click", () => openAndStartPrototype(false));
document.getElementById("pgLaunchTimeTrialBtn")?.addEventListener("click", () => openAndStartPrototype(true));
document.getElementById("pgTriggerTwistBtn")?.addEventListener("click", openTwistInterlude);
document.getElementById("pgSwitchToRoyaleBtn")?.addEventListener("click", launchFullKartRoyale);
document.getElementById("pgKeepProtoBtn")?.addEventListener("click", () => {
  twistOverlay.hidden = true;
  mode = "racing";
  audio.startEngine();
  if (audio.isBgmEnabled()) audio.startBgm();
});
document.getElementById("pgRoyaleToProtoBtn")?.addEventListener("click", () => {
  royaleStage.classList.add("is-preloading");
  sendRoyaleSuspend(true);
  if (pgStageEl) pgStageEl.hidden = false;
  hudEl.hidden = false;
  mode = "racing";
  audio.startEngine();
  if (audio.isBgmEnabled()) audio.startBgm();
});
document.getElementById("pgRoyaleExitBtn")?.addEventListener("click", exitGameToDesktop);
document.getElementById("pgExitGameBtn")?.addEventListener("click", exitGameToDesktop);
document.getElementById("pgFinishToLoungeBtn")?.addEventListener("click", exitGameToDesktop);
document.getElementById("pgRaceAgainBtn")?.addEventListener("click", () => {
  if (!royaleStage.classList.contains("is-preloading")) {
    finishOverlay.hidden = true;
    mode = "royale";
    royaleReady = false;
    royaleFrame.src = "./kart-royale/dist/index.html?quality=medium&mpx=1.1";
  } else {
    openAndStartPrototype(isFreeRoam);
  }
});
document.getElementById("pgRoomReturnBtn")?.addEventListener("click", emitReturnToRoom);

document.getElementById("pgPixelToggle")?.addEventListener("click", (e) => {
  retroPixelMode = !retroPixelMode;
  applyCanvasScale();
  e.currentTarget.setAttribute("aria-pressed", String(retroPixelMode));
  e.currentTarget.textContent = retroPixelMode ? "RETRO: ON" : "RETRO: HD";
});

document.getElementById("pgBgmToggle")?.addEventListener("click", (e) => {
  const next = !audio.isBgmEnabled();
  audio.setBgmEnabled(next);
  if (next && mode === "racing") audio.startBgm();
  e.currentTarget.setAttribute("aria-pressed", String(next));
  e.currentTarget.textContent = next ? "8-BIT: ON" : "8-BIT: OFF";
});

document.getElementById("pgSoundToggle")?.addEventListener("click", (e) => {
  const next = !audio.isEnabled();
  audio.setEnabled(next);
  e.currentTarget.setAttribute("aria-pressed", String(next));
  e.currentTarget.textContent = next ? "SFX: ON" : "SFX: OFF";
});

// =========================================================================
// 9. MAIN 60 FPS GAME LOOP
// =========================================================================
const camPos = new T.Vector3(0, 10, 20);
const camLook = new T.Vector3(0, 2, 0);
let prevNow = performance.now();

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, Math.max(0.001, (now - prevNow) / 1000));
  prevNow = now;
  if (mode === "idle" || mode === "royale" || mode === "twist") return;

  const time = now * 0.001;
  track.update(dt, time);
  const input = readInput();

  if (centerCallTimer > 0) {
    centerCallTimer -= dt;
    if (centerCallTimer <= 0 && centerCallEl) centerCallEl.classList.remove("is-show");
  }
  if (zoneToastTimer > 0) {
    zoneToastTimer -= dt;
    if (zoneToastTimer <= 0 && zoneToastEl) zoneToastEl.classList.remove("is-show");
  }

  if (mode === "countdown") {
    drawMinimap();
    countdownTimer -= dt;
    const step = Math.ceil(countdownTimer);
    if (step !== lastCountdownStep && step >= 1 && step <= 3) {
      lastCountdownStep = step;
      track.setStartLight(4 - step);
      audio.countdownBeep(false);
      showCenterCall(String(step), { duration: 0.8 });
    }
    if (countdownTimer <= 0) {
      mode = "racing";
      track.setStartLight(4);
      audio.countdownBeep(true);
      if (audio.isBgmEnabled()) audio.startBgm();
      if (input.gas) {
        player.triggerBoost(1.2, 26);
        audio.boost();
        showCenterCall("ROCKET GO!", { isGo: true, duration: 0.95 });
      } else {
        showCenterCall("GO!", { isGo: true, duration: 0.85 });
      }
      showZoneToast(SECTORS[0].code, SECTORS[0].name, 2.2);
    }
  }

  if (mode === "racing" || mode === "finished") {
    if (mode === "racing") raceTime += dt;

    // Auto-trigger Step 2 (Philosophical Product Difference quote -> Kart Royale) after ~6s of driving!
    if (mode === "racing" && !twistShownThisSession && raceTime > 6.2) {
      openTwistInterlude();
      return;
    }

    const callbacks = {
      onHop: () => audio.hop(),
      onDriftTier: (tier) => audio.driftTier(tier),
      onDriftBoost: (tier) => {
        audio.boost();
        if (tier >= 2) showCenterCall(tier === 3 ? "ULTRA TURBO!" : "SUPER TURBO!", { isGo: true, duration: 0.7 });
      },
      onBoostPad: () => audio.boost(),
      onSpillCupBoost: () => {
        spillCupsCollected += 1;
        if (cupsTextEl) cupsTextEl.textContent = `${spillCupsCollected} ☕`;
        audio.spillCup();
        showCenterCall("SPILL BOOST! ☕", { isGo: true, duration: 0.95 });
      },
      onItemBoxHit: () => {
        rouletteTickTimer = 0;
        syncItemHud(player.state);
      },
      onItemReady: () => {
        audio.itemReady();
        syncItemHud(player.state);
      },
      onLap: (lap, total) => {
        audio.lap(lap === total);
        showCenterCall(lap === total ? "FINAL LAP!" : `LAP ${lap} / ${total}`, { isGo: lap === total, duration: 1.2 });
      },
      onFinish: (st) => {
        if (!st.isPlayer) return;
        const sorted = [...racers].sort((a, b) => b.state.totalProgress - a.state.totalProgress);
        const rank = sorted.findIndex((r) => r.state.isPlayer) + 1;
        const bestLap = Number.isFinite(st.bestLap) ? st.bestLap : raceTime / TOTAL_LAPS;
        const { entryId, placedRank } = recordRaceResult({
          name: getCurrentRacerName(),
          kart: st.spec.name,
          bestLap,
          totalTime: st.finishTime || raceTime
        });
        showFinishBanner({
          rank,
          totalTime: st.finishTime || raceTime,
          bestLap,
          cups: spillCupsCollected,
          entryId,
          placedRank
        });
      }
    };

    const pProg = player.state.totalProgress;
    for (const r of racers) {
      r.update(dt, input, raceTime, { totalLaps: TOTAL_LAPS, isFreeRoam, playerProgress: pProg, callbacks });
    }

    for (let i = 0; i < racers.length; i++) {
      for (let j = i + 1; j < racers.length; j++) {
        const A = racers[i];
        const B = racers[j];
        const dx = B.state.pos.x - A.state.pos.x;
        const dz = B.state.pos.z - A.state.pos.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.01 && dist < 3.2) {
          const push = (3.2 - dist) * 0.55;
          A.state.pos.x -= (dx / dist) * push;
          A.state.pos.z -= (dz / dist) * push;
          B.state.pos.x += (dx / dist) * push;
          B.state.pos.z += (dz / dist) * push;
          if (A.state.shieldTimer > 0 && B.spinOut()) audio.hit();
          if (B.state.shieldTimer > 0 && A.spinOut()) audio.hit();
        }
      }
    }

    for (let i = projectiles.length - 1; i >= 0; i--) {
      const pr = projectiles[i];
      pr.life -= dt;
      pr.mesh.rotation.y += dt * 12;
      const pProj = track.projectPoint(pr.mesh.position.x, pr.mesh.position.z, pr.trackT);
      pr.trackT = pProj.t;
      let targetDir = Math.atan2(pProj.tan.x, pProj.tan.z);
      for (const r of racers) {
        if (r.state.id !== pr.ownerId && pr.mesh.position.distanceTo(r.state.pos) < 46) {
          targetDir = Math.atan2(r.state.pos.x - pr.mesh.position.x, r.state.pos.z - pr.mesh.position.z);
          break;
        }
      }
      const diff = Math.atan2(Math.sin(targetDir - pr.heading), Math.cos(targetDir - pr.heading));
      pr.heading += diff * Math.min(1, dt * 7);
      pr.mesh.position.x += Math.sin(pr.heading) * pr.speed * dt;
      pr.mesh.position.z += Math.cos(pr.heading) * pr.speed * dt;
      pr.mesh.position.y = pProj.pos.y + 1.1;

      let hit = false;
      for (const r of racers) {
        if (r.state.id !== pr.ownerId && pr.mesh.position.distanceTo(r.state.pos) < 3.4) {
          if (r.spinOut()) {
            audio.hit();
            showCenterCall("DIRECT HIT!", { isGo: true, duration: 0.85 });
          }
          hit = true;
          break;
        }
      }
      if (hit || pr.life <= 0) {
        scene.remove(pr.mesh);
        projectiles.splice(i, 1);
      }
    }

    if (player.state.itemRollTimer > 0) {
      rouletteTickTimer -= dt;
      if (rouletteTickTimer <= 0) {
        audio.itemTick();
        rouletteTickTimer = 0.085;
      }
      syncItemHud(player.state);
    }

    const secIdx = SECTORS.findIndex((s) => player.state.trackT >= s.start && player.state.trackT < s.end);
    if (secIdx >= 0 && secIdx !== lastSectorIdx && mode === "racing") {
      lastSectorIdx = secIdx;
      showZoneToast(SECTORS[secIdx].code, SECTORS[secIdx].name, 2.3);
    }

    if (mode === "racing") audio.updateEngine(player.state.speed, player.state.boostTimer > 0);

    const sorted = [...racers].sort((a, b) => b.state.totalProgress - a.state.totalProgress);
    const rank = sorted.findIndex((r) => r.state.isPlayer) + 1;
    if (posNumEl) posNumEl.textContent = String(rank);
    if (posSuffixEl) posSuffixEl.textContent = ordinal(rank);
    if (lapTextEl) lapTextEl.textContent = isFreeRoam ? `LAP ${player.state.lap}` : `${Math.min(TOTAL_LAPS, player.state.lap)} / ${TOTAL_LAPS}`;
    if (timeTextEl) timeTextEl.textContent = formatLapTime(raceTime);
    if (speedNumEl) speedNumEl.textContent = String(Math.max(0, Math.round(player.state.speed * 2.15)));
    if (driftFillEl) driftFillEl.style.width = `${Math.min(100, (player.state.driftCharge / 1.8) * 100).toFixed(0)}%`;
    if (speedVigEl) speedVigEl.style.opacity = player.state.boostTimer > 0 || player.state.shieldTimer > 0 ? "0.9" : "0";
    drawMinimap();
  }

  const st = player.state;
  const backDist = 11.2 + (st.boostTimer > 0 ? 1.8 : 0);
  const desiredCam = new T.Vector3(
    st.pos.x - Math.sin(st.heading) * backDist,
    st.pos.y + 4.8 + st.hopY * 0.25,
    st.pos.z - Math.cos(st.heading) * backDist
  );
  const desiredLook = new T.Vector3(
    st.pos.x + Math.sin(st.heading) * 11,
    st.pos.y + 2.1,
    st.pos.z + Math.cos(st.heading) * 11
  );
  camPos.lerp(desiredCam, Math.min(1, dt * 8.5));
  camLook.lerp(desiredLook, Math.min(1, dt * 12));
  camera.position.copy(camPos);
  camera.lookAt(camLook);

  const targetFov = 64 + Math.max(0, st.speed / 78) * 10 + (st.boostTimer > 0 ? 10 : 0);
  camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 7);
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
}

requestAnimationFrame(animate);

window.dispatchEvent(
  new CustomEvent(READY_EVENT, {
    detail: { route: "/play", marker: "PLAY | WEB TAKEOVER", previewPath: location.pathname }
  })
);
