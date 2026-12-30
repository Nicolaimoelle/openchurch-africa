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
  formatServiceTime12h,
  getCountryTimeZone,
  getCountryUtcOffsetHours,
  parseMinistries,
  parseServiceSchedule,
  parseServices,
  sanitizeUrl
} from './lite-detect';
import { icons } from './icons';
import {
  OUR_FATHER_CSS,
  OUR_FATHER_SCRIPT,
  renderOurFatherModernSection,
  type OurFatherViewState
} from './our-father';

interface ArchitecturalPalette {
  label: string;
  bg: string;
  surface: string;
  surfaceWarm: string;
  accent: string;
  accentDeep: string;
  accentSoft: string;
  gold: string;
  goldSoft: string;
  ink: string;
  inkSoft: string;
  muted: string;
  line: string;
  lineStrong: string;
  headerBg: string;
  dark: boolean;
}

const ARCH_PALETTES: Record<TemplateId, ArchitecturalPalette> = {
  'warm-community': {
    label: 'Warm Community',
    bg: '#fbfaf7',
    surface: '#ffffff',
    surfaceWarm: '#f4efe6',
    accent: '#8c4427',
    accentDeep: '#5c2814',
    accentSoft: '#f9ede6',
    gold: '#b5893e',
    goldSoft: 'rgba(181, 137, 62, 0.14)',
    ink: '#171513',
    inkSoft: '#49433d',
    muted: '#736c64',
    line: 'rgba(23, 21, 19, 0.09)',
    lineStrong: 'rgba(23, 21, 19, 0.18)',
    headerBg: 'rgba(251, 250, 247, 0.88)',
    dark: false
  },
  'classic-sanctuary': {
    label: 'Classic Sanctuary',
    bg: '#f8f7f3',
    surface: '#ffffff',
    surfaceWarm: '#efede6',
    accent: '#1b365d',
    accentDeep: '#10223d',
    accentSoft: '#eaf0f7',
    gold: '#a67c37',
    goldSoft: 'rgba(166, 124, 55, 0.14)',
    ink: '#121620',
    inkSoft: '#404856',
    muted: '#68707f',
    line: 'rgba(18, 22, 32, 0.09)',
    lineStrong: 'rgba(18, 22, 32, 0.18)',
    headerBg: 'rgba(248, 247, 243, 0.88)',
    dark: false
  },
  'modern-worship': {
    label: 'Modern Worship & Youth',
    bg: '#0b1210',
    surface: '#111c18',
    surfaceWarm: '#16241f',
    accent: '#10b981',
    accentDeep: '#059669',
    accentSoft: 'rgba(16, 185, 129, 0.14)',
    gold: '#d4a853',
    goldSoft: 'rgba(212, 168, 83, 0.16)',
    ink: '#f3f7f4',
    inkSoft: '#c2d3c9',
    muted: '#8aa195',
    line: 'rgba(255, 255, 255, 0.10)',
    lineStrong: 'rgba(255, 255, 255, 0.20)',
    headerBg: 'rgba(11, 18, 16, 0.86)',
    dark: true
  }
};

function getArchPalette(church: ChurchRecord): ArchitecturalPalette {
  const base = ARCH_PALETTES[church.template] || ARCH_PALETTES['warm-community'];
  const custom = /^#[0-9a-fA-F]{6}$/.test(church.accent_color || '') ? church.accent_color : '';
  return custom ? { ...base, accent: custom, accentDeep: custom } : base;
}

