import type {
  ChurchNotice,
  ChurchRecord,
  PrayerCandle,
  TemplateId
} from '../types';
import {
  cleanTelHref,
  escapeHtml,
  formatLastUpdated,
  parseServices,
  sanitizeUrl
} from './lite-detect';
import { renderOurFatherLiteSection, type OurFatherViewState } from './our-father';

export { renderChurchModernHtml } from './modern-template';

interface ThemePalette {
  pageBg: string;
  cardBg: string;
  cardBorder: string;
  accent: string;
  accentSoft: string;
  ink: string;
  muted: string;
}

const TEMPLATES: Record<TemplateId, ThemePalette> = {
  'warm-community': {
    pageBg: '#fbfaf7',
    cardBg: '#ffffff',
    cardBorder: '#e8e2d8',
    accent: '#8c4427',
    accentSoft: '#f9ede6',
    ink: '#171513',
    muted: '#6c655d'
  },
  'classic-sanctuary': {
    pageBg: '#f8f7f3',
    cardBg: '#ffffff',
    cardBorder: '#e3dfd4',
    accent: '#1b365d',
    accentSoft: '#eaf0f7',
    ink: '#121620',
    muted: '#5d6574'
  },
  'modern-worship': {
    pageBg: '#0b1210',
    cardBg: '#111c18',
    cardBorder: '#1f332c',
    accent: '#10b981',
    accentSoft: 'rgba(16, 185, 129, 0.14)',
    ink: '#f3f7f4',
    muted: '#95aca0'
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
 * ULTRA-LITE OLD NOKIA / OPERA MINI VIEW (~4 KB, 0 KB JS, 0 images).
 * Includes Monthly Village Noticeboard, Last Updated stamp, and 0-JS Prayer Candle + Amen forms.
 */
export function renderChurchLiteHtml(
  church: ChurchRecord,
  canonicalUrl: string,
  candles: PrayerCandle[] = [],
  candleJustLit = false,
  notices: ChurchNotice[] = [],
  customBlocks: Array<{ title: string; badge?: string; body: string }> = [],
  ourFather?: OurFatherViewState
): string {
  const services = parseServices(church.services_json);
  const telHref = cleanTelHref(church.phone);
  const liveUrl = sanitizeUrl(church.livestream_url);
  const updatedText = formatLastUpdated(church.updated_at);
  const ourFatherHtml = renderOurFatherLiteSection(church, ourFather || { total: 0, justPrayed: false, globeUrl: '' });

  const servicesHtml =
    services.length > 0
      ? services.map((s) => `<li><b>${escapeHtml(s.day)}:</b> ${escapeHtml(s.time)}</li>`).join('')
      : '<li>Service times will be confirmed by the pastor soon.</li>';

  const noticesHtml =
    notices.length > 0
      ? `<hr><h2>MONTHLY VILLAGE NOTICEBOARD</h2><ul>${notices
          .slice(0, 6)
          .map(
            (n) =>
              `<li><b>${escapeHtml(n.title)}</b>${n.event_date ? ` (${escapeHtml(n.event_date)})` : ''}${n.body ? `<br>${escapeHtml(n.body)}` : ''}</li>`
          )
          .join('')}</ul><p><a href="/c/${escapeHtml(church.slug)}/notices?lite=1">View All Monthly Notices</a></p>`
      : '';

  const mobileMoneyLabel = (church.mobile_money_label || 'Mobile Money').toUpperCase();
  const currencyCode = church.currency_code || 'KES';
  const projectTitle = (church.project_title || '').trim();
  const projectGoal = Number(church.project_goal || 0);
  const projectRaised = Number(church.project_raised || 0);
  const projectPct = projectGoal > 0 ? Math.min(100, Math.round((projectRaised / projectGoal) * 100)) : 0;
  const projectLine = projectTitle
    ? `<p><b>PROJECT:</b> ${escapeHtml(projectTitle)}${projectGoal > 0 ? ` (${projectPct}% — ${escapeHtml(currencyCode)} ${projectRaised.toLocaleString('en-US')} / ${projectGoal.toLocaleString('en-US')})` : ''}${church.project_note ? `<br>${escapeHtml(church.project_note)}` : ''}</p>`
    : '';

  const givingHtml =
    church.show_giving && (church.mpesa_paybill || church.mpesa_account || projectTitle)
      ? `<hr><h2>GIVING (${escapeHtml(mobileMoneyLabel)})</h2>${projectLine}${church.mpesa_paybill || church.mpesa_account ? `<p>Paybill/Number: <b>${escapeHtml(church.mpesa_paybill || '-')}</b><br>Account: <b>${escapeHtml(church.mpesa_account || '-')}</b></p>` : ''}`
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
            `<li><b>${escapeHtml(c.first_name || 'Anonymous')}</b>${c.intention ? `: ${escapeHtml(c.intention)}` : ' lit a candle'} <form method="POST" action="/c/${escapeHtml(church.slug)}/candle/${escapeHtml(c.id)}/amen?lite=1" style="display:inline"><button type="submit" class="sm">Amen (${c.amen_count || 0})</button></form></li>`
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
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23141311'/%3E%3Cpath d='M16 6v20M10 12h12' stroke='%23d4a853' stroke-width='2.6' stroke-linecap='round'/%3E%3C/svg%3E">
<style>body{font-family:sans-serif;background:#fff;color:#000;margin:10px;line-height:1.45;font-size:15px}h1{font-size:19px;margin:0 0 4px}h2{font-size:14px;margin:12px 0 4px;text-transform:uppercase}p,ul{margin:4px 0 8px}ul{padding-left:18px}.box{border:1px solid #000;background:#fff8dc;padding:8px;margin:10px 0}.btn{display:inline-block;padding:6px 10px;border:1px solid #000;background:#eee;color:#000;text-decoration:none;font-weight:bold;margin:4px 4px 4px 0}.sm{font-size:12px;padding:1px 6px;border:1px solid #444;background:#f5f5f5}hr{border:0;border-top:1px solid #888;margin:12px 0}.foot{font-size:12px;color:#444}</style>
</head>
<body>
${church.church_season && church.church_season !== 'normal' ? `<div class="box"><b>SEASON: ${escapeHtml(church.church_season.toUpperCase())}</b></div>` : ''}
${church.local_greeting ? `<p><b>${escapeHtml(church.local_greeting)}</b></p>` : ''}
<h1>${escapeHtml(church.name)}</h1>
<p>${escapeHtml(church.denomination ? `${church.denomination} - ` : '')}${escapeHtml(church.city)}, ${escapeHtml(church.country)} (Lite View · Updated ${escapeHtml(updatedText)})</p>
${church.announcement ? `<div class="box"><b>THIS WEEK:</b><br>${escapeHtml(church.announcement)}</div>` : ''}
${noticesHtml}
${customBlocks.length > 0 ? customBlocks.slice(0, 6).map((b) => `<hr><h2>${escapeHtml(b.title)}</h2><p>${escapeHtml(b.body)}</p>`).join('') : ''}
<h2>SERVICE TIMES</h2>
<ul>${servicesHtml}</ul>
<h2>HOW TO FIND US</h2>
<p>${escapeHtml(church.directions || church.area || `${church.city}, ${church.country}`)}</p>
${telHref ? `<h2>CALL CHURCH</h2><p><a class="btn" href="tel:${escapeHtml(telHref)}">Call ${escapeHtml(church.phone)}</a></p>` : ''}
${ourFatherHtml}
${candlesHtml}
${givingHtml}
${liveHtml}
<hr>
<p class="foot">Images skipped to save mobile data.<br>
<a href="${escapeHtml(canonicalUrl)}?lite=0">Full Smartphone View</a> | <a href="/c/${escapeHtml(church.slug)}/resources">Hymns &amp; Lessons</a> | <a href="/c/${escapeHtml(church.slug)}/poster">Print A4 Poster</a> | <a href="/manage/${escapeHtml(church.slug)}">Pastor Login</a></p>
</body>
</html>`;
}

/**
 * MONTHLY VILLAGE NOTICEBOARD PAGE (/c/:slug/notices) — Works on both Modern & Old Nokia Lite.
 */
export function renderChurchNoticesHtml(
  church: ChurchRecord,
  notices: ChurchNotice[],
  lite: boolean
): string {
  const itemsHtml =
    notices.length > 0
      ? notices
          .map(
            (n) => `
          <article class="item">
            <div class="item-head">
              <strong>${escapeHtml(n.title)}</strong>
              ${n.event_date ? `<span class="dt">${escapeHtml(n.event_date)}</span>` : n.month_label ? `<span class="dt">${escapeHtml(n.month_label)}</span>` : ''}
            </div>
            ${n.body ? `<p>${escapeHtml(n.body)}</p>` : ''}
          </article>`
          )
          .join('')
      : '<p>No monthly notices have been posted yet. Check back soon or call the church.</p>';

  if (lite) {
    return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${robotsMeta(church)}<title>Monthly Notices - ${escapeHtml(church.name)}</title><style>body{font-family:sans-serif;margin:10px;font-size:15px;line-height:1.45}.item{border-bottom:1px solid #999;padding:8px 0}.dt{font-size:12px;color:#444}</style></head><body><h1>${escapeHtml(church.name)} — Monthly Notices</h1><p><a href="/c/${escapeHtml(church.slug)}?lite=1">&larr; Back to Church Page</a></p>${itemsHtml}</body></html>`;
  }

  const p = getPalette(church);
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${robotsMeta(church)}<title>Monthly Notices — ${escapeHtml(church.name)}</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap" rel="stylesheet"><style>*{box-sizing:border-box}body{margin:0;font-family:'Plus Jakarta Sans',system-ui,sans-serif;background:${p.pageBg};color:${p.ink};line-height:1.6}.wrap{max-width:740px;margin:0 auto;padding:36px 20px 64px}.back{display:inline-block;margin-bottom:18px;font-size:13px;font-weight:700;color:${p.accent};text-decoration:none}h1{margin:0 0 6px;font-family:'Cormorant Garamond',Georgia,serif;font-size:38px;font-weight:600;line-height:1.08}.sub{margin:0 0 26px;font-size:14px;color:${p.muted}}.item{background:${p.cardBg};border:1px solid ${p.cardBorder};border-radius:16px;padding:20px 22px;margin-bottom:14px}.item-head{display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:15.5px}.dt{font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;background:${p.accentSoft};color:${p.accent};white-space:nowrap}.item p{margin:8px 0 0;font-size:14px;color:${p.muted}}</style></head><body><main class="wrap"><a class="back" href="/c/${escapeHtml(church.slug)}">&larr; Back to ${escapeHtml(church.name)}</a><h1>Monthly Village Noticeboard</h1><p class="sub">${escapeHtml(church.city)}, ${escapeHtml(church.country)} · Updated ${escapeHtml(formatLastUpdated(church.updated_at))}</p>${itemsHtml}</main></body></html>`;
}

/**
 * PRINTABLE A4 GATE POSTER — Ink-friendly black & white with Service Times + Monthly Notices.
 */
export function renderChurchPosterHtml(
  church: ChurchRecord,
  publicUrl: string,
  notices: ChurchNotice[] = []
): string {
  const services = parseServices(church.services_json);
  const servicesHtml =
    services.length > 0
      ? services.map((s) => `<li><span>${escapeHtml(s.day)}</span><strong>${escapeHtml(s.time)}</strong></li>`).join('')
      : '<li><span>Sunday Worship</span><strong>Ask Pastor / Check Noticeboard</strong></li>';

  const monthlyHtml =
    notices.length > 0
      ? `<div class="box"><h2>Monthly Village Notices</h2><ul>${notices
          .slice(0, 4)
          .map(
            (n) =>
              `<li style="display:block;padding:4px 0"><strong>${escapeHtml(n.title)}</strong>${n.event_date ? ` (${escapeHtml(n.event_date)})` : ''}${n.body ? ` — ${escapeHtml(n.body)}` : ''}</li>`
          )
          .join('')}</ul></div>`
      : '';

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
.sheet{max-width:720px;margin:0 auto;background:#fff;border:3px solid #000;padding:36px;display:flex;flex-direction:column;gap:20px}
.head{text-align:center;border-bottom:4px solid #000;padding-bottom:16px}
.head small{font-size:13px;font-weight:800;letter-spacing:.2em;text-transform:uppercase}
.head h1{margin:6px 0 4px;font-size:34px;line-height:1.1;text-transform:uppercase}
.head p{margin:0;font-size:16px;font-weight:600}
.box{border:2px solid #000;padding:14px 16px}
.box h2{margin:0 0 6px;font-size:13px;letter-spacing:.1em;text-transform:uppercase}
.box p{margin:0;font-size:16px;font-weight:600;line-height:1.4}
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
  ${monthlyHtml}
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
      ${church.short_code > 0 ? `<div style="margin-top:4px;font-family:monospace;font-size:15px"><strong>Short Phone / Old Nokia Link:</strong> ${escapeHtml(publicUrl.replace(/\/c\/.*$/, `/${church.short_code}`))}</div>` : ''}
      <div style="margin-top:4px;font-family:monospace"><strong>Full Website:</strong> ${escapeHtml(publicUrl)}</div>
    </div>
  </div>
</article>
</body>
</html>`;
}

/**
 * HOME DIRECTORY PAGE — Architectural Danish editorial directory of pilot churches.
 */
export function renderDirectoryHomeHtml(churches: ChurchRecord[]): string {
  const rows = churches
    .map(
      (c, i) => `
      <article class="card">
        <div class="row-top">
          <div>
            <span class="card-num">0${i + 1} &middot; ${escapeHtml(c.template)}</span>
            <h3>${escapeHtml(c.name)}</h3>
            <div class="meta">${escapeHtml(c.area || `${c.city}, ${c.country}`)}${c.short_code > 0 ? ` &middot; Short URL <strong>/${c.short_code}</strong>` : ''}</div>
          </div>
          <span class="pill ${c.status === 'live' ? 'pill-live' : ''}">${c.status === 'live' ? 'LIVE' : 'DRAFT'}</span>
        </div>
        <div class="links">
          <a class="btn-sm btn-dark" href="/c/${escapeHtml(c.slug)}">Smartphone Site</a>
          <a class="btn-sm" href="${c.short_code > 0 ? `/${c.short_code}?lite=1` : `/c/${escapeHtml(c.slug)}?lite=1`}">Old Nokia${c.short_code > 0 ? ` (/${c.short_code})` : ''}</a>
          <a class="btn-sm" href="/c/${escapeHtml(c.slug)}/notices">Notices</a>
          <a class="btn-sm" href="/c/${escapeHtml(c.slug)}/poster">A4 Poster</a>
          <a class="btn-sm btn-accent" href="/manage/${escapeHtml(c.slug)}">Pastor Studio</a>
        </div>
      </article>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>OpenChurch Africa — Free Church Websites for Africa</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}
body{margin:0;font-family:'Plus Jakarta Sans',system-ui,sans-serif;background:#fbfaf7;color:#171513;line-height:1.6}
.container{width:min(1160px,calc(100% - 40px));margin:0 auto}
.site-header{background:rgba(251,250,247,.9);backdrop-filter:blur(14px);border-bottom:1px solid rgba(23,21,19,.09);position:sticky;top:0;z-index:20}
.header-inner{min-height:72px;display:flex;align-items:center;justify-content:space-between;gap:16px}
.brand{display:inline-flex;align-items:center;gap:12px;text-decoration:none;color:#171513}
.brand-bar{width:3px;height:30px;border-radius:3px;background:linear-gradient(180deg,#b5893e,#8c4427)}
.brand-title{font-family:'Cormorant Garamond',Georgia,serif;font-size:24px;font-weight:600;letter-spacing:-.01em}
.hero{padding:64px 0 56px;border-bottom:1px solid rgba(23,21,19,.09)}
.eyebrow{display:inline-flex;align-items:center;gap:12px;font-size:11.5px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#b5893e;margin-bottom:14px}
.eyebrow::before{content:'';width:26px;height:1px;background:#b5893e}
.hero h1{margin:0 0 16px;font-family:'Cormorant Garamond',Georgia,serif;font-size:clamp(38px,5vw,58px);font-weight:600;line-height:1.05;letter-spacing:-.02em;max-width:780px}
.hero h1 em{font-style:italic;color:#8c4427;font-weight:500}
.hero p{margin:0 0 28px;color:#49433d;font-size:16.5px;max-width:680px;line-height:1.7}
.hero-actions{display:flex;flex-wrap:wrap;gap:12px}
.btn{display:inline-flex;align-items:center;gap:8px;padding:12px 22px;border-radius:999px;font-weight:600;font-size:14px;text-decoration:none;transition:transform .2s}
.btn:hover{transform:translateY(-1px)}
.btn-primary{background:#8c4427;color:#fff}
.btn-outline{background:#fff;color:#171513;border:1px solid rgba(23,21,19,.18)}
.section{padding:56px 0 80px;background:#f4efe6}
.sec-label{font-size:11.5px;font-weight:700;letter-spacing:.15em;text-transform:uppercase;color:#736c64;margin:0 0 22px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:20px}
.card{background:#fff;border:1px solid rgba(23,21,19,.09);border-top:3px solid #b5893e;border-radius:18px;padding:24px;display:flex;flex-direction:column;gap:16px;box-shadow:0 10px 28px rgba(15,15,15,.04)}
.row-top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
.card-num{display:block;font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#b5893e;margin-bottom:4px}
h3{margin:0 0 4px;font-family:'Cormorant Garamond',Georgia,serif;font-size:25px;font-weight:600;line-height:1.12}
.meta{font-size:13px;color:#6c655d}
.pill{font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;background:#f3f1ec;color:#5d574f}
.pill-live{background:#dcfce7;color:#166534}
.links{display:flex;flex-wrap:wrap;gap:8px}
.btn-sm{font-size:12.5px;font-weight:600;padding:8px 13px;border-radius:999px;text-decoration:none;border:1px solid rgba(23,21,19,.16);color:#171513;background:#fff}
.btn-dark{background:#171513;color:#fff;border-color:#171513}
.btn-accent{background:#8c4427;color:#fff;border-color:#8c4427}
@media(max-width:640px){.container{width:calc(100% - 28px)}.grid{grid-template-columns:1fr}}
</style>
</head>
<body>
<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href="/">
      <span class="brand-bar" aria-hidden="true"></span>
      <span class="brand-title">OpenChurch Africa</span>
    </a>
    <div class="hero-actions">
      <a class="btn btn-outline" href="/admin" style="padding:9px 16px;font-size:13px">Give-Away CRM</a>
      <a class="btn btn-primary" href="/new" style="padding:9px 18px;font-size:13px">Claim Free Website</a>
    </div>
  </div>
</header>
<section class="hero">
  <div class="container">
    <div class="eyebrow">100% Free Community Craft &middot; Zero Ads</div>
    <h1>Architectural websites for <em>every church</em> across Africa.</h1>
    <p>Fast, dignified, world-class websites for English-speaking churches that do not have one yet. Every site works beautifully on modern smartphones and old Nokias (~4 KB), includes a Monthly Village Noticeboard, a dark obsidian Prayer Candle Sanctuary, 5-star Google Review engine, and a phone-first Pastor Voice &amp; Photo Studio.</p>
    <div class="hero-actions">
      <a class="btn btn-primary" href="/new">Claim a Free Church Website (2 Mins)</a>
      <a class="btn btn-outline" href="/admin">Open Give-Away Admin CRM</a>
    </div>
  </div>
</section>
<section class="section">
  <div class="container">
    <h2 class="sec-label">Pilot Churches &middot; Nakuru, Kenya (${churches.length})</h2>
    <div class="grid">${rows}</div>
  </div>
</section>
</body>
</html>`;
}
