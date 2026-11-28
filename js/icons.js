/* Inline SVG icon set. Elements with data-icon="name" are filled at startup. */
window.ARCH = window.ARCH || {};
(function (A) {
  const s = (d, vb = "0 0 24 24") =>
    `<svg viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;

  const folderBase =
    '<path class="f-back" d="M6 15a5 5 0 0 1 5-5h13.4c1.4 0 2.6.6 3.6 1.6L32.5 16H53a5 5 0 0 1 5 5v3H6z"/>' +
    '<rect class="f-front" x="6" y="22" width="52" height="32" rx="5"/>' +
    '<path class="f-line" d="M6.5 27.5h51"/>';

  A.icons = {
    arch: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12 1.8c-.9 2.3-1.5 3.8-2.5 5.9.6.7 1.4 1.4 2.7 2.3-1.4-.6-2.3-1.1-3-1.8C7.8 11 5.8 15.2 1.8 22.2c3.1-1.8 5.5-2.9 7.7-3.3-.1-.4-.2-.9-.1-1.3v-.1c.1-2 1.1-3.5 2.3-3.4 1.2.1 2.1 1.8 2 3.8 0 .4-.1.7-.1 1 2.2.4 4.5 1.6 7.6 3.3-.6-1.1-1.2-2.2-1.7-3.1-.9-.7-1.8-1.5-3.5-2.4 1.2.3 2.1.7 2.8 1.1-5.5-10.2-6-11.7-6.8-14z"/></svg>',
    folder: `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">${folderBase}</svg>`,
    folderCode: `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">${folderBase}<path class="f-glyph" d="M27 34l-5 5 5 5M37 34l5 5-5 5"/></svg>`,
    user: s('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),
    projects: s('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M10 12l-2 2 2 2M14 12l2 2-2 2"/>'),
    contact: s('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'),
    home: s('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'),
    desktop: s('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>'),
    documents: s('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>'),
    downloads: s('<path d="M12 4v11M7 10l5 5 5-5"/><path d="M4 19h16"/>'),
    code: s('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M10 12l-2 2 2 2M14 12l2 2-2 2"/>'),
    trash: s('<path d="M4 7h16M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
    drive: s('<rect x="3" y="13" width="18" height="7" rx="2"/><path d="M5 13l2-8h10l2 8M17 16.5h.01"/>'),
    github: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" focusable="false"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>',
    mail: s('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'),
    link: s('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
    globe: s('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 3 2.5 15 0 18M12 3c-2.5 3-2.5 15 0 18"/>'),
    chat: s('<path d="M4 5h16v11H9l-5 4z"/><path d="M9 10h.01M12 10h.01M15 10h.01"/>'),
    external: s('<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
    back: s('<path d="M15 5l-7 7 7 7"/>'),
    forward: s('<path d="M9 5l7 7-7 7"/>'),
    up: s('<path d="M5 15l7-7 7 7"/>'),
    grid: s('<rect x="4" y="4" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1"/>'),
    list: s('<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>'),
    search: s('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>'),
    menu: s('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    close: s('<path d="M6 6l12 12M18 6L6 18"/>'),
    maximize: s('<rect x="5" y="5" width="14" height="14" rx="1.5"/>'),
    chevron: s('<path d="M6 9l6 6 6-6"/>'),
    cpu: s('<rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>'),
    ram: s('<rect x="3" y="7" width="18" height="10" rx="1.5"/><path d="M7 11v2M11 11v2M15 11v2M7 17v2M12 17v2M17 17v2"/>'),
    wifi: s('<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.5 16a5 5 0 0 1 7 0"/><path d="M12 19.5h.01"/>'),
    terminal: s('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M13 15h4"/>')
  };

  A.fillIcons = function (root) {
    (root || document).querySelectorAll("[data-icon]").forEach((el) => {
      const svg = A.icons[el.dataset.icon];
      if (svg && !el.firstElementChild) el.innerHTML = svg;
    });
  };
})(window.ARCH);
