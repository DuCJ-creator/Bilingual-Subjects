const SUBJECTS = [
  { id: "all", zh: "全部學科", en: "All subjects", short: "ALL", color: "#d9ff5a" },
  { id: "biology", zh: "生物", en: "Biology", short: "BIO", color: "#69ad80", file: "biology.csv" },
  { id: "chemistry", zh: "化學", en: "Chemistry", short: "CHEM", color: "#e2b54b", file: "chemistry.csv" },
  { id: "physics", zh: "物理", en: "Physics", short: "PHYS", color: "#70aee8", file: "physics.csv" },
  { id: "math", zh: "數學", en: "Mathematics", short: "MATH", color: "#9286e8", file: "math.csv" },
  { id: "geography", zh: "地理", en: "Geography", short: "GEO", color: "#87d9ce", file: "geography.csv" },
  { id: "humanities", zh: "人文", en: "Humanities", short: "HUM", color: "#ff895e", file: "humanities.csv" },
  { id: "language-arts", zh: "語文藝術", en: "Language Arts", short: "LANG", color: "#e491a8", file: "language-arts.csv" },
  { id: "business", zh: "商業", en: "Business", short: "BIZ", color: "#a4b85c", file: "business.csv" }
];

const state = {
  terms: [],
  subject: "all",
  query: "",
  savedOnly: false,
  visible: 24,
  favourites: new Set(JSON.parse(localStorage.getItem("bilingual-subject-favourites") || "[]")),
  composing: false,
  loaded: false,
  failedSubjects: []
};

const el = {
  termTotal: document.querySelector("#termTotal"),
  subjectList: document.querySelector("#subjectList"),
  termGrid: document.querySelector("#termGrid"),
  activeKicker: document.querySelector("#activeKicker"),
  activeTitle: document.querySelector("#activeTitle"),
  resultMeta: document.querySelector("#resultMeta"),
  search: document.querySelector("#searchInput"),
  clearSearch: document.querySelector("#clearSearch"),
  loading: document.querySelector("#loadingState"),
  error: document.querySelector("#errorState"),
  empty: document.querySelector("#emptyState"),
  loadMoreWrap: document.querySelector("#loadMoreWrap"),
  loadMore: document.querySelector("#loadMore"),
  savedJump: document.querySelector("#savedJump"),
  savedCount: document.querySelector("#savedCount"),
  toast: document.querySelector("#toast"),
  labDialog: document.querySelector("#labDialog"),
  labTitle: document.querySelector("#labDialogTitle"),
  labFrame: document.querySelector("#labFrame")
};

function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];
    if (char === '"' && quoted && next === '"') {
      field += '"';
      i += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      row.push(field.trim());
      field = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && next === "\n") i += 1;
      row.push(field.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      field = "";
    } else {
      field += char;
    }
  }
  if (field || row.length) {
    row.push(field.trim());
    if (row.some(Boolean)) rows.push(row);
  }

  const headers = (rows.shift() || []).map(value => value.replace(/^\uFEFF/, "").toLowerCase());
  return rows.map(values => Object.fromEntries(headers.map((header, index) => [header, values[index] || ""])));
}

async function loadData() {
  setLoading(true);
  state.failedSubjects = [];
  try {
    const subjectsWithData = SUBJECTS.filter(subject => subject.file);
    const results = await Promise.allSettled(subjectsWithData.map(async subject => {
      const response = await fetch(new URL(subject.file, document.baseURI), { cache: "no-cache" });
      if (!response.ok) throw new Error(`${subject.file}: ${response.status}`);
      const text = await response.text();
      return parseCSV(text)
        .filter(row => row.word && row.meaning)
        .map((row, index) => ({
          id: `${subject.id}-${index}-${slug(row.word)}`,
          subjectId: subject.id,
          category: row.subject,
          word: row.word,
          pos: row.pos,
          meaning: row.meaning,
          sentenceEn: row["sentence e"],
          sentenceZh: row["sentence c"]
        }));
    }));

    const groups = results.filter(result => result.status === "fulfilled").map(result => result.value);
    state.failedSubjects = results
      .map((result, index) => result.status === "rejected" ? subjectsWithData[index] : null)
      .filter(Boolean);
    if (!groups.length) throw new Error("No subject data could be loaded");

    state.terms = groups.flat();
    state.loaded = true;
    readURL();
    setLoading(false);
    render();
    if (state.failedSubjects.length) {
      showToast(`已載入可用資料；${state.failedSubjects.map(subject => subject.zh).join("、")}待重新載入`);
    }
  } catch (error) {
    console.error(error);
    setLoading(false);
    el.error.hidden = false;
    el.resultMeta.textContent = "載入失敗";
  }
}

