import * as T from "../../work/src/components/three.module.min.js";
import { WALL_HALF_WIDTH } from "./track.js";

/**
 * 3D Stylized Kart Builder + Authentic Mario Kart Arcade Physics
 * - Hop + Drift + 3-Tier Mini-Turbo Sparks (Blue -> Orange -> Purple)
 * - Boost Pad impulses, Off-Road friction, Soft Guardrail Slide, Kart-to-Kart Bump
 * - 3 Selectable Player Karts + 3 Competitive AI Rivals with smooth spline steering & rubber-banding
 */

export const KART_SPECS = {
  obsidian: {
    name: "SPILL Obsidian GT",
    bodyColor: 0xe63228,
    trimColor: 0xffd93d,
    helmetColor: 0xe63228,
    maxSpeed: 75,
    accel: 49,
    turnRate: 2.38,
    driftBoostMult: 1.16
  },
  dobby: {
    name: "Dobby Cyber-Kart",
    bodyColor: 0x2563eb,
    trimColor: 0x38bdf8,
    helmetColor: 0x38bdf8,
    maxSpeed: 73,
    accel: 55,
    turnRate: 2.68,
    driftBoostMult: 1.09
  },
  yokogawa: {
    name: "Yokogawa Turbo-RS",
    bodyColor: 0x16a34a,
    trimColor: 0xffd93d,
    helmetColor: 0x22c55e,
    maxSpeed: 79,
    accel: 45,
    turnRate: 2.24,
    driftBoostMult: 1.06
  }
};

export const ITEMS = [
  { id: "espresso", name: "SPILL COFFEE BOOST", icon: "☕", img: "../work/assets/projects/spill-mug-front.png", color: "#D7AD79" },
  { id: "dobby-shield", name: "DOBBY STAR SHIELD", icon: "★", img: null, color: "#FFD256" },
  { id: "spill-shot", name: "SPILL MUG SHELL", icon: "🚀", img: "../work/assets/spill-logo.png", color: "#FB7185" },
  { id: "tesla-surge", name: "TESLA SURGE", icon: "⚡", img: null, color: "#38BDF8" }
];

