import type {
  CareChecklistItem,
  ChurchNotice,
  ChurchPhoto,
  ChurchRecord,
  ChurchSermon,
  ChurchTestimony,
  ChurchVisit,
  PastorMessage,
  PrayerCandle
} from '../types';
import {
  buildMonthlySmsBroadcast,
  buildReviewInviteMessage,
  buildSmsBulletin,
  escapeHtml,
  parseServices
} from './lite-detect';
import { resolveChurchGiving } from './giving';

/**
 * Complete 30/30 Pastor & Staff App (/manage/:slug):
 * - SonHøj-grade Fraunces typography + Living Voice Orb
 * - Delegated Church Secretary / Youth Media Helper mode (?helper=<token>)
 * - Church Season Switcher, Hospital & Bereavement Care Checklist, Donor Thank-You WhatsApp
 * - Browser SpeechRecognition + AI Voice Clip transcription, Cover Framing, Logo Cutout
 * - Live Smartphone + Old Nokia Lite preview + 1-Tap 1080x1080 Sunday Flyer & Verse Card
 */
export function renderPastorStudioHtml(
  church: ChurchRecord,
  photos: ChurchPhoto[],
  origin: string,
  notices: ChurchNotice[] = [],
  candles: PrayerCandle[] = [],
  magicKey = '',
  sermons: ChurchSermon[] = [],
  testimonies: ChurchTestimony[] = [],
  visits: ChurchVisit[] = [],
  careMessages: PastorMessage[] = [],
  careChecklist: CareChecklistItem[] = [],
  helperKey = ''
): string {
  const services = parseServices(church.services_json);
  const smsText = buildSmsBulletin(church);
  const monthlySmsParts = buildMonthlySmsBroadcast(church, notices);
  const reviewInviteText = buildReviewInviteMessage(church, origin);
  const isHelperMode = Boolean(helperKey && church.helper_token && helperKey === church.helper_token);
  const autoUnlocked =
    Boolean(magicKey && church.magic_token && magicKey === church.magic_token) || isHelperMode;

  const initialStateJson = JSON.stringify({
    church: {
      slug: church.slug,
      short_code: church.short_code || 0,
      name: church.name,
      denomination: church.denomination,
      country: church.country,
      city: church.city,
      area: church.area,
      directions: church.directions,
      phone: church.phone,
      whatsapp: church.whatsapp,
      template: church.template,
      accent_color: church.accent_color,
      welcome_text: church.welcome_text,
      announcement: church.announcement,
      services,
      mpesa_paybill: church.mpesa_paybill,
      mpesa_account: church.mpesa_account,
      livestream_url: church.livestream_url,
      show_giving: Boolean(church.show_giving),
      show_livestream: Boolean(church.show_livestream),
      show_candles: Boolean(church.show_candles),
      hero_photo_key: church.hero_photo_key,
      logo_photo_key: church.logo_photo_key,
      hero_focus: church.hero_focus || 'center',
      local_greeting: church.local_greeting || '',
      audio_title: church.audio_title || '',
      has_audio: Boolean(church.audio_mime),
      google_review_url: church.google_review_url || '',
      verse_text: church.verse_text || '',
      verse_ref: church.verse_ref || '',
      ministries: (() => {
        try {
          const parsed = JSON.parse(church.ministries_json || '[]');
          return Array.isArray(parsed) ? parsed : [];
        } catch {
          return [];
        }
      })(),
      project_title: church.project_title || '',
      project_goal: Number(church.project_goal || 0),
      project_raised: Number(church.project_raised || 0),
      project_note: church.project_note || '',
      ...(() => {
        const g = resolveChurchGiving(church);
        return { currency_code: g.currencyCode, mobile_money_label: g.methodLabel };
      })(),
      church_season: church.church_season || 'normal',
      helper_token: isHelperMode ? '' : church.helper_token || '',
      status: church.status,
      custom_domain: church.custom_domain
    },
    photos,
    notices,
    candles,
    sermons,
    testimonies,
    visits,
    careMessages,
    careChecklist,
    origin,
    smsText,
    monthlySmsParts,
    reviewInviteText,
    magicKey: !isHelperMode && autoUnlocked ? magicKey : '',
    helperKey: isHelperMode ? helperKey : '',
    isHelperMode
  }).replace(/</g, '\\u003c');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<meta name="theme-color" content="#0d0d0d">
<meta name="apple-mobile-web-app-capable" content="yes">
<link rel="manifest" href="/manage/${escapeHtml(church.slug)}/manifest.webmanifest">
<meta name="robots" content="noindex, nofollow">
<title>Pastor App — ${escapeHtml(church.name)}</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23141311'/%3E%3Cpath d='M16 6v20M10 12h12' stroke='%23d4a853' stroke-width='2.6' stroke-linecap='round'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}
body{margin:0;font-family:'Plus Jakarta Sans',system-ui,-apple-system,sans-serif;background:#fbfaf7;color:#171513;line-height:1.55;-webkit-font-smoothing:antialiased;padding-bottom:92px}
.wrap{max-width:920px;margin:0 auto;padding:20px 16px 88px}
.top{background:linear-gradient(145deg,#141311 0%,#231f1b 100%);color:#fff;border-radius:22px;padding:24px 22px;margin-bottom:16px;border:1px solid rgba(212,168,83,.28);box-shadow:0 18px 42px rgba(15,15,15,.18)}
.top-row{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
.top h1{margin:4px 0 2px;font-family:'Fraunces',Georgia,serif;font-size:28px;font-weight:500;line-height:1.12;letter-spacing:-.02em}
.top p{margin:0;font-size:13px;color:rgba(255,255,255,.78)}
.badge{font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;background:rgba(212,168,83,.2);color:#f6d38b;white-space:nowrap}
.badge-live{background:#16a34a;color:#fff}
.quick-links{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
.quick-links a{font-size:12px;font-weight:600;padding:7px 12px;border-radius:999px;background:rgba(255,255,255,.12);color:#fff;text-decoration:none;border:1px solid rgba(255,255,255,.14)}
.card{background:#fff;border:1px solid rgba(23,21,19,.09);border-radius:18px;padding:22px;margin-bottom:14px;box-shadow:0 8px 24px rgba(15,15,15,.04)}
.card h2{margin:0 0 4px;font-family:'Fraunces',Georgia,serif;font-size:23px;font-weight:500;line-height:1.16;letter-spacing:-.015em}
.hint{margin:0 0 12px;font-size:13px;color:#6c655d}
.dharma{background:#f9f4ea;border:1px solid rgba(181,137,62,.35)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:12px 16px;border-radius:999px;border:0;font-size:13.5px;font-weight:600;cursor:pointer;text-decoration:none;transition:transform .18s ease}
.btn:active{transform:scale(.98)}
.btn-primary{background:#8c4427;color:#fff}
.btn-dark{background:#1c1917;color:#fff}
.btn-green{background:#15803d;color:#fff}
.btn-soft{background:#f3f2ee;color:#1c1917;border:1px solid #dcd9d0}
.btn-danger{background:#fef2f2;color:#b91c1c;border:1px solid #fecaca}
.btn-sm{padding:7px 11px;font-size:12px;width:auto}
.mic-btn{background:#b91c1c;color:#fff;padding:15px;font-size:15px}
.mic-btn.listening{box-shadow:0 0 0 8px rgba(185,28,28,.2)}
.tabs{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;margin-bottom:14px}
@media(min-width:720px){.tabs{flex-wrap:wrap;overflow-x:visible}}
.tab{flex:0 0 auto;padding:9px 13px;border-radius:999px;border:1px solid #dcd9d0;background:#fff;color:#44403c;font-size:12px;font-weight:700;cursor:pointer;transition:background .2s,color .2s}
.tab.active{background:#141311;color:#f3dfc1;border-color:#141311}
.panel{display:none}
.panel.active{display:block}
label.lbl{display:block;font-size:12px;font-weight:700;color:#44403c;margin:10px 0 4px}
input[type="text"],input[type="url"],input[type="tel"],input[type="password"],input[type="number"],textarea,select{width:100%;padding:10px 12px;border-radius:10px;border:1px solid #d6d3cd;font-size:14px;font-family:inherit;background:#fff;color:#1c1917}
textarea{min-height:76px;resize:vertical}
.row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.preset{display:block;width:100%;text-align:left;padding:9px 11px;margin-top:6px;border-radius:10px;border:1px solid #e5e2dc;background:#faf9f6;font-size:12px;color:#292524;cursor:pointer}
.photo-slots{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px}
.upload-box{border:2px dashed #c2590a;border-radius:12px;padding:14px 10px;text-align:center;background:#fff7ed;cursor:pointer;display:block;font-size:13px;font-weight:700;color:#9a3412}
.upload-box input{display:none}
.gallery-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px;margin-top:12px}
.g-item{border:1px solid #e5e2dc;border-radius:12px;overflow:hidden;background:#faf9f6}
.g-item img{width:100%;height:105px;object-fit:cover;display:block}
.g-meta{padding:7px;font-size:11px;display:flex;flex-direction:column;gap:5px}
.g-actions{display:flex;gap:4px}
.g-actions button{flex:1;padding:5px;font-size:11px;font-weight:700;border-radius:6px;border:1px solid #d6d3cd;background:#fff;cursor:pointer}
.svc-row{display:grid;grid-template-columns:1.2fr minmax(150px,0.9fr) 36px;gap:8px;margin-bottom:8px;align-items:center}
.svc-row button{height:40px;border-radius:10px;border:1px solid #d6d3cd;background:#fff;cursor:pointer;font-weight:700}
.tpl-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.tpl-card{border:2px solid #e5e2dc;border-radius:12px;padding:10px 8px;text-align:center;cursor:pointer;background:#fff;font-size:12px;font-weight:700}
.tpl-card.selected{border-color:#c2590a;background:#fff7ed}
.swatch{height:22px;border-radius:6px;margin-bottom:6px}
/* SonHøj-Style Living Voice Orb */
.oc-orb-fab{position:fixed;right:18px;bottom:20px;z-index:998;width:60px;height:60px;padding:0;border-radius:50%;background:linear-gradient(145deg,#181613,#0d0c0a);border:2px solid rgba(212,168,83,.68);box-shadow:0 14px 32px rgba(0,0,0,.38),0 0 0 4px rgba(212,168,83,.16);cursor:pointer;display:grid;place-items:center;transition:transform .28s cubic-bezier(.22,1,.36,1),box-shadow .28s ease}
.oc-orb-fab:hover{transform:scale(1.07);box-shadow:0 18px 38px rgba(0,0,0,.46),0 0 0 6px rgba(212,168,83,.25)}
.oc-orb-bg{position:fixed;inset:0;background:rgba(12,13,16,.84);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);z-index:999;display:none;align-items:center;justify-content:center;padding:18px}
.oc-orb-bg.open{display:flex}
.oc-orb-sheet{width:100%;max-width:400px;background:linear-gradient(165deg,#1a1b1f 0%,#101114 100%);color:#f6f4f0;border:1px solid rgba(227,185,138,.3);border-radius:28px;padding:26px 22px 22px;box-shadow:0 36px 90px -18px rgba(0,0,0,.85);display:flex;flex-direction:column;align-items:center;text-align:center;gap:16px}
.oc-orb-kicker{font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#e3b98a}
.oc-orb-stage{position:relative;width:152px;height:152px;display:grid;place-items:center;cursor:pointer}
.oc-orb-ring{position:absolute;inset:0;border-radius:50%;border:1.5px solid rgba(212,168,83,.28);pointer-events:none}
.oc-orb-ring.r2{inset:12px;border-color:rgba(227,185,138,.36)}
.oc-orb-ring.r3{inset:24px;border-color:rgba(212,168,83,.5)}
.oc-orb-core{position:relative;z-index:2;width:90px;height:90px;border-radius:50%;background:#141311;border:2.5px solid #d4a853;box-shadow:0 0 36px rgba(212,168,83,.34),0 12px 26px rgba(0,0,0,.45);display:grid;place-items:center;transition:transform .25s cubic-bezier(.22,1,.36,1)}
.oc-orb-stage.is-listening .oc-orb-ring{animation:ocOrbPulse 1.5s ease-out infinite}
.oc-orb-stage.is-listening .oc-orb-ring.r2{animation-delay:.35s}
.oc-orb-stage.is-listening .oc-orb-ring.r3{animation-delay:.7s}
.oc-orb-stage.is-listening .oc-orb-core{transform:scale(1.08);box-shadow:0 0 48px rgba(212,168,83,.68),0 0 0 8px rgba(212,168,83,.18)}
.oc-orb-stage.is-thinking .oc-orb-core{animation:ocOrbBreathe 1.1s ease-in-out infinite}
@keyframes ocOrbPulse{0%{transform:scale(.84);opacity:.85}100%{transform:scale(1.26);opacity:0}}
@keyframes ocOrbBreathe{0%,100%{transform:scale(1)}50%{transform:scale(1.09)}}
.oc-orb-reply{font-family:'Fraunces',Georgia,serif;font-size:18px;line-height:1.42;color:#fff;margin:0;min-height:48px}
.oc-orb-chips{display:flex;flex-wrap:wrap;justify-content:center;gap:7px;width:100%}
.oc-orb-chip{padding:7px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:rgba(255,255,255,.92);font-size:12px;font-weight:600;cursor:pointer;font-family:inherit}
.oc-orb-chip:hover{border-color:#e3b98a;background:rgba(227,185,138,.16);color:#f7e7cf}
.oc-orb-actions{display:flex;align-items:center;justify-content:center;gap:10px;width:100%}
.oc-orb-primary{padding:11px 18px;border-radius:999px;border:0;background:#d4a853;color:#141311;font-size:13px;font-weight:700;cursor:pointer;font-family:inherit}
.oc-orb-close{padding:11px 16px;border-radius:999px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:#f6f4f0;font-size:13px;font-weight:600;cursor:pointer;font-family:inherit}
@media(prefers-reduced-motion:reduce){.oc-orb-ring,.oc-orb-core{animation:none!important;transition:none!important}}
.toggle-row{display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid #efede8;font-size:13px;font-weight:600}
.sms-box{font-family:ui-monospace,monospace;font-size:12px;background:#faf9f6;border:1px solid #e5e2dc;border-radius:10px;padding:10px;word-break:break-word}
.list-row{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;padding:10px;border:1px solid #e5e2dc;border-radius:12px;background:#faf9f6;margin-top:8px;font-size:13px}
.preview-grid{display:grid;grid-template-columns:1.25fr 1fr;gap:12px}
.preview-frame{border:3px solid #1e293b;border-radius:20px;overflow:hidden;background:#fff}
.preview-frame iframe{width:100%;height:460px;border:0;display:block}
.preview-bar{background:#1e293b;color:#fff;padding:6px 10px;font-size:11px;font-weight:700;display:flex;justify-content:space-between}
.toast{position:fixed;bottom:16px;left:50%;transform:translateX(-50%);background:#1c1917;color:#fff;padding:10px 16px;border-radius:12px;font-size:13px;font-weight:700;display:none;z-index:99;max-width:90%}
.pin-overlay{position:fixed;inset:0;background:rgba(15,23,42,.75);display:${autoUnlocked ? 'none' : 'flex'};align-items:center;justify-content:center;padding:16px;z-index:50}
.pin-card{background:#fff;border-radius:20px;padding:22px;max-width:360px;width:100%;text-align:center}
.pin-card h2{margin:0 0 6px;font-size:18px}
.pin-card p{margin:0 0 14px;font-size:13px;color:#57534e}
@media(max-width:580px){.row2,.photo-slots,.tpl-grid,.preview-grid{grid-template-columns:1fr}}
</style>
</head>
<body>
<div id="pin-overlay" class="pin-overlay">
  <div class="pin-card">
    <h2>Pastor Studio PIN</h2>
    <p>Enter your 4-digit Pastor PIN for <strong>${escapeHtml(church.name)}</strong> to edit your website, post monthly village notices, speak updates, and upload photos.</p>
    <form id="pin-form">
      <input id="pin-input" type="password" inputmode="numeric" maxlength="8" placeholder="Enter 4-digit PIN" required style="text-align:center;font-size:18px;letter-spacing:.2em;margin-bottom:12px">
      <button type="submit" class="btn btn-primary">Unlock Pastor Studio</button>
    </form>
    <p id="pin-err" style="color:#b91c1c;margin-top:10px;display:none"></p>
  </div>
</div>

<div class="wrap">
  <header class="top">
    <div class="top-row">
      <div>
        <div style="font-size:11px;opacity:.8;font-family:monospace">/manage/${escapeHtml(church.slug)}</div>
        <h1 id="hdr-name">${escapeHtml(church.name)}</h1>
        <p>${escapeHtml(church.city)}, ${escapeHtml(church.country)} · ${isHelperMode ? 'Church Staff Media App' : 'Pastor &amp; Staff App'}</p>
      </div>
      <span id="hdr-status" class="badge ${church.status === 'live' ? 'badge-live' : ''}">${church.status === 'live' ? 'LIVE' : 'DRAFT'}</span>
    </div>
    <div class="quick-links">
      <a href="/c/${escapeHtml(church.slug)}" target="_blank">Smartphone Site</a>
      <a href="/c/${escapeHtml(church.slug)}?lite=1" target="_blank">Old Nokia View</a>
      <a href="/c/${escapeHtml(church.slug)}/notices" target="_blank">Monthly Notices</a>
      <a href="/c/${escapeHtml(church.slug)}/poster" target="_blank">A4 Gate Poster</a>
      <button id="install-app-btn" type="button" style="border:1px solid rgba(200,169,110,.55);background:rgba(200,169,110,.16);color:#f3dfc1;padding:6px 12px;border-radius:999px;font-size:12px;font-weight:700;cursor:pointer">+ Install App</button>
    </div>
  </header>

  <section class="card dharma">
    <h2>${isHelperMode ? 'Church Staff App — Smartphone Website Editor' : 'Your Free Church Website &amp; Pastor / Staff App'}</h2>
    <p class="hint" style="color:#451a03"><strong>${isHelperMode ? 'You can update the church website right from your smartphone through this Staff App' : 'You can edit everything yourself right from your smartphone through this Pastor &amp; Staff App'}</strong> — no computer, no coding, and 100% free forever. Every photo, notice, or time change you save here updates both your <strong>Modern Smartphone Website</strong> and your <strong>Old Nokia / 2G Lite Website</strong> automatically.</p>
    <details style="margin:10px 0 12px;background:rgba(255,255,255,.78);border:1px solid #e7d7b9;border-radius:12px;padding:10px 12px">
      <summary style="font-weight:700;font-size:13px;color:#78350f;cursor:pointer">Quick Start Guide: What Your Website &amp; Pastor/Staff App Can Do (Tap to Read)</summary>
      <div style="font-size:12.5px;color:#292524;margin-top:8px;display:grid;gap:7px;line-height:1.45">
        <div><strong>1. Edit Anytime From Your Phone:</strong> Use the tabs below to change Sunday times, welcome message, directions, M-Pesa / MoMo giving, or church season theme in seconds.</div>
        <div><strong>2. Upload Your Own Photos &amp; Logo:</strong> Open <em>Photos &amp; Logo</em> to snap photos on your smartphone and put them straight onto your website.</div>
        <div><strong>3. Speak Updates by Voice:</strong> Open <em>Voice Update</em> (or tap the gold orb at the bottom-right) to speak your Sunday announcement or record a 60-second audio blessing.</div>
        <div><strong>4. Reach Old Nokia &amp; Feature Phones:</strong> Post in <em>Monthly Notices</em> — it updates your website AND writes a ready-to-send 160-character SMS for villagers without smartphones.</div>
        <div><strong>5. Print A4 Certificates &amp; Church Docs:</strong> Open <em>Certificates &amp; Docs</em> to create printable Baptism, Child Dedication, Membership, Volunteer Appreciation, and Funeral Programs in 1 tap.</div>
        <div><strong>6. Offline Hymns &amp; Sunday School Hub:</strong> Your website includes built-in classic hymns, custom local songs, 8 Sunday School lessons, an 8-week New Believer course, and a 21-day fasting guide.</div>
        <div><strong>7. Treasury, Welfare, Attendance &amp; Sermon Prep:</strong> Track offerings &amp; expenses (Pastor-only), welfare drives, Sunday headcounts, home cells, duty rosters, and offline sermon outlines.</div>
        <div><strong>8. Safe Youth / Secretary Helper Link:</strong> In <em>Flyer, Staff &amp; SMS</em>, share a helper link so a secretary or youth leader can upload photos &amp; notices while your private pastor inbox, members, and finances stay locked to you.</div>
        <div><strong>9. Install Like a Real App:</strong> Tap <strong>+ Install App</strong> at the top to save this Pastor Studio to your phone's home screen.</div>
      </div>
    </details>
    <button id="approve-btn" type="button" class="btn ${church.status === 'live' ? 'btn-green' : 'btn-primary'}">
      ${church.status === 'live' ? 'Website is LIVE on Google' : '1-Tap Approve & Publish Website (Free)'}
    </button>
  </section>

  <nav class="tabs">
    <button class="tab active" data-panel="voice">Voice Update</button>
    <button class="tab" data-panel="dream">Dream Builder (AI)</button>
    <button class="tab" data-panel="grow">Reviews, Sermons &amp; Care</button>
    <button class="tab" data-panel="notices">Monthly Notices</button>
    <button class="tab" data-panel="photos">Photos &amp; Logo</button>
    <button class="tab" data-panel="edit">Edit Info</button>
    <button class="tab" data-panel="docs">Certificates &amp; Docs</button>
    <button class="tab" data-panel="treasury">Treasury &amp; Welfare</button>
    <button class="tab" data-panel="os">Members, Cells &amp; Prep</button>
    <button class="tab" data-panel="style">Style &amp; Season</button>
    <button class="tab" data-panel="preview">Live Preview</button>
    <button class="tab" data-panel="share">Flyer, Staff &amp; SMS</button>
  </nav>

  <!-- PANEL 1: VOICE UPDATE + AI TRANSCRIPTION + PASTOR AUDIO -->
  <section id="panel-voice" class="panel active card">
    <h2>Speak to Update Your Website</h2>
    <p class="hint">Tap live speech (Android Chrome) OR record a voice clip (works on iPhone, Opera &amp; all African accents).</p>
    <div class="row2">
      <button id="mic-btn" type="button" class="btn mic-btn">Live Mic Update</button>
      <button id="whisper-rec-btn" type="button" class="btn btn-dark">Record Voice Clip</button>
    </div>
    <div id="voice-status" class="hint" style="margin-top:8px;text-align:center">Ready (English — Kenya / Africa)</div>
    <form id="voice-text-form" style="margin-top:10px;display:flex;gap:8px">
      <input id="voice-text-input" type="text" placeholder="Or type update: Sunday service 9:30 AM, youth choir Saturday 4 PM...">
      <button type="submit" class="btn btn-dark btn-sm">Publish</button>
    </form>
    <div style="margin-top:12px">
      <div class="hint" style="margin-bottom:4px">Quick examples (tap to try):</div>
      <button type="button" class="preset" data-cmd="Sunday service starts at 9:30 AM. Youth choir practice is Saturday at 4:00 PM. All are welcome!">
        "Sunday service starts at 9:30 AM. Youth choir practice is Saturday at 4:00 PM."
      </button>
      <button type="button" class="preset" data-cmd="Harvest Thanksgiving this Sunday at 10:00 AM with fellowship lunch after service. Invite a neighbour!">
        "Harvest Thanksgiving this Sunday at 10:00 AM with fellowship lunch after service."
      </button>
      <button type="button" class="preset" data-cmd="Wednesday prayer meeting is at 6:00 PM. M-Pesa Paybill 247247, account Church Building Fund.">
        "Wednesday prayer meeting is at 6:00 PM. M-Pesa Paybill 247247, account Church Building Fund."
      </button>
    </div>
    <div id="voice-receipt" class="sms-box" style="margin-top:12px;display:none"></div>

    <div style="margin-top:18px;padding-top:14px;border-top:1px solid #efede8">
      <h2>Weekly Voice Encouragement (Audio Player on Site)</h2>
      <p class="hint">Record a 30–60 second blessing or prayer note for members to play right on the church website (under 650 KB for fast 3G).</p>
      <label class="lbl" for="audio-title">Voice Note Title</label>
      <input id="audio-title" type="text" placeholder="e.g. Sunday Blessing from Pastor James" style="margin-bottom:8px">
      <div class="row2">
        <button id="audio-rec-btn" type="button" class="btn btn-primary">Record Voice Blessing</button>
        <button id="audio-del-btn" type="button" class="btn btn-danger" style="display:none">Remove Voice Note</button>
      </div>
      <div id="audio-status" class="hint" style="margin-top:6px"></div>
    </div>
  </section>

  <!-- PANEL: DREAM-CASE AI CHURCH BUILDER (Free Self-Build Tool) -->
  <section id="panel-dream" class="panel">
    <div class="card">
      <h2>Dream-Case AI Church Builder (100% Free)</h2>
      <p class="hint">Write down your dream-case vision for your church website in plain English — service times, youth programs, revival conferences, school-fees welfare drives, or brand-new website sections. Our free AI builds it live for both Smartphones and Old Nokia phones in 1 tap.</p>
      <label class="lbl" for="dream-input">Describe Your Dream Church Feature or Update</label>
      <textarea id="dream-input" rows="4" placeholder="Example: We want a warm welcome for university students and families, Sunday worship at 8:30 AM and 10:30 AM, a Youth Choir every Saturday at 4 PM, a Community School Fees Fund with a goal of 50,000, and a special website section for our Women's Prayer Fellowship."></textarea>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">
        <button type="button" class="btn btn-soft btn-sm" style="width:auto" data-dream-preset="We are preparing for a 3-day Easter Revival Conference starting Friday at 6 PM. Set the Easter season banner, invite families and neighbours, add a Youth Choir practice Saturday 4 PM, and add a custom section explaining our Easter Resurrection Service and community fellowship meal.">Preset: Easter Revival</button>
        <button type="button" class="btn btn-soft btn-sm" style="width:auto" data-dream-preset="Add a Community School Fees Welfare Drive with goal 50000 to help 10 children in our parish, add a Women's Fellowship every Thursday at 5 PM, and create a custom website section introducing our Widows and Orphans Care Ministry.">Preset: Welfare &amp; Ministries</button>
        <button type="button" class="btn btn-soft btn-sm" style="width:auto" data-dream-preset="Set our church season to 21-Day Fasting &amp; Prayer, post a notice for daily 6 AM morning prayer, and add a custom section explaining how families can join our Home Cell Bible Study groups across town.">Preset: 21-Day Fasting</button>
      </div>
      <div class="row2" style="margin-top:12px">
        <button type="button" id="dream-preview-btn" class="btn btn-primary">1. Preview My Dream Build (Free AI)</button>
        <button type="button" id="dream-apply-btn" class="btn btn-green" style="display:none">2. Build &amp; Publish Live Now</button>
      </div>
      <div id="dream-preview-box" style="display:none;margin-top:14px;background:#faf9f6;border:1px solid #d6c8b0;border-radius:12px;padding:12px;font-size:13px"></div>
    </div>

    <div class="card">
      <h2>Custom Website Sections (Smartphone &amp; Old Nokia)</h2>
      <p class="hint">Any section created by the Dream Builder — or added below — appears automatically on both your Modern Smartphone Website and Old Nokia Lite Website.</p>
      <form id="os-custom-blocks-form">
        <div class="row2">
          <div><label class="lbl" for="cb-title">Section Title</label><input id="cb-title" type="text" required placeholder="e.g. Community Food &amp; School Fees Program"></div>
          <div><label class="lbl" for="cb-badge">Short Label</label><input id="cb-badge" type="text" value="Church Feature" placeholder="e.g. Outreach / Youth / Vision"></div>
        </div>
        <label class="lbl" for="cb-body">Section Text</label>
        <textarea id="cb-body" rows="2" required placeholder="Write 2-3 clear sentences for your congregation and visitors..."></textarea>
        <button type="submit" class="btn btn-soft btn-sm" style="margin-top:10px;width:auto">Add Custom Section to Website</button>
      </form>
      <div id="os-custom-blocks-list" style="margin-top:12px"></div>
    </div>
  </section>

  <!-- PANEL 1B: GOOGLE 5-STAR REVIEWS, SCRIPTURE, SERMONS & PASTOR INBOXES -->
  <section id="panel-grow" class="panel card">
    <h2>1-Tap Google Reviews Booster</h2>
    <p class="hint">Most local churches only have 2–3 Google ratings. Invite happy members after Sunday service to share an honest Google review so newcomers in your city can find you.</p>
    <label class="lbl" for="f-google-review">Direct Google Review Link (Optional — leave blank to auto-open your Google Maps listing)</label>
    <input id="f-google-review" type="url" placeholder="https://g.page/r/.../review">
    <div class="row2" style="margin-top:8px">
      <button id="save-grow-btn" type="button" class="btn btn-primary">Save Review Link &amp; Verse</button>
      <a id="wa-review-invite-btn" class="btn btn-green" href="#" target="_blank" rel="noopener noreferrer">Send Review Invite on WhatsApp</a>
    </div>
    <button id="copy-review-invite-btn" type="button" class="btn btn-soft" style="margin-top:8px">Copy Review Invite Text (SMS / WhatsApp)</button>

    <div style="margin-top:18px;padding-top:14px;border-top:1px solid #efede8">
      <h2 style="font-size:15px">Scripture of the Week</h2>
      <label class="lbl" for="f-verse-text">Bible Verse Text</label>
      <textarea id="f-verse-text" style="min-height:60px" placeholder="The Lord bless you and keep you..."></textarea>
      <label class="lbl" for="f-verse-ref">Reference</label>
      <input id="f-verse-ref" type="text" placeholder="e.g. Numbers 6:24-25">
    </div>

    <div style="margin-top:18px;padding-top:14px;border-top:1px solid #efede8">
      <h2 style="font-size:15px">Weekly Sermon &amp; Teaching Notes</h2>
      <p class="hint">Post Sunday's sermon title, scripture, and key takeaways so members can study it all week.</p>
      <form id="sermon-form">
        <label class="lbl" for="s-title">Sermon Title *</label>
        <input id="s-title" type="text" required maxlength="90" placeholder="e.g. Walking in Peace During Hard Seasons">
        <div class="row2">
          <div>
            <label class="lbl" for="s-speaker">Speaker</label>
            <input id="s-speaker" type="text" maxlength="60" placeholder="e.g. Pastor Samuel">
          </div>
          <div>
            <label class="lbl" for="s-scripture">Scripture</label>
            <input id="s-scripture" type="text" maxlength="60" placeholder="e.g. Philippians 4:6-7">
          </div>
        </div>
        <div class="row2">
          <div>
            <label class="lbl" for="s-date">Date</label>
            <input id="s-date" type="text" maxlength="30" placeholder="e.g. Sun 21 Dec">
          </div>
          <div>
            <label class="lbl" for="s-media">YouTube / Audio Link (Optional)</label>
            <input id="s-media" type="url" placeholder="https://youtube.com/...">
          </div>
        </div>
        <label class="lbl" for="s-summary">Key Takeaways / Notes</label>
        <textarea id="s-summary" maxlength="400" style="min-height:60px" placeholder="3 short points from Sunday's message..."></textarea>
        <button type="submit" class="btn btn-dark" style="margin-top:8px">Publish Sermon Notes</button>
      </form>
      <div id="sermons-list" style="margin-top:10px"></div>
    </div>

    <div style="margin-top:18px;padding-top:14px;border-top:1px solid #efede8">
      <h2 style="font-size:15px">Upcoming Sunday Visitors Inbox</h2>
      <p class="hint">Newcomers who tapped "Plan My Visit" on your website appear here.</p>
      <div id="visits-list"></div>
    </div>

    <div id="pastor-care-private-block" style="${isHelperMode ? 'display:none;' : ''}margin-top:18px;padding-top:14px;border-top:1px solid #efede8">
      <h2 style="font-size:15px">Private Pastor Care Inbox (Confidential)</h2>
      <p class="hint">Private prayer, hospital visitation, and counseling requests sent directly to you.</p>
      <div id="care-list"></div>

      <div style="margin-top:18px;padding-top:14px;border-top:1px solid #efede8">
        <h2 style="font-size:15px">Hospital &amp; Bereavement Care Checklist (Pastor-Only)</h2>
        <p class="hint">Track sick members, bereaved families, and elders needing visits this week with 1-tap Call &amp; WhatsApp check-ins.</p>
        <form id="care-check-form">
          <div class="row2">
            <div>
              <label class="lbl" for="cc-name">Member / Family Name</label>
              <input id="cc-name" type="text" required maxlength="80" placeholder="e.g. Mama Esther / Brother John">
            </div>
            <div>
              <label class="lbl" for="cc-phone">Phone / WhatsApp (Optional)</label>
              <input id="cc-phone" type="tel" maxlength="40" placeholder="+254 / +233 ...">
            </div>
          </div>
          <div class="row2">
            <div>
              <label class="lbl" for="cc-cat">Care Type</label>
              <select id="cc-cat">
                <option value="Hospital Visit">Hospital Visit</option>
                <option value="Bereavement & Funeral">Bereavement &amp; Funeral</option>
                <option value="Elder Home Visit">Elder Home Visit</option>
                <option value="New Baby & Blessing">New Baby &amp; Blessing</option>
              </select>
            </div>
            <div>
              <label class="lbl" for="cc-notes">Short Note (Optional)</label>
              <input id="cc-notes" type="text" maxlength="200" placeholder="e.g. Ward 4, visit Thursday afternoon">
            </div>
          </div>
          <button type="submit" class="btn btn-dark" style="margin-top:8px">+ Add to Care Visit List</button>
        </form>
        <div id="care-checklist-items" style="margin-top:10px"></div>
      </div>
    </div>

    <div style="margin-top:18px;padding-top:14px;border-top:1px solid #efede8">
      <h2 style="font-size:15px">Moderate Praise Testimonies</h2>
      <div id="testimonies-mod-list"></div>
    </div>
  </section>

  <!-- PANEL 2: MONTHLY VILLAGE NOTICEBOARD -->
  <section id="panel-notices" class="panel card">
    <h2>Monthly Village Noticeboard</h2>
    <p class="hint">Post upcoming events, youth meetings, weddings, or community notices. They appear on Modern Smartphones, Old Nokias (11 KB), and your Printable A4 Gate Poster.</p>
    <form id="notice-form">
      <label class="lbl" for="n-title">Notice Title</label>
      <input id="n-title" type="text" required maxlength="90" placeholder="e.g. Monthly Youth Fellowship &amp; Choir Practice">
      <div class="row2">
        <div>
          <label class="lbl" for="n-date">Event Date (Optional)</label>
          <input id="n-date" type="text" maxlength="40" placeholder="e.g. Sun 12 Jan · 10 AM">
        </div>
        <div>
          <label class="lbl" for="n-month">Month Label</label>
          <input id="n-month" type="text" maxlength="30" placeholder="e.g. January 2027">
        </div>
      </div>
      <label class="lbl" for="n-body">Details (Optional)</label>
      <textarea id="n-body" maxlength="300" style="min-height:60px" placeholder="Short details for village &amp; town members..."></textarea>
      <button type="submit" class="btn btn-primary" style="margin-top:10px">Post to Village Noticeboard</button>
    </form>
    <div id="notices-list" style="margin-top:14px"></div>
  </section>

  <!-- PANEL 3: FULL PHOTO, FRAMING & LOGO CUTOUT TOOLS -->
  <section id="panel-photos" class="panel card">
    <h2>Photos, Cover Framing &amp; Logo Cutout</h2>
    <p class="hint">Every photo is automatically compressed on your phone (~5 MB &rarr; ~80 KB) before uploading.</p>

    <div class="photo-slots">
      <label class="upload-box">
        Upload Cover / Hero Photo
        <div style="font-size:11px;font-weight:500;margin-top:4px">Your church building or worship</div>
        <input id="upload-hero" type="file" accept="image/*">
      </label>
      <label class="upload-box">
        Upload Church Logo
        <div style="font-size:11px;font-weight:500;margin-top:4px">Auto-cutout option below</div>
        <input id="upload-logo" type="file" accept="image/*">
      </label>
    </div>

    <div class="row2" style="margin-bottom:12px">
      <div>
        <label class="lbl" for="f-hero-focus">Cover Photo Framing</label>
        <select id="f-hero-focus">
          <option value="top">Top (Show Roof / Cross)</option>
          <option value="center">Center (Balanced)</option>
          <option value="bottom">Bottom (Show People / Entrance)</option>
        </select>
      </div>
      <div style="display:flex;flex-direction:column;justify-content:flex-end">
        <label class="toggle-row" style="border:1px solid #e5e2dc;border-radius:10px;padding:9px 10px">
          <span style="font-size:12px">Clean White Logo Background</span>
          <input id="logo-cutout-chk" type="checkbox" checked style="width:18px;height:18px">
        </label>
      </div>
    </div>

    <div style="border-top:1px solid #efede8;padding-top:12px">
      <label class="lbl" for="gallery-caption">Add Photo to Community Gallery (up to 15 photos)</label>
      <input id="gallery-caption" type="text" placeholder="Optional caption (e.g. Sunday Choir, Youth Fellowship)" style="margin-bottom:8px">
      <label class="btn btn-primary" style="cursor:pointer">
        Choose / Snap Gallery Photo
        <input id="upload-gallery" type="file" accept="image/*" style="display:none">
      </label>
    </div>

    <div id="upload-status" class="sms-box" style="margin-top:10px;display:none"></div>
    <div id="gallery-list" class="gallery-list"></div>
  </section>

  <!-- PANEL 4: EDIT ALL DETAILS & SERVICE TIMES -->
  <section id="panel-edit" class="panel card">
    <h2>Edit Church Info &amp; Service Times</h2>
    <p class="hint">Changes immediately update your Smartphone site, Old Nokia Lite site, SMS, and A4 Gate Poster.</p>

    <label class="lbl" for="f-greeting">Local Warm Greeting (Optional)</label>
    <input id="f-greeting" type="text" list="greeting-presets" placeholder="e.g. Karibu Sana, Akwaaba, Sawubona">
    <datalist id="greeting-presets">
      <option value="Karibu Sana">
      <option value="Akwaaba">
      <option value="Sawubona">
      <option value="Murakaza Neza">
      <option value="Welcome Home">
    </datalist>

    <label class="lbl" for="f-welcome">Welcome Message</label>
    <textarea id="f-welcome"></textarea>

    <label class="lbl" for="f-announcement">This Week's Announcement</label>
    <textarea id="f-announcement"></textarea>

    <label class="lbl">Service Times</label>
    <div id="services-editor"></div>
    <button id="add-service-btn" type="button" class="btn btn-soft btn-sm" style="margin-bottom:8px">+ Add Service Time</button>

    <label class="lbl" for="f-directions">Directions &amp; Local Landmarks (Helpful for Nokia users)</label>
    <textarea id="f-directions" style="min-height:60px"></textarea>

    <div class="row2">
      <div>
        <label class="lbl" for="f-phone">Church Phone</label>
        <input id="f-phone" type="tel">
      </div>
      <div>
        <label class="lbl" for="f-whatsapp">WhatsApp Number</label>
        <input id="f-whatsapp" type="tel" placeholder="+2547...">
      </div>
    </div>

    <div class="row2">
      <div>
        <label class="lbl" for="f-mm-label">Mobile Money Provider</label>
        <input id="f-mm-label" type="text" placeholder="e.g. M-Pesa, MTN MoMo, EcoCash">
      </div>
      <div>
        <label class="lbl" for="f-currency">Currency Code</label>
        <input id="f-currency" type="text" maxlength="3" placeholder="KES / UGX / GHS / USD">
      </div>
    </div>

    <div class="row2">
      <div>
        <label class="lbl" for="f-paybill">Mobile Money Paybill / Number</label>
        <input id="f-paybill" type="text" placeholder="e.g. 247247">
      </div>
      <div>
        <label class="lbl" for="f-account">Account / Reference</label>
        <input id="f-account" type="text" placeholder="e.g. GRACE-CHURCH">
      </div>
    </div>

    <div style="margin-top:14px;padding-top:12px;border-top:1px solid #efede8">
      <label class="lbl" for="f-proj-title">Community / Building Project Fund (Optional Progress Bar)</label>
      <input id="f-proj-title" type="text" placeholder="e.g. Sanctuary Roof &amp; Chairs Fund or School Fees Drive">
      <div class="row2">
        <div>
          <label class="lbl" for="f-proj-raised">Amount Raised</label>
          <input id="f-proj-raised" type="number" min="0" placeholder="e.g. 120000">
        </div>
        <div>
          <label class="lbl" for="f-proj-goal">Target Goal</label>
          <input id="f-proj-goal" type="number" min="0" placeholder="e.g. 250000">
        </div>
      </div>
      <label class="lbl" for="f-proj-note">Short Project Note (Optional)</label>
      <input id="f-proj-note" type="text" placeholder="e.g. Every gift goes directly to iron sheets &amp; timber.">
    </div>

    <div style="margin-top:14px;padding-top:12px;border-top:1px solid #efede8">
      <label class="lbl">Ministries &amp; Fellowships (Choir, Youth, Women, Men, Sunday School)</label>
      <div id="ministries-editor"></div>
      <button id="add-ministry-btn" type="button" class="btn btn-soft btn-sm" style="margin-top:6px">+ Add Ministry</button>
    </div>

    <label class="lbl" for="f-livestream">YouTube / Facebook Livestream Link (Optional)</label>
    <input id="f-livestream" type="url" placeholder="https://youtube.com/...">

    <button id="save-details-btn" type="button" class="btn btn-primary" style="margin-top:14px">Save All Changes</button>
  </section>

  <!-- PANEL 5: STYLE, SECTIONS & CANDLE MODERATION -->
  <section id="panel-style" class="panel card">
    <h2>Template Style &amp; Sections</h2>
    <p class="hint">Pick the look that fits your church best.</p>

    <div class="tpl-grid" id="tpl-grid">
      <div class="tpl-card" data-tpl="warm-community">
        <div class="swatch" style="background:linear-gradient(90deg,#4a2315,#c2590a)"></div>
        Warm Community
      </div>
      <div class="tpl-card" data-tpl="classic-sanctuary">
        <div class="swatch" style="background:linear-gradient(90deg,#162848,#9c7328)"></div>
        Classic Sanctuary
      </div>
      <div class="tpl-card" data-tpl="modern-worship">
        <div class="swatch" style="background:linear-gradient(90deg,#0b4434,#059669)"></div>
        Modern Worship
      </div>
    </div>

    <label class="lbl" for="f-accent">Custom Accent Colour (Optional)</label>
    <div style="display:flex;gap:8px;align-items:center">
      <input id="f-accent-picker" type="color" value="#c2590a" style="width:48px;height:40px;padding:2px;border-radius:8px;border:1px solid #d6d3cd">
      <input id="f-accent" type="text" placeholder="Leave blank for template default">
    </div>

    <div style="margin-top:12px">
      <label class="toggle-row">
        <span>Show "Light a Free Prayer Candle" Sanctuary</span>
        <input id="f-show-candles" type="checkbox" style="width:20px;height:20px">
      </label>
      <label class="toggle-row">
        <span>Show Mobile Money / M-Pesa Giving Section</span>
        <input id="f-show-giving" type="checkbox" style="width:20px;height:20px">
      </label>
      <label class="toggle-row">
        <span>Show Watch Livestream Online Section</span>
        <input id="f-show-livestream" type="checkbox" style="width:20px;height:20px">
      </label>
    </div>

    <div style="margin-top:14px">
      <label class="lbl" for="f-season">1-Tap Church Season Atmosphere (Shows on Smartphone &amp; Old Nokia)</label>
      <select id="f-season">
        <option value="normal">Normal Sunday (Standard Editorial Look)</option>
        <option value="easter">Easter Celebration ("He Is Risen")</option>
        <option value="christmas">Christmas &amp; Advent Season</option>
        <option value="harvest">Harvest &amp; Thanksgiving Season</option>
        <option value="fasting">21-Day Fasting &amp; Prayer Season</option>
        <option value="revival">Revival &amp; Youth Conference Week</option>
      </select>
    </div>

    <button id="save-style-btn" type="button" class="btn btn-primary" style="margin-top:14px">Save Style &amp; Season</button>

    <div style="margin-top:18px;padding-top:14px;border-top:1px solid #efede8">
      <h2 style="font-size:14px">Moderate Prayer Candles</h2>
      <p class="hint">Remove any spam or unwanted prayer candle entries in 1 tap.</p>
      <div id="candles-mod-list"></div>
    </div>
  </section>

  <!-- PANEL 6: LIVE SMARTPHONE + OLD NOKIA MINI-PREVIEW -->
  <section id="panel-preview" class="panel card">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px">
      <div>
        <h2>Live Smartphone &amp; Old Nokia Preview</h2>
        <p class="hint" style="margin:0">See exactly how members view your site on both new phones and old Nokias.</p>
      </div>
      <button id="refresh-preview-btn" type="button" class="btn btn-soft btn-sm">Refresh</button>
    </div>
    <div class="preview-grid">
      <div class="preview-frame">
        <div class="preview-bar"><span>Modern Smartphone</span><span>4G / 3G</span></div>
        <iframe id="iframe-smart" title="Smartphone preview"></iframe>
      </div>
      <div class="preview-frame">
        <div class="preview-bar"><span>Old Nokia Lite</span><span>2.2 KB · 2G</span></div>
        <iframe id="iframe-nokia" title="Old Nokia preview"></iframe>
      </div>
    </div>
  </section>

  <!-- PANEL 7: WHATSAPP SUNDAY FLYER, DONOR THANK-YOU, STAFF HELPER APP, SMS & REFERRAL -->
  <section id="panel-share" class="panel card">
    <h2>1-Tap WhatsApp Sunday Flyer (PNG)</h2>
    <p class="hint">Automatically creates a clean square Sunday invite image ready to post on WhatsApp Status &amp; Facebook.</p>
    <button id="gen-flyer-btn" type="button" class="btn btn-primary" style="margin-bottom:10px">Download WhatsApp Sunday Flyer (PNG)</button>

    <div id="staff-helper-card" style="${isHelperMode ? 'display:none;' : ''}margin-top:18px;padding-top:16px;border-top:1px solid #efede8">
      <h2>Church Secretary &amp; Youth Media Staff App Link</h2>
      <p class="hint">Share this private link with your church secretary or youth media helper so they can upload photos, change service times, and post notices from their phone — while your private pastoral care messages stay strictly Pastor-only.</p>
      <div id="helper-link-box" class="sms-box" style="margin-bottom:8px"></div>
      <div class="row2">
        <button id="copy-helper-btn" type="button" class="btn btn-dark">Copy Staff App Link</button>
        <button id="rotate-helper-btn" type="button" class="btn btn-soft">Revoke &amp; New Link</button>
      </div>
    </div>

    <div style="margin-top:18px;padding-top:16px;border-top:1px solid #efede8">
      <h2>1-Tap Offering / Project Donor Thank-You (WhatsApp)</h2>
      <p class="hint">Send a warm, dignified church thank-you &amp; blessing message right after someone supports your church or building fund.</p>
      <div class="row2">
        <div>
          <label class="lbl" for="ty-name">Donor First Name</label>
          <input id="ty-name" type="text" placeholder="e.g. Sister Grace">
        </div>
        <div>
          <label class="lbl" for="ty-phone">Donor WhatsApp (Optional)</label>
          <input id="ty-phone" type="tel" placeholder="+254 / +233 ...">
        </div>
      </div>
      <div class="row2">
        <div>
          <label class="lbl" for="ty-amount">Amount (Optional)</label>
          <input id="ty-amount" type="text" placeholder="e.g. KES 2,000">
        </div>
        <div>
          <label class="lbl" for="ty-project">Project / Purpose</label>
          <input id="ty-project" type="text" placeholder="e.g. Sanctuary Roof Fund">
        </div>
      </div>
      <button id="send-ty-wa-btn" type="button" class="btn btn-green" style="margin-top:10px">Send Thank-You Blessing on WhatsApp</button>
    </div>

    <div style="margin-top:18px;padding-top:14px;border-top:1px solid #efede8">
      <h2>SMS Broadcast for Village / Non-Internet Phones</h2>
      <p class="hint">Auto-formatted into clean 160-character SMS messages so members on basic keypad phones stay informed.</p>
      <div id="monthly-sms-list"></div>
      <div style="display:flex;gap:8px;margin-top:10px">
        <button id="copy-sms-btn" type="button" class="btn btn-soft">Copy All SMS Parts</button>
        <a class="btn btn-soft" href="/c/${escapeHtml(church.slug)}/poster" target="_blank">Print A4 Noticeboard</a>
      </div>
    </div>

    <div style="margin-top:20px;padding-top:16px;border-top:1px solid #efede8">
      <h2>Gift a Free Website to a Fellow Pastor</h2>
      <p class="hint">Know another church in Africa without a website? Enter their details below and we will build them a free website too.</p>
      <form id="referral-form">
        <label class="lbl" for="r-name">Fellow Church Name</label>
        <input id="r-name" type="text" required placeholder="e.g. Hope Chapel Kisumu">
        <div class="row2">
          <div>
            <label class="lbl" for="r-city">City / Town</label>
            <input id="r-city" type="text" required value="${escapeHtml(church.city)}">
          </div>
          <div>
            <label class="lbl" for="r-phone">Pastor Phone / WhatsApp</label>
            <input id="r-phone" type="tel" required placeholder="+2547...">
          </div>
        </div>
        <button type="submit" class="btn btn-green" style="margin-top:12px">Request Free Website for Them</button>
      </form>
    </div>
  </section>

  <!-- PANEL: CERTIFICATES, DOCS & BACKUP (Sprint A) -->
  <section id="panel-docs" class="panel">
    <div class="card">
      <h2>Printable A4 Certificates &amp; Church Letters</h2>
      <p class="hint">Generate museum-grade printable A4 certificates and church programs in 1 tap. Print directly or save as PDF to share on WhatsApp.</p>
      <div class="row2">
        <div>
          <label class="lbl" for="doc-recipient">Recipient / Family Name</label>
          <input id="doc-recipient" type="text" placeholder="e.g. Grace Mensah or The Mensah Family">
        </div>
        <div>
          <label class="lbl" for="doc-date">Date</label>
          <input id="doc-date" type="text" placeholder="e.g. Sunday, 28 December 2026">
        </div>
      </div>
      <div class="row2">
        <div>
          <label class="lbl" for="doc-scripture">Scripture Verse (optional)</label>
          <input id="doc-scripture" type="text" placeholder="e.g. Numbers 6:24-26">
        </div>
        <div>
          <label class="lbl" for="doc-pastor">Officiating Pastor / Elder</label>
          <input id="doc-pastor" type="text" placeholder="e.g. Pastor Samuel">
        </div>
      </div>
      <label class="lbl" for="doc-notes">Special Note / Eulogy / Service Order (optional)</label>
      <textarea id="doc-notes" rows="2" placeholder="Optional blessing, transfer note, or funeral order of service"></textarea>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;margin-top:14px">
        <button type="button" class="btn btn-primary btn-sm" data-doc-type="baptism">Baptism Certificate</button>
        <button type="button" class="btn btn-primary btn-sm" data-doc-type="dedication">Child Dedication</button>
        <button type="button" class="btn btn-soft btn-sm" data-doc-type="membership">Membership / Transfer</button>
        <button type="button" class="btn btn-soft btn-sm" data-doc-type="appreciation">Volunteer Appreciation</button>
        <button type="button" class="btn btn-soft btn-sm" data-doc-type="funeral">Funeral Program A4</button>
        <button type="button" class="btn btn-soft btn-sm" data-doc-type="guides">Pre-Marital &amp; Family Guides</button>
      </div>
    </div>

    <div class="card">
      <h2>Offline Ministry Resource Library</h2>
      <p class="hint">Share your church's built-in classic &amp; custom Hymns, 8 Sunday School Lessons, 8-Week New Believer Course, and 21-Day Fasting Guide with members (includes A+ Large Print &amp; A4 Print).</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <a class="btn btn-green btn-sm" style="width:auto" href="/c/${escapeHtml(church.slug)}/resources" target="_blank" rel="noopener">Open Hymns &amp; Lessons Hub ↗</a>
        <a class="btn btn-soft btn-sm" style="width:auto" href="/partners" target="_blank" rel="noopener">Church Council Partner Portal ↗</a>
      </div>
    </div>

    ${isHelperMode ? '' : `<div class="card">
      <h2>1-Click Full Church Data Ownership Backup</h2>
      <p class="hint">Your church owns 100% of its data forever. Download a complete JSON backup of your website, notices, sermons, prayer candles, members, ledger, welfare drives, cells, roster, and hymns anytime.</p>
      <button type="button" id="export-backup-btn" class="btn btn-primary">Download Complete Church Backup (.json)</button>
    </div>`}
  </section>

  <!-- PANEL: TREASURY, WELFARE & ASSETS (Sprint B) -->
  <section id="panel-treasury" class="panel">
    ${isHelperMode ? '' : `<div class="card">
      <h2>Simple Treasurer Ledger (Pastor-Only)</h2>
      <p class="hint">Record Sunday offerings, tithes, and church expenses in seconds. Print an A4 transparent monthly financial summary for your elders and congregation.</p>
      <div id="ledger-summary" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px">
        <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:10px"><div style="font-size:11px;color:#166534;font-weight:700">INCOME</div><div id="led-in" style="font-size:16px;font-weight:800;color:#14532d">0</div></div>
        <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:10px;padding:10px"><div style="font-size:11px;color:#991b1b;font-weight:700">EXPENSES</div><div id="led-out" style="font-size:16px;font-weight:800;color:#7f1d1d">0</div></div>
        <div style="background:#faf9f6;border:1px solid #e7e5e0;border-radius:10px;padding:10px"><div style="font-size:11px;color:#57534e;font-weight:700">BALANCE</div><div id="led-bal" style="font-size:16px;font-weight:800;color:#1c1917">0</div></div>
      </div>
      <form id="os-ledger-form">
        <div class="row2">
          <div>
            <label class="lbl" for="led-type">Type</label>
            <select id="led-type"><option value="income">Income (Offering / Tithe)</option><option value="expense">Expense (Bill / Support)</option></select>
          </div>
          <div>
            <label class="lbl" for="led-amount">Amount (${escapeHtml(resolveChurchGiving(church).currencyCode)})</label>
            <input id="led-amount" type="number" min="1" required placeholder="e.g. 15000">
          </div>
        </div>
        <div class="row2">
          <div>
            <label class="lbl" for="led-cat">Category</label>
            <input id="led-cat" type="text" value="Sunday Offering" placeholder="Offering, Tithe, Rent, Welfare...">
          </div>
          <div>
            <label class="lbl" for="led-chan">Channel</label>
            <select id="led-chan"><option value="Cash">Cash</option><option value="Mobile Money">Mobile Money</option><option value="Bank">Bank Transfer</option></select>
          </div>
        </div>
        <div class="row2">
          <div>
            <label class="lbl" for="led-date">Date</label>
            <input id="led-date" type="date">
          </div>
          <div>
            <label class="lbl" for="led-note">Short Note</label>
            <input id="led-note" type="text" placeholder="e.g. 1st & 2nd service combined">
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
          <button type="submit" class="btn btn-primary btn-sm" style="width:auto">Add Ledger Entry</button>
          <a class="btn btn-soft btn-sm" style="width:auto" href="/manage/${escapeHtml(church.slug)}/doc/treasury-report" target="_blank" rel="noopener">Print A4 Monthly Financial Report ↗</a>
        </div>
      </form>
      <div id="os-ledger-list" style="margin-top:12px"></div>
    </div>`}

    <div class="card">
      <h2>Community Welfare &amp; Harambee Drives</h2>
      <p class="hint">Track active church compassion drives (school fees, hospital bills, widow support, roof repairs) transparently.</p>
      <form id="os-welfare-form">
        <div class="row2">
          <div>
            <label class="lbl" for="wel-title">Drive Title</label>
            <input id="wel-title" type="text" required placeholder="e.g. Youth School Fees Fund">
          </div>
          <div>
            <label class="lbl" for="wel-cat">Category</label>
            <select id="wel-cat"><option value="School Fees">School Fees</option><option value="Medical & Hospital">Medical &amp; Hospital</option><option value="Building & Roof">Building &amp; Roof</option><option value="Widows & Orphans">Widows &amp; Orphans</option><option value="Community Welfare">Community Welfare</option></select>
          </div>
        </div>
        <div class="row2">
          <div>
            <label class="lbl" for="wel-raised">Raised So Far</label>
            <input id="wel-raised" type="number" min="0" value="0">
          </div>
          <div>
            <label class="lbl" for="wel-goal">Goal Amount</label>
            <input id="wel-goal" type="number" min="0" placeholder="e.g. 50000">
          </div>
        </div>
        <label class="lbl" for="wel-note">Note</label>
        <input id="wel-note" type="text" placeholder="e.g. Supporting 4 families this term">
        <button type="submit" class="btn btn-primary btn-sm" style="margin-top:12px;width:auto">Add Welfare Drive</button>
      </form>
      <div id="os-welfare-list" style="margin-top:12px"></div>
    </div>

    ${isHelperMode ? '' : `<div class="card">
      <h2>Voluntary Pledge Tracker (Pastor-Only)</h2>
      <p class="hint">Keep private track of voluntary building or harvest pledges with polite 1-tap WhatsApp thank-you notes.</p>
      <form id="os-pledges-form">
        <div class="row2">
          <div>
            <label class="lbl" for="pl-name">Member Name</label>
            <input id="pl-name" type="text" required placeholder="e.g. Elder James Osei">
          </div>
          <div>
            <label class="lbl" for="pl-phone">WhatsApp / Phone</label>
            <input id="pl-phone" type="tel" placeholder="+233...">
          </div>
        </div>
        <div class="row2">
          <div>
            <label class="lbl" for="pl-purpose">Purpose</label>
            <input id="pl-purpose" type="text" value="Building Fund" placeholder="Building Fund, Choir Uniforms...">
          </div>
          <div>
            <label class="lbl" for="pl-pledged">Pledged / Paid</label>
            <div style="display:flex;gap:6px">
              <input id="pl-pledged" type="number" min="0" placeholder="Pledged">
              <input id="pl-paid" type="number" min="0" placeholder="Paid">
            </div>
          </div>
        </div>
        <button type="submit" class="btn btn-primary btn-sm" style="margin-top:12px;width:auto">Save Pledge</button>
      </form>
      <div id="os-pledges-list" style="margin-top:12px"></div>
    </div>`}

    <div class="card">
      <h2>Church Equipment &amp; Asset Inventory</h2>
      <p class="hint">Track microphones, speakers, chairs, keyboards, tents, and who is currently keeping each item.</p>
      <form id="os-assets-form">
        <div class="row2">
          <div>
            <label class="lbl" for="as-name">Equipment / Asset</label>
            <input id="as-name" type="text" required placeholder="e.g. Yamaha Keyboard / Wireless Mic">
          </div>
          <div>
            <label class="lbl" for="as-qty">Quantity</label>
            <input id="as-qty" type="number" min="1" value="1">
          </div>
        </div>
        <div class="row2">
          <div>
            <label class="lbl" for="as-cond">Condition</label>
            <select id="as-cond"><option value="Good">Good</option><option value="Needs Repair">Needs Repair</option><option value="New">New</option></select>
          </div>
          <div>
            <label class="lbl" for="as-cust">Custodian / Room</label>
            <input id="as-cust" type="text" placeholder="e.g. Deacon Peter / Media Desk">
          </div>
        </div>
        <button type="submit" class="btn btn-soft btn-sm" style="margin-top:12px;width:auto">Add Equipment Item</button>
      </form>
      <div id="os-assets-list" style="margin-top:12px"></div>
    </div>
  </section>

  <!-- PANEL: MEMBERS, CELLS, ATTENDANCE, ROSTER & SERMON PREP (Sprints C & D) -->
  <section id="panel-os" class="panel">
    <div class="card">
      <h2>15-Second Sunday Attendance Counter</h2>
      <p class="hint">Log weekly attendance right after service to see your church's growth over time.</p>
      <form id="os-attendance-form">
        <div class="row2">
          <div><label class="lbl" for="at-date">Service Date</label><input id="at-date" type="date"></div>
          <div><label class="lbl" for="at-adults">Adults</label><input id="at-adults" type="number" min="0" value="0"></div>
        </div>
        <div class="row2">
          <div><label class="lbl" for="at-youth">Youth</label><input id="at-youth" type="number" min="0" value="0"></div>
          <div><label class="lbl" for="at-children">Children</label><input id="at-children" type="number" min="0" value="0"></div>
        </div>
        <label class="lbl" for="at-visitors">First-Time Visitors</label>
        <input id="at-visitors" type="number" min="0" value="0">
        <button type="submit" class="btn btn-primary btn-sm" style="margin-top:12px;width:auto">Save Sunday Headcount</button>
      </form>
      <div id="os-attendance-list" style="margin-top:12px"></div>
    </div>

    ${isHelperMode ? '' : `<div class="card">
      <h2>Private Member &amp; Birthday Register (Pastor-Only)</h2>
      <p class="hint">Keep families, cell groups, birthdays, and anniversaries close at hand with 1-tap WhatsApp blessings.</p>
      <form id="os-members-form">
        <div class="row2">
          <div><label class="lbl" for="mb-name">Full Name</label><input id="mb-name" type="text" required placeholder="e.g. Sister Abena Boateng"></div>
          <div><label class="lbl" for="mb-phone">Phone / WhatsApp</label><input id="mb-phone" type="tel" placeholder="+233..."></div>
        </div>
        <div class="row2">
          <div><label class="lbl" for="mb-house">Household / Family</label><input id="mb-house" type="text" placeholder="e.g. Boateng Family"></div>
          <div><label class="lbl" for="mb-cell">Home Cell Group</label><input id="mb-cell" type="text" placeholder="e.g. East Legon Cell"></div>
        </div>
        <div class="row2">
          <div><label class="lbl" for="mb-bday">Birthday (MM-DD)</label><input id="mb-bday" type="text" placeholder="e.g. 04-18"></div>
          <div><label class="lbl" for="mb-anniv">Anniversary (MM-DD)</label><input id="mb-anniv" type="text" placeholder="e.g. 11-05"></div>
        </div>
        <label style="display:flex;align-items:center;gap:8px;font-size:13px;margin-top:10px;cursor:pointer">
          <input id="mb-bap" type="checkbox" style="width:18px;height:18px"> Baptized Member
        </label>
        <button type="submit" class="btn btn-primary btn-sm" style="margin-top:10px;width:auto">Add Member</button>
      </form>
      <div id="os-members-list" style="margin-top:12px"></div>
    </div>`}

    <div class="card">
      <h2>Home Cell Groups &amp; Neighbourhood Fellowships</h2>
      <form id="os-cells-form">
        <div class="row2">
          <div><label class="lbl" for="cl-name">Cell Group Name</label><input id="cl-name" type="text" required placeholder="e.g. Victory Home Cell"></div>
          <div><label class="lbl" for="cl-hood">Neighbourhood</label><input id="cl-hood" type="text" placeholder="e.g. Madina / Westlands"></div>
        </div>
        <div class="row2">
          <div><label class="lbl" for="cl-leader">Leader Name</label><input id="cl-leader" type="text" placeholder="e.g. Deaconess Grace"></div>
          <div><label class="lbl" for="cl-phone">Leader Phone</label><input id="cl-phone" type="tel" placeholder="+233..."></div>
        </div>
        <label class="lbl" for="cl-day">Meeting Day &amp; Time</label>
        <input id="cl-day" type="text" value="Wednesday · 6:00 PM">
        <button type="submit" class="btn btn-soft btn-sm" style="margin-top:12px;width:auto">Add Home Cell</button>
      </form>
      <div id="os-cells-list" style="margin-top:12px"></div>
    </div>

    <div class="card">
      <h2>Sunday Duty Roster</h2>
      <p class="hint">Assign Ushers, Choir, Media, Sunday School, and Intercessors — then send 1-tap WhatsApp reminders.</p>
      <form id="os-roster-form">
        <div class="row2">
          <div><label class="lbl" for="ro-date">Sunday / Event</label><input id="ro-date" type="text" value="This Sunday"></div>
          <div><label class="lbl" for="ro-role">Ministry Role</label><input id="ro-role" type="text" required placeholder="Usher, Worship, Sound, Sunday School..."></div>
        </div>
        <div class="row2">
          <div><label class="lbl" for="ro-person">Volunteer Name</label><input id="ro-person" type="text" required placeholder="e.g. Brother Kwame"></div>
          <div><label class="lbl" for="ro-phone">WhatsApp / Phone</label><input id="ro-phone" type="tel" placeholder="+233..."></div>
        </div>
        <button type="submit" class="btn btn-soft btn-sm" style="margin-top:12px;width:auto">Assign Duty</button>
      </form>
      <div id="os-roster-list" style="margin-top:12px"></div>
    </div>

    <div class="card">
      <h2>3-Point Sermon Prep Notebook (Blackout-Safe Autosave)</h2>
      <p class="hint">Draft your Sunday sermon outline offline on your phone — automatically saved locally even if power or internet drops.</p>
      <form id="os-sermon-drafts-form">
        <div class="row2">
          <div><label class="lbl" for="sd-title">Sermon Title</label><input id="sd-title" type="text" required placeholder="e.g. Walking in Peace Through the Storm"></div>
          <div><label class="lbl" for="sd-scripture">Main Scripture</label><input id="sd-scripture" type="text" placeholder="e.g. Mark 4:35-41"></div>
        </div>
        <label class="lbl" for="sd-p1">Point 1</label><input id="sd-p1" type="text" placeholder="First key truth...">
        <label class="lbl" for="sd-p2">Point 2</label><input id="sd-p2" type="text" placeholder="Second key truth...">
        <label class="lbl" for="sd-p3">Point 3</label><input id="sd-p3" type="text" placeholder="Third key truth...">
        <label class="lbl" for="sd-prayer">Altar Call / Prayer Focus</label><input id="sd-prayer" type="text" placeholder="Closing prayer point...">
        <button type="submit" class="btn btn-primary btn-sm" style="margin-top:12px;width:auto">Save Sermon Outline</button>
      </form>
      <div id="os-sermon-drafts-list" style="margin-top:12px"></div>
    </div>

    <div class="card">
      <h2>Custom Worship Hymns &amp; Local Choruses</h2>
      <p class="hint">Add songs in English, Swahili, Twi, Luganda, Chichewa, or Shona — they appear immediately in your church's offline Hymns Hub.</p>
      <form id="os-hymns-form">
        <div class="row2">
          <div><label class="lbl" for="hy-title">Song / Hymn Title</label><input id="hy-title" type="text" required placeholder="e.g. Yesu Ni Bwana"></div>
          <div><label class="lbl" for="hy-lang">Language</label><input id="hy-lang" type="text" value="English" placeholder="English, Swahili, Twi..."></div>
        </div>
        <label class="lbl" for="hy-lyrics">Lyrics / Verses</label>
        <textarea id="hy-lyrics" rows="3" required placeholder="Paste chorus and verses..."></textarea>
        <button type="submit" class="btn btn-soft btn-sm" style="margin-top:12px;width:auto">Publish to Church Hymns Hub</button>
      </form>
      <div id="os-hymns-list" style="margin-top:12px"></div>
    </div>

    <div class="card">
      <h2>Inter-Church Equipment Sharing (${escapeHtml(church.country)})</h2>
      <p class="hint">List sound systems, tents, chairs, or generators your church can lend to neighbouring fellowships in ${escapeHtml(church.country)}.</p>
      <form id="os-resource-shares-form">
        <div class="row2">
          <div><label class="lbl" for="rs-item">Item Available</label><input id="rs-item" type="text" required placeholder="e.g. 100-seater Canopy Tent / Portable PA"></div>
          <div><label class="lbl" for="rs-avail">Availability</label><input id="rs-avail" type="text" value="Available weekdays &amp; Saturdays"></div>
        </div>
        <label class="lbl" for="rs-phone">Contact Phone</label>
        <input id="rs-phone" type="tel" value="${escapeHtml(church.phone || '')}" placeholder="+233...">
        <button type="submit" class="btn btn-soft btn-sm" style="margin-top:12px;width:auto">Share with Fellow Churches</button>
      </form>
      <div id="os-resource-shares-list" style="margin-top:12px"></div>
    </div>
  </section>
</div>

<div id="toast" class="toast"></div>

<script>
const STATE = ${initialStateJson};
let pastorPin = sessionStorage.getItem('openchurch_pin_' + STATE.church.slug) || '';
let magicKey = STATE.magicKey || '';
let helperKey = STATE.helperKey || '';

const $ = (id) => document.getElementById(id);
function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.style.display = 'block';
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { el.style.display = 'none'; }, 2800);
}

async function api(path, opts = {}) {
  const authHeaders = {};
  if (pastorPin) authHeaders['X-Pastor-Pin'] = pastorPin;
  if (magicKey) authHeaders['X-Pastor-Key'] = magicKey;
  if (helperKey) authHeaders['X-Helper-Key'] = helperKey;
  const headers = Object.assign(authHeaders, opts.headers || {});
  const res = await fetch(path, Object.assign({}, opts, { headers }));
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || ('Request failed (' + res.status + ')'));
  return data;
}

// ---- PIN / Magic Link / Staff Helper Gate ----
async function unlockWithPin(pin) {
  pastorPin = pin;
  await api('/api/church/' + STATE.church.slug + '/verify-pin', { method: 'POST' });
  sessionStorage.setItem('openchurch_pin_' + STATE.church.slug, pin);
  $('pin-overlay').style.display = 'none';
}
if (!magicKey && !helperKey && pastorPin) {
  unlockWithPin(pastorPin).catch(() => { pastorPin = ''; });
}
$('pin-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  $('pin-err').style.display = 'none';
  try {
    await unlockWithPin($('pin-input').value.trim());
    toast('Pastor Studio unlocked!');
  } catch (err) {
    $('pin-err').textContent = 'Incorrect PIN. Please try again.';
    $('pin-err').style.display = 'block';
  }
});

// ---- Tabs ----
function refreshPreviewFrames() {
  const ts = Date.now();
  $('iframe-smart').src = '/c/' + STATE.church.slug + '?lite=0&_=' + ts;
  $('iframe-nokia').src = '/c/' + STATE.church.slug + '?lite=1&_=' + ts;
}
document.querySelectorAll('.tab').forEach(btn => {
  btn.addEventListener('click', () => {
    const id = btn.getAttribute('data-panel');
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t === btn));
    document.querySelectorAll('.panel').forEach(p => p.classList.toggle('active', p.id === 'panel-' + id));
    if (id === 'preview') refreshPreviewFrames();
  });
});
const initialHash = (window.location.hash || '').replace('#', '').trim();
if (initialHash) {
  const hashBtn = document.querySelector('.tab[data-panel="' + initialHash + '"]');
  if (hashBtn) hashBtn.click();
}
$('refresh-preview-btn').addEventListener('click', refreshPreviewFrames);

function escapeAttr(s) {
  return String(s || '').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
}

function renderStudio() {
  const c = STATE.church;
  $('hdr-status').textContent = c.status === 'live' ? 'LIVE' : 'DRAFT';
  $('hdr-status').className = 'badge ' + (c.status === 'live' ? 'badge-live' : '');
  $('approve-btn').textContent = c.status === 'live' ? 'Website is LIVE on Google' : '1-Tap Approve & Publish Website (Free)';
  $('approve-btn').className = 'btn ' + (c.status === 'live' ? 'btn-green' : 'btn-primary');

  $('f-greeting').value = c.local_greeting || '';
  $('f-welcome').value = c.welcome_text || '';
  $('f-announcement').value = c.announcement || '';
  $('f-directions').value = c.directions || '';
  $('f-phone').value = c.phone || '';
  $('f-whatsapp').value = c.whatsapp || '';
  $('f-mm-label').value = c.mobile_money_label || 'M-Pesa';
  $('f-currency').value = c.currency_code || 'KES';
  $('f-paybill').value = c.mpesa_paybill || '';
  $('f-account').value = c.mpesa_account || '';
  $('f-proj-title').value = c.project_title || '';
  $('f-proj-raised').value = c.project_raised ? String(c.project_raised) : '';
  $('f-proj-goal').value = c.project_goal ? String(c.project_goal) : '';
  $('f-proj-note').value = c.project_note || '';
  $('f-livestream').value = c.livestream_url || '';
  $('f-accent').value = c.accent_color || '';
  if ($('f-season')) $('f-season').value = c.church_season || 'normal';
  if ($('helper-link-box') && c.helper_token) {
    $('helper-link-box').textContent = STATE.origin + '/manage/' + c.slug + '?helper=' + c.helper_token;
  }
  $('f-hero-focus').value = c.hero_focus || 'center';
  $('f-google-review').value = c.google_review_url || '';
  $('f-verse-text').value = c.verse_text || '';
  $('f-verse-ref').value = c.verse_ref || '';
  $('wa-review-invite-btn').href = 'https://wa.me/?text=' + encodeURIComponent(STATE.reviewInviteText || '');
  $('audio-title').value = c.audio_title || '';
  $('audio-del-btn').style.display = c.has_audio ? 'inline-flex' : 'none';
  $('audio-status').textContent = c.has_audio ? 'Voice blessing is live on your website.' : 'No voice blessing uploaded yet.';

  if (/^#[0-9a-fA-F]{6}$/.test(c.accent_color || '')) $('f-accent-picker').value = c.accent_color;
  $('f-show-candles').checked = Boolean(c.show_candles);
  $('f-show-giving').checked = Boolean(c.show_giving);
  $('f-show-livestream').checked = Boolean(c.show_livestream);

  document.querySelectorAll('.tpl-card').forEach(el => {
    el.classList.toggle('selected', el.getAttribute('data-tpl') === c.template);
  });

  renderServicesEditor();
  renderMinistriesEditor();
  renderGallery();
  renderNotices();
  renderCandlesMod();
  renderMonthlySms();
  renderGrowPanels();
  renderCareChecklist();
}

function renderCareChecklist() {
  const el = $('care-checklist-items');
  if (!el || STATE.isHelperMode) return;
  const list = Array.isArray(STATE.careChecklist) ? STATE.careChecklist : [];
  if (!list.length) {
    el.innerHTML = '<p class="hint">No hospital or bereavement visits logged yet. Add a member above to track pastoral visits.</p>';
    return;
  }
  el.innerHTML = list.map(item => {
    const cleanPhone = String(item.member_phone || '').replace(/[^0-9+]/g, '');
    const waDigits = cleanPhone.replace(/[^0-9]/g, '');
    const waMsg = encodeURIComponent('Peace be with you ' + item.member_name + '. We are praying for you from ' + STATE.church.name + ' and checking in on how you are doing.');
    return '<div class="list-row" style="' + (item.visited ? 'opacity:.62;' : '') + '">' +
      '<div><strong>' + escapeAttr(item.member_name) + '</strong> <span style="font-size:11px;padding:2px 8px;border-radius:999px;background:#f3ede2;color:#78350f">' + escapeAttr(item.category) + '</span>' +
      (item.notes ? '<div style="font-size:12px;color:#57534e;margin-top:3px">' + escapeAttr(item.notes) + '</div>' : '') +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">' +
        (cleanPhone ? '<a class="btn btn-soft btn-sm" href="tel:' + cleanPhone + '">Call</a>' : '') +
        (waDigits ? '<a class="btn btn-green btn-sm" target="_blank" rel="noopener" href="https://wa.me/' + waDigits + '?text=' + waMsg + '">WhatsApp</a>' : '') +
        '<button type="button" class="btn btn-soft btn-sm" onclick="toggleCareVisit(\\'' + escapeAttr(item.id) + '\\')">' + (item.visited ? '✓ Visited' : 'Mark Visited') + '</button>' +
        '<button type="button" class="btn btn-danger btn-sm" onclick="deleteCareVisit(\\'' + escapeAttr(item.id) + '\\')">Remove</button>' +
      '</div></div></div>';
  }).join('');
}

window.toggleCareVisit = async function(id) {
  try {
    const res = await api('/api/church/' + STATE.church.slug + '/care-list/' + encodeURIComponent(id), { method: 'PATCH' });
    STATE.careChecklist = res.careChecklist;
    renderCareChecklist();
    toast('Care visit status updated');
  } catch (err) { toast(err.message); }
};

window.deleteCareVisit = async function(id) {
  try {
    const res = await api('/api/church/' + STATE.church.slug + '/care-list/' + encodeURIComponent(id), { method: 'DELETE' });
    STATE.careChecklist = res.careChecklist;
    renderCareChecklist();
    toast('Care visit removed');
  } catch (err) { toast(err.message); }
};

const careCheckForm = $('care-check-form');
if (careCheckForm) {
  careCheckForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const res = await api('/api/church/' + STATE.church.slug + '/care-list', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          member_name: $('cc-name').value.trim(),
          member_phone: $('cc-phone').value.trim(),
          category: $('cc-cat').value,
          notes: $('cc-notes').value.trim()
        })
      });
      STATE.careChecklist = res.careChecklist;
      careCheckForm.reset();
      renderCareChecklist();
      toast('Added to Hospital & Bereavement Care List');
    } catch (err) { toast(err.message); }
  });
}

if ($('copy-helper-btn')) {
  $('copy-helper-btn').addEventListener('click', () => {
    const txt = $('helper-link-box').textContent || '';
    if (navigator.clipboard && txt) navigator.clipboard.writeText(txt).then(() => toast('Staff App link copied!'));
  });
}

if ($('rotate-helper-btn')) {
  $('rotate-helper-btn').addEventListener('click', async () => {
    try {
      const res = await api('/api/church/' + STATE.church.slug + '/helper-token', { method: 'POST' });
      STATE.church.helper_token = res.helper_token;
      renderStudio();
      toast('Old Staff App link revoked & new link generated!');
    } catch (err) { toast(err.message); }
  });
}

if ($('send-ty-wa-btn')) {
  $('send-ty-wa-btn').addEventListener('click', () => {
    const name = ($('ty-name').value || 'Dear Friend').trim();
    const phone = ($('ty-phone').value || '').replace(/[^0-9]/g, '');
    const amt = ($('ty-amount').value || '').trim();
    const proj = ($('ty-project').value || STATE.church.project_title || 'our church ministry').trim();
    const msg = 'Dear ' + name + ', thank you so much for your generous gift' + (amt ? ' of ' + amt : '') + ' toward ' + proj + ' at ' + STATE.church.name + '. May the Lord bless you and your family abundantly! — ' + STATE.church.name + ', ' + STATE.church.city;
    const url = (phone ? 'https://wa.me/' + phone : 'https://wa.me/') + '?text=' + encodeURIComponent(msg);
    window.open(url, '_blank', 'noopener');
  });
}

function renderMinistriesEditor() {
  const box = $('ministries-editor');
  if (!box) return;
  const list = Array.isArray(STATE.church.ministries) ? STATE.church.ministries : [];
  box.innerHTML = list.map((m, idx) =>
    '<div class="ministry-row" style="border:1px solid #e7e5e0;border-radius:10px;padding:10px;margin-bottom:8px;background:#faf9f6">' +
      '<div class="row2">' +
        '<input class="min-name" type="text" value="' + escapeAttr(m.name) + '" placeholder="Ministry (e.g. Youth Fellowship)">' +
        '<input class="min-sched" type="text" value="' + escapeAttr(m.schedule) + '" placeholder="When (e.g. Saturday 3 PM)">' +
      '</div>' +
      '<div style="display:flex;gap:8px;margin-top:6px">' +
        '<input class="min-desc" type="text" value="' + escapeAttr(m.description) + '" placeholder="Short description">' +
        '<button type="button" class="btn btn-soft btn-sm" style="width:auto" onclick="removeMinistry(' + idx + ')">Remove</button>' +
      '</div>' +
    '</div>'
  ).join('');
}

function collectMinistriesFromDom() {
  const rows = document.querySelectorAll('#ministries-editor .ministry-row');
  return Array.from(rows).map(r => ({
    name: r.querySelector('.min-name').value.trim(),
    schedule: r.querySelector('.min-sched').value.trim(),
    description: r.querySelector('.min-desc').value.trim()
  })).filter(m => m.name);
}

window.removeMinistry = function(idx) {
  STATE.church.ministries = collectMinistriesFromDom();
  STATE.church.ministries.splice(idx, 1);
  renderMinistriesEditor();
};

const addMinBtn = $('add-ministry-btn');
if (addMinBtn) {
  addMinBtn.addEventListener('click', () => {
    STATE.church.ministries = collectMinistriesFromDom();
    STATE.church.ministries.push({ name: '', schedule: '', description: '' });
    renderMinistriesEditor();
  });
}

let deferredInstallPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
});
const installBtn = $('install-app-btn');
if (installBtn) {
  installBtn.addEventListener('click', async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
    } else {
      toast('Tap your browser menu (⋮ or Share) → "Add to Home Screen" to install your Pastor App.');
    }
  });
}

function renderMonthlySms() {
  const parts = STATE.monthlySmsParts && STATE.monthlySmsParts.length ? STATE.monthlySmsParts : [STATE.smsText];
  $('monthly-sms-list').innerHTML = parts.map((txt, idx) =>
    '<div class="sms-box" style="margin-bottom:8px">' +
      '<div style="font-size:11px;color:#57534e;margin-bottom:4px">SMS ' + (idx + 1) + ' (' + txt.length + '/160 chars)</div>' +
      escapeAttr(txt) +
    '</div>'
  ).join('');
}

function renderNotices() {
  const wrap = $('notices-list');
  if (!STATE.notices.length) {
    wrap.innerHTML = '<p class="hint">No monthly notices posted yet. Add your first notice above.</p>';
    return;
  }
  wrap.innerHTML = STATE.notices.map(n =>
    '<div class="list-row">' +
      '<div><strong>' + escapeAttr(n.title) + '</strong>' +
      (n.event_date ? ' <span style="font-size:11px;color:#9a3412">(' + escapeAttr(n.event_date) + ')</span>' : '') +
      (n.body ? '<div style="font-size:12px;color:#57534e;margin-top:2px">' + escapeAttr(n.body) + '</div>' : '') +
      '</div>' +
      '<button type="button" class="btn btn-danger btn-sm" onclick="deleteNotice(\\'' + n.id + '\\')">Delete</button>' +
    '</div>'
  ).join('');
}

function renderCandlesMod() {
  const wrap = $('candles-mod-list');
  if (!STATE.candles.length) {
    wrap.innerHTML = '<p class="hint">No prayer candles lit yet.</p>';
    return;
  }
  wrap.innerHTML = STATE.candles.map(c =>
    '<div class="list-row">' +
      '<div><strong>' + escapeAttr(c.first_name || 'Anonymous') + '</strong>' +
      (c.intention ? ' — ' + escapeAttr(c.intention) : '') +
      '<div style="font-size:11px;color:#57534e">Amen: ' + (c.amen_count || 0) + '</div></div>' +
      '<button type="button" class="btn btn-danger btn-sm" onclick="deleteCandle(\\'' + c.id + '\\')">Remove</button>' +
    '</div>'
  ).join('');
}

$('notice-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const res = await api('/api/church/' + STATE.church.slug + '/notices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: $('n-title').value.trim(),
        event_date: $('n-date').value.trim(),
        month_label: $('n-month').value.trim(),
        body: $('n-body').value.trim()
      })
    });
    STATE.notices = res.notices;
    STATE.monthlySmsParts = res.monthlySmsParts;
    $('n-title').value = '';
    $('n-date').value = '';
    $('n-body').value = '';
    renderNotices();
    renderMonthlySms();
    toast('Monthly notice published!');
  } catch (err) { toast(err.message); }
});

window.deleteNotice = async function(id) {
  try {
    const res = await api('/api/church/' + STATE.church.slug + '/notices/' + encodeURIComponent(id), { method: 'DELETE' });
    STATE.notices = res.notices;
    STATE.monthlySmsParts = res.monthlySmsParts;
    renderNotices();
    renderMonthlySms();
    toast('Notice deleted');
  } catch (err) { toast(err.message); }
};

window.deleteCandle = async function(id) {
  try {
    const res = await api('/api/church/' + STATE.church.slug + '/candles/' + encodeURIComponent(id), { method: 'DELETE' });
    STATE.candles = res.candles;
    renderCandlesMod();
    toast('Prayer candle removed');
  } catch (err) { toast(err.message); }
};

function renderServicesEditor() {
  const wrap = $('services-editor');
  const list = STATE.church.services || [];
  wrap.innerHTML = list.map((s, idx) =>
    '<div class="svc-row">' +
      '<input type="text" data-svc-day="' + idx + '" value="' + escapeAttr(s.day) + '" placeholder="e.g. Sunday 1st Service">' +
      '<input type="text" data-svc-time="' + idx + '" value="' + escapeAttr(s.time) + '" placeholder="9:00 AM">' +
      '<button type="button" onclick="removeService(' + idx + ')">×</button>' +
    '</div>'
  ).join('');
}

window.removeService = function(idx) {
  collectServicesFromDom();
  STATE.church.services.splice(idx, 1);
  renderServicesEditor();
};

function collectServicesFromDom() {
  const rows = document.querySelectorAll('.svc-row');
  const out = [];
  rows.forEach((row) => {
    const day = row.querySelector('[data-svc-day]').value.trim();
    const time = row.querySelector('[data-svc-time]').value.trim();
    if (day && time) out.push({ day, time });
  });
  STATE.church.services = out;
  return out;
}

$('add-service-btn').addEventListener('click', () => {
  collectServicesFromDom();
  STATE.church.services.push({ day: 'Sunday Service', time: '9:00 AM' });
  renderServicesEditor();
});

$('approve-btn').addEventListener('click', async () => {
  try {
    const res = await api('/api/church/' + STATE.church.slug + '/approve', { method: 'POST' });
    STATE.church.status = res.status;
    renderStudio();
    toast('Website is now LIVE on Google!');
  } catch (err) { toast(err.message); }
});

async function sendVoiceCommand(text) {
  if (!text.trim()) return;
  try {
    const res = await api('/api/church/' + STATE.church.slug + '/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ voiceCommand: text.trim() })
    });
    Object.assign(STATE.church, res.church);
    STATE.smsText = res.smsText;
    $('voice-receipt').style.display = 'block';
    $('voice-receipt').textContent = 'Published live: ' + (res.summary || ['Updated']).join(' · ');
    renderStudio();
    toast('Voice update published!');
  } catch (err) { toast(err.message); }
}

// ---- Browser SpeechRecognition ----
const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null;
let listening = false;
$('mic-btn').addEventListener('click', () => {
  if (!SpeechRec) {
    $('voice-status').textContent = 'Browser mic unavailable — use "Record Whisper AI Clip" right next to it!';
    toast('Use Record Whisper AI Clip for iPhone/all browsers!');
    return;
  }
  if (listening && rec) { rec.stop(); return; }
  rec = new SpeechRec();
  rec.lang = 'en-KE';
  rec.interimResults = false;
  rec.onstart = () => {
    listening = true;
    $('mic-btn').classList.add('listening');
    $('mic-btn').textContent = 'Listening... Tap to stop';
    $('voice-status').textContent = 'Listening (en-KE)...';
  };
  rec.onresult = (ev) => {
    const transcript = ev.results[0][0].transcript;
    $('voice-text-input').value = transcript;
    sendVoiceCommand(transcript);
  };
  rec.onerror = () => { $('voice-status').textContent = 'Mic error — try Record Whisper AI Clip instead.'; };
  rec.onend = () => {
    listening = false;
    $('mic-btn').classList.remove('listening');
    $('mic-btn').textContent = 'Live Mic Update';
    $('voice-status').textContent = 'Ready';
  };
  rec.start();
});

// ---- Cloudflare Workers AI Whisper Recorder (Works on iPhone Safari & All Accents) ----
let whisperRecorder = null;
let whisperChunks = [];
$('whisper-rec-btn').addEventListener('click', async () => {
  if (whisperRecorder && whisperRecorder.state === 'recording') {
    whisperRecorder.stop();
    return;
  }
  if (!navigator.mediaDevices || !window.MediaRecorder) {
    toast('Audio recording not supported on this browser.');
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    whisperChunks = [];
    whisperRecorder = new MediaRecorder(stream);
    whisperRecorder.ondataavailable = (e) => { if (e.data.size > 0) whisperChunks.push(e.data); };
    whisperRecorder.onstop = async () => {
      stream.getTracks().forEach(t => t.stop());
      $('whisper-rec-btn').textContent = 'Record Whisper AI Clip';
      $('voice-status').textContent = 'Transcribing with Cloudflare Whisper AI...';
      try {
        const blob = new Blob(whisperChunks, { type: whisperRecorder.mimeType || 'audio/webm' });
        const form = new FormData();
        form.append('audio', blob, 'voice.webm');
        const res = await api('/api/church/' + STATE.church.slug + '/transcribe', { method: 'POST', body: form });
        if (res.text) {
          $('voice-text-input').value = res.text;
          await sendVoiceCommand(res.text);
        } else {
          toast('Could not hear speech clearly — please try again.');
        }
      } catch (err) { toast(err.message); }
      $('voice-status').textContent = 'Ready';
    };
    whisperRecorder.start();
    $('whisper-rec-btn').textContent = 'Stop & Transcribe';
    $('voice-status').textContent = 'Recording clip for Whisper AI... Tap Stop when done.';
  } catch (err) { toast('Microphone permission denied.'); }
});

// ---- Weekly Pastor Voice Encouragement Recorder ----
let audioRec = null;
let audioChunks = [];
$('audio-rec-btn').addEventListener('click', async () => {
  if (audioRec && audioRec.state === 'recording') {
    audioRec.stop();
    return;
  }
  if (!navigator.mediaDevices || !window.MediaRecorder) {
    toast('Audio recording not supported on this browser.');
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    audioChunks = [];
    audioRec = new MediaRecorder(stream, { audioBitsPerSecond: 32000 });
    audioRec.ondataavailable = (e) => { if (e.data.size > 0) audioChunks.push(e.data); };
    audioRec.onstop = async () => {
      stream.getTracks().forEach(t => t.stop());
      $('audio-rec-btn').textContent = 'Record Voice Blessing';
      $('audio-status').textContent = 'Uploading voice blessing...';
      try {
        const blob = new Blob(audioChunks, { type: audioRec.mimeType || 'audio/webm' });
        const form = new FormData();
        form.append('audio', blob, 'blessing.webm');
        form.append('title', $('audio-title').value.trim() || 'Weekly Word from the Pastor');
        const res = await api('/api/church/' + STATE.church.slug + '/audio', { method: 'POST', body: form });
        STATE.church.has_audio = res.has_audio;
        STATE.church.audio_title = res.audio_title;
        renderStudio();
        toast('Weekly voice blessing is now live on your site!');
      } catch (err) { toast(err.message); }
    };
    audioRec.start();
    $('audio-rec-btn').textContent = 'Stop & Publish Blessing';
    $('audio-status').textContent = 'Recording blessing (keep under 60 seconds)...';
  } catch (err) { toast('Microphone permission denied.'); }
});

$('audio-del-btn').addEventListener('click', async () => {
  try {
    await api('/api/church/' + STATE.church.slug + '/audio', { method: 'DELETE' });
    STATE.church.has_audio = false;
    STATE.church.audio_title = '';
    renderStudio();
    toast('Voice blessing removed');
  } catch (err) { toast(err.message); }
});

$('voice-text-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const v = $('voice-text-input').value;
  $('voice-text-input').value = '';
  sendVoiceCommand(v);
});

document.querySelectorAll('.preset').forEach(btn => {
  btn.addEventListener('click', () => sendVoiceCommand(btn.getAttribute('data-cmd')));
});

// ---- Cover Framing Save ----
$('f-hero-focus').addEventListener('change', async () => {
  try {
    const res = await api('/api/church/' + STATE.church.slug + '/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hero_focus: $('f-hero-focus').value })
    });
    Object.assign(STATE.church, res.church);
    toast('Cover photo framing updated!');
  } catch (err) { toast(err.message); }
});

// ---- Client-Side Image Auto-Compression + Optional Clean White Edge Cutout for Logos ----
function removeWhiteEdgeBackground(ctx, w, h) {
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  const isNearWhite = (i) => d[i] > 235 && d[i + 1] > 235 && d[i + 2] > 235;
  const visited = new Uint8Array(w * h);
  const queue = [];
  const pushIfWhite = (x, y) => {
    const idx = y * w + x;
    if (visited[idx]) return;
    if (isNearWhite(idx * 4)) {
      visited[idx] = 1;
      queue.push(idx);
    }
  };
  for (let x = 0; x < w; x++) { pushIfWhite(x, 0); pushIfWhite(x, h - 1); }
  for (let y = 0; y < h; y++) { pushIfWhite(0, y); pushIfWhite(w - 1, y); }
  while (queue.length) {
    const idx = queue.pop();
    d[idx * 4 + 3] = 0;
    const x = idx % w, y = (idx - x) / w;
    if (x > 0) pushIfWhite(x - 1, y);
    if (x < w - 1) pushIfWhite(x + 1, y);
    if (y > 0) pushIfWhite(x, y - 1);
    if (y < h - 1) pushIfWhite(x, y + 1);
  }
  ctx.putImageData(imgData, 0, 0);
}

async function compressAndUpload(file, role, caption) {
  if (!file) return;
  const origKB = Math.max(1, Math.round(file.size / 1024));
  const useCutout = role === 'logo' && $('logo-cutout-chk').checked;
  $('upload-status').style.display = 'block';
  $('upload-status').textContent = 'Compressing ' + origKB + ' KB photo on your phone...';

  const blob = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = role === 'logo' ? 360 : 1000;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        if (useCutout) removeWhiteEdgeBackground(ctx, canvas.width, canvas.height);
        const mime = useCutout ? 'image/png' : 'image/jpeg';
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Compression failed'))), mime, 0.76);
      };
      img.onerror = () => reject(new Error('Could not read image'));
      img.src = ev.target.result;
    };
    reader.onerror = () => reject(new Error('File read error'));
    reader.readAsDataURL(file);
  });

  const compKB = Math.max(1, Math.round(blob.size / 1024));
  const form = new FormData();
  form.append('file', blob, role + (useCutout ? '.png' : '.jpg'));
  form.append('role', role);
  form.append('caption', caption || '');
  form.append('size_kb', String(compKB));

  const res = await api('/api/church/' + STATE.church.slug + '/photos', { method: 'POST', body: form });
  STATE.photos = res.photos;
  if (role === 'hero') STATE.church.hero_photo_key = res.r2_key;
  if (role === 'logo') STATE.church.logo_photo_key = res.r2_key;

  $('upload-status').textContent = 'Uploaded! Compressed ' + origKB + ' KB → ' + compKB + ' KB' + (useCutout ? ' (clean cutout PNG)' : '') + '.';
  renderGallery();
  toast('Photo uploaded (' + compKB + ' KB)!');
}

$('upload-hero').addEventListener('change', (e) => {
  compressAndUpload(e.target.files[0], 'hero', 'Cover Photo').catch(err => toast(err.message));
  e.target.value = '';
});
$('upload-logo').addEventListener('change', (e) => {
  compressAndUpload(e.target.files[0], 'logo', 'Church Logo').catch(err => toast(err.message));
  e.target.value = '';
});
$('upload-gallery').addEventListener('change', (e) => {
  const cap = $('gallery-caption').value.trim();
  compressAndUpload(e.target.files[0], 'gallery', cap).then(() => { $('gallery-caption').value = ''; }).catch(err => toast(err.message));
  e.target.value = '';
});

function renderGallery() {
  const wrap = $('gallery-list');
  if (!STATE.photos.length) {
    wrap.innerHTML = '<p class="hint" style="grid-column:1/-1">No photos uploaded yet. Tap any button above to add real church photos.</p>';
    return;
  }
  wrap.innerHTML = STATE.photos.map(ph =>
    '<div class="g-item">' +
      '<img src="/media/' + encodeURIComponent(ph.r2_key) + '" alt="' + escapeAttr(ph.caption || ph.role) + '">' +
      '<div class="g-meta">' +
        '<div><strong>' + escapeAttr(ph.role.toUpperCase()) + '</strong> · ' + (ph.size_kb || 0) + 'KB</div>' +
        (ph.caption ? '<div>' + escapeAttr(ph.caption) + '</div>' : '') +
        '<div class="g-actions">' +
          '<button type="button" onclick="deletePhoto(\\'' + ph.id + '\\')">Delete</button>' +
        '</div>' +
      '</div>' +
    '</div>'
  ).join('');
}

window.deletePhoto = async function(id) {
  try {
    const res = await api('/api/church/' + STATE.church.slug + '/photos/' + encodeURIComponent(id), { method: 'DELETE' });
    STATE.photos = res.photos;
    renderGallery();
    toast('Photo deleted');
  } catch (err) { toast(err.message); }
};

$('save-details-btn').addEventListener('click', async () => {
  try {
    const services = collectServicesFromDom();
    const ministries = collectMinistriesFromDom();
    const res = await api('/api/church/' + STATE.church.slug + '/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        local_greeting: $('f-greeting').value.trim(),
        welcome_text: $('f-welcome').value.trim(),
        announcement: $('f-announcement').value.trim(),
        services,
        ministries,
        directions: $('f-directions').value.trim(),
        phone: $('f-phone').value.trim(),
        whatsapp: $('f-whatsapp').value.trim(),
        mobile_money_label: $('f-mm-label').value.trim() || 'M-Pesa',
        currency_code: ($('f-currency').value.trim() || 'KES').toUpperCase(),
        mpesa_paybill: $('f-paybill').value.trim(),
        mpesa_account: $('f-account').value.trim(),
        project_title: $('f-proj-title').value.trim(),
        project_raised: Number($('f-proj-raised').value || 0),
        project_goal: Number($('f-proj-goal').value || 0),
        project_note: $('f-proj-note').value.trim(),
        livestream_url: $('f-livestream').value.trim()
      })
    });
    Object.assign(STATE.church, res.church);
    STATE.smsText = res.smsText;
    renderStudio();
    toast('All church details saved!');
  } catch (err) { toast(err.message); }
});

document.querySelectorAll('.tpl-card').forEach(el => {
  el.addEventListener('click', () => {
    STATE.church.template = el.getAttribute('data-tpl');
    document.querySelectorAll('.tpl-card').forEach(x => x.classList.toggle('selected', x === el));
  });
});

$('f-accent-picker').addEventListener('input', (e) => {
  $('f-accent').value = e.target.value;
});

$('save-style-btn').addEventListener('click', async () => {
  try {
    const res = await api('/api/church/' + STATE.church.slug + '/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        template: STATE.church.template,
        accent_color: $('f-accent').value.trim(),
        church_season: $('f-season') ? $('f-season').value : 'normal',
        show_candles: $('f-show-candles').checked,
        show_giving: $('f-show-giving').checked,
        show_livestream: $('f-show-livestream').checked
      })
    });
    Object.assign(STATE.church, res.church);
    renderStudio();
    toast('Style & sections saved!');
  } catch (err) { toast(err.message); }
});

// ---- 1-Tap 1080x1080 WhatsApp Sunday Flyer PNG Generator ----
$('gen-flyer-btn').addEventListener('click', () => {
  const c = STATE.church;
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  const palettes = {
    'warm-community': ['#4a2315', '#9a3412', '#fbbf24'],
    'classic-sanctuary': ['#0f1d36', '#1e3a6d', '#e5c16c'],
    'modern-worship': ['#041f18', '#065f46', '#34d399']
  };
  const pal = palettes[c.template] || palettes['warm-community'];
  const g = ctx.createLinearGradient(0, 0, 1080, 1080);
  g.addColorStop(0, pal[1]);
  g.addColorStop(1, pal[0]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1080, 1080);

  // Architectural arch accent
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(540, 560, 420, Math.PI, 0, false);
  ctx.stroke();

  ctx.fillStyle = pal[2];
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText((c.local_greeting || 'JOIN US THIS SUNDAY').toUpperCase(), 540, 175);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText(c.name.slice(0, 32), 540, 275);

  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '32px system-ui, sans-serif';
  ctx.fillText((c.area || (c.city + ', ' + c.country)).slice(0, 50), 540, 340);

  // Announcement box
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(100, 410, 880, 220);
  ctx.fillStyle = '#ffffff';
  ctx.font = '32px system-ui, sans-serif';
  const words = (c.announcement || 'Everyone is welcome to worship with us this Sunday!').split(' ');
  let line = '', y = 485;
  for (const w of words) {
    const test = line + w + ' ';
    if (ctx.measureText(test).width > 800) {
      ctx.fillText(line.trim(), 540, y);
      line = w + ' ';
      y += 48;
      if (y > 600) break;
    } else line = test;
  }
  if (line.trim() && y <= 610) ctx.fillText(line.trim(), 540, y);

  // Services
  ctx.fillStyle = pal[2];
  ctx.font = 'bold 34px system-ui, sans-serif';
  const svcText = (c.services && c.services.length)
    ? c.services.slice(0, 3).map(s => s.day + ': ' + s.time).join('  ·  ')
    : 'Everyone Welcome · Come As You Are';
  ctx.fillText(svcText.slice(0, 58), 540, 740);

  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.font = 'bold 30px monospace';
  if (c.phone) ctx.fillText('Call: ' + c.phone, 540, 830);
  ctx.font = '26px monospace';
  ctx.fillText((STATE.origin + '/c/' + c.slug).replace(/^https?:\\/\\//, ''), 540, 940);

  const a = document.createElement('a');
  a.download = c.slug + '-sunday-flyer.png';
  a.href = canvas.toDataURL('image/png');
  a.click();
  toast('WhatsApp Sunday Flyer PNG downloaded!');
});

$('copy-sms-btn').addEventListener('click', async () => {
  const parts = STATE.monthlySmsParts && STATE.monthlySmsParts.length ? STATE.monthlySmsParts : [STATE.smsText];
  try { await navigator.clipboard.writeText(parts.join('\\n\\n')); } catch (_) {}
  toast('Monthly SMS Broadcast copied!');
});

$('referral-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    await fetch('/api/referrals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        referred_by_slug: STATE.church.slug,
        church_name: $('r-name').value.trim(),
        city: $('r-city').value.trim(),
        country: STATE.church.country,
        pastor_phone: $('r-phone').value.trim()
      })
    });
    $('r-name').value = '';
    $('r-phone').value = '';
    toast('Thank you! We will build a free website for that church too.');
  } catch (err) { toast('Could not save referral'); }
});

function renderGrowPanels() {
  const sWrap = $('sermons-list');
  const sermons = STATE.sermons || [];
  sWrap.innerHTML = sermons.length
    ? sermons.map(s =>
        '<div class="list-row">' +
          '<div><strong>' + escapeAttr(s.title) + '</strong>' +
          (s.preached_date ? ' <span style="font-size:11px;color:#9a3412">(' + escapeAttr(s.preached_date) + ')</span>' : '') +
          '<div style="font-size:12px;color:#57534e">' + escapeAttr([s.speaker, s.scripture].filter(Boolean).join(' · ')) + '</div>' +
          (s.summary ? '<div style="font-size:12px;margin-top:2px">' + escapeAttr(s.summary) + '</div>' : '') +
          '</div>' +
          '<button type="button" class="btn btn-danger btn-sm" onclick="deleteSermon(\\'' + s.id + '\\')">Delete</button>' +
        '</div>'
      ).join('')
    : '<p class="hint">No sermon notes posted yet.</p>';

  const vWrap = $('visits-list');
  const visits = STATE.visits || [];
  vWrap.innerHTML = visits.length
    ? visits.map(v =>
        '<div class="list-row">' +
          '<div><strong>' + escapeAttr(v.visitor_name) + '</strong> · ' + escapeAttr(v.visit_date) + ' (' + (v.party_size || 1) + ')' +
          (v.visitor_phone ? '<div style="font-size:12px;color:#15803d"><a href="tel:' + escapeAttr(v.visitor_phone) + '">' + escapeAttr(v.visitor_phone) + '</a></div>' : '') +
          '</div>' +
          '<button type="button" class="btn btn-soft btn-sm" onclick="deleteVisit(\\'' + v.id + '\\')">Done</button>' +
        '</div>'
      ).join('')
    : '<p class="hint">No upcoming visitor notes yet.</p>';

  const cWrap = $('care-list');
  const care = STATE.careMessages || [];
  cWrap.innerHTML = care.length
    ? care.map(m =>
        '<div class="list-row">' +
          '<div><strong>' + escapeAttr(m.sender_name) + '</strong> <span style="font-size:11px;color:#9a3412">[' + escapeAttr(m.topic) + ']</span>' +
          '<div style="font-size:12px;margin-top:3px">' + escapeAttr(m.message) + '</div>' +
          (m.sender_phone ? '<div style="font-size:12px;color:#15803d;margin-top:2px"><a href="tel:' + escapeAttr(m.sender_phone) + '">' + escapeAttr(m.sender_phone) + '</a></div>' : '') +
          '</div>' +
          '<button type="button" class="btn btn-soft btn-sm" onclick="deleteCare(\\'' + m.id + '\\')">Done</button>' +
        '</div>'
      ).join('')
    : '<p class="hint">No private pastor care messages yet.</p>';

  const tWrap = $('testimonies-mod-list');
  const tests = STATE.testimonies || [];
  tWrap.innerHTML = tests.length
    ? tests.map(t =>
        '<div class="list-row">' +
          '<div><strong>' + escapeAttr(t.author_name || 'Church Member') + '</strong> — ' + escapeAttr(t.body) +
          '<div style="font-size:11px;color:#57534e">Praise God: ' + (t.praise_count || 0) + '</div></div>' +
          '<button type="button" class="btn btn-danger btn-sm" onclick="deleteTestimony(\\'' + t.id + '\\')">Remove</button>' +
        '</div>'
      ).join('')
    : '<p class="hint">No testimonies shared yet.</p>';
}

$('save-grow-btn').addEventListener('click', async () => {
  try {
    const res = await api('/api/church/' + STATE.church.slug + '/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        google_review_url: $('f-google-review').value.trim(),
        verse_text: $('f-verse-text').value.trim(),
        verse_ref: $('f-verse-ref').value.trim()
      })
    });
    STATE.church = res.church;
    if (res.reviewInviteText) STATE.reviewInviteText = res.reviewInviteText;
    renderStudio();
    toast('Google Review link & Scripture saved!');
  } catch (err) { toast(err.message); }
});

$('copy-review-invite-btn').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(STATE.reviewInviteText || ''); } catch (_) {}
  toast('Google Review invite copied!');
});

$('sermon-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const res = await api('/api/church/' + STATE.church.slug + '/sermons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: $('s-title').value.trim(),
        speaker: $('s-speaker').value.trim(),
        scripture: $('s-scripture').value.trim(),
        preached_date: $('s-date').value.trim(),
        media_url: $('s-media').value.trim(),
        summary: $('s-summary').value.trim()
      })
    });
    STATE.sermons = res.sermons;
    $('sermon-form').reset();
    renderGrowPanels();
    toast('Sermon notes published!');
  } catch (err) { toast(err.message); }
});