function robotsMeta(church: ChurchRecord): string {
  return church.status === 'live'
    ? '<meta name="robots" content="index, follow">'
    : '<meta name="robots" content="noindex, nofollow">';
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

function renderFiveStarsSvg(): string {
  const star =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="#d4a853" stroke="#b5893e" stroke-width="1.2" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
  return `<span class="stars-row" aria-label="5 out of 5 stars">${star}${star}${star}${star}${star}</span>`;
}

function splitHeroHeadline(name: string): string {
  const words = name.trim().split(/\s+/);
  if (words.length <= 1) return escapeHtml(name);
  const last = words.pop() || '';
  return `${escapeHtml(words.join(' '))} <em>${escapeHtml(last)}</em>`;
}

/**
 * DANISH MASTER SHELL ARCHITECTURAL CHURCH WEBSITE
 * Matches the craft, spacing, typography (Cormorant Garamond + Plus Jakarta Sans),
 * 2-column split hero, alternating editorial bands, Architectural Guided Photo Slots,
 * and Porsche/Bang & Olufsen restraint of our Danish business master websites.
 */
export function renderChurchModernHtml(
  church: ChurchRecord,
  photos: ChurchPhoto[],
  origin: string,
  candles: PrayerCandle[] = [],
  candleJustLit = false,
  notices: ChurchNotice[] = [],
  sermons: ChurchSermon[] = [],
  testimonies: ChurchTestimony[] = [],
  customBlocks: Array<{ title: string; badge?: string; body: string }> = [],
  ourFather?: OurFatherViewState
): string {
  const p = getArchPalette(church);
  const services = parseServices(church.services_json);
  const ministries = parseMinistries(church.ministries_json);
  const telHref = cleanTelHref(church.phone);
  const waHref = cleanWhatsAppHref(church.whatsapp || church.phone, church.name);
  const liveUrl = sanitizeUrl(church.livestream_url);
  const mapsQuery = encodeURIComponent(`${church.name}, ${church.area || church.city}, ${church.country}`);
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;
  const googleReviewHref = buildGoogleReviewUrl(church);
  const updatedText = formatLastUpdated(church.updated_at);
  const ianaTz = getCountryTimeZone(church.country);
  const tzOffset = getCountryUtcOffsetHours(church.country);
  const isSdaChurch = /\b(adventist|sda)\b/i.test(`${church.denomination || ''} ${church.name || ''}`);
  const hasRealServiceTime = services.some((s) => /\d|\b(?:noon|midnight)\b/i.test(`${s.time} ${s.day}`));
  const parsedSchedule = hasRealServiceTime
    ? parseServiceSchedule(services, {
        isSda: isSdaChurch,
        denomination: church.denomination,
        churchName: church.name
      })
    : [];
  const countdownSlotsAttr = parsedSchedule
    .map((o) => {
      const title =
        o.weekday === 0
          ? 'Sunday Worship'
          : o.weekday === 6 && isSdaChurch
            ? 'Sabbath Worship'
            : o.label || 'Service';
      return `${o.weekday},${o.hour * 60 + o.minute},${o.durationMinutes},${title.replace(/[|,]/g, ' ')},${formatServiceTime12h(o.hour, o.minute)}`;
    })
    .join('|');
  const defaultBannerLabel = isSdaChurch ? 'Sabbath Worship' : 'Sunday Worship';
  const shareUrl = church.short_code > 0 ? `${origin}/${church.short_code}` : `${origin}/c/${church.slug}`;
  const waShareChurchHref = `https://wa.me/?text=${encodeURIComponent(`Join us at ${church.name} in ${church.city}! Service times, monthly notices & prayer wall: ${shareUrl}`)}`;
  const heroPos = church.hero_focus === 'top' ? 'top' : church.hero_focus === 'bottom' ? 'bottom' : 'center';

  const heroImgHtml = church.hero_photo_key
    ? `<img src="/media/${escapeHtml(church.hero_photo_key)}" alt="${escapeHtml(church.name)}" style="object-position:${heroPos}" class="zoomable-img" loading="eager">`
    : `<div class="sanctuary-art">
        <svg class="sanctuary-arch-svg" viewBox="0 0 400 300" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="gArch" x1="0" y1="0" x2="400" y2="300" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#f0c497" stop-opacity="0.48"/>
              <stop offset="100%" stop-color="#b8834a" stop-opacity="0.08"/>
            </linearGradient>
          </defs>
          <path d="M110 290V145C110 84 150 42 200 42C250 42 290 84 290 145V290" stroke="url(#gArch)" stroke-width="1.4"/>
          <path d="M138 290V152C138 106 166 72 200 72C234 72 262 106 262 152V290" stroke="url(#gArch)" stroke-width="1" stroke-dasharray="3 5"/>
          <path d="M200 108V192M168 140H232" stroke="#f0c497" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="200" cy="140" r="56" stroke="#f0c497" stroke-opacity="0.16" stroke-width="1"/>
        </svg>
        <div class="sanctuary-art-top">
          <span class="sanctuary-art-pill">${escapeHtml(church.local_greeting || 'Welcome Home')}</span>
          <span class="sanctuary-art-city">${escapeHtml(church.city)}, ${escapeHtml(church.country)}</span>
        </div>
        <div class="sanctuary-art-foot">
          <div>
            <strong>${escapeHtml(church.name)}</strong>
            <span>${escapeHtml(church.denomination || 'Christian Fellowship')}</span>
          </div>
          <a class="sanctuary-art-btn" href="#visit">Plan a Visit &rarr;</a>
        </div>
      </div>`;

  const logoHtml = church.logo_photo_key
    ? `<img class="brand-logo-img" src="/media/${escapeHtml(church.logo_photo_key)}" alt="${escapeHtml(church.name)} logo">`
    : '<span class="brand-wordmark-line" aria-hidden="true"></span>';

  const primaryService = services[0]
    ? `${services[0].day} · ${services[0].time}`
    : 'Sunday Worship · All Welcome';

  const servicesCardsHtml =
    services.length > 0
      ? services
          .map(
            (s, i) => `
          <article class="service-card" data-reveal>
            <div class="service-num">0${i + 1}</div>
            <h3>${escapeHtml(s.day)}</h3>
            <p class="service-time">${escapeHtml(s.time)}</p>
            <p class="service-note">Doors open 20 minutes early. Families, children, and first-time visitors are warmly welcomed.</p>
          </article>`
          )
          .join('')
      : `<article class="service-card" data-reveal>
          <div class="service-num">01</div>
          <h3>Sunday Worship Service</h3>
          <p class="service-time">Times updated weekly by the Pastor</p>
          <p class="service-note">Call or message the church on WhatsApp to confirm this Sunday's gathering time.</p>
        </article>`;

  const noticesListHtml =
    notices.length > 0
      ? notices
          .slice(0, 5)
          .map(
            (n) => `
          <article class="notice-row">
            <div class="notice-head">
              <strong>${escapeHtml(n.title)}</strong>
              ${n.event_date ? `<span class="tag">${escapeHtml(n.event_date)}</span>` : n.month_label ? `<span class="tag">${escapeHtml(n.month_label)}</span>` : ''}
            </div>
            ${n.body ? `<p>${escapeHtml(n.body)}</p>` : ''}
          </article>`
          )
          .join('')
      : '<p class="empty-note">No monthly notices posted yet. The Pastor can publish monthly village events directly by voice or phone in Pastor Studio.</p>';

  const sermonsListHtml =
    sermons.length > 0
      ? sermons
          .slice(0, 4)
          .map((s) => {
            const mediaHref = sanitizeUrl(s.media_url);
            return `
            <article class="sermon-row">
              <div class="notice-head">
                <strong>${escapeHtml(s.title)}</strong>
                ${s.preached_date ? `<span class="tag">${escapeHtml(s.preached_date)}</span>` : ''}
              </div>
              <div class="sermon-meta">${escapeHtml([s.speaker, s.scripture].filter(Boolean).join(' · '))}</div>
              ${s.summary ? `<p>${escapeHtml(s.summary)}</p>` : ''}
              ${mediaHref ? `<a class="text-link" href="${escapeHtml(mediaHref)}" target="_blank" rel="noopener">Listen / Watch Recording &rarr;</a>` : ''}
            </article>`;
          })
          .join('')
      : '<p class="empty-note">Weekly sermon outlines and scripture notes will appear here as the Pastor shares them.</p>';

  const ministriesListHtml =
    ministries.length > 0
      ? ministries
          .map(
            (m) => `
          <article class="focus-card" data-reveal>
            ${m.schedule ? `<span class="focus-tag">${escapeHtml(m.schedule)}</span>` : '<span class="focus-tag">Fellowship</span>'}
            <h3>${escapeHtml(m.name)}</h3>
            <p>${escapeHtml(m.description || 'Open to all church members and neighbours.')}</p>
          </article>`
          )
          .join('')
      : [
          { name: 'Sunday Worship & Choir', schedule: 'Sundays', desc: 'Congregational worship, choir ministry, and joyful praise.' },
          { name: 'Youth & Young Adults', schedule: 'Saturdays', desc: 'Scripture study, mentorship, music, and community friendship.' },
          { name: 'Women & Men Fellowships', schedule: 'Midweek', desc: 'Prayer circles, family encouragement, and neighbourhood support.' },
          { name: 'Children & Sunday School', schedule: 'During Service', desc: 'Safe, welcoming Bible stories and songs for children.' }
        ]
          .map(
            (m) => `
          <article class="focus-card" data-reveal>
            <span class="focus-tag">${escapeHtml(m.schedule)}</span>
            <h3>${escapeHtml(m.name)}</h3>
            <p>${escapeHtml(m.desc)}</p>
          </article>`
          )
          .join('');

  const galleryHtml =
    photos.length > 0
      ? photos
          .slice(0, 6)
          .map(
            (ph) => `
          <figure class="project-card" data-reveal>
            <div class="project-media">
              <img src="/media/${escapeHtml(ph.r2_key)}" alt="${escapeHtml(ph.caption || church.name)}" class="zoomable-img" loading="lazy">
            </div>
            ${ph.caption ? `<figcaption>${escapeHtml(ph.caption)}</figcaption>` : ''}
          </figure>`
          )
          .join('')
      : [
          { label: '01 · Sanctuary & Choir', title: 'Sunday Worship Atmosphere', desc: 'Add a real photo of the sanctuary, choir, or congregation gathered in worship.' },
          { label: '02 · Fellowship & Tea', title: 'Community After Service', desc: 'Show families, elders, and youth greeting one another outside the church.' },
          { label: '03 · Village Outreach', title: 'Serving Our Neighbours', desc: 'Share moments from food drives, youth days, or prayer walks in the area.' }
        ]
          .map(
            (slot) => `
          <div class="project-slot" data-reveal>
            <span class="slot-label">${escapeHtml(slot.label)}</span>
            <h3>${escapeHtml(slot.title)}</h3>
            <p>${escapeHtml(slot.desc)}</p>
          </div>`
          )
          .join('');

  const altarCandlesCount = Math.min(Math.max(candles.length, 3), 10);
  const altarSvgHtml = Array.from({ length: altarCandlesCount }, (_, i) => renderMiniCandleSvg(i)).join('');

  const candleItemsHtml = candles
    .slice(0, 8)
    .map(
      (c) => `
      <li>
        <div class="c-text">
          <span><strong>${escapeHtml(c.first_name || 'Anonymous')}</strong>${c.intention ? ` — ${escapeHtml(c.intention)}` : ' lit a candle in prayer'}</span>
        </div>
        <form class="amen-form" method="POST" action="/c/${escapeHtml(church.slug)}/candle/${escapeHtml(c.id)}/amen">
          <button type="submit" class="amen-btn">${icons.amen(13)} Amen <span class="amen-num">${c.amen_count || 0}</span></button>
        </form>
      </li>`
    )
    .join('');

  const testimoniesHtml =
    testimonies.length > 0
      ? testimonies
          .slice(0, 5)
          .map(
            (t) => `
          <article class="testimony-item">
            <p>&ldquo;${escapeHtml(t.body)}&rdquo;</p>
            <div class="testimony-foot">
              <strong>&mdash; ${escapeHtml(t.author_name || 'Church Member')}</strong>
              <form class="praise-form" method="POST" action="/c/${escapeHtml(church.slug)}/testimony/${escapeHtml(t.id)}/praise">
                <button type="submit" class="praise-btn">${icons.amen(13)} Praise God <span class="praise-num">${t.praise_count || 0}</span></button>
              </form>
            </div>
          </article>`
          )
          .join('')
      : '<p id="testimony-empty" class="empty-note">Be the first in our congregation to share a short praise report or answered prayer.</p>';

  const audioHtml = church.audio_mime
    ? `<div class="audio-box">
        <div class="audio-label">${icons.mic(15)} <span>${escapeHtml(church.audio_title || "Pastor's Weekly Voice Encouragement")}</span></div>
        <audio controls preload="none" src="/audio/${escapeHtml(church.slug)}" style="width:100%;margin-top:10px"></audio>
      </div>`
    : '';

  const verseText = church.verse_text || 'The Lord bless you and keep you; the Lord make his face shine upon you and give you peace.';
  const verseRef = church.verse_ref || 'Numbers 6:24–26';

  const mobileMoneyLabel = church.mobile_money_label || 'M-Pesa';
  const currencyCode = church.currency_code || 'KES';
  const projectTitle = (church.project_title || '').trim();
  const projectGoal = Number(church.project_goal || 0);
  const projectRaised = Number(church.project_raised || 0);
  const projectPct = projectGoal > 0 ? Math.min(100, Math.round((projectRaised / projectGoal) * 100)) : 0;
  const projectBarHtml = projectTitle
    ? `<div style="margin-top:16px;padding:16px 18px;border-radius:14px;background:var(--surface-warm);border:1px solid var(--line)">
        <div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin-bottom:8px">
          <strong style="font-size:14.5px;color:var(--ink)">${escapeHtml(projectTitle)}</strong>
          ${projectGoal > 0 ? `<span style="font-size:12px;font-weight:700;color:var(--accent)">${projectPct}% reached</span>` : ''}
        </div>
        ${
          projectGoal > 0
            ? `<div style="height:8px;border-radius:999px;background:var(--line);overflow:hidden;margin-bottom:8px"><div style="height:100%;width:${projectPct}%;background:linear-gradient(90deg,var(--accent),var(--gold));border-radius:999px"></div></div>
               <div style="font-size:12.5px;color:var(--muted)"><strong>${escapeHtml(currencyCode)} ${projectRaised.toLocaleString('en-US')}</strong> raised of ${escapeHtml(currencyCode)} ${projectGoal.toLocaleString('en-US')} goal</div>`
            : ''
        }
        ${church.project_note ? `<p style="margin:6px 0 0;font-size:13px;color:var(--muted)">${escapeHtml(church.project_note)}</p>` : ''}
      </div>`
    : '';

  const givingPanelHtml =
    church.show_giving && (church.mpesa_paybill || church.mpesa_account || projectTitle)
      ? `<div class="panel" data-reveal>
          <span class="eyebrow-sm">Supporting the Ministry</span>
          <h3 class="panel-title">${escapeHtml(mobileMoneyLabel)} &amp; Community Giving</h3>
          <p class="panel-lead">Give directly to the church through official ${escapeHtml(mobileMoneyLabel)}. Zero middlemen, zero fees taken by this website.</p>
          ${projectBarHtml}
          <div class="mpesa-box">
            ${
              church.mpesa_paybill
                ? `<div class="mpesa-row">
                    <div><span class="mpesa-lbl">${escapeHtml(mobileMoneyLabel)} Paybill / Number</span><strong>${escapeHtml(church.mpesa_paybill)}</strong></div>
                    <button type="button" class="copy-btn" data-copy="${escapeHtml(church.mpesa_paybill)}">Copy</button>
                  </div>`
                : ''
            }
            ${
              church.mpesa_account
                ? `<div class="mpesa-row">
                    <div><span class="mpesa-lbl">Account / Reference</span><strong>${escapeHtml(church.mpesa_account)}</strong></div>
                    <button type="button" class="copy-btn" data-copy="${escapeHtml(church.mpesa_account)}">Copy</button>
                  </div>`
                : ''
            }
          </div>
          ${
            church.show_livestream && liveUrl
              ? `<div class="live-strip"><span>Unable to attend in person?</span><a class="text-link" href="${escapeHtml(liveUrl)}" target="_blank" rel="noopener">Open Church Livestream &rarr;</a></div>`
              : ''
          }
        </div>`
      : `<div class="panel" data-reveal>
          <span class="eyebrow-sm">Stay Connected</span>
          <h3 class="panel-title">Share &amp; Save Church Details</h3>
          <p class="panel-lead">Save our phone number directly to your contacts, add Sunday worship to your calendar, or invite a neighbour via WhatsApp.</p>
          <div class="btn-row" style="margin-top:18px">
            <a class="btn btn-primary" href="/c/${escapeHtml(church.slug)}/contact.vcf">${icons.phone(15)} Save Church Contact</a>
            <a class="btn btn-outline" href="/c/${escapeHtml(church.slug)}/calendar.ics">${icons.calendar(15)} Add Sunday to Calendar</a>
            <a class="btn btn-outline" href="${escapeHtml(waShareChurchHref)}" target="_blank" rel="noopener">${icons.whatsapp(15)} Share on WhatsApp</a>
          </div>
          ${
            church.show_livestream && liveUrl
              ? `<div class="live-strip"><span>Watch Online</span><a class="text-link" href="${escapeHtml(liveUrl)}" target="_blank" rel="noopener">Open Church Livestream &rarr;</a></div>`
              : ''
          }
        </div>`;

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Church',
    name: church.name,
    address: {
      '@type': 'PostalAddress',
      streetAddress: church.area || church.directions || church.city,
      addressLocality: church.city,
      addressCountry: church.country
    },
    telephone: church.phone || undefined,
    url: `${origin}/c/${church.slug}`
  }).replace(/</g, '\\u003c');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="${p.accent}">
