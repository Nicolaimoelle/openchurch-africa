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
import { listSafeWorldwideCountries } from './lead-import';
import { isProtectedLocationHidden } from './safety';

export { buildStandaloneChurchHtml, renderChurchModernHtml } from './modern-template';

const DISPLAY_FONT = "'Iowan Old Style','Palatino Linotype',Palatino,'Book Antiqua',Georgia,serif";
const SANS_FONT = "system-ui,-apple-system,'Segoe UI',Roboto,sans-serif";

const LITE_CSS = minifyCss(`
body{font:15px/1.4 sans-serif;max-width:620px;margin:12px auto;padding:0 12px}
h1{font-size:19px;margin:0}
h2{font-size:14px;margin:8px 0 3px}
p,ul{margin:4px 0}
ul{padding-left:18px}
input{width:96%;max-width:320px;padding:3px}
.in{display:inline}
.box,.btn{border:1px solid}
.box{background:#fff8dc;padding:6px;margin:6px 0}
.btn{padding:3px 7px;background:#eee;color:#000;text-decoration:none;font-weight:700}
.sm{font-size:12px}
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
  const topNotices = [
    church.status === 'draft' ? th('draft.unclaimedNotice') : '',
    bundle.review === 'needs-review' ? escapeHtml(PREVIEW_NOTICE_TEXT) : ''
  ].filter(Boolean);
  const topNoticeHtml = topNotices.length > 0 ? `<p class="sm"><i>${topNotices.join(' ')}</i></p>` : '';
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
${topNoticeHtml}
${church.church_season && church.church_season !== 'normal' ? `<div class="box"><b>${th('lite.seasonBanner', { season: church.church_season.toUpperCase() })}</b></div>` : ''}
${church.local_greeting ? `<p><b>${escapeHtml(church.local_greeting)}</b></p>` : ''}
<h1>${escapeHtml(church.name)}</h1>
<p>${escapeHtml(church.denomination ? `${church.denomination} - ` : '')}${escapeHtml(church.city)}, ${escapeHtml(church.country)} (${th('lite.metaStamp', { date: updatedText })})</p>
${(() => {
  const ann = (church.announcement || '').trim();
  const cleanAnn = /^draft\s+website\b/i.test(ann) ? '' : ann;
  return cleanAnn ? `<div class="box"><b>${th('lite.thisWeek')}</b><br>${escapeHtml(cleanAnn)}</div>` : '';
})()}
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
<p class="sm">${th('lite.imagesSkipped')}<br>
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
  ${(() => {
    const ann = (church.announcement || '').trim();
    const cleanAnn = /^draft\s+website\b/i.test(ann) ? '' : ann;
    return cleanAnn ? `<div class="box"><h2>This Week's Announcement</h2><p>${escapeHtml(cleanAnn)}</p></div>` : '';
  })()}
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
 * HOME DIRECTORY PAGE — Architectural Danish editorial worldwide home & 441,658-church self-serve finder.
 */
