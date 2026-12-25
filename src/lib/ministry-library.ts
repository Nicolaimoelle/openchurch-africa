import type { ChurchRecord } from '../types';
import { escapeHtml } from './lite-detect';

const SUNDAY_SCHOOL_LESSONS = [
  { week: 1, title: 'God Made Everything Good', verse: 'Genesis 1:1', story: 'God spoke light, sky, rivers, trees, animals, and every child into existence with love and purpose.', q: 'What is one part of God’s creation you are thankful for today?' },
  { week: 2, title: 'Noah Listens & Builds', verse: 'Genesis 6:22', story: 'Even when neighbours laughed, Noah trusted God’s word and built the ark that saved his family.', q: 'When is it hard to do the right thing even when others laugh?' },
  { week: 3, title: 'Young David & Goliath', verse: '1 Samuel 17:47', story: 'David was the youngest shepherd boy, yet with faith in God he stood up to a giant everyone feared.', q: 'What big problem can we pray about together right now?' },
  { week: 4, title: 'Daniel Prays Three Times a Day', verse: 'Daniel 6:10', story: 'Daniel kept praying faithfully every day, and God shut the mouths of the lions to protect him.', q: 'What time each day can you talk to God?' },
  { week: 5, title: 'Jesus Calms the Storm', verse: 'Mark 4:39', story: 'When huge waves scared the disciples in the boat, Jesus spoke "Peace, be still" and the sea became calm.', q: 'How does Jesus help us when we feel afraid?' },
  { week: 6, title: 'A Boy Shares Five Loaves & Two Fish', verse: 'John 6:9', story: 'One child offered his small lunch, and Jesus multiplied it to feed over five thousand hungry people.', q: 'What small gift or kindness can you share this week?' },
  { week: 7, title: 'The Good Samaritan Neighbour', verse: 'Luke 10:37', story: 'A stranger stopped to care for a hurt traveller when others walked past, showing true neighbourly love.', q: 'Who in our school or village needs kindness this week?' },
  { week: 8, title: 'The Lost Sheep Found', verse: 'Luke 15:6', story: 'The Good Shepherd leaves ninety-nine sheep to search for one lost lamb and rejoices when it is safe.', q: 'Why does every single person matter so much to God?' }
];

const NEW_BELIEVER_COURSE = [
  { week: 1, title: 'Knowing God’s Love & Grace', verse: 'John 3:16 · Ephesians 2:8–9', summary: 'Salvation is God’s free gift received by faith in Jesus Christ — not earned by perfection.' },
  { week: 2, title: 'How to Pray Daily', verse: 'Matthew 6:9–13 · Philippians 4:6', summary: 'Prayer is honest conversation with your Heavenly Father: Thanksgiving, Listening, Asking, and Interceding.' },
  { week: 3, title: 'Reading the Bible for Yourself', verse: 'Psalm 119:105 · 2 Timothy 3:16', summary: 'Start with the Gospel of John or Mark — ask: What does this show about God? What can I obey today?' },
  { week: 4, title: 'Baptism & Public Confession', verse: 'Romans 6:4 · Matthew 28:19', summary: 'Water baptism declares to your family and community that you belong to Christ and walk in new life.' },
  { week: 5, title: 'The Power of Church Family & Home Cells', verse: 'Hebrews 10:24–25 · Acts 2:42', summary: 'No believer walks alone. Gathering weekly in Sunday worship and neighbourhood fellowship keeps faith strong.' },
  { week: 6, title: 'Forgiveness & Peace at Home', verse: 'Colossians 3:13 · Matthew 5:9', summary: 'Because Christ forgave us, we choose forgiveness, honesty, and respect in our marriages and families.' },
  { week: 7, title: 'Work, Integrity & Generosity', verse: 'Colossians 3:23 · 2 Corinthians 9:7', summary: 'Serving faithfully in your job, studies, or farm honours God and blesses the wider community.' },
  { week: 8, title: 'Sharing Hope with Neighbours', verse: '1 Peter 3:15 · Acts 1:8', summary: 'Your clearest testimony is a changed life, a helping hand, and a gentle readiness to share what Jesus has done.' }
];

