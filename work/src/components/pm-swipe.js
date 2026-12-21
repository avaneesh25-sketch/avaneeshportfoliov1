/**
 * PRODUCT TRADEOFF STAR · SHIP OR KILL?
 * Inspired by interactive halftone star mechanics, tailored to Avaneesh Pramod's
 * 6 real product forces (Users, Engineering, Margins, Velocity, Trust, Growth).
 *
 * Features:
 * - 60 FPS high-DPI Halftone Dot-Matrix 6-Point Star Canvas + crisp SVG vector contour
 * - Scroll-triggered kinetic bloom when entering viewport
 * - Magnetic cursor ripple across the halftone dots + pluckable force spikes
 * - Live ghost preview deformation when hovering/dragging Ship vs. Kill
 * - Elastic spring physics + glowing golden Product Core drift + particle bursts on every call
 * - 6 verified product/venture/AI/hardware scenarios from Avaneesh's actual builds
 */

const FORCES = [
  { key: "users", label: "Users", color: "#FB7185", rgb: [251, 113, 133], angle: -Math.PI / 2 },
  { key: "eng", label: "Engineering", color: "#38BDF8", rgb: [56, 189, 248], angle: -Math.PI / 6 },
  { key: "vel", label: "Velocity", color: "#F59E0B", rgb: [245, 158, 11], angle: Math.PI / 6 },
  { key: "growth", label: "Growth", color: "#FB923C", rgb: [251, 146, 60], angle: Math.PI / 2 },
  { key: "margins", label: "Margins", color: "#34D399", rgb: [52, 211, 153], angle: (5 * Math.PI) / 6 },
  { key: "trust", label: "Trust", color: "#A855F7", rgb: [168, 85, 247], angle: (-5 * Math.PI) / 6 }
];

const DECK = [
  {
    id: "wearable",
    project: "WEARABLE BIO-TRACKER",
    category: "HARDWARE PM",
    accent: "#7CB897",
    pitch: "Pack 12 extra sensors onto v1 so the spec sheet beats every competitor.",
    quote: "“More sensors will look way more futuristic on the launch page.”",
    best: "kill",
    deltas: {
      kill: { users: +22, eng: +16, vel: +20, growth: +8, margins: +14, trust: +12 },
      ship: { users: -18, eng: -22, vel: -24, growth: +6, margins: -16, trust: -10 }
    },
    takeaway:
      "15 athlete interviews showed they cared about arrhythmia alerts—not 12 noisy sensors draining battery mid-run."
  },
  {
    id: "perfora",
    project: "PERFORA GROWTH CASE",
    category: "UNIT ECONOMICS",
    accent: "#E86A33",
    pitch: "Freeze scaling ₹2 Cr/mo ad spend until COD OTP cuts 20% RTO in half.",
    quote: "“Growth wants 2× traffic this month—let ops fix returns later.”",
    best: "ship",
    deltas: {
      ship: { users: +10, eng: +6, vel: +10, growth: +12, margins: +26, trust: +14 },
      kill: { users: -6, eng: -4, vel: +8, growth: +16, margins: -26, trust: -10 }
    },
    takeaway:
      "Scaling ads at 1.03x Net ROAS just accelerates a -₹66L/mo loss. Plug RTO & checkout leaks first, then gate spend at ≥1.6x."
  },
  {
    id: "dobby",
    project: "DOBBY · LOCAL AI",
    category: "AI PRODUCT",
    accent: "#72B8CB",
    pitch: "Let Dobby silently delete messy Downloads files without asking first.",
    quote: "“Zero-click autonomy feels magical—approval prompts slow users down.”",
    best: "kill",
    deltas: {
      kill: { users: +18, eng: +12, vel: +8, growth: +10, margins: +4, trust: +26 },
      ship: { users: -16, eng: -8, vel: +12, growth: -8, margins: +2, trust: -28 }
    },
    takeaway:
      "Trust in a local AI assistant comes from clarity about when it pauses to ask. Dobby drafts the cleanup; the human approves the delete."
  },
  {
    id: "7-senses",
    project: "7 SENSES · SHOPIFY",
    category: "VENTURE OPS",
    accent: "#D7AD79",
    pitch: "Renegotiate pricing with 10+ suppliers before spending ₹1 on Meta Ads.",
    quote: "“Launch ads today—we can squeeze supplier margins once orders roll in.”",
    best: "ship",
    deltas: {
      ship: { users: +10, eng: +4, vel: +12, growth: +18, margins: +24, trust: +10 },
      kill: { users: -4, eng: 0, vel: +10, growth: +6, margins: -22, trust: -6 }
    },
    takeaway:
      "Negotiating 10+ vendors upfront unlocked +20% margin—creating the exact runway to test Meta Ads and scale 30+ SKUs to 1,000+ users."
  },
  {
    id: "coffee-koffee",
    project: "COFFEE KOFFEE",
    category: "D2C OPERATIONS",
    accent: "#B87542",
    pitch: "Offer 40 bespoke syrup combos even if morning rush wait times hit 12 mins.",
    quote: "“Hyper-personalisation means never saying no to a custom drink.”",
    best: "kill",
    deltas: {
      kill: { users: +16, eng: +8, vel: +24, growth: +16, margins: +16, trust: +10 },
      ship: { users: -18, eng: -6, vel: -24, growth: -10, margins: -14, trust: -8 }
    },
    takeaway:
      "Standardizing the core base while keeping fast recipe tweaks let us scale 0 → 50 cups/day without choking the campus rush."
  },
  {
    id: "chrysalis",
    project: "CHRYSALIS · 1ST RUNNERS UP",
    category: "GROWTH STRATEGY",
    accent: "#C8D0DA",
    pitch: "Enter schools via teacher-first AI instead of another student screen app.",
    quote: "“Principals resist more student screen time, while teachers drown in records.”",
    best: "ship",
    deltas: {
      ship: { users: +22, eng: +10, vel: +14, growth: +24, margins: +14, trust: +18 },
      kill: { users: -18, eng: -6, vel: -8, growth: -20, margins: -12, trust: -12 }
    },
    takeaway:
      "In K-12 EdTech, school leaders buy and teachers champion. Reducing teacher friction beats adding student screens every time."
  }
];

