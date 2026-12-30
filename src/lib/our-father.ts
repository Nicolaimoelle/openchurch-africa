/**
 * "Pray the Our Father" on every church site.
 *
 * The prayer texts and the nation → language list come from the Pater Noster
 * globe app (src/data/our-father.json, refreshed by `npm run sync:our-father`).
 * Never type or translate a prayer here: one checked source, used everywhere.
 */
import shared from '../data/our-father.json';
import { escapeHtml, sanitizeUrl } from './lite-detect';

type SegmentId = string;

interface SharedPrayer {
  id: string;
  lang: string;
  endonym: string;
  english: string;
  tradition: string;
  dir?: 'rtl';
  review: 'needs-review' | 'reviewed';
  lines: Record<SegmentId, string>;
}

interface SharedData {
  segments: Array<{ id: SegmentId; required: boolean; meaning: string }>;
  prayers: SharedPrayer[];
  nations: Record<string, string[]>;
  countries: Array<{ a2: string; name: string }>;
}

const DATA = shared as unknown as SharedData;
const SEGMENT_ORDER = DATA.segments.map((s) => s.id);
const PRAYER_BY_ID = new Map(DATA.prayers.map((p) => [p.id, p]));
const NAME_BY_A2 = new Map(DATA.countries.map((c) => [c.a2, c.name]));

function normalizeCountry(value: string): string {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/^the /, '')
    .trim();
}

/** Everyday names people type that differ from the official ISO names. */
const COUNTRY_ALIASES: Record<string, string> = {
  usa: 'US', us: 'US', 'united states': 'US', america: 'US',
  uk: 'GB', 'united kingdom': 'GB', britain: 'GB', 'great britain': 'GB',
  england: 'GB', scotland: 'GB', wales: 'GB', 'northern ireland': 'GB',
  drc: 'CD', 'dr congo': 'CD', 'congo kinshasa': 'CD', 'democratic republic of congo': 'CD',
  'congo brazzaville': 'CG', 'congo republic': 'CG', congo: 'CG',
  'ivory coast': 'CI', 'cote d ivoire': 'CI',
  tanzania: 'TZ', gambia: 'GM', swaziland: 'SZ', eswatini: 'SZ', 'cape verde': 'CV', 'cabo verde': 'CV',
  burma: 'MM', myanmar: 'MM', 'south korea': 'KR', korea: 'KR', 'north korea': 'KP',
  russia: 'RU', vietnam: 'VN', 'viet nam': 'VN', laos: 'LA', iran: 'IR', syria: 'SY',
  bolivia: 'BO', venezuela: 'VE', moldova: 'MD', czechia: 'CZ', 'czech republic': 'CZ',
  macedonia: 'MK', 'north macedonia': 'MK', holland: 'NL', vatican: 'VA', 'vatican city': 'VA',
  palestine: 'PS', taiwan: 'TW', china: 'CN', micronesia: 'FM', 'east timor': 'TL', 'timor leste': 'TL',
  'sao tome and principe': 'ST', 'south sudan': 'SS', 'central african republic': 'CF',
  'dominican republic': 'DO', 'trinidad': 'TT', 'trinidad and tobago': 'TT', 'st lucia': 'LC',
  'saint lucia': 'LC', 'st kitts and nevis': 'KN', 'st vincent': 'VC', brunei: 'BN', turkey: 'TR', turkiye: 'TR'
};

const A2_BY_NAME = new Map<string, string>();
for (const c of DATA.countries) A2_BY_NAME.set(normalizeCountry(c.name), c.a2);
for (const [alias, a2] of Object.entries(COUNTRY_ALIASES)) A2_BY_NAME.set(alias, a2);

/** "Kenya" → "KE". Accepts names, common aliases or a two-letter code. */
export function countryToAlpha2(country: string): string | undefined {
  const raw = String(country || '').trim();
  if (/^[A-Za-z]{2}$/.test(raw) && NAME_BY_A2.has(raw.toUpperCase())) return raw.toUpperCase();
  return A2_BY_NAME.get(normalizeCountry(raw));
}

export interface OurFatherLine {
  segment: SegmentId;
  text: string;
  english: string;
}

export interface OurFatherContent {
  a2?: string;
  prayer: SharedPrayer;
  lines: OurFatherLine[];
  /** True when the church's country has no prepared language yet, so English is shown. */
  usingFallback: boolean;
  isEnglish: boolean;
}