const CLASSIC_HYMNS = [
  { title: 'Amazing Grace', lyrics: 'Amazing grace, how sweet the sound,\nThat saved a wretch like me.\nI once was lost, but now am found,\nWas blind, but now I see.\n\nThrough many dangers, toils and snares,\nI have already come;\n’Tis grace hath brought me safe thus far,\nAnd grace will lead me home.' },
  { title: 'What a Friend We Have in Jesus', lyrics: 'What a friend we have in Jesus,\nAll our sins and griefs to bear!\nWhat a privilege to carry\nEverything to God in prayer!\n\nHave we trials and temptations?\nIs there trouble anywhere?\nWe should never be discouraged;\nTake it to the Lord in prayer.' },
  { title: 'Great Is Thy Faithfulness', lyrics: 'Great is Thy faithfulness, O God my Father,\nThere is no shadow of turning with Thee;\nThou changest not, Thy compassions, they fail not;\nAs Thou hast been Thou forever wilt be.\n\nGreat is Thy faithfulness! Morning by morning new mercies I see.' },
  { title: 'Blessed Assurance', lyrics: 'Blessed assurance, Jesus is mine!\nO what a foretaste of glory divine!\nHeir of salvation, purchase of God,\nBorn of His Spirit, washed in His blood.\n\nThis is my story, this is my song,\nPraising my Saviour all the day long.' }
];

const FASTING_GUIDE = [
  'Day 1–3 · Thanksgiving & Humility (Psalm 100 · 2 Chronicles 7:14) — Thank God for breath, family, and mercy.',
  'Day 4–6 · Family Peace & Marriages (Joshua 24:15) — Pray for healing, patience, and provision in every home.',
  'Day 7–9 · Youth, Students & Children (Proverbs 22:6) — Pray for wisdom, protection, and good mentorship.',
  'Day 10–12 · Healing for the Sick & Comfort for the Bereaved (Psalm 23 · James 5:15).',
  'Day 13–15 · Honest Work, Harvest & Provision (Deuteronomy 28:12 · Philippians 4:19).',
  'Day 16–18 · Our Town, Nation & Leaders (1 Timothy 2:1–2) — Pray for justice, peace, and rain/harvest.',
  'Day 19–21 · Revival, Unity & Reaching Neighbours (Acts 1:8 · Matthew 5:14–16).'
];

/**
 * Offline-Ready Ministry Resource Hub (/c/:slug/resources) — #48, #50, #51, #52, #53
 */