function clamp(v, lo = 12, hi = 98) {
  return Math.max(lo, Math.min(hi, v));
}

function getArchetype(matches, stats) {
  const avg = FORCES.reduce((acc, f) => acc + stats[f.key], 0) / FORCES.length;
  if (matches === 6) {
    return {
      title: "First-Principles Shipper",
      badge: "6 / 6 ALIGNED",
      summary: "Ruthless on scope, disciplined on unit economics, and grounded in real user signal. Your Product Core stayed balanced under pressure."
    };
  }
  if (matches >= 4) {
    return {
      title: "Pragmatic Product Builder",
      badge: `${matches} / 6 ALIGNED`,
      summary: "Sharp instincts on what actually moves the needle—balancing user clarity, trust, margins, and shipping velocity."
    };
  }
  if (avg < 48 || stats.margins < 42) {
    return {
      title: "Growth-First Optimist",
      badge: `${matches} / 6 ALIGNED`,
      summary: "High ambition on features and reach—watch how fast unit economics and trust pull the Product Core off-center!"
    };
  }
  return {
    title: "Bold Contrarian PM",
    badge: `${matches} / 6 ALIGNED`,
    summary: "You zigged where I zagged! Always fun debating real product trade-offs—reset the star and test the opposite calls."
  };
}

/**
 * 60 FPS High-DPI Halftone Dot-Matrix 6-Point Force Star Engine
 */
