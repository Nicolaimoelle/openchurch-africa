import type { ChurchRecord, PastorReferral } from '../types';
import { escapeHtml } from './lite-detect';

/**
 * Generates the private WhatsApp handover message sent by Nicolai to a Pastor.
 * NOTE: The personal prayer request belongs ONLY in this external WhatsApp handover message —
 * NEVER printed on any church website or Pastor Studio UI.
 */
export function buildWhatsAppHandoverText(church: ChurchRecord, origin: string): string {
  const siteUrl = `${origin}/c/${church.slug}`;
  const shortUrl = church.short_code > 0 ? `${origin}/${church.short_code}` : siteUrl;
  const magicUrl = church.magic_token
    ? `${origin}/manage/${church.slug}?key=${encodeURIComponent(church.magic_token)}`
    : `${origin}/manage/${church.slug}`;

  return [
    `Peace and blessings, Pastor of ${church.name}!`,
    ``,
    `We noticed your church in ${church.city} did not have a website yet, so we built a fast, modern, 100% free website for your congregation — it works on both modern smartphones and old Nokia phones, includes a Monthly Village Noticeboard, and a Free Digital Prayer Candle Sanctuary.`,
    ``,
    `Your Church Website:`,
    siteUrl,
    church.short_code > 0 ? `Short Old Nokia Link: ${shortUrl}` : '',
    ``,
    `Update photos, voice announcements & monthly notices from your phone (1-tap Pastor Studio):`,
    magicUrl,
    `Backup 4-digit PIN: ${church.pastor_pin}`,
    ``,
    `This website is a 100% free gift — no catch, no ads, no subscription, ever. If it blesses your church and community, I only ask that you keep me and the people closest to me in your prayers.`
  ]
    .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
    .join('\n');
}

function cleanWaPhone(phone: string): string {
  return (phone || '').replace(/[^\d]/g, '');
}

/**
 * SELF-SERVE CLAIM PAGE (/new) — Any English-speaking church in Africa can claim a free website in 2 minutes.
 */
