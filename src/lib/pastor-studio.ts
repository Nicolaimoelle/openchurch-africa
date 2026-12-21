import type { ChurchNotice, ChurchPhoto, ChurchRecord, PrayerCandle } from '../types';
import { buildMonthlySmsBroadcast, buildSmsBulletin, escapeHtml, parseServices } from './lite-detect';

/**
 * Phone-first Pastor Whisperflow Voice & Photo Editor Studio (/manage/:slug).
 * Supports unique 4-digit PIN OR 1-tap Magic Link (?key=...), Monthly Village Notices,
 * 160-char Monthly SMS Broadcast, and Prayer Candle moderation.
 */
export function renderPastorStudioHtml(
  church: ChurchRecord,
  photos: ChurchPhoto[],
  origin: string,
  notices: ChurchNotice[] = [],
  candles: PrayerCandle[] = [],
  magicKey = ''
): string {
  const services = parseServices(church.services_json);
  const smsText = buildSmsBulletin(church);
  const monthlySmsParts = buildMonthlySmsBroadcast(church, notices);
  const autoUnlocked = Boolean(magicKey && church.magic_token && magicKey === church.magic_token);

  const initialStateJson = JSON.stringify({
    church: {
      slug: church.slug,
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
      status: church.status,
      custom_domain: church.custom_domain
    },
    photos,
    notices,
    candles,
    origin,
    smsText,
    monthlySmsParts,
    magicKey: autoUnlocked ? magicKey : ''
  }).replace(/</g, '\\u003c');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Pastor Studio — ${escapeHtml(church.name)}</title>
<style>
*{box-sizing:border-box}
body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#f5f4f0;color:#1c1917;line-height:1.5;-webkit-font-smoothing:antialiased}
.wrap{max-width:640px;margin:0 auto;padding:16px 14px 80px}
.top{background:#162848;color:#fff;border-radius:18px;padding:18px;margin-bottom:14px}
.top-row{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
.top h1{margin:4px 0 2px;font-size:20px;line-height:1.25}
.top p{margin:0;font-size:13px;color:rgba(255,255,255,.85)}
.badge{font-size:11px;font-weight:800;padding:4px 9px;border-radius:999px;background:rgba(255,255,255,.16);color:#fff;white-space:nowrap}
.badge-live{background:#16a34a}
.quick-links{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.quick-links a{font-size:12px;font-weight:700;padding:6px 10px;border-radius:9px;background:rgba(255,255,255,.14);color:#fff;text-decoration:none}
.card{background:#fff;border:1px solid #e5e2dc;border-radius:16px;padding:16px;margin-bottom:14px}
.card h2{margin:0 0 4px;font-size:15px}
.hint{margin:0 0 12px;font-size:12px;color:#57534e}
.dharma{background:#fffbeb;border:1px solid #fde68a}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:13px 16px;border-radius:12px;border:0;font-size:14px;font-weight:700;cursor:pointer;text-decoration:none}
.btn-primary{background:#c2590a;color:#fff}
.btn-dark{background:#1c1917;color:#fff}
.btn-green{background:#15803d;color:#fff}
.btn-soft{background:#f3f2ee;color:#1c1917;border:1px solid #dcd9d0}
.btn-danger{background:#fef2f2;color:#b91c1c;border:1px solid #fecaca}
.btn-sm{padding:7px 11px;font-size:12px;width:auto}
.mic-btn{background:#b91c1c;color:#fff;padding:16px;font-size:15px}
.mic-btn.listening{box-shadow:0 0 0 8px rgba(185,28,28,.2)}
.tabs{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;margin-bottom:14px}
.tab{flex:0 0 auto;padding:9px 12px;border-radius:11px;border:1px solid #dcd9d0;background:#fff;color:#44403c;font-size:12px;font-weight:700;cursor:pointer}
.tab.active{background:#162848;color:#fff;border-color:#162848}
.panel{display:none}
.panel.active{display:block}
label.lbl{display:block;font-size:12px;font-weight:700;color:#44403c;margin:10px 0 4px}
input[type="text"],input[type="url"],input[type="tel"],input[type="password"],textarea,select{width:100%;padding:10px 12px;border-radius:10px;border:1px solid #d6d3cd;font-size:14px;font-family:inherit;background:#fff;color:#1c1917}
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
.svc-row{display:grid;grid-template-columns:1fr 110px 36px;gap:6px;margin-bottom:6px;align-items:center}
.svc-row button{height:38px;border-radius:8px;border:1px solid #d6d3cd;background:#fff;cursor:pointer;font-weight:700}
.tpl-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.tpl-card{border:2px solid #e5e2dc;border-radius:12px;padding:10px 8px;text-align:center;cursor:pointer;background:#fff;font-size:12px;font-weight:700}
.tpl-card.selected{border-color:#c2590a;background:#fff7ed}
.swatch{height:22px;border-radius:6px;margin-bottom:6px}
.toggle-row{display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid #efede8;font-size:13px;font-weight:600}
.sms-box{font-family:ui-monospace,monospace;font-size:12px;background:#faf9f6;border:1px solid #e5e2dc;border-radius:10px;padding:10px;word-break:break-word}
.list-row{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;padding:10px;border:1px solid #e5e2dc;border-radius:12px;background:#faf9f6;margin-top:8px;font-size:13px}
.toast{position:fixed;bottom:16px;left:50%;transform:translateX(-50%);background:#1c1917;color:#fff;padding:10px 16px;border-radius:12px;font-size:13px;font-weight:700;display:none;z-index:99;max-width:90%}
.pin-overlay{position:fixed;inset:0;background:rgba(15,23,42,.75);display:${autoUnlocked ? 'none' : 'flex'};align-items:center;justify-content:center;padding:16px;z-index:50}
.pin-card{background:#fff;border-radius:20px;padding:22px;max-width:360px;width:100%;text-align:center}
.pin-card h2{margin:0 0 6px;font-size:18px}
.pin-card p{margin:0 0 14px;font-size:13px;color:#57534e}
@media(max-width:480px){.row2,.photo-slots,.tpl-grid{grid-template-columns:1fr}}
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
        <p>${escapeHtml(church.city)}, ${escapeHtml(church.country)} · Pastor Whisperflow Studio</p>
      </div>
      <span id="hdr-status" class="badge ${church.status === 'live' ? 'badge-live' : ''}">${church.status === 'live' ? 'LIVE' : 'DRAFT'}</span>
    </div>
    <div class="quick-links">
      <a href="/c/${escapeHtml(church.slug)}" target="_blank">Smartphone Site</a>
      <a href="/c/${escapeHtml(church.slug)}?lite=1" target="_blank">Old Nokia View</a>
      <a href="/c/${escapeHtml(church.slug)}/notices" target="_blank">Monthly Notices</a>
      <a href="/c/${escapeHtml(church.slug)}/poster" target="_blank">A4 Gate Poster</a>
    </div>
  </header>

  <!-- Free Website Status & 1-Tap Approve -->
  <section class="card dharma">
    <h2>Your Free Church Website</h2>
    <p class="hint" style="color:#451a03">This website is 100% free forever—no ads, no fees, and no catch. Review your church details below, add photos or voice updates, and tap Publish when ready to go live on Google.</p>
    <button id="approve-btn" type="button" class="btn ${church.status === 'live' ? 'btn-green' : 'btn-primary'}">
      ${church.status === 'live' ? 'Website is LIVE on Google' : '1-Tap Approve & Publish Website (Free)'}
    </button>
  </section>

  <!-- Studio Navigation Tabs -->
  <nav class="tabs">
    <button class="tab active" data-panel="voice">Whisperflow Voice</button>
    <button class="tab" data-panel="notices">Monthly Notices</button>
    <button class="tab" data-panel="photos">Photos &amp; Logo</button>
    <button class="tab" data-panel="edit">Edit Info</button>
    <button class="tab" data-panel="style">Style &amp; Candles</button>
    <button class="tab" data-panel="share">SMS &amp; Refer</button>
  </nav>

  <!-- PANEL 1: WHISPERFLOW VOICE -->
  <section id="panel-voice" class="panel active card">
    <h2>Speak to Update Your Website</h2>
    <p class="hint">Tap the red button and speak naturally—update Sunday service times, this week's announcement, or your M-Pesa Paybill/Account in seconds.</p>
    <button id="mic-btn" type="button" class="btn mic-btn">Tap &amp; Speak Church Update</button>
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

  <!-- PANEL 3: FULL PHOTO & IMAGE TOOLS -->
  <section id="panel-photos" class="panel card">
    <h2>Photos, Cover Banner &amp; Church Logo</h2>
    <p class="hint">Every photo is automatically compressed on your phone (~5 MB &rarr; ~80 KB) before uploading, so it uses almost no mobile data and loads fast on 3G.</p>

    <div class="photo-slots">
      <label class="upload-box">
        Upload Cover / Hero Photo
        <div style="font-size:11px;font-weight:500;margin-top:4px">Your church building or worship</div>
        <input id="upload-hero" type="file" accept="image/*">
      </label>
      <label class="upload-box">
        Upload Church Logo
        <div style="font-size:11px;font-weight:500;margin-top:4px">Square emblem or church crest</div>
        <input id="upload-logo" type="file" accept="image/*">
      </label>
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
    <p class="hint">Update any detail directly. Changes immediately update your Smartphone site, Old Nokia Lite site, SMS, and A4 Gate Poster.</p>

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
        <label class="lbl" for="f-paybill">M-Pesa / Mobile Money Paybill</label>
        <input id="f-paybill" type="text" placeholder="e.g. 247247">
      </div>
      <div>
        <label class="lbl" for="f-account">Account Name</label>
        <input id="f-account" type="text" placeholder="e.g. GRACE-CHURCH">
      </div>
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

    <button id="save-style-btn" type="button" class="btn btn-primary" style="margin-top:14px">Save Style &amp; Sections</button>

    <div style="margin-top:18px;padding-top:14px;border-top:1px solid #efede8">
      <h2 style="font-size:14px">Moderate Prayer Candles</h2>
      <p class="hint">Remove any spam or unwanted prayer candle entries in 1 tap.</p>
      <div id="candles-mod-list"></div>
    </div>
  </section>

  <!-- PANEL 6: MONTHLY SMS BROADCAST & FELLOW PASTOR REFERRAL -->
  <section id="panel-share" class="panel card">
    <h2>SMS Broadcast for Village / Non-Internet Phones</h2>
    <p class="hint">Auto-formatted into clean 160-character SMS messages so members on basic keypad phones stay informed every month.</p>
    <div id="monthly-sms-list"></div>
    <div style="display:flex;gap:8px;margin-top:10px">
      <button id="copy-sms-btn" type="button" class="btn btn-soft">Copy All SMS Parts</button>
      <a class="btn btn-soft" href="/c/${escapeHtml(church.slug)}/poster" target="_blank">Print A4 Noticeboard</a>
    </div>

    <div style="margin-top:20px;padding-top:16px;border-top:1px solid #efede8">
      <h2>Gift a Free Website to a Fellow Pastor</h2>
      <p class="hint">Know another church in Kenya or Africa without a website? Enter their details below and we will build them a free website too.</p>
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
</div>

<div id="toast" class="toast"></div>

<script>
const STATE = ${initialStateJson};
let pastorPin = sessionStorage.getItem('openchurch_pin_' + STATE.church.slug) || '';
let magicKey = STATE.magicKey || '';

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
  const headers = Object.assign(authHeaders, opts.headers || {});
  const res = await fetch(path, Object.assign({}, opts, { headers }));
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || ('Request failed (' + res.status + ')'));
  return data;
}

// ---- PIN / Magic Link Gate ----
async function unlockWithPin(pin) {
  pastorPin = pin;
  await api('/api/church/' + STATE.church.slug + '/verify-pin', { method: 'POST' });
  sessionStorage.setItem('openchurch_pin_' + STATE.church.slug, pin);
  $('pin-overlay').style.display = 'none';
}
if (!magicKey && pastorPin) {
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
document.querySelectorAll('.tab').forEach(btn => {
  btn.addEventListener('click', () => {
    const id = btn.getAttribute('data-panel');
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t === btn));
    document.querySelectorAll('.panel').forEach(p => p.classList.toggle('active', p.id === 'panel-' + id));
  });
});

function escapeAttr(s) {
  return String(s || '').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
}

function renderStudio() {
  const c = STATE.church;
  $('hdr-status').textContent = c.status === 'live' ? 'LIVE' : 'DRAFT';
  $('hdr-status').className = 'badge ' + (c.status === 'live' ? 'badge-live' : '');
  $('approve-btn').textContent = c.status === 'live' ? 'Website is LIVE on Google' : '1-Tap Approve & Publish Website (Free)';
  $('approve-btn').className = 'btn ' + (c.status === 'live' ? 'btn-green' : 'btn-primary');

  $('f-welcome').value = c.welcome_text || '';
  $('f-announcement').value = c.announcement || '';
  $('f-directions').value = c.directions || '';
  $('f-phone').value = c.phone || '';
  $('f-whatsapp').value = c.whatsapp || '';
  $('f-paybill').value = c.mpesa_paybill || '';
  $('f-account').value = c.mpesa_account || '';
  $('f-livestream').value = c.livestream_url || '';
  $('f-accent').value = c.accent_color || '';
  if (/^#[0-9a-fA-F]{6}$/.test(c.accent_color || '')) $('f-accent-picker').value = c.accent_color;
  $('f-show-candles').checked = Boolean(c.show_candles);
  $('f-show-giving').checked = Boolean(c.show_giving);
  $('f-show-livestream').checked = Boolean(c.show_livestream);

  document.querySelectorAll('.tpl-card').forEach(el => {
    el.classList.toggle('selected', el.getAttribute('data-tpl') === c.template);
  });

  renderServicesEditor();
  renderGallery();
  renderNotices();
  renderCandlesMod();
  renderMonthlySms();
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
    toast('Monthly notice published to Smartphone, Nokia & Poster!');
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
    toast('Voice update published to Smartphone & Old Nokia!');
  } catch (err) { toast(err.message); }
}

const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null;
let listening = false;
$('mic-btn').addEventListener('click', () => {
  if (!SpeechRec) {
    $('voice-status').textContent = 'Use Android Chrome for mic, or type / tap an example below.';
    toast('Type your update or tap a sample below!');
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
  rec.onerror = () => { $('voice-status').textContent = 'Could not hear mic — try again or type below.'; };
  rec.onend = () => {
    listening = false;
    $('mic-btn').classList.remove('listening');
    $('mic-btn').textContent = 'Tap & Speak Church Update';
    $('voice-status').textContent = 'Ready';
  };
  rec.start();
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

async function compressAndUpload(file, role, caption) {
  if (!file) return;
  const origKB = Math.max(1, Math.round(file.size / 1024));
  $('upload-status').style.display = 'block';
  $('upload-status').textContent = 'Compressing ' + origKB + ' KB photo on your phone...';

  const blob = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = role === 'logo' ? 400 : 1000;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Compression failed'))), 'image/jpeg', 0.76);
      };
      img.onerror = () => reject(new Error('Could not read image'));
      img.src = ev.target.result;
    };
    reader.onerror = () => reject(new Error('File read error'));
    reader.readAsDataURL(file);
  });

  const compKB = Math.max(1, Math.round(blob.size / 1024));
  const form = new FormData();
  form.append('file', blob, (role + '.jpg'));
  form.append('role', role);
  form.append('caption', caption || '');
  form.append('size_kb', String(compKB));

  const res = await api('/api/church/' + STATE.church.slug + '/photos', { method: 'POST', body: form });
  STATE.photos = res.photos;
  if (role === 'hero') STATE.church.hero_photo_key = res.r2_key;
  if (role === 'logo') STATE.church.logo_photo_key = res.r2_key;

  $('upload-status').textContent = 'Uploaded! Compressed ' + origKB + ' KB → ' + compKB + ' KB.';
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
    const res = await api('/api/church/' + STATE.church.slug + '/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        welcome_text: $('f-welcome').value.trim(),
        announcement: $('f-announcement').value.trim(),
        services,
        directions: $('f-directions').value.trim(),
        phone: $('f-phone').value.trim(),
        whatsapp: $('f-whatsapp').value.trim(),
        mpesa_paybill: $('f-paybill').value.trim(),
        mpesa_account: $('f-account').value.trim(),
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

renderStudio();
</script>
</body>
</html>`;
}