<meta name="apple-mobile-web-app-capable" content="yes">
<link rel="manifest" href="/c/${escapeHtml(church.slug)}/manifest.webmanifest">
${robotsMeta(church)}
<title>${escapeHtml(church.name)} — ${escapeHtml(church.city)}, ${escapeHtml(church.country)}</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23141311'/%3E%3Cpath d='M16 6v20M10 12h12' stroke='%23d4a853' stroke-width='2.6' stroke-linecap='round'/%3E%3C/svg%3E">
<meta name="description" content="${escapeHtml(church.welcome_text || `Welcome to ${church.name} in ${church.city}, ${church.country}. Service times, monthly village notices, and free prayer candles.`)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400;1,9..144,500&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<script type="application/ld+json">${jsonLd}</script>
<style>
:root{
  --bg:${p.bg};
  --surface:${p.surface};
  --surface-warm:${p.surfaceWarm};
  --accent:${p.accent};
  --accent-deep:${p.accentDeep};
  --accent-soft:${p.accentSoft};
  --gold:${p.gold};
  --gold-soft:${p.goldSoft};
  --ink:${p.ink};
  --ink-soft:${p.inkSoft};
  --muted:${p.muted};
  --line:${p.line};
  --line-strong:${p.lineStrong};
  --header-bg:${p.headerBg};
  --font-display:'Fraunces',Georgia,'Times New Roman',serif;
  --font-sans:'Plus Jakarta Sans',system-ui,-apple-system,'Segoe UI',sans-serif;
  --radius-xl:22px;
  --radius-lg:16px;
  --radius-md:12px;
  --radius-pill:999px;
  --shadow-soft:0 10px 30px rgba(15,15,15,${p.dark ? '0.28' : '0.05'});
  --shadow-card:0 18px 44px rgba(15,15,15,${p.dark ? '0.35' : '0.08'});
  --ease:cubic-bezier(.22,1,.36,1);
}
*,*::before,*::after{box-sizing:border-box}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{
  margin:0;
  background:var(--bg);
  color:var(--ink);
  font-family:var(--font-sans);
  font-size:15.5px;
  line-height:1.65;
  overflow-x:hidden;
}
img{max-width:100%;display:block}
a{color:inherit}
.container{width:min(1160px,calc(100% - 40px));margin:0 auto}

