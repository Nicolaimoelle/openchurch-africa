#!/usr/bin/env node
/**
 * OpenChurch Africa — Top 500 Highest-Benefit Church Leads Finder (Apify Google Maps)
 *
 * Searches high-density English-speaking African regional cities for active Christian churches
 * that have NO real website (or social-only), a verified phone number, and high community benefit.
 *
 * Outputs:
 *   - data/top-500-africa-church-leads.json
 *   - data/top-500-africa-church-leads.csv
 *   - data/top-500-summary.json
 */

import fs from 'node:fs';
import path from 'node:path';

const APIFY_TOKEN = process.env.APIFY_TOKEN;
if (!APIFY_TOKEN) {
  console.error('Missing APIFY_TOKEN environment variable.');
  process.exit(1);
}

// 10 high-impact English-speaking regional African cities (strong WhatsApp + Mobile Money + Nokia/Smartphone mix)
const TARGET_CITIES = [
  { city: 'Nakuru', country: 'Kenya', maxPlaces: 120 },
  { city: 'Kisumu', country: 'Kenya', maxPlaces: 120 },
  { city: 'Eldoret', country: 'Kenya', maxPlaces: 120 },
  { city: 'Thika', country: 'Kenya', maxPlaces: 100 },
  { city: 'Kampala', country: 'Uganda', maxPlaces: 140 },
  { city: 'Jinja', country: 'Uganda', maxPlaces: 100 },
  { city: 'Kumasi', country: 'Ghana', maxPlaces: 140 },
  { city: 'Cape Coast', country: 'Ghana', maxPlaces: 100 },
  { city: 'Lusaka', country: 'Zambia', maxPlaces: 140 },
  { city: 'Lilongwe', country: 'Malawi', maxPlaces: 120 }
];

const SOCIAL_ONLY_HOSTS = [
  'facebook.com',
  'fb.com',
  'fb.me',
  'm.facebook.com',
  'instagram.com',
  'wa.me',
  'whatsapp.com',
  'youtube.com',
  'youtu.be',
  'tiktok.com',
  'twitter.com',
  'x.com',
  'linktr.ee'
];

function classifyWebsite(rawUrl) {
  const u = String(rawUrl || '').trim();
  if (!u) return 'NO_WEBSITE';
  try {
    const host = new URL(u.startsWith('http') ? u : `https://${u}`).hostname.toLowerCase().replace(/^www\./, '');
    if (SOCIAL_ONLY_HOSTS.some((h) => host === h || host.endsWith(`.${h}`))) {
      return 'SOCIAL_ONLY';
    }
    return 'HAS_WEBSITE';
  } catch {
    return 'NO_WEBSITE';
  }
}

function isChristianChurch(item) {
  const title = String(item.title || '').toLowerCase();
  const cat = String(item.categoryName || '').toLowerCase();
  const cats = Array.isArray(item.categories) ? item.categories.join(' ').toLowerCase() : '';
  const hay = `${title} ${cat} ${cats}`;
  if (/(mosque|masjid|islamic|hindu|temple|gurdwara|sikh|synagogue|buddhist|shrine|cemetery|funeral home|hotel|school|college|hospital)/i.test(hay) && !/church|chapel|cathedral|parish|fellowship|ministries|tabernacle|assembly|baptist|methodist|anglican|catholic|pentecostal|presbyterian|lutheran|adventist/i.test(title)) {
    return false;
  }
  return /(church|chapel|cathedral|parish|fellowship|ministries|gospel|tabernacle|assembly|baptist|methodist|anglican|catholic|pentecostal|presbyterian|lutheran|adventist|christian|worship)/i.test(hay);
}

function computeBenefitScore(lead) {
  let score = 0;
  // 1. No website at all gets top priority; social-only is second
  if (lead.website_status === 'NO_WEBSITE') score += 40;
  else if (lead.website_status === 'SOCIAL_ONLY') score += 28;

  // 2. Reachable pastor phone number is essential for WhatsApp handover
  if (lead.phone) score += 25;

  // 3. Active congregation sweet spot (real community, not abandoned, not a mega-church with an IT team)
  const r = lead.reviews_count || 0;
  if (r >= 5 && r <= 60) score += 20; // prime community church needing visibility + 5-star review engine
  else if (r >= 1 && r < 5) score += 16; // underserved on Google Reviews!
  else if (r > 60 && r <= 200) score += 12;
  else if (r > 200) score += 6;
  else score += 8;

  // 4. Good community reputation (4.0+ rating)
  if ((lead.rating || 0) >= 4.2) score += 8;
  else if ((lead.rating || 0) >= 3.5) score += 5;

  // 5. Clear local address / directions available for Old Nokia users
  if (lead.address && lead.address.length >= 10) score += 7;

  return score;
}

