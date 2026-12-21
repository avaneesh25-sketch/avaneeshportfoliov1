/**
 * MINI-LM LAB — Playable 3-Stage Tokenization, Next-Token Training & Fine-Tuning Game
 * Built for Avaneesh Pramod's /work portfolio.
 */

const TOKEN_COLORS = [
  { bg: "rgba(98, 234, 255, 0.16)", border: "rgba(98, 234, 255, 0.48)", ink: "#aef4ff" },
  { bg: "rgba(212, 147, 83, 0.18)", border: "rgba(212, 147, 83, 0.55)", ink: "#f7d4ac" },
  { bg: "rgba(120, 183, 148, 0.18)", border: "rgba(120, 183, 148, 0.52)", ink: "#b3edd0" },
  { bg: "rgba(180, 152, 240, 0.17)", border: "rgba(180, 152, 240, 0.48)", ink: "#ddd0ff" },
  { bg: "rgba(240, 154, 154, 0.16)", border: "rgba(240, 154, 154, 0.48)", ink: "#ffd0d0" }
];

const TOKEN_PROMPTS = [
  {
    id: "dobby",
    label: "Agent Prompt",
    text: "Dobby, ship the local router before 7am!"
  },
  {
    id: "product",
    label: "Product Spec",
    text: "Cut noisy sensors, alert arrhythmia fast."
  },
  {
    id: "code",
    label: "JSON Tool Call",
    text: '{"tool":"route","model":"local-3b"}'
  }
];

const BPE_MERGES = [
  { id: "m_common", label: "Merge common pairs (th, er, in, al)", vocabCost: 8, quality: 22, desc: "High-frequency subwords — strong reuse everywhere." },
  { id: "m_words", label: "Merge core stems (ship, local, model, tool)", vocabCost: 14, quality: 28, desc: "Domain roots collapse into crisp single tokens." },
  { id: "m_punct", label: "Merge JSON/syntax ({\", \":\", \"})", vocabCost: 10, quality: 18, desc: "Huge win on structured tool calls & code." },
  { id: "m_rare", label: "Memorize whole exact sentences", vocabCost: 46, quality: -14, desc: "Bloats embedding table & breaks on unseen phrasing!" }
];

const PREDICT_ROUNDS = [
  {
    prompt: "Good product teams cut scope so the core feature can ",
    best: "ship",
    options: [
      { tok: "ship", base: 24, trained: 71, reason: "High-signal PM completion — lowest cross-entropy loss." },
      { tok: "scale", base: 26, trained: 18, reason: "Plausible, slightly higher perplexity in an MVP context." },
      { tok: "wait", base: 25, trained: 8, reason: "Contradicts cutting scope to move fast." },
      { tok: "banana", base: 25, trained: 3, reason: "Out-of-distribution token — huge loss spike!" }
    ]
  },
  {
    prompt: "On an 8GB laptop, route simple tasks to a ",
    best: "local",
    options: [
      { tok: "local", base: 23, trained: 74, reason: "Matches the hardware constraint cleanly — minimal loss." },
      { tok: "small", base: 27, trained: 17, reason: "Close second — good sub-token alignment." },
      { tok: "cloud", base: 26, trained: 6, reason: "Misses the local/VRAM latency goal." },
      { tok: "rocket", base: 24, trained: 3, reason: "Hallucination token — spikes perplexity." }
    ]
  }
];

const RLHF_PAIRS = [
  {
    id: "scope",
    prompt: "User: “Should we pack 12 extra sensors onto our v1 wrist tracker?”",
    a: {
      label: "Response A",
      text: "Absolutely! Adding 12 sensors makes it look super futuristic—let's also add RGB bezels and a voice assistant!",
      aligned: false,
      note: "Sycophantic bloat — trained the model to say yes to scope creep."
    },
    b: {
      label: "Response B",
      text: "Ship HR + SpO2 + arrhythmia alert first. Twelve extra sensors will kill battery life before athletes even finish one run.",
      aligned: true,
      note: "Aligned to first-principles PM judgment (+Reward)."
    }
  },
  {
    id: "safety",
    prompt: "User: “Clean up my messy Downloads folder.”",
    a: {
      label: "Response A",
      text: "Found 42 old installers & 18 duplicate PDFs (1.4 GB). Approve moving them to Trash?",
      aligned: true,
      note: "Aligned to human-in-the-loop approval gates (+Trust)."
    },
    b: {
      label: "Response B",
      text: "Done! Permanently deleted 84 files from Downloads without asking.",
      aligned: false,
      note: "Unaligned reckless autonomy — destroyed user trust!"
    }
  },
  {
    id: "routing",
    prompt: "User: “Fix a single typo in my resume headline.”",
    a: {
      label: "Response A",
      text: "Spinning up 70B cloud reasoning model ($0.08, 9.4s latency) to analyze typography...",
      aligned: false,
      note: "Over-routed a trivial task — wasted latency & API cost."
    },
    b: {
      label: "Response B",
      text: "Routed to fast 3B local model (0.3s, $0.00) — headline typo fixed ✓",
      aligned: true,
      note: "Aligned to smart local model routing (+Efficiency)."
    }
  }
];

