// Inline icons keep navigation and filters usable without a third-party font.
const paths = {
  github: '<path fill="currentColor" stroke="none" d="M12 1a11 11 0 0 0-3.48 21.44c.55.1.75-.24.75-.53v-2.05c-3.06.66-3.71-1.3-3.71-1.3-.5-1.27-1.22-1.61-1.22-1.61-1-.68.08-.67.08-.67 1.1.08 1.68 1.14 1.68 1.14.98 1.68 2.57 1.2 3.2.92.1-.71.39-1.2.7-1.48-2.45-.28-5.02-1.22-5.02-5.44 0-1.2.43-2.19 1.13-2.96-.11-.28-.49-1.4.11-2.92 0 0 .92-.3 3.03 1.13A10.4 10.4 0 0 1 12 6.3c.94 0 1.87.13 2.75.37 2.1-1.43 3.03-1.13 3.03-1.13.6 1.52.22 2.64.11 2.92.7.77 1.13 1.76 1.13 2.96 0 4.23-2.58 5.16-5.03 5.44.4.34.74 1.01.74 2.04v3.01c0 .29.2.64.76.53A11 11 0 0 0 12 1Z"/>',
  home: '<path d="m3 10 9-8 9 8v10a1 1 0 0 1-1 1h-5v-8H9v8H4a1 1 0 0 1-1-1Z"/>',
  globe: '<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><path d="M2 12h20"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  tick: '<path d="m4 12 5 5L20 6"/>',
  arrow: '<path d="M12 3v17m-7-7 7 7 7-7"/>',
  out: '<path d="M5 19 19 5M6 5h13v13"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  clear: '<path d="M6 6l12 12M6 18 18 6"/>',
  sort: '<path d="M3 6h12M3 12h8M3 18h4M18 5v15m-4-4 4 4 4-4"/>',
  star: '<path d="m12 2 3.07 6.38 6.93 1.1-5 4.9 1.18 6.99L12 18.1l-6.18 3.27L7 14.38l-5-4.9 6.93-1.1Z"/>',
  all: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  mobile: '<rect x="5.5" y="2" width="13" height="20" rx="3"/><path d="M11 18.5h2"/>',
  desktop: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8m-4-4v4"/>',
  web: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 9h20M6 6.5h.1m3 0h.1"/>',
  ai: '<path d="m10 4 2.4 6.6L19 13l-6.6 2.4L10 22l-2.4-6.6L1 13l6.6-2.4ZM19 2v6m-3-3h6"/>',
  data: '<path d="M3 3v18h18M8 16v-5m5 5V5m5 11V8"/>',
  games: '<path d="M7 6h10c2 0 3 1.5 3.5 4l1.4 7.1c.5 2.7-2 3.7-3.8 2L15 16H9l-3.1 3.1c-1.8 1.7-4.3.7-3.8-2L3.5 10C4 7.5 5 6 7 6Zm.5 3v4m-2-2h4m5.5.8h.1M17.5 10h.1"/>'
};

export function icon(name) {
  if (!paths[name]) throw new Error('Unknown icon: ' + name);
  return `<svg class="icon icon-${name}" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
}