export function renderDirectoryHomeHtml(
  churches: ChurchRecord[],
  paternosterUrl = 'https://paternoster.nicolaimoelgaard.workers.dev'
): string {
  const leadsBase = (sanitizeUrl(paternosterUrl) || 'https://paternoster.nicolaimoelgaard.workers.dev').replace(
    /\/+$/,
    ''
  );
  const safeCountries = listSafeWorldwideCountries();
  const countryOptionsHtml = [
    `<option value="">Select country…</option>`,
    ...safeCountries.map(
      (c) => `<option value="${escapeHtml(c.country)}" data-a2="${escapeHtml(c.a2)}">${escapeHtml(c.country)}</option>`
    )
  ].join('');

  const quickCountries: Array<{ label: string; country: string; a2: string }> = [
    { label: 'Kenya', country: 'Kenya', a2: 'KE' },
    { label: 'Brazil', country: 'Brazil', a2: 'BR' },
    { label: 'United States', country: 'United States', a2: 'US' },
    { label: 'Philippines', country: 'Philippines', a2: 'PH' },
    { label: 'Mexico', country: 'Mexico', a2: 'MX' },
    { label: 'India', country: 'India', a2: 'IN' },
    { label: 'Ukraine', country: 'Ukraine', a2: 'UA' },
    { label: 'Romania', country: 'Romania', a2: 'RO' },
    { label: 'Denmark', country: 'Denmark', a2: 'DK' },
    { label: 'Nigeria', country: 'Nigeria', a2: 'NG' },
    { label: 'South Africa', country: 'South Africa', a2: 'ZA' },
    { label: 'Ghana', country: 'Ghana', a2: 'GH' }
  ];
  const quickChipsHtml = quickCountries
    .map(
      (q) =>
        `<button type="button" class="q-chip" data-country="${escapeHtml(q.country)}" data-a2="${escapeHtml(q.a2)}">${escapeHtml(q.label)}</button>`
    )
    .join('');

  const featuredChurches = [...churches]
    .sort((a, b) => Number(b.status === 'live') - Number(a.status === 'live'))
    .slice(0, 6);

  const rows = featuredChurches
    .map((c) => {
      const hideLoc = isProtectedLocationHidden(c);
      const metaLoc = hideLoc ? `${c.city}, ${c.country}` : c.area || `${c.city}, ${c.country}`;
      return `
      <article class="card">
        <div>
          <span class="card-kicker">${escapeHtml(c.country)}${c.denomination ? ` &middot; ${escapeHtml(c.denomination)}` : ''}</span>
          <h3>${escapeHtml(c.name)}</h3>
          <div class="meta">${escapeHtml(metaLoc)}</div>
        </div>
        <div class="links">
          <a class="btn-sm btn-dark" href="/c/${escapeHtml(c.slug)}">View Website</a>
          <a class="btn-sm" href="${c.short_code > 0 ? `/${c.short_code}?lite=1` : `/c/${escapeHtml(c.slug)}?lite=1`}">2G Nokia Lite</a>
          <a class="btn-sm" href="/c/${escapeHtml(c.slug)}/poster">A4 Gate Poster</a>
        </div>
      </article>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>OpenChurch — Free Websites for Every Church Without One (441,658 Churches Across 220 Countries)</title>
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><rect width='16' height='16' rx='4' fill='%23141311'/><path d='M8 3v10M5 6h6' stroke='%23d4a853' stroke-width='1.4'/></svg>">
<style>
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;font-family:${SANS_FONT};background:#fbfaf7;color:#171513;line-height:1.6;overflow-x:hidden}
.container{width:min(1160px,calc(100% - 40px));margin:0 auto}
.site-header{background:#fbfaf7;border-bottom:1px solid rgba(23,21,19,.1);position:sticky;top:0;z-index:40}
.header-inner{min-height:60px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:nowrap;padding:6px 0}
.brand{display:inline-flex;align-items:center;gap:10px;text-decoration:none;color:#171513;white-space:nowrap}
.brand-bar{width:3px;height:26px;border-radius:3px;background:linear-gradient(180deg,#b5893e,#8c4427)}
.brand-title{font-family:${DISPLAY_FONT};font-size:22px;font-weight:600;letter-spacing:-.01em}
.header-actions{display:flex;align-items:center;gap:14px;flex-wrap:nowrap}
.header-link{font-size:13.5px;font-weight:600;color:#49433d;text-decoration:none;white-space:nowrap}
.header-link:hover{color:#8c4427}
.hero{padding:48px 0 42px;border-bottom:1px solid rgba(23,21,19,.09)}
.eyebrow{display:inline-flex;align-items:center;gap:10px;font-size:11px;font-weight:700;letter-spacing:.15em;text-transform:uppercase;color:#7a5415;margin-bottom:12px}
.eyebrow::before{content:'';width:22px;height:1px;background:#b5893e}
.hero h1{margin:0 0 14px;font-family:${DISPLAY_FONT};font-size:clamp(30px,4.6vw,52px);font-weight:600;line-height:1.08;letter-spacing:-.02em;max-width:880px}
.hero h1 em{font-style:italic;color:#8c4427;font-weight:500}
.hero p{margin:0 0 22px;color:#49433d;font-size:16px;max-width:700px;line-height:1.62}
.hero-actions{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:11px 22px;border-radius:999px;font-weight:600;font-size:14px;text-decoration:none;white-space:nowrap;transition:transform .2s}
.btn:hover{transform:translateY(-1px)}
.btn-sm-pill{min-height:38px;padding:8px 16px;font-size:13px}
.btn-primary{background:#8c4427;color:#fff}
.btn-outline{background:#fff;color:#171513;border:1px solid rgba(23,21,19,.18)}
.finder-sec{padding:36px 0 44px;background:linear-gradient(180deg,#f7f2e8 0%,#efe8da 100%);border-bottom:1px solid rgba(23,21,19,.09);scroll-margin-top:64px}
.finder-box{background:#fff;border:1px solid rgba(23,21,19,.12);border-top:4px solid #8c4427;border-radius:22px;padding:26px;box-shadow:0 16px 40px rgba(23,21,19,.06)}
.finder-top{margin-bottom:14px}
.finder-top h2{margin:4px 0 0;font-family:${DISPLAY_FONT};font-size:clamp(25px,3.2vw,34px);font-weight:600;line-height:1.15}
.finder-badge{display:inline-block;font-size:11.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#7a5415}
.finder-unlisted{font-size:13.5px;font-weight:700;color:#8c4427;text-decoration:none}
.finder-unlisted:hover{text-decoration:underline}
.q-chips{display:flex;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;gap:8px;margin-bottom:14px;padding:0 28px 2px 0;-webkit-mask-image:linear-gradient(90deg,#000 0,#000 calc(100% - 28px),transparent 100%);mask-image:linear-gradient(90deg,#000 0,#000 calc(100% - 28px),transparent 100%)}
.q-chips::-webkit-scrollbar{display:none}
.q-chip{flex-shrink:0;white-space:nowrap;min-height:36px;padding:6px 13px;border-radius:999px;border:1px solid #dfd7c8;background:#fbfaf7;color:#292524;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer}
.q-chip:hover,.q-chip.active{background:#171513;color:#fff;border-color:#171513}
.finder-inputs{display:grid;grid-template-columns:minmax(200px,280px) 1fr;gap:12px}
.finder-inputs select,.finder-inputs input{width:100%;min-height:46px;padding:11px 14px;border:1px solid #cdc6b8;border-radius:13px;font:inherit;font-size:15px;background:#fff;color:#171513}
.finder-inputs select:focus,.finder-inputs input:focus{outline:2px solid #8c4427;border-color:#8c4427}
.finder-hint{margin:12px 0 0;font-size:13.5px;color:#57534e}
.lead-rows{margin:14px 0 0;padding:0;list-style:none;border:1px solid #e6dfd2;border-radius:15px;overflow:hidden;display:none}
.lead-rows li{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:13px 16px;border-bottom:1px solid #f0ebe1;background:#fff}
.lead-rows li:last-child{border-bottom:0}
.lead-rows li:hover{background:#fcfaf5}
.lead-name{display:block;font-weight:700;font-size:15px;color:#171513}
.lead-sub{display:block;font-size:13px;color:#655e57}
.lead-cta{flex-shrink:0;display:inline-flex;align-items:center;min-height:38px;padding:8px 15px;border-radius:999px;background:#8c4427;color:#fff;font-size:13px;font-weight:700;text-decoration:none;white-space:nowrap}
.lead-cta:hover{background:#72351d}
.finder-foot{margin-top:16px;padding-top:14px;border-top:1px solid #efe9dd;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;font-size:13.5px;color:#57534e}
.section{padding:48px 0 72px;background:#f4efe6}
.sec-label{font-size:11.5px;font-weight:700;letter-spacing:.15em;text-transform:uppercase;color:#655e57;margin:0 0 20px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:20px}
.card{background:#fff;border:1px solid rgba(23,21,19,.09);border-top:3px solid #b5893e;border-radius:18px;padding:22px;display:flex;flex-direction:column;justify-content:space-between;gap:16px;box-shadow:0 10px 28px rgba(15,15,15,.04)}
.card-kicker{display:block;font-size:11px;font-weight:700;letter-spacing:.11em;text-transform:uppercase;color:#7a5415;margin-bottom:4px}
h3{margin:0 0 4px;font-family:${DISPLAY_FONT};font-size:24px;font-weight:600;line-height:1.14}
.meta{font-size:13px;color:#655e57}
.links{display:flex;flex-wrap:wrap;gap:8px}
.btn-sm{display:inline-flex;align-items:center;min-height:36px;font-size:12.5px;font-weight:600;padding:7px 13px;border-radius:999px;text-decoration:none;border:1px solid rgba(23,21,19,.16);color:#171513;background:#fff}
.btn-dark{background:#171513;color:#fff;border-color:#171513}
@media(max-width:680px){
  .container{width:calc(100% - 28px)}
  .header-link{display:none}
  .hero{padding:24px 0 28px}
  .hero h1{font-size:30px;margin-bottom:10px}
  .hero p{font-size:14.5px;line-height:1.56;margin-bottom:18px}
  .grid,.finder-inputs{grid-template-columns:1fr}
  .finder-box{padding:20px 16px}
  .lead-rows li{flex-direction:column;align-items:flex-start}
}
</style>
</head>
<body>
<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href="/">
      <span class="brand-bar" aria-hidden="true"></span>
      <span class="brand-title">OpenChurch</span>
    </a>
    <div class="header-actions">
      <a class="header-link" href="${escapeHtml(leadsBase)}/">Prayer Globe</a>
      <a class="btn btn-primary btn-sm-pill" href="/new">Claim Free Website</a>
    </div>
  </div>
</header>
<section class="hero">
  <div class="container">
    <div class="eyebrow">100% Free Community Craft &middot; Zero Ads &middot; Zero Lock-In</div>
    <h1>Free Websites for <em>Every Church</em> Without One &mdash; 441,658 Churches Across 220 Countries.</h1>
    <p>Fast, dignified websites for congregations worldwide that do not have one yet. Every church receives a smartphone website under 45 KB, an old-phone 2G edition under 4 KB, the Our Father in 82 languages, regional giving QR, a printable A4 gate poster, and a phone-first Pastor Studio.</p>
    <div class="hero-actions">
      <a class="btn btn-primary" href="#find-your-church">Find Your Church</a>
      <a class="btn btn-outline" href="/new">Create Free Website</a>
    </div>
  </div>
</section>
<section class="finder-sec" id="find-your-church" aria-labelledby="finder-heading">
  <div class="container">
    <div class="finder-box">
      <div class="finder-top">
        <span class="finder-badge"><span id="dir-total">441,658</span> Verified Churches Without Websites &middot; 220 Countries</span>
        <h2 id="finder-heading">Find Your Church &amp; Get Your Free Website</h2>
      </div>
      <div class="q-chips" aria-label="Quick country selection">${quickChipsHtml}</div>
      <div class="finder-inputs">
        <select id="dir-country" aria-label="Select your country">${countryOptionsHtml}</select>
        <input id="dir-q" type="search" placeholder="Type your church name or town…" aria-label="Type your church name or town">
      </div>
      <p class="finder-hint" id="dir-status">Select your country above or tap a country chip, then type your church name or town.</p>
      <ul class="lead-rows" id="dir-results"></ul>
      <div class="finder-foot">
        <span>Not in the directory yet? Any congregation without a website can launch one in two minutes.</span>
        <a class="finder-unlisted" id="dir-unlisted-bottom" href="/new">My church isn&rsquo;t listed &mdash; create free website &rarr;</a>
      </div>
    </div>
  </div>
</section>
${
  featuredChurches.length > 0
    ? `<section class="section">
  <div class="container">
    <h2 class="sec-label">Example Congregation Websites</h2>
    <div class="grid">${rows}</div>
  </div>
</section>`
    : ''
}
<script>
(function(){
  var leadsBase=${JSON.stringify(leadsBase)};
  var sel=document.getElementById('dir-country'),qIn=document.getElementById('dir-q'),
    list=document.getElementById('dir-results'),st=document.getElementById('dir-status'),
    totalEl=document.getElementById('dir-total'),
    unlistedBot=document.getElementById('dir-unlisted-bottom'),
    chips=document.querySelectorAll('.q-chip');
  var counts={},shards={},fullLoaded={},vq='?v=441658';

  function norm(s){return String(s||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase();}

  function updateUnlistedLinks(){
    var href=sel.value?('/new?country='+encodeURIComponent(sel.value)):'/new';
    if(unlistedBot)unlistedBot.href=href;
    chips.forEach(function(c){c.classList.toggle('active',c.getAttribute('data-country')===sel.value);});
  }

  function buildClaimHref(name,town,country,street){
    var p=new URLSearchParams();
    if(name)p.set('name',name);
    if(town)p.set('city',town);
    if(country)p.set('country',country);
    if(street)p.set('area',street);
    return '/new?'+p.toString();
  }

  function getSelectedA2(){
    var o=sel.options[sel.selectedIndex];
    return o?(o.getAttribute('data-a2')||''):'';
  }

  function guessLocaleA2(){
    var langs=(navigator.languages&&navigator.languages.length)?navigator.languages:[navigator.language||''];
    var langMap={da:'DK',sw:'KE',tl:'PH',fil:'PH',uk:'UA',ro:'RO',id:'ID'};
    for(var i=0;i<langs.length;i++){
      var tag=String(langs[i]||'').trim();
      var m=tag.match(/[-_]([A-Za-z]{2})\\b/);
      if(m)return m[1].toUpperCase();
      var base=tag.split(/[-_]/)[0].toLowerCase();
      if(langMap[base])return langMap[base];
    }
    return '';
  }

  function loadShard(a2,wantFull,cb){
    if(!a2)return;
    if(shards[a2]&&(!wantFull||fullLoaded[a2])){cb(shards[a2]);return;}
    var useTop=!wantFull&&counts[a2]>5000;
    var primary=leadsBase+'/data/leads/'+a2+(useTop?'-top.json':'.json')+vq;
    var fallback=leadsBase+'/data/leads/'+a2+(useTop?'.json':'-top.json')+vq;
    st.textContent='Loading churches without websites in '+sel.value+'…';st.style.display='block';
    fetch(primary).then(function(r){return r.ok?r.json():fetch(fallback).then(function(r2){if(!r2.ok)throw 0;fullLoaded[a2]=true;return r2.json();});})
      .then(function(rows){
        shards[a2]=Array.isArray(rows)?rows:[];
        if(!useTop)fullLoaded[a2]=true;
        cb(shards[a2]);
      })
      .catch(function(){
        list.style.display='none';
        st.textContent='Tap "My church isn’t listed — create free website →" below to create your free website in '+sel.value+'.';
        st.style.display='block';
      });
  }

  function render(){
    updateUnlistedLinks();
    var a2=getSelectedA2(),country=sel.value,q=norm(qIn.value.trim());
    list.innerHTML='';
    if(!a2){
      list.style.display='none';
      st.textContent='Select your country above or tap a country chip, then type your church name or town.';
      st.style.display='block';
      return;
    }
    loadShard(a2,false,function(rows){
      var hits=[];
      for(var i=0;i<rows.length&&hits.length<25;i++){
        var r=rows[i],nm=Array.isArray(r)?r[0]:(r.name||''),tw=Array.isArray(r)?r[1]:(r.city||r.town||''),sr=Array.isArray(r)?r[2]:(r.area||r.street||'');
        if(!q||norm(nm+' '+tw+' '+sr).indexOf(q)!==-1)hits.push([nm||'',tw||'',sr||'']);
      }
      if(q.length>=3&&hits.length<5&&!fullLoaded[a2]&&counts[a2]>5000){
        loadShard(a2,true,function(){render();});
        return;
      }
      if(!hits.length){
        list.style.display='none';
        st.textContent='No match for "'+qIn.value.trim()+'" in '+country+' — tap "My church isn’t listed — create free website →" below to create yours now.';
        st.style.display='block';
        return;
      }
      var cTotal=counts[a2]?Number(counts[a2]).toLocaleString('en-US'):rows.length.toLocaleString('en-US');
      st.textContent='Showing '+hits.length+' of '+cTotal+' verified churches in '+country+(q?' matching "'+qIn.value.trim()+'"':'')+':';
      st.style.display='block';
      hits.forEach(function(h){
        var li=document.createElement('li'),left=document.createElement('div'),nmEl=document.createElement('span'),subEl=document.createElement('span'),cta=document.createElement('a');
        nmEl.className='lead-name';nmEl.textContent=h[0];
        subEl.className='lead-sub';subEl.textContent=[h[1],h[2]].filter(Boolean).join(' · ')||country;
        left.append(nmEl,subEl);
        cta.className='lead-cta';cta.href=buildClaimHref(h[0],h[1],country,h[2]);cta.textContent='Get Free Website →';
        li.append(left,cta);list.append(li);
      });
      list.style.display='block';
    });
  }

  fetch(leadsBase+'/data/leads/index.json'+vq).then(function(r){return r.ok?r.json():null;}).then(function(idx){
    if(!idx||!idx.countries)return;
    counts=idx.countries||{};
    if(idx.total)totalEl.textContent=Number(idx.total).toLocaleString('en-US');
    for(var i=0;i<sel.options.length;i++){
      var o=sel.options[i],a2=o.getAttribute('data-a2');
      if(a2&&counts[a2])o.textContent=o.value+' ('+Number(counts[a2]).toLocaleString('en-US')+')';
    }
    if(sel.value)render();
  }).catch(function(){});

  sel.addEventListener('change',render);
  qIn.addEventListener('input',function(){
    if(!sel.value&&qIn.value.trim()){sel.value='Kenya';}
    render();
  });
  chips.forEach(function(c){
    c.addEventListener('click',function(){
      sel.value=c.getAttribute('data-country')||'';
      render();
      qIn.focus();
    });
  });

  try{
    var sp=new URLSearchParams(window.location.search);
    var qc=sp.get('country'),qq=sp.get('q');
    if(qq)qIn.value=qq;
    var target=qc?qc.trim().toLowerCase():guessLocaleA2().toLowerCase();
    if(target){
      for(var i=0;i<sel.options.length;i++){
        var o=sel.options[i];
        if(o.value.toLowerCase()===target||(o.getAttribute('data-a2')||'').toLowerCase()===target){sel.value=o.value;break;}
      }
      if(sel.value)render();
    }
  }catch(_){}
})();
</script>
</body>
</html>`;
}
