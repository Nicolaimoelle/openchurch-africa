#!/usr/bin/env node
/**
 * OpenChurch Africa — $0 Free Top 1,000 Highest-Benefit Church Leads Finder
 * Queries OpenStreetMap Overpass API across 26 English-speaking African cities,
 * filters out generic/non-church tags and churches with existing websites,
 * deduplicates, and exports 1,000 scored, denomination- and country-enriched church leads.
 *
 * Outputs:
 *   - data/top-1000-africa-church-leads.json
 *   - data/top-1000-africa-church-leads.csv
 *   - data/top-1000-summary.json
 */

import fs from 'node:fs';
import path from 'node:path';

const TARGET_COUNT = 1000;

const CITIES = [
  // Kenya
  { city: 'Nakuru', country: 'Kenya', bbox: [-0.36, 35.98, -0.22, 36.15] },
  { city: 'Kisumu', country: 'Kenya', bbox: [-0.16, 34.68, -0.02, 34.84] },
  { city: 'Eldoret', country: 'Kenya', bbox: [0.44, 35.20, 0.59, 35.35] },
  { city: 'Thika', country: 'Kenya', bbox: [-1.10, 37.00, -0.98, 37.14] },
  { city: 'Mombasa', country: 'Kenya', bbox: [-4.12, 39.58, -3.96, 39.74] },
  { city: 'Nairobi', country: 'Kenya', bbox: [-1.36, 36.74, -1.22, 36.90] },
  { city: 'Nyeri', country: 'Kenya', bbox: [-0.48, 36.90, -0.37, 37.02] },
  { city: 'Kakamega', country: 'Kenya', bbox: [0.22, 34.70, 0.34, 34.81] },
  // Uganda
  { city: 'Kampala', country: 'Uganda', bbox: [0.24, 32.50, 0.39, 32.66] },
  { city: 'Jinja', country: 'Uganda', bbox: [0.39, 33.15, 0.49, 33.27] },
  { city: 'Entebbe', country: 'Uganda', bbox: [0.02, 32.42, 0.12, 32.52] },
  { city: 'Mbarara', country: 'Uganda', bbox: [-0.66, 30.60, -0.55, 30.72] },
  // Ghana
  { city: 'Accra', country: 'Ghana', bbox: [5.52, -0.28, 5.66, -0.10] },
  { city: 'Kumasi', country: 'Ghana', bbox: [6.62, -1.70, 6.76, -1.54] },
  { city: 'Takoradi', country: 'Ghana', bbox: [4.86, -1.82, 4.96, -1.68] },
  // Zambia
  { city: 'Lusaka', country: 'Zambia', bbox: [-15.48, 28.22, -15.34, 28.40] },
  { city: 'Ndola', country: 'Zambia', bbox: [-13.04, 28.56, -12.90, 28.70] },
  // Malawi
  { city: 'Lilongwe', country: 'Malawi', bbox: [-14.04, 33.70, -13.90, 33.86] },
  { city: 'Blantyre', country: 'Malawi', bbox: [-15.86, 34.95, -15.72, 35.09] },
  // Zimbabwe
  { city: 'Bulawayo', country: 'Zimbabwe', bbox: [-20.24, 28.50, -20.08, 28.66] },
  { city: 'Harare', country: 'Zimbabwe', bbox: [-17.90, 30.96, -17.74, 31.14] },
  // Nigeria
  { city: 'Ibadan', country: 'Nigeria', bbox: [7.30, 3.82, 7.46, 3.98] },
  { city: 'Enugu', country: 'Nigeria', bbox: [6.38, 7.44, 6.52, 7.58] },
  // Tanzania
  { city: 'Arusha', country: 'Tanzania', bbox: [-3.43, 36.62, -3.32, 36.75] },
  // Botswana & Namibia
  { city: 'Gaborone', country: 'Botswana', bbox: [-24.72, 25.86, -24.58, 25.98] },
  { city: 'Windhoek', country: 'Namibia', bbox: [-22.64, 17.02, -22.50, 17.14] }
];

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter'
];

const JUNK_NAME_RE =
  /^(church|chapel|cathedral|parish|residence|house|home|office|shop|store|school|college|hospital|clinic|hotel|lodge|hostel|apartment|building|hall|gate|mosque|masjid|temple|synagogue|cemetery|graveyard|unnamed|unknown|test)$/i;