window.deleteSermon = async function(id) {
  try {
    const res = await api('/api/church/' + STATE.church.slug + '/sermons/' + encodeURIComponent(id), { method: 'DELETE' });
    STATE.sermons = res.sermons;
    renderGrowPanels();
    toast('Sermon deleted');
  } catch (err) { toast(err.message); }
};

window.deleteVisit = async function(id) {
  try {
    const res = await api('/api/church/' + STATE.church.slug + '/visits/' + encodeURIComponent(id), { method: 'DELETE' });
    STATE.visits = res.visits;
    renderGrowPanels();
    toast('Visitor marked welcomed');
  } catch (err) { toast(err.message); }
};

window.deleteCare = async function(id) {
  try {
    const res = await api('/api/church/' + STATE.church.slug + '/care/' + encodeURIComponent(id), { method: 'DELETE' });
    STATE.careMessages = res.careMessages;
    renderGrowPanels();
    toast('Care message archived');
  } catch (err) { toast(err.message); }
};

window.deleteTestimony = async function(id) {
  try {
    const res = await api('/api/church/' + STATE.church.slug + '/testimonies/' + encodeURIComponent(id), { method: 'DELETE' });
    STATE.testimonies = res.testimonies;
    renderGrowPanels();
    toast('Testimony removed');
  } catch (err) { toast(err.message); }
};