function slug(value) {
  return value.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g, "-").replace(/^-|-$/g, "").slice(0, 32);
}

function setLoading(loading) {
  el.loading.hidden = !loading;
  if (loading) {
    el.error.hidden = true;
    el.empty.hidden = true;
    el.termGrid.innerHTML = "";
  }
}

function readURL() {
  const params = new URLSearchParams(location.search);
  const requested = params.get("subject");
  if (SUBJECTS.some(subject => subject.id === requested)) state.subject = requested;
  state.query = params.get("q") || "";
  state.savedOnly = params.get("saved") === "1";
  el.search.value = state.query;
  el.clearSearch.hidden = !state.query;
}

function writeURL() {
  const params = new URLSearchParams();
  if (state.subject !== "all") params.set("subject", state.subject);
  if (state.query) params.set("q", state.query);
  if (state.savedOnly) params.set("saved", "1");
  const query = params.toString();
  history.replaceState(null, "", `${location.pathname}${query ? `?${query}` : ""}${location.hash}`);
}

function getFilteredTerms() {
  const query = normalize(state.query);
  return state.terms.filter(term => {
    const subjectMatch = state.subject === "all" || term.subjectId === state.subject;
    const savedMatch = !state.savedOnly || state.favourites.has(term.id);
    const haystack = normalize([term.word, term.pos, term.meaning, term.category, term.sentenceEn, term.sentenceZh].join(" "));
    return subjectMatch && savedMatch && (!query || haystack.includes(query));
  });
}

function normalize(value) {
  return String(value || "").normalize("NFKC").toLocaleLowerCase("zh-Hant").trim();
}

function render() {
  const filtered = getFilteredTerms();
  renderSubjects();
  renderHeading(filtered.length);
  el.termGrid.innerHTML = filtered.slice(0, state.visible).map(termCard).join("");
  el.empty.hidden = filtered.length !== 0;
  el.loadMoreWrap.hidden = filtered.length <= state.visible;
  el.loadMore.innerHTML = `顯示更多（尚有 ${Math.max(0, filtered.length - state.visible)} 筆） <span aria-hidden="true">↓</span>`;
  if (el.termTotal) el.termTotal.textContent = state.terms.length.toLocaleString("zh-TW");
  el.savedCount.textContent = state.favourites.size;
  el.savedJump.setAttribute("aria-pressed", String(state.savedOnly));
  writeURL();
}

function renderSubjects() {
  el.subjectList.innerHTML = SUBJECTS.map(subject => {
    const count = subject.id === "all" ? state.terms.length : state.terms.filter(term => term.subjectId === subject.id).length;
    return `<button class="subject-button" type="button" data-subject="${subject.id}" aria-pressed="${state.subject === subject.id}" style="--subject-color:${subject.color}">
      <span class="subject-code" aria-hidden="true">${subject.short}</span>
      <span class="subject-name"><strong>${subject.zh}</strong><small>${subject.en}</small></span>
      <span class="subject-count">${count}</span>
    </button>`;
  }).join("");
}

function renderHeading(count) {
  const subject = SUBJECTS.find(item => item.id === state.subject) || SUBJECTS[0];
  const failedNote = state.failedSubjects.length ? ` · ${state.failedSubjects.length} 科待重試` : "";
  el.activeKicker.textContent = state.savedOnly ? "SAVED COLLECTION" : `${subject.short} · SUBJECT INDEX`;
  el.activeTitle.innerHTML = state.savedOnly
    ? `我的收藏 <span>Saved collection</span>`
    : `${subject.zh} <span>${subject.en}</span>`;
  el.resultMeta.textContent = `${count.toLocaleString("zh-TW")} 筆結果${failedNote}`;
}

function termCard(term) {
  const subject = SUBJECTS.find(item => item.id === term.subjectId);
  const saved = state.favourites.has(term.id);
  return `<article class="term-card" style="--subject-color:${subject.color}">
    <div class="term-topline">
      <span class="term-subject">${escapeHTML(term.category || subject.en)}</span>
      <div class="term-actions">
        <button class="icon-button speak-button" type="button" data-speak="${escapeAttribute(term.word)}" aria-label="播放 ${escapeAttribute(term.word)} 的英文發音"><span class="speaker-icon" aria-hidden="true"></span></button>
        <button class="icon-button save-button" type="button" data-save="${term.id}" aria-label="${saved ? "取消收藏" : "收藏"} ${escapeAttribute(term.word)}" aria-pressed="${saved}"><span aria-hidden="true">${saved ? "★" : "☆"}</span></button>
      </div>
    </div>
    <h4 class="term-word">${highlight(term.word)} <span class="term-pos">${escapeHTML(term.pos)}</span></h4>
    <p class="term-meaning">${highlight(term.meaning)}</p>
    <details>
      <summary>查看雙語例句</summary>
      <div class="example">
        <p lang="en">${highlight(term.sentenceEn || "No example sentence yet.")}</p>
        <p lang="zh-Hant">${highlight(term.sentenceZh || "目前尚無中文例句。")}</p>
      </div>
    </details>
  </article>`;
}