/* Utility Bar */
.utility-bar{
  background:${p.dark ? '#070c0a' : '#141311'};
  color:rgba(255,255,255,.82);
  font-size:12px;
  letter-spacing:.02em;
}
.utility-inner{
  display:flex;align-items:center;justify-content:space-between;gap:14px;
  padding:8px 0;flex-wrap:wrap;
}
.utility-left{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.live-dot{
  width:7px;height:7px;border-radius:50%;background:#34d399;display:inline-block;
  box-shadow:0 0 0 3px rgba(52,211,153,.22);
}
.utility-links{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.utility-links a{color:rgba(255,255,255,.78);text-decoration:none;transition:color .2s}
.utility-links a:hover{color:#fff}

/* Sticky Frosted Site Header */
.site-header{
  position:sticky;top:0;z-index:40;
  background:var(--header-bg);
  backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);
  border-bottom:1px solid var(--line);
}
.header-inner{
  min-height:74px;display:flex;align-items:center;justify-content:space-between;gap:20px;
  padding:10px 0;
}
.brand-link{display:inline-flex;align-items:center;gap:12px;text-decoration:none;min-width:0}
.brand-wordmark-line{
  width:3px;height:34px;border-radius:3px;flex-shrink:0;
  background:linear-gradient(180deg,var(--gold),var(--accent));
}
.brand-logo-img{width:38px;height:38px;object-fit:contain;border-radius:8px;flex-shrink:0}
.brand-text{min-width:0}
.brand-name{
  display:block;font-family:var(--font-display);font-size:23px;font-weight:600;
  line-height:1.05;letter-spacing:-.01em;color:var(--ink);
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:360px;
}
.brand-sub{
  display:block;font-size:11px;font-weight:600;letter-spacing:.12em;
  text-transform:uppercase;color:var(--muted);margin-top:2px;white-space:nowrap;
}
.nav-links{display:flex;align-items:center;gap:18px}
.nav-links a{
  font-size:13.5px;font-weight:500;color:var(--ink-soft);text-decoration:none;
  transition:color .2s;white-space:nowrap;
}
.nav-links a:hover{color:var(--accent)}
.header-actions{display:flex;align-items:center;gap:10px;flex-shrink:0}
section[id]{scroll-margin-top:96px}

/* Buttons */
.btn{
  display:inline-flex;align-items:center;justify-content:center;gap:8px;
  padding:12px 22px;border-radius:var(--radius-pill);
  font-family:var(--font-sans);font-size:13.5px;font-weight:600;
  text-decoration:none;cursor:pointer;border:1px solid transparent;
  transition:transform .22s var(--ease),background .22s var(--ease),border-color .22s,box-shadow .22s;
  white-space:nowrap;
}
.btn:hover{transform:translateY(-1px)}
.btn-primary{
  background:var(--accent);color:#fff;
  box-shadow:0 8px 20px rgba(0,0,0,${p.dark ? '0.32' : '0.12'});
}
.btn-primary:hover{background:var(--accent-deep)}
.btn-outline{
  background:var(--surface);color:var(--ink);border-color:var(--line-strong);
}
.btn-outline:hover{border-color:var(--accent);color:var(--accent)}
.btn-ghost{
  background:transparent;color:var(--ink-soft);border-color:var(--line);
  padding:10px 16px;font-size:13px;
}
.btn-ghost:hover{border-color:var(--line-strong);color:var(--ink)}
.btn-gold{background:var(--gold);color:#141210;font-weight:700}
.btn-gold:hover{filter:brightness(1.06)}
.btn-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}

/* SonHøj-Grade Dark Graphite Architectural Hero */
.hero{
  position:relative;overflow:hidden;
  padding:74px 0 82px;
  background:
    radial-gradient(880px 500px at 84% 12%,rgba(184,131,74,.16),transparent 64%),
    radial-gradient(640px 440px at 14% 88%,rgba(184,131,74,.10),transparent 60%),
    linear-gradient(160deg,#1b1d21 0%,#141518 60%,#101113 100%);
  color:#f5f3ef;
  border-bottom:1px solid rgba(255,255,255,.08);
}
.hero::before{
  content:'';position:absolute;inset:0;pointer-events:none;
  background-image:
    linear-gradient(to right,rgba(255,255,255,.032) 1px,transparent 1px),
    linear-gradient(to bottom,rgba(255,255,255,.032) 1px,transparent 1px);
  background-size:60px 60px;
  mask-image:radial-gradient(ellipse at 72% 42%,#000 18%,transparent 76%);
}
.hero-grid{
  position:relative;z-index:2;
  display:grid;grid-template-columns:minmax(0,1.06fr) minmax(0,.94fr);
  gap:52px;align-items:center;
}
.eyebrow{
  display:inline-flex;align-items:center;gap:12px;
  font-size:11px;font-weight:700;letter-spacing:.17em;text-transform:uppercase;
  color:#e5b784;margin-bottom:16px;
}
.eyebrow::before{content:'';width:22px;height:2px;background:var(--accent);display:inline-block}
.greeting-pill{
  display:inline-block;margin-left:6px;padding:4px 11px;border-radius:var(--radius-pill);
  background:rgba(240,196,151,.14);border:1px solid rgba(240,196,151,.28);
  color:#f0c497;font-size:11px;font-weight:700;letter-spacing:.08em;
}
.hero h1{
  margin:0 0 18px;
  font-family:var(--font-display);
  font-size:clamp(38px,4.8vw,62px);
  font-weight:500;line-height:1.05;letter-spacing:-.025em;color:#ffffff;
}
.hero h1 em{font-style:italic;color:#f0c497;font-weight:400}
.hero-lead{
  margin:0 0 28px;font-size:16.5px;line-height:1.68;color:rgba(245,243,239,.80);max-width:540px;
}
.hero .btn-outline{
  background:rgba(255,255,255,.07);color:#f5f3ef;border-color:rgba(255,255,255,.22);
}
.hero .btn-outline:hover{
  background:rgba(255,255,255,.14);border-color:rgba(240,196,151,.55);color:#ffffff;
}
.hero .btn-ghost{
  color:rgba(245,243,239,.88);border-color:rgba(255,255,255,.22);background:rgba(255,255,255,.04);
}
.hero .btn-ghost:hover{
  color:#ffffff;border-color:rgba(240,196,151,.55);background:rgba(255,255,255,.11);
}
.hero-facts{
  display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;
  margin-top:36px;padding-top:24px;border-top:1px solid rgba(255,255,255,.12);
}
.fact-label{
  display:block;font-size:10.5px;font-weight:700;letter-spacing:.14em;
  text-transform:uppercase;color:rgba(245,243,239,.52);margin-bottom:4px;
}
.fact-val{
  display:block;font-size:13.5px;font-weight:600;color:#f5f3ef;line-height:1.38;
}

/* Hero Photo Frame & Architectural Sanctuary Card */
.photo-frame{
  position:relative;aspect-ratio:4/3;border-radius:var(--radius-xl);overflow:hidden;
  background:#1c1e22;border:1px solid rgba(255,255,255,.14);
  box-shadow:0 42px 90px -44px rgba(0,0,0,.92);
}
.photo-frame img{width:100%;height:100%;object-fit:cover;cursor:zoom-in;transition:transform .8s var(--ease)}
.photo-frame:hover img{transform:scale(1.025)}
.sanctuary-art{
  position:relative;width:100%;height:100%;padding:22px;
  display:flex;flex-direction:column;justify-content:space-between;
  background:
    radial-gradient(circle at 50% 38%,rgba(240,196,151,.15),transparent 62%),
    linear-gradient(155deg,#212328 0%,#141518 100%);
}
.sanctuary-arch-svg{
  position:absolute;inset:0;width:100%;height:100%;pointer-events:none;
}
.sanctuary-art-top{
  position:relative;z-index:2;display:flex;justify-content:space-between;align-items:center;gap:10px;
}
.sanctuary-art-pill{
  padding:5px 12px;border-radius:999px;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;
  background:rgba(21,22,24,.72);backdrop-filter:blur(10px);border:1px solid rgba(240,196,151,.32);color:#f0c497;
}
.sanctuary-art-city{
  font-size:11.5px;font-weight:600;color:rgba(245,243,239,.68);letter-spacing:.04em;
}
.sanctuary-art-foot{
  position:relative;z-index:2;
  display:flex;justify-content:space-between;align-items:flex-end;gap:12px;
  padding:14px 16px;border-radius:14px;
  background:rgba(16,17,19,.74);backdrop-filter:blur(12px);
  border:1px solid rgba(255,255,255,.10);
}
.sanctuary-art-foot strong{
  display:block;font-family:var(--font-display);font-size:18px;font-weight:500;color:#fff;line-height:1.15;
}
.sanctuary-art-foot span{
  display:block;font-size:12px;color:rgba(245,243,239,.66);margin-top:2px;
}
.sanctuary-art-btn{
  font-size:12px;font-weight:700;color:#f0c497;text-decoration:none;white-space:nowrap;
  padding:6px 12px;border-radius:999px;border:1px solid rgba(240,196,151,.32);
  background:rgba(240,196,151,.08);transition:background .2s;
}
.sanctuary-art-btn:hover{background:rgba(240,196,151,.18)}
.photo-guide{
  width:100%;height:100%;padding:22px;display:flex;align-items:center;justify-content:center;
  background:
    radial-gradient(circle at 85% 15%,var(--gold-soft),transparent 55%),
    linear-gradient(160deg,var(--surface) 0%,var(--surface-warm) 100%);
}
.photo-guide-inner{
  width:100%;height:100%;border:1.5px dashed var(--line-strong);border-radius:16px;
  padding:28px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;
}
.guide-badge{
  display:inline-flex;align-items:center;gap:8px;padding:5px 12px;border-radius:var(--radius-pill);
  background:var(--gold-soft);color:var(--gold);font-size:11px;font-weight:700;
  letter-spacing:.1em;text-transform:uppercase;margin-bottom:14px;
}
.guide-dot{width:6px;height:6px;border-radius:50%;background:var(--gold)}
.photo-guide h3{
  margin:0 0 8px;font-family:var(--font-display);font-size:28px;font-weight:600;
  line-height:1.15;color:var(--ink);
}
.photo-guide p{margin:0 0 18px;font-size:13.5px;color:var(--ink-soft);line-height:1.6;max-width:340px}
.guide-link{font-size:13px;font-weight:700;color:var(--accent);text-decoration:none}
.guide-link:hover{text-decoration:underline}

/* Architectural Sections */
.section{padding:76px 0;background:var(--bg);border-bottom:1px solid var(--line)}
.section-warm{padding:76px 0;background:var(--surface-warm);border-bottom:1px solid var(--line)}
.section-head{
  display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.85fr);
  gap:32px;align-items:end;margin-bottom:42px;
}
.section-head h2{
  margin:0;font-family:var(--font-display);font-size:clamp(30px,3.6vw,44px);
  font-weight:600;line-height:1.08;letter-spacing:-.015em;color:var(--ink);
}
.section-head p{margin:0;font-size:15px;color:var(--ink-soft);line-height:1.65}

/* Weekly Announcement + Scripture Band */
.spotlight-grid{display:grid;grid-template-columns:1.1fr .9fr;gap:28px;align-items:stretch}
.panel{
  background:var(--surface);border:1px solid var(--line);border-radius:var(--radius-xl);
  padding:32px;box-shadow:var(--shadow-soft);
}
.eyebrow-sm{
  display:block;font-size:11px;font-weight:700;letter-spacing:.14em;
  text-transform:uppercase;color:var(--gold);margin-bottom:10px;
}
.panel-title{
  margin:0 0 10px;font-family:var(--font-display);font-size:28px;font-weight:600;
  line-height:1.12;color:var(--ink);
}
.panel-lead{margin:0 0 18px;font-size:14.5px;color:var(--ink-soft);line-height:1.6}
.announcement-text{font-size:17px;line-height:1.65;color:var(--ink);margin:0 0 18px}
.scripture-panel{
  background:var(--surface);border:1px solid var(--line);border-left:3px solid var(--gold);
  border-radius:var(--radius-xl);padding:32px;display:flex;flex-direction:column;justify-content:center;
  box-shadow:var(--shadow-soft);
}
.scripture-quote{
  margin:0 0 14px;font-family:var(--font-display);font-style:italic;
  font-size:clamp(24px,2.6vw,31px);line-height:1.28;color:var(--ink);
}
.scripture-ref{font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--gold)}
.audio-box{
  margin-top:18px;padding:16px 18px;border-radius:var(--radius-lg);
  background:var(--surface-warm);border:1px solid var(--line);
}
.audio-label{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700;color:var(--ink)}

/* Service Cards (responsive numbered Danish cards) */
.service-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:22px}
.service-card{
  background:var(--surface);border:1px solid var(--line);border-top:3px solid var(--accent);
  border-radius:var(--radius-lg);padding:28px 24px;box-shadow:var(--shadow-soft);
}
.service-num{
  font-family:var(--font-display);font-style:italic;font-size:32px;font-weight:600;
  color:var(--gold);line-height:1;margin-bottom:14px;
}
.service-card h3{margin:0 0 6px;font-family:var(--font-display);font-size:25px;font-weight:600;color:var(--ink)}
.service-time{margin:0 0 12px;font-size:15px;font-weight:700;color:var(--accent)}
.service-note{margin:0;font-size:13.5px;color:var(--ink-soft);line-height:1.55}

/* Calm Steps (First-Visit Newcomer Guide) */
.calm-steps{
  display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;
  margin-top:32px;padding-top:32px;border-top:1px solid var(--line);
}
.calm-step{
  display:flex;gap:14px;align-items:flex-start;
  padding:18px 20px;border-radius:var(--radius-lg);background:var(--surface-warm);border:1px solid var(--line);
}
.calm-num{
  font-family:var(--font-display);font-size:24px;font-weight:600;color:var(--gold);line-height:1;flex-shrink:0;
}
.calm-step strong{display:block;font-size:14.5px;margin-bottom:3px;color:var(--ink)}
.calm-step span{display:block;font-size:13px;color:var(--ink-soft);line-height:1.5}

/* 2-Col Booking / Editorial Panels */
.booking-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:28px;align-items:start}
.notice-row,.sermon-row{padding:15px 0;border-bottom:1px solid var(--line)}
.notice-row:last-child,.sermon-row:last-child{border-bottom:0;padding-bottom:0}
.notice-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
.notice-head strong{font-size:15px;color:var(--ink);line-height:1.35}
.tag{
  flex-shrink:0;font-size:11px;font-weight:700;padding:4px 10px;border-radius:var(--radius-pill);
  background:var(--accent-soft);color:var(--accent);white-space:nowrap;
}
.notice-row p,.sermon-row p{margin:6px 0 0;font-size:13.5px;color:var(--ink-soft);line-height:1.55}
.sermon-meta{font-size:12.5px;font-weight:600;color:var(--gold);margin-top:4px}
.text-link{display:inline-block;margin-top:12px;font-size:13.5px;font-weight:700;color:var(--accent);text-decoration:none}
.text-link:hover{text-decoration:underline}
.empty-note{margin:0;font-size:14px;color:var(--muted);font-style:italic}

/* 4-Col Ministries Focus Grid */
.focus-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}
.focus-card{
  background:var(--surface);border:1px solid var(--line);border-top:3px solid var(--gold);
  border-radius:var(--radius-lg);padding:24px 20px;box-shadow:var(--shadow-soft);
}
.focus-tag{
  display:inline-block;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;
  color:var(--gold);margin-bottom:10px;
}
.focus-card h3{margin:0 0 8px;font-family:var(--font-display);font-size:23px;font-weight:600;line-height:1.15;color:var(--ink)}
.focus-card p{margin:0;font-size:13.5px;color:var(--ink-soft);line-height:1.55}

/* Full-Width Dark Obsidian Prayer Candle Sanctuary Band */
.sanctuary-band{
  padding:84px 0;
  background:
    radial-gradient(60% 80% at 20% 0%,rgba(212,168,83,.14),transparent 65%),
    radial-gradient(50% 60% at 85% 100%,rgba(181,137,62,.10),transparent 65%),
    #0e1114;
  color:#f5f2eb;
  border-bottom:1px solid rgba(255,255,255,.08);
}
.sanctuary-grid{display:grid;grid-template-columns:.95fr 1.05fr;gap:40px;align-items:start}
.sanctuary-band h2{
  margin:0 0 12px;font-family:var(--font-display);font-size:clamp(32px,3.8vw,46px);
  font-weight:600;line-height:1.08;color:#fff;
}
.sanctuary-lead{margin:0 0 24px;color:rgba(245,242,235,.78);font-size:15px;line-height:1.65}
.altar-bar{
  display:flex;align-items:flex-end;justify-content:center;gap:6px;
  padding:18px 16px 10px;border-radius:var(--radius-lg);
  background:rgba(255,255,255,.04);border:1px solid rgba(212,168,83,.22);margin-bottom:18px;
}
.altar-candle .flame{transform-origin:13px 15px;animation:flicker 2.6s ease-in-out infinite}
@keyframes flicker{0%,100%{transform:scale(1) rotate(-1deg);opacity:.95}50%{transform:scale(1.06,1.12) rotate(1.5deg);opacity:1}}
.candle-stat{
  display:inline-flex;align-items:baseline;gap:8px;margin-bottom:18px;
  font-family:var(--font-display);font-size:28px;color:#f6d38b;
}
.candle-stat span:last-child{font-family:var(--font-sans);font-size:13px;text-transform:uppercase;letter-spacing:.12em;color:rgba(255,255,255,.72)}
.sanctuary-panel{
  background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);
  border-radius:var(--radius-xl);padding:28px;
}
.candle-list{list-style:none;margin:20px 0 0;padding:0;display:flex;flex-direction:column;gap:10px}
.candle-list li{
  display:flex;justify-content:space-between;align-items:center;gap:12px;
  padding:12px 14px;border-radius:12px;background:rgba(255,255,255,.05);
  border:1px solid rgba(255,255,255,.09);font-size:13.5px;color:#f5f2eb;
}
.amen-btn,.praise-btn{
  display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:var(--radius-pill);
  border:1px solid rgba(212,168,83,.42);background:rgba(212,168,83,.12);color:#f6d38b;
  font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;transition:background .2s;
}
.amen-btn:hover,.amen-btn.done{background:#d4a853;color:#141210}
.praise-btn{border-color:var(--line-strong);background:var(--surface-warm);color:var(--accent)}
.praise-btn:hover,.praise-btn.done{background:var(--accent);color:#fff;border-color:var(--accent)}

/* Gallery 3-Col Grid */
.project-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}
.project-card{margin:0;background:var(--surface);border:1px solid var(--line);border-radius:var(--radius-lg);overflow:hidden;box-shadow:var(--shadow-soft)}
.project-media{aspect-ratio:4/3;overflow:hidden;background:var(--surface-warm)}
.project-media img{width:100%;height:100%;object-fit:cover;cursor:zoom-in;transition:transform .5s var(--ease)}
.project-card:hover .project-media img{transform:scale(1.03)}
.project-card figcaption{padding:14px 16px;font-size:13.5px;color:var(--ink-soft)}
.project-slot{
  border:1.5px dashed var(--line-strong);border-radius:var(--radius-lg);padding:28px 24px;
  background:var(--surface);display:flex;flex-direction:column;justify-content:center;min-height:210px;
}
.slot-label{font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--gold);margin-bottom:10px}
.project-slot h3{margin:0 0 8px;font-family:var(--font-display);font-size:24px;font-weight:600;color:var(--ink)}
.project-slot p{margin:0;font-size:13.5px;color:var(--ink-soft);line-height:1.55}

