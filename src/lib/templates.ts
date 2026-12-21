import type {
  ChurchNotice,
  ChurchPhoto,
  ChurchRecord,
  ChurchSermon,
  ChurchTestimony,
  PrayerCandle,
  TemplateId
} from '../types';
import {
  buildGoogleReviewUrl,
  cleanTelHref,
  cleanWhatsAppHref,
  escapeHtml,
  formatLastUpdated,
  getCountryUtcOffsetHours,
  parseMinistries,
  parseServices,
  sanitizeUrl
} from './lite-detect';
import { icons } from './icons';

interface ThemePalette {
  label: string;
  heroGrad: string;
  pageBg: string;
  cardBg: string;
  cardBorder: string;
  accent: string;
  accentSoft: string;
  accentBorder: string;
  ink: string;
  muted: string;
  serifTitle: boolean;
  archStroke: string;
  darkSurface: boolean;
}

const TEMPLATES: Record<TemplateId, ThemePalette> = {
  'warm-community': {
    label: 'Warm Community',
    heroGrad: 'radial-gradient(120% 90% at 80% 0%, #9a3412 0%, #5c2210 48%, #2a1008 100%)',
    pageBg: '#fbf8f3',
    cardBg: '#ffffff',
    cardBorder: '#ebe2d5',
    accent: '#c2590a',
    accentSoft: '#fff5e6',
    accentBorder: '#f4d3a1',
    ink: '#1c1917',
    muted: '#57534e',
    serifTitle: false,
    archStroke: 'rgba(254, 215, 170, 0.24)',
    darkSurface: false
  },
  'classic-sanctuary': {
    label: 'Classic Sanctuary',
    heroGrad: 'radial-gradient(120% 90% at 50% 0%, #1e3a6d 0%, #122241 55%, #091224 100%)',
    pageBg: '#f7f5f0',
    cardBg: '#ffffff',
    cardBorder: '#e3dfd4',
    accent: '#9c7328',
    accentSoft: '#f6f1e4',
    accentBorder: '#dccba4',
    ink: '#111827',
    muted: '#4b5563',
    serifTitle: true,
    archStroke: 'rgba(234, 206, 138, 0.26)',
    darkSurface: false
  },
  'modern-worship': {
    label: 'Modern Worship & Youth',
    heroGrad: 'radial-gradient(120% 90% at 85% 5%, #065f46 0%, #052e23 52%, #031510 100%)',
    pageBg: '#09110f',
    cardBg: '#101d19',
    cardBorder: '#1d342d',
    accent: '#10b981',
    accentSoft: 'rgba(16, 185, 129, 0.12)',
    accentBorder: 'rgba(16, 185, 129, 0.32)',
    ink: '#f0fdf4',
    muted: '#a7c4b8',
    serifTitle: false,
    archStroke: 'rgba(110, 231, 183, 0.2)',
    darkSurface: true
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
 * Includes Monthly Village Noticeboard, Last Updated stamp, and 0-JS Prayer Candle + Amen forms.
 */
export function renderChurchLiteHtml(
  church: ChurchRecord,
  canonicalUrl: string,
  candles: PrayerCandle[] = [],
  candleJustLit = false,
  notices: ChurchNotice[] = []
): string {
  const services = parseServices(church.services_json);
  const telHref = cleanTelHref(church.phone);
  const liveUrl = sanitizeUrl(church.livestream_url);
  const updatedText = formatLastUpdated(church.updated_at);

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
<style>body{font-family:sans-serif;background:#fff;color:#000;margin:10px;line-height:1.45;font-size:15px}h1{font-size:19px;margin:0 0 4px}h2{font-size:14px;margin:12px 0 4px;text-transform:uppercase}p,ul{margin:4px 0 8px}ul{padding-left:18px}.box{border:1px solid #000;background:#fff8dc;padding:8px;margin:10px 0}.btn{display:inline-block;padding:6px 10px;border:1px solid #000;background:#eee;color:#000;text-decoration:none;font-weight:bold;margin:4px 4px 4px 0}.sm{font-size:12px;padding:1px 6px;border:1px solid #444;background:#f5f5f5}hr{border:0;border-top:1px solid #888;margin:12px 0}.foot{font-size:12px;color:#444}</style>
</head>
<body>
<h1>${escapeHtml(church.name)}</h1>
<p>${escapeHtml(church.denomination ? `${church.denomination} - ` : '')}${escapeHtml(church.city)}, ${escapeHtml(church.country)} (Lite View · Updated ${escapeHtml(updatedText)})</p>
${church.announcement ? `<div class="box"><b>THIS WEEK:</b><br>${escapeHtml(church.announcement)}</div>` : ''}
${noticesHtml}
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

function renderMiniCandleSvg(index: number): string {
  const delay = ((index % 5) * 0.35).toFixed(2);
  const height = 22 + (index % 3) * 5;
  return `<svg class="altar-candle" width="26" height="46" viewBox="0 0 26 46" aria-hidden="true">
    <ellipse cx="13" cy="11" rx="9" ry="9" fill="#fbbf24" opacity="0.24"/>
    <path class="flame" style="animation-delay:${delay}s" d="M13 3 C16 7.5, 16.5 12, 13 15.5 C9.5 12, 10 7.5, 13 3 Z" fill="#f59e0b"/>
    <path d="M13 7.5 C14.5 10, 14.5 12.5, 13 14.5 C11.5 12.5, 11.5 10, 13 7.5 Z" fill="#fef3c7"/>
    <rect x="12.3" y="15.5" width="1.4" height="3" fill="#78716c"/>
    <rect x="7" y="${44 - height}" width="12" height="${height}" rx="3" fill="#fffbeb" opacity="0.95"/>
  </svg>`;
}

/**
 * STUNNING MODERN SMARTPHONE & DESKTOP VIEW — Zero raw emojis, bespoke SVG craft,
 * Monthly Village Noticeboard, Smooth In-Place Prayer Candle + Amen counter.
 */
export function renderChurchModernHtml(
  church: ChurchRecord,
  photos: ChurchPhoto[],
  origin: string,
  candles: PrayerCandle[] = [],
  candleJustLit = false,
  notices: ChurchNotice[] = [],
  sermons: ChurchSermon[] = [],
  testimonies: ChurchTestimony[] = []
): string {
  const p = getPalette(church);
  const services = parseServices(church.services_json);
  const ministries = parseMinistries(church.ministries_json);
  const telHref = cleanTelHref(church.phone);
  const waHref = cleanWhatsAppHref(church.whatsapp || church.phone, church.name);
  const liveUrl = sanitizeUrl(church.livestream_url);
  const mapsQuery = encodeURIComponent(`${church.name}, ${church.area || church.city}, ${church.country}`);
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;
  const googleReviewHref = buildGoogleReviewUrl(church);
  const updatedText = formatLastUpdated(church.updated_at);
  const tzOffset = getCountryUtcOffsetHours(church.country);
  const shareUrl = church.short_code > 0 ? `${origin}/${church.short_code}` : `${origin}/c/${church.slug}`;
  const waShareChurchHref = `https://wa.me/?text=${encodeURIComponent(`Join us at ${church.name} in ${church.city}! Service times, monthly notices & prayer wall: ${shareUrl}`)}`;

  const galleryPhotos = photos.filter((ph) => ph.role === 'gallery');
  const heroUrl = church.hero_photo_key ? `/media/${encodeURIComponent(church.hero_photo_key)}` : '';
  const logoUrl = church.logo_photo_key ? `/media/${encodeURIComponent(church.logo_photo_key)}` : '';

  const starSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="#f59e0b" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`;
  const fiveStarsHtml = `<div class="stars-row" aria-label="5 stars">${starSvg}${starSvg}${starSvg}${starSvg}${starSvg}</div>`;

  const servicesHtml =
    services.length > 0
      ? `<div class="svc-grid">${services
          .map(
            (s) => `
          <div class="svc-tile">
            <span class="svc-day">${escapeHtml(s.day)}</span>
            <strong class="svc-time">${escapeHtml(s.time)}</strong>
          </div>`
          )
          .join('')}</div>`
      : `<div class="empty-note">
          <span>Service times will appear here as soon as the pastor confirms them via the Voice Studio.</span>
        </div>`;

  const verseHtml = church.verse_text
    ? `<section id="verse" class="verse-card">
        <div class="verse-top">
          <span class="verse-eyebrow">Scripture of the Week</span>
          <a class="link-sm" href="https://wa.me/?text=${encodeURIComponent(`"${church.verse_text}" — ${church.verse_ref || church.name}\n${shareUrl}`)}" target="_blank" rel="noopener noreferrer">Share on WhatsApp &rarr;</a>
        </div>
        <blockquote>&ldquo;${escapeHtml(church.verse_text)}&rdquo;</blockquote>
        ${church.verse_ref ? `<cite>&mdash; ${escapeHtml(church.verse_ref)}</cite>` : ''}
      </section>`
    : '';

  const noticesHtml =
    notices.length > 0
      ? `<section id="notices" class="card">
          <div class="card-head">
            <h2 class="head-ico">${icons.megaphone(15)} Monthly Village Noticeboard</h2>
            <a class="link-sm" href="/c/${escapeHtml(church.slug)}/notices">All Notices &rarr;</a>
          </div>
          <div class="notice-list">
            ${notices
              .slice(0, 4)
              .map(
                (n) => `
              <article class="notice-item">
                <div class="notice-item-top">
                  <strong>${escapeHtml(n.title)}</strong>
                  ${n.event_date ? `<span class="date-pill">${escapeHtml(n.event_date)}</span>` : n.month_label ? `<span class="date-pill">${escapeHtml(n.month_label)}</span>` : ''}
                </div>
                ${n.body ? `<p class="muted" style="margin-top:4px">${escapeHtml(n.body)}</p>` : ''}
              </article>`
              )
              .join('')}
          </div>
        </section>`
      : '';

  const sermonsHtml = `<section id="sermons" class="card">
      <div class="card-head">
        <h2>Sermons &amp; Weekly Teaching Notes</h2>
        <a class="link-sm" href="/manage/${escapeHtml(church.slug)}">+ Add Sermon</a>
      </div>
      ${
        sermons.length > 0
          ? `<div class="sermon-list">${sermons
              .slice(0, 4)
              .map((s) => {
                const media = sanitizeUrl(s.media_url);
                return `<article class="sermon-item">
                  <div class="notice-item-top">
                    <strong>${escapeHtml(s.title)}</strong>
                    ${s.preached_date ? `<span class="date-pill">${escapeHtml(s.preached_date)}</span>` : ''}
                  </div>
                  <div class="sermon-meta">${escapeHtml([s.speaker, s.scripture].filter(Boolean).join(' · '))}</div>
                  ${s.summary ? `<p class="muted" style="margin-top:6px">${escapeHtml(s.summary)}</p>` : ''}
                  ${media ? `<a class="link-sm" style="display:inline-block;margin-top:8px" href="${escapeHtml(media)}" target="_blank" rel="noopener noreferrer">Watch / Listen to Message &rarr;</a>` : ''}
                </article>`;
              })
              .join('')}</div>`
          : `<div class="empty-note"><span>Sunday sermon notes &amp; Bible takeaways will appear here each week once posted by the pastor.</span></div>`
      }
    </section>`;

  const ministriesHtml =
    ministries.length > 0
      ? `<section id="ministries" class="card">
          <div class="card-head">
            <h2>Ministries, Fellowships &amp; Groups</h2>
            <span class="chip-soft">Everyone Has a Place</span>
          </div>
          <div class="ministry-grid">
            ${ministries
              .map((m) => {
                const joinHref = waHref
                  ? `https://wa.me/${(church.whatsapp || church.phone || '').replace(/[^\d]/g, '')}?text=${encodeURIComponent(`Hello ${church.name}, I would love to join or learn more about ${m.name}.`)}`
                  : '#pastor-care';
                return `<article class="ministry-tile">
                  <div class="ministry-top">
                    <strong>${escapeHtml(m.name)}</strong>
                    ${m.schedule ? `<span class="date-pill">${escapeHtml(m.schedule)}</span>` : ''}
                  </div>
                  ${m.description ? `<p class="muted" style="margin-top:5px;font-size:13px">${escapeHtml(m.description)}</p>` : ''}
                  <a class="link-sm" style="display:inline-block;margin-top:8px" href="${escapeHtml(joinHref)}"${waHref ? ' target="_blank" rel="noopener noreferrer"' : ''}>Join / Ask about this group &rarr;</a>
                </article>`;
              })
              .join('')}
          </div>
        </section>`
      : '';

  const planVisitHtml = `<section id="visit" class="card visit-card">
      <div class="card-head">
        <h2>New Here? Plan Your First Sunday Visit</h2>
        <span class="chip-soft">Warm Welcome</span>
      </div>
      <div class="faq-list">
        <details open>
          <summary>What should I expect on my first Sunday?</summary>
          <p class="muted">You will be greeted warmly at the door with joyful worship, a practical Bible message, and friendly fellowship. Come as you are — formal or casual attire are both welcome.</p>
        </details>
        <details>
          <summary>Are children &amp; families welcome?</summary>
          <p class="muted">Yes! Families and children of all ages are loved here, with joyful Sunday School teaching and songs for children.</p>
        </details>
        <details>
          <summary>How do I get there?</summary>
          <p class="muted">${escapeHtml(church.directions || church.area || `Located in ${church.city}, ${church.country}. Tap Directions above for Google Maps.`)}</p>
        </details>
      </div>
      <div class="visit-box">
        <strong>Let the Pastor Know You're Coming</strong>
        <p class="muted" style="font-size:13px;margin:2px 0 10px">Tell us which Sunday you plan to visit so our welcome team can greet you personally.</p>
        <div id="visit-ok" class="ok-banner" style="display:none">We look forward to welcoming you this Sunday! The pastor has received your note.</div>
        <form id="visit-form" class="mini-form" method="POST" action="/c/${escapeHtml(church.slug)}/visit">
          <div class="form-row2">
            <input type="text" name="visitor_name" required maxlength="60" placeholder="Your name *">
            <input type="text" name="visitor_phone" maxlength="40" placeholder="Phone / WhatsApp (optional)">
          </div>
          <div class="form-row2">
            <select name="visit_date">
              <option value="This Sunday">This Coming Sunday</option>
              <option value="Next Sunday">Next Sunday</option>
              <option value="Midweek Service">Midweek Prayer / Fellowship</option>
            </select>
            <select name="party_size">
              <option value="1">Just me (1 person)</option>
              <option value="2">2 people</option>
              <option value="3">Family (3–4 people)</option>
              <option value="5">Group (5+ people)</option>
            </select>
          </div>
          <button type="submit" class="btn-solid">Plan My Visit &rarr;</button>
        </form>
      </div>
    </section>`;

  const testimoniesHtml = `<section id="testimonies" class="card">
      <div class="card-head">
        <h2>Community Praise &amp; Testimonies</h2>
        <span class="chip-soft">${testimonies.length} Shared</span>
      </div>
      <p class="muted" style="margin-bottom:12px">Encourage the congregation by sharing an answered prayer, healing, or thankfulness from your week.</p>
      <div id="testimony-ok" class="ok-banner" style="display:none">Thank you! Your testimony has been added to the church praise wall.</div>
      <form id="testimony-form" class="mini-form" method="POST" action="/c/${escapeHtml(church.slug)}/testimony">
        <div class="form-row2">
          <input type="text" name="author_name" maxlength="50" placeholder="Your first name (or Anonymous)">
          <input type="text" name="body" required maxlength="220" placeholder="Share how God blessed you or your family... *">
        </div>
        <button type="submit" class="btn-solid">Share Praise Testimony</button>
      </form>
      <div id="testimony-list" class="testimony-list">
        ${
          testimonies.length > 0
            ? testimonies
                .slice(0, 6)
                .map(
                  (t) => `<article class="testimony-item">
                    <p>&ldquo;${escapeHtml(t.body)}&rdquo;</p>
                    <div class="testimony-foot">
                      <strong>&mdash; ${escapeHtml(t.author_name || 'Church Member')}</strong>
                      <form class="praise-form" method="POST" action="/c/${escapeHtml(church.slug)}/testimony/${escapeHtml(t.id)}/praise">
                        <button type="submit" class="praise-btn">Praise God (<span class="praise-num">${t.praise_count || 0}</span>)</button>
                      </form>
                    </div>
                  </article>`
                )
                .join('')
            : '<p class="muted" id="testimony-empty" style="font-size:13px;margin-top:10px">Be the first member to share an encouraging testimony with the congregation.</p>'
        }
      </div>
    </section>`;

  const pastorCareHtml = `<section id="pastor-care" class="card">
      <div class="card-head">
        <h2>Private Message to the Pastor</h2>
        <span class="chip-soft">Confidential</span>
      </div>
      <p class="muted" style="margin-bottom:12px">Need private prayer, hospital visitation, family counseling, or urgent church support? This message goes strictly to the pastor's private inbox and is never shown publicly.</p>
      <div id="care-ok" class="ok-banner" style="display:none">Your private message has been delivered safely to the pastor.</div>
      <form id="care-form" class="mini-form" method="POST" action="/c/${escapeHtml(church.slug)}/care">
        <div class="form-row2">
          <input type="text" name="sender_name" required maxlength="60" placeholder="Your name *">
          <input type="text" name="sender_phone" maxlength="40" placeholder="Your phone / WhatsApp (for callback)">
        </div>
        <select name="topic">
          <option value="Private Prayer Request">Private Prayer Request</option>
          <option value="Hospital / Home Visit">Hospital or Home Visitation</option>
          <option value="Family / Marriage Counseling">Family or Marriage Counseling</option>
          <option value="New Member / Baptism">New Member / Baptism Inquiry</option>
          <option value="Other">Other</option>
        </select>
        <textarea name="message" required rows="3" maxlength="500" placeholder="Write your confidential message to the pastor... *"></textarea>
        <button type="submit" class="btn-solid">Send Private Message to Pastor</button>
      </form>
    </section>`;

  const googleReviewHtml = `<section id="google-review" class="review-card">
      <div class="review-top">
        ${fiveStarsHtml}
        <span class="review-tag">Help Neighbours Find Us</span>
      </div>
      <h2>Visited ${escapeHtml(church.name)}? Leave a Google Review</h2>
      <p class="muted">Many families searching Google Maps in ${escapeHtml(church.city)} look for a welcoming local church. Taking 30 seconds to share your honest experience on Google helps new neighbours find a spiritual home.</p>
      <div class="review-actions">
        <a class="btn-review" href="${escapeHtml(googleReviewHref)}" target="_blank" rel="noopener noreferrer">Write a Review on Google Maps &rarr;</a>
        <a class="btn-outline" style="margin-top:0" href="${escapeHtml(waShareChurchHref)}" target="_blank" rel="noopener noreferrer">Share Church on WhatsApp</a>
        <a class="btn-outline" style="margin-top:0" href="/c/${escapeHtml(church.slug)}/contact.vcf">Save Church Contact (.vcf)</a>
      </div>
    </section>`;

  const galleryHtml =
    galleryPhotos.length > 0
      ? `<div class="photo-grid">${galleryPhotos
          .map(
            (ph, idx) => `
          <figure class="photo-card ${idx === 0 && galleryPhotos.length >= 3 ? 'photo-wide' : ''}">
            <img class="zoomable-img" src="/media/${encodeURIComponent(ph.r2_key)}" alt="${escapeHtml(ph.caption || church.name)}" loading="lazy" decoding="async">
            ${ph.caption ? `<figcaption>${escapeHtml(ph.caption)}</figcaption>` : ''}
          </figure>`
          )
          .join('')}</div>`
      : `<div class="arch-frames">
          <div class="arch-frame">
            <div class="arch-ico">${icons.sanctuary(24)}</div>
            <strong>Our Sanctuary</strong>
            <span>Real church photo uploaded by pastor</span>
          </div>
          <div class="arch-frame">
            <div class="arch-ico">${icons.community(24)}</div>
            <strong>Sunday Fellowship</strong>
            <span>Real congregation photos · Zero stock images</span>
          </div>
        </div>`;

  const givingHtml =
    church.show_giving && (church.mpesa_paybill || church.mpesa_account)
      ? `<section id="giving" class="card giving-card">
          <div class="card-head">
            <h2>Tithes &amp; Offerings (Mobile Money)</h2>
            <span class="chip-green">Verified Church Account</span>
          </div>
          <div class="mpesa-grid">
            ${church.mpesa_paybill ? `<div class="mpesa-box"><div class="mpesa-row"><div><small>Paybill / Till</small><strong>${escapeHtml(church.mpesa_paybill)}</strong></div><button type="button" class="copy-mini" data-copy="${escapeHtml(church.mpesa_paybill)}">Copy</button></div></div>` : ''}
            ${church.mpesa_account ? `<div class="mpesa-box"><div class="mpesa-row"><div><small>Account Name</small><strong>${escapeHtml(church.mpesa_account)}</strong></div><button type="button" class="copy-mini" data-copy="${escapeHtml(church.mpesa_account)}">Copy</button></div></div>` : ''}
          </div>
          <p class="muted" style="font-size:12px;margin-top:10px">Tap Copy above, open M-Pesa / Mobile Money &rarr; Lipa na M-Pesa &rarr; Paybill, and paste.</p>
        </section>`
      : '';

  const livestreamHtml =
    church.show_livestream && liveUrl
      ? `<section class="card live-card">
          <div class="card-head">
            <h2>Watch Worship Online</h2>
            <span class="live-dot">LIVE / REPLAY</span>
          </div>
          <p class="muted">Travelling or joining from abroad? Watch our services online anytime.</p>
          <a class="btn-outline" href="${escapeHtml(liveUrl)}" target="_blank" rel="noopener noreferrer">Open Church Livestream &rarr;</a>
        </section>`
      : '';

  const altarCount = Math.max(3, Math.min(9, candles.length || 3));
  const altarCandlesSvg = Array.from({ length: altarCount }, (_, i) => renderMiniCandleSvg(i)).join('');

  const candleWallHtml = church.show_candles
    ? `<section id="prayer-candle" class="sanctuary-card">
        <div class="sanctuary-glow" aria-hidden="true"></div>
        <div class="sanctuary-head">
          <div>
            <span class="sanctuary-eyebrow">Free Digital Candle Sanctuary</span>
            <h3>Light a Candle &amp; Say a Prayer</h3>
            <p class="sanctuary-sub">Always free for everyone—light a candle for your family, healing, gratitude, or peace from anywhere in the world.</p>
          </div>
          <div class="candle-counter">
            <strong id="candle-count-num">${candles.length}</strong>
            <span id="candle-count-lbl">${candles.length === 1 ? 'Candle Lit' : 'Candles Lit'}</span>
          </div>
        </div>

        <div class="altar-shelf" aria-hidden="true">
          <div id="altar-row" class="altar-row">${altarCandlesSvg}</div>
          <div class="altar-ledge"></div>
        </div>

        <div id="candle-lit-banner" class="candle-lit-msg" style="${candleJustLit ? '' : 'display:none'}">
          Your candle is now burning in prayer. May grace and peace surround you.
        </div>

        <form id="candle-form" class="candle-form" method="POST" action="/c/${escapeHtml(church.slug)}/candle">
          <div class="candle-inputs">
            <input type="text" name="first_name" maxlength="40" placeholder="Your first name (optional — or leave anonymous)">
            <input type="text" name="intention" maxlength="120" placeholder="Short prayer intention (optional, e.g. Peace for my family)">
          </div>
          <button id="candle-submit-btn" type="submit" class="candle-submit">${icons.candle(16)} Light a Free Prayer Candle</button>
        </form>

        <ul id="candle-list" class="candle-list" style="${candles.length > 0 ? '' : 'display:none'}">
          ${candles
            .slice(0, 6)
            .map(
              (c) => `
            <li>
              <div class="c-text">
                <span class="c-ico">${icons.candle(14)}</span>
                <span><strong>${escapeHtml(c.first_name || 'Anonymous')}</strong>${c.intention ? ` — ${escapeHtml(c.intention)}` : ' lit a candle in prayer'}</span>
              </div>
              <form class="amen-form" method="POST" action="/c/${escapeHtml(church.slug)}/candle/${escapeHtml(c.id)}/amen">
                <button type="submit" class="amen-btn" data-candle-id="${escapeHtml(c.id)}">${icons.amen(12)} Amen <span class="amen-num">${c.amen_count || 0}</span></button>
              </form>
            </li>`
            )
            .join('')}
        </ul>
        <p id="candle-empty-hint" class="candle-empty-hint" style="${candles.length > 0 ? 'display:none' : ''}">Be the first to light a prayer candle at ${escapeHtml(church.name)} today.</p>
      </section>`
    : '';

  const audioHtml = church.audio_mime
    ? `<section class="card audio-card">
        <div class="card-head">
          <h2 class="head-ico">${icons.mic(15)} ${escapeHtml(church.audio_title || 'Weekly Word from the Pastor')}</h2>
          <span class="updated-tag">Voice Note</span>
        </div>
        <audio controls preload="none" style="width:100%;height:42px;border-radius:10px" src="/audio/${escapeHtml(church.slug)}"></audio>
      </section>`
    : '';

  const heroPos = church.hero_focus === 'top' ? 'top' : church.hero_focus === 'bottom' ? 'bottom' : 'center';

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
html{scroll-behavior:smooth}
body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:${p.pageBg};color:${p.ink};line-height:1.55;-webkit-font-smoothing:antialiased;padding-bottom:90px}
.hero{background:${p.heroGrad};color:#fff;padding:24px 16px 46px;position:relative;overflow:hidden}
.hero-arch{position:absolute;inset:0;pointer-events:none;opacity:.92}
.hero-inner{max-width:740px;margin:0 auto;position:relative;z-index:2}
.topbar{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:22px;font-size:12px}
.topbar-pill{display:inline-flex;align-items:center;gap:6px;padding:5px 11px;border-radius:999px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(8px);color:#fff;font-weight:600}
.topbar-link{color:rgba(255,255,255,.88);text-decoration:none;font-weight:600;padding:5px 11px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14)}
.hero-cover{width:100%;max-height:280px;object-fit:cover;object-position:${heroPos};border-radius:20px;margin-bottom:20px;border:1px solid rgba(255,255,255,.22);box-shadow:0 20px 40px rgba(0,0,0,.32);display:block}
.greeting-pill{display:inline-block;margin-bottom:8px;padding:4px 12px;border-radius:999px;background:rgba(255,255,255,.16);color:#fff;font-size:12px;font-weight:700;letter-spacing:.04em}
.brand-row{display:flex;align-items:center;gap:14px;margin-bottom:12px}
.logo{width:56px;height:56px;border-radius:16px;object-fit:contain;background:rgba(255,255,255,.94);padding:4px;border:2px solid rgba(255,255,255,.35);box-shadow:0 8px 20px rgba(0,0,0,.25);flex-shrink:0}
.eyebrow{font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.78)}
h1{margin:4px 0 10px;font-size:clamp(28px,5.5vw,40px);line-height:1.12;${p.serifTitle ? 'font-family:Georgia,Cambria,serif;font-weight:700;' : 'font-weight:800;letter-spacing:-0.025em;'}}
.sub{margin:0 0 22px;font-size:16px;color:rgba(255,255,255,.88);max-width:580px}
.cta-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:10px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:13px 16px;border-radius:14px;font-size:14px;font-weight:700;text-decoration:none;text-align:center;transition:transform .16s ease,opacity .16s ease}
.btn:active{transform:scale(.98)}
.btn-primary{background:${p.accent};color:#fff;box-shadow:0 8px 20px rgba(0,0,0,.22)}
.btn-wa{background:#15803d;color:#fff;box-shadow:0 8px 20px rgba(0,0,0,.22)}
.btn-glass{background:rgba(255,255,255,.13);border:1px solid rgba(255,255,255,.22);color:#fff;backdrop-filter:blur(8px)}
.wrap{max-width:740px;margin:-22px auto 0;padding:0 16px;position:relative;z-index:3}
.stack{display:flex;flex-direction:column;gap:16px}
.notice{background:${p.accentSoft};border:1px solid ${p.accentBorder};border-radius:20px;padding:18px 20px;box-shadow:0 10px 28px rgba(0,0,0,${p.darkSurface ? '.28' : '.06'})}
.notice-top{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px}
.notice-label{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.1em;color:${p.accent}}
.updated-tag{font-size:11px;color:${p.muted};font-weight:600}
.notice p{margin:0;font-size:15px;font-weight:600;line-height:1.5}
.card{background:${p.cardBg};border:1px solid ${p.cardBorder};border-radius:20px;padding:20px;box-shadow:0 6px 24px rgba(0,0,0,${p.darkSurface ? '.22' : '.04'})}
.card-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px}
h2{margin:0;font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.1em;color:${p.muted}}
.head-ico{display:inline-flex;align-items:center;gap:6px}
.link-sm{display:inline-flex;align-items:center;gap:5px;font-size:13px;font-weight:700;color:${p.accent};text-decoration:none}
.svc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px}
.svc-tile{padding:12px 14px;border-radius:14px;background:${p.darkSurface ? 'rgba(255,255,255,.04)' : p.pageBg};border:1px solid ${p.cardBorder};display:flex;flex-direction:column;gap:3px}
.svc-day{font-size:13px;color:${p.muted};font-weight:600}
.svc-time{font-size:17px;color:${p.accent};font-weight:800;font-variant-numeric:tabular-nums}
.empty-note{padding:14px;border-radius:14px;border:1px solid ${p.cardBorder};background:${p.darkSurface ? 'rgba(255,255,255,.03)' : p.pageBg};font-size:13px;color:${p.muted}}
.welcome-strip{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:14px;padding-top:14px;border-top:1px solid ${p.cardBorder}}
.w-item{font-size:12px;color:${p.muted};line-height:1.35}
.w-item strong{display:block;color:${p.ink};font-size:13px;margin-bottom:2px}
.notice-list{display:flex;flex-direction:column;gap:10px}
.notice-item{padding:13px 14px;border-radius:14px;background:${p.darkSurface ? 'rgba(255,255,255,.04)' : p.pageBg};border:1px solid ${p.cardBorder}}
.notice-item-top{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:14px}
.date-pill{font-size:11px;font-weight:700;padding:3px 8px;border-radius:999px;background:${p.accentSoft};color:${p.accent};white-space:nowrap}
.photo-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
.photo-wide{grid-column:1 / -1}
.photo-card{margin:0;border-radius:14px;overflow:hidden;border:1px solid ${p.cardBorder};background:${p.cardBg}}
.photo-card img{width:100%;height:175px;object-fit:cover;display:block}
.photo-wide img{height:230px}
.photo-card figcaption{padding:9px 11px;font-size:12px;color:${p.muted};font-weight:500}
.arch-frames{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.arch-frame{border:1px solid ${p.cardBorder};border-radius:20px 20px 14px 14px;padding:22px 14px;text-align:center;background:linear-gradient(180deg,${p.darkSurface ? 'rgba(255,255,255,.05)' : p.accentSoft} 0%,${p.cardBg} 100%);display:flex;flex-direction:column;align-items:center;gap:6px}
.arch-ico{width:44px;height:44px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:${p.darkSurface ? 'rgba(255,255,255,.08)' : '#fff'};color:${p.accent};border:1px solid ${p.cardBorder}}
.arch-frame strong{font-size:13px;color:${p.ink}}
.arch-frame span{font-size:12px;color:${p.muted}}

/* Glowing Prayer Candle Sanctuary */
.sanctuary-card{position:relative;overflow:hidden;border-radius:22px;padding:22px 20px;background:radial-gradient(110% 90% at 50% 0%, #2c1b0e 0%, #170e08 60%, #0d0805 100%);color:#fef3c7;border:1px solid rgba(251,191,36,.28);box-shadow:0 18px 40px rgba(0,0,0,.28)}
.sanctuary-glow{position:absolute;top:-40px;left:50%;transform:translateX(-50%);width:280px;height:140px;background:radial-gradient(circle,rgba(251,191,36,.28),transparent 70%);pointer-events:none}
.sanctuary-head{position:relative;z-index:2;display:flex;justify-content:space-between;align-items:flex-start;gap:14px}
.sanctuary-eyebrow{font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#fbbf24}
.sanctuary-card h3{margin:4px 0 6px;font-size:22px;line-height:1.2;color:#fffbeb;${p.serifTitle ? 'font-family:Georgia,Cambria,serif;' : ''}}
.sanctuary-sub{margin:0;font-size:13px;color:rgba(254,243,199,.78);max-width:440px}
.candle-counter{flex-shrink:0;text-align:center;padding:8px 12px;border-radius:14px;background:rgba(251,191,36,.12);border:1px solid rgba(251,191,36,.26)}
.candle-counter strong{display:block;font-size:20px;color:#fcd34d;line-height:1.1;font-variant-numeric:tabular-nums}
.candle-counter span{font-size:11px;color:rgba(254,243,199,.8)}
.altar-shelf{margin:16px 0 14px;text-align:center}
.altar-row{display:flex;justify-content:center;align-items:flex-end;gap:10px;min-height:48px}
.altar-ledge{height:4px;border-radius:999px;background:linear-gradient(90deg,transparent,rgba(251,191,36,.45),transparent);margin-top:-2px}
.flame{transform-origin:13px 15px;animation:flicker 2.2s ease-in-out infinite}
@keyframes flicker{0%,100%{transform:scale(1) rotate(-1.5deg)}50%{transform:scale(1.08,1.12) rotate(1.8deg)}}
@media(prefers-reduced-motion:reduce){.flame{animation:none}}
.candle-lit-msg{background:rgba(251,191,36,.18);border:1px solid rgba(251,191,36,.5);color:#fef3c7;border-radius:12px;padding:11px 14px;font-size:13px;font-weight:700;margin-bottom:12px}
.candle-form{display:flex;flex-direction:column;gap:9px;position:relative;z-index:2}
.candle-inputs{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.candle-form input{width:100%;padding:11px 13px;border-radius:12px;border:1px solid rgba(251,191,36,.26);background:rgba(255,255,255,.08);color:#fffbeb;font-size:14px}
.candle-form input::placeholder{color:rgba(254,243,199,.52)}
.candle-submit{display:inline-flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:13px 16px;border-radius:12px;border:0;background:linear-gradient(135deg,#f59e0b,#d97706);color:#1c1917;font-size:14px;font-weight:800;cursor:pointer;box-shadow:0 8px 22px rgba(245,158,11,.28)}
.candle-list{list-style:none;padding:0;margin:14px 0 0;border-top:1px solid rgba(251,191,36,.18)}
.candle-list li{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid rgba(251,191,36,.1);font-size:13px;color:rgba(254,243,199,.92)}
.candle-list li:last-child{border-bottom:0;padding-bottom:0}
.c-text{display:flex;align-items:flex-start;gap:7px;min-width:0}
.c-ico{color:#fbbf24;margin-top:2px;flex-shrink:0}
.amen-form{margin:0;flex-shrink:0}
.amen-btn{display:inline-flex;align-items:center;gap:5px;padding:5px 9px;border-radius:999px;border:1px solid rgba(251,191,36,.35);background:rgba(251,191,36,.1);color:#fde68a;font-size:11px;font-weight:700;cursor:pointer}
.amen-btn.done{background:rgba(251,191,36,.28);color:#fffbeb}
.candle-empty-hint{margin:12px 0 0;font-size:12px;color:rgba(254,243,199,.68);text-align:center}

.muted{color:${p.muted};font-size:14px;margin:0}
.btn-outline{display:inline-flex;align-items:center;padding:10px 15px;border-radius:12px;border:1px solid ${p.cardBorder};color:${p.accent};font-weight:700;font-size:13px;text-decoration:none;margin-top:12px}
.giving-card{background:${p.darkSurface ? 'rgba(21,128,61,.14)' : '#f0fdf4'};border-color:${p.darkSurface ? 'rgba(34,197,94,.3)' : '#bbf7d0'}}
.chip-green{font-size:11px;font-weight:800;padding:3px 9px;border-radius:999px;background:rgba(22,163,74,.16);color:${p.darkSurface ? '#86efac' : '#166534'}}
.chip-soft{font-size:11px;font-weight:800;padding:3px 9px;border-radius:999px;background:${p.accentSoft};color:${p.accent}}
.mpesa-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px}
.mpesa-box{padding:11px 13px;border-radius:12px;background:${p.darkSurface ? 'rgba(0,0,0,.22)' : '#ffffff'};border:1px solid ${p.darkSurface ? 'rgba(34,197,94,.25)' : '#dcfce7'}}
.mpesa-row{display:flex;justify-content:space-between;align-items:center;gap:8px}
.copy-mini{padding:5px 10px;border-radius:8px;border:1px solid ${p.darkSurface ? 'rgba(34,197,94,.35)' : '#86efac'};background:transparent;color:${p.darkSurface ? '#86efac' : '#166534'};font-size:11px;font-weight:800;cursor:pointer}
.mpesa-box small{display:block;font-size:11px;color:${p.muted};margin-bottom:2px}
.mpesa-box strong{font-family:ui-monospace,monospace;font-size:16px;color:${p.darkSurface ? '#bbf7d0' : '#14532d'}}
.live-dot{font-size:11px;font-weight:800;padding:3px 9px;border-radius:999px;background:rgba(239,68,68,.15);color:#ef4444}

/* Sticky Section Jump Bar */
.section-nav{position:sticky;top:0;z-index:30;background:${p.darkSurface ? 'rgba(9,17,15,.92)' : 'rgba(251,248,243,.92)'};backdrop-filter:blur(10px);border-bottom:1px solid ${p.cardBorder};padding:10px 16px;overflow-x:auto;-webkit-overflow-scrolling:touch}
.section-nav-inner{max-width:780px;margin:0 auto;display:flex;gap:8px;white-space:nowrap}
.nav-pill{padding:6px 12px;border-radius:999px;font-size:12px;font-weight:700;text-decoration:none;color:${p.ink};background:${p.cardBg};border:1px solid ${p.cardBorder}}
.nav-pill-star{background:#fffbeb;border-color:#fcd34d;color:#92400e}

/* Live Sunday Countdown */
.countdown-pill{display:inline-flex;align-items:center;gap:7px;margin-top:12px;padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);font-size:12px;font-weight:700;color:#fef3c7}
.cd-dot{width:7px;height:7px;border-radius:50%;background:#34d399;box-shadow:0 0 8px #34d399}

/* Verse of the Week */
.verse-card{background:${p.cardBg};border:1px solid ${p.accentBorder};border-left:4px solid ${p.accent};border-radius:18px;padding:18px 20px;box-shadow:0 8px 24px rgba(0,0,0,.04)}
.verse-top{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px}
.verse-eyebrow{font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.1em;color:${p.accent}}
.verse-card blockquote{margin:0;font-family:Georgia,serif;font-size:18px;line-height:1.45;color:${p.ink}}
.verse-card cite{display:block;margin-top:8px;font-style:normal;font-size:13px;font-weight:700;color:${p.muted}}

/* Sermons, Ministries, FAQ, Visit, Testimonies, Pastor Care */
.sermon-list,.testimony-list{display:flex;flex-direction:column;gap:10px;margin-top:12px}
.sermon-item,.testimony-item{padding:13px 15px;border-radius:14px;background:${p.darkSurface ? 'rgba(255,255,255,.04)' : '#faf8f5'};border:1px solid ${p.cardBorder}}
.sermon-meta{font-size:12px;font-weight:700;color:${p.accent};margin-top:3px}
.ministry-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px}
.ministry-tile{padding:14px;border-radius:14px;background:${p.darkSurface ? 'rgba(255,255,255,.04)' : '#faf8f5'};border:1px solid ${p.cardBorder}}
.ministry-top{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap}
.faq-list{display:flex;flex-direction:column;gap:8px;margin-bottom:14px}
.faq-list details{padding:11px 14px;border-radius:12px;background:${p.darkSurface ? 'rgba(255,255,255,.04)' : '#faf8f5'};border:1px solid ${p.cardBorder}}
.faq-list summary{font-weight:700;font-size:14px;cursor:pointer;list-style:none}
.faq-list details p{margin-top:6px;font-size:13px}
.visit-box{padding:15px;border-radius:14px;background:${p.accentSoft};border:1px solid ${p.accentBorder}}
.mini-form{display:flex;flex-direction:column;gap:8px}
.form-row2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.mini-form input,.mini-form select,.mini-form textarea{width:100%;padding:10px 12px;border-radius:11px;border:1px solid ${p.cardBorder};background:${p.cardBg};color:${p.ink};font:inherit;font-size:14px}
.btn-solid{padding:11px 16px;border:0;border-radius:11px;background:${p.accent};color:#fff;font-weight:800;font-size:14px;cursor:pointer;align-self:flex-start}
.btn-solid:disabled{opacity:.6}
.ok-banner{padding:10px 12px;border-radius:11px;background:#dcfce7;border:1px solid #86efac;color:#166534;font-size:13px;font-weight:700;margin-bottom:10px}
.testimony-item p{margin:0 0 8px;font-size:14px;line-height:1.5}
.testimony-foot{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:12px;color:${p.muted}}
.praise-form{margin:0}
.praise-btn{padding:5px 10px;border-radius:999px;border:1px solid ${p.accentBorder};background:${p.accentSoft};color:${p.accent};font-size:11px;font-weight:800;cursor:pointer}
.praise-btn.done{background:${p.accent};color:#fff}

/* 1-Tap Google 5-Star Review Card */
.review-card{background:${p.darkSurface ? 'linear-gradient(135deg,#1f2937,#111827)' : 'linear-gradient(135deg,#fffbeb,#fef3c7)'};border:1px solid ${p.darkSurface ? '#374151' : '#fcd34d'};border-radius:20px;padding:22px;box-shadow:0 10px 28px rgba(245,158,11,.12)}
.review-top{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px}
.stars-row{display:inline-flex;gap:3px}
.review-tag{font-size:11px;font-weight:800;padding:3px 9px;border-radius:999px;background:rgba(245,158,11,.18);color:${p.darkSurface ? '#fcd34d' : '#92400e'}}
.review-card h2{margin:0 0 6px;font-size:19px}
.review-actions{display:flex;flex-wrap:wrap;gap:9px;margin-top:14px}
.btn-review{display:inline-flex;align-items:center;padding:11px 17px;border-radius:12px;background:#d97706;color:#fff;font-weight:800;font-size:14px;text-decoration:none;box-shadow:0 6px 18px rgba(217,119,6,.28)}

/* Photo Lightbox */
.zoomable-img{cursor:zoom-in}
.lightbox{position:fixed;inset:0;background:rgba(0,0,0,.9);display:none;align-items:center;justify-content:center;padding:18px;z-index:90}
.lightbox.open{display:flex}
.lightbox img{max-width:100%;max-height:86vh;border-radius:14px;object-fit:contain}
.lightbox-close{position:absolute;top:16px;right:18px;padding:8px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.3);background:rgba(0,0,0,.6);color:#fff;font-weight:800;cursor:pointer}

.footer{margin-top:26px;padding:18px 0 10px;border-top:1px solid ${p.cardBorder};font-size:12px;color:${p.muted};display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px}
.footer a{color:${p.accent};text-decoration:none;font-weight:700}

/* Sticky Mobile Action Dock */
.mobile-dock{position:fixed;bottom:12px;left:50%;transform:translateX(-50%);width:min(calc(100% - 24px),460px);background:${p.darkSurface ? 'rgba(16,29,25,.94)' : 'rgba(28,25,23,.94)'};backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,.14);border-radius:18px;padding:7px;display:grid;grid-template-columns:repeat(4,1fr);gap:6px;z-index:40;box-shadow:0 12px 32px rgba(0,0,0,.32)}
.dock-btn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:7px 4px;border-radius:12px;color:#fff;text-decoration:none;font-size:11px;font-weight:700}
.dock-btn.dock-hi{background:${p.accent}}
@media(max-width:560px){.welcome-strip,.candle-inputs,.arch-frames,.form-row2{grid-template-columns:1fr}}
</style>
</head>
<body>
<header class="hero">
  <svg class="hero-arch" viewBox="0 0 800 380" preserveAspectRatio="none" aria-hidden="true">
    <path d="M120 380 L120 190 Q400 -40 680 190 L680 380" fill="none" stroke="${p.archStroke}" stroke-width="1.5"/>
    <path d="M190 380 L190 215 Q400 45 610 215 L610 380" fill="none" stroke="${p.archStroke}" stroke-width="1"/>
  </svg>
  <div class="hero-inner">
    <div class="topbar">
      <span class="topbar-pill">${church.status === 'live' ? 'Official Church Page' : 'Free Draft Preview'} · ${escapeHtml(church.city)}</span>
      <a class="topbar-link" href="${escapeHtml(origin)}/c/${escapeHtml(church.slug)}?lite=1">Nokia Lite (11 KB)</a>
    </div>

    ${heroUrl ? `<img class="hero-cover" src="${heroUrl}" alt="${escapeHtml(church.name)}" decoding="async">` : ''}
    ${church.local_greeting ? `<span class="greeting-pill">${escapeHtml(church.local_greeting)}</span>` : ''}

    <div class="brand-row">
      ${logoUrl ? `<img class="logo" src="${logoUrl}" alt="${escapeHtml(church.name)} logo">` : ''}
      <div>
        <div class="eyebrow">${escapeHtml(church.denomination || 'Local Christian Church')} · ${escapeHtml(church.city)}, ${escapeHtml(church.country)}</div>
        <h1>${escapeHtml(church.name)}</h1>
      </div>
    </div>

    <p class="sub">${escapeHtml(church.welcome_text || `Welcome to ${church.name} in ${church.city}, ${church.country}. Come as you are this Sunday.`)}</p>

    <div class="countdown-pill" id="sunday-countdown" data-tz="${tzOffset}"><span class="cd-dot"></span><span>Next Sunday Worship: Calculating...</span></div>

    <div class="cta-row">
      ${telHref ? `<a class="btn btn-primary" href="tel:${escapeHtml(telHref)}">${icons.phone(16)} Call Church</a>` : ''}
      ${waHref ? `<a class="btn btn-wa" href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer">${icons.whatsapp(16)} WhatsApp</a>` : ''}
      <a class="btn btn-glass" href="#prayer-candle">${icons.candle(16)} Light a Candle</a>
      <a class="btn btn-glass" href="#google-review">Review on Google</a>
    </div>
  </div>
</header>

<nav class="section-nav" aria-label="Church sections">
  <div class="section-nav-inner">
    <a class="nav-pill" href="#services">Services</a>
    <a class="nav-pill" href="#sermons">Sermons</a>
    <a class="nav-pill" href="#ministries">Ministries</a>
    ${notices.length > 0 ? '<a class="nav-pill" href="#notices">Notices</a>' : ''}
    <a class="nav-pill" href="#prayer-candle">Pray</a>
    <a class="nav-pill" href="#visit">Plan Visit</a>
    <a class="nav-pill" href="#testimonies">Testimonies</a>
    <a class="nav-pill" href="#pastor-care">Ask Pastor</a>
    <a class="nav-pill nav-pill-star" href="#google-review">5-Star Review</a>
  </div>
</nav>

<main class="wrap">
  <div class="stack">
    ${
      church.announcement
        ? `<section class="notice">
            <div class="notice-top">
              <span class="notice-label">${icons.megaphone(14)} This Week at ${escapeHtml(church.name)}</span>
              <span class="updated-tag">Updated ${escapeHtml(updatedText)}</span>
            </div>
            <p>${escapeHtml(church.announcement)}</p>
          </section>`
        : ''
    }

    ${verseHtml}
    ${audioHtml}
    ${noticesHtml}

    <section id="services" class="card">
      <div class="card-head">
        <h2 class="head-ico">${icons.calendar(15)} Worship &amp; Service Times</h2>
        <a class="link-sm" href="/c/${escapeHtml(church.slug)}/calendar.ics">+ Add to Calendar</a>
      </div>
      ${servicesHtml}
      <div class="welcome-strip">
        <div class="w-item"><strong>Come As You Are</strong>Warm welcome for first-time visitors</div>
        <div class="w-item"><strong>Families Welcome</strong>Children, youth &amp; elders together</div>
        <div class="w-item"><strong>Any Phone Ready</strong>Fast on 3G &amp; Old Nokia Lite</div>
      </div>
    </section>

    ${sermonsHtml}
    ${ministriesHtml}
    ${candleWallHtml}
    ${planVisitHtml}
    ${testimoniesHtml}

    <section class="card">
      <div class="card-head">
        <h2>Our Church Community</h2>
        <a class="link-sm" href="/manage/${escapeHtml(church.slug)}">+ Pastor Photo Upload</a>
      </div>
      ${galleryHtml}
    </section>

    ${pastorCareHtml}
    ${googleReviewHtml}

    <section class="card">
      <div class="card-head">
        <h2 class="head-ico">${icons.mapPin(15)} How to Find Us</h2>
        <a class="link-sm" href="/c/${escapeHtml(church.slug)}/contact.vcf">+ Save Contact</a>
      </div>
      <p class="muted">${escapeHtml(church.directions || church.area || `${church.city}, ${church.country}`)}</p>
      ${church.phone ? `<p style="margin:10px 0 0;font-size:14px"><strong>Phone:</strong> <a class="link-sm" href="tel:${escapeHtml(telHref)}">${escapeHtml(church.phone)}</a></p>` : ''}
      <a class="btn-outline" href="${escapeHtml(mapsHref)}" target="_blank" rel="noopener noreferrer">Open in Google Maps &rarr;</a>
    </section>

    ${givingHtml}
    ${livestreamHtml}
  </div>

  <footer class="footer">
    <span>OpenChurch Africa · Free forever · No ads</span>
    <span>
      <a href="${escapeHtml(origin)}/c/${escapeHtml(church.slug)}?lite=1">Old Nokia View</a> &middot;
      <a href="/c/${escapeHtml(church.slug)}/notices">Monthly Notices</a> &middot;
      <a href="/c/${escapeHtml(church.slug)}/poster">Print A4 Poster</a> &middot;
      <a href="/manage/${escapeHtml(church.slug)}">Pastor Studio</a>
    </span>
  </footer>
</main>

<div id="lightbox" class="lightbox" role="dialog" aria-modal="true">
  <button type="button" class="lightbox-close" id="lightbox-close">Close</button>
  <img id="lightbox-img" src="" alt="">
</div>

<nav class="mobile-dock" aria-label="Quick actions">
  <a class="dock-btn dock-hi" href="${telHref ? `tel:${escapeHtml(telHref)}` : '#prayer-candle'}">${icons.phone(16)}<span>Call</span></a>
  <a class="dock-btn" href="#visit">${icons.calendar(16)}<span>Visit</span></a>
  <a class="dock-btn" href="#prayer-candle">${icons.candle(16)}<span>Pray</span></a>
  <a class="dock-btn" href="#google-review">${icons.mapPin(16)}<span>Review</span></a>
</nav>

<script>
(function(){
  var cd=document.getElementById('sunday-countdown');
  if(cd){
    var tz=Number(cd.getAttribute('data-tz')||3);
    function updateCd(){
      var now=new Date(Date.now()+tz*3600*1000);
      var target=new Date(now.getTime());
      var add=(7-target.getUTCDay())%7;
      target.setUTCDate(target.getUTCDate()+add);
      target.setUTCHours(9,30,0,0);
      if(target.getTime()<=now.getTime()){target.setUTCDate(target.getUTCDate()+7);}
      var diff=Math.max(0,target.getTime()-now.getTime());
      var d=Math.floor(diff/86400000),h=Math.floor((diff%86400000)/3600000),m=Math.floor((diff%3600000)/60000);
      var lbl=d>0?(d+'d '+h+'h '+m+'m'):(h+'h '+m+'m');
      cd.innerHTML='<span class="cd-dot"></span><span>Next Sunday Service in '+lbl+'</span>';
    }
    updateCd();setInterval(updateCd,60000);
  }
  document.querySelectorAll('.copy-mini').forEach(function(b){
    b.addEventListener('click',function(){
      var v=b.getAttribute('data-copy')||'';
      if(navigator.clipboard){navigator.clipboard.writeText(v).then(function(){var t=b.textContent;b.textContent='Copied!';setTimeout(function(){b.textContent=t;},1600);});}
    });
  });
  var lb=document.getElementById('lightbox'),lbImg=document.getElementById('lightbox-img');
  if(lb&&lbImg){
    document.querySelectorAll('.zoomable-img').forEach(function(im){
      im.addEventListener('click',function(){lbImg.src=im.src;lbImg.alt=im.alt;lb.classList.add('open');});
    });
    lb.addEventListener('click',function(e){if(e.target===lb||e.target.id==='lightbox-close')lb.classList.remove('open');});
  }
  function bindAsyncForm(formId,okId,onOk){
    var f=document.getElementById(formId);
    if(!f||!window.fetch)return;
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var btn=f.querySelector('button[type="submit"]');
      if(btn)btn.disabled=true;
      fetch(f.action,{method:'POST',body:new FormData(f),headers:{'Accept':'application/json'}})
        .then(function(r){return r.json();})
        .then(function(d){
          if(!d||!d.ok)return;
          f.reset();
          var ok=document.getElementById(okId);if(ok)ok.style.display='block';
          if(onOk)onOk(d);
        })
        .catch(function(){f.submit();})
        .finally(function(){if(btn)btn.disabled=false;});
    });
  }
  bindAsyncForm('candle-form','candle-lit-banner',function(d){
    var n=document.getElementById('candle-count-num');if(n)n.textContent=String(d.total||1);
    var l=document.getElementById('candle-count-lbl');if(l)l.textContent=(d.total===1?'Candle Lit':'Candles Lit');
    var eh=document.getElementById('candle-empty-hint');if(eh)eh.style.display='none';
    var ul=document.getElementById('candle-list');
    if(ul&&d.candle){
      ul.style.display='block';
      var li=document.createElement('li');
      var left=document.createElement('div');left.className='c-text';
      var strong=document.createElement('strong');strong.textContent=d.candle.first_name||'Anonymous';
      var span=document.createElement('span');span.appendChild(strong);
      span.appendChild(document.createTextNode(d.candle.intention?' — '+d.candle.intention:' lit a candle in prayer'));
      left.appendChild(span);li.appendChild(left);
      ul.insertBefore(li,ul.firstChild);
    }
  });
  bindAsyncForm('visit-form','visit-ok');
  bindAsyncForm('care-form','care-ok');
  bindAsyncForm('testimony-form','testimony-ok',function(d){
    var em=document.getElementById('testimony-empty');if(em)em.style.display='none';
    var list=document.getElementById('testimony-list');
    if(list&&d.testimony){
      var art=document.createElement('article');art.className='testimony-item';
      var p=document.createElement('p');p.textContent='“'+d.testimony.body+'”';
      var foot=document.createElement('div');foot.className='testimony-foot';
      var st=document.createElement('strong');st.textContent='— '+(d.testimony.author_name||'Church Member');
      foot.appendChild(st);art.appendChild(p);art.appendChild(foot);
      list.insertBefore(art,list.firstChild);
    }
  });
  document.querySelectorAll('.amen-form').forEach(function(af){
    af.addEventListener('submit',function(e){
      if(!window.fetch)return;e.preventDefault();
      var b=af.querySelector('.amen-btn');if(b&&b.classList.contains('done'))return;
      fetch(af.action,{method:'POST',headers:{'Accept':'application/json'}})
        .then(function(r){return r.json();})
        .then(function(d){if(d&&d.ok&&b){b.classList.add('done');var num=b.querySelector('.amen-num');if(num)num.textContent=String(d.amen_count);}}).catch(function(){});
    });
  });
  document.querySelectorAll('.praise-form').forEach(function(pf){
    pf.addEventListener('submit',function(e){
      if(!window.fetch)return;e.preventDefault();
      var b=pf.querySelector('.praise-btn');if(b&&b.classList.contains('done'))return;
      fetch(pf.action,{method:'POST',headers:{'Accept':'application/json'}})
        .then(function(r){return r.json();})
        .then(function(d){if(d&&d.ok&&b){b.classList.add('done');var num=b.querySelector('.praise-num');if(num)num.textContent=String(d.praise_count);}}).catch(function(){});
    });
  });
})();
</script>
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
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${robotsMeta(church)}<title>Monthly Notices — ${escapeHtml(church.name)}</title><style>*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,sans-serif;background:${p.pageBg};color:${p.ink};line-height:1.55}.wrap{max-width:680px;margin:0 auto;padding:24px 16px 48px}.back{display:inline-block;margin-bottom:14px;font-size:13px;font-weight:700;color:${p.accent};text-decoration:none}h1{margin:0 0 6px;font-size:26px}.sub{margin:0 0 20px;font-size:14px;color:${p.muted}}.item{background:${p.cardBg};border:1px solid ${p.cardBorder};border-radius:16px;padding:16px 18px;margin-bottom:12px}.item-head{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:15px}.dt{font-size:11px;font-weight:700;padding:3px 8px;border-radius:999px;background:${p.accentSoft};color:${p.accent}}.item p{margin:8px 0 0;font-size:14px;color:${p.muted}}</style></head><body><main class="wrap"><a class="back" href="/c/${escapeHtml(church.slug)}">&larr; Back to ${escapeHtml(church.name)}</a><h1>Monthly Village Noticeboard</h1><p class="sub">${escapeHtml(church.city)}, ${escapeHtml(church.country)} · Updated ${escapeHtml(formatLastUpdated(church.updated_at))}</p>${itemsHtml}</main></body></html>`;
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
 * HOME DIRECTORY PAGE — Lists pilot churches + self-serve claim CTA.
 */
export function renderDirectoryHomeHtml(churches: ChurchRecord[]): string {
  const rows = churches
    .map(
      (c) => `
      <div class="card">
        <div class="row-top">
          <div>
            <h3>${escapeHtml(c.name)}</h3>
            <div class="meta">${escapeHtml(c.area || `${c.city}, ${c.country}`)} &middot; ${escapeHtml(c.template)}${c.short_code > 0 ? ` &middot; Short URL <strong>/${c.short_code}</strong>` : ''}</div>
          </div>
          <span class="pill ${c.status === 'live' ? 'pill-live' : ''}">${c.status === 'live' ? 'LIVE' : 'DRAFT'}</span>
        </div>
        <div class="links">
          <a class="btn-sm btn-dark" href="/c/${escapeHtml(c.slug)}">Smartphone Site</a>
          <a class="btn-sm" href="${c.short_code > 0 ? `/${c.short_code}?lite=1` : `/c/${escapeHtml(c.slug)}?lite=1`}">Old Nokia${c.short_code > 0 ? ` (/${c.short_code})` : ''}</a>
          <a class="btn-sm" href="/c/${escapeHtml(c.slug)}/notices">Monthly Notices</a>
          <a class="btn-sm" href="/c/${escapeHtml(c.slug)}/poster">A4 Poster</a>
          <a class="btn-sm btn-accent" href="/manage/${escapeHtml(c.slug)}">Pastor Studio</a>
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
.hero{background:radial-gradient(120% 90% at 85% 0%,#1e3a6d 0%,#122241 55%,#091224 100%);color:#fff;border-radius:22px;padding:30px 26px;margin-bottom:24px;box-shadow:0 16px 36px rgba(9,18,36,.18)}
.hero h1{margin:0 0 8px;font-size:30px;letter-spacing:-0.02em}
.hero p{margin:0 0 18px;color:rgba(255,255,255,.88);font-size:15px;max-width:720px}
.hero-actions{display:flex;flex-wrap:wrap;gap:10px}
.hero-cta{display:inline-flex;align-items:center;gap:8px;padding:12px 18px;border-radius:12px;background:#f59e0b;color:#1c1917;font-weight:800;font-size:14px;text-decoration:none}
.hero-sec{display:inline-flex;align-items:center;gap:8px;padding:12px 16px;border-radius:12px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);color:#fff;font-weight:700;font-size:14px;text-decoration:none}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:14px}
.card{background:#fff;border:1px solid #e5e2dc;border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:12px;box-shadow:0 4px 16px rgba(0,0,0,.04)}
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
    <p>100% free, fast, modern websites for English-speaking churches across Africa that do not have one yet. Every site works on modern smartphones and old Nokias (~11 KB), includes a Monthly Village Noticeboard, a glowing Free Prayer Candle Sanctuary, and a phone-first Pastor Whisperflow Voice &amp; Photo Studio. Zero ads, zero monthly fees.</p>
    <div class="hero-actions">
      <a class="hero-cta" href="/new">+ Claim a Free Church Website (2 Mins)</a>
      <a class="hero-sec" href="/admin">Give-Away Admin CRM</a>
    </div>
  </header>
  <h2 style="font-size:14px;text-transform:uppercase;letter-spacing:.08em;color:#57534e;margin:0 0 12px">Pilot Churches (${churches.length})</h2>
  <div class="grid">${rows}</div>
</div>
</body>
</html>`;
}
