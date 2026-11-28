/* ==========================================================================
   Portfolio configuration — the ONLY file you need to edit for content.
   Add a repository by appending an object to `projects`; the UI picks it up.
   ========================================================================== */
window.PORTFOLIO_CONFIG = {
  profile: {
    fullName: "June Anthonie Abadia",
    username: "BigGaming321",
    status: "six seven",
    hostname: "archlinux",
    // Shown in the About window (~/about.txt). Replace with your own intro.
    intro:
      "Hi, I'm June. This is a placeholder intro — edit `profile.intro` in config/projects.js to tell visitors who you are, what you build and what you're learning next."
  },

  github: {
    owner: "BigGaming321",
    // Fetch live metadata (visibility, primary language, last push) from the
    // public GitHub REST API. Unauthenticated limit: 60 requests/hour per IP,
    // so results are cached in sessionStorage.
    useApi: true,
    cacheMinutes: 30,
    timeoutMs: 6000
  },

  /*  Project fields
      ─────────────────────────────────────────────────────────────────────
      name               Folder name shown in the file manager
      repo               Repository name on GitHub
      owner              (optional) defaults to github.owner
      tech               Framework / languages shown as chips
      description        Your description. Leave "" to use the GitHub one.
      fallbackVisibility "public" | "private" — used only when the GitHub API
                         can't confirm it. Omit to show "unknown".
      Visibility from the API always wins when it is available.            */
  projects: [
    {
      name: "E-HAW",
      repo: "ehaw",
      tech: ["HTML", "CSS", "JavaScript"],
      description: "A web-based barangay grievance management system.",
      fallbackVisibility: "public"
    },
    {
      name: "Five Nights at Sir Ryan",
      repo: "five-nights-at-sir-ryan",
      tech: ["C++"],
      description: "A Five Nights-inspired game project.",
      // The public GitHub API returns 404 for this repo (checked 2026-11-28),
      // which is what GitHub does for private repositories. Change this if
      // the repository is made public or renamed.
      fallbackVisibility: "private"
    }
  ],

  /*  Contact links. Set `placeholder: true` for anything not filled in yet —
      it renders as a dimmed "not set" row instead of a broken link.        */
  contacts: [
    { label: "GitHub", icon: "github", value: "github.com/BigGaming321", url: "https://github.com/BigGaming321" },
    { label: "Email", icon: "mail", value: "your.email@example.com", url: "mailto:your.email@example.com", placeholder: true },
    { label: "LinkedIn", icon: "link", value: "linkedin.com/in/your-handle", url: "", placeholder: true },
    { label: "Facebook", icon: "globe", value: "facebook.com/your-handle", url: "", placeholder: true },
    { label: "Discord", icon: "chat", value: "your-discord", url: "", placeholder: true }
  ]
};