function csvCell(v) {
  const s = String(v ?? '').replace(/\r?\n/g, ' ').trim();
  if (/[",]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

async function runApifyCityBatch(citiesBatch) {
  // Use compass/crawler-google-places synchronously or start+poll
  const startUrl = 'https://api.apify.com/v2/acts/compass~crawler-google-places/runs?waitForFinish=120';
  const searchStrings = citiesBatch.map((c) => `church in ${c.city}, ${c.country}`);
  const maxCrawledPlacesPerSearch = Math.max(...citiesBatch.map((c) => c.maxPlaces));

  const payload = {
    searchStringsArray: searchStrings,
    maxCrawledPlacesPerSearch,
    language: 'en',
    deeperCityScrape: false,
    skipClosedPlaces: true,
    scrapePlaceDetailPage: false,
    includeWebResults: false
  };

  console.log(`Starting Apify run for: ${searchStrings.join(' | ')} (max ${maxCrawledPlacesPerSearch}/city)...`);
  const startRes = await fetch(startUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${APIFY_TOKEN}`
    },
    body: JSON.stringify(payload)
  });

  if (!startRes.ok) {
    const errText = await startRes.text();
    throw new Error(`Apify start HTTP ${startRes.status}: ${errText.slice(0, 400)}`);
  }

  let run = (await startRes.json()).data;
  const runId = run.id;
  console.log(`Run ${runId} initial status: ${run.status}`);

  // Poll until SUCCEEDED (up to 4 minutes)
  const deadline = Date.now() + 240_000;
  while (['READY', 'RUNNING'].includes(run.status) && Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 6000));
    const pollRes = await fetch(`https://api.apify.com/v2/actor-runs/${runId}`, {
      headers: { Authorization: `Bearer ${APIFY_TOKEN}` }
    });
    if (!pollRes.ok) throw new Error(`Poll HTTP ${pollRes.status}`);
    run = (await pollRes.json()).data;
    console.log(`Run ${runId} status: ${run.status}`);
  }

  if (run.status !== 'SUCCEEDED') {
    throw new Error(`Apify run ${runId} ended with status: ${run.status}`);
  }

  const datasetId = run.defaultDatasetId;
  const itemsRes = await fetch(
    `https://api.apify.com/v2/datasets/${datasetId}/items?format=json&clean=true&limit=2000`,
    { headers: { Authorization: `Bearer ${APIFY_TOKEN}` } }
  );
  if (!itemsRes.ok) throw new Error(`Dataset HTTP ${itemsRes.status}`);
  const items = await itemsRes.json();
  console.log(`Fetched ${items.length} raw places from dataset ${datasetId}`);
  return items;
}

async function main() {
  // Run in 2 batches of 5 cities in parallel for speed
  const batch1 = TARGET_CITIES.slice(0, 5);
  const batch2 = TARGET_CITIES.slice(5);

  const [raw1, raw2] = await Promise.all([
    runApifyCityBatch(batch1),
    runApifyCityBatch(batch2)
  ]);

  const allRaw = [...raw1, ...raw2];
  console.log(`Total raw places fetched across 10 cities: ${allRaw.length}`);

  const seen = new Set();
  const qualified = [];

  for (const item of allRaw) {
    if (!item || item.permanentlyClosed) continue;
    const name = String(item.title || '').trim();
    if (!name) continue;
    if (!isChristianChurch(item)) continue;

    const webStatus = classifyWebsite(item.website);
    if (webStatus === 'HAS_WEBSITE') continue; // Strictly website-free or social-only

    const phone = String(item.phone || item.phoneUnformatted || '').trim();
    if (!phone) continue; // Must have a reachable phone/WhatsApp number for Pastor handover

    const city = String(item.city || '').trim() ||
      (String(item.searchString || '').replace(/^church in\s+/i, '').split(',')[0] || '').trim();
    const country = String(item.countryCode || '').trim() === 'KE' ? 'Kenya'
      : String(item.countryCode || '').trim() === 'UG' ? 'Uganda'
      : String(item.countryCode || '').trim() === 'GH' ? 'Ghana'
      : String(item.countryCode || '').trim() === 'ZM' ? 'Zambia'
      : String(item.countryCode || '').trim() === 'MW' ? 'Malawi'
      : (String(item.searchString || '').split(',')[1] || '').trim() || 'Africa';

    const dedupeKey = `${name.toLowerCase().replace(/[^a-z0-9]/g, '')}|${city.toLowerCase()}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    const lead = {
      name,
      category: String(item.categoryName || 'Church').trim(),
      country,
      city,
      address: String(item.address || item.street || `${city}, ${country}`).trim(),
      phone,
      website_status: webStatus,
      existing_url: webStatus === 'SOCIAL_ONLY' ? String(item.website || '').trim() : '',
      rating: typeof item.totalScore === 'number' ? item.totalScore : 0,
      reviews_count: typeof item.reviewsCount === 'number' ? item.reviewsCount : 0,
      google_maps_url: String(item.url || '').trim(),
      place_id: String(item.placeId || '').trim()
    };

    lead.benefit_score = computeBenefitScore(lead);
    qualified.push(lead);
  }

  // Sort by highest community benefit score, then review count (active community), then rating
  qualified.sort((a, b) =>
    b.benefit_score - a.benefit_score ||
    b.reviews_count - a.reviews_count ||
    b.rating - a.rating
  );

  const top500 = qualified.slice(0, 500).map((l, idx) => ({ rank: idx + 1, ...l }));

  const outDir = path.resolve('data');
  fs.mkdirSync(outDir, { recursive: true });

  fs.writeFileSync(
    path.join(outDir, 'top-500-africa-church-leads.json'),
    JSON.stringify(top500, null, 2),
    'utf8'
  );

  const headers = [
    'rank',
    'benefit_score',
    'name',
    'category',
    'country',
    'city',
    'address',
    'phone',
    'website_status',
    'existing_url',
    'rating',
    'reviews_count',
    'google_maps_url'
  ];
  const csvLines = [
    headers.join(','),
    ...top500.map((l) => headers.map((h) => csvCell(l[h])).join(','))
  ];
  fs.writeFileSync(path.join(outDir, 'top-500-africa-church-leads.csv'), `${csvLines.join('\n')}\n`, 'utf8');

  // Breakdown summary
  const byCountry = {};
  const byCity = {};
  let noWebCount = 0;
  let socialOnlyCount = 0;
  let under10Reviews = 0;
  for (const l of top500) {
    byCountry[l.country] = (byCountry[l.country] || 0) + 1;
    const ck = `${l.city}, ${l.country}`;
    byCity[ck] = (byCity[ck] || 0) + 1;
    if (l.website_status === 'NO_WEBSITE') noWebCount++;
    else socialOnlyCount++;
    if (l.reviews_count < 10) under10Reviews++;
  }

  const summary = {
    generated_at: new Date().toISOString(),
    raw_places_scanned: allRaw.length,
    total_qualified_phone_verified_no_website: qualified.length,
    top_exported: top500.length,
    no_website_count: noWebCount,
    social_only_count: socialOnlyCount,
    under_10_google_reviews_count: under10Reviews,
    by_country: byCountry,
    by_city: byCity,
    top_15_preview: top500.slice(0, 15).map((l) => ({
      rank: l.rank,
      score: l.benefit_score,
      name: l.name,
      city: l.city,
      country: l.country,
      phone: l.phone,
      reviews: l.reviews_count,
      rating: l.rating,
      status: l.website_status
    }))
  };

  fs.writeFileSync(path.join(outDir, 'top-500-summary.json'), JSON.stringify(summary, null, 2), 'utf8');
  console.log('SUMMARY:', JSON.stringify(summary, null, 2));
}

main().catch((err) => {
  console.error('Lead discovery failed:', err);
  process.exit(1);
});