export function getOurFather(country: string): OurFatherContent {
  const a2 = countryToAlpha2(country);
  const ids = a2 ? DATA.nations[a2] : undefined;
  const firstId = ids?.find((id) => PRAYER_BY_ID.has(id));
  const prayer = (firstId && PRAYER_BY_ID.get(firstId)) || (PRAYER_BY_ID.get('en') as SharedPrayer);
  const english = PRAYER_BY_ID.get('en') as SharedPrayer;
  const lines = SEGMENT_ORDER.filter((id) => prayer.lines[id]).map((id) => ({
    segment: id,
    text: prayer.lines[id],
    english: english.lines[id] || ''
  }));
  return { a2, prayer, lines, usingFallback: !firstId, isEnglish: prayer.id === 'en' };
}

export interface OurFatherViewState {
  /** Prayers counted for this church, all time. */
  total: number;
  justPrayed: boolean;
  /** Base URL of the Pater Noster globe, e.g. https://paternoster.example.org. Empty hides the link. */
  globeUrl: string;
}

export function formatPrayedCount(total: number): string {
  const n = Math.max(0, Math.floor(Number(total) || 0));
  if (n === 0) return 'Be the first to pray it through this church today.';
  if (n === 1) return 'Prayed once through this church.';
  return `Prayed ${n.toLocaleString('en-US')} times through this church.`;
}

export function buildGlobeHref(globeUrl: string, a2: string | undefined, slug: string): string {
  const base = sanitizeUrl(globeUrl).replace(/\/+$/, '');
  if (!base) return '';
  const query = `?church=${encodeURIComponent(slug)}`;
  return `${base}/${query}${a2 ? `#${a2}` : ''}`;
}

function languageNote(content: OurFatherContent, countryName: string): string {
  if (content.usingFallback) {
    return `We don\u2019t have a checked version in the language of ${escapeHtml(countryName)} yet, so here it is in English.`;
  }
  return `${escapeHtml(content.prayer.endonym)} \u00b7 ${escapeHtml(content.prayer.tradition)}`;
}

const REVIEW_NOTE = 'This text is waiting for a native-speaker check.';

/** Smartphone section. Works without JavaScript; JS only makes "Amen" update in place. */
export function renderOurFatherModernSection(
  church: { slug: string; name: string; country: string },
  state: OurFatherViewState
): string {
  const content = getOurFather(church.country);
  const { prayer } = content;
  const dirAttr = prayer.dir ? ` dir="${prayer.dir}"` : '';
  const globeHref = buildGlobeHref(state.globeUrl, content.a2, church.slug);
  const linesHtml = content.lines
    .map(
      (l) =>
        `<li><span class="of-text">${escapeHtml(l.text)}</span>${
          content.isEnglish ? '' : `<span class="of-meaning" lang="en" dir="ltr">${escapeHtml(l.english)}</span>`
        }</li>`
    )
    .join('');
  return `<section id="our-father" class="section-warm of-band" aria-labelledby="of-title">
    <div class="container of-grid">
      <div class="of-intro" data-reveal>
        <span class="eyebrow">Pray With the Whole World</span>
        <h2 id="of-title">Pray the Our Father</h2>
        <p class="of-lead">The prayer Jesus taught, prayed every day by Christians in every nation. Pray it with ${escapeHtml(church.name)} \u2014 then tap Amen.</p>
        <p class="of-lang">${languageNote(content, church.country)}</p>
        ${
          content.isEnglish
            ? ''
            : `<label class="of-toggle"><input type="checkbox" id="of-show-en"> Show English under each line</label>`
        }
      </div>
      <div class="of-card" data-reveal>
        <ol class="of-lines" lang="${escapeHtml(prayer.lang)}"${dirAttr}>${linesHtml}</ol>
        ${prayer.review === 'reviewed' ? '' : `<p class="of-review">${REVIEW_NOTE}</p>`}
        <div id="of-thanks" class="ok-banner" role="status" style="${state.justPrayed ? 'display:block' : ''}">Amen. Thank you for praying with ${escapeHtml(church.name)}.</div>
        <form id="of-form" class="of-actions" method="POST" action="/c/${escapeHtml(church.slug)}/our-father">
          <button type="submit" class="btn btn-gold">Amen \u2014 I prayed it</button>
          <span id="of-count" class="of-count" aria-live="polite">${escapeHtml(formatPrayedCount(state.total))}</span>
        </form>
        ${
          globeHref
            ? `<a class="text-link of-globe-link" href="${escapeHtml(globeHref)}" rel="noopener">Pray with the whole world &rarr;</a>`
            : ''
        }
      </div>
    </div>
  </section>`;
}

