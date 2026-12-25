#!/usr/bin/env node
/**
 * OpenChurch Africa — $0 Free Top 500 Highest-Benefit Church Leads Finder
 * Uses OpenStreetMap Overpass API (bounding-box queries across 12 English-speaking African cities).
 * Strictly filters for Christian churches WITHOUT a website, deduplicates, and scores by community benefit.
 *
 * Outputs:
 *   - data/top-500-africa-church-leads.json
 *   - data/top-500-africa-church-leads.csv
 *   - data/top-500-summary.json
 */

import fs from 'node:fs';
import path from 'node:path';

// 12 high-impact English-speaking African regional cities (south, west, north, east)
const CITIES = [
  { city: 'Nakuru', country: 'Kenya', bbox: [-0.36, 35.98, -0.22, 36.15] },
  { city: 'Kisumu', country: 'Kenya', bbox: [-0.16, 34.68, -0.02, 34.84] },
  { city: 'Eldoret', country: 'Kenya', bbox: [0.44, 35.20, 0.59, 35.35] },
  { city: 'Thika', country: 'Kenya', bbox: [-1.10, 37.00, -0.98, 37.14] },
  { city: 'Mombasa', country: 'Kenya', bbox: [-4.12, 39.58, -3.96, 39.74] },
  { city: 'Kampala', country: 'Uganda', bbox: [0.24, 32.50, 0.39, 32.66] },
  { city: 'Jinja', country: 'Uganda', bbox: [0.39, 33.15, 0.49, 33.27] },
  { city: 'Kumasi', country: 'Ghana', bbox: [6.62, -1.70, 6.76, -1.54] },
  { city: 'Accra', country: 'Ghana', bbox: [5.52, -0.28, 5.66, -0.10] },
  { city: 'Lusaka', country: 'Zambia', bbox: [-15.48, 28.22, -15.34, 28.40] },
  { city: 'Lilongwe', country: 'Malawi', bbox: [-14.04, 33.70, -13.90, 33.86] },
  { city: 'Bulawayo', country: 'Zimbabwe', bbox: [-20.24, 28.50, -20.08, 28.66] }
];

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter'
];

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
  if (d) {
    return d
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (ch) => ch.toUpperCase());
  }
  const n = name.toLowerCase();
  if (n.includes('catholic') || n.includes('st.') || n.includes('saint ')) return 'Catholic';
  if (n.includes('anglican') || n.includes('ack ')) return 'Anglican';
  if (n.includes('adventist') || n.includes('sda')) return 'Seventh-Day Adventist';
  if (n.includes('pentecostal') || n.includes('pag ') || n.includes('assemblies of god') || n.includes('kag ')) return 'Pentecostal';
  if (n.includes('baptist')) return 'Baptist';
  if (n.includes('methodist')) return 'Methodist';
  if (n.includes('presbyterian') || n.includes('pcea')) return 'Presbyterian';
  if (n.includes('aic ') || n.includes('africa inland')) return 'Africa Inland Church';
  if (n.includes('lutheran')) return 'Lutheran';
  return 'Community Church';
}

function computeBenefitScore(lead) {
  let score = 40; // Base score for verified Christian church with ZERO website
  if (lead.phone) score += 30; // Immediately WhatsApp-handover ready!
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

  for (const c of CITIES) {
    try {
      const elements = await queryOverpassCity(c);
      totalRaw += elements.length;
      let added = 0;
      for (const el of elements) {
        const t = el.tags || {};
        const name = String(t.name || '').trim();
        if (!name || name.length < 4) continue;
        // Skip generic placeholders
        if (/^(church|chapel|cathedral|parish)$/i.test(name)) continue;
        // Strictly skip churches that already have a real website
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
        const mapsUrl = lat && lon
          ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name}, ${c.city}, ${c.country}`)}`
          : '';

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
      console.log(`${c.city}, ${c.country}: ${elements.length} raw -> ${added} website-free churches`);
    } catch (err) {
      console.error(`Failed ${c.city}: ${err.message}`);
    }
    // Polite pause for Overpass API
    await new Promise((r) => setTimeout(r, 1200));
  }

  // Sort by highest benefit score (phone-verified first!), then city balance
  allLeads.sort((a, b) =>
    b.benefit_score - a.benefit_score ||
    (b.phone ? 1 : 0) - (a.phone ? 1 : 0) ||
    a.country.localeCompare(b.country) ||
    a.city.localeCompare(b.city) ||
    a.name.localeCompare(b.name)
  );

  // Pick a balanced Top 500: take ALL phone-verified leads first, then fill evenly across all 12 cities
  const withPhone = allLeads.filter((l) => l.phone);
  const withoutPhone = allLeads.filter((l) => !l.phone);
  const picked = [...withPhone];

  if (picked.length < 500) {
    // Round-robin across cities so every country/city gets fair representation
    const buckets = new Map();
    for (const l of withoutPhone) {
      const k = `${l.city}, ${l.country}`;
      if (!buckets.has(k)) buckets.set(k, []);
      buckets.get(k).push(l);
    }
    const keys = Array.from(buckets.keys());
    let progress = true;
    while (picked.length < 500 && progress) {
      progress = false;
      for (const k of keys) {
        if (picked.length >= 500) break;
        const arr = buckets.get(k);
        if (arr && arr.length > 0) {
          picked.push(arr.shift());
          progress = true;
        }
      }
    }
  }

  const top500 = picked.slice(0, 500).map((l, idx) => ({ rank: idx + 1, ...l }));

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
    ...top500.map((l) => headers.map((h) => csvCell(l[h])).join(','))
  ];
  fs.writeFileSync(path.join(outDir, 'top-500-africa-church-leads.csv'), `${csvLines.join('\n')}\n`, 'utf8');

  const byCountry = {};
  const byCity = {};
  let phoneCount = 0;
  let noWebCount = 0;
  let socialOnlyCount = 0;
  for (const l of top500) {
    byCountry[l.country] = (byCountry[l.country] || 0) + 1;
    const ck = `${l.city}, ${l.country}`;
    byCity[ck] = (byCity[ck] || 0) + 1;
    if (l.phone) phoneCount++;
    if (l.website_status === 'NO_WEBSITE') noWebCount++;
    else socialOnlyCount++;
  }

  const summary = {
    generated_at: new Date().toISOString(),
    source: 'OpenStreetMap Overpass API ($0 free public data)',
    total_raw_churches_scanned: totalRaw,
    total_unique_website_free_found: allLeads.length,
    top_exported: top500.length,
    with_verified_phone_in_top_500: phoneCount,
    no_website_count: noWebCount,
    social_only_count: socialOnlyCount,
    by_country: byCountry,
    by_city: byCity,
    top_15_preview: top500.slice(0, 15).map((l) => ({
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

  fs.writeFileSync(path.join(outDir, 'top-500-summary.json'), JSON.stringify(summary, null, 2), 'utf8');
  console.log('\n=== TOP 500 SUMMARY ===\n' + JSON.stringify(summary, null, 2));
}

main().catch((err) => {
  console.error('OSM discovery failed:', err);
  process.exit(1);
});