export function renderClaimPageHtml(origin: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Claim a Free Church Website — OpenChurch Africa</title>
<style>
*{box-sizing:border-box}
body{margin:0;font-family:system-ui,-apple-system,sans-serif;background:#f8f7f4;color:#1c1917;line-height:1.5}
.wrap{max-width:640px;margin:0 auto;padding:24px 16px 64px}
.top-back{display:inline-block;margin-bottom:14px;font-size:13px;font-weight:700;color:#b45309;text-decoration:none}
.hero{background:radial-gradient(120% 90% at 85% 0%,#1e3a6d 0%,#122241 55%,#091224 100%);color:#fff;border-radius:20px;padding:24px 22px;margin-bottom:18px}
.hero h1{margin:0 0 6px;font-size:25px;letter-spacing:-0.02em}
.hero p{margin:0;font-size:14px;color:rgba(255,255,255,.88)}
.card{background:#fff;border:1px solid #e5e2dc;border-radius:18px;padding:20px;box-shadow:0 6px 24px rgba(0,0,0,.04)}
label{display:block;font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.05em;color:#57534e;margin:14px 0 5px}
label:first-child{margin-top:0}
input,select,textarea{width:100%;padding:11px 12px;border:1px solid #d6d3cd;border-radius:11px;font:inherit;font-size:15px;background:#fff;color:#1c1917}
input:focus,select:focus,textarea:focus{outline:2px solid #b45309;border-color:#b45309}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
@media(max-width:520px){.grid2{grid-template-columns:1fr}}
.tpl-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:4px}
@media(max-width:520px){.tpl-grid{grid-template-columns:1fr}}
.tpl-opt{border:2px solid #e5e2dc;border-radius:12px;padding:10px;cursor:pointer;display:flex;flex-direction:column;gap:4px}
.tpl-opt input{width:auto;margin:0 6px 0 0}
.tpl-opt.active{border-color:#b45309;background:#fffbeb}
.tpl-title{font-size:13px;font-weight:800;display:flex;align-items:center}
.tpl-sub{font-size:11px;color:#57534e}
.btn-submit{margin-top:18px;width:100%;padding:14px;border:0;border-radius:12px;background:#b45309;color:#fff;font-weight:800;font-size:15px;cursor:pointer}
.btn-submit:disabled{opacity:.6}
.err{margin-top:12px;padding:10px 12px;border-radius:10px;background:#fef2f2;border:1px solid #fecaca;color:#b91c1c;font-size:13px;display:none}
.done-card{display:none;background:#fff;border:2px solid #16a34a;border-radius:18px;padding:22px}
.done-card h2{margin:0 0 8px;color:#15803d;font-size:22px}
.link-box{background:#f8f7f4;border:1px solid #e5e2dc;border-radius:12px;padding:12px 14px;margin:10px 0;word-break:break-all;font-size:13px}
.link-box strong{display:block;font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:#57534e;margin-bottom:3px}
.link-box a{color:#b45309;font-weight:800;text-decoration:none}
.btn-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
.btn-a{flex:1;min-width:140px;text-align:center;padding:12px 14px;border-radius:11px;font-weight:800;font-size:14px;text-decoration:none}
.btn-primary{background:#1c1917;color:#fff}
.btn-accent{background:#b45309;color:#fff}
.hp{position:absolute;left:-9999px;opacity:0;height:0}
</style>
</head>
<body>
<main class="wrap">
  <a class="top-back" href="/">&larr; Back to OpenChurch Africa</a>
  <header class="hero">
    <h1>Claim Your Free Church Website</h1>
    <p>100% free forever, zero ads. Works on both modern smartphones and old Nokia phones, with your own Pastor Voice &amp; Photo Studio.</p>
  </header>

  <section class="card" id="claim-card">
    <form id="claim-form">
      <input class="hp" type="text" name="website_url" tabindex="-1" autocomplete="off">

      <label for="f-name">Church Name *</label>
      <input id="f-name" name="name" required maxlength="90" placeholder="e.g. Grace Community Church">

      <div class="grid2">
        <div>
          <label for="f-city">City / Town *</label>
          <input id="f-city" name="city" required maxlength="60" placeholder="e.g. Nakuru, Kisumu, Kumasi">
        </div>
        <div>
          <label for="f-country">Country *</label>
          <select id="f-country" name="country">
            <option value="Kenya">Kenya</option>
            <option value="Uganda">Uganda</option>
            <option value="Ghana">Ghana</option>
            <option value="Nigeria">Nigeria</option>
            <option value="South Africa">South Africa</option>
            <option value="Zambia">Zambia</option>
            <option value="Zimbabwe">Zimbabwe</option>
            <option value="Malawi">Malawi</option>
            <option value="Tanzania">Tanzania</option>
            <option value="Rwanda">Rwanda</option>
            <option value="Botswana">Botswana</option>
            <option value="Namibia">Namibia</option>
            <option value="Sierra Leone">Sierra Leone</option>
            <option value="Liberia">Liberia</option>
          </select>
        </div>
      </div>

      <div class="grid2">
        <div>
          <label for="f-area">Neighbourhood / Directions</label>
          <input id="f-area" name="area" maxlength="100" placeholder="e.g. Opposite Main Stage, Pipeline">
        </div>
        <div>
          <label for="f-denom">Denomination (Optional)</label>
          <input id="f-denom" name="denomination" maxlength="60" placeholder="e.g. Pentecostal, Anglican, Baptist">
        </div>
      </div>

      <div class="grid2">
        <div>
          <label for="f-phone">Church Phone / WhatsApp</label>
          <input id="f-phone" name="phone" maxlength="40" placeholder="e.g. +254 712 345 678">
        </div>
        <div>
          <label for="f-time">Sunday Service Time</label>
          <input id="f-time" name="sunday_time" maxlength="50" value="9:00 AM" placeholder="e.g. 9:00 AM">
        </div>
      </div>

      <label for="f-greeting">Local Welcome Greeting (Optional)</label>
      <input id="f-greeting" name="local_greeting" maxlength="40" list="greetings" placeholder="e.g. Karibu Sana, Akwaaba, Sawubona">
      <datalist id="greetings">
        <option value="Karibu Sana"></option>
        <option value="Akwaaba"></option>
        <option value="Sawubona"></option>
        <option value="Oli Otya"></option>
        <option value="Barka da Zuwa"></option>
        <option value="Welcome Home"></option>
      </datalist>

      <label>Choose Website Style</label>
      <div class="tpl-grid" id="tpl-grid">
        <label class="tpl-opt active">
          <span class="tpl-title"><input type="radio" name="template" value="warm-community" checked>Warm Community</span>
          <span class="tpl-sub">Terracotta &amp; cream, welcoming</span>
        </label>
        <label class="tpl-opt">
          <span class="tpl-title"><input type="radio" name="template" value="classic-sanctuary">Classic Sanctuary</span>
          <span class="tpl-sub">Royal navy &amp; gold, dignified</span>
        </label>
        <label class="tpl-opt">
          <span class="tpl-title"><input type="radio" name="template" value="modern-worship">Modern Worship</span>
          <span class="tpl-sub">Dark emerald &amp; amber, vibrant</span>
        </label>
      </div>

      <div class="err" id="err-box"></div>
      <button class="btn-submit" id="submit-btn" type="submit">Create My Free Church Website Now</button>
    </form>
  </section>

  <section class="done-card" id="done-card">
    <h2>Your Church Website Is Live!</h2>
    <p style="margin:0 0 12px;font-size:14px;color:#44403c">Save these links right now — especially your <strong>1-Tap Pastor Studio Magic Link</strong> and <strong>4-digit PIN</strong>.</p>
    <div class="link-box">
      <strong>Your Church Website (Smartphones &amp; Desktop)</strong>
      <a id="res-site" href="#" target="_blank"></a>
    </div>
    <div class="link-box">
      <strong>Short Old Nokia Keypad Link</strong>
      <a id="res-short" href="#" target="_blank"></a>
    </div>
    <div class="link-box">
      <strong>Private 1-Tap Pastor Studio (Voice &amp; Photo Updates)</strong>
      <a id="res-magic" href="#"></a>
      <div style="margin-top:4px;color:#57534e">Backup 4-digit PIN: <strong id="res-pin" style="display:inline;color:#1c1917;font-size:14px"></strong></div>
    </div>
    <div class="btn-row">
      <a class="btn-a btn-accent" id="btn-open-studio" href="#">Open Pastor Studio</a>
      <a class="btn-a btn-primary" id="btn-open-site" href="#" target="_blank">View Live Website</a>
    </div>
  </section>
</main>
<script>
(function(){
  var origin=${JSON.stringify(origin)};
  document.querySelectorAll('#tpl-grid input[type="radio"]').forEach(function(r){
    r.addEventListener('change',function(){
      document.querySelectorAll('.tpl-opt').forEach(function(el){el.classList.remove('active');});
      if(r.parentElement&&r.parentElement.parentElement)r.parentElement.parentElement.classList.add('active');
    });
  });
  var f=document.getElementById('claim-form');
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var btn=document.getElementById('submit-btn');
    var err=document.getElementById('err-box');
    err.style.display='none';
    btn.disabled=true;btn.textContent='Creating your church website...';
    var data=Object.fromEntries(new FormData(f).entries());
    fetch('/api/claim',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
      .then(function(r){return r.json().then(function(j){return {ok:r.ok,j:j};});})
      .then(function(res){
        if(!res.ok||!res.j.ok){
          err.textContent=(res.j&&res.j.error)||'Could not create website. Please check your details.';
          err.style.display='block';
          btn.disabled=false;btn.textContent='Create My Free Church Website Now';
          return;
        }
        var d=res.j;
        var siteUrl=origin+'/c/'+d.slug;
        var shortUrl=origin+'/'+d.short_code;
        var magicUrl=origin+'/manage/'+d.slug+'?key='+encodeURIComponent(d.magic_token);
        document.getElementById('res-site').textContent=siteUrl;
        document.getElementById('res-site').href=siteUrl;
        document.getElementById('res-short').textContent=shortUrl;
        document.getElementById('res-short').href=shortUrl+'?lite=1';
        document.getElementById('res-magic').textContent=magicUrl;
        document.getElementById('res-magic').href=magicUrl;
        document.getElementById('res-pin').textContent=d.pastor_pin;
        document.getElementById('btn-open-studio').href=magicUrl;
        document.getElementById('btn-open-site').href=siteUrl;
        document.getElementById('claim-card').style.display='none';
        document.getElementById('done-card').style.display='block';
      })
      .catch(function(){
        err.textContent='Network error. Please try again.';
        err.style.display='block';
        btn.disabled=false;btn.textContent='Create My Free Church Website Now';
      });
  });
})();
</script>
</body>
</html>`;
}

/**
 * ADMIN LOGIN GATE (/admin)
 */
export function renderAdminLoginHtml(error = ''): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Admin Login — OpenChurch Africa</title>
<style>
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:system-ui,-apple-system,sans-serif;background:#0f172a;color:#f8fafc;padding:16px}
.box{width:100%;max-width:380px;background:#1e293b;border:1px solid #334155;border-radius:18px;padding:24px}
h1{margin:0 0 6px;font-size:20px}
p{margin:0 0 16px;font-size:13px;color:#94a3b8}
input{width:100%;padding:12px;border-radius:10px;border:1px solid #475569;background:#0f172a;color:#fff;font-size:15px}
button{margin-top:12px;width:100%;padding:12px;border:0;border-radius:10px;background:#f59e0b;color:#0f172a;font-weight:800;font-size:14px;cursor:pointer}
.err{margin-bottom:12px;padding:9px 11px;border-radius:9px;background:#450a0a;color:#fecaca;font-size:13px}
</style>
</head>
<body>
<form class="box" method="GET" action="/admin">
  <h1>OpenChurch Give-Away CRM</h1>
  <p>Enter your Admin Key to manage outreach, referrals, and 1-tap WhatsApp handovers.</p>
  ${error ? `<div class="err">${escapeHtml(error)}</div>` : ''}
  <input type="password" name="key" placeholder="Admin Key" required autofocus>
  <button type="submit">Open Give-Away CRM</button>
</form>
</body>
</html>`;
}

/**
 * PASSWORD-PROTECTED GIVE-AWAY CRM (/admin)
 * Tracks every church from ready -> messaged -> claimed -> live, converts referrals in 1 click,
 * and launches 1-tap WhatsApp handover messages (with the private personal prayer note).
 */
export function renderAdminCrmHtml(
  churches: ChurchRecord[],
  referrals: PastorReferral[],
  origin: string,
  adminKey: string
): string {
  const readyCount = churches.filter((c) => (c.outreach_stage || 'ready') === 'ready').length;
  const messagedCount = churches.filter((c) => c.outreach_stage === 'messaged').length;
  const liveCount = churches.filter((c) => c.outreach_stage === 'claimed' || c.outreach_stage === 'live' || c.status === 'live').length;

  const churchRows = churches
    .map((c) => {
      const waText = buildWhatsAppHandoverText(c, origin);
      const waDigits = cleanWaPhone(c.whatsapp || c.phone);
      const waHref = waDigits
        ? `https://wa.me/${waDigits}?text=${encodeURIComponent(waText)}`
        : `https://wa.me/?text=${encodeURIComponent(waText)}`;
      const magicUrl = `${origin}/manage/${c.slug}?key=${encodeURIComponent(c.magic_token || '')}`;
      const stage = c.outreach_stage || 'ready';

      return `
      <article class="row" data-city="${escapeHtml(c.city.toLowerCase())}" data-stage="${escapeHtml(stage)}" data-search="${escapeHtml(`${c.name} ${c.city} ${c.country} ${c.area} ${c.phone}`.toLowerCase())}">
        <div class="row-head">
          <div>
            <div class="row-title">
              <span class="sc">/${c.short_code || '-'}</span>
              <strong>${escapeHtml(c.name)}</strong>
              <span class="badge st-${escapeHtml(stage)}">${escapeHtml(stage.toUpperCase())}</span>
            </div>
            <div class="meta">${escapeHtml(c.city)}, ${escapeHtml(c.country)} ${c.area ? `&middot; ${escapeHtml(c.area)}` : ''} ${c.phone ? `&middot; ${escapeHtml(c.phone)}` : ' &middot; <em>No phone yet</em>'}</div>
          </div>
          <div class="actions">
            <a class="btn btn-wa" href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer">WhatsApp Handover</a>
            <button type="button" class="btn copy-btn" data-copy="${escapeHtml(waText)}">Copy Msg</button>
            <button type="button" class="btn copy-btn" data-copy="${escapeHtml(magicUrl)}">Copy Magic</button>
            <a class="btn" href="/c/${escapeHtml(c.slug)}" target="_blank">Site</a>
            <a class="btn" href="/${c.short_code || `c/${escapeHtml(c.slug)}`}?lite=1" target="_blank">Nokia</a>
          </div>
        </div>
        <div class="crm-bar">
          <select class="stage-sel" data-slug="${escapeHtml(c.slug)}">
            <option value="ready" ${stage === 'ready' ? 'selected' : ''}>Ready to Send</option>
            <option value="messaged" ${stage === 'messaged' ? 'selected' : ''}>WhatsApp Sent</option>
            <option value="claimed" ${stage === 'claimed' ? 'selected' : ''}>Pastor Claimed</option>
            <option value="live" ${stage === 'live' ? 'selected' : ''}>Live &amp; Active</option>
            <option value="declined" ${stage === 'declined' ? 'selected' : ''}>Declined / Hold</option>
          </select>
          <input class="note-in" data-slug="${escapeHtml(c.slug)}" value="${escapeHtml(c.outreach_notes || '')}" placeholder="Outreach notes (e.g. Spoke with Pastor John, loves template)...">
          <button type="button" class="btn btn-save save-stage-btn" data-slug="${escapeHtml(c.slug)}">Save</button>
        </div>
      </article>`;
    })
    .join('');

  const refRows =
    referrals.length > 0
      ? referrals
          .map(
            (r) => `
          <div class="ref-card" id="ref-${escapeHtml(r.id)}">
            <div>
              <strong>${escapeHtml(r.church_name)}</strong>
              <div class="meta">${escapeHtml(r.city)}, ${escapeHtml(r.country)} &middot; Phone: ${escapeHtml(r.pastor_phone)} ${r.referred_by_slug ? `&middot; Referred by ${escapeHtml(r.referred_by_slug)}` : ''}</div>
              ${r.notes ? `<div class="meta">${escapeHtml(r.notes)}</div>` : ''}
            </div>
            <button type="button" class="btn btn-wa convert-ref-btn" data-id="${escapeHtml(r.id)}">Create Free Site Now</button>
          </div>`
          )
          .join('')
      : '<p class="meta">No pending pastor referrals yet. Referrals submitted from Pastor Studios appear here.</p>';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Give-Away CRM — OpenChurch Africa</title>
<style>
*{box-sizing:border-box}
body{margin:0;font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;color:#0f172a;line-height:1.45}
.wrap{max-width:1100px;margin:0 auto;padding:22px 16px 64px}
.top{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px}
.top h1{margin:0;font-size:24px}
.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px}
@media(max-width:720px){.kpis{grid-template-columns:repeat(2,1fr)}}
.kpi{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:14px}
.kpi small{display:block;font-size:11px;font-weight:700;text-transform:uppercase;color:#64748b}
.kpi strong{font-size:26px}
.panel{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:16px;margin-bottom:18px}
.panel h2{margin:0 0 10px;font-size:15px;text-transform:uppercase;letter-spacing:.05em;color:#475569}
.filters{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}
.filters input,.filters select{padding:9px 12px;border:1px solid #cbd5e1;border-radius:10px;font:inherit;font-size:14px}
.row{border:1px solid #e2e8f0;border-radius:14px;padding:14px;margin-bottom:10px;background:#fff}
.row-head{display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px}
.row-title{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:15px}
.sc{font-family:monospace;font-weight:800;font-size:12px;padding:2px 7px;border-radius:6px;background:#0f172a;color:#fff}
.meta{font-size:12px;color:#64748b;margin-top:3px}
.badge{font-size:10px;font-weight:800;padding:2px 7px;border-radius:999px;background:#e2e8f0;color:#334155}
.st-ready{background:#fef3c7;color:#92400e}
.st-messaged{background:#dbeafe;color:#1e40af}
.st-claimed,.st-live{background:#dcfce7;color:#166534}
.st-declined{background:#fee2e2;color:#991b1b}
.actions{display:flex;flex-wrap:wrap;gap:6px}
.btn{padding:7px 11px;border-radius:9px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-weight:700;font-size:12px;text-decoration:none;cursor:pointer}
.btn-wa{background:#16a34a;color:#fff;border-color:#16a34a}
.btn-save{background:#0f172a;color:#fff;border-color:#0f172a}
.crm-bar{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}
.crm-bar select{padding:7px 10px;border:1px solid #cbd5e1;border-radius:9px;font-size:13px}
.crm-bar input{flex:1;min-width:200px;padding:7px 10px;border:1px solid #cbd5e1;border-radius:9px;font-size:13px}
.ref-card{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 0;border-bottom:1px solid #f1f5f9}
.ref-card:last-child{border-bottom:0}
.toast{position:fixed;bottom:18px;right:18px;background:#0f172a;color:#fff;padding:10px 14px;border-radius:10px;font-size:13px;font-weight:700;display:none;z-index:99}
</style>
</head>
<body>
<div class="wrap">
  <div class="top">
    <div>
      <h1>OpenChurch Africa — Give-Away CRM</h1>
      <div class="meta">1-tap WhatsApp handovers include your private prayer note (never printed on public websites).</div>
    </div>
    <div class="actions">
      <a class="btn" href="/">&larr; Public Directory</a>
      <a class="btn btn-wa" href="/new">+ Claim / Add New Church</a>
    </div>
  </div>

  <section class="kpis">
    <div class="kpi"><small>Total Churches</small><strong>${churches.length}</strong></div>
    <div class="kpi"><small>Ready to Send</small><strong>${readyCount}</strong></div>
    <div class="kpi"><small>WhatsApp Sent</small><strong>${messagedCount}</strong></div>
    <div class="kpi"><small>Claimed / Live</small><strong>${liveCount}</strong></div>
  </section>

  <section class="panel">
    <h2>Fellow Pastor Referrals (${referrals.length})</h2>
    ${refRows}
  </section>

  <section class="panel">
    <h2>Church Give-Away Pipeline</h2>
    <div class="filters">
      <input id="q-search" type="search" placeholder="Search church, city, phone..." style="flex:1;min-width:200px">
      <select id="q-stage">
        <option value="">All stages</option>
        <option value="ready">Ready to Send</option>
        <option value="messaged">WhatsApp Sent</option>
        <option value="claimed">Pastor Claimed</option>
        <option value="live">Live &amp; Active</option>
        <option value="declined">Declined / Hold</option>
      </select>
    </div>
    <div id="church-rows">${churchRows}</div>
  </section>
</div>
<div class="toast" id="toast"></div>
<script>
(function(){
  var key=${JSON.stringify(adminKey)};
  function showToast(msg){
    var t=document.getElementById('toast');
    t.textContent=msg;t.style.display='block';
    setTimeout(function(){t.style.display='none';},2400);
  }
  function filterRows(){
    var q=(document.getElementById('q-search').value||'').toLowerCase().trim();
    var st=document.getElementById('q-stage').value||'';
    document.querySelectorAll('#church-rows .row').forEach(function(r){
      var okQ=!q||(r.dataset.search||'').indexOf(q)!==-1;
      var okS=!st||r.dataset.stage===st;
      r.style.display=(okQ&&okS)?'':'none';
    });
  }
  document.getElementById('q-search').addEventListener('input',filterRows);
  document.getElementById('q-stage').addEventListener('change',filterRows);

  document.querySelectorAll('.copy-btn').forEach(function(b){
    b.addEventListener('click',function(){
      navigator.clipboard.writeText(b.dataset.copy||'').then(function(){showToast('Copied to clipboard');});
    });
  });

  document.querySelectorAll('.save-stage-btn').forEach(function(b){
    b.addEventListener('click',function(){
      var slug=b.dataset.slug;
      var sel=document.querySelector('.stage-sel[data-slug="'+slug+'"]');
      var note=document.querySelector('.note-in[data-slug="'+slug+'"]');
      b.disabled=true;
      fetch('/api/admin/church/'+encodeURIComponent(slug)+'/stage',{
        method:'POST',
        headers:{'Content-Type':'application/json','x-admin-key':key},
        body:JSON.stringify({outreach_stage:sel.value,outreach_notes:note.value})
      }).then(function(r){return r.json();}).then(function(d){
        b.disabled=false;
        if(d&&d.ok){
          var row=b.closest('.row');
          if(row){row.dataset.stage=sel.value;}
          showToast('Saved stage: '+sel.value);
        }else{showToast('Save failed');}
      }).catch(function(){b.disabled=false;showToast('Network error');});
    });
  });

  document.querySelectorAll('.convert-ref-btn').forEach(function(b){
    b.addEventListener('click',function(){
      var id=b.dataset.id;
      b.disabled=true;b.textContent='Creating...';
      fetch('/api/admin/referral/'+encodeURIComponent(id)+'/create',{
        method:'POST',
        headers:{'x-admin-key':key}
      }).then(function(r){return r.json();}).then(function(d){
        if(d&&d.ok){
          showToast('Created /'+d.short_code+' ('+d.slug+')!');
          setTimeout(function(){location.reload();},800);
        }else{
          b.disabled=false;b.textContent='Create Free Site Now';
          showToast((d&&d.error)||'Failed');
        }
      });
    });
  });
})();
</script>
</body>
</html>`;
}