function createKartMesh(spec) {
  const root = new T.Group();
  const visual = new T.Group();
  root.add(visual);

  const bodyMat = new T.MeshStandardMaterial({
    color: spec.bodyColor,
    roughness: 0.24,
    metalness: 0.62
  });
  const trimMat = new T.MeshStandardMaterial({
    color: spec.trimColor,
    emissive: spec.trimColor,
    emissiveIntensity: 0.22,
    roughness: 0.22,
    metalness: 0.78
  });
  const tireMat = new T.MeshStandardMaterial({ color: 0x111214, roughness: 0.88, metalness: 0.1 });
  const rimMat = new T.MeshStandardMaterial({ color: spec.trimColor, metalness: 0.85, roughness: 0.2 });

  // Main Sculpted Kart Chassis
  const chassis = new T.Mesh(new T.BoxGeometry(2.05, 0.56, 3.6), bodyMat);
  chassis.position.set(0, 0.56, 0);
  visual.add(chassis);

  // Tapered Aero Nose Cone
  const nose = new T.Mesh(new T.BoxGeometry(1.42, 0.44, 1.35), trimMat);
  nose.position.set(0, 0.54, 2.05);
  nose.rotation.x = 0.12;
  visual.add(nose);

  // Side Pods
  for (const s of [-1, 1]) {
    const pod = new T.Mesh(new T.BoxGeometry(0.42, 0.42, 2.0), trimMat);
    pod.position.set(s * 1.15, 0.52, -0.1);
    visual.add(pod);
  }

  // Rear Racing Spoiler Wing
  const wing = new T.Mesh(new T.BoxGeometry(2.35, 0.14, 0.68), trimMat);
  wing.position.set(0, 1.48, -1.68);
  wing.rotation.x = -0.14;
  visual.add(wing);
  for (const s of [-0.75, 0.75]) {
    const strut = new T.Mesh(new T.BoxGeometry(0.14, 0.74, 0.28), bodyMat);
    strut.position.set(s, 1.08, -1.62);
    visual.add(strut);
  }

  // Twin Chrome Exhaust Pipes + Glowing Turbo Flame Cones
  const pipeMat = new T.MeshStandardMaterial({ color: 0x9aa3af, metalness: 0.9, roughness: 0.2 });
  const flameMat = new T.MeshBasicMaterial({ color: 0xffa838, transparent: true, opacity: 0.92 });
  const flames = [];
  for (const s of [-0.46, 0.46]) {
    const pipe = new T.Mesh(new T.CylinderGeometry(0.15, 0.18, 0.85, 10), pipeMat);
    pipe.rotation.x = Math.PI / 2 - 0.18;
    pipe.position.set(s, 0.84, -1.96);
    visual.add(pipe);

    const flame = new T.Mesh(new T.ConeGeometry(0.24, 1.6, 10), flameMat.clone());
    flame.rotation.x = -Math.PI / 2;
    flame.position.set(s, 0.84, -2.85);
    flame.visible = false;
    visual.add(flame);
    flames.push(flame);
  }

  // Stylized Driver (Helmet + Visor + Shoulders)
  const seat = new T.Mesh(new T.BoxGeometry(1.1, 0.72, 0.9), new T.MeshStandardMaterial({ color: 0x16171b, roughness: 0.7 }));
  seat.position.set(0, 0.96, -0.35);
  visual.add(seat);

  const torso = new T.Mesh(new T.CylinderGeometry(0.44, 0.52, 0.78, 12), new T.MeshStandardMaterial({ color: 0x1d1e24, roughness: 0.6 }));
  torso.position.set(0, 1.24, -0.22);
  visual.add(torso);

  const helmet = new T.Mesh(
    new T.SphereGeometry(0.48, 16, 14),
    new T.MeshStandardMaterial({ color: spec.helmetColor, roughness: 0.2, metalness: 0.5 })
  );
  helmet.position.set(0, 1.88, -0.18);
  visual.add(helmet);

  const visor = new T.Mesh(
    new T.BoxGeometry(0.68, 0.24, 0.32),
    new T.MeshStandardMaterial({ color: 0x111827, roughness: 0.08, metalness: 0.95 })
  );
  visor.position.set(0, 1.88, 0.22);
  visual.add(visor);

  // 4 Chunky Racing Wheels (Front 2 pivot on steer!)
  const wheelGeo = new T.CylinderGeometry(0.46, 0.46, 0.42, 16);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new T.CylinderGeometry(0.24, 0.24, 0.45, 10);
  rimGeo.rotateZ(Math.PI / 2);

  const wheelMeshes = [];
  const frontPivots = [];
  const wheelCoords = [
    [-1.25, 0.46, 1.38, true],
    [1.25, 0.46, 1.38, true],
    [-1.32, 0.48, -1.18, false],
    [1.32, 0.48, -1.18, false]
  ];
  for (const [wx, wy, wz, isFront] of wheelCoords) {
    const pivot = new T.Group();
    pivot.position.set(wx, wy, wz);
    const spinGroup = new T.Group();
    const tire = new T.Mesh(wheelGeo, tireMat);
    const rim = new T.Mesh(rimGeo, rimMat);
    spinGroup.add(tire, rim);
    pivot.add(spinGroup);
    visual.add(pivot);
    wheelMeshes.push(spinGroup);
    if (isFront) frontPivots.push(pivot);
  }

  // Rear Tire Drift Spark Orbs (Blue -> Orange -> Purple Mini-Turbo!)
  const sparkMat = new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.92 });
  const driftSparks = [];
  for (const s of [-1.22, 1.22]) {
    const sp = new T.Mesh(new T.OctahedronGeometry(0.36, 0), sparkMat.clone());
    sp.position.set(s, 0.34, -1.55);
    sp.visible = false;
    visual.add(sp);
    driftSparks.push(sp);
  }

  // Golden Dobby Star Shield Aura
  const shieldMesh = new T.Mesh(
    new T.SphereGeometry(2.55, 20, 16),
    new T.MeshBasicMaterial({ color: 0xffd256, wireframe: true, transparent: true, opacity: 0.42 })
  );
  shieldMesh.position.set(0, 1.2, 0);
  shieldMesh.visible = false;
  visual.add(shieldMesh);

  // Soft Ground Contact Shadow Blob
  const shadow = new T.Mesh(
    new T.CircleGeometry(2.15, 20),
    new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.48 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.06;
  root.add(shadow);

  return { root, visual, flames, wheelMeshes, frontPivots, driftSparks, shieldMesh };
}

