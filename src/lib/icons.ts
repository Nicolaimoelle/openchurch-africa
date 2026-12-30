/**
 * Crisp, minimal inline SVG icons (zero external icon fonts, zero raw emojis).
 * `ICON_SPRITE` + `spriteIcons` deduplicates repeated icons on the smartphone page via `<symbol>`/`<use>`.
 */
const base = (size: number, body: string) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

const PATHS = {
  p: '<path d="M5 4h3l1.5 4.5-2 1.5a12 12 0 0 0 6.5 6.5l1.5-2L20 16v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  w: '<path d="M3 21l1.7-5A8.5 8.5 0 1 1 9 19.3z"/>',
  m: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  c: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  k: '<path d="M12 2c1.8 2.4 2.2 4.5 0 6.5-2.2-2-1.8-4.1 0-6.5Z"/><rect x="8.5" y="10.5" width="7" height="11.5" rx="1.5"/>',
  v: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>',
  g: '<path d="m3 11 18-5v12L3 14v-3zM11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
  a: '<path d="M12 20.5 4.8 13.5a5 5 0 0 1 7.2-7 5 5 0 0 1 7.2 7z"/>'
} as const;

export function renderIconSprite(opts?: { candles?: boolean; audio?: boolean; mega?: boolean }): string {
  const skip = new Set<string>();
  if (opts?.candles === false) skip.add('k');
  if (opts?.audio === false) skip.add('v');
  if (opts?.mega === false) skip.add('g');
  const syms = Object.entries(PATHS)
    .filter(([id]) => !skip.has(id))
    .map(([id, body]) => `<symbol id="${id}" viewBox="0 0 24 24">${body}</symbol>`)
    .join('');
  const flame =
    opts?.candles === false
      ? ''
      : '<symbol id="f" viewBox="0 0 26 20" stroke="none"><circle cx="13" cy="11" r="9" fill="#fbbf24" opacity=".24"/><path d="M13 3c3 4.5 3.5 9 0 12.5-3.5-3.5-3-8 0-12.5Z" fill="#f59e0b"/><path d="M13 7.5c1.5 2.5 1.5 5 0 7-1.5-2-1.5-4.5 0-7Z" fill="#fef3c7"/><rect x="12.3" y="15.5" width="1.4" height="3" fill="#78716c"/></symbol>';
  return `<svg style="display:none" aria-hidden="true">${syms}${flame}</svg>`;
}

export const ICON_SPRITE = renderIconSprite();

const ref = (id: keyof typeof PATHS) => `<svg class="ic" aria-hidden="true"><use href="#${id}"/></svg>`;

export const spriteIcons = {
  phone: (_s?: number) => ref('p'),
  whatsapp: (_s?: number) => ref('w'),
  mapPin: (_s?: number) => ref('m'),
  calendar: (_s?: number) => ref('c'),
  candle: (_s?: number) => ref('k'),
  mic: (_s?: number) => ref('v'),
  megaphone: (_s?: number) => ref('g'),
  amen: (_s?: number) => ref('a')
};

export const icons = {
  phone: (s = 16) => base(s, PATHS.p),
  whatsapp: (s = 16) => base(s, PATHS.w),
  mapPin: (s = 16) => base(s, PATHS.m),
  calendar: (s = 16) => base(s, PATHS.c),
  candle: (s = 16) => base(s, PATHS.k),
  mic: (s = 16) => base(s, PATHS.v),
  megaphone: (s = 16) => base(s, PATHS.g),
  sanctuary: (s = 22) =>
    base(s, '<path d="M12 3v4M10 5h4M5 21V11l7-4 7 4v10M9 21v-5a3 3 0 0 1 6 0v5M3 21h18"/>'),
  community: (s = 22) =>
    base(
      s,
      '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>'
    ),
  amen: (s = 14) => base(s, PATHS.a)
};
