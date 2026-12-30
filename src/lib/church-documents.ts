import type { ChurchRecord } from '../types';
import { formatGivingAmount, resolveChurchGiving } from './giving';
import { escapeHtml } from './lite-detect';

export type ChurchDocType =
  | 'baptism'
  | 'dedication'
  | 'membership'
  | 'appreciation'
  | 'funeral'
  | 'guides'
  | 'treasury-report';

/**
 * Renders museum-grade, A4 print-ready Church Documents & Certificates (#26, #28-#32, #43).
 * Works cleanly in both colour and black-and-white photocopy/inkjet printers via @media print.
 */
export function renderChurchDocumentHtml(
  church: ChurchRecord,
  docType: ChurchDocType,
  params: URLSearchParams,
  treasurySummary?: {
    month: string;
    totalIncome: number;
    totalExpense: number;
    balance: number;
    rows: Array<{ entry_type: string; category: string; channel: string; amount: number; entry_date: string; note: string }>;
  }
): string {
  const recipient = (params.get('name') || 'Member Full Name').trim();
  const secondName = (params.get('parents') || params.get('role') || 'Parents / Ministry Role').trim();
  const dateStr = (params.get('date') || new Date().toISOString().slice(0, 10)).trim();
  const pastorName = (params.get('pastor') || 'Senior Pastor').trim();
  const note = (params.get('note') || '').trim();
  const logoHtml = church.logo_photo_key
    ? `<img src="/media/${escapeHtml(church.logo_photo_key)}" alt="${escapeHtml(church.name)} logo" style="height:54px;object-fit:contain;margin:0 auto 10px;display:block">`
    : `<div style="width:44px;height:44px;margin:0 auto 10px;border-radius:10px;background:#141518;display:grid;place-items:center"><svg width="22" height="22" viewBox="0 0 32 32" fill="none"><path d="M16 5v22M9 12h14" stroke="#d4a853" stroke-width="2.6" stroke-linecap="round"/></svg></div>`;

  let bodyHtml = '';
  let pageTitle = `${church.name} — Church Document`;

  if (docType === 'baptism') {
    pageTitle = `Baptism Certificate — ${recipient}`;
    bodyHtml = `
      <div class="cert-frame">
        ${logoHtml}
        <div class="kicker">${escapeHtml(church.name)} · ${escapeHtml(church.city)}, ${escapeHtml(church.country)}</div>
        <h1>Certificate of Baptism</h1>
        <p class="lead">This certifies that</p>
        <div class="recipient">${escapeHtml(recipient)}</div>
        <p class="body-copy">was publicly baptized in the name of the Father, and of the Son, and of the Holy Spirit, professing faith in Jesus Christ our Lord, on <strong>${escapeHtml(dateStr)}</strong>.</p>
        <blockquote class="verse">&ldquo;Therefore go and make disciples of all nations, baptizing them in the name of the Father and of the Son and of the Holy Spirit.&rdquo; <span>— Matthew 28:19</span></blockquote>
        <div class="sig-row">
          <div><div class="sig-line"></div><strong>${escapeHtml(pastorName)}</strong><span>Officiating Pastor</span></div>
          <div><div class="sig-line"></div><strong>Church Elder / Witness</strong><span>${escapeHtml(church.name)}</span></div>
        </div>
      </div>`;
  } else if (docType === 'dedication') {
    pageTitle = `Child Dedication Certificate — ${recipient}`;
    bodyHtml = `
      <div class="cert-frame">
        ${logoHtml}
        <div class="kicker">${escapeHtml(church.name)} · ${escapeHtml(church.city)}, ${escapeHtml(church.country)}</div>
        <h1>Certificate of Child Dedication</h1>
        <p class="lead">With thanksgiving to Almighty God, we certify that</p>
        <div class="recipient">${escapeHtml(recipient)}</div>
        <p class="body-copy">beloved child of <strong>${escapeHtml(secondName)}</strong>, was joyfully presented and dedicated to the Lord before our congregation on <strong>${escapeHtml(dateStr)}</strong>.</p>
        <blockquote class="verse">&ldquo;The Lord bless you and keep you; the Lord make his face shine on you and be gracious to you.&rdquo; <span>— Numbers 6:24–25</span></blockquote>
        <div class="sig-row">
          <div><div class="sig-line"></div><strong>${escapeHtml(pastorName)}</strong><span>Officiating Pastor</span></div>
          <div><div class="sig-line"></div><strong>Parents / Guardians</strong><span>${escapeHtml(dateStr)}</span></div>
        </div>
      </div>`;
  } else if (docType === 'appreciation') {
    pageTitle = `Certificate of Appreciation — ${recipient}`;
    bodyHtml = `
      <div class="cert-frame">
        ${logoHtml}
        <div class="kicker">${escapeHtml(church.name)} · ${escapeHtml(church.city)}, ${escapeHtml(church.country)}</div>
        <h1>Certificate of Appreciation</h1>
        <p class="lead">Presented with heartfelt gratitude to</p>
        <div class="recipient">${escapeHtml(recipient)}</div>
        <p class="body-copy">for faithful, selfless service in <strong>${escapeHtml(secondName)}</strong>. Your dedication strengthens our church family and honours Christ. Presented on <strong>${escapeHtml(dateStr)}</strong>.</p>
        <blockquote class="verse">&ldquo;Well done, good and faithful servant!&rdquo; <span>— Matthew 25:23</span></blockquote>
        <div class="sig-row">
          <div><div class="sig-line"></div><strong>${escapeHtml(pastorName)}</strong><span>Senior Pastor</span></div>
          <div><div class="sig-line"></div><strong>Church Leadership</strong><span>${escapeHtml(church.city)}</span></div>
        </div>
      </div>`;
  } else if (docType === 'membership') {
    pageTitle = `Church Membership & Transfer Letter — ${recipient}`;
    bodyHtml = `
      <div class="letter-frame">
        <div class="letter-head">
          ${logoHtml}
          <h2 style="margin:0;font-family:'Fraunces',Georgia,serif;font-size:24px">${escapeHtml(church.name)}</h2>
          <p style="margin:2px 0 0;font-size:13px;color:#555">${escapeHtml(church.area || `${church.city}, ${church.country}`)} ${church.phone ? `· Tel: ${escapeHtml(church.phone)}` : ''}</p>
        </div>
        <p style="text-align:right;font-size:13px">Date: <strong>${escapeHtml(dateStr)}</strong></p>
        <h1 style="font-size:24px;text-align:left;margin:12px 0 14px">Letter of Church Membership &amp; Commendation</h1>
        <p>Dear Brother / Sister in Christ,</p>
        <p>We write with warm Christian greetings from <strong>${escapeHtml(church.name)}</strong> in ${escapeHtml(church.city)}, ${escapeHtml(church.country)}. This letter confirms that <strong>${escapeHtml(recipient)}</strong> has been a faithful member in good standing of our fellowship.</p>
        <p>${note ? escapeHtml(note) : 'As they relocate or join your congregation, we warmly commend them to your pastoral care, fellowship, and service in the Body of Christ.'}</p>
        <p>Please feel free to contact our church office if you wish to verify this letter or connect with our leadership.</p>
        <div class="sig-row" style="margin-top:46px">
          <div><div class="sig-line"></div><strong>${escapeHtml(pastorName)}</strong><span>Senior Pastor · ${escapeHtml(church.name)}</span></div>
          <div><div class="sig-line"></div><strong>Church Stamp / Secretary</strong><span>${escapeHtml(dateStr)}</span></div>
        </div>
      </div>`;
  } else if (docType === 'funeral') {
    pageTitle = `Memorial Order of Service — ${recipient}`;
    bodyHtml = `
      <div class="letter-frame">
        <div class="letter-head">
          ${logoHtml}
          <div class="kicker">Celebration of Life &amp; Thanksgiving Service</div>
          <h1 style="margin:6px 0 4px;font-size:32px">${escapeHtml(recipient)}</h1>
          <p style="margin:0;font-size:14px;color:#444">${escapeHtml(church.name)} · ${escapeHtml(dateStr)}</p>
        </div>
        <div class="two-col">
          <div>
            <h3>Order of Service</h3>
            <ol class="prog-list">
              <li>Opening Prayer &amp; Processional Hymn</li>
              <li>Welcome &amp; Scripture Reading (Psalm 23)</li>
              <li>Choir Tribute &amp; Worship Songs</li>
              <li>Life Biography &amp; Family Eulogies</li>
              <li>Scripture &amp; Message of Hope — ${escapeHtml(pastorName)}</li>
              <li>Prayer for the Family &amp; Benediction</li>
              <li>Recessional &amp; Committal</li>
            </ol>
          </div>
          <div>
            <h3>Words of Comfort</h3>
            <blockquote class="verse" style="text-align:left;margin:8px 0 14px">&ldquo;I am the resurrection and the life. The one who believes in me will live, even though they die.&rdquo; <span>— John 11:25</span></blockquote>
            <h3>Family Note</h3>
            <p style="font-size:13.5px;line-height:1.6">${note ? escapeHtml(note) : 'The family deeply thanks the church, neighbours, friends, and relatives near and far for standing with us in prayer, love, and support.'}</p>
          </div>
        </div>
      </div>`;
  } else if (docType === 'guides') {
    pageTitle = `Wedding, Baptism & Funeral Guides — ${church.name}`;
    bodyHtml = `
      <div class="letter-frame">
        <div class="letter-head">
          ${logoHtml}
          <h1 style="margin:4px 0;font-size:28px">Family Life-Events Preparation Guide</h1>
          <p style="margin:0;font-size:13px;color:#555">${escapeHtml(church.name)} · ${escapeHtml(church.city)}, ${escapeHtml(church.country)}</p>
        </div>
        <div class="guide-block">
          <h3>1. Christian Wedding &amp; Premarital Blessing</h3>
          <ul>
            <li>Notify the Pastor at least <strong>3 months before</strong> your desired wedding date.</li>
            <li>Attend 4–6 brief premarital counselling sessions together with the Pastor or marriage mentors.</li>
            <li>Prepare your national IDs and local civil/church marriage notice requirements.</li>
          </ul>
        </div>
        <div class="guide-block">
          <h3>2. Baptism &amp; Child Dedication</h3>
          <ul>
            <li>For believers’ baptism: attend the short baptism foundations class before the next baptism Sunday.</li>
            <li>For child dedication: share the child’s full name and parents’ names with the Pastor 1 week ahead so we can prepare your printed Certificate of Dedication.</li>
          </ul>
        </div>
        <div class="guide-block">
          <h3>3. Funeral &amp; Bereavement Support</h3>
          <ul>
            <li>Call the Pastor immediately so our elders and prayer team can visit the family home.</li>
            <li>Our church office can print your Memorial Order-of-Service program and coordinate home-cell prayer visits.</li>
          </ul>
        </div>
      </div>`;
  } else if (docType === 'treasury-report' && treasurySummary) {
    pageTitle = `Monthly Financial Summary — ${church.name} (${treasurySummary.month})`;
    const giving = resolveChurchGiving(church);
    const cc = giving.currencyCode;
    const fmt = (n: number) => formatGivingAmount(n, cc, 'en', giving.countryAlpha2);
    bodyHtml = `
      <div class="letter-frame">
        <div class="letter-head">
          ${logoHtml}
          <div class="kicker">Church Financial Transparency Summary</div>
          <h1 style="margin:4px 0;font-size:26px">${escapeHtml(church.name)}</h1>
          <p style="margin:0;font-size:13px;color:#555">${escapeHtml(church.city)}, ${escapeHtml(church.country)} · Period: ${escapeHtml(treasurySummary.month)}</p>
        </div>
        <div class="kpi-row">
          <div class="kpi"><span>Total Income</span><strong>${escapeHtml(fmt(treasurySummary.totalIncome))}</strong></div>
          <div class="kpi"><span>Total Expenses</span><strong>${escapeHtml(fmt(treasurySummary.totalExpense))}</strong></div>
          <div class="kpi"><span>Net Balance</span><strong>${escapeHtml(fmt(treasurySummary.balance))}</strong></div>
        </div>
        <table class="fin-tbl">
          <thead><tr><th>Date</th><th>Type</th><th>Category</th><th>Channel</th><th style="text-align:right">Amount (${escapeHtml(cc)})</th></tr></thead>
          <tbody>
            ${
              treasurySummary.rows.length > 0
                ? treasurySummary.rows
                    .map(
                      (r) =>
                        `<tr><td>${escapeHtml(r.entry_date || '-')}</td><td>${escapeHtml(r.entry_type)}</td><td>${escapeHtml(r.category)}${r.note ? ` — ${escapeHtml(r.note)}` : ''}</td><td>${escapeHtml(r.channel)}</td><td style="text-align:right;font-weight:700">${r.entry_type === 'expense' ? '-' : '+'}${Number(r.amount || 0).toLocaleString('en-US')}</td></tr>`
                    )
                    .join('')
                : '<tr><td colspan="5" style="text-align:center;color:#666">No ledger entries recorded yet.</td></tr>'
            }
          </tbody>
        </table>
        <div class="sig-row" style="margin-top:40px">
          <div><div class="sig-line"></div><strong>Church Treasurer</strong><span>Prepared &amp; Verified</span></div>
          <div><div class="sig-line"></div><strong>Senior Pastor / Elder</strong><span>Approved for Congregation</span></div>
        </div>
      </div>`;
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${escapeHtml(pageTitle)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}
body{margin:0;padding:24px;background:#f3f1ec;color:#141518;font-family:'Plus Jakarta Sans',system-ui,sans-serif}
.bar{max-width:820px;margin:0 auto 16px;display:flex;justify-content:space-between;align-items:center;gap:12px}
.bar button,.bar a{padding:10px 16px;border-radius:999px;font-size:13px;font-weight:700;cursor:pointer;text-decoration:none}
.bar button{background:#141518;color:#fff;border:0}
.bar a{background:#fff;color:#141518;border:1px solid #d6d3cd}
.cert-frame{max-width:820px;margin:0 auto;background:#fff;padding:48px 54px;border:6px double #8c6d32;text-align:center;box-shadow:0 18px 40px rgba(0,0,0,.08)}
.letter-frame{max-width:820px;margin:0 auto;background:#fff;padding:44px 48px;border:1px solid #d6d3cd;box-shadow:0 18px 40px rgba(0,0,0,.06)}
.letter-head{text-align:center;border-bottom:2px solid #141518;padding-bottom:16px;margin-bottom:20px}
.kicker{font-size:11px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:#8c6d32;margin-bottom:8px}
h1{font-family:'Fraunces',Georgia,serif;font-size:40px;font-weight:600;margin:8px 0 14px;line-height:1.1}
.lead{font-size:15px;color:#555;margin:10px 0 8px}
.recipient{font-family:'Fraunces',Georgia,serif;font-style:italic;font-size:36px;color:#141518;border-bottom:1.5px solid #d4a853;display:inline-block;padding:4px 28px 8px;margin:8px 0 18px}
.body-copy{font-size:15.5px;line-height:1.7;max-width:600px;margin:0 auto 22px;color:#2b2b2b}
.verse{font-family:'Fraunces',Georgia,serif;font-style:italic;font-size:16px;color:#444;max-width:560px;margin:0 auto 38px;line-height:1.55}
.verse span{display:block;font-style:normal;font-family:'Plus Jakarta Sans',sans-serif;font-size:12px;font-weight:700;color:#8c6d32;margin-top:6px}
.sig-row{display:grid;grid-template-columns:1fr 1fr;gap:48px;margin-top:36px;text-align:center}
.sig-line{border-bottom:1.5px solid #141518;height:36px;margin-bottom:8px}
.sig-row strong{display:block;font-size:14px}
.sig-row span{font-size:12px;color:#666}
.two-col{display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:16px}
.prog-list{padding-left:20px;line-height:1.85;font-size:14px}
.guide-block{margin-bottom:18px;padding-bottom:14px;border-bottom:1px solid #ece8e1}
.guide-block h3{margin:0 0 8px;font-family:'Fraunces',Georgia,serif;font-size:19px}
.guide-block ul{margin:0;padding-left:20px;line-height:1.65;font-size:14px}
.kpi-row{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin:18px 0}
.kpi{border:1px solid #d6d3cd;border-radius:10px;padding:12px 14px;text-align:center}
.kpi span{display:block;font-size:11px;text-transform:uppercase;letter-spacing:.1em;color:#666}
.kpi strong{display:block;font-size:20px;margin-top:4px}
.fin-tbl{width:100%;border-collapse:collapse;font-size:13px;margin-top:14px}
.fin-tbl th,.fin-tbl td{border-bottom:1px solid #e5e2dc;padding:8px 6px;text-align:left}
.fin-tbl th{font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:#555}
@media print{body{background:#fff;padding:0}.bar{display:none}.cert-frame,.letter-frame{box-shadow:none;max-width:none}}
@media(max-width:640px){.sig-row,.two-col,.kpi-row{grid-template-columns:1fr}.cert-frame,.letter-frame{padding:24px 20px}}
</style>
</head>
<body>
<div class="bar">
  <a href="/manage/${escapeHtml(church.slug)}">&larr; Back to Pastor &amp; Staff App</a>
  <button onclick="window.print()">Print / Save A4 PDF</button>
</div>
${bodyHtml}
</body>
</html>`;
}
