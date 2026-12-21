/* Monitor page for the /work handoff.
   Enter: portfolio:work-enter, or ?entry=takeover, at marker WORK | WEB TAKEOVER.
   Exit: portfolio:return-to-room. The room resumes at WORK | RETURN PREVIEW.
   This file does not play or seek the cinematic. */
(function () {
  const script = document.currentScript;
  const previewRoot = new URL("./", script.src);
  const app = document.getElementById("work-app");
  const view = document.body.dataset.workView || "index";
  const caseSlug = document.body.dataset.case || "";
  const EXIT = "portfolio:return-to-room";
  const ENTER = "portfolio:work-enter";
  const READY = "portfolio:work-ready";

  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[ch]));
  }

  function rel(slug) {
    const stem = view === "index" ? "./" : "../";
    return slug ? stem + slug + "/" : stem;
  }

  function resumeHref(repoPath) {
    const up = view === "index" ? "../../" : "../../../";
    return up + String(repoPath || "").replace(/^\//, "");
  }

  function playEnter() {
    const power = document.querySelector(".work-power");
    document.documentElement.classList.remove("work-skip-enter");
    if (!power) return;
    power.style.animation = "none";
    void power.offsetWidth;
    power.style.animation = "";
  }

  function emitExit() {
    const detail = {
      route: "/work",
      child: caseSlug || null,
      marker: "WORK | RETURN PREVIEW",
      resume: "RETURN TO ROOM",
      previewPath: location.pathname
    };
    window.dispatchEvent(new CustomEvent(EXIT, { detail }));
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: EXIT, detail }, location.origin);
    }
    const note = document.getElementById("work-exit-note");
    if (note) note.textContent = "Return hook sent. The room should resume at RETURN TO ROOM.";
  }

  window.portfolioWork = { route: "/work", enter: playEnter, exit: emitExit };
  window.addEventListener(ENTER, playEnter);
  window.addEventListener("message", (event) => {
    if (event.origin !== location.origin) return;
    if (event.data && event.data.type === ENTER) playEnter();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") emitExit();
  });

  function bar(data, active) {
    const links = data.cases.map((item) => {
      const current = item.slug === active ? ' aria-current="page"' : "";
      return `<a href="${esc(rel(item.slug))}"${current}>${esc(item.title)}</a>`;
    }).join("");
    return `<header class="work-bar">
      <a class="work-mark" href="${esc(rel(""))}">Avaneesh Pramod <span>Work</span></a>
      <nav class="work-nav" aria-label="Selected work">${links}</nav>
      <button type="button" class="work-exit" id="work-exit">Return to room</button>
    </header>`;
  }

  function resumeLinks(data) {
    return (data.resumes || []).map((item) =>
      `<a href="${esc(resumeHref(item.href))}" target="_blank" rel="noopener">${esc(item.label)}</a>`
    ).join("");
  }

  function shell(inner) {
    return `<div class="work-screen">${inner}</div>`;
  }

  function renderIndex(data) {
    document.title = "Work · Avaneesh Pramod";
    const cards = data.cases.map((item, i) => `<a class="work-card" href="${esc(rel(item.slug))}">
      <span class="work-index">${esc(String(i + 1).padStart(2, "0"))}</span>
      <strong class="work-metric">${esc(item.metric)}</strong>
      <small>${esc(item.metricLabel)}</small>
      <h2>${esc(item.title)}</h2>
      <p>${esc(item.summary)}</p>
      <span class="work-more">Open case</span>
    </a>`).join("");
    app.innerHTML = shell(`${bar(data, "")}
      <main class="work-main">
        <p class="work-kicker">${esc(data.sourceLabel || "Selected work")}</p>
        <h1>${esc(data.headline)}</h1>
        <p class="work-lede">${esc(data.lede)}</p>
        <div class="work-grid">${cards}</div>
        <section class="work-credentials" aria-label="Résumés">
          <h2>Résumés</h2>
          <div class="work-links">${resumeLinks(data)}</div>
          <a class="work-mail" href="mailto:${esc(data.email)}">Contact</a>
        </section>
        <p class="work-note" id="work-exit-note">Preview only. Return to room sends the exit hook and stays on this page.</p>
        <p class="work-status" id="work-status" role="status"></p>
      </main>`);
  }

  function renderCase(data) {
    const item = data.cases.find((entry) => entry.slug === caseSlug);
    if (!item) {
      document.title = "Work · Avaneesh Pramod";
      app.innerHTML = shell(`${bar(data, "")}<main class="work-main"><h1>This case is not on the desk.</h1><p><a href="${esc(rel(""))}">Back to work</a></p><p class="work-note" id="work-exit-note"></p></main>`);
      return;
    }
    document.title = `${item.title} · Work · Avaneesh Pramod`;
    const bullets = (item.bullets || []).map((line) => `<li>${esc(line)}</li>`).join("");
    app.innerHTML = shell(`${bar(data, item.slug)}
      <main class="work-main work-case">
        <p class="work-kicker"><a href="${esc(rel(""))}">Work</a> / ${esc(item.role || "Case")}</p>
        <p class="work-metric">${esc(item.metric)}</p>
        <p class="work-metric-label">${esc(item.metricLabel)}</p>
        <h1>${esc(item.title)}</h1>
        <p class="work-lede">${esc(item.summary)}</p>
        <ul>${bullets}</ul>
        <div class="work-case-actions">
          <div class="work-links">${resumeLinks(data)}</div>
          <a class="work-mail" href="mailto:${esc(data.email)}">Contact</a>
        </div>
        <p class="work-note" id="work-exit-note"><a href="${esc(rel(""))}">All work</a></p>
        <p class="work-status" role="status"></p>
      </main>`);
  }

  async function loadData() {
    const response = await fetch(new URL("cases.json", previewRoot));
    if (!response.ok) throw new Error("Could not read cases.json");
    const data = await response.json();
    try {
      const resumeResponse = await fetch(new URL("../../content/work/resume.json", previewRoot));
      if (!resumeResponse.ok) return data;
      const resume = await resumeResponse.json();
      if (Array.isArray(resume.work)) {
        data.cases = data.cases.map((item) => {
          const match = resume.work.find((row) => String(row.title || "").toLowerCase() === item.title.toLowerCase());
          if (!match) return item;
          return {
            ...item,
            title: match.title || item.title,
            summary: match.description || item.summary,
            metric: match.metric || item.metric,
            metricLabel: match.metricLabel || item.metricLabel
          };
        });
      }
      if (resume.productResume && data.resumes[0]) data.resumes[0].href = resume.productResume;
      if (resume.foundersOfficeResume && data.resumes[1]) data.resumes[1].href = resume.foundersOfficeResume;
      if (resume.label) data.sourceLabel = resume.label;
    } catch (error) {
      console.warn("resume.json unavailable", error);
    }
    return data;
  }

  loadData().then((data) => {
    if (view === "case") renderCase(data);
    else renderIndex(data);
    document.getElementById("work-exit").addEventListener("click", emitExit);
    try { sessionStorage.setItem("work-preview-seen", "1"); } catch (error) {}
    window.dispatchEvent(new CustomEvent(READY, {
      detail: {
        route: "/work",
        child: caseSlug || null,
        marker: "WORK | WEB TAKEOVER",
        previewPath: location.pathname
      }
    }));
  }).catch((error) => {
    console.error(error);
    app.innerHTML = `<main class="work-main"><h1>Work preview needs a local server.</h1><p>From the portfolio folder, run python -m http.server 8765 and open /work/preview/.</p></main>`;
  });
})();
