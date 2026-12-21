/**
 * WebAudio 16-Bit Retro Arcade Kart Synthesizer + Upbeat Chiptune Racing BGM
 * Zero external audio assets needed; clean mute/toggle controls.
 */

export function createArcadeAudio() {
  let ctx = null;
  let enabled = true;
  let bgmEnabled = true;
  let engineOsc = null;
  let engineGain = null;
  let bgmTimer = null;
  let bgmStep = 0;

  // Upbeat Mario Kart-inspired 16-bit major-key arcade melody + bassline (original composition!)
  const MELODY = [
    523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33,
    523.25, 587.33, 659.25, 783.99, 1046.5, 987.77, 880.0, 783.99
  ];
  const BASS = [
    130.81, 130.81, 164.81, 196.0, 174.61, 174.61, 196.0, 146.83,
    130.81, 146.83, 164.81, 196.0, 220.0, 196.0, 174.61, 196.0
  ];

  function ensureCtx() {
    if (!enabled && !bgmEnabled) return null;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!ctx) ctx = new Ctx();
      if (ctx.state === "suspended") ctx.resume();
      return ctx;
    } catch {
      return null;
    }
  }

  function tone(freq, dur, type = "square", vol = 0.1, slideTo = null, delay = 0, ignoreSfxFlag = false) {
    if (!ignoreSfxFlag && !enabled) return;
    const c = ensureCtx();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function startBgm() {
    if (!bgmEnabled || bgmTimer) return;
    ensureCtx();
    bgmStep = 0;
    bgmTimer = setInterval(() => {
      if (!bgmEnabled || !ctx || ctx.state !== "running") return;
      const idx = bgmStep % MELODY.length;
      tone(MELODY[idx], 0.12, "square", 0.028, null, 0, true);
      tone(BASS[idx], 0.14, "triangle", 0.048, null, 0, true);
      bgmStep++;
    }, 155);
  }

  function stopBgm() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  function startEngine() {
    if (!enabled) return;
    const c = ensureCtx();
    if (!c || engineOsc) return;
    try {
      engineOsc = c.createOscillator();
      engineGain = c.createGain();
      const filt = c.createBiquadFilter();
      filt.type = "lowpass";
      filt.frequency.value = 300;
      engineOsc.type = "sawtooth";
      engineOsc.frequency.value = 54;
      engineGain.gain.value = 0.0;
      engineOsc.connect(filt);
      filt.connect(engineGain);
      engineGain.connect(c.destination);
      engineOsc.start();
    } catch {
      engineOsc = null;
    }
  }

  function updateEngine(speed, boosting) {
    if (!enabled || !engineOsc || !engineGain || !ctx) return;
    const norm = Math.min(1.4, Math.abs(speed) / 76);
    const freq = 48 + norm * 118 + (boosting ? 36 : 0);
    const vol = Math.min(0.036, 0.009 + norm * 0.02);
    engineOsc.frequency.setTargetAtTime(freq, ctx.currentTime, 0.06);
    engineGain.gain.setTargetAtTime(vol, ctx.currentTime, 0.08);
  }

  function stopEngine() {
    if (engineGain && ctx) {
      engineGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
    }
  }

  return {
    setEnabled(val) {
      enabled = Boolean(val);
      if (!enabled) stopEngine();
    },
    isEnabled() {
      return enabled;
    },
    setBgmEnabled(val) {
      bgmEnabled = Boolean(val);
      if (!bgmEnabled) stopBgm();
    },
    isBgmEnabled() {
      return bgmEnabled;
    },
    startBgm,
    stopBgm,
    startEngine,
    updateEngine,
    stopEngine,
    countdownBeep(isGo = false) {
      if (isGo) {
        tone(880, 0.4, "square", 0.11, 940);
        tone(1320, 0.42, "triangle", 0.11);
      } else {
        tone(440, 0.2, "square", 0.1, 420);
      }
    },
    hop() {
      tone(240, 0.09, "square", 0.08, 420);
    },
    driftTier(tier) {
      const pitches = [0, 520, 680, 880];
      tone(pitches[tier] || 520, 0.11, "square", 0.09, (pitches[tier] || 520) * 1.18);
    },
    boost() {
      tone(280, 0.3, "sawtooth", 0.09, 780);
      tone(560, 0.26, "square", 0.08, 1120, 0.04);
    },
    spillCup() {
      tone(587, 0.09, "square", 0.1, 880, 0);
      tone(880, 0.16, "square", 0.1, 1318, 0.07);
    },
    twistChime() {
      tone(330, 0.12, "square", 0.09, 260, 0);
      tone(523, 0.18, "triangle", 0.11, 784, 0.11);
    },
    itemTick() {
      tone(660 + Math.random() * 240, 0.04, "square", 0.04);
    },
    itemReady() {
      tone(587, 0.1, "square", 0.09, null, 0);
      tone(880, 0.18, "square", 0.1, null, 0.08);
    },
    itemUse() {
      tone(340, 0.2, "sawtooth", 0.1, 860);
    },
    hit() {
      tone(190, 0.24, "sawtooth", 0.12, 65);
    },
    lap(isFinal = false) {
      const notes = isFinal ? [523, 659, 784, 1046] : [440, 554, 659];
      notes.forEach((n, i) => tone(n, 0.15, "square", 0.1, null, i * 0.08));
    },
    finish(won = true) {
      const notes = won ? [523, 659, 784, 1046, 1318] : [392, 349, 330, 293];
      notes.forEach((n, i) => tone(n, 0.22, "square", 0.11, null, i * 0.1));
    }
  };
}