export function createRacer({
  id,
  name,
  specKey,
  isPlayer = false,
  startT = 0.985,
  startLat = 0,
  aiSkill = 0.94,
  aiLane = 0,
  track,
  scene
}) {
  const spec = KART_SPECS[specKey] || KART_SPECS.obsidian;
  const parts = createKartMesh(spec);
  scene.add(parts.root);

  const state = {
    id,
    name,
    spec,
    isPlayer,
    parts,
    pos: new T.Vector3(),
    heading: 0,
    speed: 0,
    steerVisual: 0,
    hopY: 0,
    hopVel: 0,
    drifting: false,
    driftDir: 0, // -1 right, +1 left
    driftCharge: 0, // 0..2.2s
    driftTier: 0, // 0, 1(blue), 2(orange), 3(purple)
    boostTimer: 0,
    boostPower: 0,
    shieldTimer: 0,
    spinTimer: 0,
    shockTimer: 0,
    // Race progression
    trackT: startT,
    prevTrackT: startT,
    lap: 1,
    totalProgress: startT - 1, // starts slightly behind line (-0.015)
    finished: false,
    finishTime: 0,
    lapStartTime: 0,
    bestLap: Infinity,
    driftTurboCount: 0,
    // Item state
    item: null,
    itemRollTimer: 0,
    // AI personality
    aiSkill,
    aiLane,
    aiLaneTimer: 2 + Math.random() * 4,
    // Last projection cache
    proj: null
  };

  function placeAtGrid(t, lat) {
    const s = track.getSampleAt(t);
    state.pos.set(s.pos.x + s.right.x * lat, s.pos.y, s.pos.z + s.right.z * lat);
    state.heading = Math.atan2(s.tan.x, s.tan.z);
    state.speed = 0;
    state.hopY = 0;
    state.hopVel = 0;
    state.drifting = false;
    state.driftDir = 0;
    state.driftCharge = 0;
    state.driftTier = 0;
    state.boostTimer = 0;
    state.boostPower = 0;
    state.shieldTimer = 0;
    state.spinTimer = 0;
    state.shockTimer = 0;
    state.trackT = t;
    state.prevTrackT = t;
    state.lap = 1;
    state.totalProgress = t > 0.8 ? t - 1 : t;
    state.finished = false;
    state.finishTime = 0;
    state.lapStartTime = 0;
    state.bestLap = Infinity;
    state.driftTurboCount = 0;
    state.item = null;
    state.itemRollTimer = 0;
    syncTransform(0);
  }

  function triggerBoost(duration, power) {
    state.boostTimer = Math.max(state.boostTimer, duration);
    state.boostPower = Math.max(state.boostPower, power);
  }

  function spinOut() {
    if (state.shieldTimer > 0) return false;
    state.spinTimer = 1.05;
    state.speed *= 0.35;
    state.drifting = false;
    state.driftCharge = 0;
    state.driftTier = 0;
    return true;
  }

  function syncTransform(dt) {
    const { root, visual, flames, wheelMeshes, frontPivots, driftSparks, shieldMesh } = state.parts;
    root.position.set(state.pos.x, state.pos.y, state.pos.z);
    root.rotation.y = state.heading;

    // Hop height + drift slide visual yaw + spin-out animation
    visual.position.y = state.hopY;
    const targetDriftYaw = state.drifting ? state.driftDir * 0.34 : 0;
    if (state.spinTimer > 0) {
      visual.rotation.y += dt * 15;
    } else {
      visual.rotation.y += (targetDriftYaw - visual.rotation.y) * Math.min(1, dt * 12);
    }
    visual.rotation.z = -state.steerVisual * 0.085;

    // Rotate wheels & steer front tires
    const spin = state.speed * dt * 1.4;
    for (const w of wheelMeshes) w.rotation.x += spin;
    for (const fp of frontPivots) fp.rotation.y = state.steerVisual * 0.42;

    // Exhaust turbo flames
    const boosting = state.boostTimer > 0 || state.shieldTimer > 0;
    for (const f of flames) {
      f.visible = boosting;
      if (boosting) {
        const pulse = 0.85 + Math.random() * 0.55;
        f.scale.set(1, pulse, 1);
        f.material.color.setHex(state.shieldTimer > 0 ? 0xffd256 : state.boostPower > 24 ? 0x38bdf8 : 0xff8c2b);
      }
    }

    // Drift sparks (Blue -> Orange -> Purple!)
    const showSparks = state.drifting && state.driftTier > 0;
    const sparkHex = state.driftTier === 3 ? 0xc084fc : state.driftTier === 2 ? 0xf59e0b : 0x38bdf8;
    for (const sp of driftSparks) {
      sp.visible = showSparks;
      if (showSparks) {
        sp.material.color.setHex(sparkHex);
        const s = 0.75 + Math.random() * 0.85 + state.driftTier * 0.25;
        sp.scale.setScalar(s);
        sp.rotation.y += dt * 14;
      }
    }

    // Dobby Star Shield aura
    shieldMesh.visible = state.shieldTimer > 0;
    if (shieldMesh.visible) {
      shieldMesh.rotation.y += dt * 3.8;
      shieldMesh.rotation.x += dt * 2.2;
    }
  }

  function update(dt, input, raceTime, { totalLaps = 3, isFreeRoam = false, playerProgress = 0, callbacks = {} } = {}) {
    // Decrement timers
    if (state.boostTimer > 0) state.boostTimer = Math.max(0, state.boostTimer - dt);
    if (state.shieldTimer > 0) state.shieldTimer = Math.max(0, state.shieldTimer - dt);
    if (state.spinTimer > 0) state.spinTimer = Math.max(0, state.spinTimer - dt);
    if (state.shockTimer > 0) state.shockTimer = Math.max(0, state.shockTimer - dt);

    // Item roulette countdown
    if (state.itemRollTimer > 0) {
      state.itemRollTimer -= dt;
      if (state.itemRollTimer <= 0 && !state.item) {
        const chosen = ITEMS[Math.floor(Math.random() * ITEMS.length)];
        state.item = chosen;
        callbacks.onItemReady?.(state, chosen);
      }
    }

    // Determine controls (Player input vs AI rival steering)
    let throttle = 0;
    let brake = 0;
    let steer = 0; // +1 left, -1 right
    let wantDrift = false;

    if (state.isPlayer && !state.finished) {
      throttle = input.gas ? 1 : 0;
      brake = input.brake ? 1 : 0;
      steer = (input.left ? 1 : 0) - (input.right ? 1 : 0);
      if (Math.abs(input.steerAxis) > 0.08) steer = -input.steerAxis;
      wantDrift = Boolean(input.drift);
    } else {
      // Smooth Mario Kart AI steering along lookahead spline + gentle rubber-banding!
      const lookAhead = track.getSampleAt(state.trackT + 0.036);
      state.aiLaneTimer -= dt;
      if (state.aiLaneTimer <= 0) {
        state.aiLane = (Math.random() - 0.5) * 11.5;
        state.aiLaneTimer = 2.5 + Math.random() * 3.5;
      }
      const aimX = lookAhead.pos.x + lookAhead.right.x * state.aiLane;
      const aimZ = lookAhead.pos.z + lookAhead.right.z * state.aiLane;
      const desiredHeading = Math.atan2(aimX - state.pos.x, aimZ - state.pos.z);
      let diff = Math.atan2(Math.sin(desiredHeading - state.heading), Math.cos(desiredHeading - state.heading));
      steer = Math.max(-1, Math.min(1, diff * 2.4));
      throttle = state.finished ? 0.65 : 1;
      wantDrift = Math.abs(diff) > 0.42 && state.speed > 45;
    }

    if (state.spinTimer > 0) {
      throttle = 0;
      steer = 0;
      wantDrift = false;
    }

    // Project onto track to know road surface & wall distance
    const proj = track.projectPoint(state.pos.x, state.pos.z, state.trackT);
    state.proj = proj;

    // Hop & Drift mechanics!
    if (wantDrift && !state.drifting && state.hopY <= 0.02 && state.speed > 26 && Math.abs(steer) > 0.15) {
      state.hopVel = 9.2;
      state.drifting = true;
      state.driftDir = Math.sign(steer);
      state.driftCharge = 0;
      state.driftTier = 0;
      if (state.isPlayer) callbacks.onHop?.();
    } else if (!wantDrift && state.drifting) {
      // Release drift -> fire Mini-Turbo if charged!
      if (state.driftTier > 0) {
        const dur = state.driftTier === 3 ? 1.55 : state.driftTier === 2 ? 1.05 : 0.65;
        const pwr = (state.driftTier === 3 ? 30 : state.driftTier === 2 ? 22 : 15) * state.spec.driftBoostMult;
        triggerBoost(dur, pwr);
        state.driftTurboCount += 1;
        if (state.isPlayer) callbacks.onDriftBoost?.(state.driftTier);
      }
      state.drifting = false;
      state.driftDir = 0;
      state.driftCharge = 0;
      state.driftTier = 0;
    }

    // Charge drift sparks while sliding
    if (state.drifting) {
      if (state.speed < 20) {
        state.drifting = false;
        state.driftCharge = 0;
        state.driftTier = 0;
      } else {
        const tighten = Math.sign(steer) === state.driftDir ? 1.35 : 0.72;
        state.driftCharge = Math.min(2.2, state.driftCharge + dt * tighten);
        const newTier = state.driftCharge >= 1.75 ? 3 : state.driftCharge >= 1.05 ? 2 : state.driftCharge >= 0.45 ? 1 : 0;
        if (newTier > state.driftTier && state.isPlayer) {
          callbacks.onDriftTier?.(newTier);
        }
        state.driftTier = newTier;
      }
    }

    // Hop gravity
    if (state.hopY > 0 || state.hopVel > 0) {
      state.hopY += state.hopVel * dt;
      state.hopVel -= 32 * dt;
      if (state.hopY <= 0) {
        state.hopY = 0;
        state.hopVel = 0;
      }
    }

    // Compute dynamic top speed (off-road slows you unless shielded/boosting; AI gently rubber-bands)
    let topSpeed = state.spec.maxSpeed;
    if (!state.isPlayer && !state.finished) {
      const gap = playerProgress - state.totalProgress;
      const rubber = Math.max(-0.08, Math.min(0.11, gap * 0.42));
      topSpeed *= state.aiSkill + rubber;
    }
    if (!proj.onRoad && state.boostTimer <= 0 && state.shieldTimer <= 0) {
      topSpeed *= 0.62;
    }
    if (state.shockTimer > 0) topSpeed *= 0.58;
    if (state.shieldTimer > 0) topSpeed += 14;
    if (state.boostTimer > 0) topSpeed += state.boostPower;

    // Acceleration / Drag / Braking
    if (throttle > 0) {
      const boostAccel = state.boostTimer > 0 ? 1.8 : 1.0;
      state.speed += state.spec.accel * throttle * boostAccel * dt;
    } else if (brake > 0) {
      state.speed -= 68 * brake * dt;
    } else {
      state.speed *= Math.exp(-1.45 * dt);
    }

    if (state.speed > topSpeed) {
      state.speed += (topSpeed - state.speed) * Math.min(1, dt * 4.5);
    }
    state.speed = Math.max(-18, state.speed);

    // Steering (Crisp drift arc vs standard turn)
    const speedFactor = Math.min(1, Math.abs(state.speed) / 18) * (state.speed >= 0 ? 1 : -1);
    let turnInput = steer;
    if (state.drifting) {
      // Hold natural drift bias + allow counter-steering or tightening!
      turnInput = state.driftDir * 0.72 + steer * 0.56;
    }
    state.heading += turnInput * state.spec.turnRate * speedFactor * dt;
    state.steerVisual += (steer - state.steerVisual) * Math.min(1, dt * 10);

    // Integrate World Position
    state.pos.x += Math.sin(state.heading) * state.speed * dt;
    state.pos.z += Math.cos(state.heading) * state.speed * dt;

    // Re-project for smooth track height & soft wall sliding (never gets stuck!)
    const nextProj = track.projectPoint(state.pos.x, state.pos.z, state.trackT);
    state.pos.y += (nextProj.pos.y - state.pos.y) * Math.min(1, dt * 14);

    if (nextProj.absLateral > WALL_HALF_WIDTH - 1.3) {
      const clampedLat = Math.sign(nextProj.lateral) * (WALL_HALF_WIDTH - 1.3);
      state.pos.x = nextProj.pos.x + nextProj.right.x * clampedLat;
      state.pos.z = nextProj.pos.z + nextProj.right.z * clampedLat;
      state.speed *= 0.88;
      // Gently align heading along track tangent so kart slides cleanly off wall
      const tanHeading = Math.atan2(nextProj.tan.x, nextProj.tan.z);
      const hDiff = Math.atan2(Math.sin(tanHeading - state.heading), Math.cos(tanHeading - state.heading));
      state.heading += hDiff * 0.14;
    }

    // Track Boost Pads
    for (const pad of track.boostPads) {
      if (state.pos.distanceToSquared(pad.pos) < pad.radius * pad.radius) {
        if (state.boostTimer < 0.75) {
          triggerBoost(1.15, 26);
          if (state.isPlayer) callbacks.onBoostPad?.();
        }
      }
    }

    // Floating 3D Mini SPILL Coffee Cup Boost Pickups!
    for (const cup of track.spillCups || []) {
      if (cup.respawn > 0) continue;
      if (state.pos.distanceToSquared(cup.basePos) < 11.5) {
        cup.respawn = 4.2;
        cup.mesh.visible = false;
        triggerBoost(1.5, 32);
        if (state.isPlayer) callbacks.onSpillCupBoost?.();
      }
    }

    // Track Floating `?` Item Boxes
    for (const box of track.itemBoxes) {
      if (box.respawn > 0) continue;
      if (state.pos.distanceToSquared(box.basePos) < 9.5) {
        box.respawn = 4.2;
        box.mesh.visible = false;
        if (!state.item && state.itemRollTimer <= 0) {
          state.itemRollTimer = state.isPlayer ? 1.15 : 0.4;
          if (state.isPlayer) callbacks.onItemBoxHit?.();
        }
      }
    }

    // Lap & Total Progress Tracking (clean wrap-around detection across t=0!)
    const deltaT = nextProj.t - state.prevTrackT;
    if (deltaT < -0.5) {
      // Crossed Start/Finish Line forward!
      if (state.totalProgress > 0.35) {
        const lapDur = raceTime - state.lapStartTime;
        if (lapDur > 6 && lapDur < state.bestLap) state.bestLap = lapDur;
        state.lapStartTime = raceTime;
        state.lap += 1;
        if (!isFreeRoam && state.lap > totalLaps && !state.finished) {
          state.finished = true;
          state.finishTime = raceTime;
          callbacks.onFinish?.(state);
        } else if (state.isPlayer) {
          callbacks.onLap?.(state.lap, totalLaps);
        }
      }
    } else if (deltaT > 0.5) {
      // Reversed across finish line
      state.lap = Math.max(1, state.lap - 1);
    }

    state.prevTrackT = nextProj.t;
    state.trackT = nextProj.t;
    const adjustedLap = state.totalProgress < 0 && nextProj.t > 0.8 ? 0 : state.lap;
    state.totalProgress = (adjustedLap - 1) + nextProj.t;

    syncTransform(dt);
  }

  placeAtGrid(startT, startLat);

  return {
    state,
    placeAtGrid,
    triggerBoost,
    spinOut,
    update
  };
}