function isRealChurchName(name) {
  if (!name || name.length < 4) return false;
  if (JUNK_NAME_RE.test(name)) return false;
  if (/^\d+$/.test(name)) return false;
  if (/\b(mosque|masjid|islamic|hindu temple|gurdwara|synagogue|residence|guest house|supermarket|pharmacy)\b/i.test(name)) {
    return false;
  }
  return true;
}

async function queryOverpassCity(c) {
  const [s, w, n, e] = c.bbox;
  const query = `[out:json][timeout:35];
(
  node["amenity"="place_of_worship"]["religion"="christian"](${s},${w},${n},${e});
  way["amenity"="place_of_worship"]["religion"="christian"](${s},${w},${n},${e});
  node["building"="church"](${s},${w},${n},${e});
  way["building"="church"](${s},${w},${n},${e});
);
out center tags;`;

  let lastErr;
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        signal: AbortSignal.timeout(20000),
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'OpenChurchAfrica/1.0 (free community church websites)'
        },
        body: `data=${encodeURIComponent(query)}`
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      return data.elements || [];
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr;
}

function cleanDenomination(raw, name) {
  const d = String(raw || '').trim();
  if (d && !/^christian$/i.test(d)) {
    return d
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (ch) => ch.toUpperCase());
  }
  const n = name.toLowerCase();
  if (n.includes('catholic') || n.includes('st.') || n.includes('saint ') || n.includes('parish')) return 'Catholic';
  if (n.includes('anglican') || n.includes('ack ') || n.includes('church of uganda') || n.includes('c.o.u')) return 'Anglican';
  if (n.includes('adventist') || n.includes('sda')) return 'Seventh-Day Adventist';
  if (
    n.includes('pentecostal') ||
    n.includes('pag ') ||
    n.includes('assemblies of god') ||
    n.includes('kag ') ||
    n.includes('redeemed') ||
    n.includes('winners') ||
    n.includes('deliverance') ||
    n.includes('miracle') ||
    n.includes('charismatic') ||
    n.includes('full gospel')
  ) {
    return 'Pentecostal';
  }
  if (n.includes('baptist')) return 'Baptist';
  if (n.includes('methodist')) return 'Methodist';
  if (n.includes('presbyterian') || n.includes('pcea') || n.includes('ccap')) return 'Presbyterian';
  if (n.includes('aic ') || n.includes('africa inland')) return 'Africa Inland Church';
  if (n.includes('lutheran')) return 'Lutheran';
  if (n.includes('salvation army')) return 'Salvation Army';
  return 'Community Church';
}

function computeBenefitScore(lead) {
  let score = 40;
  if (lead.phone) score += 30;
  if (lead.email) score += 10;
  if (lead.address && lead.address !== `${lead.city}, ${lead.country}`) score += 10;
  if (lead.denomination && lead.denomination !== 'Community Church') score += 5;
  if (lead.opening_hours) score += 5;
  return score;
}