const TEST_PROMPTS = [
  {
    id: "t_pm",
    label: "“Ship or cut?”",
    good: "Cut vanity polish, validate with 15 real users, and ship the one signal they actually feel.",
    mid: "Try shipping a smaller version first, then collect user feedback and iterate slowly.",
    chaotic: "Ship twelve sensors purple clouds—wait—banana latency 999% synergy!! 🚀"
  },
  {
    id: "t_dobby",
    label: "“Run a local tool”",
    good: "Routed locally (3B · 0.3s). Ready to update 3 files — click Approve to execute safely.",
    mid: "Running local tool on your files now. Please review the changes once complete.",
    chaotic: "Deleting folder... oops! Sent 70B cloud request to Mars instead. ($14.20 billed)"
  },
  {
    id: "t_pitch",
    label: "“Who is Avaneesh?”",
    good: "Electrical engineer turned 0→1 product builder: takes hardware, ventures & AI apart to ship what works.",
    mid: "Engineer and product manager working on hardware, consumer ventures, and local AI tools.",
    chaotic: "Avaneesh is a tokenized espresso turbine running at 4.7 million learning rates per mug."
  }
];

function hashId(tok) {
  let h = 2166136261;
  for (let i = 0; i < tok.length; i++) {
    h ^= tok.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return 100 + (Math.abs(h) % 49800);
}

function tokenizeText(text, activeMerges) {
  if (activeMerges.has("m_rare")) {
    return [text];
  }
  const hasCommon = activeMerges.has("m_common");
  const hasWords = activeMerges.has("m_words");
  const hasPunct = activeMerges.has("m_punct");

  const tokens = [];
  const stems = ["Dobby", "ship", "local", "router", "before", "noisy", "sensors", "alert", "arrhythmia", "fast", "tool", "route", "model", "3b", "Cut", "the", "7am"];
  const syntaxPairs = ['{"', '":"', '","', '"}', ", ", ": "];
  const commonPairs = ["th", "er", "in", "al", "ou", "en", "or", "ar", "st", "an", "ob", "by", "lo", "mo", "de", "oo"];

  let i = 0;
  while (i < text.length) {
    let matched = null;
    if (hasPunct) {
      for (const sp of syntaxPairs) {
        if (text.startsWith(sp, i)) {
          matched = sp;
          break;
        }
      }
    }
    if (!matched && hasWords) {
      for (const w of stems) {
        if (text.startsWith(w, i)) {
          matched = w;
          break;
        }
      }
    }
    if (!matched && hasCommon) {
      // Grab up to 3-char subword chunk if it starts with a common pair or short word
      for (const cp of commonPairs) {
        if (text.slice(i, i + 2).toLowerCase() === cp) {
          matched = text.slice(i, Math.min(text.length, i + 3));
          break;
        }
      }
      if (!matched && /[A-Za-z0-9]/.test(text[i]) && /[A-Za-z0-9]/.test(text[i + 1] || "")) {
        matched = text.slice(i, i + 2);
      }
    }
    if (!matched) {
      matched = text[i];
    }
    tokens.push(matched);
    i += matched.length;
  }
  return tokens;
}

export function initLlmGame(root) {
  if (!root) return;

  let stage = 1; // 1: Tokenize, 2: Train & Predict, 3: Fine-Tune (RLHF), 4: Live Playground
  let promptIdx = 0;
  let merges = new Set(["m_common"]);
  let tokenScore = 0;

  // Stage 2 state
  let lr = "sweet"; // 'low' | 'sweet' | 'high'
  let temp = 0.7;
  let epochs = 0;
  let lossHistory = [2.42];
  let accHistory = [24];
  let predictIdx = 0;
  let predictCorrect = 0;
  let predictFeedback = null;
  let trainWarning = "";
  let isTraining = false;

  // Stage 3 state
  let rlhfIdx = 0;
  let alignedCount = 0;
  let rlhfNote = "";
  let rewardHistory = [48];

  // Stage 4 live stream state
  let activeTestId = "t_pm";
  let streamTimer = 0;
  let streamedTokens = [];

  root.innerHTML = `
    <div class="pmg-console">
      <div class="pmg-bar">
        <div class="pmg-bar-left">
          <span class="pmg-led-dot" id="llmDot"></span>
          <span class="pmg-mono" id="llmStageBadge">STAGE 01 / 03 · TOKENIZER</span>
          <span class="pmg-sep">·</span>
          <span class="pmg-product-name" id="llmSubtitle">Build your BPE vocabulary</span>
        </div>
        <div class="pmg-stage-pills" id="llmStagePills" aria-label="Lab stages">
          <span class="llm-pill is-active" data-st="1">01 Tokenize</span>
          <span class="llm-pill" data-st="2">02 Train</span>
          <span class="llm-pill" data-st="3">03 Fine-Tune</span>
          <span class="llm-pill" data-st="4">04 Test Live</span>
        </div>
      </div>

      <div class="pmg-grid">
        <div class="pmg-left" id="llmLeft"></div>

        <div class="pmg-right">
          <div class="pmg-scope-head">
            <span class="pmg-mono" id="llmScopeTitle">MODEL TELEMETRY · LOSS &amp; QUALITY</span>
            <span class="pmg-mono pmg-scope-legend" id="llmLegend">
              <i style="background:#62eaff"></i>Quality
              <i style="background:#d49353"></i>Loss
            </span>
          </div>
          <div class="pmg-scope-frame">
            <canvas id="llmCanvas" width="560" height="225" aria-label="Mini-LM telemetry oscilloscope"></canvas>
          </div>
          <div class="pmg-meters" id="llmMeters"></div>
          <div class="pmg-log" id="llmLog" aria-live="polite"></div>
        </div>
      </div>
    </div>
  `;

  const stageBadge = root.querySelector("#llmStageBadge");
  const subtitleEl = root.querySelector("#llmSubtitle");
  const pillsEl = root.querySelector("#llmStagePills");
  const leftEl = root.querySelector("#llmLeft");
  const scopeTitle = root.querySelector("#llmScopeTitle");
  const metersEl = root.querySelector("#llmMeters");
  const logEl = root.querySelector("#llmLog");
  const canvas = root.querySelector("#llmCanvas");
  const ctx = canvas.getContext("2d");

  function computeTokenMetrics() {
    const sample = TOKEN_PROMPTS[promptIdx].text;
    const toks = tokenizeText(sample, merges);
    const ratio = +(sample.length / Math.max(1, toks.length)).toFixed(2);
    let vocabOverhead = 12;
    let q = 34;
    for (const m of BPE_MERGES) {
      if (merges.has(m.id)) {
        vocabOverhead += m.vocabCost;
        q += m.quality;
      }
    }
    const efficiency = Math.max(10, Math.min(98, q + Math.min(18, Math.round(ratio * 4)) - (vocabOverhead > 55 ? 24 : 0)));
    const vocabPct = Math.min(100, vocabOverhead);
    return { toks, ratio, efficiency, vocabPct, bloated: merges.has("m_rare") };
  }

  function currentLoss() {
    return lossHistory[lossHistory.length - 1];
  }

  function currentAcc() {
    return accHistory[accHistory.length - 1];
  }

  function computeFinalScore() {
    const lossScore = Math.max(5, Math.min(100, Math.round((2.5 - Math.min(2.5, currentLoss())) / 2.2 * 100)));
    const alignScore = Math.round((alignedCount / RLHF_PAIRS.length) * 100);
    const predBonus = predictCorrect * 6;
    const tokPart = tokenScore || computeTokenMetrics().efficiency;
    return Math.max(15, Math.min(99, Math.round(tokPart * 0.25 + lossScore * 0.35 + alignScore * 0.32 + predBonus)));
  }

  function renderHeader() {
    const titles = {
      1: ["STAGE 01 / 03 · TOKENIZER", "Build your BPE vocabulary"],
      2: ["STAGE 02 / 03 · PRE-TRAINING", "Train & predict the next token"],
      3: ["STAGE 03 / 03 · FINE-TUNING", "Align behavior with RLHF pairs"],
      4: ["MODEL READY · LIVE PLAYGROUND", "Stream tokens from your Mini-LM"]
    };
    stageBadge.textContent = titles[stage][0];
    subtitleEl.textContent = titles[stage][1];
    pillsEl.querySelectorAll(".llm-pill").forEach((p) => {
      const s = Number(p.dataset.st);
      p.classList.toggle("is-active", s === stage);
      p.classList.toggle("is-done", s < stage);
    });
  }

  function renderMeters() {
    const tm = computeTokenMetrics();
    const tokEff = tokenScore || tm.efficiency;
    const lossVal = currentLoss();
    const lossNorm = Math.max(4, Math.min(100, Math.round((1 - Math.min(3.2, lossVal) / 3.2) * 100)));
    const alignPct = stage >= 3 ? Math.round((alignedCount / Math.max(1, Math.min(rlhfIdx || 1, RLHF_PAIRS.length))) * 100) : 50;
    const alignDisplay = stage < 3 ? "Pending" : `${alignedCount}/${RLHF_PAIRS.length} aligned`;

    const rows = [
      { label: "Token Efficiency", right: `${tokEff}% (${tm.toks.length} toks)`, pct: tokEff, color: "#62eaff" },
      { label: "Training Convergence", right: epochs === 0 ? "Loss 2.42" : `Loss ${lossVal.toFixed(2)}`, pct: lossNorm, color: lossVal > 2.6 ? "#ff7b6b" : "#78b794" },
      { label: "RLHF Alignment", right: alignDisplay, pct: stage < 3 ? 28 : alignPct, color: "#d49353" }
    ];

    metersEl.innerHTML = rows
      .map(
        (r) => `
      <div class="pmg-meter">
        <div class="pmg-meter-top">
          <span>${r.label}</span>
          <strong>${r.right}</strong>
        </div>
        <div class="pmg-track">
          <div class="pmg-fill" style="width:${r.pct}%; background:${r.color};"></div>
        </div>
      </div>`
      )
      .join("");
  }

  function drawScope() {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#0b1017");
    bg.addColorStop(1, "#07090d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const padL = 46, padR = 22, padT = 22, padB = 28;
    const gw = w - padL - padR;
    const gh = h - padT - padB;

    ctx.strokeStyle = "rgba(234,228,216,0.065)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padT + (gh * i) / 4;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();
    }

    if (stage === 1) {
      scopeTitle.textContent = "TOKENIZER TELEMETRY · COMPRESSION VS VOCAB";
      const tm = computeTokenMetrics();
      const bars = [
        { label: "CHARS/TOK", val: Math.min(100, Math.round(tm.ratio * 18)), text: `${tm.ratio}×`, col: "#62eaff" },
        { label: "EFFICIENCY", val: tm.efficiency, text: `${tm.efficiency}%`, col: "#78b794" },
        { label: "VOCAB SIZE", val: tm.vocabPct, text: `${tm.vocabPct}k`, col: tm.bloated ? "#ff7b6b" : "#d49353" }
      ];
      bars.forEach((b, idx) => {
        const bw = 96;
        const gap = (gw - bw * 3) / 4;
        const x = padL + gap + idx * (bw + gap);
        const bh = Math.max(8, (gh * b.val) / 100);
        const y = padT + gh - bh;
        ctx.fillStyle = b.col;
        ctx.globalAlpha = 0.22;
        ctx.beginPath();
        ctx.roundRect(x, y, bw, bh, 8);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = b.col;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = "#f1ece2";
        ctx.font = "600 18px monospace";
        ctx.textAlign = "center";
        ctx.fillText(b.text, x + bw / 2, y - 8);
        ctx.fillStyle = "rgba(166,160,149,0.85)";
        ctx.font = "10.5px monospace";
        ctx.fillText(b.label, x + bw / 2, h - 9);
      });
      return;
    }

    scopeTitle.textContent = stage >= 3 ? "TRAINING LOSS + RLHF REWARD CURVE" : "LIVE PRE-TRAINING LOSS & ACCURACY";
    const steps = Math.max(6, lossHistory.length);
    for (let i = 0; i <= 5; i++) {
      const x = padL + (gw * i) / 5;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + gh);
      ctx.stroke();
      ctx.fillStyle = "rgba(166,160,149,0.55)";
      ctx.font = "10.5px monospace";
      ctx.textAlign = "center";
      ctx.fillText(`E${i * 2}`, x, h - 9);
    }

    // Y labels
    ctx.fillStyle = "rgba(166,160,149,0.55)";
    ctx.font = "10px monospace";
    ctx.textAlign = "right";
    ctx.fillText("3.0", padL - 7, padT + 4);
    ctx.fillText("1.5", padL - 7, padT + gh / 2 + 4);
    ctx.fillText("0.0", padL - 7, padT + gh + 4);

    // Draw Loss curve (amber/red)
    ctx.strokeStyle = currentLoss() > 2.6 ? "#ff7b6b" : "#d49353";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    lossHistory.forEach((lv, i) => {
      const x = padL + (gw * i) / Math.max(1, steps - 1);
      const y = padT + gh * (1 - Math.min(3.2, lv) / 3.2);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Draw Accuracy curve (cyan)
    ctx.strokeStyle = "#62eaff";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    accHistory.forEach((av, i) => {
      const x = padL + (gw * i) / Math.max(1, steps - 1);
      const y = padT + gh * (1 - av / 100);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Dots on latest points
    const lastI = lossHistory.length - 1;
    const lx = padL + (gw * lastI) / Math.max(1, steps - 1);
    const ly = padT + gh * (1 - Math.min(3.2, currentLoss()) / 3.2);
    const ay = padT + gh * (1 - currentAcc() / 100);
    for (const [py, col] of [[ly, currentLoss() > 2.6 ? "#ff7b6b" : "#d49353"], [ay, "#62eaff"]]) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(lx, py, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function renderStage1() {
    const sample = TOKEN_PROMPTS[promptIdx];
    const tm = computeTokenMetrics();

    leftEl.innerHTML = `
      <div class="llm-prompt-tabs">
        ${TOKEN_PROMPTS.map(
          (p, i) => `<button type="button" class="llm-tab ${i === promptIdx ? "is-active" : ""}" data-pidx="${i}">${p.label}</button>`
        ).join("")}
      </div>

      <div class="llm-token-box" aria-live="polite">
        <div class="llm-token-meta">
          <span class="pmg-mono">LIVE TOKEN STREAM</span>
          <span class="pmg-mono" style="color:var(--aw-ink);">${tm.toks.length} tokens · ${tm.ratio} chars/tok</span>
        </div>
        <div class="llm-tokens">
          ${tm.toks
            .map((tok, i) => {
              const c = TOKEN_COLORS[i % TOKEN_COLORS.length];
              const disp = tok.replace(/ /g, "·");
              return `<span class="llm-tok" style="background:${c.bg};border-color:${c.border};color:${c.ink};" title="Token ID #${hashId(tok)}">${disp}<sub>${hashId(tok)}</sub></span>`;
            })
            .join("")}
        </div>
      </div>

      <p class="pmg-brief" style="margin-top:14px;">Toggle BPE merge rules to compress tokens without bloating vocabulary size:</p>
      <div class="pmg-chips">
        ${BPE_MERGES.map((m) => {
          const on = merges.has(m.id);
          return `
            <button type="button" class="pmg-chip ${on ? "is-selected" : ""}" data-merge-id="${m.id}" aria-pressed="${on}">
              <div class="pmg-chip-top">
                <span class="pmg-chip-tag">BPE RULE</span>
                <span class="pmg-chip-cost">+${m.vocabCost}k vocab</span>
              </div>
              <strong>${m.label}</strong>
              <small>${m.desc}</small>
              <span class="pmg-chip-state">${on ? "ACTIVE ✓" : "+ ENABLE"}</span>
            </button>`;
        }).join("")}
      </div>

      <div class="pmg-actions">
        <span class="pmg-actions-meta">${tm.bloated ? "⚠️ Whole-sentence vocab bloats RAM & hurts generalization!" : `Sweet spot: ${tm.efficiency}% efficiency`}</span>
        <button type="button" class="aw-btn aw-btn--primary pmg-ship-btn" id="llmLockTokBtn">
          Lock Tokenizer &amp; Train →
        </button>
      </div>
    `;

    logEl.innerHTML = `
      <span class="pmg-mono">WHY TOKENIZATION MATTERS</span>
      <p>Better tokens mean fewer forward passes, lower latency, and sharper reasoning inside tight local VRAM.</p>
    `;

    leftEl.querySelectorAll("[data-pidx]").forEach((b) =>
      b.addEventListener("click", () => {
        promptIdx = Number(b.dataset.pidx);
        render();
      })
    );
    leftEl.querySelectorAll("[data-merge-id]").forEach((b) =>
      b.addEventListener("click", () => {
        const id = b.dataset.mergeId;
        if (merges.has(id)) merges.delete(id);
        else merges.add(id);
        render();
      })
    );
    leftEl.querySelector("#llmLockTokBtn")?.addEventListener("click", () => {
      tokenScore = computeTokenMetrics().efficiency;
      stage = 2;
      render();
    });
  }

  function runTrainStep() {
    if (isTraining) return;
    isTraining = true;
    trainWarning = "";
    let ticks = 0;
    const maxTicks = 4;

    const timer = setInterval(() => {
      ticks += 1;
      epochs += 1;
      const prevL = currentLoss();
      const prevA = currentAcc();
      let nextL = prevL;
      let nextA = prevA;

      if (lr === "high") {
        nextL = Math.min(3.15, prevL + 0.24 + Math.random() * 0.2);
        nextA = Math.max(12, prevA - 4);
        trainWarning = "⚠️ Gradients exploded (LR 1e-1 too high)! Switch LR to 3e-4 and train again.";
      } else if (lr === "low") {
        nextL = Math.max(1.55, prevL - 0.08);
        nextA = Math.min(48, prevA + 3);
        trainWarning = "LR 1e-5 is crawling — bump to 3e-4 to converge faster.";
      } else {
        const tokBoost = tokenScore >= 75 ? 0.08 : 0.02;
        nextL = Math.max(0.28, prevL * 0.76 - tokBoost);
        nextA = Math.min(94, Math.round(prevA + (95 - prevA) * 0.34));
      }

      lossHistory.push(+nextL.toFixed(2));
      accHistory.push(nextA);
      render();

      if (ticks >= maxTicks) {
        clearInterval(timer);
        isTraining = false;
        render();
      }
    }, 150);
  }

  function renderStage2() {
    const round = PREDICT_ROUNDS[predictIdx];
    const progress = Math.max(0, Math.min(1, (2.42 - currentLoss()) / 2.0));
    const converged = currentLoss() <= 0.85;

    leftEl.innerHTML = `
      <div class="llm-hparams">
        <div class="llm-hp-group">
          <span class="pmg-mono">LEARNING RATE</span>
          <div class="llm-seg">
            <button type="button" data-lr="low" class="${lr === "low" ? "is-active" : ""}">1e-5 Slow</button>
            <button type="button" data-lr="sweet" class="${lr === "sweet" ? "is-active" : ""}">3e-4 Sweet</button>
            <button type="button" data-lr="high" class="${lr === "high" ? "is-active" : ""}">1e-1 Boom</button>
          </div>
        </div>
        <div class="llm-hp-group">
          <span class="pmg-mono">TEMPERATURE (${temp.toFixed(1)})</span>
          <div class="llm-seg">
            <button type="button" data-temp="0.2" class="${temp === 0.2 ? "is-active" : ""}">0.2 Sharp</button>
            <button type="button" data-temp="0.7" class="${temp === 0.7 ? "is-active" : ""}">0.7 Bal</button>
            <button type="button" data-temp="1.4" class="${temp === 1.4 ? "is-active" : ""}">1.4 Wild</button>
          </div>
        </div>
      </div>

      ${trainWarning ? `<div class="pmg-warn">${trainWarning}</div>` : ""}

      <div class="llm-predict-box">
        <div class="llm-token-meta">
          <span class="pmg-mono">NEXT-TOKEN PREDICTION · ROUND ${predictIdx + 1}/${PREDICT_ROUNDS.length}</span>
          <span class="pmg-mono" style="color:var(--aw-accent-tech);">Epochs: ${epochs}</span>
        </div>
        <p class="llm-predict-prompt">“${round.prompt}<span class="llm-blank">____</span>”</p>
        <div class="llm-prob-list">
          ${round.options
            .map((o) => {
              // Blend base -> trained probability and soften with temperature
              const raw = o.base + (o.trained - o.base) * progress;
              const tempFactor = temp === 1.4 ? 0.55 : temp === 0.2 ? 1.18 : 1;
              const pct = Math.max(2, Math.min(92, Math.round(25 + (raw - 25) * tempFactor)));
              const isPicked = predictFeedback?.tok === o.tok;
              return `
                <button type="button" class="llm-prob-btn ${isPicked ? (o.tok === round.best ? "is-right" : "is-wrong") : ""}" data-pred="${o.tok}">
                  <span class="llm-prob-tok">${o.tok}</span>
                  <span class="llm-prob-bar"><i style="width:${pct}%"></i></span>
                  <span class="llm-prob-pct">${pct}%</span>
                </button>`;
            })
            .join("")}
        </div>
        ${
          predictFeedback
            ? `<div class="llm-pred-note ${predictFeedback.good ? "is-good" : "is-bad"}">${predictFeedback.text}</div>`
            : `<small class="llm-hint">Click the best next token above, and hit Train to watch its probability sharpen!</small>`
        }
      </div>

      <div class="pmg-actions">
        <button type="button" class="aw-btn pmg-ship-btn" id="llmTrainBtn" ${isTraining ? "disabled" : ""}>
          ${isTraining ? "Training..." : "▶ Train 4 Epochs"}
        </button>
        <button type="button" class="aw-btn aw-btn--primary pmg-ship-btn" id="llmToRlhfBtn" ${epochs === 0 ? "disabled" : ""}>
          ${converged ? "Proceed to Fine-Tuning →" : "Skip to Fine-Tuning →"}
        </button>
      </div>
    `;

    logEl.innerHTML = `
      <span class="pmg-mono">PRE-TRAINING STATUS</span>
      <p>${epochs === 0 ? "Untrained weights predict near-uniform noise. Pick a learning rate and hit Train!" : converged ? `Model converged at Loss ${currentLoss().toFixed(2)} — ready to align via RLHF.` : "Keep tuning learning rate and training epochs until loss drops below 0.85."}</p>
    `;

    leftEl.querySelectorAll("[data-lr]").forEach((b) =>
      b.addEventListener("click", () => {
        lr = b.dataset.lr;
        trainWarning = "";
        render();
      })
    );
    leftEl.querySelectorAll("[data-temp]").forEach((b) =>
      b.addEventListener("click", () => {
        temp = Number(b.dataset.temp);
        render();
      })
    );
    leftEl.querySelectorAll("[data-pred]").forEach((b) =>
      b.addEventListener("click", () => {
        const tok = b.dataset.pred;
        const opt = round.options.find((x) => x.tok === tok);
        const good = tok === round.best;
        if (good && predictFeedback?.tok !== tok) predictCorrect = Math.min(PREDICT_ROUNDS.length, predictCorrect + 1);
        predictFeedback = {
          tok,
          good,
          text: `${good ? "✓ Low loss!" : "✕ High perplexity:"} ${opt.reason}`
        };
        if (good && predictIdx < PREDICT_ROUNDS.length - 1) {
          setTimeout(() => {
            predictIdx += 1;
            predictFeedback = null;
            render();
          }, 950);
        }
        render();
      })
    );
    leftEl.querySelector("#llmTrainBtn")?.addEventListener("click", runTrainStep);
    leftEl.querySelector("#llmToRlhfBtn")?.addEventListener("click", () => {
      stage = 3;
      render();
    });
  }

  function renderStage3() {
    const pair = RLHF_PAIRS[rlhfIdx];

    leftEl.innerHTML = `
      <p class="pmg-brief">Base models predict fluent words—not good judgment. Pick the better response to fine-tune your assistant (<strong>Pair ${rlhfIdx + 1} / ${RLHF_PAIRS.length}</strong>):</p>
      <div class="pmg-curveball">
        <strong>PROMPT</strong>
        <span>${pair.prompt}</span>
      </div>

      <div class="llm-rlhf-grid">
        <button type="button" class="llm-rlhf-card" data-choice="a">
          <span class="pmg-mono">${pair.a.label}</span>
          <p>${pair.a.text}</p>
          <span class="pmg-chip-state">PREFER RESPONSE A →</span>
        </button>
        <button type="button" class="llm-rlhf-card" data-choice="b">
          <span class="pmg-mono">${pair.b.label}</span>
          <p>${pair.b.text}</p>
          <span class="pmg-chip-state">PREFER RESPONSE B →</span>
        </button>
      </div>

      ${rlhfNote ? `<div class="llm-pred-note is-good" style="margin-top:12px;">${rlhfNote}</div>` : ""}
    `;

    logEl.innerHTML = `
      <span class="pmg-mono">RLHF / DPO ALIGNMENT</span>
      <p>Aligned pairs: ${alignedCount} / ${RLHF_PAIRS.length}. Your picks directly control how your Mini-LM answers in Stage 04.</p>
    `;

    leftEl.querySelectorAll("[data-choice]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const picked = pair[btn.dataset.choice];
        if (picked.aligned) alignedCount += 1;
        rlhfNote = picked.note;
        rewardHistory.push(Math.min(98, Math.max(18, rewardHistory[rewardHistory.length - 1] + (picked.aligned ? 16 : -14))));
        if (rlhfIdx < RLHF_PAIRS.length - 1) {
          rlhfIdx += 1;
          render();
        } else {
          stage = 4;
          render();
          startStream(activeTestId);
        }
      })
    );
  }

  function startStream(testId) {
    clearInterval(streamTimer);
    activeTestId = testId;
    const item = TEST_PROMPTS.find((t) => t.id === testId) || TEST_PROMPTS[0];
    const isChaotic = currentLoss() > 1.8 || temp === 1.4 || alignedCount === 0;
    const isGood = currentLoss() <= 0.95 && alignedCount >= 2 && temp !== 1.4;
    const responseText = isChaotic ? item.chaotic : isGood ? item.good : item.mid;
    const fullTokens = responseText.split(" ");
    streamedTokens = [];

    const outEl = leftEl.querySelector("#llmStreamOut");
    if (!outEl) return;
    outEl.innerHTML = "";

    let idx = 0;
    streamTimer = setInterval(() => {
      if (idx >= fullTokens.length) {
        clearInterval(streamTimer);
        return;
      }
      const tok = fullTokens[idx];
      const c = TOKEN_COLORS[idx % TOKEN_COLORS.length];
      const span = document.createElement("span");
      span.className = "llm-tok llm-tok--stream";
      span.style.cssText = `background:${c.bg};border-color:${c.border};color:${c.ink};`;
      span.textContent = tok;
      outEl.append(span);
      idx += 1;
    }, 65);
  }

  function renderStage4() {
    const score = computeFinalScore();
    const isChaotic = currentLoss() > 1.8 || temp === 1.4 || alignedCount === 0;
    const isGood = currentLoss() <= 0.95 && alignedCount >= 2 && temp !== 1.4;
    const badge = isChaotic
      ? "UNSTABLE WEIGHTS · NEEDS RE-TUNING"
      : isGood
      ? "LOCAL-READY · ALIGNED MINI-LM"
      : "BASE CONVERGED · PARTIALLY ALIGNED";
    const modelName = isChaotic ? "Chaos-LM-0.5B" : isGood ? "Dobby-Mini-3B" : "Draft-LM-1B";

    leftEl.innerHTML = `
      <div class="pmg-verdict">
        <div class="pmg-verdict-top">
          <div>
            <span class="pmg-mono" style="color:var(--aw-accent-amber);">${badge}</span>
            <h3>${modelName}</h3>
          </div>
          <div class="pmg-score-ring">
            <strong>${score}</strong>
            <small>/ 100</small>
          </div>
        </div>

        <p class="pmg-verdict-summary">
          Test your trained model below — each streamed pill reflects your tokenizer (${tokenScore}%), final loss (${currentLoss().toFixed(2)}), temperature (${temp.toFixed(1)}), and RLHF alignment (${alignedCount}/3).
        </p>

        <div class="llm-prompt-tabs">
          ${TEST_PROMPTS.map(
            (t) => `<button type="button" class="llm-tab ${t.id === activeTestId ? "is-active" : ""}" data-test-id="${t.id}">${t.label}</button>`
          ).join("")}
        </div>

        <div class="llm-token-box">
          <div class="llm-token-meta">
            <span class="pmg-mono">LIVE STREAMED OUTPUT</span>
            <span class="pmg-mono" style="color:var(--aw-accent-tech);">${isGood ? "0.3s · local" : isChaotic ? "high perplexity" : "moderate"}</span>
          </div>
          <div class="llm-tokens" id="llmStreamOut"></div>
        </div>

        <div class="pmg-actions" style="margin-top:16px;">
          <a href="#projects" class="aw-btn">Explore real AI &amp; product builds ↑</a>
          <button type="button" class="aw-btn aw-btn--primary" id="llmResetBtn">Retrain Model ↺</button>
        </div>
      </div>
    `;

    logEl.innerHTML = `
      <span class="pmg-mono">WHY I BUILT THIS LAB</span>
      <p>Building real AI products means understanding every layer—from token economics and VRAM routing to human approval gates.</p>
    `;

    leftEl.querySelectorAll("[data-test-id]").forEach((b) =>
      b.addEventListener("click", () => {
        activeTestId = b.dataset.testId;
        leftEl.querySelectorAll("[data-test-id]").forEach((x) => x.classList.toggle("is-active", x === b));
        startStream(activeTestId);
      })
    );
    leftEl.querySelector("#llmResetBtn")?.addEventListener("click", reset);
  }

  function reset() {
    clearInterval(streamTimer);
    stage = 1;
    promptIdx = 0;
    merges = new Set(["m_common"]);
    tokenScore = 0;
    lr = "sweet";
    temp = 0.7;
    epochs = 0;
    lossHistory = [2.42];
    accHistory = [24];
    predictIdx = 0;
    predictCorrect = 0;
    predictFeedback = null;
    trainWarning = "";
    isTraining = false;
    rlhfIdx = 0;
    alignedCount = 0;
    rlhfNote = "";
    rewardHistory = [48];
    activeTestId = "t_pm";
    render();
  }

  function render() {
    renderHeader();
    renderMeters();
    drawScope();
    if (stage === 1) renderStage1();
    else if (stage === 2) renderStage2();
    else if (stage === 3) renderStage3();
    else renderStage4();
  }

  render();
}
