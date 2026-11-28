/* Project data layer: merges config/projects.js with live GitHub metadata.
   Never invents data — if the API can't answer, the config fallback is used
   and the source is reported so the UI can say where the value came from. */
window.ARCH = window.ARCH || {};
(function (A) {
  const C = window.PORTFOLIO_CONFIG;
  const G = C.github || {};
  const CACHE_KEY = "bg321.repos.v1";

  function readCache() {
    try {
      const c = JSON.parse(sessionStorage.getItem(CACHE_KEY));
      if (c && Date.now() - c.t < (G.cacheMinutes || 30) * 60000) return c.d;
    } catch (_) { /* storage disabled */ }
    return null;
  }
  function writeCache(d) {
    try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), d })); } catch (_) {}
  }

  async function fetchRepo(owner, repo, signal) {
    try {
      const r = await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`, {
        headers: { Accept: "application/vnd.github+json" },
        signal
      });
      if (r.status === 404) return { status: "not-found" };
      if (!r.ok) return { status: "error", code: r.status };
      const j = await r.json();
      return {
        status: "ok",
        data: {
          visibility: j.visibility || (j.private ? "private" : "public"),
          description: j.description || "",
          language: j.language || "",
          stars: j.stargazers_count,
          pushed: j.pushed_at || j.updated_at || "",
          url: j.html_url
        }
      };
    } catch (_) {
      return { status: "error" };
    }
  }

  function merge(cfg, res) {
    const owner = cfg.owner || G.owner;
    const fb = cfg.fallbackVisibility;
    const p = {
      id: cfg.id || cfg.repo,
      name: cfg.name || cfg.repo,
      owner,
      repo: cfg.repo,
      tech: cfg.tech || [],
      description: cfg.description || "",
      url: cfg.url || `https://github.com/${owner}/${cfg.repo}`,
      visibility: fb || "unknown",
      source: "pending",
      language: "",
      stars: null,
      pushed: ""
    };
    switch (res && res.status) {
      case "ok":
        Object.assign(p, {
          visibility: res.data.visibility,
          source: "api",
          language: res.data.language,
          stars: res.data.stars,
          pushed: res.data.pushed,
          url: res.data.url || p.url
        });
        if (!p.description) p.description = res.data.description;
        break;
      case "not-found": p.source = fb ? "api-404" : "unknown"; if (!fb) p.visibility = "unknown"; break;
      case "error": p.source = fb ? "fallback" : "unknown"; break;
      case "config": p.source = fb ? "config" : "unknown"; break;
    }
    return p;
  }

  A.projects = {
    /** Immediate list built from config (visibility marked as "checking"). */
    initial() {
      return C.projects.map((cfg) => merge(cfg, { status: G.useApi ? "pending" : "config" }));
    },
    /** Resolves with merged list once GitHub has answered (or timed out). */
    async load() {
      if (!G.useApi) return this.initial();
      const keyOf = (p) => `${p.owner || G.owner}/${p.repo}`;
      const cache = readCache() || {};
      const results = Object.assign({}, cache);
      const missing = C.projects.filter((p) => !cache[keyOf(p)]);
      if (missing.length) {
        const ctrl = "AbortController" in window ? new AbortController() : null;
        const timer = setTimeout(() => ctrl && ctrl.abort(), G.timeoutMs || 6000);
        const fetched = await Promise.all(
          missing.map((p) => fetchRepo(p.owner || G.owner, p.repo, ctrl && ctrl.signal))
        );
        clearTimeout(timer);
        missing.forEach((p, i) => {
          results[keyOf(p)] = fetched[i];
          // Only cache definitive answers; errors are retried on the next visit.
          if (fetched[i].status !== "error") cache[keyOf(p)] = fetched[i];
        });
        writeCache(cache);
      }
      return C.projects.map((p) => merge(p, results[keyOf(p)] || { status: "error" }));
    }
  };
})(window.ARCH);
