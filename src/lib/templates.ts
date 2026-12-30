import type {
  ChurchNotice,
  ChurchRecord,
  PrayerCandle,
  TemplateId
} from '../types';
import {
  getLocaleBundle,
  PREVIEW_NOTICE_TEXT,
  resolveLocale,
  t,
  tp,
  type MessageKey,
  type PluralBaseKey,
  type PreviewOptions,
  type TranslationVars
} from '../i18n';
import {
  cleanTelHref,
  escapeHtml,
  formatLastUpdated,
  parseServices,
  sanitizeUrl
} from './lite-detect';
import { formatGivingAmount, resolveChurchGiving } from './giving';
import { compactHtml, minifyCss } from './minify';
import { renderOurFatherLiteSection, type OurFatherViewState } from './our-father';
import { parseFirstVisitConfig } from './playbrand-signature';
import { isProtectedLocationHidden } from './safety';

export { buildStandaloneChurchHtml, renderChurchModernHtml } from './modern-template';

const DISPLAY_FONT = "'Iowan Old Style','Palatino Linotype',Palatino,'Book Antiqua',Georgia,serif";
const SANS_FONT = "system-ui,-apple-system,'Segoe UI',Roboto,sans-serif";

const LITE_CSS = minifyCss(`
body{font:15px/1.4 sans-serif;margin:8px}
h1{font-size:19px;margin:0}
h2{font-size:14px;margin:8px 0 3px}
p,ul{margin:4px 0}
ul{padding-left:18px}
input{width:95%}
.in{display:inline}
.box{border:1px solid #000;background:#fff8dc;padding:6px;margin:6px 0}
.btn{padding:3px 7px;border:1px solid #000;background:#eee;color:#000;text-decoration:none;font-weight:700}
.sm,.foot{font-size:12px}
`);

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
    muted: '#655e57'
  },
  'classic-sanctuary': {
    pageBg: '#f8f7f3',
    cardBg: '#ffffff',
    cardBorder: '#e3dfd4',
    accent: '#1b365d',
    accentSoft: '#eaf0f7',
    ink: '#121620',
    muted: '#565e6d'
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
 * ULTRA-LITE OLD NOKIA / OPERA MINI VIEW (<= 4 KB, 0 KB JS, 0 images, 0 external fonts).
 * Includes Monthly Village Noticeboard, Last Updated stamp, Our Father, and 0-JS Prayer Candle + Amen forms.
 */
export function renderChurchLiteHtml(
  church: ChurchRecord,
  canonicalUrl: string,
  candles: PrayerCandle[] = [],
  candleJustLit = false,
  notices: ChurchNotice[] = [],
  customBlocks: Array<{ title: string; badge?: string; body: string }> = [],
  ourFather?: OurFatherViewState,
  locale = 'en',
  preview?: boolean | PreviewOptions
): string {
  const allowPreview = typeof preview === 'boolean' ? preview : Boolean(preview?.allowPreview);
  const opts = allowPreview ? { allowPreview: true } : undefined;
  const loc = resolveLocale(locale, opts);
  const bundle = getLocaleBundle(loc, opts);
  const th = (key: MessageKey, vars?: TranslationVars) => escapeHtml(t(loc, key, vars, opts));
  const tph = (base: PluralBaseKey, count: number, vars?: TranslationVars) =>
    escapeHtml(tp(loc, base, count, vars, opts));
  const langSuffix = `${loc !== 'en' ? `&lang=${encodeURIComponent(loc)}` : ''}${allowPreview && loc !== 'en' ? '&preview=1' : ''}`;
  const hideLocation = isProtectedLocationHidden(church);

  const services = parseServices(church.services_json);
  const telHref = hideLocation ? '' : cleanTelHref(church.phone);
  const liveUrl = sanitizeUrl(church.livestream_url);
  const updatedText = formatLastUpdated(church.updated_at);
  const ourFatherHtml = renderOurFatherLiteSection(
    church,
    ourFather || { total: 0, justPrayed: false, globeUrl: '' },
    loc,
    opts
  );

  const servicesHtml =
    services.length > 0
      ? services.map((s) => `<li><b>${escapeHtml(s.day)}:</b> ${escapeHtml(s.time)}</li>`).join('')
      : `<li>${th('lite.servicesPending')}</li>`;

  const noticesHtml =
    notices.length > 0
      ? `<hr><h2>${th('lite.noticesHeading')}</h2><ul>${notices
          .slice(0, 2)
          .map(
            (n) =>
              `<li><b>${escapeHtml(n.title)}</b>${n.event_date ? ` (${escapeHtml(n.event_date)})` : ''}${n.body ? `<br>${escapeHtml(n.body)}` : ''}</li>`
          )
          .join('')}</ul><p><a href="/c/${escapeHtml(church.slug)}/notices?lite=1${escapeHtml(langSuffix)}">${th('lite.viewAllNotices')}</a></p>`
      : '';

  const giving = resolveChurchGiving(church, loc, opts);
  const projectTitle = (church.project_title || '').trim();
  const projectGoal = Number(church.project_goal || 0);
  const projectRaised = Number(church.project_raised || 0);
  const projectPct = projectGoal > 0 ? Math.min(100, Math.round((projectRaised / projectGoal) * 100)) : 0;
  const fmtAmt = (n: number) => formatGivingAmount(n, giving.currencyCode, loc, giving.countryAlpha2);
  const projectLine = projectTitle
    ? `<p><b>${th('lite.projectLabel')}</b> ${escapeHtml(projectTitle)}${projectGoal > 0 ? ` (${projectPct}% — ${escapeHtml(fmtAmt(projectRaised))} / ${escapeHtml(fmtAmt(projectGoal))})` : ''}${church.project_note ? `<br>${escapeHtml(church.project_note)}` : ''}</p>`
    : '';
  const upiLiteLink = giving.upiUri
    ? `<p><a class="btn" href="${escapeHtml(giving.upiUri)}">${th('giving.openUpiApp')}</a></p>`
    : '';

  const givingHtml =
    church.show_giving && (church.mpesa_paybill || church.mpesa_account || projectTitle)
      ? `<hr><h2 id="giving">${th('lite.givingHeading', { method: giving.methodLabel.toUpperCase() })}</h2>${projectLine}${church.mpesa_paybill || church.mpesa_account ? `<p>${escapeHtml(giving.primaryLabel)}: <b>${escapeHtml(church.mpesa_paybill || '-')}</b><br>${escapeHtml(giving.accountLabel)}: <b>${escapeHtml(church.mpesa_account || '-')}</b></p>` : ''}${upiLiteLink}`
      : '';

  const liveHtml =
    church.show_livestream && liveUrl
      ? `<hr><h2>${th('lite.watchHeading')}</h2><p><a href="${escapeHtml(liveUrl)}">${th('lite.openLivestream')}</a></p>`
      : '';

  const candlesHtml = church.show_candles
    ? `<hr><h2>${th('lite.candleHeading')}</h2>
${candleJustLit ? `<div class="box"><b>${th('lite.candleLitBanner')}</b></div>` : ''}
<p>${tph('lite.candlesBurning', candles.length, { church: church.name })}</p>
<form method="POST" action="/c/${escapeHtml(church.slug)}/candle?lite=1">
<p>${th('lite.firstNameLabel')}<br><input name="first_name" maxlength="40"><br>
${th('lite.shortPrayerLabel')}<br><input name="intention" maxlength="120"><br>
<button class="btn">${th('lite.lightCandleBtn')}</button></p>
</form>
${
  candles.length > 0
    ? `<ul>${candles
        .slice(0, 2)
        .map(
          (c) =>
            `<li><b>${escapeHtml(c.first_name || t(loc, 'common.anonymous', undefined, opts))}</b>${c.intention ? `: ${escapeHtml(c.intention)}` : ` ${th('lite.litACandle')}`} <form class="in" method="POST" action="/c/${escapeHtml(church.slug)}/candle/${escapeHtml(c.id)}/amen?lite=1"><button class="sm">${th('lite.amenCount', { n: c.amen_count || 0 })}</button></form></li>`
        )
        .join('')}</ul>`
    : ''
}`
    : '';

  const dirAttr = bundle.dir === 'rtl' ? ' dir="rtl"' : '';
  const draftHtml =
    church.status === 'draft' ? `<p class="foot"><i>${th('draft.unclaimedNotice')}</i></p>` : '';
  const previewHtml =
    bundle.review === 'needs-review'
      ? `<p class="foot"><i>${escapeHtml(PREVIEW_NOTICE_TEXT)}</i></p>`
      : '';
  const locationText = hideLocation
    ? `${church.city}, ${church.country}`
    : church.directions || church.area || `${church.city}, ${church.country}`;

  return compactHtml(`<!DOCTYPE html>
<html lang="${escapeHtml(bundle.code)}"${dirAttr}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${robotsMeta(church)}
<title>${escapeHtml(church.name)} - ${escapeHtml(church.city)}</title>
<style>${LITE_CSS}</style>
</head>
<body>
${draftHtml}
${previewHtml}
${church.church_season && church.church_season !== 'normal' ? `<div class="box"><b>${th('lite.seasonBanner', { season: church.church_season.toUpperCase() })}</b></div>` : ''}
${church.local_greeting ? `<p><b>${escapeHtml(church.local_greeting)}</b></p>` : ''}
<h1>${escapeHtml(church.name)}</h1>
<p>${escapeHtml(church.denomination ? `${church.denomination} - ` : '')}${escapeHtml(church.city)}, ${escapeHtml(church.country)} (${th('lite.metaStamp', { date: updatedText })})</p>
${church.announcement ? `<div class="box"><b>${th('lite.thisWeek')}</b><br>${escapeHtml(church.announcement)}</div>` : ''}
${noticesHtml}
${customBlocks.length > 0 ? customBlocks.slice(0, 4).map((b) => `<hr><h2>${escapeHtml(b.title)}</h2><p>${escapeHtml(b.body)}</p>`).join('') : ''}
<h2>${th('lite.servicesHeading')}</h2>
<ul>${servicesHtml}</ul>
${(() => {
  const arrival = parseFirstVisitConfig(church.first_visit_json).arrival;
  return arrival ? `<p>${escapeHtml(arrival.slice(0, 110))}</p>` : '';
})()}
<h2>${th('lite.findUsHeading')}</h2>
<p>${escapeHtml(locationText)}</p>
${telHref ? `<h2>${th('lite.callHeading')}</h2><p><a class="btn" href="tel:${escapeHtml(telHref)}">${th('lite.callBtn', { phone: church.phone })}</a></p>` : ''}
${ourFatherHtml}
${candlesHtml}
${givingHtml}
${liveHtml}
<hr>
<p class="foot">${th('lite.imagesSkipped')}<br>
<a href="?lite=0${escapeHtml(langSuffix)}">${th('lite.fullView')}</a> | <a href="/c/${escapeHtml(church.slug)}/resources">${th('common.hymnsLessons')}</a> | <a href="/c/${escapeHtml(church.slug)}/poster">${th('common.printPoster')}</a> | <a href="/manage/${escapeHtml(church.slug)}">${th('common.pastorLogin')}</a></p>
</body>
</html>`);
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
    return compactHtml(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${robotsMeta(church)}<title>Monthly Notices - ${escapeHtml(church.name)}</title><style>body{font:15px/1.45 sans-serif;margin:10px}.item{border-bottom:1px solid #999;padding:8px 0}.dt{font-size:12px;color:#444}</style></head><body><h1>${escapeHtml(church.name)} — Monthly Notices</h1><p><a href="/c/${escapeHtml(church.slug)}?lite=1">&larr; Back to Church Page</a></p>${itemsHtml}</body></html>`);
  }

  const p = getPalette(church);
  const css = minifyCss(`
    *{box-sizing:border-box}
    body{margin:0;font-family:${SANS_FONT};background:${p.pageBg};color:${p.ink};line-height:1.6}
    .wrap{max-width:740px;margin:0 auto;padding:36px 20px 64px}
    .back{display:inline-block;margin-bottom:18px;font-size:13px;font-weight:700;color:${p.accent};text-decoration:none}
    h1{margin:0 0 6px;font-family:${DISPLAY_FONT};font-size:38px;font-weight:600;line-height:1.08}
    .sub{margin:0 0 26px;font-size:14px;color:${p.muted}}
    .item{background:${p.cardBg};border:1px solid ${p.cardBorder};border-radius:16px;padding:20px 22px;margin-bottom:14px}
    .item-head{display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:15.5px}
    .dt{font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;background:${p.accentSoft};color:${p.accent};white-space:nowrap}
    .item p{margin:8px 0 0;font-size:14px;color:${p.muted}}
  `);
  return compactHtml(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${robotsMeta(church)}<title>Monthly Notices — ${escapeHtml(church.name)}</title><style>${css}</style></head><body><main class="wrap"><a class="back" href="/c/${escapeHtml(church.slug)}">&larr; Back to ${escapeHtml(church.name)}</a><h1>Monthly Village Noticeboard</h1><p class="sub">${escapeHtml(church.city)}, ${escapeHtml(church.country)} · Updated ${escapeHtml(formatLastUpdated(church.updated_at))}</p>${itemsHtml}</main></body></html>`);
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
body{margin:0;padding:24px;font-family:${SANS_FONT};background:#f3f4f6;color:#000}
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
      ${(() => {
        const giving = resolveChurchGiving(church);
        return church.show_giving && (church.mpesa_paybill || church.mpesa_account)
          ? `<div><strong>${escapeHtml(giving.methodLabel)}:</strong> ${escapeHtml(giving.primaryLabel)} ${escapeHtml(church.mpesa_paybill || '-')} &middot; ${escapeHtml(giving.accountLabel)} ${escapeHtml(church.mpesa_account || '-')}</div>`
          : '';
      })()}
      ${church.short_code > 0 ? `<div style="margin-top:4px;font-family:monospace;font-size:15px"><strong>Short Phone / Old Nokia Link:</strong> ${escapeHtml(publicUrl.replace(/\/c\/.*$/, `/${church.short_code}`))}</div>` : ''}
      <div style="margin-top:4px;font-family:monospace"><strong>Full Website:</strong> ${escapeHtml(publicUrl)}</div>
    </div>
    <img src="/c/${escapeHtml(church.slug)}/qr.svg" width="84" height="84" alt="Scan to open church website" style="border:1px solid #000">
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
<style>
*{box-sizing:border-box}
body{margin:0;font-family:${SANS_FONT};background:#fbfaf7;color:#171513;line-height:1.6}
.container{width:min(1160px,calc(100% - 40px));margin:0 auto}
.site-header{background:rgba(251,250,247,.9);backdrop-filter:blur(14px);border-bottom:1px solid rgba(23,21,19,.09);position:sticky;top:0;z-index:20}
.header-inner{min-height:72px;display:flex;align-items:center;justify-content:space-between;gap:16px}
.brand{display:inline-flex;align-items:center;gap:12px;text-decoration:none;color:#171513}
.brand-bar{width:3px;height:30px;border-radius:3px;background:linear-gradient(180deg,#b5893e,#8c4427)}
.brand-title{font-family:${DISPLAY_FONT};font-size:24px;font-weight:600;letter-spacing:-.01em}
.hero{padding:64px 0 56px;border-bottom:1px solid rgba(23,21,19,.09)}
.eyebrow{display:inline-flex;align-items:center;gap:12px;font-size:11.5px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#7a5415;margin-bottom:14px}
.eyebrow::before{content:'';width:26px;height:1px;background:#b5893e}
.hero h1{margin:0 0 16px;font-family:${DISPLAY_FONT};font-size:clamp(38px,5vw,58px);font-weight:600;line-height:1.05;letter-spacing:-.02em;max-width:780px}
.hero h1 em{font-style:italic;color:#8c4427;font-weight:500}
.hero p{margin:0 0 28px;color:#49433d;font-size:16.5px;max-width:680px;line-height:1.7}
.hero-actions{display:flex;flex-wrap:wrap;gap:12px}
.btn{display:inline-flex;align-items:center;gap:8px;padding:12px 22px;border-radius:999px;font-weight:600;font-size:14px;text-decoration:none;transition:transform .2s}
.btn:hover{transform:translateY(-1px)}
.btn-primary{background:#8c4427;color:#fff}
.btn-outline{background:#fff;color:#171513;border:1px solid rgba(23,21,19,.18)}
.section{padding:56px 0 80px;background:#f4efe6}
.sec-label{font-size:11.5px;font-weight:700;letter-spacing:.15em;text-transform:uppercase;color:#655e57;margin:0 0 22px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:20px}
.card{background:#fff;border:1px solid rgba(23,21,19,.09);border-top:3px solid #b5893e;border-radius:18px;padding:24px;display:flex;flex-direction:column;gap:16px;box-shadow:0 10px 28px rgba(15,15,15,.04)}
.row-top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
.card-num{display:block;font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#7a5415;margin-bottom:4px}
h3{margin:0 0 4px;font-family:${DISPLAY_FONT};font-size:25px;font-weight:600;line-height:1.12}
.meta{font-size:13px;color:#655e57}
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
