#!/usr/bin/env node
/**
 * OpenChurch Africa — Full Nation-by-Nation Website-Free Church Sweeper ($0 Overpass API)
 *
 * Usage:
 *   node scripts/discover-nation.mjs kenya
 *   node scripts/discover-nation.mjs ghana
 *   node scripts/discover-nation.mjs uganda
 *   node scripts/discover-nation.mjs zambia
 *   node scripts/discover-nation.mjs zimbabwe
 *   node scripts/discover-nation.mjs malawi
 *   node scripts/discover-nation.mjs tanzania
 *   node scripts/discover-nation.mjs nigeria
 *   node scripts/discover-nation.mjs botswana
 *   node scripts/discover-nation.mjs namibia
 *
 * Sweeps the ENTIRE nation via geographic tiles (prevents Overpass timeouts),
 * strictly filters out non-churches and churches that already have a real website,
 * deduplicates, scores, and generates:
 *   - data/nation-<slug>-leads.csv
 *   - data/nation-<slug>-summary.json
 *   - data/seed-<slug>.json   (ready for live D1 batch import via /api/admin/import-from-github)
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const NATIONS = {
  kenya: {
    country: 'Kenya',
    greeting: 'Karibu Sana',
    currency: 'KES',
    mm: 'M-Pesa',
    shortCodeBase: 10000,
    // Full Kenya tiled into 8 geographic regions covering all 47 counties
    tiles: [
      { label: 'Nairobi & Kiambu', bbox: [-1.45, 36.60, -0.90, 37.20] },
      { label: 'Central & Mount Kenya', bbox: [-0.90, 36.40, 0.35, 38.10] },
      { label: 'Rift Valley North (Eldoret / Kitale)', bbox: [0.10, 34.70, 1.80, 36.40] },
      { label: 'Rift Valley Central & South (Nakuru / Kericho / Narok)', bbox: [-2.10, 35.10, 0.10, 36.60] },
      { label: 'Western & Nyanza (Kisumu / Kakamega / Kisii)', bbox: [-1.45, 33.90, 1.10, 35.10] },
      { label: 'Coast (Mombasa / Kilifi / Malindi / Kwale)', bbox: [-4.70, 38.40, -1.80, 41.00] },
      { label: 'Eastern & Machakos / Kitui / Makueni', bbox: [-3.10, 37.20, -0.90, 38.80] },
      { label: 'Northern Kenya (Isiolo / Marsabit / Garissa / Turkana)', bbox: [0.35, 34.90, 4.60, 41.80] }
    ]
  },
  ghana: {
    country: 'Ghana',
    greeting: 'Akwaaba',
    currency: 'GHS',
    mm: 'MTN MoMo',
    shortCodeBase: 20000,
    tiles: [
      { label: 'Greater Accra & Tema', bbox: [5.45, -0.45, 5.95, 0.35] },
      { label: 'Ashanti (Kumasi & Region)', bbox: [5.95, -2.20, 7.45, -0.70] },
      { label: 'Central & Western (Cape Coast / Takoradi)', bbox: [4.70, -3.25, 6.20, -0.45] },
      { label: 'Eastern & Volta', bbox: [5.75, -0.70, 7.80, 1.20] },
      { label: 'Brong-Ahafo / Bono', bbox: [6.80, -3.20, 8.60, -0.70] },
      { label: 'Northern, Upper East & Upper West (Tamale / Bolgatanga)', bbox: [8.60, -2.90, 11.20, 0.60] }
    ]
  },
  uganda: {
    country: 'Uganda',
    greeting: 'Tukusanyukidde',
    currency: 'UGX',
    mm: 'MTN MoMo',
    shortCodeBase: 30000,
    tiles: [
      { label: 'Kampala, Wakiso & Entebbe', bbox: [-0.10, 32.30, 0.55, 32.85] },
      { label: 'Central Uganda (Masaka / Mukono / Luwero)', bbox: [-1.00, 31.20, 1.40, 33.10] },
      { label: 'Eastern Uganda (Jinja / Mbale / Soroti)', bbox: [0.10, 33.10, 2.30, 35.00] },
      { label: 'Western Uganda (Mbarara / Fort Portal / Kabale)', bbox: [-1.50, 29.50, 1.50, 31.20] },
      { label: 'Northern Uganda (Gulu / Lira / Arua)', bbox: [1.50, 30.60, 4.20, 34.80] }
    ]
  },
  zambia: {
    country: 'Zambia',
    greeting: 'Mwaiseni',
    currency: 'ZMW',
    mm: 'Airtel / MTN Money',
    shortCodeBase: 40000,
    tiles: [
      { label: 'Lusaka & Central', bbox: [-15.90, 27.50, -13.90, 29.50] },
      { label: 'Copperbelt (Ndola / Kitwe / Chingola)', bbox: [-13.60, 27.10, -12.10, 29.10] },
      { label: 'Southern (Livingstone / Choma / Mazabuka)', bbox: [-18.10, 25.00, -15.60, 28.60] },
      { label: 'Eastern & Northern (Chipata / Kasama / Mansa)', bbox: [-14.80, 28.60, -8.20, 33.70] },
      { label: 'Western & North-Western (Solwezi / Mongu)', bbox: [-17.50, 22.00, -11.00, 27.10] }
    ]
  },
  zimbabwe: {
    country: 'Zimbabwe',
    greeting: 'Mauya · Welcome',
    currency: 'USD',
    mm: 'EcoCash',
    shortCodeBase: 50000,
    tiles: [
      { label: 'Harare & Mashonaland', bbox: [-18.40, 30.20, -16.20, 32.20] },
      { label: 'Bulawayo & Matabeleland', bbox: [-21.50, 26.50, -18.50, 29.60] },
      { label: 'Midlands & Masvingo (Gweru / Kwekwe)', bbox: [-21.00, 29.30, -18.30, 31.80] },
      { label: 'Manicaland (Mutare & East)', bbox: [-20.80, 31.80, -17.50, 33.10] }
    ]
  },
  malawi: {
    country: 'Malawi',
    greeting: 'Takulandirani',
    currency: 'MWK',
    mm: 'Airtel Money / Mpamba',
    shortCodeBase: 60000,
    tiles: [
      { label: 'Lilongwe & Central', bbox: [-14.70, 32.70, -12.80, 34.80] },
      { label: 'Blantyre, Zomba & Southern', bbox: [-17.20, 34.20, -14.70, 35.95] },
      { label: 'Mzuzu & Northern', bbox: [-12.80, 33.00, -9.30, 34.40] }
    ]
  },
  tanzania: {
    country: 'Tanzania',
    greeting: 'Karibu Sana',
    currency: 'TZS',
    mm: 'M-Pesa / Tigo Pesa',
    shortCodeBase: 70000,
    tiles: [
      { label: 'Dar es Salaam & Coast', bbox: [-7.30, 38.80, -6.40, 39.60] },
      { label: 'Arusha & Kilimanjaro (Moshi)', bbox: [-3.90, 36.20, -2.80, 38.00] },
      { label: 'Mwanza & Lake Zone', bbox: [-3.40, 31.50, -1.20, 34.50] },
      { label: 'Dodoma, Morogoro & Mbeya', bbox: [-9.60, 32.50, -5.50, 38.00] }
    ]
  },
  botswana: {
    country: 'Botswana',
    greeting: 'Dumelang · Welcome',
    currency: 'BWP',
    mm: 'Orange Money',
    shortCodeBase: 80000,
    tiles: [
      { label: 'Gaborone & South-East', bbox: [-25.60, 25.20, -23.80, 26.80] },
      { label: 'Francistown & North', bbox: [-22.60, 23.00, -17.80, 29.40] }
    ]
  },
  namibia: {
    country: 'Namibia',
    greeting: 'Welcome Home',
    currency: 'NAD',
    mm: 'EWallet',
    shortCodeBase: 85000,
    tiles: [
      { label: 'Windhoek & Central', bbox: [-23.40, 14.30, -21.50, 19.00] },
      { label: 'Northern & Southern Namibia', bbox: [-28.90, 13.50, -17.20, 21.00] }
    ]
  }
};

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter'
];

const JUNK_NAME_RE =
  /^(church|chapel|cathedral|parish|residence|house|home|office|shop|store|school|college|hospital|clinic|hotel|lodge|hostel|apartment|building|hall|gate|mosque|masjid|temple|synagogue|cemetery|graveyard|unnamed|unknown|test|plot|ground|field)$/i;

function isRealChurchName(name) {
  if (!name || name.length < 4) return false;
  if (JUNK_NAME_RE.test(name)) return false;
  if (/^\d+$/.test(name)) return false;
  if (/\b(mosque|masjid|islamic|hindu temple|gurdwara|synagogue|residence|guest house|supermarket|pharmacy|barber|salon|butchery|garage|petrol)\b/i.test(name)) {
    return false;
  }
  return true;
}

async function queryTile(tile) {
  const [s, w, n, e] = tile.bbox;
  const query = `[out:json][timeout:30];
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
        signal: AbortSignal.timeout(25000),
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
    return d.replace(/_/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase());
  }
  const n = name.toLowerCase();
  if (n.includes('catholic') || n.includes('st.') || n.includes('saint ') || n.includes('parish')) return 'Catholic';
  if (n.includes('anglican') || n.includes('ack ') || n.includes('church of uganda') || n.includes('c.o.u')) return 'Anglican';
  if (n.includes('adventist') || n.includes('sda')) return 'Seventh-Day Adventist';
  if (n.includes('pentecostal') || n.includes('pag ') || n.includes('assemblies of god') || n.includes('kag ') || n.includes('redeemed') || n.includes('winners') || n.includes('deliverance') || n.includes('miracle') || n.includes('charismatic') || n.includes('full gospel')) {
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

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

function getDenomProfile(denomination, name, city) {
  const d = `${denomination} ${name}`.toLowerCase();
  if (d.includes('catholic') || d.includes('parish')) {
    return {
      template: 'classic-sanctuary',
      services: [
        { day: 'Sunday Holy Mass', time: 'Check Parish Noticeboard' },
        { day: 'Weekday Mass & Prayer', time: 'Morning / Evening' }
      ],
      ministries: [
        { name: 'Parish Choir', schedule: 'Saturday · Choir Practice', description: 'Leading sacred music and hymns during Holy Mass.' },
        { name: 'Youth & Young Adults', schedule: 'Sunday · After Mass', description: 'Faith formation, fellowship, and community outreach.' },
        { name: 'Catechism & Children', schedule: 'Saturday / Sunday', description: 'Guiding children in faith, Scripture, and the sacraments.' },
        { name: 'Small Christian Communities', schedule: 'Weekly · Neighbourhood', description: 'Neighbourhood prayer, Bible sharing, and mutual family care.' }
      ],
      welcome: `Welcome to ${name} in ${city}. All families, neighbours, and visitors are warmly invited to join us in Holy Mass, prayer, and community fellowship.`,
      verseText: 'The Lord bless you and keep you; the Lord make his face shine upon you and give you peace.',
      verseRef: 'Numbers 6:24–26'
    };
  }
  if (d.includes('adventist') || d.includes('sda')) {
    return {
      template: 'classic-sanctuary',
      services: [
        { day: 'Saturday Sabbath School', time: '8:30 AM (Confirm with Elder)' },
        { day: 'Saturday Divine Worship', time: '11:00 AM' },
        { day: 'Wednesday Prayer Meeting', time: 'Evening' }
      ],
      ministries: [
        { name: 'Adventist Youth & Pathfinders', schedule: 'Saturday Afternoon', description: 'Bible study, leadership skills, and joyful youth fellowship.' },
        { name: 'Church Choir & Singing Band', schedule: 'Sabbath & Midweek', description: 'Lifting hearts in Sabbath hymns and gospel harmony.' },
        { name: 'Children & Sabbath School', schedule: 'Saturday Morning', description: 'Warm, engaging Bible lessons for every age group.' },
        { name: 'Community Welfare & Dorcas', schedule: 'Monthly Outreach', description: 'Practical compassion and support for families in need.' }
      ],
      welcome: `Happy Sabbath and welcome to ${name} in ${city}. Come worship, study Scripture, and grow together with our church family.`,
      verseText: 'Come to me, all you who are weary and burdened, and I will give you rest.',
      verseRef: 'Matthew 11:28'
    };
  }
  if (d.includes('anglican') || d.includes('ack ') || d.includes('church of uganda')) {
    return {
      template: 'classic-sanctuary',
      services: [
        { day: 'Sunday Morning Worship', time: 'Confirm with Parish' },
        { day: 'Midweek Fellowship & Prayer', time: 'Wednesday' }
      ],
      ministries: [
        { name: 'Church Choir & Worship', schedule: 'Saturday · Practice', description: 'Leading congregational hymns and Sunday worship.' },
        { name: 'Youth Fellowship', schedule: 'Sunday · After Service', description: 'Discipleship, mentorship, and community service.' },
        { name: 'Mothers’ & Men’s Fellowships', schedule: 'Monthly Gathering', description: 'Strengthening Christian homes through prayer and care.' },
        { name: 'Sunday School', schedule: 'Sunday · During Service', description: 'Safe, joyful Bible stories and songs for children.' }
      ],
      welcome: `Welcome to ${name} in ${city}. Whether you are visiting for the first time or looking for a church home, there is a place for your family here.`,
      verseText: 'I was glad when they said to me, Let us go to the house of the Lord.',
      verseRef: 'Psalm 122:1'
    };
  }
  if (d.includes('pentecostal') || d.includes('assemblies') || d.includes('winners') || d.includes('deliverance') || d.includes('miracle') || d.includes('charismatic') || d.includes('redeemed') || d.includes('full gospel')) {
    return {
      template: 'modern-worship',
      services: [
        { day: 'Sunday Celebration Service', time: 'Confirm with Pastor' },
        { day: 'Midweek Prayer & Word', time: 'Wednesday Evening' }
      ],
      ministries: [
        { name: 'Praise & Worship Team', schedule: 'Saturday · Rehearsal', description: 'Leading vibrant praise, worship, and thanksgiving.' },
        { name: 'Youth & Young Adults', schedule: 'Saturday Afternoon', description: 'Mentorship, Bible study, and purpose-driven fellowship.' },
        { name: 'Children’s Church', schedule: 'Sunday · During Service', description: 'Joyful Bible teaching and care for every child.' },
        { name: 'Intercessory & Family Care', schedule: 'Weekly Prayer', description: 'Standing in prayer and practical love for our community.' }
      ],
      welcome: `Welcome to ${name} in ${city}. Join us for heartfelt worship, practical teaching from Scripture, and a warm church family ready to stand with you in prayer.`,
      verseText: 'For where two or three gather in my name, there am I with them.',
      verseRef: 'Matthew 18:20'
    };
  }
  return {
    template: 'warm-community',
    services: [
      { day: 'Sunday Worship Service', time: 'Confirm with Pastor' },
      { day: 'Midweek Bible Study & Prayer', time: 'Wednesday' }
    ],
    ministries: [
      { name: 'Choir & Worship', schedule: 'Saturday · Practice', description: 'Join our voices in praise and Sunday worship preparation.' },
      { name: 'Youth Fellowship', schedule: 'Saturday Afternoon', description: 'Bible study, mentorship, and community service for young adults.' },
      { name: 'Children & Sunday School', schedule: 'Sunday · During Service', description: 'Safe, joyful Bible stories and songs for children of all ages.' },
      { name: 'Women & Men Fellowships', schedule: 'Monthly · After Service', description: 'Mutual encouragement, prayer support, and family care.' }
    ],
    welcome: `Welcome to ${name} in ${city}. Everyone is warmly welcome to worship, pray, and grow in faith together with our church family.`,
    verseText: 'The Lord is my shepherd, I lack nothing. Surely your goodness and love will follow me all the days of my life.',
    verseRef: 'Psalm 23:1, 6'
  };
}

function deterministicPin(seed) {
  const hash = crypto.createHash('sha256').update(seed).digest();
  return String((((hash[0] << 8) | hash[1]) % 9000) + 1000);
}

function deterministicToken(seed) {
  return crypto.createHash('sha256').update(`magic:${seed}`).digest('hex').slice(0, 20);
}

function csvCell(v) {
  const s = String(v ?? '').replace(/\r?\n/g, ' ').trim();
  return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

async function main() {
  const nationKey = String(process.argv[2] || 'kenya').toLowerCase().trim();
  const cfg = NATIONS[nationKey];
  if (!cfg) {
    console.error(`Unknown nation "${nationKey}". Valid: ${Object.keys(NATIONS).join(', ')}`);
    process.exit(1);
  }

  const leads = [];
  const seen = new Set();
  const byRegion = {};
  let totalRaw = 0;

  for (const tile of cfg.tiles) {
    try {
      const elements = await queryTile(tile);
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

        const city = String(t['addr:city'] || t['addr:town'] || t['addr:village'] || t['addr:suburb'] || tile.label.split('(')[0].trim()).trim();
        const dedupeKey = `${name.toLowerCase().replace(/[^a-z0-9]/g, '')}|${city.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
        if (seen.has(dedupeKey)) continue;
        seen.add(dedupeKey);

        const phone = String(t.phone || t['contact:phone'] || t['contact:whatsapp'] || t['contact:mobile'] || '').split(';')[0].trim();
        const email = String(t.email || t['contact:email'] || '').trim();
        const addrParts = [t['addr:street'], t['addr:suburb'] || t['addr:neighbourhood'], city, cfg.country].filter(Boolean);
        const address = addrParts.join(', ');
        const denomination = cleanDenomination(t.denomination, name);
        const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name}, ${city}, ${cfg.country}`)}`;

        let score = 40;
        if (phone) score += 30;
        if (email) score += 10;
        if (address !== `${city}, ${cfg.country}`) score += 10;
        if (denomination !== 'Community Church') score += 5;
        if (t.opening_hours) score += 5;

        leads.push({
          benefit_score: score,
          name,
          denomination,
          country: cfg.country,
          city,
          region: tile.label,
          address,
          phone,
          email,
          website_status: websiteStatus,
          existing_url: websiteStatus === 'SOCIAL_ONLY' ? rawWeb : '',
          google_maps_search_url: mapsUrl,
          osm_id: `${el.type}/${el.id}`
        });
        added++;
      }
      byRegion[tile.label] = added;
      console.log(`[${cfg.country}] ${tile.label}: ${elements.length} raw -> +${added} website-free (total: ${leads.length})`);
    } catch (err) {
      console.error(`[${cfg.country}] Failed ${tile.label}: ${err.message}`);
    }
    await new Promise((r) => setTimeout(r, 1200));
  }

  leads.sort((a, b) => b.benefit_score - a.benefit_score || (b.phone ? 1 : 0) - (a.phone ? 1 : 0) || a.name.localeCompare(b.name));

  // Build ready-to-import seed records for Cloudflare D1
  const usedSlugs = new Set();
  const seedRecords = leads.map((l, idx) => {
    const baseSlug = slugify(`${l.name}-${l.city}`) || `${nationKey}-church-${idx + 1}`;
    let slug = baseSlug;
    let suffix = 2;
    while (usedSlugs.has(slug)) {
      slug = `${baseSlug.slice(0, 44)}-${suffix++}`;
    }
    usedSlugs.add(slug);

    const profile = getDenomProfile(l.denomination, l.name, l.city);
    const area = l.address.slice(0, 120);
    return {
      slug,
      name: l.name.slice(0, 100),
      denomination: l.denomination.slice(0, 60),
      country: cfg.country,
      city: l.city.slice(0, 50),
      area,
      directions: `Located in ${area}. Tap Google Maps or call the church for exact landmarks.`,
      phone: l.phone.slice(0, 32),
      whatsapp: l.phone.slice(0, 32),
      template: profile.template,
      welcome_text: profile.welcome,
      announcement: `Join us at ${l.name} this week! Pastors and church staff can update service times, announcements, and church photos anytime using the Pastor & Staff App.`,
      services_json: JSON.stringify(profile.services),
      ministries_json: JSON.stringify(profile.ministries),
      local_greeting: cfg.greeting,
      currency_code: cfg.currency,
      mobile_money_label: cfg.mm,
      verse_text: profile.verseText,
      verse_ref: profile.verseRef,
      google_review_url: l.google_maps_search_url,
      status: 'live',
      pastor_pin: deterministicPin(slug),
      magic_token: deterministicToken(slug),
      short_code: cfg.shortCodeBase + idx + 1,
      outreach_stage: 'ready',
      source_note: `Nation Sweep ${cfg.country} (${l.osm_id})`
    };
  });

  const outDir = path.resolve('data');
  fs.mkdirSync(outDir, { recursive: true });

  // CSV
  const headers = ['rank', 'benefit_score', 'name', 'denomination', 'country', 'city', 'region', 'address', 'phone', 'email', 'website_status', 'google_maps_search_url', 'osm_id'];
  const csvLines = [headers.join(','), ...leads.map((l, i) => [i + 1, ...headers.slice(1).map((h) => csvCell(l[h]))].join(','))];
  fs.writeFileSync(path.join(outDir, `nation-${nationKey}-leads.csv`), `${csvLines.join('\n')}\n`, 'utf8');

  // Seed JSON (ready for /api/admin/import-from-github)
  fs.writeFileSync(path.join(outDir, `seed-${nationKey}.json`), JSON.stringify(seedRecords), 'utf8');

  // Summary
  const withPhone = leads.filter((l) => l.phone).length;
  const socialOnly = leads.filter((l) => l.website_status === 'SOCIAL_ONLY').length;
  const summary = {
    nation: cfg.country,
    generated_at: new Date().toISOString(),
    total_raw_scanned: totalRaw,
    total_website_free_churches: leads.length,
    no_website_count: leads.length - socialOnly,
    social_only_count: socialOnly,
    with_verified_phone: withPhone,
    by_region: byRegion,
    seed_file: `data/seed-${nationKey}.json`,
    sample_phone_ready: leads.filter((l) => l.phone).slice(0, 10).map((l) => ({
      name: l.name,
      city: l.city,
      phone: l.phone,
      denomination: l.denomination
    }))
  };
  fs.writeFileSync(path.join(outDir, `nation-${nationKey}-summary.json`), JSON.stringify(summary, null, 2), 'utf8');
  console.log(`\n=== ${cfg.country.toUpperCase()} NATION SWEEP COMPLETE ===\n` + JSON.stringify(summary, null, 2));
}

main().catch((err) => {
  console.error('Nation sweep failed:', err);
  process.exit(1);
});