function csvCell(v) {
  const s = String(v ?? '').replace(/\r?\n/g, ' ').trim();
  if (/[",]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

async function main() {
  const allLeads = [];
  const seen = new Set();
  let totalRaw = 0;

  // Seed with any already-discovered clean leads from data/top-500-africa-church-leads.json
  const prevPath = path.resolve('data', 'top-500-africa-church-leads.json');
  if (fs.existsSync(prevPath)) {
    try {
      const prev = JSON.parse(fs.readFileSync(prevPath, 'utf8'));
      for (const l of prev) {
        if (!isRealChurchName(l.name)) continue;
        const dedupeKey = `${String(l.name).toLowerCase().replace(/[^a-z0-9]/g, '')}|${String(l.city).toLowerCase()}`;
        if (seen.has(dedupeKey)) continue;
        seen.add(dedupeKey);
        const { rank: _r, ...rest } = l;
        rest.denomination = cleanDenomination(rest.denomination, rest.name);
        rest.benefit_score = computeBenefitScore(rest);
        allLeads.push(rest);
      }
      console.log(`Loaded ${allLeads.length} clean baseline leads from top-500.`);
    } catch (err) {
      console.warn('Could not load baseline top-500:', err.message);
    }
  }

  const newCitiesFirst = [
    { city: 'Nairobi', country: 'Kenya', bbox: [-1.36, 36.74, -1.22, 36.90] },
    { city: 'Harare', country: 'Zimbabwe', bbox: [-17.90, 30.96, -17.74, 31.14] },
    { city: 'Accra', country: 'Ghana', bbox: [5.52, -0.28, 5.66, -0.10] },
    { city: 'Kumasi', country: 'Ghana', bbox: [6.62, -1.70, 6.76, -1.54] },
    { city: 'Lusaka', country: 'Zambia', bbox: [-15.48, 28.22, -15.34, 28.40] },
    { city: 'Ibadan', country: 'Nigeria', bbox: [7.30, 3.82, 7.46, 3.98] },
    { city: 'Blantyre', country: 'Malawi', bbox: [-15.86, 34.95, -15.72, 35.09] },
    { city: 'Arusha', country: 'Tanzania', bbox: [-3.43, 36.62, -3.32, 36.75] },
    { city: 'Entebbe', country: 'Uganda', bbox: [0.02, 32.42, 0.12, 32.52] },
    { city: 'Mbarara', country: 'Uganda', bbox: [-0.66, 30.60, -0.55, 30.72] },
    { city: 'Nyeri', country: 'Kenya', bbox: [-0.48, 36.90, -0.37, 37.02] },
    { city: 'Kakamega', country: 'Kenya', bbox: [0.22, 34.70, 0.34, 34.81] },
    { city: 'Gaborone', country: 'Botswana', bbox: [-24.72, 25.86, -24.58, 25.98] },
    { city: 'Windhoek', country: 'Namibia', bbox: [-22.64, 17.02, -22.50, 17.14] },
    { city: 'Enugu', country: 'Nigeria', bbox: [6.38, 7.44, 6.52, 7.58] },
    { city: 'Ndola', country: 'Zambia', bbox: [-13.04, 28.56, -12.90, 28.70] }
  ];

  for (const c of newCitiesFirst) {
    if (allLeads.length >= 1300) {
      console.log(`Reached ${allLeads.length} unique website-free churches; stopping early.`);
      break;
    }
    try {
      const elements = await queryOverpassCity(c);
      totalRaw += elements.length;
      let added = 0;
      for (const el of elements) {
        const t = el.tags || {};
        const name = String(t.name || '').trim();
        if (!isRealChurchName(name)) continue;

        const rawWeb = String(t.website || t['contact:website'] || t.url || '').trim();
        let websiteStatus = 'NO_WEBSITE';
        if (rawWeb) {
          if (/(facebook\.com|fb\.me|instagram\.com|wa\.me|youtube\.com)/i.test(rawWeb)) {
            websiteStatus = 'SOCIAL_ONLY';
          } else {
            continue;
          }
        }

        const dedupeKey = `${name.toLowerCase().replace(/[^a-z0-9]/g, '')}|${c.city.toLowerCase()}`;
        if (seen.has(dedupeKey)) continue;
        seen.add(dedupeKey);

        const phone = String(t.phone || t['contact:phone'] || t['contact:whatsapp'] || t['contact:mobile'] || '').trim();
        const email = String(t.email || t['contact:email'] || '').trim();
        const addrParts = [t['addr:street'], t['addr:suburb'] || t['addr:neighbourhood'], t['addr:city'] || c.city, c.country].filter(Boolean);
        const address = addrParts.join(', ');
        const lat = el.lat ?? el.center?.lat ?? '';
        const lon = el.lon ?? el.center?.lon ?? '';
        const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name}, ${c.city}, ${c.country}`)}`;

        const lead = {
          name,
          denomination: cleanDenomination(t.denomination, name),
          country: c.country,
          city: c.city,
          address,
          phone,
          email,
          website_status: websiteStatus,
          existing_url: websiteStatus === 'SOCIAL_ONLY' ? rawWeb : '',
          opening_hours: String(t.opening_hours || '').trim(),
          lat,
          lon,
          google_maps_search_url: mapsUrl,
          osm_id: `${el.type}/${el.id}`
        };
        lead.benefit_score = computeBenefitScore(lead);
        allLeads.push(lead);
        added++;
      }
      console.log(`${c.city}, ${c.country}: ${elements.length} raw -> +${added} new website-free churches (total: ${allLeads.length})`);
    } catch (err) {
      console.error(`Failed ${c.city}: ${err.message}`);
    }
    await new Promise((r) => setTimeout(r, 1100));
  }

  allLeads.sort((a, b) =>
    b.benefit_score - a.benefit_score ||
    (b.phone ? 1 : 0) - (a.phone ? 1 : 0) ||
    a.country.localeCompare(b.country) ||
    a.city.localeCompare(b.city) ||
    a.name.localeCompare(b.name)
  );

  // Pick a balanced Top 1,000: ALL phone-verified leads first, then round-robin across cities
  const withPhone = allLeads.filter((l) => l.phone);
  const withoutPhone = allLeads.filter((l) => !l.phone);
  const picked = [...withPhone];

  if (picked.length < TARGET_COUNT) {
    const buckets = new Map();
    for (const l of withoutPhone) {
      const k = `${l.city}, ${l.country}`;
      if (!buckets.has(k)) buckets.set(k, []);
      buckets.get(k).push(l);
    }
    const keys = Array.from(buckets.keys());
    let progress = true;
    while (picked.length < TARGET_COUNT && progress) {
      progress = false;
      for (const k of keys) {
        if (picked.length >= TARGET_COUNT) break;
        const arr = buckets.get(k);
        if (arr && arr.length > 0) {
          picked.push(arr.shift());
          progress = true;
        }
      }
    }
  }

  const top1000 = picked.slice(0, TARGET_COUNT).map((l, idx) => ({ rank: idx + 1, ...l }));

  const outDir = path.resolve('data');
  fs.mkdirSync(outDir, { recursive: true });

  fs.writeFileSync(
    path.join(outDir, 'top-1000-africa-church-leads.json'),
    JSON.stringify(top1000, null, 2),
    'utf8'
  );

  const headers = [
    'rank',
    'benefit_score',
    'name',
    'denomination',
    'country',
    'city',
    'address',
    'phone',
    'email',
    'website_status',
    'existing_url',
    'opening_hours',
    'google_maps_search_url',
    'osm_id'
  ];
  const csvLines = [
    headers.join(','),
    ...top1000.map((l) => headers.map((h) => csvCell(l[h])).join(','))
  ];
  fs.writeFileSync(path.join(outDir, 'top-1000-africa-church-leads.csv'), `${csvLines.join('\n')}\n`, 'utf8');

  const byCountry = {};
  const byCity = {};
  let phoneCount = 0;
  let noWebCount = 0;
  let socialOnlyCount = 0;
  for (const l of top1000) {
    byCountry[l.country] = (byCountry[l.country] || 0) + 1;
    const ck = `${l.city}, ${l.country}`;
    byCity[ck] = (byCity[ck] || 0) + 1;
    if (l.phone) phoneCount++;
    if (l.website_status === 'NO_WEBSITE') noWebCount++;
    else socialOnlyCount++;
  }

  const summary = {
    generated_at: new Date().toISOString(),
    source: 'OpenStreetMap Overpass API ($0 free public data, 26 English-speaking African cities)',
    total_raw_churches_scanned: totalRaw,
    total_unique_website_free_found: allLeads.length,
    top_exported: top1000.length,
    with_verified_phone_in_top_1000: phoneCount,
    no_website_count: noWebCount,
    social_only_count: socialOnlyCount,
    by_country: byCountry,
    by_city: byCity,
    top_15_preview: top1000.slice(0, 15).map((l) => ({
      rank: l.rank,
      score: l.benefit_score,
      name: l.name,
      denomination: l.denomination,
      city: l.city,
      country: l.country,
      phone: l.phone || '(enrich via Maps)',
      status: l.website_status
    }))
  };

  fs.writeFileSync(path.join(outDir, 'top-1000-summary.json'), JSON.stringify(summary, null, 2), 'utf8');
  console.log('\n=== TOP 1000 SUMMARY ===\n' + JSON.stringify(summary, null, 2));
}

main().catch((err) => {
  console.error('OSM 1000 discovery failed:', err);
  process.exit(1);
});
