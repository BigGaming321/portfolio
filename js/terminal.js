/* Simulated terminal with a human-ish typing rhythm. */
window.ARCH = window.ARCH || {};
(function (A) {
  const mk = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  };

  function promptNode(user, host) {
    const frag = document.createDocumentFragment();
    frag.append(
      mk("span", "p-br", "["),
      mk("span", "p-user", `${user}@${host}`),
      " ",
      mk("span", "p-dir", "~"),
      mk("span", "p-br", "]$ ")
    );
    return frag;
  }

  /**
   * @param {HTMLElement} body
   * @param {{user:string, host:string, steps:{cmd:string,out:string,cls?:string}[],
   *          onOutput?:(i:number)=>void, onDone?:()=>void}} o
   */
  A.runTerminal = async function (body, o) {
    const instant = A.reduced;
    const sleep = (ms) => (instant ? Promise.resolve() : new Promise((r) => setTimeout(r, ms)));
    const cursor = mk("span", "cursor");
    cursor.setAttribute("aria-hidden", "true");

    body.textContent = "";
    body.append(mk("div", "t-dim", "Arch Linux 6.17.9-arch1-1 (tty1)"), mk("div", "t-gap"));

    for (let i = 0; i < o.steps.length; i++) {
      const s = o.steps[i];
      const line = mk("div", "t-line");
      const cmd = mk("span", "t-cmd");
      line.append(promptNode(o.user, o.host), cmd, cursor);
      body.append(line);

      await sleep(i === 0 ? 900 : 480);
      for (const ch of s.cmd) {
        cmd.textContent += ch;
        // Slightly slower on symbols, occasional micro-pause like a real typist.
        const base = /[$\s]/.test(ch) ? 110 : 55;
        await sleep(base + Math.random() * 70 + (Math.random() < 0.08 ? 180 : 0));
      }
      await sleep(280);
      body.append(mk("div", "t-out" + (s.cls ? " " + s.cls : ""), s.out));
      if (o.onOutput) o.onOutput(i);
      await sleep(560);
    }

    const last = mk("div", "t-line");
    last.append(promptNode(o.user, o.host), cursor);
    body.append(last);
    if (o.onDone) o.onDone();
  };
})(window.ARCH);
