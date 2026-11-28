<div align="center">

# `[BigGaming321@archlinux ~]$`

**June Anthonie Abadia** — an interactive cyberpunk Arch Linux workstation, as a portfolio.

[![Launch](https://img.shields.io/badge/%E2%96%B6%20LAUNCH-biggaming321.github.io%2Fportfolio-00FFFF?style=for-the-badge&labelColor=050505)](https://biggaming321.github.io/portfolio/)

<img src="assets/preview.png" alt="Niri-style Arch Linux desktop with a Dolphin file manager showing project folders" width="100%">

</div>

## What's inside

| Stage | What happens |
| --- | --- |
| **1 · Intro** | Canvas Matrix rain, a faint systemd/pacman boot log, and a terminal that types `whoami`, `echo $USERNAME` and `echo $STATUS`. Scroll to continue. |
| **2 · Desktop** | A Niri-style top bar (workspaces, clock, simulated CPU/RAM/net/battery, labelled `SIM`), a left dock (About / Projects / Contact), and a floating Dolphin-style file manager in the middle. |

**File manager:** places sidebar, breadcrumbs, back/forward/up history, icon and details views, filter (`Ctrl+F`), and zoom. Each project folder has a 🟢 public or 🔴 private dot. Clicking a folder selects it and opens the Information panel. Only the **Open Repository** button goes to GitHub, and it opens a new tab.

Windows can be dragged, maximized (double-click the title bar), focused and closed (`Esc`). On phones the dock moves to the bottom and project details open as a bottom sheet.

## Adding a project

Edit **`config/projects.js`**. The UI doesn't need any changes:

```js
{
  name: "My New Thing",
  repo: "my-new-thing",
  tech: ["Rust"],
  description: "",            // empty = use the GitHub description
  fallbackVisibility: "public" // only used if the GitHub API can't confirm it
}
```

On every visit, visibility, primary language and last push date come from the public GitHub API, cached for 30 minutes per session. If the API can't confirm something, the page uses your fallback. The info panel always shows where each value came from: *verified via GitHub API* or *from config*.

> The public API returns 404 for private repos, so for a private repository the page always uses `fallbackVisibility`.

The About text, contact links and placeholders are all in the same file.

## Run locally

It's plain HTML, CSS and JS with no build step. Open `index.html` directly, or:

```bash
python -m http.server 8000   # then http://localhost:8000
```

## Deploy to GitHub Pages

1. Create a repo (e.g. `portfolio`) and push this folder's contents to `main`.
2. **Settings → Pages → Source: Deploy from a branch → `main` / `(root)`**.
3. It goes live at `https://biggaming321.github.io/<repo>/`. If the repo name isn't `portfolio`, update the links in both READMEs.

## Structure

```text
index.html
config/projects.js     ← all content lives here
css/  intro · desktop · dolphin · animations
js/   icons · matrix · terminal · projects · filemanager · desktop
assets/icons/arch.svg  · assets/preview*.png
```

## Performance & accessibility

- The Matrix runs on `<canvas>` with `requestAnimationFrame`, capped at 24–30 fps and a device pixel ratio of 1.5.
- Animation pauses when its section is off-screen or the tab is hidden.
- `prefers-reduced-motion` gets a single static frame, instant typing and no transitions.
- Real buttons, keyboard navigation in the file view (arrow keys, `Enter`, `Alt+←/→/↑`, `Backspace`), and a screen-reader copy of the terminal text.
