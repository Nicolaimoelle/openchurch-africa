// Generates the 251-country ISO alpha-2 -> primary IANA time zone table inside
// src/lib/timezones.ts from Linux /usr/share/zoneinfo/zone.tab (and zone1970.tab)
// cross-checked against src/data/our-father.json and Intl.DateTimeFormat.
//
// Usage:
//   node scripts/build-timezones.mjs          (updates src/lib/timezones.ts)
//   node scripts/build-timezones.mjs --check  (verifies table is up to date)
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ourFatherPath = resolve(root, 'src/data/our-father.json');
const targetPath = resolve(root, 'src/lib/timezones.ts');

const START_MARKER = '// BEGIN GENERATED COUNTRY_TIMEZONES';
const END_MARKER = '// END GENERATED COUNTRY_TIMEZONES';

/**
 * Multi-zone countries where row 1 of zone.tab is a small outlying island or
 * exclave rather than the most-populous / capital time zone, plus ISO 3166
 * codes absent from zone.tab (Kosovo XK, uninhabited subantarctic BV and HM).
 */
const PRIMARY_TIMEZONE_OVERRIDES = {
  AU: 'Australia/Sydney',
  BR: 'America/Sao_Paulo',
  BV: 'Europe/Oslo',
  CA: 'America/Toronto',
  HM: 'Indian/Kerguelen',
  RU: 'Europe/Moscow',
  UA: 'Europe/Kyiv',
  UZ: 'Asia/Tashkent',
  XK: 'Europe/Belgrade'
};

function parseZoneTab(filePath) {
  const byCountry = new Map();
  if (!existsSync(filePath)) return byCountry;
  for (const rawLine of readFileSync(filePath, 'utf8').split('\n')) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const parts = rawLine.split('\t');
    if (parts.length < 3) continue;
    const codes = parts[0].split(',').map((c) => c.trim().toUpperCase()).filter(Boolean);
    const tz = parts[2].trim();
    for (const code of codes) {
      if (!byCountry.has(code)) byCountry.set(code, []);
      byCountry.get(code).push(tz);
    }
  }
  return byCountry;
}

function assertValidTimeZone(tz, context) {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz }).format(new Date());
  } catch (err) {
    throw new Error(`Invalid IANA timeZone "${tz}" for ${context}: ${err.message}`);
  }
}

const zoneTab = parseZoneTab('/usr/share/zoneinfo/zone.tab');
const zone1970Tab = parseZoneTab('/usr/share/zoneinfo/zone1970.tab');
if (zoneTab.size === 0 && zone1970Tab.size === 0) {
  throw new Error('Neither /usr/share/zoneinfo/zone.tab nor zone1970.tab was found.');
}

const shared = JSON.parse(readFileSync(ourFatherPath, 'utf8'));
if (!Array.isArray(shared.countries) || shared.countries.length < 240) {
  throw new Error(`Unexpected countries list in ${ourFatherPath}`);
}

const resolved = new Map();
for (const entry of shared.countries) {
  const a2 = String(entry.a2 || '').trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(a2)) {
    throw new Error(`Invalid alpha-2 code "${entry.a2}" for "${entry.name}"`);
  }
  const candidates = [
    PRIMARY_TIMEZONE_OVERRIDES[a2],
    ...(zoneTab.get(a2) || []),
    ...(zone1970Tab.get(a2) || [])
  ].filter(Boolean);

  let chosen = '';
  for (const candidate of candidates) {
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: candidate }).format(new Date());
      chosen = candidate;
      break;
    } catch {
      // Try next candidate if runtime ICU prefers an alias.
    }
  }

  if (!chosen) {
    throw new Error(`Could not resolve a valid IANA time zone for ${a2} (${entry.name})`);
  }
  assertValidTimeZone(chosen, `${a2} (${entry.name})`);
  resolved.set(a2, chosen);
}

const sortedEntries = [...resolved.entries()].sort(([a], [b]) => a.localeCompare(b));
const lines = [
  START_MARKER,
  'export const COUNTRY_TIMEZONES: Readonly<Record<string, string>> = {',
  ...sortedEntries.map(([a2, tz], idx) => `  ${a2}: '${tz}'${idx + 1 < sortedEntries.length ? ',' : ''}`),
  '};',
  END_MARKER
];
const generatedBlock = lines.join('\n');

const currentSource = readFileSync(targetPath, 'utf8');
const startIdx = currentSource.indexOf(START_MARKER);
const endIdx = currentSource.indexOf(END_MARKER);
if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
  throw new Error(`Could not find ${START_MARKER} / ${END_MARKER} in ${targetPath}`);
}

const updatedSource =
  currentSource.slice(0, startIdx) +
  generatedBlock +
  currentSource.slice(endIdx + END_MARKER.length);

if (process.argv.includes('--check')) {
  if (updatedSource !== currentSource) {
    throw new Error(`${targetPath} is out of date. Run: node scripts/build-timezones.mjs`);
  }
  console.log(`Verified ${sortedEntries.length} ISO alpha-2 country time zones (${shared.countries.length} country entries).`);
} else {
  writeFileSync(targetPath, updatedSource);
  console.log(`Generated ${sortedEntries.length} ISO alpha-2 country time zones (${shared.countries.length} country entries) in src/lib/timezones.ts`);
}
