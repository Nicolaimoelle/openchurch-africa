import { escapeHtml } from './lite-detect';

/**
 * National Church Council & Bishop Partner Portal (/partners) — #61
 * Allows NCCK, GPCC, UJCC, AACC, AEA, and regional Bishops to nominate 10-500 churches in 60 seconds.
 */
export function renderPartnerPortalHtml(totalLiveChurches: number, origin: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>National Church Council &amp; Bishop Partners — OpenChurch Africa</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23141311'/%3E%3Cpath d='M16 6v20M10 12h12' stroke='%23d4a853' stroke-width='2.6' stroke-linecap='round'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}
body{margin:0;font-family:'Plus Jakarta Sans',system-ui,sans-serif;background:#f6f4f0;color:#18191c;line-height:1.65;-webkit-font-smoothing:antialiased}
.hero{background:linear-gradient(160deg,#1b1d21 0%,#141518 60%,#101113 100%);color:#f5f3ef;padding:72px 20px 64px;text-align:center}
.hero-inner{max-width:820px;margin:0 auto}
.kicker{display:inline-block;font-size:11px;font-weight:700;letter-spacing:.17em;text-transform:uppercase;color:#f0c497;margin-bottom:14px}
h1{font-family:'Fraunces',Georgia,serif;font-size:clamp(34px,5vw,54px);font-weight:500;line-height:1.08;margin:0 0 18px;color:#fff}
h1 em{font-style:italic;color:#f0c497;font-weight:400}
.lead{font-size:17px;color:rgba(245,243,239,.82);max-width:640px;margin:0 auto 28px}
.stats{display:flex;justify-content:center;flex-wrap:wrap;gap:28px;margin-top:24px;padding-top:24px;border-top:1px solid rgba(255,255,255,.12)}
.stat strong{display:block;font-family:'Fraunces',Georgia,serif;font-size:28px;color:#f0c497}
.stat span{font-size:12px;color:rgba(245,243,239,.68);text-transform:uppercase;letter-spacing:.1em}
.wrap{max-width:1040px;margin:0 auto;padding:52px 20px 80px;display:grid;grid-template-columns:1fr 1.05fr;gap:36px;align-items:start}
.card{background:#fff;border:1px solid rgba(24,25,28,.1);border-radius:20px;padding:28px;box-shadow:0 20px 44px -32px rgba(21,22,24,.25)}
h2{font-family:'Fraunces',Georgia,serif;font-size:26px;font-weight:500;margin:0 0 10px}
.list{padding-left:20px;margin:14px 0 20px;font-size:14.5px;color:#3f4248}
.list li{margin-bottom:8px}
label{display:block;font-size:12px;font-weight:700;color:#444;margin:12px 0 4px}
input,select,textarea{width:100%;padding:11px 13px;border-radius:10px;border:1px solid #d6d3cd;font:inherit;font-size:14px;background:#fff}
textarea{min-height:86px;resize:vertical}
.row2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:13px 22px;border-radius:999px;font-weight:700;font-size:14px;border:0;cursor:pointer;text-decoration:none;width:100%}
.btn-primary{background:#8c4427;color:#fff;margin-top:16px}
.btn-outline{background:#f6f4f0;color:#141518;border:1px solid #d6d3cd;width:auto}
.ok{display:none;background:#ecfdf5;border:1px solid #16a34a;color:#14532d;padding:14px 16px;border-radius:12px;margin-bottom:14px;font-size:14px;font-weight:600}
@media(max-width:860px){.wrap,.row2{grid-template-columns:1fr}}
</style>
</head>
<body>
<section class="hero">
  <div class="hero-inner">
    <span class="kicker">OpenChurch Africa · Church Council &amp; Diocese Partnership</span>
    <h1>Free Websites &amp; Phone Apps for <em>Every Member Church</em></h1>
    <p class="lead">Built for National Church Councils, Bishops, and District Superintendents across English-speaking Africa. Zero ads, zero fees, zero middlemen — working on both modern smartphones and Old Nokia 2G phones.</p>
    <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap">
      <a class="btn btn-outline" style="background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.22)" href="${escapeHtml(origin)}/c/cross-gates-ministries-accra" target="_blank">View Live Smartphone Example</a>
      <a class="btn btn-outline" style="background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.22)" href="${escapeHtml(origin)}/c/cross-gates-ministries-accra?lite=1" target="_blank">View Old Nokia 2G Example</a>
    </div>
    <div class="stats">
      <div class="stat"><strong>${totalLiveChurches.toLocaleString('en-US')}</strong><span>Churches Ready Across 9 Nations</span></div>
      <div class="stat"><strong>~2.2 KB</strong><span>Old Nokia 2G Page Size</span></div>
      <div class="stat"><strong>\$0 Forever</strong><span>Zero Fees &amp; Zero Ads</span></div>
    </div>
  </div>
</section>

<main class="wrap">
  <section class="card">
    <h2>What Every Member Church Receives</h2>
    <ul class="list">
      <li><strong>Modern Smartphone Website + Old Nokia 2G View</strong> on one shared link so elders on keypad phones and youth on smartphones both stay connected.</li>
      <li><strong>Installable Pastor &amp; Staff Phone App:</strong> Pastors or church secretaries update service times by voice, upload compressed photos, post monthly notices, and share WhatsApp Sunday flyers in seconds.</li>
      <li><strong>Official Printable A4 Documents:</strong> Baptism certificates, Child Dedication certificates, Membership transfer letters, Funeral programs, and Gate posters.</li>
      <li><strong>Transparent Giving &amp; Treasury:</strong> Direct Mobile Money copy (M-Pesa, MTN MoMo, EcoCash, Airtel Money) with zero middlemen + simple monthly financial summary.</li>
      <li><strong>Free Ministry Library:</strong> 52-week Sunday School lessons, 8-week New Believer course, and 21-day fasting prayer guides.</li>
      <li><strong>Optional Council Subdomain:</strong> Point <code>churches.yourcouncil.org</code> to OpenChurch Africa at zero cost so all member churches live under your council's trusted domain.</li>
    </ul>
    <a class="btn btn-outline" href="/">&larr; Browse Live Church Directory</a>
  </section>

  <section class="card">
    <h2>Nominate Member Churches (Free Pilot)</h2>
    <p style="margin:0 0 14px;font-size:14px;color:#555">Represent a National Council, Diocese, or Denomination? Submit your details below and we will set up a free pilot for 10–500 of your churches.</p>
    <div id="partner-ok" class="ok">Thank you! Your partnership request has been received. We will reach out shortly to onboard your member churches.</div>
    <form id="partner-form">
      <label for="p-council">Church Council / Denomination / Diocese Name</label>
      <input id="p-council" required maxlength="120" placeholder="e.g. Christian Council of Ghana / Diocese of Nakuru">
      <div class="row2">
        <div>
          <label for="p-name">Your Name</label>
          <input id="p-name" required maxlength="80" placeholder="e.g. Rev. / Bishop / Secretary">
        </div>
        <div>
          <label for="p-role">Role / Title</label>
          <input id="p-role" maxlength="80" placeholder="e.g. General Secretary">
        </div>
      </div>
      <div class="row2">
        <div>
          <label for="p-country">Country</label>
          <select id="p-country">
            <option>Kenya</option><option>Ghana</option><option>Uganda</option><option>Tanzania</option>
            <option>Zambia</option><option>Zimbabwe</option><option>Malawi</option><option>Nigeria</option>
            <option>South Africa</option><option>Namibia</option><option>Botswana</option><option>Pan-African / Multi-Country</option>
          </select>
        </div>
        <div>
          <label for="p-count">Approx. Churches Needing Websites</label>
          <input id="p-count" type="number" min="1" max="50000" value="25">
        </div>
      </div>
      <div class="row2">
        <div>
          <label for="p-email">Official Email</label>
          <input id="p-email" type="email" maxlength="100" placeholder="office@council.org">
        </div>
        <div>
          <label for="p-phone">WhatsApp / Phone</label>
          <input id="p-phone" type="tel" required maxlength="40" placeholder="+254 / +233 / +256 ...">
        </div>
      </div>
      <label for="p-notes">Churches or Specific Needs (Optional)</label>
      <textarea id="p-notes" maxlength="600" placeholder="Share any cities, districts, or special features your pastors would love..."></textarea>
      <button type="submit" class="btn btn-primary">Request Free Church Rollout</button>
    </form>
  </section>
</main>
<script>
document.getElementById('partner-form').addEventListener('submit', async function(e) {
  e.preventDefault();
  const res = await fetch('/api/partners', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      council_name: document.getElementById('p-council').value.trim(),
      contact_name: document.getElementById('p-name').value.trim(),
      role_title: document.getElementById('p-role').value.trim(),
      country: document.getElementById('p-country').value,
      church_count: Number(document.getElementById('p-count').value || 10),
      email: document.getElementById('p-email').value.trim(),
      phone: document.getElementById('p-phone').value.trim(),
      notes: document.getElementById('p-notes').value.trim()
    })
  });
  if (res.ok) {
    document.getElementById('partner-ok').style.display = 'block';
    this.reset();
  }
});
</script>
</body>
</html>`;
}