/** Old Nokia / Opera Mini section: no JavaScript, no images, a few hundred bytes. */
export function renderOurFatherLiteSection(
  church: { slug: string; name: string; country: string },
  state: OurFatherViewState
): string {
  const content = getOurFather(church.country);
  const { prayer } = content;
  const dirAttr = prayer.dir ? ` dir="${prayer.dir}"` : '';
  const globeHref = buildGlobeHref(state.globeUrl, content.a2, church.slug);
  const text = content.lines.map((l) => escapeHtml(l.text)).join('<br>');
  return `<hr><h2 id="our-father">PRAY THE OUR FATHER</h2>
${state.justPrayed ? `<div class="box"><b>Amen. Thank you for praying with ${escapeHtml(church.name)}.</b></div>` : ''}
<p lang="${escapeHtml(prayer.lang)}"${dirAttr}>${text}</p>
<p class="foot">${languageNote(content, church.country)}${prayer.review === 'reviewed' ? '' : `<br>${REVIEW_NOTE}`}</p>
<form method="POST" action="/c/${escapeHtml(church.slug)}/our-father?lite=1"><p><button type="submit" class="btn">Amen - I prayed it</button></p></form>
<p>${escapeHtml(formatPrayedCount(state.total))}</p>
${globeHref ? `<p><a href="${escapeHtml(globeHref)}">Pray with the whole world</a></p>` : ''}`;
}

/** Styles for the smartphone section; uses the template's own CSS variables. */
export const OUR_FATHER_CSS = `
.of-band{scroll-margin-top:96px}
.of-grid{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:40px;align-items:start}
@media (min-width:861px){.of-intro{position:sticky;top:104px}}
.of-band h2{margin:0 0 12px;font-family:var(--font-display);font-size:clamp(30px,3.6vw,44px);font-weight:600;line-height:1.08;color:var(--ink)}
.of-band .eyebrow{color:var(--accent)}
.of-lead{margin:0 0 14px;font-size:15px;line-height:1.65;color:var(--ink-soft)}
.of-lang{margin:0 0 16px;font-size:13px;font-weight:600;color:var(--ink-soft)}
.of-toggle{display:inline-flex;align-items:center;gap:8px;font-size:13.5px;color:var(--ink-soft);cursor:pointer;min-height:44px}
.of-toggle input{width:18px;height:18px;accent-color:var(--accent)}
.of-card{position:relative;background:var(--surface);border:1px solid var(--line);border-radius:var(--radius-xl);padding:28px 28px 28px 31px;box-shadow:var(--shadow-soft)}
.of-card::before{content:'';position:absolute;inset:20px auto 20px 0;width:3px;border-radius:0 3px 3px 0;background:var(--gold)}
.of-lines{list-style:none;margin:0 0 16px;padding:0;display:flex;flex-direction:column;gap:8px}
.of-text{display:block;font-family:var(--font-display);font-size:clamp(20px,2.2vw,24px);line-height:1.35;color:var(--ink)}
.of-meaning{display:none;margin-top:2px;font-size:13px;line-height:1.5;color:var(--muted)}
.of-band.show-en .of-meaning{display:block}
.of-review{margin:0 0 14px;font-size:12.5px;font-style:italic;color:var(--muted)}
.of-actions{display:flex;flex-wrap:wrap;align-items:center;gap:12px 16px;margin:4px 0 4px}
.of-band .btn{min-height:44px}
.of-globe-link{display:inline-flex;align-items:center;min-height:44px;margin-top:4px}
.of-count{font-size:13.5px;font-weight:600;color:var(--ink-soft)}
.of-band .ok-banner{margin-bottom:12px}
@media (max-width:860px){.of-grid{grid-template-columns:1fr;gap:24px}.of-card{padding:22px 22px 22px 25px}}
`;

/** Tiny progressive enhancement: Amen without a page reload, and the English toggle. */
export const OUR_FATHER_SCRIPT = `
(function(){
  var band=document.getElementById('our-father');if(!band)return;
  var t=document.getElementById('of-show-en');
  if(t)t.addEventListener('change',function(){band.classList.toggle('show-en',t.checked);});
  var f=document.getElementById('of-form');if(!f||!window.fetch)return;
  f.addEventListener('submit',function(e){
    e.preventDefault();var b=f.querySelector('button');if(b)b.disabled=true;
    fetch(f.action,{method:'POST',headers:{'Accept':'application/json'}})
      .then(function(r){return r.json();})
      .then(function(d){if(!d||!d.ok){f.submit();return;}
        var c=document.getElementById('of-count');if(c)c.textContent=d.label;
        var ok=document.getElementById('of-thanks');if(ok)ok.style.display='block';})
      .catch(function(){f.submit();})
      .finally(function(){if(b)b.disabled=false;});
  });
})();
`;