/* Forms */
.form-stack{display:flex;flex-direction:column;gap:12px}
.form-row{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.field label{display:block;font-size:12px;font-weight:600;color:var(--ink-soft);margin-bottom:5px}
.sanctuary-band .field label{color:rgba(245,242,235,.8)}
.input,.textarea{
  width:100%;padding:12px 14px;border-radius:var(--radius-md);
  border:1px solid var(--line-strong);background:var(--bg);color:var(--ink);
  font-family:var(--font-sans);font-size:14px;outline:none;transition:border-color .2s;
}
.input:focus,.textarea:focus{border-color:var(--accent)}
.sanctuary-band .input{
  background:rgba(255,255,255,.07);border-color:rgba(255,255,255,.18);color:#fff;
}
.sanctuary-band .input::placeholder{color:rgba(255,255,255,.5)}
.textarea{min-height:84px;resize:vertical}
.ok-banner{
  display:none;padding:12px 14px;border-radius:12px;margin-bottom:14px;
  background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;font-size:13.5px;font-weight:600;
}
.sanctuary-band .ok-banner{background:rgba(16,185,129,.16);border-color:rgba(52,211,153,.4);color:#a7f3d0}

/* Testimonies & 5-Star Google Review */
.testimony-item{padding:16px 0;border-bottom:1px solid var(--line)}
.testimony-item:last-child{border-bottom:0}
.testimony-item p{margin:0 0 10px;font-family:var(--font-display);font-style:italic;font-size:21px;line-height:1.35;color:var(--ink)}
.testimony-foot{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:13px;color:var(--muted)}
.stars-row{display:inline-flex;gap:3px;align-items:center;margin-bottom:12px}
.review-panel{
  background:linear-gradient(155deg,var(--surface) 0%,var(--surface-warm) 100%);
  border:1px solid var(--line);border-top:3px solid var(--gold);
  border-radius:var(--radius-xl);padding:32px;box-shadow:var(--shadow-soft);
}

/* M-Pesa & Directions */
.mpesa-box{display:flex;flex-direction:column;gap:10px;margin-top:16px}
.mpesa-row{
  display:flex;justify-content:space-between;align-items:center;gap:12px;
  padding:14px 16px;border-radius:var(--radius-md);background:var(--surface-warm);border:1px solid var(--line);
}
.mpesa-lbl{display:block;font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}
.mpesa-row strong{font-size:17px;letter-spacing:.03em;color:var(--ink)}
.copy-btn{
  padding:7px 14px;border-radius:var(--radius-pill);border:1px solid var(--line-strong);
  background:var(--surface);color:var(--ink);font-size:12px;font-weight:700;cursor:pointer;
}
.copy-btn:hover{border-color:var(--accent);color:var(--accent)}
.live-strip{
  margin-top:18px;padding-top:16px;border-top:1px solid var(--line);
  display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:13.5px;color:var(--ink-soft);
}

/* Footer */
.site-footer{padding:48px 0 64px;background:var(--bg);font-size:13.5px;color:var(--muted)}
.footer-grid{display:flex;justify-content:space-between;align-items:flex-start;gap:24px;flex-wrap:wrap}
.footer-brand{font-family:var(--font-display);font-size:24px;font-weight:600;color:var(--ink);margin-bottom:6px}
.footer-links{display:flex;flex-wrap:wrap;gap:16px}
.footer-links a{text-decoration:none;color:var(--ink-soft);font-weight:500}
.footer-links a:hover{color:var(--accent)}

/* Lightbox */
.lightbox{
  position:fixed;inset:0;z-index:100;background:rgba(10,10,10,.9);
  display:none;align-items:center;justify-content:center;padding:24px;
}
.lightbox.open{display:flex}
.lightbox img{max-width:92vw;max-height:86vh;border-radius:12px;box-shadow:0 24px 60px rgba(0,0,0,.5)}
.lightbox-close{
  position:absolute;top:20px;right:24px;background:rgba(255,255,255,.14);color:#fff;
  border:0;width:42px;height:42px;border-radius:50%;font-size:22px;cursor:pointer;
}

/* Floating Pure Circular Pastor & Staff App Button (SonHøj Emblem Style) */
.pastor-orb-btn{
  position:fixed;right:20px;bottom:20px;z-index:45;
  width:54px;height:54px;border-radius:50%;
  background:linear-gradient(145deg,#1b1d21,#101113);color:#f0c497;text-decoration:none;
  border:1.5px solid rgba(240,196,151,.55);
  box-shadow:0 14px 32px rgba(0,0,0,.32),0 0 0 4px rgba(240,196,151,.12);
  display:grid;place-items:center;
  transition:transform .24s var(--ease),box-shadow .24s var(--ease);
}
.pastor-orb-btn:hover{transform:scale(1.07);box-shadow:0 18px 38px rgba(0,0,0,.4),0 0 0 6px rgba(240,196,151,.22)}

/* Mobile Floating Pill Dock */
.mobile-dock{display:none}

/* Progressive Scroll Reveal */
.js-reveal [data-reveal]{opacity:0;transform:translateY(16px);transition:opacity .65s var(--ease),transform .65s var(--ease)}
.js-reveal [data-reveal].in{opacity:1;transform:none}

@media (max-width:980px){
  .nav-links{display:none}
  .hero-grid,.section-head,.spotlight-grid,.sanctuary-grid,.booking-grid{grid-template-columns:1fr;gap:28px}
  .service-grid,.calm-steps,.project-grid{grid-template-columns:1fr 1fr}
  .focus-grid{grid-template-columns:1fr 1fr}
}
@media (max-width:680px){
  body{padding-bottom:84px}
  .container{width:calc(100% - 28px)}
  .hero{padding:36px 0 48px}
  .section,.section-warm,.sanctuary-band{padding:52px 0}
  .header-actions .btn-outline{display:none}
  .brand-name{font-size:20px;max-width:210px}
  .hero-facts,.service-grid,.calm-steps,.focus-grid,.project-grid,.form-row{grid-template-columns:1fr}
  .panel,.review-panel,.scripture-panel,.sanctuary-panel{padding:22px}
  .mobile-dock{
    position:fixed;left:12px;right:12px;bottom:max(12px,env(safe-area-inset-bottom));z-index:50;
    display:grid;grid-template-columns:repeat(4,1fr);gap:6px;
    padding:7px;border-radius:var(--radius-pill);
    background:${p.dark ? 'rgba(17,28,24,.94)' : 'rgba(20,19,17,.94)'};
    backdrop-filter:blur(12px);box-shadow:0 14px 34px rgba(0,0,0,.28);
  }
  .mobile-dock a{
    display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;
    padding:8px 4px;border-radius:var(--radius-pill);text-decoration:none;
    color:#fff;font-size:11px;font-weight:600;
  }
  .mobile-dock a.dock-primary{background:var(--accent);color:#fff}
  .pastor-orb-btn{right:14px;bottom:84px;width:48px;height:48px}
}
@media (prefers-reduced-motion:reduce){
  .js-reveal [data-reveal]{opacity:1;transform:none;transition:none}
  .altar-candle .flame{animation:none}
}
${OUR_FATHER_CSS}
</style>
</head>
<body>
<div class="utility-bar">
  <div class="container utility-inner">
    <div class="utility-left">
      <span class="live-dot" aria-hidden="true"></span>
      <span id="sunday-countdown" data-iana="${escapeHtml(ianaTz)}" data-tz="${tzOffset}" data-day="${isSdaChurch ? 6 : 0}"${countdownSlotsAttr ? ` data-slots="${escapeHtml(countdownSlotsAttr)}"` : ''}>${defaultBannerLabel} · ${escapeHtml(church.city)}, ${escapeHtml(church.country)}</span>
      <span>&middot; Updated ${escapeHtml(updatedText)}</span>
    </div>
    <div class="utility-links">
      <a href="/c/${escapeHtml(church.slug)}/resources">Hymns &amp; Lessons</a>
      <a href="/c/${escapeHtml(church.slug)}?lite=1">Old Nokia Lite</a>
      <a href="/c/${escapeHtml(church.slug)}/poster">A4 Poster</a>
    </div>
  </div>
</div>
${(() => {
  const s = (church.church_season || 'normal').toLowerCase();
  const seasons: Record<string, { label: string; sub: string; bg: string }> = {
    easter: { label: 'He Is Risen · Easter Celebration Season', sub: 'Join us for Resurrection Worship & Fellowship', bg: 'linear-gradient(90deg,#5b21b6,#8c6d32)' },
    christmas: { label: 'Christmas & Advent Season', sub: 'Celebrating the Birth of Christ — All Families Welcome', bg: 'linear-gradient(90deg,#7f1d1d,#14532d)' },
    harvest: { label: 'Harvest & Thanksgiving Season', sub: 'Giving Thanks Together for God’s Faithfulness', bg: 'linear-gradient(90deg,#78350f,#b45309)' },
    fasting: { label: '21-Day Fasting & Prayer Season', sub: 'Seeking God Together in Prayer, Scripture & Unity', bg: 'linear-gradient(90deg,#1e3a5f,#334155)' },
    revival: { label: 'Revival & Youth Conference Week', sub: 'Special Evening Services — Invite a Friend or Neighbour', bg: 'linear-gradient(90deg,#8c4427,#141311)' }
  };
  const info = seasons[s];
  if (!info) return '';
  return `<div style="background:${info.bg};color:#fff;padding:10px 16px;text-align:center;font-size:13px;letter-spacing:.01em"><strong>${escapeHtml(info.label)}</strong> &nbsp;&middot;&nbsp; <span style="opacity:.9">${escapeHtml(info.sub)}</span></div>`;
})()}

<header class="site-header">
  <div class="container header-inner">
    <a class="brand-link" href="#top">
      ${logoHtml}
      <div class="brand-text">
        <span class="brand-name">${escapeHtml(church.name)}</span>
        <span class="brand-sub">${escapeHtml(church.denomination || 'Community Church')} &middot; ${escapeHtml(church.city)}</span>
      </div>
    </a>
    <nav class="nav-links" aria-label="Church navigation">
      <a href="#services">Services</a>
      <a href="#notices">Noticeboard</a>
      <a href="#ministries">Ministries</a>
      <a href="#our-father">Our Father</a>
      <a href="#prayer">Prayer Candles</a>
      <a href="#find-us">Find Us</a>
    </nav>
    <div class="header-actions">
      ${waHref ? `<a class="btn btn-outline" href="${escapeHtml(waHref)}" target="_blank" rel="noopener">${icons.whatsapp(15)} WhatsApp</a>` : ''}
      <a class="btn btn-primary" href="#visit">Plan a Visit</a>
    </div>
  </div>
</header>

<main id="top">
  <!-- 1. 2-COLUMN ARCHITECTURAL SPLIT HERO -->
  <section class="hero">
    <div class="container hero-grid">
      <div>
        <div class="eyebrow">
          <span>${escapeHtml(church.city)}, ${escapeHtml(church.country)}</span>
          ${church.local_greeting ? `<span class="greeting-pill">${escapeHtml(church.local_greeting)}</span>` : ''}
        </div>
        <h1>${splitHeroHeadline(church.name)}</h1>
        <p class="hero-lead">${escapeHtml(church.welcome_text || `Welcome to ${church.name} in ${church.city}. Whether you are visiting for the first time or looking for a church home, there is a place for you here.`)}</p>
        <div class="btn-row">
          <a class="btn btn-primary" href="#visit">Plan Your First Visit</a>
          ${waHref ? `<a class="btn btn-outline" href="${escapeHtml(waHref)}" target="_blank" rel="noopener">${icons.whatsapp(15)} WhatsApp Church</a>` : telHref ? `<a class="btn btn-outline" href="tel:${escapeHtml(telHref)}">${icons.phone(15)} Call Church</a>` : ''}
          <a class="btn btn-ghost" href="/c/${escapeHtml(church.slug)}/calendar.ics">${icons.calendar(15)} Save Sunday</a>
        </div>
        <div class="hero-facts">
          <div>
            <span class="fact-label">Main Gathering</span>
            <span class="fact-val">${escapeHtml(primaryService)}</span>
          </div>
          <div>
            <span class="fact-label">Neighbourhood</span>
            <span class="fact-val">${escapeHtml(church.area || `${church.city}, ${church.country}`)}</span>
          </div>
          <div>
            <span class="fact-label">Prayer Wall</span>
            <span class="fact-val">${candles.length} ${candles.length === 1 ? 'Candle Burning' : 'Candles Burning'}</span>
          </div>
        </div>
      </div>
      <div class="photo-frame">
        ${heroImgHtml}
      </div>
    </div>
  </section>

  <!-- 2. THIS WEEK'S ANNOUNCEMENT & SCRIPTURE OF THE WEEK -->
  <section class="section-warm">
    <div class="container spotlight-grid">
      <div class="panel" data-reveal>
        <span class="eyebrow-sm">From the Pastor&rsquo;s Desk</span>
        <h2 class="panel-title">This Week at ${escapeHtml(church.name)}</h2>
        <p class="announcement-text">${escapeHtml(church.announcement || 'Join us this Sunday for worship, scripture, and warm fellowship. Everyone in the neighbourhood is welcome.')}</p>
        ${audioHtml}
      </div>
      <aside class="scripture-panel" data-reveal>
        <span class="eyebrow-sm">Scripture of the Week</span>
        <blockquote class="scripture-quote">&ldquo;${escapeHtml(verseText)}&rdquo;</blockquote>
        <div class="scripture-ref">&mdash; ${escapeHtml(verseRef)}</div>
        <button type="button" id="dl-verse-card-btn" class="btn btn-outline btn-sm" style="margin-top:16px;border-color:rgba(212,168,83,.45);color:inherit" data-verse="${escapeHtml(verseText)}" data-ref="${escapeHtml(verseRef)}" data-church="${escapeHtml(church.name)}" data-city="${escapeHtml(`${church.city}, ${church.country}`)}">Download Verse Card (WhatsApp Status)</button>
      </aside>
    </div>
  </section>

  <!-- 3. SERVICE TIMES & FIRST-VISIT CALM GUIDE -->
  <section id="services" class="section">
    <div class="container">
      <div class="section-head" data-reveal>
        <div>
          <span class="eyebrow">Worship With Us</span>
          <h2>Weekly Service Times</h2>
        </div>
        <p>Come just as you are. Our services are joyful, scripture-centred, and welcoming to families, students, elders, and first-time guests.</p>
      </div>
      <div class="service-grid">
        ${servicesCardsHtml}
      </div>
      <div class="calm-steps" data-reveal>
        <div class="calm-step">
          <span class="calm-num">01</span>
          <div><strong>Arrive as you are</strong><span>No formal dress code required — simply come with an open heart.</span></div>
        </div>
        <div class="calm-step">
          <span class="calm-num">02</span>
          <div><strong>Warm welcome at the door</strong><span>Our ushers will greet you and help your family find comfortable seats.</span></div>
        </div>
        <div class="calm-step">
          <span class="calm-num">03</span>
          <div><strong>Fellowship after service</strong><span>Stay for a few minutes after worship to meet the Pastor and neighbours.</span></div>
        </div>
      </div>
    </div>
  </section>

  <!-- 4. MONTHLY VILLAGE NOTICEBOARD & SERMON NOTES -->
  <section id="notices" class="section-warm">
    <div class="container">
      <div class="section-head" data-reveal>
        <div>
          <span class="eyebrow">Community Bulletin</span>
          <h2>Monthly Village Noticeboard &amp; Sermons</h2>
        </div>
        <p>Stay updated on monthly community events, choir practices, outreach days, and recent Sunday sermon notes — readable on every phone.</p>
      </div>
      <div class="booking-grid">
        <div class="panel" data-reveal>
          <span class="eyebrow-sm">Upcoming Events</span>
          <h3 class="panel-title">Monthly Village Noticeboard</h3>
          ${noticesListHtml}
          <a class="text-link" href="/c/${escapeHtml(church.slug)}/notices">View Full Noticeboard Archive &rarr;</a>
        </div>
        <div class="panel" data-reveal>
          <span class="eyebrow-sm">Sunday Messages</span>
          <h3 class="panel-title">Weekly Sermon Notes</h3>
          ${sermonsListHtml}
        </div>
      </div>
    </div>
  </section>

  <!-- 5. MINISTRIES & FELLOWSHIPS -->
  <section id="ministries" class="section">
    <div class="container">
      <div class="section-head" data-reveal>
        <div>
          <span class="eyebrow">Belong &amp; Serve</span>
          <h2>Ministries &amp; Fellowships</h2>
        </div>
        <p>Church is a family throughout the week. Join a fellowship group to grow in faith, share life, and serve our community together.</p>
      </div>
      <div class="focus-grid">
        ${ministriesListHtml}
      </div>
    </div>
  </section>

  <!-- 5b. PRAY THE OUR FATHER (shared texts from the Pater Noster globe) -->
  ${renderOurFatherModernSection(church, ourFather || { total: 0, justPrayed: false, globeUrl: '' })}

  <!-- 6. FULL-WIDTH DARK OBSIDIAN PRAYER CANDLE SANCTUARY -->
  ${
    church.show_candles
      ? `<section id="prayer" class="sanctuary-band">
          <div class="container sanctuary-grid">
            <div data-reveal>
              <span class="eyebrow">Free Digital Prayer Wall</span>
              <h2>Light a Free Prayer Candle</h2>
              <p class="sanctuary-lead">Anyone — whether in ${escapeHtml(church.city)} or far from home — can light a free prayer candle here. Our church family reads these intentions and prays together.</p>
              <div class="altar-bar" aria-hidden="true">${altarSvgHtml}</div>
              <div class="candle-stat">
                <span id="candle-count-num">${candles.length}</span>
                <span id="candle-count-lbl">${candles.length === 1 ? 'Candle Lit' : 'Candles Lit'}</span>
              </div>
              <p id="candle-empty-hint" style="${candles.length > 0 ? 'display:none' : 'color:rgba(245,242,235,.65);font-size:14px'}">Be the first to light a prayer candle for your family or village today.</p>
              <ul id="candle-list" class="candle-list" style="${candles.length > 0 ? '' : 'display:none'}">
                ${candleItemsHtml}
              </ul>
            </div>
            <div class="sanctuary-panel" data-reveal>
              <span class="eyebrow-sm">Share a Prayer Intention</span>
              <h3 class="panel-title" style="color:#fff">Add Your Candle to the Altar</h3>
              <div id="candle-lit-banner" class="ok-banner" style="${candleJustLit ? 'display:block' : ''}">Your prayer candle is now lit. May God&rsquo;s peace be with you.</div>
              <form id="candle-form" class="form-stack" method="POST" action="/c/${escapeHtml(church.slug)}/candle">
                <div class="field">
                  <label for="c-name">First Name (optional)</label>
                  <input id="c-name" class="input" name="first_name" maxlength="40" placeholder="e.g. Grace or Anonymous">
                </div>
                <div class="field">
                  <label for="c-intent">Short Prayer Intention (optional)</label>
                  <input id="c-intent" class="input" name="intention" maxlength="120" placeholder="e.g. Peace, healing, or thanksgiving for our family">
                </div>
                <button type="submit" class="btn btn-gold" style="margin-top:4px">${icons.candle(16)} Light a Free Prayer Candle</button>
              </form>
            </div>
          </div>
        </section>`
      : ''
  }

  ${
    customBlocks.length > 0
      ? `<section class="section">
    <div class="container">
      <div class="section-head" data-reveal>
        <div>
          <span class="eyebrow">Featured Church Initiatives</span>
          <h2>Community &amp; Ministry Highlights</h2>
        </div>
        <p>Special programs, outreach initiatives, and vision updates shared by ${escapeHtml(church.name)}.</p>
      </div>
      <div class="grid-3">
        ${customBlocks
          .slice(0, 6)
          .map(
            (b) => `<article class="service-card" data-reveal>
          <span class="eyebrow-sm">${escapeHtml(b.badge || 'Church Feature')}</span>
          <h3 style="margin:6px 0 8px">${escapeHtml(b.title)}</h3>
          <p style="margin:0;color:var(--muted);font-size:14px;line-height:1.6">${escapeHtml(b.body)}</p>
        </article>`
          )
          .join('')}
      </div>
    </div>
  </section>`
      : ''
  }

  <!-- 7. CHURCH GALLERY (REAL PHOTOS OR ARCHITECTURAL GUIDED SLOTS) -->
  <section class="section-warm">
    <div class="container">
      <div class="section-head" data-reveal>
        <div>
          <span class="eyebrow">Life Together</span>
          <h2>Moments from Our Congregation</h2>
        </div>
        <p>${photos.length > 0 ? 'Tap any photo to view full size.' : 'Real photos of our church family and community — uploaded directly by the Pastor with zero generic stock imagery.'}</p>
      </div>
      <div class="project-grid">
        ${galleryHtml}
      </div>
    </div>
  </section>

  <!-- 8. PLAN YOUR FIRST SUNDAY VISIT & PRIVATE MESSAGE TO PASTOR -->
  <section id="visit" class="section">
    <div class="container">
      <div class="section-head" data-reveal>
        <div>
          <span class="eyebrow">You Are Welcome Here</span>
          <h2>Plan a Visit or Reach the Pastor</h2>
        </div>
        <p>Let us know you are coming so we can greet you personally at the door, or send a confidential note directly to the Pastor.</p>
      </div>
      <div class="booking-grid">
        <div class="panel" data-reveal>
          <span class="eyebrow-sm">First-Time Guests</span>
          <h3 class="panel-title">Plan Your First Sunday Visit</h3>
          <p class="panel-lead">Leave your name and we will reserve a warm welcome for you and your family.</p>
          <div id="visit-ok" class="ok-banner">Thank you! The Pastor has received your visit note and looks forward to welcoming you.</div>
          <form id="visit-form" class="form-stack" method="POST" action="/c/${escapeHtml(church.slug)}/visit">
            <div class="form-row">
              <div class="field">
                <label for="v-name">Your Name</label>
                <input id="v-name" class="input" name="visitor_name" required maxlength="60" placeholder="Full name">
              </div>
              <div class="field">
                <label for="v-phone">Phone / WhatsApp (optional)</label>
                <input id="v-phone" class="input" name="visitor_phone" maxlength="32" placeholder="+254 / +256 ...">
              </div>
            </div>
            <div class="form-row">
              <div class="field">
                <label for="v-date">Which Sunday?</label>
                <input id="v-date" class="input" name="visit_date" maxlength="40" placeholder="e.g. This Sunday">
              </div>
              <div class="field">
                <label for="v-guests">People Coming</label>
                <input id="v-guests" class="input" name="party_size" type="number" min="1" max="20" value="1">
              </div>
            </div>
            <div class="field">
              <label for="v-note">Anything we should know? (optional)</label>
              <input id="v-note" class="input" name="notes" maxlength="160" placeholder="e.g. Bringing 2 children for Sunday school">
            </div>
            <button type="submit" class="btn btn-primary">Confirm My Visit</button>
          </form>
        </div>

        <div id="pastor-care" class="panel" data-reveal>
          <span class="eyebrow-sm">Pastoral Care &amp; Life Events</span>
          <h3 class="panel-title">Private Message to the Pastor</h3>
          <p class="panel-lead">Need private prayer, a wedding or baptism inquiry, bereavement support, or a hospital visit? Only the Pastor sees this message.</p>
          <div id="care-ok" class="ok-banner">Your private message has been delivered to the Pastor&rsquo;s inbox.</div>
          <form id="care-form" class="form-stack" method="POST" action="/c/${escapeHtml(church.slug)}/care">
            <div class="form-row">
              <div class="field">
                <label for="m-name">Your Name</label>
                <input id="m-name" class="input" name="sender_name" required maxlength="60" placeholder="Your name">
              </div>
              <div class="field">
                <label for="m-phone">Phone / WhatsApp (optional)</label>
                <input id="m-phone" class="input" name="sender_phone" maxlength="32" placeholder="+254 / +256 ...">
              </div>
            </div>
            <div class="field">
              <label for="m-topic">How Can the Pastor Help?</label>
              <select id="m-topic" class="input" name="topic">
                <option value="Prayer & Counseling">Prayer &amp; Private Counseling</option>
                <option value="Wedding & Premarital Blessing">Wedding &amp; Premarital Blessing</option>
                <option value="Baptism / Child Dedication">Baptism / Child Dedication</option>
                <option value="Funeral & Bereavement Support">Funeral &amp; Bereavement Support</option>
                <option value="Hospital or Home Visit">Hospital or Home Visit</option>
                <option value="House Blessing / Thanksgiving">House Blessing / Thanksgiving</option>
                <option value="Joining a Ministry / New Member">Joining a Ministry / New Member</option>
              </select>
            </div>
            <div class="field">
              <label for="m-msg">Private Message or Prayer Request</label>
              <textarea id="m-msg" class="textarea" name="message" required maxlength="500" placeholder="Write your confidential message to the Pastor..."></textarea>
            </div>
            <button type="submit" class="btn btn-outline">Send Private Message</button>
          </form>
        </div>
      </div>
    </div>
  </section>

  <!-- 9. COMMUNITY PRAISE & TESTIMONIES + 5-STAR GOOGLE REVIEW ENGINE -->
  <section class="section-warm">
    <div class="container booking-grid">
      <div class="panel" data-reveal>
        <span class="eyebrow-sm">Stories of Faith</span>
        <h3 class="panel-title">Community Praise &amp; Testimonies</h3>
        <div id="testimony-list">${testimoniesHtml}</div>
        <div id="testimony-ok" class="ok-banner" style="margin-top:16px">Praise God! Your testimony has been shared with the church family.</div>
        <form id="testimony-form" class="form-stack" style="margin-top:18px;padding-top:18px;border-top:1px solid var(--line)" method="POST" action="/c/${escapeHtml(church.slug)}/testimony">
          <div class="field">
            <label for="t-name">Your First Name (optional)</label>
            <input id="t-name" class="input" name="author_name" maxlength="50" placeholder="e.g. Mary">
          </div>
          <div class="field">
            <label for="t-body">Share a Praise Report or Thanksgiving</label>
            <textarea id="t-body" class="textarea" name="body" required maxlength="320" placeholder="Share what you are thankful for this week..."></textarea>
          </div>
          <button type="submit" class="btn btn-primary">Share Testimony</button>
        </form>
      </div>

      <div class="review-panel" data-reveal>
        <span class="eyebrow-sm">Help Neighbours Find Us</span>
        ${renderFiveStarsSvg()}
        <h3 class="panel-title">Blessed by ${escapeHtml(church.name)}?</h3>
        <p class="panel-lead">A short 5-star review on Google Maps helps new families, students, and travellers in ${escapeHtml(church.city)} discover a welcoming church home this Sunday.</p>
        <div class="btn-row" style="margin-top:20px">
          <a class="btn btn-primary" href="${escapeHtml(googleReviewHref)}" target="_blank" rel="noopener">Leave a Google Review &rarr;</a>
          <a class="btn btn-outline" href="${escapeHtml(waShareChurchHref)}" target="_blank" rel="noopener">${icons.whatsapp(15)} Invite a Friend</a>
        </div>
      </div>
    </div>
  </section>

  <!-- 10. HOW TO FIND US & MOBILE MONEY GIVING -->
  <section id="find-us" class="section">
    <div class="container booking-grid">
      <div class="panel" data-reveal>
        <span class="eyebrow-sm">Location &amp; Contact</span>
        <h3 class="panel-title">How to Find Us</h3>
        <p class="panel-lead">${escapeHtml(church.directions || church.area || `${church.city}, ${church.country}`)}</p>
        <div class="btn-row" style="margin-top:16px">
          <a class="btn btn-primary" href="${escapeHtml(mapsHref)}" target="_blank" rel="noopener">${icons.mapPin(15)} Open in Google Maps</a>
          ${telHref ? `<a class="btn btn-outline" href="tel:${escapeHtml(telHref)}">${icons.phone(15)} ${escapeHtml(church.phone)}</a>` : ''}
          <a class="btn btn-outline" href="/c/${escapeHtml(church.slug)}/contact.vcf">Save Church Contact</a>
        </div>
      </div>
      ${givingPanelHtml}
    </div>
  </section>
</main>

<footer class="site-footer">
  <div class="container footer-grid">
    <div>
      <div class="footer-brand">${escapeHtml(church.name)}</div>
      <div>${escapeHtml(church.area || `${church.city}, ${church.country}`)} &middot; Zero ads &middot; Free church website</div>
    </div>
    <div class="footer-links">
      <a href="/c/${escapeHtml(church.slug)}?lite=1">Old Nokia Lite View</a>
      <a href="/c/${escapeHtml(church.slug)}/notices">Monthly Noticeboard</a>
      <a href="/c/${escapeHtml(church.slug)}/poster">Print A4 Poster</a>
      <a href="/manage/${escapeHtml(church.slug)}">Pastor Login</a>
    </div>
  </div>
</footer>

<nav class="mobile-dock" aria-label="Quick church actions">
  ${telHref ? `<a href="tel:${escapeHtml(telHref)}">${icons.phone(16)}<span>Call</span></a>` : `<a href="#find-us">${icons.mapPin(16)}<span>Find Us</span></a>`}
  ${waHref ? `<a href="${escapeHtml(waHref)}" target="_blank" rel="noopener">${icons.whatsapp(16)}<span>WhatsApp</span></a>` : `<a href="#notices">${icons.megaphone(16)}<span>Notices</span></a>`}
  <a href="#prayer">${icons.candle(16)}<span>Prayer</span></a>
  <a class="dock-primary" href="#visit">${icons.calendar(16)}<span>Visit</span></a>
</nav>

<div id="lightbox" class="lightbox" role="dialog" aria-modal="true" aria-label="Photo preview">
  <button id="lightbox-close" class="lightbox-close" type="button" aria-label="Close photo">&times;</button>
  <img id="lightbox-img" src="" alt="">
</div>

<script>
(function(){
  document.documentElement.classList.add('js-reveal');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(en){if(en.isIntersecting||en.boundingClientRect.top<window.innerHeight){en.target.classList.add('in');io.unobserve(en.target);}});
    },{threshold:0.01,rootMargin:'120px 0px 120px 0px'});
    document.querySelectorAll('[data-reveal]').forEach(function(el){
      if(el.getBoundingClientRect().top<window.innerHeight+120){el.classList.add('in');}
      else{io.observe(el);}
    });
  }else{
    document.querySelectorAll('[data-reveal]').forEach(function(el){el.classList.add('in');});
  }
  var cd=document.getElementById('sunday-countdown');
  if(cd){
    var iana=cd.getAttribute('data-iana')||'',day=-1,nowMin=0;
    if(iana&&window.Intl&&Intl.DateTimeFormat){
      try{
        var ps=new Intl.DateTimeFormat('en-US',{timeZone:iana,weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());
        var wm={Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6},hh=0,mm=0;
        ps.forEach(function(p){if(p.type==='weekday'&&wm[p.value]!==undefined)day=wm[p.value];if(p.type==='hour')hh=parseInt(p.value,10)%24;if(p.type==='minute')mm=parseInt(p.value,10);});
        nowMin=hh*60+mm;
      }catch(_){}
    }
    if(day<0){
      var tz=parseFloat(cd.getAttribute('data-tz')||'3');
      var now=new Date(Date.now()+(isNaN(tz)?3:tz)*3600000);
      day=now.getUTCDay();nowMin=now.getUTCHours()*60+now.getUTCMinutes();
    }
    var rawSlots=cd.getAttribute('data-slots')||'',defDay=parseInt(cd.getAttribute('data-day')||'0',10);
    var defLbl=defDay===6?'Sabbath Worship':'Sunday Worship';
    if(!rawSlots){
      var du=(defDay-day+7)%7;
      cd.textContent=du===0?defLbl+' Today · Welcome!':du===1?'Next '+defLbl+': Tomorrow':'Next '+defLbl+' in '+du+' days';
    }else{
      var list=rawSlots.split('|').map(function(s){var a=s.split(',');return{w:+a[0],m:+a[1],d:+a[2],l:a[3],t:a[4]};});
      var best=list[0],bestRank=1e9,active=null;
      list.forEach(function(o){
        var du=(o.w-day+7)%7;
        if(du===0){
          if(nowMin<o.m+o.d){if(!active||o.m<active.m)active=o;}
          else if(list.length>1)du=7;
        }
        var rk=du*1440+(o.m-nowMin);
        if(rk<-o.d&&list.length>1)rk+=10080;
        if(rk<bestRank){bestRank=rk;best=o;}
      });
      if(active){cd.textContent=active.l+' Today · Welcome!';}
      else{
        var du2=(best.w-day+7)%7,lbl=(best.w===0||best.w===6&&defDay===6)?best.l:'Service';
        cd.textContent=du2===0?best.l+' Today · Welcome!':du2===1?'Next '+lbl+': Tomorrow · '+best.t:'Next '+lbl+' in '+du2+' days · '+best.t;
      }
    }
  }
  document.querySelectorAll('.copy-btn').forEach(function(btn){
    btn.addEventListener('click',function(){
      var val=btn.getAttribute('data-copy')||'';
      if(navigator.clipboard&&val){navigator.clipboard.writeText(val).then(function(){var old=btn.textContent;btn.textContent='Copied';setTimeout(function(){btn.textContent=old;},1600);});}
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
      ul.style.display='flex';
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
  var vBtn=document.getElementById('dl-verse-card-btn');
  if(vBtn){
    vBtn.addEventListener('click',function(){
      var cv=document.createElement('canvas');cv.width=1080;cv.height=1080;
      var ctx=cv.getContext('2d');if(!ctx)return;
      var g=ctx.createLinearGradient(0,0,1080,1080);g.addColorStop(0,'#141311');g.addColorStop(1,'#241d17');
      ctx.fillStyle=g;ctx.fillRect(0,0,1080,1080);
      ctx.strokeStyle='#d4a853';ctx.lineWidth=4;ctx.strokeRect(48,48,984,984);
      ctx.fillStyle='#d4a853';ctx.textAlign='center';
      ctx.font='700 24px "Plus Jakarta Sans",sans-serif';
      ctx.fillText('SCRIPTURE OF THE WEEK',540,150);
      ctx.fillStyle='#ffffff';ctx.font='500 50px "Fraunces",Georgia,serif';
      var words=('“'+(vBtn.getAttribute('data-verse')||'')+'”').split(/\s+/);
      var line='',y=330,maxW=820;
      for(var i=0;i<words.length;i++){
        var test=line?line+' '+words[i]:words[i];
        if(ctx.measureText(test).width>maxW&&line){ctx.fillText(line,540,y);line=words[i];y+=68;}
        else{line=test;}
      }
      if(line)ctx.fillText(line,540,y);
      ctx.fillStyle='#e3b98a';ctx.font='600 32px "Plus Jakarta Sans",sans-serif';
      ctx.fillText('— '+(vBtn.getAttribute('data-ref')||''),540,y+86);
      ctx.fillStyle='rgba(255,255,255,0.88)';ctx.font='600 30px "Fraunces",Georgia,serif';
      ctx.fillText(vBtn.getAttribute('data-church')||'',540,910);
      ctx.fillStyle='rgba(255,255,255,0.62)';ctx.font='500 22px "Plus Jakarta Sans",sans-serif';
      ctx.fillText(vBtn.getAttribute('data-city')||'',540,952);
      var a=document.createElement('a');a.download='verse-of-the-week.png';a.href=cv.toDataURL('image/png');a.click();
    });
  }
})();
${OUR_FATHER_SCRIPT}
</script>
</body>
</html>`;
}
