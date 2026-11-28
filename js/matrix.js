/* Matrix rain (Canvas + requestAnimationFrame) and a faint boot-log overlay.
   Both pause when off-screen or when the tab is hidden, and render a single
   static frame when the visitor prefers reduced motion. */
window.ARCH = window.ARCH || {};
(function (A) {
  const GLYPHS =
    "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEF<>/{}[]=+*$#";
  const COLORS = { cyan: "#00e5ff", blue: "#60cfff", green: "#39ff8a", head: "#e4ffff" };
  const rand = (n) => (Math.random() * n) | 0;
  const debounce = (fn, ms) => { let t; return () => { clearTimeout(t); t = setTimeout(fn, ms); }; };

  /* Shared visibility helper: calls cb(active) when on-screen && tab visible. */
  function watchActive(el, cb) {
    let inView = true;
    const emit = () => cb(inView && !document.hidden);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => { inView = e.isIntersecting; emit(); }).observe(el);
    }
    document.addEventListener("visibilitychange", emit);
    emit();
  }

  class Matrix {
    constructor(canvas, opts) {
      this.c = canvas;
      this.ctx = canvas.getContext("2d", { alpha: false });
      this.o = Object.assign(
        { fontSize: 16, fade: 0.08, fps: 30, alpha: 1, greenChance: 0.06, blueChance: 0.3 },
        opts
      );
      this.running = false;
      this.last = 0;
      this.loop = this.loop.bind(this);

      this.resize();
      if ("ResizeObserver" in window) new ResizeObserver(debounce(() => this.resize(), 150)).observe(canvas);
      else addEventListener("resize", debounce(() => this.resize(), 150));
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => this.setFont());

      if (A.reduced) return; // static frame drawn in resize()
      watchActive(canvas, (active) => this.setRunning(active));
    }

    setFont() { this.ctx.font = `${this.o.fontSize}px "JetBrains Mono", ui-monospace, monospace`; this.ctx.textBaseline = "top"; }

    pickColor() {
      const r = Math.random();
      if (r < this.o.greenChance) return COLORS.green;
      if (r < this.o.greenChance + this.o.blueChance) return COLORS.blue;
      return COLORS.cyan;
    }

    resize() {
      const rect = this.c.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      this.w = rect.width; this.h = rect.height;
      this.c.width = Math.round(this.w * dpr);
      this.c.height = Math.round(this.h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.setFont();

      const fs = this.o.fontSize;
      const cols = Math.ceil(this.w / fs);
      const prev = this.drops || [];
      this.drops = Array.from({ length: cols }, (_, i) => prev[i] ?? -Math.random() * (this.h / fs));
      this.speeds = Array.from({ length: cols }, () => 0.45 + Math.random() * 0.6);
      this.colors = Array.from({ length: cols }, () => this.pickColor());
      this.heads = new Array(cols).fill("");

      this.ctx.fillStyle = "#050505";
      this.ctx.fillRect(0, 0, this.w, this.h);
      if (A.reduced) this.drawStatic();
    }

    drawStatic() {
      const { ctx, o } = this;
      const fs = o.fontSize;
      for (let i = 0; i < this.drops.length; i++) {
        const len = 4 + rand(14);
        const start = rand(Math.ceil(this.h / fs));
        for (let j = 0; j < len; j++) {
          ctx.globalAlpha = o.alpha * (0.08 + 0.4 * (j / len));
          ctx.fillStyle = this.colors[i];
          ctx.fillText(GLYPHS[rand(GLYPHS.length)], i * fs, (start + j) * fs);
        }
      }
      ctx.globalAlpha = 1;
    }

    setRunning(on) {
      if (on && !this.running) { this.running = true; this.last = 0; requestAnimationFrame(this.loop); }
      else if (!on) this.running = false;
    }

    loop(t) {
      if (!this.running) return;
      requestAnimationFrame(this.loop);
      if (t - this.last < 1000 / this.o.fps) return;
      this.last = t;
      this.draw();
    }

    draw() {
      const { ctx, o } = this;
      const fs = o.fontSize;
      ctx.globalAlpha = 1;
      ctx.fillStyle = `rgba(5,5,5,${o.fade})`;
      ctx.fillRect(0, 0, this.w, this.h);

      ctx.globalAlpha = o.alpha;
      for (let i = 0; i < this.drops.length; i++) {
        const prevRow = Math.floor(this.drops[i]);
        this.drops[i] += this.speeds[i];
        const row = Math.floor(this.drops[i]);
        if (row === prevRow) continue;
        const x = i * fs;
        // Re-colour the previous head so only the leading glyph is bright.
        if (this.heads[i] && prevRow >= 0) {
          ctx.fillStyle = "#050505";
          ctx.fillRect(x, prevRow * fs, fs, fs);
          ctx.fillStyle = this.colors[i];
          ctx.fillText(this.heads[i], x, prevRow * fs);
        }
        const y = row * fs;
        if (y >= 0 && y < this.h) {
          const ch = GLYPHS[rand(GLYPHS.length)];
          ctx.fillStyle = COLORS.head;
          ctx.fillText(ch, x, y);
          this.heads[i] = ch;
        } else if (y >= this.h && Math.random() > 0.9) {
          this.drops[i] = -rand(24);
          this.speeds[i] = 0.45 + Math.random() * 0.6;
          this.colors[i] = this.pickColor();
          this.heads[i] = "";
        }
      }
      ctx.globalAlpha = 1;
    }
  }

  /* ── Boot log: faint systemd / pacman lines scrolling over the rain ── */
  const LOG_LINES = (u, h) => [
    "[  OK  ] Started Network Manager.",
    "[  OK  ] Reached target Graphical Interface.",
    `[  OK  ] Mounted /home/${u}.`,
    ":: Synchronizing package databases...",
    "   core is up to date",
    "   extra is up to date",
    `niri[812]: output eDP-1 configured 1920x1080@60.000`,
    "[  OK  ] Started PipeWire Multimedia Service.",
    `${u}@${h} ~ $ sudo pacman -Syu`,
    ":: Starting full system upgrade...",
    "   there is nothing to do",
    "systemd[1]: Started User Manager for UID 1000.",
    "[  OK  ] Started Bluetooth service.",
    "kernel: wlan0: associated",
    "[  OK  ] Started dolphin.service — KDE file manager.",
    `${u}@${h} ~ $ git fetch --all`,
    "remote: Enumerating objects: done.",
    "[  OK  ] Finished Load Kernel Modules.",
    `${u}@${h} ~ $ neofetch --off`,
    "waybar: module cpu: polling every 2s",
    "[  OK  ] Listening on D-Bus System Message Bus Socket."
  ];

  class BootLog {
    constructor(el, opts) {
      this.el = el;
      this.o = Object.assign({ max: 12, interval: 1200 }, opts);
      const P = (window.PORTFOLIO_CONFIG || {}).profile || {};
      this.lines = LOG_LINES(P.username || "user", P.hostname || "archlinux");
      this.i = rand(this.lines.length);
      this.active = false;
      if (A.reduced) { for (let k = 0; k < Math.min(this.o.max, 8); k++) this.push(); return; }
      watchActive(el, (on) => { const was = this.active; this.active = on; if (on && !was) this.tick(); });
    }
    push() {
      const text = Math.random() < 0.15
        ? "0x" + Array.from({ length: 4 }, () => rand(0xffff).toString(16).padStart(4, "0")).join(" ")
        : this.lines[this.i++ % this.lines.length];
      const div = document.createElement("div");
      if (text.startsWith("[  OK  ]")) {
        const ok = document.createElement("span");
        ok.className = "ok"; ok.textContent = "[  OK  ]";
        div.append("", ok, text.slice(8));
      } else div.textContent = text;
      this.el.append(div);
      while (this.el.childElementCount > this.o.max) this.el.firstElementChild.remove();
    }
    tick() {
      if (!this.active) return;
      this.push();
      setTimeout(() => this.tick(), this.o.interval * (0.6 + Math.random() * 0.8));
    }
  }

  A.Matrix = Matrix;
  A.BootLog = BootLog;
})(window.ARCH);