function createForceStar(canvas, pillEls, onPluck) {
  const ctx = canvas.getContext("2d");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const target = {};
  const current = {};
  const vel = {};
  const pluck = {};
  FORCES.forEach((f) => {
    target[f.key] = 52;
    current[f.key] = 10; // starts tucked in, then blooms dynamically on scroll-enter!
    vel[f.key] = 0;
    pluck[f.key] = 0;
  });

  let previewChoice = null; // "ship" | "kill" | null
  let previewDeltas = null;
  let hoveredForce = null;
  let pointer = { x: -999, y: -999, active: false };
  let bloomed = reducedMotion.matches;
  let coreX = 0;
  let coreY = 0;
  let elapsed = 0;
  let prevNow = performance.now();
  const sparks = [];
  let rafId = 0;

  let cssW = 360;
  let cssH = 360;

  function resize() {
    const r = canvas.parentElement.getBoundingClientRect();
    const size = Math.max(260, Math.min(430, Math.round(r.width)));
    if (Math.abs(size - cssW) < 2) return;
    cssW = size;
    cssH = size;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnSparks(forceIdx, count = 12) {
    if (reducedMotion.matches) return;
    const f = FORCES[forceIdx];
    const cx = cssW * 0.5;
    const cy = cssH * 0.5;
    const maxR = cssW * 0.39;
    const r = maxR * (0.34 + (current[f.key] / 100) * 0.66);
    const sx = cx + Math.cos(f.angle) * r;
    const sy = cy + Math.sin(f.angle) * r;
    for (let i = 0; i < count; i++) {
      const a = f.angle + (Math.random() - 0.5) * 1.4;
      const sp = 1.2 + Math.random() * 2.8;
      sparks.push({
        x: sx,
        y: sy,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 1,
        size: 1.8 + Math.random() * 2.2,
        color: f.color
      });
    }
  }

  function pointInPolygon(px, py, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i].x;
      const yi = poly[i].y;
      const xj = poly[j].x;
      const yj = poly[j].y;
      const intersect = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-6) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }

  // Trigger kinetic bloom the moment the star scrolls into view
  const visObs = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        bloomed = true;
        FORCES.forEach((_, idx) => spawnSparks(idx, 5));
        visObs.disconnect();
      }
    },
    { threshold: 0.2 }
  );
  visObs.observe(canvas);

  canvas.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    pointer.x = e.clientX - r.left;
    pointer.y = e.clientY - r.top;
    pointer.active = true;
  });
  canvas.addEventListener("pointerleave", () => {
    pointer.active = false;
  });
  canvas.addEventListener("click", (e) => {
    const r = canvas.getBoundingClientRect();
    const mx = e.clientX - r.left - cssW * 0.5;
    const my = e.clientY - r.top - cssH * 0.5;
    const clickAng = Math.atan2(my, mx);
    // Find nearest spike and pluck it!
    let bestIdx = 0;
    let bestDiff = 99;
    FORCES.forEach((f, idx) => {
      let d = Math.abs(Math.atan2(Math.sin(clickAng - f.angle), Math.cos(clickAng - f.angle)));
      if (d < bestDiff) {
        bestDiff = d;
        bestIdx = idx;
      }
    });
    const f = FORCES[bestIdx];
    pluck[f.key] = 20;
    vel[f.key] += 65;
    spawnSparks(bestIdx, 14);
    if (onPluck) onPluck(f);
  });

  function drawFrame(now) {
    rafId = requestAnimationFrame(drawFrame);
    const dt = Math.min(0.05, Math.max(0.001, (now - prevNow) / 1000));
    prevNow = now;
    if (!reducedMotion.matches) elapsed += dt;

    // Pause heavy canvas painting if offscreen
    const cr = canvas.getBoundingClientRect();
    if (cr.bottom < -60 || cr.top > window.innerHeight + 60) return;

    resize();
    ctx.clearRect(0, 0, cssW, cssH);

    const cx = cssW * 0.5;
    const cy = cssH * 0.5;
    const maxR = cssW * 0.37;
    const valleyBase = cssW * 0.135;

    // 1. Update elastic spring physics for all 6 spikes
    let pullX = 0;
    let pullY = 0;
    const starPoly = [];
    const tipCoords = [];

    FORCES.forEach((f, i) => {
      const baseGoal = bloomed ? target[f.key] : 14;
      const prevAdd = previewChoice && previewDeltas ? previewDeltas[previewChoice][f.key] || 0 : 0;
      const hoverBoost = hoveredForce === f.key ? 12 : 0;
      const breathe = reducedMotion.matches ? 0 : Math.sin(elapsed * 2.1 + i * 1.05) * 2.4;
      const goal = clamp(baseGoal + prevAdd * 0.55 + hoverBoost + pluck[f.key] + breathe, 10, 106);

      // Spring-damper integration
      const k = 155;
      const d = 14.5;
      const acc = (goal - current[f.key]) * k - vel[f.key] * d;
      vel[f.key] += acc * dt;
      current[f.key] += vel[f.key] * dt;
      pluck[f.key] *= Math.exp(-7 * dt);

      const norm = clamp(current[f.key], 8, 108) / 100;
      const tipR = maxR * (0.28 + norm * 0.72);
      const tx = cx + Math.cos(f.angle) * tipR;
      const ty = cy + Math.sin(f.angle) * tipR;
      tipCoords.push({ x: tx, y: ty, r: tipR, norm, force: f });

      // Vector contribution to golden Product Core drift
      const dev = (current[f.key] - 50) / 50;
      pullX += Math.cos(f.angle) * dev * 26;
      pullY += Math.sin(f.angle) * dev * 26;

      // Add spike vertex + valley vertex between this spike and next spike
      starPoly.push({ x: tx, y: ty });
      const nextF = FORCES[(i + 1) % FORCES.length];
      let midAng = f.angle + Math.PI / FORCES.length;
      const avgNext = (current[f.key] + current[nextF.key]) / 200;
      const vR = valleyBase * (0.78 + avgNext * 0.44);
      starPoly.push({ x: cx + Math.cos(midAng) * vR, y: cy + Math.sin(midAng) * vR });
    });

    // Smoothly spring the golden Product Core toward the winning forces
    coreX += (pullX - coreX) * Math.min(1, dt * 8);
    coreY += (pullY - coreY) * Math.min(1, dt * 8);

    // 2. Subtle orbital equilibrium rings + radial spoke guides
    const eqR = maxR * (0.28 + 0.52 * 0.72);
    ctx.save();
    ctx.setLineDash([3, 5]);
    ctx.strokeStyle = "rgba(215, 173, 121, 0.24)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, eqR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
    ctx.beginPath();
    ctx.arc(cx, cy, maxR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    FORCES.forEach((f) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(f.angle) * maxR, cy + Math.sin(f.angle) * maxR);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
      ctx.stroke();
    });
    ctx.restore();

    // 3. HALFTONE DOT-MATRIX STAR (Sai Harsha-inspired living halftone dots!)
    const spacing = cssW < 320 ? 9.5 : 10.5;
    const cols = Math.floor(cssW / spacing);
    const rows = Math.floor(cssH / spacing);
    const offX = (cssW - cols * spacing) * 0.5;
    const offY = (cssH - rows * spacing) * 0.5;

    for (let rIdx = 0; rIdx <= rows; rIdx++) {
      const py = offY + rIdx * spacing;
      for (let cIdx = 0; cIdx <= cols; cIdx++) {
        const px = offX + cIdx * spacing;
        const dx = px - cx;
        const dy = py - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > maxR + 18) continue;

        const inside = pointInPolygon(px, py, starPoly);

        // Magnetic pointer ripple!
        let ptrBoost = 0;
        if (pointer.active) {
          const pd = Math.hypot(px - pointer.x, py - pointer.y);
          if (pd < 68) ptrBoost = (1 - pd / 68) * 1.9;
        }

        if (!inside) {
          // Subtle ambient background halftone dot grid
          const alpha = 0.07 + ptrBoost * 0.16;
          ctx.fillStyle = `rgba(215, 173, 121, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px, py, 1.0 + ptrBoost * 0.65, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }

        // Determine nearest force sector to tint this halftone dot cleanly!
        const ang = Math.atan2(dy, dx);
        let bestF = FORCES[0];
        let bestDiff = 99;
        for (const f of FORCES) {
          const d = Math.abs(Math.atan2(Math.sin(ang - f.angle), Math.cos(ang - f.angle)));
          if (d < bestDiff) {
            bestDiff = d;
            bestF = f;
          }
        }

        const coreDist = Math.hypot(px - (cx + coreX), py - (cy + coreY));
        const wave = reducedMotion.matches ? 0 : Math.sin(dist * 0.085 - elapsed * 3.4) * 0.35;

        if (coreDist < 26) {
          // Glowing golden Product Core dot cluster!
          const dotR = Math.max(1.5, 3.1 - coreDist * 0.05 + wave + ptrBoost * 0.5);
          ctx.fillStyle = `rgba(255, 210, 86, ${(0.95 - coreDist * 0.014).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(px, py, dotR, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const [rr, gg, bb] = bestF.rgb;
          const intensity = clamp(1 - dist / (maxR * 1.15), 0.32, 1);
          const dotR = Math.max(1.3, 1.6 + intensity * 1.7 + wave + ptrBoost * 0.6);
          ctx.fillStyle = `rgba(${rr}, ${gg}, ${bb}, ${(0.48 + intensity * 0.50).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(px, py, dotR, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 4. Crisp architectural star polygon outline + glowing spike tip orbs
    ctx.save();
    ctx.beginPath();
    starPoly.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
    ctx.closePath();
    ctx.strokeStyle = previewChoice
      ? previewChoice === "ship"
        ? "rgba(52, 211, 153, 0.72)"
        : "rgba(251, 113, 133, 0.72)"
      : "rgba(242, 237, 228, 0.45)";
    ctx.lineWidth = previewChoice ? 1.8 : 1.25;
    ctx.stroke();

    // Glowing colored tip nodes on each of the 6 spikes
    tipCoords.forEach(({ x, y, force }) => {
      const isHot = hoveredForce === force.key;
      const rad = isHot ? 8.5 : 6.2;
      ctx.shadowColor = force.color;
      ctx.shadowBlur = isHot ? 16 : 9;
      ctx.fillStyle = force.color;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "#090909";
      ctx.lineWidth = 2;
      ctx.stroke();
    });
    ctx.restore();

    // 5. Golden Product Core Marker (drifts dynamically with balance!)
    const gx = cx + coreX;
    const gy = cy + coreY;
    ctx.save();
    // Subtle tether line from ideal center to drifting core
    if (Math.hypot(coreX, coreY) > 4) {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(gx, gy);
      ctx.strokeStyle = "rgba(255, 210, 86, 0.48)";
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ctx.shadowColor = "#FFD256";
    ctx.shadowBlur = 18;
    ctx.fillStyle = "#FFD256";
    ctx.beginPath();
    ctx.arc(gx, gy, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#090909";
    ctx.beginPath();
    ctx.arc(gx, gy, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 6. Active celebration sparks on spike changes
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vx *= 0.94;
      s.vy *= 0.94;
      s.life -= dt * 2.2;
      if (s.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      ctx.fillStyle = s.color;
      ctx.globalAlpha = Math.max(0, s.life);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * s.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Update pill hover highlights cleanly
    pillEls?.forEach((el) => {
      const k = el.dataset.forceKey;
      const valEl = el.querySelector("b");
      if (valEl) valEl.textContent = String(Math.round(target[k]));
    });
  }

  resize();
  rafId = requestAnimationFrame(drawFrame);

  return {
    setStats(newStats, delta = null) {
      bloomed = true;
      FORCES.forEach((f, idx) => {
        target[f.key] = newStats[f.key];
        if (delta && delta[f.key] > 10) {
          vel[f.key] += 48;
          spawnSparks(idx, 10);
        }
      });
    },
    setPreview(choice, deltas) {
      previewChoice = choice;
      previewDeltas = deltas;
    },
    setHoverForce(key) {
      hoveredForce = key;
      if (key) {
        const idx = FORCES.findIndex((f) => f.key === key);
        if (idx >= 0) {
          pluck[key] = 10;
          spawnSparks(idx, 6);
        }
      }
    },
    dispose() {
      cancelAnimationFrame(rafId);
      visObs.disconnect();
    }
  };
}

export function initPmSwipeGame(root) {
  if (!root) return;

  const initialStats = () => ({ users: 52, eng: 52, vel: 52, growth: 52, margins: 52, trust: 52 });
  let index = 0;
  let stats = initialStats();
  let lastDelta = null;
  let lastResult = null;
  let history = [];
  let isAnimatingOut = false;
  let starEngine = null;

  // Build persistent shell once so the 60 FPS Halftone Star canvas NEVER flickers or resets between cards!
  root.innerHTML = `
    <div class="sw-console sw-console--star">
      <div class="pmg-bar">
        <div class="pmg-bar-left">
          <span class="pmg-led-dot" aria-hidden="true"></span>
          <span class="pmg-mono">TRADEOFF STAR · 6 FORCES IN THE ROOM</span>
          <span class="pmg-sep">·</span>
          <span class="pmg-product-name" id="swBarHint">Click any spike, drag cards, or press ← / →</span>
        </div>
        <button type="button" class="aw-btn" id="swResetTop">Reset Star</button>
      </div>

      <div class="sw-star-layout">
        <!-- LEFT: Living 6-Point Halftone Force Star -->
        <div class="sw-star-col">
          <div class="sw-star-badge-row">
            <span class="sw-star-tag">THE REALITY · 6 FORCES</span>
            <span class="sw-star-core-legend"><i aria-hidden="true"></i> Golden dot = your product</span>
          </div>
          <div class="sw-star-stage" id="swStarStage">
            <canvas id="swStarCanvas" aria-label="Interactive 6-point product tradeoff star"></canvas>
            ${FORCES.map((f, idx) => {
              const posCls = ["pos-top", "pos-tr", "pos-br", "pos-bot", "pos-bl", "pos-tl"][idx];
              return `
                <button type="button" class="sw-force-pill ${posCls}" data-force-key="${f.key}" style="--f-color:${f.color}">
                  <i style="background:${f.color}"></i>
                  <span>${f.label}</span>
                  <b>52</b>
                </button>`;
            }).join("")}
          </div>
          <p class="sw-star-caption" id="swStarCaption">
            Hover <strong>Ship</strong> or <strong>Kill</strong> to preview which forces expand—or click any spike to pluck it.
          </p>
        </div>

        <!-- RIGHT: Swipeable Real Decision Deck + Live Takeaway -->
        <div class="sw-deck-col">
          <div id="swDeckArea"></div>
          <div id="swTakeawayArea"></div>
        </div>
      </div>
    </div>
  `;

  const canvasEl = root.querySelector("#swStarCanvas");
  const pillEls = [...root.querySelectorAll(".sw-force-pill")];
  const captionEl = root.querySelector("#swStarCaption");
  const deckArea = root.querySelector("#swDeckArea");
  const takeawayArea = root.querySelector("#swTakeawayArea");

  starEngine = createForceStar(canvasEl, pillEls, (force) => {
    if (captionEl) {
      captionEl.innerHTML = `<strong style="color:${force.color}">${force.label}</strong> is at <strong>${Math.round(stats[force.key])}%</strong> — every sprint call shifts this spike.`;
    }
  });

  pillEls.forEach((pill) => {
    pill.addEventListener("pointerenter", () => starEngine.setHoverForce(pill.dataset.forceKey));
    pill.addEventListener("pointerleave", () => starEngine.setHoverForce(null));
    pill.addEventListener("click", () => {
      const f = FORCES.find((x) => x.key === pill.dataset.forceKey);
      starEngine.setHoverForce(pill.dataset.forceKey);
      if (f && captionEl) {
        captionEl.innerHTML = `<strong style="color:${f.color}">${f.label}</strong> tension checked (${Math.round(stats[f.key])}%). Now make the call on the right →`;
      }
    });
  });

  function reset() {
    index = 0;
    stats = initialStats();
    lastDelta = null;
    lastResult = null;
    history = [];
    isAnimatingOut = false;
    starEngine.setPreview(null, null);
    starEngine.setStats(stats, null);
    if (captionEl) {
      captionEl.innerHTML = `Hover <strong>Ship</strong> or <strong>Kill</strong> to preview which forces expand—or click any spike to pluck it.`;
    }
    renderDeck();
  }

  function applyChoice(choice) {
    if (isAnimatingOut || index >= DECK.length) return;
    const card = DECK[index];
    const d = card.deltas[choice];
    const matched = choice === card.best;

    const nextStats = {};
    FORCES.forEach((f) => {
      nextStats[f.key] = clamp(stats[f.key] + (d[f.key] || 0));
    });
    stats = nextStats;
    lastDelta = d;
    lastResult = {
      matched,
      choice,
      project: card.project,
      takeaway: card.takeaway
    };
    history.push({ project: card.project, choice, best: card.best, matched });
    index += 1;

    starEngine.setPreview(null, null);
    starEngine.setStats(stats, d);
    renderDeck();
  }

  function triggerSwipe(choice) {
    if (isAnimatingOut || index >= DECK.length) return;
    const activeCard = deckArea.querySelector(".sw-card.is-top");
    if (!activeCard) {
      applyChoice(choice);
      return;
    }
    isAnimatingOut = true;
    activeCard.classList.add(choice === "ship" ? "is-fly-right" : "is-fly-left");
    setTimeout(() => {
      isAnimatingOut = false;
      applyChoice(choice);
    }, 220);
  }

  function bindDrag(cardEl, cardData) {
    if (!cardEl) return;
    let startX = 0;
    let startY = 0;
    let dx = 0;
    let dragging = false;

    const shipStamp = cardEl.querySelector(".sw-stamp--ship");
    const killStamp = cardEl.querySelector(".sw-stamp--kill");

    const onDown = (e) => {
      if (isAnimatingOut) return;
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      dx = 0;
      cardEl.classList.add("is-dragging");
      cardEl.setPointerCapture?.(e.pointerId);
    };

    const onMove = (e) => {
      if (!dragging) return;
      dx = e.clientX - startX;
      const dy = (e.clientY - startY) * 0.22;
      const rot = dx * 0.055;
      cardEl.style.transform = `translate3d(${dx}px, ${dy}px, 0) rotate(${rot}deg)`;

      const ratio = Math.min(1, Math.abs(dx) / 90);
      if (shipStamp) shipStamp.style.opacity = dx > 12 ? String(ratio) : "0";
      if (killStamp) killStamp.style.opacity = dx < -12 ? String(ratio) : "0";

      // Live star ghost preview while dragging!
      if (dx > 22) starEngine.setPreview("ship", cardData.deltas);
      else if (dx < -22) starEngine.setPreview("kill", cardData.deltas);
      else starEngine.setPreview(null, null);
    };

    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      cardEl.classList.remove("is-dragging");
      starEngine.setPreview(null, null);
      if (dx > 78) {
        triggerSwipe("ship");
      } else if (dx < -78) {
        triggerSwipe("kill");
      } else {
        cardEl.style.transform = "";
        if (shipStamp) shipStamp.style.opacity = "0";
        if (killStamp) killStamp.style.opacity = "0";
      }
    };

    cardEl.addEventListener("pointerdown", onDown);
    cardEl.addEventListener("pointermove", onMove);
    cardEl.addEventListener("pointerup", onUp);
    cardEl.addEventListener("pointercancel", onUp);
  }

  function renderDeck() {
    const done = index >= DECK.length;
    const matches = history.filter((h) => h.matched).length;
    const archetype = done ? getArchetype(matches, stats) : null;
    const activeData = !done ? DECK[index] : null;

    if (done) {
      deckArea.innerHTML = `
        <div class="sw-verdict">
          <div class="sw-verdict-head">
            <div>
              <span class="aw-kicker">${archetype.badge}</span>
              <h3>${archetype.title}</h3>
            </div>
            <div class="pmg-score-ring">
              <strong>${matches}/6</strong>
              <small>CALLS</small>
            </div>
          </div>
          <p class="sw-verdict-summary">${archetype.summary}</p>
          <div class="sw-recap-grid">
            ${history
              .map(
                (h) => `
              <div class="sw-recap-pill ${h.matched ? "is-match" : "is-miss"}">
                <span>${h.matched ? "✓" : "⚡"} ${h.project}</span>
                <code>${h.choice.toUpperCase()}</code>
              </div>`
              )
              .join("")}
          </div>
          <div class="sw-verdict-actions">
            <button type="button" class="aw-btn aw-btn--primary" id="swPlayAgain">Re-Run Star ↺</button>
            <a class="aw-btn" href="#experience">See Where I Built Them ↓</a>
          </div>
        </div>
      `;
      deckArea.querySelector("#swPlayAgain")?.addEventListener("click", reset);
    } else {
      deckArea.innerHTML = `
        <div class="sw-deck-wrap">
          <div class="sw-progress-pips" aria-label="Ask ${index + 1} of ${DECK.length}">
            <span>ASK ${index + 1} / ${DECK.length}</span>
            <div class="sw-pip-track">
              ${DECK.map((_, idx) => `<i class="${idx < index ? "is-done" : idx === index ? "is-now" : ""}"></i>`).join("")}
            </div>
          </div>

          <div class="sw-deck" id="swDeck">
            ${DECK.slice(index, index + 3)
              .reverse()
              .map((c, revIdx, arr) => {
                const depth = arr.length - 1 - revIdx;
                return `
                  <article
                    class="sw-card ${depth === 0 ? "is-top" : `is-depth-${depth}`}"
                    style="--card-accent: ${c.accent}"
                    data-card-id="${c.id}"
                  >
                    <span class="sw-stamp sw-stamp--ship" aria-hidden="true">SHIP ✓</span>
                    <span class="sw-stamp sw-stamp--kill" aria-hidden="true">KILL ✕</span>
                    <div class="sw-card-top">
                      <span class="sw-card-proj">${c.project}</span>
                      <span class="sw-card-cat">${c.category}</span>
                    </div>
                    <h3 class="sw-card-pitch">${c.pitch}</h3>
                    <p class="sw-card-quote">${c.quote}</p>
                    <div class="sw-card-hint">
                      <span>← Drag left to Kill</span>
                      <span>Drag right to Ship →</span>
                    </div>
                  </article>`;
              })
              .join("")}
          </div>

          <div class="sw-controls">
            <button type="button" class="sw-action sw-action--kill" id="swKillBtn" aria-label="Kill this feature">
              <span>✕</span> Kill
            </button>
            <span class="sw-counter">${index + 1} / ${DECK.length}</span>
            <button type="button" class="sw-action sw-action--ship" id="swShipBtn" aria-label="Ship this feature">
              Ship <span>✓</span>
            </button>
          </div>
        </div>
      `;

      const killBtn = deckArea.querySelector("#swKillBtn");
      const shipBtn = deckArea.querySelector("#swShipBtn");
      killBtn?.addEventListener("click", () => triggerSwipe("kill"));
      shipBtn?.addEventListener("click", () => triggerSwipe("ship"));
      killBtn?.addEventListener("pointerenter", () => starEngine.setPreview("kill", activeData.deltas));
      killBtn?.addEventListener("pointerleave", () => starEngine.setPreview(null, null));
      shipBtn?.addEventListener("pointerenter", () => starEngine.setPreview("ship", activeData.deltas));
      shipBtn?.addEventListener("pointerleave", () => starEngine.setPreview(null, null));

      bindDrag(deckArea.querySelector(".sw-card.is-top"), activeData);
    }

    // Live delta chips + real build takeaway
    const deltaChips = lastDelta
      ? FORCES.filter((f) => lastDelta[f.key] && Math.abs(lastDelta[f.key]) >= 10)
          .map((f) => {
            const v = lastDelta[f.key];
            return `<span class="sw-delta-chip ${v > 0 ? "is-pos" : "is-neg"}">${f.label} ${v > 0 ? "+" : ""}${v}</span>`;
          })
          .join("")
      : "";

    takeawayArea.innerHTML = lastResult
      ? `
        <div class="sw-takeaway ${lastResult.matched ? "is-match" : "is-diff"}">
          <div class="sw-takeaway-head">
            <span class="aw-kicker" style="margin:0;">
              ${lastResult.matched ? "SAME CALL AS AVANEESH ✓" : "ALTERNATIVE CALL ⚡"} · ${lastResult.project}
            </span>
          </div>
          <p>${lastResult.takeaway}</p>
          ${deltaChips ? `<div class="sw-delta-row">${deltaChips}</div>` : ""}
        </div>`
      : `
        <div class="sw-takeaway is-idle">
          <span class="aw-kicker" style="margin-bottom:4px;">HOW THE STAR MOVES</span>
          <p>Every choice stretches winning forces outward and shrinks neglected ones—watch the golden Product Core drift as you make all 6 real calls.</p>
        </div>`;
  }

  root.querySelector("#swResetTop")?.addEventListener("click", reset);

  // Keyboard support (Left/Right arrows or 1/2 when #pm-game is visible)
  const onKey = (e) => {
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    const rect = root.getBoundingClientRect();
    if (rect.top > window.innerHeight * 0.85 || rect.bottom < window.innerHeight * 0.15) return;
    if (e.key === "ArrowLeft" || e.key === "1") {
      e.preventDefault();
      triggerSwipe("kill");
    } else if (e.key === "ArrowRight" || e.key === "2") {
      e.preventDefault();
      triggerSwipe("ship");
    }
  };
  if (!root.dataset.keysBound) {
    root.dataset.keysBound = "1";
    window.addEventListener("keydown", onKey);
  }

  renderDeck();
}
