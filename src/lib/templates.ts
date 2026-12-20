import type { ChurchPhoto, ChurchRecord, PrayerCandle, TemplateId } from '../types';
import {
  cleanTelHref,
  cleanWhatsAppHref,
  escapeHtml,
  parseServices,
  sanitizeUrl
} from './lite-detect';

interface ThemePalette {
  label: string;
  heroBg: string;
  pageBg: string;
  cardBg: string;
  cardBorder: string;
  accent: string;
  accentSoft: string;
  accentBorder: string;
  ink: string;
  muted: string;
  serifTitle: boolean;
}

const TEMPLATES: Record<TemplateId, ThemePalette> = {
  'warm-community': {
    label: 'Warm Community',
    heroBg: '#4a2315',
    pageBg: '#faf7f2',
    cardBg: '#ffffff',
    cardBorder: '#e7dfd5',
    accent: '#c2590a',
    accentSoft: '#fff3e0',
    accentBorder: '#f2cfa0',
    ink: '#1c1917',
    muted: '#57534e',
    serifTitle: false
  },
  'classic-sanctuary': {
    label: 'Classic Sanctuary',
    heroBg: '#162848',
    pageBg: '#f8f7f3',
    cardBg: '#ffffff',
    cardBorder: '#e2dfd7',
    accent: '#9c7328',
    accentSoft: '#f4efe3',
    accentBorder: '#d8caa8',
    ink: '#111827',
    muted: '#4b5563',
    serifTitle: true
  },
  'modern-worship': {
    label: 'Modern Worship & Youth',
    heroBg: '#0b4434',
    pageBg: '#f3f7f5',
    cardBg: '#ffffff',
    cardBorder: '#d6e4de',
    accent: '#059669',
    accentSoft: '#ecfdf5',
    accentBorder: '#a7f3d0',
    ink: '#0f172a',
    muted: '#475569',
    serifTitle: false
  }
};

function getPalette(church: ChurchRecord): ThemePalette {
  const base = TEMPLATES[church.template] || TEMPLATES['warm-community'];
  const customAccent = /^#[0-9a-fA-F]{6}$/.test(church.accent_color || '') ? church.accent_color : '';
  return customAccent ? { ...base, accent: customAccent } : base;
}

function robotsMeta(church: ChurchRecord): string {
  return church.status === 'live'
    ? '<meta name="robots" content="index, follow">'
    : '<meta name="robots" content="noindex, nofollow">';
}

/**
 * ULTRA-LITE OLD NOKIA / OPERA MINI VIEW (~11 KB, 0 KB JS, 0 images).
 * Renders cleanly on 240x320 keypad browsers and 2G connections.
 */
