/* Dolphin-style file manager: places, breadcrumbs, history, icon/details
   views, filter, zoom, and an Information panel for the selected folder.
   A first click selects and shows details; the repository only opens from
   the explicit "Open Repository" action (new tab). */
window.ARCH = window.ARCH || {};
(function (A) {
  const C = window.PORTFOLIO_CONFIG;
  const USER = C.profile.username;
  const HOME = `/home/${USER}`;
  const PROJ = `${HOME}/Projects`;
  const TRASH = `${HOME}/.local/share/Trash`;

  // Tiny virtual filesystem. "Projects" is populated from config.
  const DIRS = {
    [HOME]: ["Desktop", "Documents", "Downloads", "Projects"],
    [`${HOME}/Desktop`]: [],
    [`${HOME}/Documents`]: [],
    [`${HOME}/Downloads`]: [],
    [TRASH]: []
  };
  const PLACES = [
    { label: "Home", icon: "home", path: HOME },
    { label: "Desktop", icon: "desktop", path: `${HOME}/Desktop` },
    { label: "Documents", icon: "documents", path: `${HOME}/Documents` },
    { label: "Downloads", icon: "downloads", path: `${HOME}/Downloads` },
    { label: "Projects", icon: "code", path: PROJ },
    { label: "Trash", icon: "trash", path: TRASH }
  ];

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (s, r) => (r || document).querySelector(s);
  const VIS_LABEL = { public: "PUBLIC", private: "PRIVATE", unknown: "UNKNOWN" };
  const SOURCE_TEXT = {
    api: "verified via GitHub API",
    "api-404": "from config — not visible to the public GitHub API",
    fallback: "from config — GitHub API unavailable",
    config: "from config",
    pending: "checking GitHub…",
    unknown: "not confirmed — set fallbackVisibility in config"
  };
  const fmtDate = (iso) => {
    if (!iso) return "—";
    const d = new Date(iso);
    return isNaN(d) ? "—" : d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  };
  const tildify = (p) => (p.startsWith(HOME) ? "~" + p.slice(HOME.length) : p);
  const basename = (p) => (p === HOME ? USER : p.split("/").pop() === "Trash" ? "Trash" : p.split("/").pop());

  const state = { path: PROJ, back: [], fwd: [], view: "icons", selected: null, filter: "", projects: [] };
  let el = {};
  let onTitle = () => {};

  function itemsFor(path) {
    if (path === PROJ) return state.projects.map((p) => ({ kind: "project", id: p.id, name: p.name, p }));
    return (DIRS[path] || []).map((n) => ({ kind: "dir", id: n, name: n, path: `${path}/${n}` }));
  }
  const childCount = (path) => (path === PROJ ? state.projects.length : (DIRS[path] || []).length);
  const visibleItems = () => {
    const f = state.filter.trim().toLowerCase();
    const all = itemsFor(state.path);
    return f ? all.filter((it) => it.name.toLowerCase().includes(f)) : all;
  };
  const findItem = (id) => itemsFor(state.path).find((it) => it.id === id);

  /* ── rendering ─────────────────────────────────────────────── */
  function renderPlaces() {
    const placeBtn = (pl) =>
      `<li><button type="button" class="fm-place${pl.path === state.path ? " is-active" : ""}" data-path="${esc(pl.path)}"${pl.path === state.path ? ' aria-current="location"' : ""}>
        <span class="fm-place-ico">${A.icons[pl.icon]}</span><span>${esc(pl.label)}</span></button></li>`;
    el.sidebar.innerHTML = `
      <p class="fm-section-title">Places</p>
      <ul class="fm-places">${PLACES.map(placeBtn).join("")}</ul>
      <p class="fm-section-title">Remote</p>
      <ul class="fm-places"><li><a class="fm-place" href="https://github.com/${esc(USER)}" target="_blank" rel="noopener noreferrer">
        <span class="fm-place-ico">${A.icons.github}</span><span>GitHub</span><span class="fm-place-ext">${A.icons.external}</span></a></li></ul>
      <p class="fm-section-title">Devices</p>
      <ul class="fm-places"><li><span class="fm-place is-static"><span class="fm-place-ico">${A.icons.drive}</span><span>archlinux</span><span class="fm-disk"><i style="width:38%"></i></span></span></li></ul>`;
  }

  function renderCrumbs() {
    const parts = state.path.split("/").filter(Boolean);
    let acc = "";
    const segs = [`<li class="crumb crumb-pre"><button type="button" disabled aria-label="Root">/</button></li>`];
    parts.forEach((part, i) => {
      acc += "/" + part;
      const navigable = acc.startsWith(HOME);
      const last = i === parts.length - 1;
      const pre = HOME.startsWith(acc) && acc !== HOME ? " crumb-pre" : "";
      const sepPre = HOME.startsWith(acc) ? " crumb-pre" : "";
      segs.push(
        `<li class="crumb-sep${sepPre}" aria-hidden="true">›</li><li class="crumb${pre}"><button type="button" data-path="${esc(acc)}" ${navigable && !last ? "" : "disabled"}${last ? ' aria-current="location"' : ""}>${esc(part)}</button></li>`
      );
    });
    el.crumbs.innerHTML = `<ol>${segs.join("")}</ol>`;
    el.crumbs.scrollLeft = el.crumbs.scrollWidth;
  }

  function itemHTML(it) {
    const sel = it.id === state.selected;
    let badge = "", tag, lang = "", date = "";
    if (it.kind === "project") {
      const v = it.p.visibility;
      badge = `<span class="fm-badge is-${v}" title="${VIS_LABEL[v]}"></span>`;
      tag = `<span class="fm-vis vis-${v}">${VIS_LABEL[v]}</span>`;
      lang = esc(it.p.tech.join(", ") || it.p.language || "—");
      date = fmtDate(it.p.pushed);
    } else {
      const n = childCount(it.path);
      tag = `<span class="fm-meta">${n} item${n === 1 ? "" : "s"}</span>`;
      lang = "Folder";
      date = "—";
    }
    return `<button type="button" class="fm-item${sel ? " is-selected" : ""}" role="option" aria-selected="${sel}" data-id="${esc(it.id)}" tabindex="-1">
      <span class="fm-icon">${it.kind === "project" ? A.icons.folderCode : A.icons.folder}${badge}</span>
      <span class="fm-name">${esc(it.name)}</span>
      ${tag}
      <span class="fm-col fm-col-lang">${lang}</span>
      <span class="fm-col fm-col-date">${date}</span>
    </button>`;
  }

  function renderItems() {
    const items = visibleItems();
    el.items.className = `fm-items view-${state.view}`;
    const head = state.view === "details"
      ? `<div class="fm-dhead" aria-hidden="true"><span></span><span>Name</span><span>Visibility</span><span>Stack</span><span>Last push</span></div>`
      : "";
    el.items.innerHTML = head + items.map(itemHTML).join("");
    el.empty.hidden = items.length > 0;
    el.empty.textContent = state.filter ? `No items match “${state.filter}”.` : "This folder is empty.";
    // Roving tabindex: one item reachable by Tab.
    const target = el.items.querySelector(".is-selected") || el.items.querySelector(".fm-item");
    if (target) target.tabIndex = 0;
  }

  function renderInfo(animate) {
    const it = state.selected ? findItem(state.selected) : null;
    let html;
    if (it && it.kind === "project") {
      const p = it.p;
      const v = p.visibility;
      html = `
        <div class="info-card${animate ? " is-entering" : ""}">
          <button type="button" class="info-close" aria-label="Close details">${A.icons.close}</button>
          <div class="info-hero"><span class="fm-icon info-icon">${A.icons.folderCode}<span class="fm-badge is-${v}"></span></span></div>
          <h3 class="info-name">${esc(p.name)}</h3>
          <span class="fm-vis vis-${v}">${VIS_LABEL[v]}</span>
          ${p.description ? `<p class="info-desc">${esc(p.description)}</p>` : `<p class="info-desc is-muted">No description provided.</p>`}
          <a class="info-open" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">
            ${A.icons.github}<span>Open Repository</span>${A.icons.external}
          </a>
          <p class="info-note">${v === "private"
            ? "Private repository — visitors without access will see GitHub’s 404 page."
            : "Opens github.com in a new tab."}</p>
          <dl class="info-meta">
            <div><dt>Framework / language</dt><dd class="chips">${p.tech.length ? p.tech.map((t) => `<span class="chip">${esc(t)}</span>`).join("") : "—"}</dd></div>
            ${p.language ? `<div><dt>Primary language (GitHub)</dt><dd>${esc(p.language)}</dd></div>` : ""}
            <div><dt>Visibility</dt><dd><span class="vis-text vis-${v}">${VIS_LABEL[v].toLowerCase()}</span> <span class="info-src">· ${SOURCE_TEXT[p.source] || ""}</span></dd></div>
            <div><dt>Repository</dt><dd><code>${esc(p.owner)}/${esc(p.repo)}</code></dd></div>
            ${p.pushed ? `<div><dt>Last push</dt><dd>${fmtDate(p.pushed)}</dd></div>` : ""}
            <div><dt>Location</dt><dd><code>${esc(tildify(PROJ))}/${esc(p.name)}</code></dd></div>
          </dl>
        </div>`;
    } else if (it && it.kind === "dir") {
      const n = childCount(it.path);
      html = `
        <div class="info-card${animate ? " is-entering" : ""}">
          <button type="button" class="info-close" aria-label="Close details">${A.icons.close}</button>
          <div class="info-hero"><span class="fm-icon info-icon">${A.icons.folder}</span></div>
          <h3 class="info-name">${esc(it.name)}</h3>
          <dl class="info-meta">
            <div><dt>Type</dt><dd>Folder</dd></div>
            <div><dt>Contents</dt><dd>${n} item${n === 1 ? "" : "s"}</dd></div>
            <div><dt>Location</dt><dd><code>${esc(tildify(it.path))}</code></dd></div>
          </dl>
          <button type="button" class="info-open" data-open-path="${esc(it.path)}">${A.icons.folder}<span>Open Folder</span></button>
          <p class="info-note">Tip: double-click a folder to open it.</p>
        </div>`;
    } else {
      const inProj = state.path === PROJ;
      html = `
        <div class="info-empty">
          <span class="fm-icon info-icon is-ghost">${inProj ? A.icons.folderCode : A.icons.folder}</span>
          <h3 class="info-name">${esc(basename(state.path))}</h3>
          <p>${inProj ? "Select a project folder to see its details." : `${childCount(state.path)} item(s) in this folder.`}</p>
        </div>`;
    }
    el.info.innerHTML = html;
  }

  function renderStatus() {
    const it = state.selected ? findItem(state.selected) : null;
    const n = visibleItems().length;
    el.status.textContent = it
      ? `“${it.name}” selected · ${it.kind === "project" ? "project folder" : "folder"}`
      : `${n} folder${n === 1 ? "" : "s"}${state.filter ? " (filtered)" : ""}`;
  }

  function renderToolbar() {
    el.backBtn.disabled = !state.back.length;
    el.fwdBtn.disabled = !state.fwd.length;
    el.upBtn.disabled = state.path === HOME;
    el.viewBtns.forEach((b) => {
      const on = b.dataset.view === state.view;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on);
    });
    onTitle(`${basename(state.path)} — Dolphin`);
  }

  function render() {
    renderPlaces(); renderCrumbs(); renderItems(); renderInfo(false); renderStatus(); renderToolbar();
  }

  /* ── actions ───────────────────────────────────────────────── */
  function navigate(path, mode) {
    if (path === state.path) return;
    if (mode !== "history") { state.back.push(state.path); state.fwd = []; }
    state.path = path;
    state.selected = null;
    state.filter = "";
    el.search.value = "";
    el.body.classList.remove("show-info", "show-sidebar");
    render();
  }
  const goBack = () => { if (state.back.length) { state.fwd.push(state.path); navigate(state.back.pop(), "history"); } };
  const goFwd = () => { if (state.fwd.length) { state.back.push(state.path); navigate(state.fwd.pop(), "history"); } };
  const goUp = () => { if (state.path !== HOME) navigate(state.path.slice(0, state.path.lastIndexOf("/")) || HOME); };

  function select(id, { focus } = {}) {
    const changed = state.selected !== id;
    state.selected = id;
    el.items.querySelectorAll(".fm-item").forEach((b) => {
      const on = b.dataset.id === id;
      b.classList.toggle("is-selected", on);
      b.setAttribute("aria-selected", on);
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    if (changed) renderInfo(true);
    renderStatus();
    el.body.classList.toggle("show-info", !!id);
  }

  function activate(id) {
    const it = findItem(id);
    if (!it) return;
    if (it.kind === "dir") navigate(it.path);
    else { select(id); const a = el.info.querySelector(".info-open"); if (a) a.focus(); }
  }

  function bind() {
    el.items.addEventListener("click", (e) => {
      const b = e.target.closest(".fm-item");
      if (b) select(b.dataset.id);
    });
    el.items.addEventListener("dblclick", (e) => {
      const b = e.target.closest(".fm-item");
      if (b) activate(b.dataset.id);
    });
    el.main.addEventListener("click", (e) => { if (!e.target.closest(".fm-item")) select(null); });

    el.items.addEventListener("keydown", (e) => {
      const btns = [...el.items.querySelectorAll(".fm-item")];
      if (!btns.length) return;
      let i = btns.findIndex((b) => b.dataset.id === state.selected);
      const cols = state.view === "icons"
        ? Math.max(1, Math.round(el.items.clientWidth / (btns[0].offsetWidth + 8)))
        : 1;
      const keys = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols };
      if (e.key in keys) {
        e.preventDefault();
        i = i < 0 ? 0 : Math.min(btns.length - 1, Math.max(0, i + keys[e.key]));
        select(btns[i].dataset.id, { focus: true });
      } else if (e.key === "Home" || e.key === "End") {
        e.preventDefault();
        select(btns[e.key === "Home" ? 0 : btns.length - 1].dataset.id, { focus: true });
      } else if (e.key === "Enter" && state.selected) {
        e.preventDefault();
        activate(state.selected);
      }
    });
    el.items.addEventListener("focusin", (e) => {
      const b = e.target.closest(".fm-item");
      if (b && !state.selected) select(b.dataset.id);
    });

    el.sidebar.addEventListener("click", (e) => {
      const b = e.target.closest("button.fm-place");
      if (b) navigate(b.dataset.path);
    });
    el.crumbs.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-path]");
      if (b && !b.disabled) navigate(b.dataset.path);
    });
    el.info.addEventListener("click", (e) => {
      if (e.target.closest(".info-close")) { el.body.classList.remove("show-info"); return; }
      const open = e.target.closest("[data-open-path]");
      if (open) navigate(open.dataset.openPath);
    });

    el.backBtn.addEventListener("click", goBack);
    el.fwdBtn.addEventListener("click", goFwd);
    el.upBtn.addEventListener("click", goUp);
    el.viewBtns.forEach((b) => b.addEventListener("click", () => { state.view = b.dataset.view; renderItems(); renderToolbar(); }));
    el.search.addEventListener("input", () => {
      state.filter = el.search.value;
      if (state.selected && !visibleItems().some((it) => it.id === state.selected)) state.selected = null;
      renderItems(); renderInfo(false); renderStatus();
      el.body.classList.toggle("show-info", !!state.selected);
    });
    el.zoom.addEventListener("input", () => el.main.style.setProperty("--icon", el.zoom.value + "px"));
    el.sidebarToggle.addEventListener("click", () => {
      const open = el.body.classList.toggle("show-sidebar");
      el.sidebarToggle.setAttribute("aria-expanded", open);
    });

    // Dolphin-ish keyboard shortcuts while focus is inside the window.
    el.root.addEventListener("keydown", (e) => {
      if (e.target === el.search) return;
      if ((e.altKey && e.key === "ArrowLeft") || e.key === "Backspace") { e.preventDefault(); goBack(); }
      else if (e.altKey && e.key === "ArrowRight") { e.preventDefault(); goFwd(); }
      else if (e.altKey && e.key === "ArrowUp") { e.preventDefault(); goUp(); }
      else if (e.ctrlKey && e.key.toLowerCase() === "f") { e.preventDefault(); el.search.focus(); }
    });
  }

  A.fileManager = {
    init(root, { setTitle } = {}) {
      onTitle = setTitle || onTitle;
      el = {
        root,
        body: $(".fm-body", root),
        sidebar: $("#fm-sidebar", root),
        sidebarToggle: $("#fm-sidebar-toggle", root),
        main: $(".fm-main", root),
        items: $("#fm-items", root),
        empty: $("#fm-empty", root),
        info: $("#fm-info", root),
        crumbs: $("#fm-crumbs", root),
        status: $("#fm-status-text", root),
        backBtn: $("#fm-back", root),
        fwdBtn: $("#fm-forward", root),
        upBtn: $("#fm-up", root),
        viewBtns: [...root.querySelectorAll("[data-view]")],
        search: $("#fm-search", root),
        zoom: $("#fm-zoom", root)
      };
      state.projects = A.projects.initial();
      bind();
      render();

      A.projects.load().then((list) => {
        state.projects = list;
        if (state.path === PROJ) { renderItems(); renderInfo(false); renderStatus(); }
      });
    },
    get projectCount() { return state.projects.length; }
  };
})(window.ARCH);