renderStudio();

// SonHøj-Style Living Voice Orb for Pastors
(function mountPastorVoiceOrb() {
  const fab = document.createElement('button');
  fab.id = 'ocOrbFab';
  fab.type = 'button';
  fab.className = 'oc-orb-fab';
  fab.setAttribute('aria-label', 'Open Pastor Living Voice Orb');
  fab.innerHTML = '<svg width="26" height="26" viewBox="0 0 32 32" fill="none"><path d="M16 5v22M9 12h14" stroke="#d4a853" stroke-width="2.8" stroke-linecap="round"/></svg>';

  const bg = document.createElement('div');
  bg.id = 'ocOrbBg';
  bg.className = 'oc-orb-bg';
  bg.setAttribute('role', 'dialog');
  bg.setAttribute('aria-modal', 'true');
  bg.innerHTML =
    '<div class="oc-orb-sheet">' +
      '<div class="oc-orb-kicker" id="ocOrbState">PASTOR LIVE VOICE ORB · READY</div>' +
      '<div class="oc-orb-stage" id="ocOrbStage" role="button" tabindex="0" aria-label="Tap to speak">' +
        '<div class="oc-orb-ring r1"></div>' +
        '<div class="oc-orb-ring r2"></div>' +
        '<div class="oc-orb-ring r3"></div>' +
        '<div class="oc-orb-core"><svg width="36" height="36" viewBox="0 0 32 32" fill="none"><path d="M16 5v22M9 12h14" stroke="#d4a853" stroke-width="2.6" stroke-linecap="round"/></svg></div>' +
      '</div>' +
      '<p class="oc-orb-reply" id="ocOrbReply">Tap the orb and speak to update service times, post a notice, or hear your church briefing.</p>' +
      '<div class="oc-orb-chips">' +
        '<button type="button" class="oc-orb-chip" data-orb-action="briefing">Church Briefing</button>' +
        '<button type="button" class="oc-orb-chip" data-orb-cmd="Next Sunday service is at 10:00 AM. Everyone welcome!">Sunday 10 AM</button>' +
        '<button type="button" class="oc-orb-chip" data-orb-tab="photos">Upload Photos</button>' +
        '<button type="button" class="oc-orb-chip" data-orb-tab="grow">5★ Google Review</button>' +
      '</div>' +
      '<div class="oc-orb-actions">' +
        '<button type="button" class="oc-orb-primary" id="ocOrbSpeakBtn">Tap &amp; Speak</button>' +
        '<button type="button" class="oc-orb-close" id="ocOrbCloseBtn">Close</button>' +
      '</div>' +
    '</div>';

  document.body.appendChild(fab);
  document.body.appendChild(bg);

  const stage = document.getElementById('ocOrbStage');
  const stateEl = document.getElementById('ocOrbState');
  const replyEl = document.getElementById('ocOrbReply');
  const speakBtn = document.getElementById('ocOrbSpeakBtn');
  const closeBtn = document.getElementById('ocOrbCloseBtn');

  function setOrbMode(mode, label, reply) {
    stage.classList.remove('is-listening', 'is-thinking');
    if (mode === 'listening') stage.classList.add('is-listening');
    if (mode === 'thinking') stage.classList.add('is-thinking');
    if (label) stateEl.textContent = label;
    if (reply) replyEl.textContent = reply;
  }

  function runBriefing() {
    const candlesCount = (STATE.candles || []).length;
    const visitsCount = (STATE.visits || []).length;
    const careCount = (STATE.careMessages || []).length;
    const photosCount = (STATE.photos || []).length;
    const msg =
      STATE.church.name + ' is ' + (STATE.church.status === 'live' ? 'LIVE' : 'in Draft') + '. ' +
      candlesCount + ' prayer candle(s) lit, ' + visitsCount + ' planned Sunday visit(s), ' +
      careCount + ' private care message(s), and ' + photosCount + ' church photo(s) uploaded.';
    setOrbMode('idle', 'CHURCH BRIEFING · LIVE', msg);
  }

  async function publishOrbVoice(transcript) {
    setOrbMode('thinking', 'PUBLISHING TO SMARTPHONE & NOKIA...', '“' + transcript + '”');
    try {
      const res = await api('/api/church/' + STATE.church.slug + '/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ voiceCommand: transcript })
      });
      Object.assign(STATE.church, res.church);
      STATE.smsText = res.smsText;
      renderStudio();
      setOrbMode('idle', 'PUBLISHED LIVE', 'Updated! ' + (res.summary || []).join(' · '));
      toast('Website updated via Living Voice Orb!');
    } catch (err) {
      setOrbMode('idle', 'COULD NOT PUBLISH', err.message || 'Please unlock Pastor Studio first.');
    }
  }

  function startOrbListening() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setOrbMode('idle', 'USE WHISPER AI CLIP', 'Live mic is not supported in this browser — tap "Record Whisper AI Clip" in the Voice tab.');
      return;
    }
    const rec = new SR();
    rec.lang = 'en-KE';
    rec.interimResults = false;
    rec.onstart = () => setOrbMode('listening', 'LISTENING TO PASTOR...', 'Speak clearly: e.g. "Next Sunday service is at 10 AM, choir practice Saturday 4 PM"');
    rec.onresult = (e) => {
      const text = e.results[0] && e.results[0][0] ? e.results[0][0].transcript : '';
      if (text) publishOrbVoice(text);
    };
    rec.onerror = () => setOrbMode('idle', 'TRY AGAIN', 'Did not catch that. Tap the orb to speak again or choose a quick action below.');
    rec.start();
  }

  fab.addEventListener('click', () => {
    bg.classList.add('open');
    runBriefing();
  });
  closeBtn.addEventListener('click', () => bg.classList.remove('open'));
  bg.addEventListener('click', (e) => { if (e.target === bg) bg.classList.remove('open'); });
  stage.addEventListener('click', startOrbListening);
  speakBtn.addEventListener('click', startOrbListening);

  bg.querySelectorAll('.oc-orb-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const action = chip.getAttribute('data-orb-action');
      const cmd = chip.getAttribute('data-orb-cmd');
      const tab = chip.getAttribute('data-orb-tab');
      if (action === 'briefing') return runBriefing();
      if (cmd) return publishOrbVoice(cmd);
      if (tab) {
        bg.classList.remove('open');
        const btn = document.querySelector('.tab[data-panel="' + tab + '"]');
        if (btn) btn.click();
      }
    });
  });
})();

