/* Desktop shell: intro sequence, scroll transition, Niri-style top bar,
   workspaces, left dock, window manager, About + Contact windows. */
window.ARCH = window.ARCH || {};
(function (A) {
  const C = window.PORTFOLIO_CONFIG;
  const P = C.profile;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const mobile = () => matchMedia("(max-width: 760px)").matches;

  A.reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const startedAt = Date.now();

  /* ── Profile placeholders ─────────────────────────────────── */
  function fillProfile() {
    $$("[data-profile]").forEach((el) => {
      const v = P[el.dataset.profile];
      if (v) el.textContent = v;
    });
    document.title = `${P.username}@${P.hostname} — ${P.fullName}`;
  }

  /* ── Stage one: intro ─────────────────────────────────────── */
  function initIntro() {
    const intro = $("#intro");
    const identity = $("#identity");
    const hint = $("#scroll-hint");
    new A.Matrix($("#intro-matrix"), { fontSize: 16, fade: 0.07, fps: 30 });
    new A.BootLog($("#intro-log"), { max: 12, interval: 1100 });

    identity.classList.add("is-pending");
    A.runTerminal($("#term-body"), {
      user: P.username,
      host: P.hostname,
      steps: [
        { cmd: "whoami", out: P.fullName },
        { cmd: "echo $USERNAME", out: P.username },
        { cmd: "echo $STATUS", out: P.status, cls: "t-green" }
      ],
      onOutput(i) { if (i === 0) identity.classList.replace("is-pending", "is-revealed"); },
      onDone() { hint.classList.add("is-ready"); }
    });
    // If the visitor scrolls before typing finishes, don't leave the name hidden.
    setTimeout(() => identity.classList.replace("is-pending", "is-revealed"), 4500);
    setTimeout(() => hint.classList.add("is-ready"), 2500);

    let ticking = false;
    const update = () => {
      ticking = false;
      const p = Math.min(1, Math.max(0, scrollY / innerHeight));
      intro.style.setProperty("--p", p.toFixed(3));
      hint.classList.toggle("is-gone", p > 0.05);
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
    hint.addEventListener("click", () => $("#desktop").scrollIntoView({ behavior: A.reduced ? "auto" : "smooth" }));
  }

  /* ── Window manager ───────────────────────────────────────── */
  const WM = {
    z: 20,
    wins: {},
    init() {
      $$(".window").forEach((w) => {
        const id = w.dataset.win;
        this.wins[id] = w;
        w.addEventListener("pointerdown", () => this.focus(id));
        w.addEventListener("focusin", () => this.focus(id));
        $("[data-action=close]", w).addEventListener("click", (e) => { e.stopPropagation(); this.close(id); });
        const max = $("[data-action=maximize]", w);
        if (max) max.addEventListener("click", (e) => { e.stopPropagation(); this.toggleMax(id); });
        const bar = $(".win-titlebar", w);
        bar.addEventListener("dblclick", (e) => { if (!e.target.closest("button")) this.toggleMax(id); });
        makeDraggable(w, bar);
      });
      $$("[data-open]").forEach((b) => b.addEventListener("click", () => this.open(b.dataset.open)));
      document.addEventListener("keydown", (e) => {
        if (e.key !== "Escape") return;
        const top = this.topmost();
        if (top && top !== "projects") this.close(top);
      });
    },
    isOpen(id) { return this.wins[id].classList.contains("is-open"); },
    topmost() {
      return Object.keys(this.wins).filter((k) => this.isOpen(k))
        .sort((a, b) => (+this.wins[b].style.zIndex || 0) - (+this.wins[a].style.zIndex || 0))[0];
    },
    open(id) {
      Workspaces.set(1);
      const w = this.wins[id];
      if (this.isOpen(id)) { this.focus(id); return; }
      clearTimeout(w._hideTimer);
      w.hidden = false;
      void w.offsetWidth; // commit start state so the transition runs
      w.classList.add("is-open");
      this.focus(id);
      w.focus({ preventScroll: true });
    },
    close(id) {
      const w = this.wins[id];
      if (!this.isOpen(id)) return;
      w.classList.remove("is-open", "is-focused");
      w._hideTimer = setTimeout(() => { if (!w.classList.contains("is-open")) w.hidden = true; }, A.reduced ? 0 : 340);
      const next = this.topmost();
      if (next) this.focus(next); else this.sync();
    },
    toggleMax(id) { if (!mobile()) this.wins[id].classList.toggle("is-max"); },
    focus(id) {
      const w = this.wins[id];
      if (!w.classList.contains("is-focused")) w.style.zIndex = ++this.z;
      Object.values(this.wins).forEach((x) => x.classList.toggle("is-focused", x === w));
      this.sync();
    },
    sync() {
      const focused = Object.keys(this.wins).find((k) => this.wins[k].classList.contains("is-focused"));
      $$(".dock-btn").forEach((b) => {
        const id = b.dataset.open;
        const open = this.isOpen(id);
        b.classList.toggle("is-open", open);
        b.classList.toggle("is-focused", id === focused);
        b.setAttribute("aria-pressed", id === focused);
      });
      $("#tb-title").textContent = focused ? this.wins[focused].dataset.title : `${P.username}@${P.hostname}`;
    },
    setTitle(id, title) {
      const w = this.wins[id];
      w.dataset.title = title;
      $(".win-title", w).textContent = title;
      this.sync();
    }
  };

  function makeDraggable(win, handle) {
    let sx, sy, ox, oy, dragging = false;
    handle.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || e.target.closest("button") || mobile() || win.classList.contains("is-max")) return;
      dragging = true;
      sx = e.clientX; sy = e.clientY;
      ox = parseFloat(win.style.getPropertyValue("--dx")) || 0;
      oy = parseFloat(win.style.getPropertyValue("--dy")) || 0;
      handle.setPointerCapture(e.pointerId);
      win.classList.add("is-dragging");
    });
    handle.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const stage = win.parentElement.getBoundingClientRect();
      const r = win.getBoundingClientRect();
      // Keep at least the titlebar reachable inside the stage.
      const maxX = stage.width / 2 + r.width / 2 - 80;
      const maxY = stage.height / 2 + r.height / 2 - 40;
      const minY = -(stage.height / 2 - r.height / 2);
      const dx = Math.max(-maxX, Math.min(maxX, ox + e.clientX - sx));
      const dy = Math.max(minY, Math.min(maxY, oy + e.clientY - sy));
      win.style.setProperty("--dx", dx + "px");
      win.style.setProperty("--dy", dy + "px");
    });
    const end = () => { dragging = false; win.classList.remove("is-dragging"); };
    handle.addEventListener("pointerup", end);
    handle.addEventListener("pointercancel", end);
  }

  /* ── Workspaces (Niri-style vertical slide) ───────────────── */
  const Workspaces = {
    current: 1,
    init() {
      $$(".tb-ws button").forEach((b) => b.addEventListener("click", () => this.set(+b.dataset.ws)));
    },
    set(n) {
      if (n === this.current) return;
      const stage = $("#stage");
      stage.dataset.dir = n > this.current ? "down" : "up";
      this.current = n;
      stage.dataset.ws = n;
      $$(".tb-ws button").forEach((b) => {
        const on = +b.dataset.ws === n;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-current", on ? "true" : "false");
      });
      $("#ws-empty-n").textContent = n;
    }
  };

  /* ── Top bar ──────────────────────────────────────────────── */
  function initTopbar() {
    const clock = $("#tb-clock");
    const tickClock = () => {
      const d = new Date();
      clock.textContent = d.toLocaleString(undefined, { weekday: "short", day: "2-digit", month: "short" }) +
        "  " + d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", hour12: false });
      clock.dateTime = d.toISOString();
    };
    tickClock();
    setTimeout(() => { tickClock(); setInterval(tickClock, 60000); }, (60 - new Date().getSeconds()) * 1000);

    // Decorative, simulated readings (labelled "SIM" in the bar).
    let cpu = 8, ram = 2.3, bat = 87, tick = 0;
    const cpuEl = $("#tb-cpu"), ramEl = $("#tb-ram"), netEl = $("#tb-net"), batEl = $("#tb-bat"), batFill = $("#tb-bat-fill");
    const sim = () => {
      cpu = Math.max(2, Math.min(38, cpu + (Math.random() - 0.5) * 9));
      ram = Math.max(1.9, Math.min(3.4, ram + (Math.random() - 0.5) * 0.12));
      if (++tick % 45 === 0) bat = bat > 18 ? bat - 1 : 100;
      cpuEl.textContent = `${Math.round(cpu)}%`;
      ramEl.textContent = `${ram.toFixed(1)}G`;
      netEl.textContent = navigator.onLine === false ? "offline" : "wlan0";
      batEl.textContent = `${bat}%`;
      batFill.style.width = bat + "%";
    };
    sim();
    setInterval(() => { if (!document.hidden) sim(); }, 2000);
  }

  /* ── About window (neofetch-style) ────────────────────────── */
  const ARCH_ASCII = String.raw`                   -${"`"}
                  .o+${"`"}
                 ${"`"}ooo/
                ${"`"}+oooo:
               ${"`"}+oooooo:
               -+oooooo+:
             ${"`"}/:-:++oooo+:
            ${"`"}/++++/+++++++:
           ${"`"}/++++++++++++++:
          ${"`"}/+++ooooooooooooo/${"`"}
         ./ooosssso++osssssso+${"`"}
        .oossssso-${"````"}/ossssss+${"`"}
       -osssssso.      :ssssssso.
      :osssssss/        osssso+++.
     /ossssssss/        +ssssooo/-
   ${"`"}/ossssso+/:-        -:/+osssso+-
  ${"`"}+sso+:-${"`"}                 ${"`"}.-/+oso:
 ${"`"}++:.                           ${"`"}-/+/
 .${"`"}                                 ${"`"}/`;

  function renderAbout() {
    const rows = [
      ["Name", P.fullName],
      ["Handle", P.username],
      ["Status", P.status],
      ["OS", "Arch Linux x86_64 (theme)"],
      ["Kernel", "6.17.9-arch1-1 (simulated)"],
      ["WM", "niri-inspired (web)"],
      ["File manager", "dolphin-inspired"],
      ["Shell", "bash 5.3"],
      ["Projects", String(C.projects.length)],
      ["Uptime", '<span id="about-uptime">0m</span> <span class="neo-dim">(this visit)</span>']
    ];
    $("#about-body").innerHTML = `
      <div class="neofetch">
        <pre class="neo-logo" aria-hidden="true">${esc(ARCH_ASCII)}</pre>
        <div class="neo-info">
          <p class="neo-head"><span class="neo-user">${esc(P.username)}</span>@<span class="neo-user">${esc(P.hostname)}</span></p>
          <p class="neo-rule" aria-hidden="true">${"-".repeat(P.username.length + P.hostname.length + 1)}</p>
          <dl>${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${k === "Uptime" ? v : esc(v)}</dd></div>`).join("")}</dl>
          <p class="neo-colors" aria-hidden="true">${["#050505", "#ff3b5c", "#39ff8a", "#60cfff", "#2e7dff", "#00ffff", "#d6f6ff"].map((c) => `<i style="background:${c}"></i>`).join("")}</p>
        </div>
      </div>
      <section class="about-txt">
        <h3><span class="neo-dim">$</span> cat ~/about.txt</h3>
        <p>${esc(P.intro)}</p>
      </section>`;
    const up = $("#about-uptime");
    const tickUp = () => {
      const s = Math.floor((Date.now() - startedAt) / 1000);
      up.textContent = `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m ${s % 60}s`;
    };
    tickUp();
    setInterval(() => { if (WM.isOpen("about") && !document.hidden) tickUp(); }, 1000);
  }

  /* ── Contact window ───────────────────────────────────────── */
  function renderContact() {
    $("#contact-body").innerHTML = `
      <p class="contact-path"><span class="neo-dim">~/.config/</span>contacts</p>
      <ul class="contact-list">
        ${C.contacts.map((c) => {
          const inner = `<span class="c-ico">${A.icons[c.icon] || A.icons.link}</span>
            <span class="c-text"><span class="c-label">${esc(c.label)}</span><span class="c-value">${esc(c.value)}</span></span>`;
          if (c.placeholder || !c.url) {
            return `<li><span class="c-row is-placeholder">${inner}<span class="c-tag">not set</span></span></li>`;
          }
          const ext = !c.url.startsWith("mailto:");
          return `<li><a class="c-row" href="${esc(c.url)}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ""}>${inner}<span class="c-arrow">${A.icons.external}</span></a></li>`;
        }).join("")}
      </ul>
      <p class="contact-note">Placeholders are set in <code>config/projects.js</code>.</p>`;
  }

  /* ── Boot ─────────────────────────────────────────────────── */
  function initDesktop() {
    const desk = $("#desktop");
    new A.Matrix($("#desktop-matrix"), { fontSize: 15, fade: 0.06, fps: 24 });
    new A.BootLog($("#desktop-log"), { max: 8, interval: 2400 });
    initTopbar();
    Workspaces.init();
    WM.init();
    renderAbout();
    renderContact();
    A.fileManager.init($("#win-projects"), { setTitle: (t) => WM.setTitle("projects", t) });

    let booted = false;
    const boot = () => { if (booted) return; booted = true; desk.classList.add("is-booted"); WM.open("projects"); };
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => { if (e.intersectionRatio >= 0.35) boot(); }, { threshold: [0.35] }).observe(desk);
    } else boot();
  }

  function start() {
    A.fillIcons();
    fillProfile();
    initIntro();
    initDesktop();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();

  A.WM = WM;
})(window.ARCH);