export function renderMinistryLibraryHtml(
  church: ChurchRecord,
  customHymns: Array<{ title: string; language: string; lyrics: string }> = []
): string {
  const allHymns = [
    ...customHymns.map((h) => ({ title: `${h.title} (${h.language})`, lyrics: h.lyrics })),
    ...CLASSIC_HYMNS
  ];

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Bible, Hymns &amp; Sunday School — ${escapeHtml(church.name)}</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23141311'/%3E%3Cpath d='M16 6v20M10 12h12' stroke='%23d4a853' stroke-width='2.6' stroke-linecap='round'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}
body{margin:0;font-family:'Plus Jakarta Sans',system-ui,sans-serif;background:#f6f4f0;color:#18191c;line-height:1.65}
body.large-text{font-size:19px}
.top{background:#141518;color:#fff;padding:24px 20px}
.top-in{max-width:960px;margin:0 auto;display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap}
.top h1{margin:4px 0 0;font-family:'Fraunces',Georgia,serif;font-size:28px;font-weight:500}
.top a,.top button{padding:8px 14px;border-radius:999px;font-size:12.5px;font-weight:700;text-decoration:none;cursor:pointer;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.08);color:#fff}
.wrap{max-width:960px;margin:0 auto;padding:28px 20px 64px}
.tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:20px}
.tab{padding:10px 16px;border-radius:999px;border:1px solid #d6d3cd;background:#fff;font-weight:700;font-size:13px;cursor:pointer}
.tab.active{background:#141518;color:#f0c497;border-color:#141518}
.pane{display:none}
.pane.active{display:block}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:14px}
.card{background:#fff;border:1px solid rgba(24,25,28,.1);border-radius:16px;padding:18px 20px}
.card h3{margin:0 0 6px;font-family:'Fraunces',Georgia,serif;font-size:20px;font-weight:500}
.tag{display:inline-block;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#8c6d32;margin-bottom:6px}
.lyrics{white-space:pre-line;font-family:'Fraunces',Georgia,serif;font-size:16px;line-height:1.7;color:#222}
@media print{.top button,.tabs{display:none}body{background:#fff}.card{break-inside:avoid;border:1px solid #000}}
</style>
</head>
<body>
<header class="top">
  <div class="top-in">
    <div>
      <div style="font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#f0c497">${escapeHtml(church.name)} · Free Offline-Ready Library</div>
      <h1>Hymns, Sunday School &amp; Discipleship</h1>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button type="button" onclick="document.body.classList.toggle('large-text')">A+ Large Print</button>
      <button type="button" onclick="window.print()">Print A4</button>
      <a href="/c/${escapeHtml(church.slug)}">&larr; Back to Church</a>
    </div>
  </div>
</header>

<main class="wrap">
  <div class="tabs">
    <button class="tab active" data-t="hymns">Hymns &amp; Choruses (${allHymns.length})</button>
    <button class="tab" data-t="sunday-school">Sunday School Lessons</button>
    <button class="tab" data-t="foundations">New Believer 8-Week Course</button>
    <button class="tab" data-t="fasting">21-Day Fasting &amp; Prayer Guide</button>
  </div>

  <section id="pane-hymns" class="pane active">
    <div class="grid">
      ${allHymns
        .map(
          (h) => `<article class="card"><span class="tag">Worship Lyrics</span><h3>${escapeHtml(h.title)}</h3><div class="lyrics">${escapeHtml(h.lyrics)}</div></article>`
        )
        .join('')}
    </div>
  </section>

  <section id="pane-sunday-school" class="pane">
    <div class="grid">
      ${SUNDAY_SCHOOL_LESSONS.map(
        (l) => `<article class="card"><span class="tag">Lesson ${l.week} · ${escapeHtml(l.verse)}</span><h3>${escapeHtml(l.title)}</h3><p>${escapeHtml(l.story)}</p><p style="font-size:13.5px;color:#555"><strong>Ask Children:</strong> ${escapeHtml(l.q)}</p></article>`
      ).join('')}
    </div>
  </section>

  <section id="pane-foundations" class="pane">
    <div class="grid">
      ${NEW_BELIEVER_COURSE.map(
        (c) => `<article class="card"><span class="tag">Week ${c.week} · ${escapeHtml(c.verse)}</span><h3>${escapeHtml(c.title)}</h3><p>${escapeHtml(c.summary)}</p></article>`
      ).join('')}
    </div>
  </section>

  <section id="pane-fasting" class="pane">
    <div class="card">
      <span class="tag">21-Day Prayer &amp; Fasting Guide</span>
      <h3>Seeking God Together</h3>
      <ul style="padding-left:20px;line-height:1.9">
        ${FASTING_GUIDE.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}
      </ul>
    </div>
  </section>
</main>
<script>
document.querySelectorAll('.tab').forEach(function(b){
  b.addEventListener('click',function(){
    document.querySelectorAll('.tab').forEach(function(x){x.classList.remove('active')});
    document.querySelectorAll('.pane').forEach(function(p){p.classList.remove('active')});
    b.classList.add('active');
    var target=document.getElementById('pane-'+b.getAttribute('data-t'));
    if(target)target.classList.add('active');
  });
});
</script>
</body>
</html>`;
}