// ---- Full Church OS (Sprints A + B + C + D) + Blackout-Safe Offline Autosave ----
(function initChurchOs() {
  const slug = STATE.church.slug;
  const cur = STATE.church.currency_code || 'KES';
  const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  // 1. Printable A4 Certificate & Document Launcher
  document.querySelectorAll('[data-doc-type]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const type = btn.getAttribute('data-doc-type');
      const params = new URLSearchParams();
      const name = ($('doc-recipient') && $('doc-recipient').value || '').trim();
      const date = ($('doc-date') && $('doc-date').value || '').trim();
      const scripture = ($('doc-scripture') && $('doc-scripture').value || '').trim();
      const pastor = ($('doc-pastor') && $('doc-pastor').value || '').trim();
      const notes = ($('doc-notes') && $('doc-notes').value || '').trim();
      if (name) params.set('name', name);
      if (date) params.set('date', date);
      if (scripture) params.set('scripture', scripture);
      if (pastor) params.set('pastor', pastor);
      if (notes) params.set('notes', notes);
      const q = params.toString();
      window.open('/manage/' + encodeURIComponent(slug) + '/doc/' + encodeURIComponent(type) + (q ? '?' + q : ''), '_blank', 'noopener');
    });
  });

  // 2. 1-Click Full Church Data Ownership Backup (.json)
  const expBtn = $('export-backup-btn');
  if (expBtn) {
    expBtn.addEventListener('click', async () => {
      try {
        const authHeaders = {};
        if (pastorPin) authHeaders['X-Pastor-Pin'] = pastorPin;
        if (magicKey) authHeaders['X-Pastor-Key'] = magicKey;
        const res = await fetch('/api/church/' + encodeURIComponent(slug) + '/export', { headers: authHeaders });
        if (!res.ok) throw new Error('Could not export backup (unlock Pastor Studio first)');
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = slug + '-church-backup.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        toast('Full church JSON backup downloaded!');
      } catch (err) { toast(err.message || 'Backup failed'); }
    });
  }

  // 3. Blackout-Safe Offline Draft Autosave (localStorage)
  const draftFields = ['f-welcome', 'f-announcement', 'n-title', 'n-body', 'sd-title', 'sd-scripture', 'sd-p1', 'sd-p2', 'sd-p3', 'sd-prayer'];
  draftFields.forEach((fid) => {
    const el = $(fid);
    if (!el) return;
    const key = 'oc_draft_' + slug + '_' + fid;
    const saved = localStorage.getItem(key);
    if (saved && !el.value) el.value = saved;
    el.addEventListener('input', () => {
      try { localStorage.setItem(key, el.value); } catch (_) {}
    });
  });

  // 4. Generic OS module state + renderers
  const OS_CACHE = {};
  const delBtn = (mod, id) => '<button type="button" class="btn btn-danger btn-sm" data-os-mod="' + esc(mod) + '" data-os-del="' + esc(id) + '">Remove</button>';

  function renderOsModule(mod, items) {
    OS_CACHE[mod] = items || [];
    const list = OS_CACHE[mod];

    if (mod === 'ledger') {
      let inc = 0, exp = 0;
      list.forEach((r) => {
        const amt = Number(r.amount || 0);
        if (r.entry_type === 'expense') exp += amt; else inc += amt;
      });
      if ($('led-in')) $('led-in').textContent = cur + ' ' + inc.toLocaleString();
      if ($('led-out')) $('led-out').textContent = cur + ' ' + exp.toLocaleString();
      if ($('led-bal')) $('led-bal').textContent = cur + ' ' + (inc - exp).toLocaleString();
      const box = $('os-ledger-list');
      if (!box) return;
      box.innerHTML = list.length ? list.map((r) =>
        '<div class="list-row"><div><strong>' + esc(r.category) + '</strong> · <span style="font-weight:700;color:' + (r.entry_type === 'expense' ? '#991b1b' : '#166534') + '">' +
        (r.entry_type === 'expense' ? '-' : '+') + cur + ' ' + Number(r.amount || 0).toLocaleString() + '</span>' +
        '<div style="font-size:12px;color:#57534e">' + esc(r.entry_date) + ' · ' + esc(r.channel) + (r.note ? ' · ' + esc(r.note) : '') + '</div></div>' +
        delBtn('ledger', r.id) + '</div>'
      ).join('') : '<p class="hint">No ledger entries recorded yet.</p>';
      return;
    }

    if (mod === 'welfare') {
      const box = $('os-welfare-list');
      if (!box) return;
      box.innerHTML = list.length ? list.map((r) => {
        const pct = r.goal_amount > 0 ? Math.min(100, Math.round((r.raised_amount / r.goal_amount) * 100)) : 0;
        return '<div class="list-row"><div style="flex:1"><strong>' + esc(r.title) + '</strong> <span style="font-size:11px;color:#78350f;background:#f3ede2;padding:2px 7px;border-radius:999px">' + esc(r.category) + '</span>' +
          '<div style="font-size:12px;color:#57534e;margin-top:3px">' + cur + ' ' + Number(r.raised_amount || 0).toLocaleString() + ' / ' + Number(r.goal_amount || 0).toLocaleString() + ' (' + pct + '%)' + (r.note ? ' · ' + esc(r.note) : '') + '</div>' +
          '<div style="height:6px;background:#e7e5e0;border-radius:999px;overflow:hidden;margin-top:5px"><div style="height:100%;width:' + pct + '%;background:#b45309"></div></div></div>' +
          delBtn('welfare', r.id) + '</div>';
      }).join('') : '<p class="hint">No community welfare drives yet.</p>';
      return;
    }

    if (mod === 'pledges') {
      const box = $('os-pledges-list');
      if (!box) return;
      box.innerHTML = list.length ? list.map((r) => {
        const wa = String(r.member_phone || '').replace(/[^0-9]/g, '');
        const msg = encodeURIComponent('Peace be with you ' + r.member_name + '! Thank you for your faithful pledge toward ' + r.purpose + ' at ' + STATE.church.name + '. May God bless you abundantly.');
        return '<div class="list-row"><div><strong>' + esc(r.member_name) + '</strong> · ' + esc(r.purpose) +
          '<div style="font-size:12px;color:#57534e">Paid ' + cur + ' ' + Number(r.paid_amount || 0).toLocaleString() + ' of ' + cur + ' ' + Number(r.pledged_amount || 0).toLocaleString() + '</div>' +
          (wa ? '<div style="margin-top:5px"><a class="btn btn-green btn-sm" target="_blank" rel="noopener" href="https://wa.me/' + wa + '?text=' + msg + '">WhatsApp Thank-You</a></div>' : '') +
          '</div>' + delBtn('pledges', r.id) + '</div>';
      }).join('') : '<p class="hint">No voluntary pledges recorded yet.</p>';
      return;
    }

    if (mod === 'assets') {
      const box = $('os-assets-list');
      if (!box) return;
      box.innerHTML = list.length ? list.map((r) =>
        '<div class="list-row"><div><strong>' + esc(r.item_name) + '</strong> (×' + (r.quantity || 1) + ') · ' + esc(r.condition) +
        (r.custodian ? '<div style="font-size:12px;color:#57534e">Custodian: ' + esc(r.custodian) + '</div>' : '') +
        '</div>' + delBtn('assets', r.id) + '</div>'
      ).join('') : '<p class="hint">No equipment listed yet.</p>';
      return;
    }

    if (mod === 'attendance') {
      const box = $('os-attendance-list');
      if (!box) return;
      box.innerHTML = list.length ? list.map((r) => {
        const tot = Number(r.adults || 0) + Number(r.youth || 0) + Number(r.children || 0);
        return '<div class="list-row"><div><strong>' + esc(r.service_date) + '</strong> · Total: <strong>' + tot + '</strong>' +
          '<div style="font-size:12px;color:#57534e">Adults ' + (r.adults || 0) + ' · Youth ' + (r.youth || 0) + ' · Children ' + (r.children || 0) + ' · Visitors ' + (r.visitors || 0) + '</div></div>' +
          delBtn('attendance', r.id) + '</div>';
      }).join('') : '<p class="hint">No Sunday headcounts logged yet.</p>';
      return;
    }

    if (mod === 'members') {
      const box = $('os-members-list');
      if (!box) return;
      box.innerHTML = list.length ? list.map((r) => {
        const wa = String(r.phone || '').replace(/[^0-9]/g, '');
        const msg = encodeURIComponent('Peace and blessings ' + r.full_name + '! Thinking of you and praying for you from ' + STATE.church.name + '.');
        return '<div class="list-row"><div><strong>' + esc(r.full_name) + '</strong>' + (r.baptized ? ' <span style="font-size:11px;color:#166534">✓ Baptized</span>' : '') +
          '<div style="font-size:12px;color:#57534e">' + [r.household, r.cell_group, r.birthday ? 'Bday ' + r.birthday : '', r.anniversary ? 'Anniv ' + r.anniversary : ''].filter(Boolean).map(esc).join(' · ') + '</div>' +
          (wa ? '<div style="margin-top:5px"><a class="btn btn-green btn-sm" target="_blank" rel="noopener" href="https://wa.me/' + wa + '?text=' + msg + '">WhatsApp Blessing</a></div>' : '') +
          '</div>' + delBtn('members', r.id) + '</div>';
      }).join('') : '<p class="hint">No members added yet.</p>';
      return;
    }

    if (mod === 'cells') {
      const box = $('os-cells-list');
      if (!box) return;
      box.innerHTML = list.length ? list.map((r) => {
        const wa = String(r.leader_phone || '').replace(/[^0-9]/g, '');
        return '<div class="list-row"><div><strong>' + esc(r.cell_name) + '</strong>' + (r.neighbourhood ? ' (' + esc(r.neighbourhood) + ')' : '') +
          '<div style="font-size:12px;color:#57534e">' + esc(r.meeting_day) + (r.leader_name ? ' · Leader: ' + esc(r.leader_name) : '') + '</div>' +
          (wa ? '<div style="margin-top:5px"><a class="btn btn-green btn-sm" target="_blank" rel="noopener" href="https://wa.me/' + wa + '">WhatsApp Leader</a></div>' : '') +
          '</div>' + delBtn('cells', r.id) + '</div>';
      }).join('') : '<p class="hint">No home cell groups yet.</p>';
      return;
    }

    if (mod === 'roster') {
      const box = $('os-roster-list');
      if (!box) return;
      box.innerHTML = list.length ? list.map((r) => {
        const wa = String(r.person_phone || '').replace(/[^0-9]/g, '');
        const msg = encodeURIComponent('Hi ' + r.person_name + ', gentle reminder that you are serving as ' + r.role_name + ' on ' + r.service_date + ' at ' + STATE.church.name + '. Thank you for serving!');
        return '<div class="list-row"><div><strong>' + esc(r.role_name) + '</strong> — ' + esc(r.person_name) +
          '<div style="font-size:12px;color:#57534e">' + esc(r.service_date) + '</div>' +
          (wa ? '<div style="margin-top:5px"><a class="btn btn-green btn-sm" target="_blank" rel="noopener" href="https://wa.me/' + wa + '?text=' + msg + '">Send Reminder</a></div>' : '') +
          '</div>' + delBtn('roster', r.id) + '</div>';
      }).join('') : '<p class="hint">No Sunday duties assigned yet.</p>';
      return;
    }

    if (mod === 'sermon-drafts') {
      const box = $('os-sermon-drafts-list');
      if (!box) return;
      box.innerHTML = list.length ? list.map((r) =>
        '<div class="list-row"><div><strong>' + esc(r.title) + '</strong>' + (r.scripture ? ' <span style="color:#9a3412">(' + esc(r.scripture) + ')</span>' : '') +
        '<div style="font-size:12px;color:#57534e;margin-top:3px">' + [r.point_1, r.point_2, r.point_3].filter(Boolean).map((p, i) => (i + 1) + '. ' + esc(p)).join('<br>') + '</div>' +
        (r.prayer_focus ? '<div style="font-size:12px;color:#78350f;margin-top:3px">Prayer: ' + esc(r.prayer_focus) + '</div>' : '') +
        '</div>' + delBtn('sermon-drafts', r.id) + '</div>'
      ).join('') : '<p class="hint">No saved sermon outlines yet.</p>';
      return;
    }

    if (mod === 'hymns') {
      const box = $('os-hymns-list');
      if (!box) return;
      box.innerHTML = list.length ? list.map((r) =>
        '<div class="list-row"><div><strong>' + esc(r.title) + '</strong> <span style="font-size:11px;color:#57534e">(' + esc(r.language) + ')</span>' +
        '<div style="font-size:12px;color:#57534e;white-space:pre-line;margin-top:3px">' + esc(String(r.lyrics || '').slice(0, 140)) + '</div></div>' +
        delBtn('hymns', r.id) + '</div>'
      ).join('') : '<p class="hint">No custom hymns added yet (classic hymns are already live on your Hymns Hub).</p>';
      return;
    }

    if (mod === 'resource-shares') {
      const box = $('os-resource-shares-list');
      if (!box) return;
      box.innerHTML = list.length ? list.map((r) =>
        '<div class="list-row"><div><strong>' + esc(r.item_label) + '</strong> · ' + esc(r.city) +
        '<div style="font-size:12px;color:#57534e">' + esc(r.availability) + (r.contact_phone ? ' · ' + esc(r.contact_phone) : '') + '</div></div>' +
        (r.church_slug === slug ? delBtn('resource-shares', r.id) : '') + '</div>'
      ).join('') : '<p class="hint">No shared equipment listed in ' + esc(STATE.church.country) + ' yet.</p>';
    }
  }

  async function loadOsGroup(panelId) {
    const mods = panelId === 'treasury'
      ? (STATE.isHelperMode ? ['welfare', 'assets'] : ['ledger', 'welfare', 'pledges', 'assets'])
      : panelId === 'os'
        ? (STATE.isHelperMode ? ['attendance', 'cells', 'roster', 'sermon-drafts', 'hymns', 'resource-shares'] : ['attendance', 'members', 'cells', 'roster', 'sermon-drafts', 'hymns', 'resource-shares'])
        : [];
    await Promise.all(mods.map(async (m) => {
      try {
        const res = await api('/api/church/' + encodeURIComponent(slug) + '/os/' + m);
        renderOsModule(m, res.items || []);
      } catch (_) {}
    }));
  }

  // Lazy-load OS modules when switching to Treasury or OS tabs
  document.querySelectorAll('.tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = btn.getAttribute('data-panel');
      if (p === 'treasury' || p === 'os') loadOsGroup(p);
    });
  });

  // Delegated delete handler (zero nested quotes)
  document.addEventListener('click', async (e) => {
    const btn = e.target && e.target.closest ? e.target.closest('[data-os-del]') : null;
    if (!btn) return;
    const mod = btn.getAttribute('data-os-mod');
    const id = btn.getAttribute('data-os-del');
    try {
      const res = await api('/api/church/' + encodeURIComponent(slug) + '/os/' + encodeURIComponent(mod) + '/' + encodeURIComponent(id), { method: 'DELETE' });
      renderOsModule(mod, res.items || []);
      toast('Removed');
    } catch (err) { toast(err.message || 'Could not remove'); }
  });

  function bindOsForm(formId, mod, getPayload, clearDraftIds) {
    const f = $(formId);
    if (!f) return;
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const res = await api('/api/church/' + encodeURIComponent(slug) + '/os/' + mod, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(getPayload())
        });
        renderOsModule(mod, res.items || []);
        f.reset();
        (clearDraftIds || []).forEach((fid) => { try { localStorage.removeItem('oc_draft_' + slug + '_' + fid); } catch (_) {} });
        toast('Saved!');
      } catch (err) { toast(err.message || 'Could not save'); }
    });
  }

  bindOsForm('os-ledger-form', 'ledger', () => ({
    entry_type: $('led-type').value,
    amount: Number($('led-amount').value || 0),
    category: $('led-cat').value.trim(),
    channel: $('led-chan').value,
    entry_date: $('led-date').value || new Date().toISOString().slice(0, 10),
    note: $('led-note').value.trim()
  }));

  bindOsForm('os-welfare-form', 'welfare', () => ({
    title: $('wel-title').value.trim(),
    category: $('wel-cat').value,
    raised_amount: Number($('wel-raised').value || 0),
    goal_amount: Number($('wel-goal').value || 0),
    note: $('wel-note').value.trim()
  }));

  bindOsForm('os-pledges-form', 'pledges', () => ({
    member_name: $('pl-name').value.trim(),
    member_phone: $('pl-phone').value.trim(),
    purpose: $('pl-purpose').value.trim(),
    pledged_amount: Number($('pl-pledged').value || 0),
    paid_amount: Number($('pl-paid').value || 0)
  }));

  bindOsForm('os-assets-form', 'assets', () => ({
    item_name: $('as-name').value.trim(),
    quantity: Number($('as-qty').value || 1),
    condition: $('as-cond').value,
    custodian: $('as-cust').value.trim()
  }));

  bindOsForm('os-attendance-form', 'attendance', () => ({
    service_date: $('at-date').value || new Date().toISOString().slice(0, 10),
    adults: Number($('at-adults').value || 0),
    youth: Number($('at-youth').value || 0),
    children: Number($('at-children').value || 0),
    visitors: Number($('at-visitors').value || 0)
  }));

  bindOsForm('os-members-form', 'members', () => ({
    full_name: $('mb-name').value.trim(),
    phone: $('mb-phone').value.trim(),
    household: $('mb-house').value.trim(),
    cell_group: $('mb-cell').value.trim(),
    birthday: $('mb-bday').value.trim(),
    anniversary: $('mb-anniv').value.trim(),
    baptized: $('mb-bap').checked
  }));

  bindOsForm('os-cells-form', 'cells', () => ({
    cell_name: $('cl-name').value.trim(),
    neighbourhood: $('cl-hood').value.trim(),
    leader_name: $('cl-leader').value.trim(),
    leader_phone: $('cl-phone').value.trim(),
    meeting_day: $('cl-day').value.trim()
  }));

  bindOsForm('os-roster-form', 'roster', () => ({
    service_date: $('ro-date').value.trim(),
    role_name: $('ro-role').value.trim(),
    person_name: $('ro-person').value.trim(),
    person_phone: $('ro-phone').value.trim()
  }));

  bindOsForm('os-sermon-drafts-form', 'sermon-drafts', () => ({
    title: $('sd-title').value.trim(),
    scripture: $('sd-scripture').value.trim(),
    point_1: $('sd-p1').value.trim(),
    point_2: $('sd-p2').value.trim(),
    point_3: $('sd-p3').value.trim(),
    prayer_focus: $('sd-prayer').value.trim()
  }), ['sd-title', 'sd-scripture', 'sd-p1', 'sd-p2', 'sd-p3', 'sd-prayer']);

  bindOsForm('os-hymns-form', 'hymns', () => ({
    title: $('hy-title').value.trim(),
    language: $('hy-lang').value.trim(),
    lyrics: $('hy-lyrics').value.trim()
  }));

  bindOsForm('os-resource-shares-form', 'resource-shares', () => ({
    item_label: $('rs-item').value.trim(),
    availability: $('rs-avail').value.trim(),
    contact_phone: $('rs-phone').value.trim()
  }));

  // 5. Dream-Case AI Church Builder + Custom Website Sections
  function renderCustomBlocks(items) {
    const box = $('os-custom-blocks-list');
    if (!box) return;
    const list = items || [];
    box.innerHTML = list.length ? list.map((b) =>
      '<div class="list-row"><div><strong>' + esc(b.title) + '</strong> <span style="font-size:11px;color:#78350f;background:#f3ede2;padding:2px 7px;border-radius:999px">' + esc(b.badge || 'Church Feature') + '</span>' +
      '<div style="font-size:12px;color:#57534e;margin-top:3px">' + esc(b.body) + '</div></div>' +
      delBtn('custom-blocks', b.id) + '</div>'
    ).join('') : '<p class="hint">No custom sections yet. Describe your dream feature above or add one manually.</p>';
  }

  async function loadCustomBlocks() {
    try {
      const res = await api('/api/church/' + encodeURIComponent(slug) + '/os/custom-blocks');
      renderCustomBlocks(res.items || []);
    } catch (_) {}
  }

  const origRenderOs = renderOsModule;
  renderOsModule = function(mod, items) {
    if (mod === 'custom-blocks') return renderCustomBlocks(items);
    return origRenderOs(mod, items);
  };

  document.querySelectorAll('.tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.getAttribute('data-panel') === 'dream') loadCustomBlocks();
    });
  });

  bindOsForm('os-custom-blocks-form', 'custom-blocks', () => ({
    title: $('cb-title').value.trim(),
    badge: $('cb-badge').value.trim() || 'Church Feature',
    body: $('cb-body').value.trim()
  }));

  document.querySelectorAll('[data-dream-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if ($('dream-input')) $('dream-input').value = btn.getAttribute('data-dream-preset') || '';
    });
  });

  let lastDreamPlan = null;
  const previewBtn = $('dream-preview-btn');
  const applyBtn = $('dream-apply-btn');
  const previewBox = $('dream-preview-box');

  if (previewBtn && applyBtn && previewBox) {
    previewBtn.addEventListener('click', async () => {
      const dreamText = ($('dream-input') && $('dream-input').value || '').trim();
      if (!dreamText) { toast('Write your dream-case vision first!'); return; }
      previewBtn.disabled = true;
      previewBtn.textContent = 'Building Your Dream Plan...';
      try {
        const res = await api('/api/church/' + encodeURIComponent(slug) + '/dream-build', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dreamText, mode: 'preview' })
        });
        const p = res.plan;
        lastDreamPlan = p;
        const lines = [];
        if (p.church_season) lines.push('<li><strong>Church Season Banner:</strong> ' + esc(p.church_season) + '</li>');
        if (p.local_greeting) lines.push('<li><strong>Greeting:</strong> ' + esc(p.local_greeting) + '</li>');
        if (p.welcome_text) lines.push('<li><strong>Welcome Message:</strong> ' + esc(p.welcome_text) + '</li>');
        if (p.announcement) lines.push('<li><strong>Announcement:</strong> ' + esc(p.announcement) + '</li>');
        if (p.services && p.services.length) lines.push('<li><strong>Service Times:</strong> ' + p.services.map((s) => esc(s.day + ' ' + s.time)).join(' · ') + '</li>');
        if (p.ministries && p.ministries.length) lines.push('<li><strong>Ministries:</strong> ' + p.ministries.map((m) => esc(m.name)).join(', ') + '</li>');
        if (p.notices && p.notices.length) lines.push('<li><strong>Monthly Notices:</strong> ' + p.notices.map((n) => esc(n.title)).join(', ') + '</li>');
        if (p.welfare_drives && p.welfare_drives.length) lines.push('<li><strong>Welfare Drives:</strong> ' + p.welfare_drives.map((w) => esc(w.title)).join(', ') + '</li>');
        if (p.custom_blocks && p.custom_blocks.length) lines.push('<li><strong>New Custom Website Sections:</strong> ' + p.custom_blocks.map((b) => esc(b.title)).join(', ') + '</li>');
        previewBox.innerHTML =
          '<div style="font-weight:700;color:#78350f;margin-bottom:6px">' + esc(p.summary) + (p.used_ai ? ' (AI Built)' : '') + '</div>' +
          '<ul style="margin:0 0 4px 18px;padding:0;line-height:1.55">' + (lines.join('') || '<li>Ready to apply your custom update.</li>') + '</ul>';
        previewBox.style.display = 'block';
        applyBtn.style.display = 'inline-flex';
        toast('Dream build preview ready — tap Build & Publish Live!');
      } catch (err) {
        toast(err.message || 'Could not generate preview');
      } finally {
        previewBtn.disabled = false;
        previewBtn.textContent = '1. Preview My Dream Build (Free AI)';
      }
    });

    applyBtn.addEventListener('click', async () => {
      if (!lastDreamPlan) return;
      applyBtn.disabled = true;
      applyBtn.textContent = 'Publishing Live...';
      try {
        const res = await api('/api/church/' + encodeURIComponent(slug) + '/dream-build', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode: 'apply', plan: lastDreamPlan })
        });
        if (res.church) Object.assign(STATE.church, res.church);
        renderStudio();
        await loadCustomBlocks();
        previewBox.innerHTML = '<div style="font-weight:700;color:#166534">Built &amp; Published Live! ' + esc((res.applied || []).join(' · ')) + '</div>';
        applyBtn.style.display = 'none';
        lastDreamPlan = null;
        toast('Your dream church updates are now LIVE on Smartphone & Old Nokia!');
      } catch (err) {
        toast(err.message || 'Could not apply dream build');
      } finally {
        applyBtn.disabled = false;
        applyBtn.textContent = '2. Build & Publish Live Now';
      }
    });
  }
})();
</script>
</body>
</html>`;
}
