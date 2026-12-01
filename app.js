const SUBJECTS = [
  { id: "biology", zh: "生物", en: "Biology", code: "BIO", file: "biology.html", color: "#69ad80" },
  { id: "chemistry", zh: "化學", en: "Chemistry", code: "CHEM", file: "chemistry.html", color: "#e2b54b" },
  { id: "physics", zh: "物理", en: "Physics", code: "PHYS", file: "physics.html", color: "#70aee8" },
  { id: "math", zh: "數學", en: "Mathematics", code: "MATH", file: "math.html", color: "#9286e8" },
  { id: "geography", zh: "地理", en: "Geography", code: "GEO", file: "geography.html", color: "#87d9ce" },
  { id: "humanities", zh: "人文", en: "Humanities", code: "HUM", file: "humanities.html", color: "#ff895e" },
  { id: "language-arts", zh: "語文藝術", en: "Language Arts", code: "LANG", file: "language-arts.html", color: "#e491a8" },
  { id: "business", zh: "商業", en: "Business", code: "BIZ", file: "business.html", color: "#a4b85c" }
];

const state = {
  subject: "biology",
  loadTimer: null,
  resizeObserver: null
};

const el = {
  tabs: document.querySelector("#subjectTabs"),
  stage: document.querySelector("#subjectStage"),
  frame: document.querySelector("#subjectFrame"),
  loading: document.querySelector("#loadingState"),
  error: document.querySelector("#errorState"),
  retry: document.querySelector("#retryButton"),
  activeCode: document.querySelector("#activeCode"),
  activeName: document.querySelector("#activeName")
};

function requestedSubject() {
  const requested = new URLSearchParams(location.search).get("subject");
  return SUBJECTS.some(subject => subject.id === requested) ? requested : "biology";
}

function renderTabs() {
  el.tabs.innerHTML = SUBJECTS.map(subject => `
    <button
      class="subject-tab"
      id="tab-${subject.id}"
      type="button"
      role="tab"
      aria-controls="subjectStage"
      aria-selected="${state.subject === subject.id}"
      tabindex="${state.subject === subject.id ? "0" : "-1"}"
      data-subject="${subject.id}"
      style="--subject-color:${subject.color}"
    >
      <span class="subject-code" aria-hidden="true">${subject.code}</span>
      <span><strong>${subject.zh}</strong><small>${subject.en}</small></span>
    </button>
  `).join("");
  el.stage.setAttribute("aria-labelledby", `tab-${state.subject}`);
}

function updateURL(subjectId, push) {
  const url = new URL(location.href);
  url.searchParams.set("subject", subjectId);
  history[push ? "pushState" : "replaceState"]({ subject: subjectId }, "", url);
}

function setStageState(mode) {
  el.loading.hidden = mode !== "loading";
  el.error.hidden = mode !== "error";
  el.frame.hidden = mode !== "ready";
  el.stage.setAttribute("aria-busy", String(mode === "loading"));
}

function disconnectFrameObserver() {
  if (state.resizeObserver) {
    state.resizeObserver.disconnect();
    state.resizeObserver = null;
  }
}

function syncFrameHeight() {
  try {
    const frameDocument = el.frame.contentDocument;
    if (!frameDocument?.documentElement || !frameDocument.body) return;
    const height = Math.max(
      frameDocument.documentElement.scrollHeight,
      frameDocument.body.scrollHeight,
      720
    );
    el.frame.style.height = `${height}px`;
  } catch (error) {
    el.frame.style.height = "900px";
  }
}

function observeFrameSize() {
  disconnectFrameObserver();
  try {
    const frameDocument = el.frame.contentDocument;
    if (!frameDocument?.body || !("ResizeObserver" in window)) return;
    state.resizeObserver = new ResizeObserver(syncFrameHeight);
    state.resizeObserver.observe(frameDocument.body);
  } catch (error) {
    disconnectFrameObserver();
  }
}

function loadSubject(subjectId, options = {}) {
  const { push = true, moveToStage = false, force = false } = options;
  const subject = SUBJECTS.find(item => item.id === subjectId) || SUBJECTS[0];
  const sameSubject = state.subject === subject.id;
  state.subject = subject.id;
  renderTabs();
  el.activeCode.textContent = subject.code;
  el.activeName.textContent = `${subject.zh} · ${subject.en}`;
  el.frame.title = `${subject.zh}雙語學科內容`;
  document.title = `${subject.zh} ${subject.en}｜Bi·lingual Subjects`;
  updateURL(subject.id, push);

  if (!sameSubject || force || !el.frame.getAttribute("src")) {
    clearTimeout(state.loadTimer);
    disconnectFrameObserver();
    setStageState("loading");
    el.frame.style.height = "720px";
    const source = force ? `${subject.file}?reload=${Date.now()}` : subject.file;
    el.frame.setAttribute("src", source);
    state.loadTimer = setTimeout(() => setStageState("error"), 15000);
  }

  if (moveToStage) {
    el.stage.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" });
  }
}

function reducedMotion() {
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}

el.tabs.addEventListener("click", event => {
  const button = event.target.closest("[data-subject]");
  if (!button) return;
  loadSubject(button.dataset.subject, { push: true, moveToStage: true });
});

el.tabs.addEventListener("keydown", event => {
  const currentIndex = SUBJECTS.findIndex(subject => subject.id === state.subject);
  let nextIndex = currentIndex;
  if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (currentIndex + 1) % SUBJECTS.length;
  if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (currentIndex - 1 + SUBJECTS.length) % SUBJECTS.length;
  if (event.key === "Home") nextIndex = 0;
  if (event.key === "End") nextIndex = SUBJECTS.length - 1;
  if (nextIndex === currentIndex) return;
  event.preventDefault();
  const nextSubject = SUBJECTS[nextIndex];
  loadSubject(nextSubject.id, { push: true });
  document.querySelector(`#tab-${nextSubject.id}`)?.focus();
});

el.frame.addEventListener("load", () => {
  clearTimeout(state.loadTimer);
  setStageState("ready");
  syncFrameHeight();
  observeFrameSize();
});

el.frame.addEventListener("error", () => {
  clearTimeout(state.loadTimer);
  setStageState("error");
});

el.retry.addEventListener("click", () => loadSubject(state.subject, { push: false, force: true }));

window.addEventListener("popstate", () => loadSubject(requestedSubject(), { push: false }));
window.addEventListener("resize", syncFrameHeight);

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("is-visible");
    revealObserver.unobserve(entry.target);
  });
}, { threshold: .1 });

document.querySelectorAll(".reveal").forEach(item => revealObserver.observe(item));
loadSubject(requestedSubject(), { push: false, force: true });
