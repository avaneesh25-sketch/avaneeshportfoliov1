/**
 * STUDIO GP — TOP 10 ARCADE LEADERBOARD & VISITOR RACE TRACKER
 * - Tracks racer handle, kart, best lap, total 3-lap time, and rank change (▲ / ▼ / NEW)
 * - Keeps the Top 10 fastest entries + total visitor runs & unique visitor count
 * - Persists immediately in localStorage; ready to sync with a remote endpoint
 *   (e.g. Cloudflare Workers KV / Supabase / JSONBin) by setting REMOTE_API_URL below.
 */

const STORAGE_KEY = "studio_gp_leaderboard_v2";

// Optional: paste a public GET/POST JSON endpoint URL when deploying online to share
// the Top 10 leaderboard & visitor counter globally across all browsers!
export const REMOTE_API_URL = "";

const DEFAULT_SEED = {
  totalRuns: 14,
  uniqueNames: ["AVANEESH", "DOBBY BOT", "YOKOGAWA RS", "SPILL BARISTA"],
  entries: [
    { id: "seed-1", name: "AVANEESH", kart: "SPILL Obsidian GT", bestLap: 24.4, totalTime: 75.8, delta: 0, isSeed: true },
    { id: "seed-2", name: "DOBBY BOT", kart: "Dobby Cyber-Kart", bestLap: 25.1, totalTime: 78.2, delta: 0, isSeed: true },
    { id: "seed-3", name: "YOKOGAWA RS", kart: "Yokogawa Turbo-RS", bestLap: 25.8, totalTime: 80.5, delta: 0, isSeed: true },
    { id: "seed-4", name: "SPILL BARISTA", kart: "SPILL Obsidian GT", bestLap: 26.6, totalTime: 83.1, delta: 0, isSeed: true }
  ]
};

export function formatLapTime(sec) {
  if (!Number.isFinite(sec) || sec <= 0) return "--:--.-";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  const d = Math.floor((sec * 10) % 10);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${d}`;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_SEED);
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.entries)) return structuredClone(DEFAULT_SEED);
    return parsed;
  } catch {
    return structuredClone(DEFAULT_SEED);
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

export function getLeaderboard() {
  return loadState();
}

export function getSavedRacerName() {
  try {
    return localStorage.getItem("studio_gp_racer_name") || "";
  } catch {
    return "";
  }
}

export function saveRacerName(name) {
  try {
    localStorage.setItem("studio_gp_racer_name", name);
  } catch {}
}

export function cleanRacerName(raw) {
  const cleaned = String(raw || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9 _.-]/g, "")
    .slice(0, 14);
  return cleaned || "GUEST RACER";
}

/**
 * Record a completed race (or best lap in Time Trial), re-sort Top 10,
 * and compute exact rank deltas (▲ +N, ▼ -N, NEW) for every entry!
 */
export function recordRaceResult({ name, kart, bestLap, totalTime }) {
  const racerName = cleanRacerName(name);
  saveRacerName(racerName);

  const state = loadState();
  const prevRanks = new Map();
  state.entries.forEach((e, idx) => prevRanks.set(e.id, idx + 1));

  state.totalRuns = (state.totalRuns || 0) + 1;
  const uniqueSet = new Set(state.uniqueNames || []);
  uniqueSet.add(racerName);
  state.uniqueNames = [...uniqueSet];

  const entryId = `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const safeBest = Number.isFinite(bestLap) && bestLap > 3 ? Number(bestLap.toFixed(2)) : Number((totalTime / 3).toFixed(2));
  const safeTotal = Number.isFinite(totalTime) && totalTime > 5 ? Number(totalTime.toFixed(2)) : Number((safeBest * 3).toFixed(2));

  const newEntry = {
    id: entryId,
    name: racerName,
    kart,
    bestLap: safeBest,
    totalTime: safeTotal,
    delta: "NEW",
    ts: Date.now()
  };

  // Merge, sort by Total Time (then Best Lap), and keep Top 10
  const merged = [...state.entries, newEntry]
    .sort((a, b) => a.totalTime - b.totalTime || a.bestLap - b.bestLap)
    .slice(0, 10);

  // Compute exact rank change for each entry in the new Top 10
  merged.forEach((entry, idx) => {
    const newRank = idx + 1;
    if (entry.id === entryId) {
      entry.delta = "NEW";
    } else if (prevRanks.has(entry.id)) {
      const oldRank = prevRanks.get(entry.id);
      entry.delta = oldRank - newRank; // positive = moved UP (▲), negative = dropped (▼)
    } else {
      entry.delta = 0;
    }
  });

  state.entries = merged;
  saveState(state);

  // Optional fire-and-forget remote sync if configured
  if (REMOTE_API_URL) {
    fetch(REMOTE_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entry: newEntry, totalRuns: state.totalRuns })
    }).catch(() => {});
  }

  const placedRank = merged.findIndex((e) => e.id === entryId) + 1; // 0 if outside Top 10
  return { state, entryId, placedRank };
}

export function renderDeltaBadge(delta) {
  if (delta === "NEW") return `<span class="pg-chg pg-chg--new">NEW</span>`;
  if (typeof delta === "number" && delta > 0) return `<span class="pg-chg pg-chg--up">▲ ${delta}</span>`;
  if (typeof delta === "number" && delta < 0) return `<span class="pg-chg pg-chg--down">▼ ${Math.abs(delta)}</span>`;
  return `<span class="pg-chg pg-chg--flat">—</span>`;
}
