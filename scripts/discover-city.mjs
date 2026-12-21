#!/usr/bin/env node
/**
 * OpenChurch Africa — Automated City Lead Discovery & D1 Seed Generator
 *
 * Usage:
 *   # Option A: Fetch churches without websites from OpenStreetMap Overpass API
 *   node scripts/discover-city.mjs --city Kisumu --country Kenya --start-code 9 --out migrations/0006_seed_kisumu.sql
 *
 *   # Option B: Import from a CSV file (columns: name,area,phone,denomination,website)
 *   node scripts/discover-city.mjs --city Kisumu --country Kenya --csv leads.csv --start-code 9 --out migrations/0006_seed_kisumu.sql
 */

import fs from 'node:fs';
import crypto from 'node:crypto';

const TEMPLATES = ['warm-community', 'classic-sanctuary', 'modern-worship'];

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const v = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : 'true';
      out[k] = v;
    }
  }
  return out;
}

function sqlEscape(v) {
  return String(v || '').replace(/'/g, "''").trim();
}

function slugify(name, city) {
  return `${name}-${city}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 52);
}

function randomPin() {
  return String(1000 + crypto.randomInt(0, 9000));
}

function randomToken(city) {
  const prefix = city.toLowerCase().replace(/[^a-z]/g, '').slice(0, 3) || 'oc';
  return `${prefix}-${crypto.randomBytes(4).toString('hex')}`;
}

function parseCsvLine(line) {
  const cols = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cols.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  cols.push(cur.trim());
  return cols;
}

function loadFromCsv(csvPath) {
  const raw = fs.readFileSync(csvPath, 'utf8').trim();
  const lines = raw.split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return [];
  const header = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
  const idx = (k) => header.indexOf(k);
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    const website = cols[idx('website')] || '';
    if (website.trim()) continue; // Strictly skip churches that already have a website
    const name = cols[idx('name')] || '';
    if (!name.trim()) continue;
    rows.push({
      name: name.trim(),
      area: cols[idx('area')] || cols[idx('address')] || '',
      phone: cols[idx('phone')] || cols[idx('whatsapp')] || '',
      denomination: cols[idx('denomination')] || 'Local Church',
      source: `csv:${csvPath}`
    });
  }
  return rows;
}

async function fetchFromOverpass(city) {
  const query = `[out:json][timeout:30];
area["name"="${city.replace(/"/g, '')}"]->.a;
(
  node["amenity"="place_of_worship"]["religion"="christian"](area.a);
  way["amenity"="place_of_worship"]["religion"="christian"](area.a);
);
out center tags;`;

  const res = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `data=${encodeURIComponent(query)}`
  });
  if (!res.ok) throw new Error(`Overpass HTTP ${res.status}`);
  const data = await res.json();
  const rows = [];
  for (const el of data.elements || []) {
    const t = el.tags || {};
    if (!t.name) continue;
    if (t.website || t['contact:website'] || t.url) continue; // Strictly skip churches with existing websites
    rows.push({
      name: t.name,
      area: [t['addr:street'], t['addr:suburb'], t['addr:city']].filter(Boolean).join(', '),
      phone: t.phone || t['contact:phone'] || t['contact:whatsapp'] || '',
      denomination: t.denomination || 'Local Church',
      source: `osm:${el.type}/${el.id}`
    });
  }
  return rows;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const city = args.city || 'Kisumu';
  const country = args.country || 'Kenya';
  const startCode = Number(args['start-code'] || 9);
  const outPath = args.out || `migrations/seed_${city.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.sql`;

  const leads = args.csv ? loadFromCsv(args.csv) : await fetchFromOverpass(city);
  const seen = new Set();
  const unique = [];
  for (const l of leads) {
    const slug = slugify(l.name, city);
    if (seen.has(slug)) continue;
    seen.add(slug);
    unique.push({ ...l, slug });
  }

  const lines = [
    `-- Auto-generated OpenChurch Africa leads for ${city}, ${country} (churches WITHOUT websites only)`,
    `-- Count: ${unique.length} | Generated: ${new Date().toISOString()}`,
    ''
  ];

  unique.forEach((c, i) => {
    const tpl = TEMPLATES[i % TEMPLATES.length];
    const code = startCode + i;
    const pin = randomPin();
    const token = randomToken(city);
    const welcome = `Welcome to ${c.name} in ${city}, ${country}. You and your family are warmly invited to worship with us.`;
    const services = JSON.stringify([{ day: 'Sunday Service', time: '9:30 AM' }]);

    lines.push(
      `INSERT OR IGNORE INTO churches (slug, name, denomination, country, city, area, directions, phone, whatsapp, template, welcome_text, services_json, show_giving, show_livestream, show_candles, status, pastor_pin, magic_token, short_code, outreach_stage, source_note) VALUES ('${sqlEscape(c.slug)}', '${sqlEscape(c.name)}', '${sqlEscape(c.denomination)}', '${sqlEscape(country)}', '${sqlEscape(city)}', '${sqlEscape(c.area)}', '${sqlEscape(c.area)}', '${sqlEscape(c.phone)}', '${sqlEscape(c.phone)}', '${tpl}', '${sqlEscape(welcome)}', '${sqlEscape(services)}', 1, 0, 1, 'draft', '${pin}', '${token}', ${code}, 'ready', '${sqlEscape(c.source)}');`
    );
  });

  fs.writeFileSync(outPath, `${lines.join('\n')}\n`, 'utf8');
  console.log(`Wrote ${unique.length} website-free church leads for ${city}, ${country} to ${outPath}`);
}

main().catch((err) => {
  console.error('Discovery failed:', err.message);
  process.exit(1);
});