function highlight(value) {
  const safe = escapeHTML(value || "");
  const query = state.query.trim();
  if (!query) return safe;
  const expression = new RegExp(`(${escapeRegExp(escapeHTML(query))})`, "giu");
  return safe.replace(expression, "<mark>$1</mark>");
}

function escapeHTML(value) {
  return String(value || "").replace(/[&<>'"]/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[character]);
}

function escapeAttribute(value) { return escapeHTML(value).replace(/`/g, "&#96;"); }
function escapeRegExp(value) { return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

function selectSubject(id) {
  state.subject = id;
  state.savedOnly = false;
  state.visible = 24;
  render();
  document.querySelector("#catalogue-title").scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" });
}

let searchTimer;
function scheduleSearch() {
  clearTimeout(searchTimer);
  if (state.composing) return;
  searchTimer = setTimeout(() => {
    state.query = el.search.value.trim();
    state.visible = 24;
    el.clearSearch.hidden = !state.query;
    render();
  }, 180);
}

function clearQuery() {
  clearTimeout(searchTimer);
  state.query = "";
  el.search.value = "";
  el.clearSearch.hidden = true;
  state.visible = 24;
  render();
  el.search.focus();
}

function toggleFavourite(id) {
  const term = state.terms.find(item => item.id === id);
  if (state.favourites.has(id)) {
    state.favourites.delete(id);
    showToast(`已取消收藏「${term?.word || "此詞彙"}」`);
  } else {
    state.favourites.add(id);
    showToast(`已收藏「${term?.word || "此詞彙"}」`);
  }
  localStorage.setItem("bilingual-subject-favourites", JSON.stringify([...state.favourites]));
  render();
}

function speak(text) {
  if (!("speechSynthesis" in window)) {
    showToast("此瀏覽器不支援語音播放");
    return;
  }
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = .82;
  speechSynthesis.speak(utterance);
}

let toastTimer;
function showToast(message) {
  clearTimeout(toastTimer);
  el.toast.textContent = message;
  el.toast.classList.add("show");
  toastTimer = setTimeout(() => el.toast.classList.remove("show"), 2200);
}

function openLab(button) {
  el.labTitle.textContent = button.dataset.title;
  el.labFrame.src = button.dataset.lab;
  el.labFrame.title = button.dataset.title;
  el.labDialog.showModal();
}

function closeLab() {
  el.labDialog.close();
  el.labFrame.src = "about:blank";
}

function reducedMotion() { return matchMedia("(prefers-reduced-motion: reduce)").matches; }

document.addEventListener("click", event => {
  const subjectButton = event.target.closest("[data-subject]");
  const saveButton = event.target.closest("[data-save]");
  const speakButton = event.target.closest("[data-speak]");
  const labButton = event.target.closest("[data-lab]");
  if (subjectButton) selectSubject(subjectButton.dataset.subject);
  if (saveButton) toggleFavourite(saveButton.dataset.save);
  if (speakButton) speak(speakButton.dataset.speak);
  if (labButton) openLab(labButton);
});

el.search.addEventListener("input", scheduleSearch);
el.search.addEventListener("compositionstart", () => { state.composing = true; });
el.search.addEventListener("compositionend", () => { state.composing = false; scheduleSearch(); });
el.clearSearch.addEventListener("click", clearQuery);
el.loadMore.addEventListener("click", () => { state.visible += 24; render(); });
el.savedJump.addEventListener("click", () => {
  state.savedOnly = !state.savedOnly;
  state.subject = "all";
  state.visible = 24;
  render();
  document.querySelector("#catalogue").scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth" });
});
document.querySelector("#resetButton").addEventListener("click", () => {
  state.subject = "all";
  state.savedOnly = false;
  clearQuery();
});
document.querySelector("#retryButton").addEventListener("click", loadData);
document.querySelector("#closeLab").addEventListener("click", closeLab);
el.labDialog.addEventListener("click", event => {
  if (event.target === el.labDialog) closeLab();
});
el.labDialog.addEventListener("close", () => {
  el.labFrame.src = "about:blank";
});
document.addEventListener("keydown", event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    el.search.focus();
  }
});

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: .12 });
document.querySelectorAll(".reveal").forEach(item => revealObserver.observe(item));

loadData();