export function renderChurchLiteHtml(
  church: ChurchRecord,
  canonicalUrl: string,
  candles: PrayerCandle[] = [],
  candleJustLit = false
): string {
  const services = parseServices(church.services_json);
  const telHref = cleanTelHref(church.phone);
  const liveUrl = sanitizeUrl(church.livestream_url);

  const servicesHtml =
    services.length > 0
      ? services.map((s) => `<li><b>${escapeHtml(s.day)}:</b> ${escapeHtml(s.time)}</li>`).join('')
      : '<li>Service times will be confirmed by the pastor soon.</li>';

  const givingHtml =
    church.show_giving && (church.mpesa_paybill || church.mpesa_account)
      ? `<hr><h2>GIVING (MOBILE MONEY)</h2><p>Paybill/Till: <b>${escapeHtml(church.mpesa_paybill || '-')}</b><br>Account: <b>${escapeHtml(church.mpesa_account || '-')}</b></p>`
      : '';

  const liveHtml =
    church.show_livestream && liveUrl
      ? `<hr><h2>WATCH ONLINE</h2><p><a href="${escapeHtml(liveUrl)}">Open Church Livestream</a></p>`
      : '';

  const candlesHtml = church.show_candles
    ? `<hr><h2>LIGHT A FREE PRAYER CANDLE</h2>
${candleJustLit ? '<div class="box"><b>Your prayer candle is now lit. May peace be with you.</b></div>' : ''}
<p>${candles.length} candle(s) burning in prayer at ${escapeHtml(church.name)}.</p>
<form method="POST" action="/c/${escapeHtml(church.slug)}/candle?lite=1">
<p>First Name (optional):<br><input name="first_name" maxlength="40" style="width:95%"></p>
<p>Short Prayer (optional):<br><input name="intention" maxlength="120" style="width:95%"></p>
<p><button type="submit" class="btn">Light a Free Candle</button></p>
</form>
${
  candles.length > 0
    ? `<ul>${candles
        .slice(0, 5)
        .map(
          (c) =>
            `<li><b>${escapeHtml(c.first_name || 'Anonymous')}</b>${c.intention ? `: ${escapeHtml(c.intention)}` : ' lit a candle'}</li>`
        )
        .join('')}</ul>`
    : ''
}`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${robotsMeta(church)}
<title>${escapeHtml(church.name)} - ${escapeHtml(church.city)}</title>
<style>body{font-family:sans-serif;background:#fff;color:#000;margin:10px;line-height:1.45;font-size:15px}h1{font-size:19px;margin:0 0 4px}h2{font-size:14px;margin:12px 0 4px;text-transform:uppercase}p,ul{margin:4px 0 8px}ul{padding-left:18px}.box{border:1px solid #000;background:#fff8dc;padding:8px;margin:10px 0}.btn{display:inline-block;padding:6px 10px;border:1px solid #000;background:#eee;color:#000;text-decoration:none;font-weight:bold;margin:4px 4px 4px 0}hr{border:0;border-top:1px solid #888;margin:12px 0}.foot{font-size:12px;color:#444}</style>
</head>
<body>
<h1>${escapeHtml(church.name)}</h1>
<p>${escapeHtml(church.denomination ? `${church.denomination} - ` : '')}${escapeHtml(church.city)}, ${escapeHtml(church.country)} (Lite View)</p>
${church.announcement ? `<div class="box"><b>THIS WEEK:</b><br>${escapeHtml(church.announcement)}</div>` : ''}
<h2>SERVICE TIMES</h2>
<ul>${servicesHtml}</ul>
<h2>HOW TO FIND US</h2>
<p>${escapeHtml(church.directions || church.area || `${church.city}, ${church.country}`)}</p>
${telHref ? `<h2>CALL CHURCH</h2><p><a class="btn" href="tel:${escapeHtml(telHref)}">Call ${escapeHtml(church.phone)}</a></p>` : ''}
${candlesHtml}
${givingHtml}
${liveHtml}
<hr>
<p class="foot">Images skipped to save mobile data.<br>
<a href="${escapeHtml(canonicalUrl)}?lite=0">Full Smartphone View</a> | <a href="/c/${escapeHtml(church.slug)}/poster">Print A4 Poster</a> | <a href="/manage/${escapeHtml(church.slug)}">Pastor Update</a></p>
</body>
</html>`;
}

/**
 * MODERN SMARTPHONE VIEW (~35-45 KB, 0 external CDNs, inline CSS, compressed R2 photos).
 */
export function renderChurchModernHtml(
  church: ChurchRecord,
  photos: ChurchPhoto[],
  origin: string,
  candles: PrayerCandle[] = [],
  candleJustLit = false
): string {
  const p = getPalette(church);
  const services = parseServices(church.services_json);
  const telHref = cleanTelHref(church.phone);
  const waHref = cleanWhatsAppHref(church.whatsapp || church.phone, church.name);
  const liveUrl = sanitizeUrl(church.livestream_url);
  const mapsQuery = encodeURIComponent(`${church.name}, ${church.area || church.city}, ${church.country}`);
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;

  const galleryPhotos = photos.filter((ph) => ph.role === 'gallery');
  const heroUrl = church.hero_photo_key ? `/media/${encodeURIComponent(church.hero_photo_key)}` : '';
  const logoUrl = church.logo_photo_key ? `/media/${encodeURIComponent(church.logo_photo_key)}` : '';

  const servicesHtml =
    services.length > 0
      ? `<ul class="svc-list">${services
          .map(
            (s) =>
              `<li><span>${escapeHtml(s.day)}</span><strong>${escapeHtml(s.time)}</strong></li>`
          )
          .join('')}</ul>`
      : `<p class="muted">Service times will be confirmed by the pastor via the Pastor Update button.</p>`;

  const galleryHtml =
    galleryPhotos.length > 0
      ? `<div class="photo-grid">${galleryPhotos
          .map(
            (ph) => `
          <figure class="photo-card">
            <img src="/media/${encodeURIComponent(ph.r2_key)}" alt="${escapeHtml(ph.caption || church.name)}" loading="lazy" decoding="async">
            ${ph.caption ? `<figcaption>${escapeHtml(ph.caption)}</figcaption>` : ''}
          </figure>`
          )
          .join('')}</div>`
      : `<div class="photo-empty">
          <strong>Real Church Photos Only</strong>
          <p>Pastors can upload photos of the church building, choir, and Sunday fellowship directly from their phone in 1 tap—no generic stock photos.</p>
        </div>`;

  const givingHtml =
    church.show_giving && (church.mpesa_paybill || church.mpesa_account)
      ? `<section class="card giving-card">
          <div class="card-head">
            <h2>Tithes &amp; Offerings (Mobile Money)</h2>
          </div>
          <div class="mpesa-row">
            ${church.mpesa_paybill ? `<span>Paybill / Till: <strong>${escapeHtml(church.mpesa_paybill)}</strong></span>` : ''}
            ${church.mpesa_account ? `<span>Account: <strong>${escapeHtml(church.mpesa_account)}</strong></span>` : ''}
          </div>
        </section>`
      : '';

  const livestreamHtml =
    church.show_livestream && liveUrl
      ? `<section class="card">
          <div class="card-head"><h2>Watch Services Online</h2></div>
          <p class="muted">Join our worship service online if you are travelling or unable to attend in person.</p>
          <a class="btn-outline" href="${escapeHtml(liveUrl)}" target="_blank" rel="noopener noreferrer">Watch Livestream &rarr;</a>
        </section>`
      : '';

  const candleWallHtml = church.show_candles
    ? `<section id="prayer-candle" class="card candle-card">
        <div class="candle-top">
          <svg class="candle-svg" width="44" height="58" viewBox="0 0 44 58" aria-hidden="true">
            <ellipse class="flame-glow" cx="22" cy="14" rx="13" ry="13" fill="#f59e0b" opacity="0.22"/>
            <path class="flame" d="M22 4 C26 10, 27 16, 22 21 C17 16, 18 10, 22 4 Z" fill="#f59e0b"/>
            <path d="M22 10 C24 13, 24 17, 22 20 C20 17, 20 13, 22 10 Z" fill="#fef3c7"/>
            <rect x="21" y="21" width="2" height="4" fill="#44403c"/>
            <rect x="14" y="25" width="16" height="29" rx="4" fill="#fffbeb" stroke="#e7d7b9" stroke-width="1.5"/>
          </svg>
          <div>
            <h2>Light a Free Prayer Candle</h2>
            <p class="muted" style="margin-top:3px">Light a candle in prayer for free—anytime, from anywhere. <strong>${candles.length}</strong> ${candles.length === 1 ? 'candle' : 'candles'} burning in prayer.</p>
          </div>
        </div>
        ${candleJustLit ? `<div class="candle-lit-msg">🕯️ Your prayer candle is now lit. May peace and grace be with you.</div>` : ''}
        <form class="candle-form" method="POST" action="/c/${escapeHtml(church.slug)}/candle">
          <input type="text" name="first_name" maxlength="40" placeholder="Your first name (optional — leave blank for Anonymous)">
          <input type="text" name="intention" maxlength="120" placeholder="Short prayer intention (optional, e.g. Peace for my family)">
          <button type="submit" class="btn btn-primary" style="width:100%;border:0;cursor:pointer">🕯️ Light a Free Candle</button>
        </form>
        ${
          candles.length > 0
            ? `<ul class="candle-list">${candles
                .slice(0, 8)
                .map(
                  (c) =>
                    `<li><span class="c-icon">🕯️</span><span><strong>${escapeHtml(c.first_name || 'Anonymous')}</strong>${c.intention ? ` — ${escapeHtml(c.intention)}` : ' lit a prayer candle'}</span></li>`
                )
                .join('')}</ul>`
            : ''
        }
      </section>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${robotsMeta(church)}
<title>${escapeHtml(church.name)} — ${escapeHtml(church.city)}, ${escapeHtml(church.country)}</title>
<meta name="description" content="${escapeHtml(church.welcome_text || `${church.name} in ${church.city}, ${church.country}.`)}">
<style>
*{box-sizing:border-box}
body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:${p.pageBg};color:${p.ink};line-height:1.55;-webkit-font-smoothing:antialiased}
.wrap{max-width:680px;margin:0 auto;padding:0 16px 40px}
.hero{background:${p.heroBg};color:#fff;padding:28px 16px 32px;position:relative;overflow:hidden}
.hero-inner{max-width:680px;margin:0 auto}
.hero-cover{width:100%;max-height:240px;object-fit:cover;border-radius:16px;margin-bottom:16px;border:1px solid rgba(255,255,255,.18);display:block}
.badge-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:10px}
.badge{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.15);color:#fff}
.logo{width:52px;height:52px;border-radius:14px;object-fit:cover;background:#fff;border:2px solid rgba(255,255,255,.35);margin-bottom:10px;display:block}
h1{margin:0 0 8px;font-size:28px;line-height:1.2;${p.serifTitle ? 'font-family:Georgia,Cambria,serif;' : 'letter-spacing:-0.02em;'}}
.sub{margin:0 0 18px;font-size:15px;color:rgba(255,255,255,.88)}
.cta-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}
.btn{display:inline-flex;align-items:center;justify-content:center;padding:12px 16px;border-radius:12px;font-size:14px;font-weight:700;text-decoration:none;text-align:center}
.btn-primary{background:${p.accent};color:#fff}
.btn-wa{background:#15803d;color:#fff}
.btn-ghost{background:rgba(255,255,255,.14);color:#fff}
.btn-outline{display:inline-flex;align-items:center;padding:10px 14px;border-radius:10px;border:1px solid ${p.cardBorder};color:${p.accent};font-weight:700;font-size:13px;text-decoration:none;margin-top:8px}
.stack{margin-top:18px;display:flex;flex-direction:column;gap:14px}
.card{background:${p.cardBg};border:1px solid ${p.cardBorder};border-radius:16px;padding:18px}
.notice{background:${p.accentSoft};border:1px solid ${p.accentBorder};border-radius:16px;padding:16px 18px}
.notice-label{font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:${p.accent};margin-bottom:4px}
.notice p{margin:0;font-size:15px;font-weight:500}
.card-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}
h2{margin:0;font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:${p.muted}}
.link-sm{font-size:13px;font-weight:700;color:${p.accent};text-decoration:none}
.svc-list{list-style:none;padding:0;margin:0}
.svc-list li{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid ${p.cardBorder};font-size:14px}
.svc-list li:last-child{border-bottom:0;padding-bottom:0}
.svc-list strong{color:${p.accent};font-variant-numeric:tabular-nums}
.muted{color:${p.muted};font-size:14px;margin:0}
.photo-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:10px}
.photo-card{margin:0;border-radius:12px;overflow:hidden;border:1px solid ${p.cardBorder};background:#fff}
.photo-card img{width:100%;height:135px;object-fit:cover;display:block}
.photo-card figcaption{padding:7px 9px;font-size:12px;color:${p.muted}}
.photo-empty{border:1px dashed ${p.cardBorder};border-radius:12px;padding:16px;text-align:center;color:${p.muted};font-size:13px}
.photo-empty p{margin:6px 0 0}
.candle-card{background:linear-gradient(180deg,#fffdf7,#fff8eb);border-color:#f2dfb6}
.candle-top{display:flex;align-items:center;gap:14px;margin-bottom:12px}
.candle-svg{flex-shrink:0}
.flame{transform-origin:22px 20px;animation:flicker 2.4s ease-in-out infinite}
@keyframes flicker{0%,100%{transform:scale(1) rotate(-1deg)}50%{transform:scale(1.06,1.1) rotate(1.5deg)}}
@media(prefers-reduced-motion:reduce){.flame{animation:none}}
.candle-lit-msg{background:#fef3c7;border:1px solid #f59e0b;color:#78350f;border-radius:10px;padding:10px 12px;font-size:13px;font-weight:700;margin-bottom:10px}
.candle-form{display:flex;flex-direction:column;gap:8px}
.candle-form input{width:100%;padding:10px 12px;border-radius:10px;border:1px solid #e5d5b3;font-size:14px;background:#fff;color:${p.ink}}
.candle-list{list-style:none;padding:0;margin:12px 0 0;border-top:1px solid #f0e2c2}
.candle-list li{display:flex;gap:8px;padding:7px 0;border-bottom:1px solid #f5ebd4;font-size:13px;color:${p.ink}}
.candle-list li:last-child{border-bottom:0;padding-bottom:0}
.giving-card{background:#f0fdf4;border-color:#bbf7d0}
.mpesa-row{display:flex;flex-wrap:wrap;gap:14px;font-size:14px;font-family:ui-monospace,monospace;color:#14532d}
.footer{margin-top:24px;padding-top:16px;border-top:1px solid ${p.cardBorder};font-size:12px;color:${p.muted};display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px}
.footer a{color:${p.accent};text-decoration:none;font-weight:600}
</style>
</head>
<body>
<header class="hero">
  <div class="hero-inner">
    ${heroUrl ? `<img class="hero-cover" src="${heroUrl}" alt="${escapeHtml(church.name)}" decoding="async">` : ''}
    ${logoUrl ? `<img class="logo" src="${logoUrl}" alt="${escapeHtml(church.name)} logo">` : ''}
    <div class="badge-row">
      <span class="badge">${church.status === 'live' ? 'Official Church Page' : 'Free Draft Preview'}</span>
      <span class="badge">${escapeHtml(church.city)}, ${escapeHtml(church.country)}</span>
      ${church.denomination ? `<span class="badge">${escapeHtml(church.denomination)}</span>` : ''}
    </div>
    <h1>${escapeHtml(church.name)}</h1>
    <p class="sub">${escapeHtml(church.welcome_text || `Welcome to ${church.name} in ${church.city}, ${church.country}. Everyone is welcome.`)}</p>
    <div class="cta-row">
      ${telHref ? `<a class="btn btn-primary" href="tel:${escapeHtml(telHref)}">Call Church</a>` : ''}
      ${waHref ? `<a class="btn btn-wa" href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer">WhatsApp</a>` : ''}
      <a class="btn btn-ghost" href="${escapeHtml(mapsHref)}" target="_blank" rel="noopener noreferrer">Directions</a>
    </div>
  </div>
</header>

<main class="wrap">
  <div class="stack">
    ${
      church.announcement
        ? `<section class="notice">
            <div class="notice-label">This Week at Church</div>
            <p>${escapeHtml(church.announcement)}</p>
          </section>`
        : ''
    }

    <section class="card">
      <div class="card-head">
        <h2>Service Times</h2>
        <a class="link-sm" href="/c/${escapeHtml(church.slug)}/calendar.ics">+ Add to Calendar</a>
      </div>
      ${servicesHtml}
    </section>

    <section class="card">
      <div class="card-head">
        <h2>Our Church Community</h2>
      </div>
      ${galleryHtml}
    </section>

    ${candleWallHtml}

    <section class="card">
      <div class="card-head">
        <h2>How to Find Us</h2>
      </div>
      <p class="muted">${escapeHtml(church.directions || church.area || `${church.city}, ${church.country}`)}</p>
      ${church.phone ? `<p style="margin:10px 0 0;font-size:14px"><strong>Phone:</strong> <a class="link-sm" href="tel:${escapeHtml(telHref)}">${escapeHtml(church.phone)}</a></p>` : ''}
      <a class="btn-outline" href="${escapeHtml(mapsHref)}" target="_blank" rel="noopener noreferrer">Open in Google Maps &rarr;</a>
    </section>

    ${givingHtml}
    ${livestreamHtml}
  </div>

  <footer class="footer">
    <span>Free community site · No ads · Fast on 3G</span>
    <span>
      <a href="${escapeHtml(origin)}/c/${escapeHtml(church.slug)}?lite=1">Old Nokia / Lite View</a> &middot;
      <a href="/c/${escapeHtml(church.slug)}/poster">Print A4 Poster</a> &middot;
      <a href="/manage/${escapeHtml(church.slug)}">Pastor Update</a>
    </span>
  </footer>
</main>
</body>
</html>`;
}

/**
 * PRINTABLE A4 GATE POSTER — Ink-friendly black & white for non-internet members.
 */
export function renderChurchPosterHtml(church: ChurchRecord, publicUrl: string): string {
  const services = parseServices(church.services_json);
  const servicesHtml =
    services.length > 0
      ? services.map((s) => `<li><span>${escapeHtml(s.day)}</span><strong>${escapeHtml(s.time)}</strong></li>`).join('')
      : '<li><span>Sunday Worship</span><strong>Ask Pastor / Check Noticeboard</strong></li>';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Printable A4 Poster — ${escapeHtml(church.name)}</title>
<style>
*{box-sizing:border-box}
body{margin:0;padding:24px;font-family:system-ui,-apple-system,sans-serif;background:#f3f4f6;color:#000}
.bar{max-width:720px;margin:0 auto 16px;display:flex;justify-content:space-between;align-items:center;gap:12px}
.bar button,.bar a{padding:10px 16px;border-radius:10px;font-size:14px;font-weight:700;cursor:pointer;text-decoration:none}
.bar button{background:#000;color:#fff;border:0}
.bar a{background:#fff;color:#000;border:1px solid #000}
.sheet{max-width:720px;margin:0 auto;background:#fff;border:3px solid #000;padding:36px;display:flex;flex-direction:column;gap:22px}
.head{text-align:center;border-bottom:4px solid #000;padding-bottom:18px}
.head small{font-size:13px;font-weight:800;letter-spacing:.2em;text-transform:uppercase}
.head h1{margin:6px 0 4px;font-size:34px;line-height:1.1;text-transform:uppercase}
.head p{margin:0;font-size:16px;font-weight:600}
.box{border:2px solid #000;padding:16px}
.box h2{margin:0 0 6px;font-size:13px;letter-spacing:.1em;text-transform:uppercase}
.box p{margin:0;font-size:17px;font-weight:600;line-height:1.4}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:24px}
.col h2{margin:0 0 10px;font-size:13px;letter-spacing:.1em;text-transform:uppercase;border-bottom:2px solid #000;padding-bottom:4px}
ul{list-style:none;padding:0;margin:0}
li{display:flex;justify-content:space-between;padding:5px 0;font-size:15px}
.foot{border-top:2px solid #000;padding-top:16px;font-size:14px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px}
@media print{body{background:#fff;padding:0}.bar{display:none}.sheet{border:2px solid #000;max-width:none}}
@media(max-width:600px){.cols{grid-template-columns:1fr}.sheet{padding:20px}}
</style>
</head>
<body>
<div class="bar">
  <a href="/c/${escapeHtml(church.slug)}">&larr; Back to Website</a>
  <button onclick="window.print()">Print / Save A4 PDF</button>
</div>
<article class="sheet">
  <div class="head">
    <small>Welcome To</small>
    <h1>${escapeHtml(church.name)}</h1>
    <p>${escapeHtml(church.city)}, ${escapeHtml(church.country)} &middot; Everyone Welcome</p>
  </div>
  ${church.announcement ? `<div class="box"><h2>This Week's Announcement</h2><p>${escapeHtml(church.announcement)}</p></div>` : ''}
  <div class="cols">
    <div class="col">
      <h2>Service Times</h2>
      <ul>${servicesHtml}</ul>
    </div>
    <div class="col">
      <h2>How to Find Us</h2>
      <p style="margin:0 0 10px;font-size:15px;line-height:1.45">${escapeHtml(church.directions || church.area || `${church.city}, ${church.country}`)}</p>
      ${church.phone ? `<p style="margin:0;font-size:15px"><strong>Call Church:</strong> ${escapeHtml(church.phone)}</p>` : ''}
    </div>
  </div>
  <div class="foot">
    <div>
      ${church.show_giving && (church.mpesa_paybill || church.mpesa_account) ? `<div><strong>Mobile Money:</strong> Paybill ${escapeHtml(church.mpesa_paybill || '-')} &middot; Account ${escapeHtml(church.mpesa_account || '-')}</div>` : ''}
      <div style="margin-top:4px;font-family:monospace"><strong>Website (Smartphones &amp; Old Nokias):</strong> ${escapeHtml(publicUrl)}</div>
    </div>
  </div>
</article>
</body>
</html>`;
}

/**
 * HOME DIRECTORY PAGE — Lists pilot churches & lets any pastor request a free website.
 */
export function renderDirectoryHomeHtml(churches: ChurchRecord[]): string {
  const rows = churches
    .map(
      (c) => `
      <div class="card">
        <div class="row-top">
          <div>
            <h3>${escapeHtml(c.name)}</h3>
            <div class="meta">${escapeHtml(c.area || `${c.city}, ${c.country}`)} &middot; ${escapeHtml(c.template)}</div>
          </div>
          <span class="pill ${c.status === 'live' ? 'pill-live' : ''}">${c.status === 'live' ? 'LIVE' : 'DRAFT'}</span>
        </div>
        <div class="links">
          <a class="btn-sm btn-dark" href="/c/${escapeHtml(c.slug)}">Smartphone Site</a>
          <a class="btn-sm" href="/c/${escapeHtml(c.slug)}?lite=1">Old Nokia (11 KB)</a>
          <a class="btn-sm" href="/c/${escapeHtml(c.slug)}/poster">A4 Poster</a>
          <a class="btn-sm btn-accent" href="/manage/${escapeHtml(c.slug)}">Pastor Whisperflow Studio</a>
        </div>
      </div>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>OpenChurch Africa — Free Church Websites for Africa</title>
<style>
*{box-sizing:border-box}
body{margin:0;font-family:system-ui,-apple-system,sans-serif;background:#f8f7f4;color:#1c1917;line-height:1.5}
.wrap{max-width:960px;margin:0 auto;padding:28px 16px 56px}
.hero{background:#162848;color:#fff;border-radius:20px;padding:28px 24px;margin-bottom:24px}
.hero h1{margin:0 0 8px;font-size:28px;letter-spacing:-0.02em}
.hero p{margin:0;color:rgba(255,255,255,.88);font-size:15px;max-width:720px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:14px}
.card{background:#fff;border:1px solid #e5e2dc;border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:12px}
.row-top{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
h3{margin:0 0 4px;font-size:16px}
.meta{font-size:12px;color:#57534e}
.pill{font-size:11px;font-weight:800;padding:3px 8px;border-radius:999px;background:#f3f4f6;color:#4b5563}
.pill-live{background:#dcfce7;color:#166534}
.links{display:flex;flex-wrap:wrap;gap:6px}
.btn-sm{font-size:12px;font-weight:700;padding:7px 10px;border-radius:9px;text-decoration:none;border:1px solid #d6d3cd;color:#1c1917;background:#fff}
.btn-dark{background:#1c1917;color:#fff;border-color:#1c1917}
.btn-accent{background:#c2590a;color:#fff;border-color:#c2590a}
</style>
</head>
<body>
<div class="wrap">
  <header class="hero">
    <h1>OpenChurch Africa — Free Church Websites</h1>
    <p>100% free, ultra-fast websites for English-speaking churches across Africa that do not have one yet. Every site works on modern smartphones, old Nokias (~11 KB), and includes a phone-first Pastor Whisperflow Voice &amp; Photo Studio. No ads, no fees—if it blesses your church, you are warmly welcome to pray for Nicolai and his loved ones.</p>
  </header>
  <h2 style="font-size:14px;text-transform:uppercase;letter-spacing:.08em;color:#57534e;margin:0 0 12px">Nakuru, Kenya Pilot Churches (${churches.length})</h2>
  <div class="grid">${rows}</div>
</div>
</body>
</html>`;
}
