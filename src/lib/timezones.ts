import type { ChurchNotice, ChurchRecord, ServiceSlot } from '../types';
import { countryToAlpha2 } from './our-father';

export const FALLBACK_TIMEZONE = 'Africa/Nairobi';

// BEGIN GENERATED COUNTRY_TIMEZONES
export const COUNTRY_TIMEZONES: Readonly<Record<string, string>> = {
  AD: 'Europe/Andorra',
  AE: 'Asia/Dubai',
  AF: 'Asia/Kabul',
  AG: 'America/Antigua',
  AI: 'America/Anguilla',
  AL: 'Europe/Tirane',
  AM: 'Asia/Yerevan',
  AO: 'Africa/Luanda',
  AQ: 'Antarctica/McMurdo',
  AR: 'America/Argentina/Buenos_Aires',
  AS: 'Pacific/Pago_Pago',
  AT: 'Europe/Vienna',
  AU: 'Australia/Sydney',
  AW: 'America/Aruba',
  AX: 'Europe/Mariehamn',
  AZ: 'Asia/Baku',
  BA: 'Europe/Sarajevo',
  BB: 'America/Barbados',
  BD: 'Asia/Dhaka',
  BE: 'Europe/Brussels',
  BF: 'Africa/Ouagadougou',
  BG: 'Europe/Sofia',
  BH: 'Asia/Bahrain',
  BI: 'Africa/Bujumbura',
  BJ: 'Africa/Porto-Novo',
  BL: 'America/St_Barthelemy',
  BM: 'Atlantic/Bermuda',
  BN: 'Asia/Brunei',
  BO: 'America/La_Paz',
  BQ: 'America/Kralendijk',
  BR: 'America/Sao_Paulo',
  BS: 'America/Nassau',
  BT: 'Asia/Thimphu',
  BV: 'Europe/Oslo',
  BW: 'Africa/Gaborone',
  BY: 'Europe/Minsk',
  BZ: 'America/Belize',
  CA: 'America/Toronto',
  CC: 'Indian/Cocos',
  CD: 'Africa/Kinshasa',
  CF: 'Africa/Bangui',
  CG: 'Africa/Brazzaville',
  CH: 'Europe/Zurich',
  CI: 'Africa/Abidjan',
  CK: 'Pacific/Rarotonga',
  CL: 'America/Santiago',
  CM: 'Africa/Douala',
  CN: 'Asia/Shanghai',
  CO: 'America/Bogota',
  CR: 'America/Costa_Rica',
  CU: 'America/Havana',
  CV: 'Atlantic/Cape_Verde',
  CW: 'America/Curacao',
  CX: 'Indian/Christmas',
  CY: 'Asia/Nicosia',
  CZ: 'Europe/Prague',
  DE: 'Europe/Berlin',
  DJ: 'Africa/Djibouti',
  DK: 'Europe/Copenhagen',
  DM: 'America/Dominica',
  DO: 'America/Santo_Domingo',
  DZ: 'Africa/Algiers',
  EC: 'America/Guayaquil',
  EE: 'Europe/Tallinn',
  EG: 'Africa/Cairo',
  EH: 'Africa/El_Aaiun',
  ER: 'Africa/Asmara',
  ES: 'Europe/Madrid',
  ET: 'Africa/Addis_Ababa',
  FI: 'Europe/Helsinki',
  FJ: 'Pacific/Fiji',
  FK: 'Atlantic/Stanley',
  FM: 'Pacific/Chuuk',
  FO: 'Atlantic/Faroe',
  FR: 'Europe/Paris',
  GA: 'Africa/Libreville',
  GB: 'Europe/London',
  GD: 'America/Grenada',
  GE: 'Asia/Tbilisi',
  GF: 'America/Cayenne',
  GG: 'Europe/Guernsey',
  GH: 'Africa/Accra',
  GI: 'Europe/Gibraltar',
  GL: 'America/Nuuk',
  GM: 'Africa/Banjul',
  GN: 'Africa/Conakry',
  GP: 'America/Guadeloupe',
  GQ: 'Africa/Malabo',
  GR: 'Europe/Athens',
  GS: 'Atlantic/South_Georgia',
  GT: 'America/Guatemala',
  GU: 'Pacific/Guam',
  GW: 'Africa/Bissau',
  GY: 'America/Guyana',
  HK: 'Asia/Hong_Kong',
  HM: 'Indian/Kerguelen',
  HN: 'America/Tegucigalpa',
  HR: 'Europe/Zagreb',
  HT: 'America/Port-au-Prince',
  HU: 'Europe/Budapest',
  ID: 'Asia/Jakarta',
  IE: 'Europe/Dublin',
  IL: 'Asia/Jerusalem',
  IM: 'Europe/Isle_of_Man',
  IN: 'Asia/Kolkata',
  IO: 'Indian/Chagos',
  IQ: 'Asia/Baghdad',
  IR: 'Asia/Tehran',
  IS: 'Atlantic/Reykjavik',
  IT: 'Europe/Rome',
  JE: 'Europe/Jersey',
  JM: 'America/Jamaica',
  JO: 'Asia/Amman',
  JP: 'Asia/Tokyo',
  KE: 'Africa/Nairobi',
  KG: 'Asia/Bishkek',
  KH: 'Asia/Phnom_Penh',
  KI: 'Pacific/Tarawa',
  KM: 'Indian/Comoro',
  KN: 'America/St_Kitts',
  KP: 'Asia/Pyongyang',
  KR: 'Asia/Seoul',
  KW: 'Asia/Kuwait',
  KY: 'America/Cayman',
  KZ: 'Asia/Almaty',
  LA: 'Asia/Vientiane',
  LB: 'Asia/Beirut',
  LC: 'America/St_Lucia',
  LI: 'Europe/Vaduz',
  LK: 'Asia/Colombo',
  LR: 'Africa/Monrovia',
  LS: 'Africa/Maseru',
  LT: 'Europe/Vilnius',
  LU: 'Europe/Luxembourg',
  LV: 'Europe/Riga',
  LY: 'Africa/Tripoli',
  MA: 'Africa/Casablanca',
  MC: 'Europe/Monaco',
  MD: 'Europe/Chisinau',
  ME: 'Europe/Podgorica',
  MF: 'America/Marigot',
  MG: 'Indian/Antananarivo',
  MH: 'Pacific/Majuro',
  MK: 'Europe/Skopje',
  ML: 'Africa/Bamako',
  MM: 'Asia/Yangon',
  MN: 'Asia/Ulaanbaatar',
  MO: 'Asia/Macau',
  MP: 'Pacific/Saipan',
  MQ: 'America/Martinique',
  MR: 'Africa/Nouakchott',
  MS: 'America/Montserrat',
  MT: 'Europe/Malta',
  MU: 'Indian/Mauritius',
  MV: 'Indian/Maldives',
  MW: 'Africa/Blantyre',
  MX: 'America/Mexico_City',
  MY: 'Asia/Kuala_Lumpur',
  MZ: 'Africa/Maputo',
  NA: 'Africa/Windhoek',
  NC: 'Pacific/Noumea',
  NE: 'Africa/Niamey',
  NF: 'Pacific/Norfolk',
  NG: 'Africa/Lagos',
  NI: 'America/Managua',
  NL: 'Europe/Amsterdam',
  NO: 'Europe/Oslo',
  NP: 'Asia/Kathmandu',
  NR: 'Pacific/Nauru',
  NU: 'Pacific/Niue',
  NZ: 'Pacific/Auckland',
  OM: 'Asia/Muscat',
  PA: 'America/Panama',
  PE: 'America/Lima',
  PF: 'Pacific/Tahiti',
  PG: 'Pacific/Port_Moresby',
  PH: 'Asia/Manila',
  PK: 'Asia/Karachi',
  PL: 'Europe/Warsaw',
  PM: 'America/Miquelon',
  PN: 'Pacific/Pitcairn',
  PR: 'America/Puerto_Rico',
  PS: 'Asia/Gaza',
  PT: 'Europe/Lisbon',
  PW: 'Pacific/Palau',
  PY: 'America/Asuncion',
  QA: 'Asia/Qatar',
  RE: 'Indian/Reunion',
  RO: 'Europe/Bucharest',
  RS: 'Europe/Belgrade',
  RU: 'Europe/Moscow',
  RW: 'Africa/Kigali',
  SA: 'Asia/Riyadh',
  SB: 'Pacific/Guadalcanal',
  SC: 'Indian/Mahe',
  SD: 'Africa/Khartoum',
  SE: 'Europe/Stockholm',
  SG: 'Asia/Singapore',
  SH: 'Atlantic/St_Helena',
  SI: 'Europe/Ljubljana',
  SJ: 'Arctic/Longyearbyen',
  SK: 'Europe/Bratislava',
  SL: 'Africa/Freetown',
  SM: 'Europe/San_Marino',
  SN: 'Africa/Dakar',
  SO: 'Africa/Mogadishu',
  SR: 'America/Paramaribo',
  SS: 'Africa/Juba',
  ST: 'Africa/Sao_Tome',
  SV: 'America/El_Salvador',
  SX: 'America/Lower_Princes',
  SY: 'Asia/Damascus',
  SZ: 'Africa/Mbabane',
  TC: 'America/Grand_Turk',
  TD: 'Africa/Ndjamena',
  TF: 'Indian/Kerguelen',
  TG: 'Africa/Lome',
  TH: 'Asia/Bangkok',
  TJ: 'Asia/Dushanbe',
  TK: 'Pacific/Fakaofo',
  TL: 'Asia/Dili',
  TM: 'Asia/Ashgabat',
  TN: 'Africa/Tunis',
  TO: 'Pacific/Tongatapu',
  TR: 'Europe/Istanbul',
  TT: 'America/Port_of_Spain',
  TV: 'Pacific/Funafuti',
  TW: 'Asia/Taipei',
  TZ: 'Africa/Dar_es_Salaam',
  UA: 'Europe/Kyiv',
  UG: 'Africa/Kampala',
  UM: 'Pacific/Midway',
  US: 'America/New_York',
  UY: 'America/Montevideo',
  UZ: 'Asia/Tashkent',
  VA: 'Europe/Vatican',
  VC: 'America/St_Vincent',
  VE: 'America/Caracas',
  VG: 'America/Tortola',
  VI: 'America/St_Thomas',
  VN: 'Asia/Ho_Chi_Minh',
  VU: 'Pacific/Efate',
  WF: 'Pacific/Wallis',
  WS: 'Pacific/Apia',
  XK: 'Europe/Belgrade',
  YE: 'Asia/Aden',
  YT: 'Indian/Mayotte',
  ZA: 'Africa/Johannesburg',
  ZM: 'Africa/Lusaka',
  ZW: 'Africa/Harare'
};
// END GENERATED COUNTRY_TIMEZONES

const BYDAY_CODES = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'] as const;

const validTzCache = new Map<string, string | null>();
const dtfCache = new Map<string, Intl.DateTimeFormat>();
const vtimezoneCache = new Map<string, string[]>();

function getFormatter(timeZone: string): Intl.DateTimeFormat {
  let fmt = dtfCache.get(timeZone);
  if (!fmt) {
    if (dtfCache.size > 512) dtfCache.clear();
    fmt = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23'
    });
    dtfCache.set(timeZone, fmt);
  }
  return fmt;
}

const CANONICAL_CASE_BY_LOWER = new Map<string, string>(
  Object.values(COUNTRY_TIMEZONES).map((z) => [z.toLowerCase(), z])
);

/**
 * Validates `tz` with `Intl.DateTimeFormat` and preserves modern IANA tzdb spelling
 * (avoiding ICU's legacy CLDR aliases like `Asia/Katmandu` or `Asia/Calcutta` so
 * `VTIMEZONE` `TZID` and `DTSTART;TZID` always match byte-for-byte).
 */
export function normalizeIanaTimeZone(tz: string): string | null {
  const trimmed = String(tz || '').trim();
  if (!trimmed) return null;
  if (validTzCache.has(trimmed)) return validTzCache.get(trimmed) ?? null;
  if (validTzCache.size > 512) validTzCache.clear();
  try {
    const fmt = new Intl.DateTimeFormat('en-US', { timeZone: trimmed });
    const preferred =
      CANONICAL_CASE_BY_LOWER.get(trimmed.toLowerCase()) ||
      (/^[A-Z]/.test(trimmed) ? trimmed : fmt.resolvedOptions().timeZone || trimmed);
    validTzCache.set(trimmed, preferred);
    return preferred;
  } catch {
    validTzCache.set(trimmed, null);
    return null;
  }
}

export function isValidTimeZone(tz: string): boolean {
  return normalizeIanaTimeZone(tz) !== null;
}

/**
 * Resolves any of the 251 countries (by official name, common alias, ISO alpha-2 code,
 * "City, Country" string, or direct IANA zone name) to a valid primary IANA time zone.
 * Falls back to `Africa/Nairobi` only when the country is completely unknown.
 */
export function getCountryTimeZone(country: string): string {
  const raw = String(country || '').trim();
  if (!raw) return FALLBACK_TIMEZONE;

  if (raw.includes('/')) {
    const direct = normalizeIanaTimeZone(raw);
    if (direct) return direct;
  }

  let a2 = countryToAlpha2(raw);
  if (!a2 && /\bdrc\b/i.test(raw)) {
    a2 = 'CD';
  }
  if (!a2 && raw.includes('(')) {
    a2 = countryToAlpha2(raw.replace(/\([^)]*\)/g, ' ').trim());
  }
  if (!a2 && raw.includes(',')) {
    const parts = raw.split(',').map((p) => p.trim()).filter(Boolean);
    for (let i = parts.length - 1; i >= 0 && !a2; i--) {
      a2 = countryToAlpha2(parts[i]);
    }
  }

  if (a2) {
    const mapped = COUNTRY_TIMEZONES[a2];
    if (mapped && isValidTimeZone(mapped)) return mapped;
  }
  return FALLBACK_TIMEZONE;
}

export interface ZonedDateParts {
  year: number;
  month: number;
  day: number;
  weekday: number;
  hour: number;
  minute: number;
  second: number;
}

export function getZonedDateParts(timeZone: string, at: Date = new Date()): ZonedDateParts {
  const safeTz = normalizeIanaTimeZone(timeZone) || FALLBACK_TIMEZONE;
  const parts = getFormatter(safeTz).formatToParts(at);
  let year = 1970;
  let month = 1;
  let day = 1;
  let hour = 0;
  let minute = 0;
  let second = 0;
  for (const p of parts) {
    switch (p.type) {
      case 'year':
        year = Number(p.value);
        break;
      case 'month':
        month = Number(p.value);
        break;
      case 'day':
        day = Number(p.value);
        break;
      case 'hour': {
        const h = Number(p.value);
        hour = h === 24 ? 0 : h;
        break;
      }
      case 'minute':
        minute = Number(p.value);
        break;
      case 'second':
        second = Number(p.value);
        break;
    }
  }
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return { year, month, day, weekday, hour, minute, second };
}

/**
 * Returns the exact UTC offset in minutes for `timeZone` at instant `at`
 * (e.g. +180 for Africa/Nairobi, +330 for Asia/Kolkata, +345 for Asia/Kathmandu,
 * -300 / -240 for America/New_York across winter/summer DST).
 */
export function getTimeZoneOffsetMinutes(timeZone: string, at: Date = new Date()): number {
  const p = getZonedDateParts(timeZone, at);
  const asUtcMs = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  const utcSecMs = Math.floor(at.getTime() / 1000) * 1000;
  const mins = Math.round((asUtcMs - utcSecMs) / 60_000);
  return mins === 0 ? 0 : mins;
}

/**
 * Returns the church country's real UTC offset in hours at `at` (supporting
 * fractional hours such as `5.5` for India and `5.75` for Nepal, plus DST shifts).
 */
export function getCountryUtcOffsetHours(country: string, at: Date = new Date()): number {
  const tz = getCountryTimeZone(country);
  const hours = getTimeZoneOffsetMinutes(tz, at) / 60;
  return hours === 0 ? 0 : hours;
}

/**
 * Converts a local wall-clock date/time in `timeZone` to the exact UTC `Date`.
 */
export function zonedLocalToUtc(
  timeZone: string,
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second = 0
): Date {
  const safeTz = normalizeIanaTimeZone(timeZone) || FALLBACK_TIMEZONE;
  const targetAsUtc = Date.UTC(year, month - 1, day, hour, minute, second);
  const off1 = getTimeZoneOffsetMinutes(safeTz, new Date(targetAsUtc));
  const candidate1 = targetAsUtc - off1 * 60_000;
  const off2 = getTimeZoneOffsetMinutes(safeTz, new Date(candidate1));
  return new Date(targetAsUtc - off2 * 60_000);
}

export interface ParsedServiceOccurrence {
  /** 0 = Sunday .. 6 = Saturday */
  weekday: number;
  /** 0..23 */
  hour: number;
  /** 0..59 */
  minute: number;
  /** Positive duration in minutes (defaults to 120 when not specified as a range) */
  durationMinutes: number;
  /** Human-readable service title */
  label: string;
}

export interface ParseScheduleOptions {
  isSda?: boolean;
  denomination?: string;
  churchName?: string;
}

const DEFAULT_DURATION_MINUTES = 120;

const EXPLICIT_WEEKDAY_PATTERNS: Array<{ weekday: number; re: RegExp }> = [
  { weekday: 0, re: /\b(sun(?:day|days)?|dimanche|domingo|jumapili|søndag|sondag)\b/i },
  { weekday: 1, re: /\b(mon(?:day|days)?|lundi|lunes|segunda|jumatatu|mandag)\b/i },
  { weekday: 2, re: /\b(tue(?:s|sday|sdays)?|mardi|martes|terca|terça|jumanne|tirsdag)\b/i },
  { weekday: 3, re: /\b(wed(?:nesday|nesdays)?|mercredi|miercoles|miércoles|quarta|jumatano|onsdag)\b/i },
  { weekday: 4, re: /\b(thu(?:r|rs|rsday|rsdays)?|jeudi|jueves|quinta|alhamisi|torsdag)\b/i },
  { weekday: 5, re: /\b(fri(?:day|days)?|vendredi|viernes|sexta|ijumaa|fredag)\b/i },
  { weekday: 6, re: /\b(sat(?:urday|urdays)?|samedi|sabado|sábado|jumamosi|lørdag|lordag)\b/i }
];

const LITURGICAL_DAY_PATTERNS: Array<{ weekday: number; re: RegExp }> = [
  { weekday: 6, re: /\b(sabbath|seventh[- ]day|adventist|sda|shabbat)\b/i },
  { weekday: 0, re: /\b(lord'?s\s+day|dominical)\b/i },
  { weekday: 3, re: /\b(midweek|mid-week)\b/i },
  { weekday: 5, re: /\b(kesha)\b/i }
];

function detectWeekday(text: string): number | undefined {
  const s = String(text || '');
  if (!s) return undefined;
  for (const { weekday, re } of EXPLICIT_WEEKDAY_PATTERNS) {
    if (re.test(s)) return weekday;
  }
  for (const { weekday, re } of LITURGICAL_DAY_PATTERNS) {
    if (re.test(s)) return weekday;
  }
  return undefined;
}

interface RawTimeToken {
  rawHour: number;
  minute: number;
  meridiem?: 'am' | 'pm';
}

function resolveHour24(token: RawTimeToken, inheritedMeridiem?: 'am' | 'pm'): number | null {
  const mer = token.meridiem || inheritedMeridiem;
  if (token.minute < 0 || token.minute > 59) return null;
  if (mer) {
    if (token.rawHour < 1 || token.rawHour > 12) {
      // Handle occasional "14:00 PM" / "00:30 AM" gracefully as 24h
      if (token.rawHour >= 0 && token.rawHour <= 23) return token.rawHour;
      return null;
    }
    if (mer === 'am') return token.rawHour === 12 ? 0 : token.rawHour;
    return token.rawHour === 12 ? 12 : token.rawHour + 12;
  }
  if (token.rawHour < 0 || token.rawHour > 23) return null;
  return token.rawHour;
}

function preprocessTimeText(raw: string): string {
  return String(raw || '')
    .replace(/\ba\.?\s*m\.?(?=\b|\s|$)/gi, 'am')
    .replace(/\bp\.?\s*m\.?(?=\b|\s|$)/gi, 'pm')
    .replace(/\b12\s*noon\b|\bnoon\b/gi, '12:00pm')
    .replace(/\b12\s*midnight\b|\bmidnight\b/gi, '12:00am');
}

function parseSingleTimeToken(
  hourStr: string,
  colonMin: string | undefined,
  hSep: string | undefined,
  hMin: string | undefined,
  merStr: string | undefined
): RawTimeToken | null {
  const rawHour = Number(hourStr);
  if (!Number.isInteger(rawHour)) return null;
  const hasExplicitStructure = colonMin !== undefined || Boolean(hSep) || Boolean(merStr);
  if (!hasExplicitStructure) return null;
  const minute = colonMin !== undefined ? Number(colonMin) : hMin !== undefined && hMin !== '' ? Number(hMin) : 0;
  if (!Number.isInteger(minute) || minute < 0 || minute > 59) return null;
  const meridiem = merStr ? (merStr.toLowerCase() as 'am' | 'pm') : undefined;
  return { rawHour, minute, meridiem };
}

// Matches either:
//   - a range: <start> (- | – | — | to) <end>, where <end> is an explicit time token and <start> can also be a bare hour ("9 - 11 AM")
//   - or a single explicit time token: "9:30 AM", "18:00", "14h30", "14h", "8.30am", "4pm"
const TIME_EXPR_RE =
  /\b(\d{1,2})(?:(?:[:.](\d{2})(?:[:.]\d{2})?)|([hH])(\d{2})?)?\s*(am|pm)?(?![:.\d])(?:\s*(?:[-–—]|\bto\b)\s*(\d{1,2})(?:(?:[:.](\d{2})(?:[:.]\d{2})?)|([hH])(\d{2})?)?\s*(am|pm)?(?![:.\d]))?/gi;

function extractTimesFromSegment(segment: string): Array<{ hour: number; minute: number; durationMinutes: number }> {
  const cleaned = preprocessTimeText(segment);
  const results: Array<{ hour: number; minute: number; durationMinutes: number }> = [];
  TIME_EXPR_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = TIME_EXPR_RE.exec(cleaned)) !== null) {
    const [, h1, cMin1, hSep1, hMin1, mer1, h2, cMin2, hSep2, hMin2, mer2] = m;
    if (h2 !== undefined) {
      const endTok = parseSingleTimeToken(h2, cMin2, hSep2, hMin2, mer2);
      if (endTok) {
        const endHour = resolveHour24(endTok);
        if (endHour !== null) {
          // In a range, <start> may be a bare hour (e.g. "9 - 11 AM" or "2 - 4:30 PM")
          const startMinVal = cMin1 !== undefined ? Number(cMin1) : hMin1 ? Number(hMin1) : 0;
          const startTok: RawTimeToken = {
            rawHour: Number(h1),
            minute: startMinVal,
            meridiem: mer1 ? (mer1.toLowerCase() as 'am' | 'pm') : undefined
          };
          const endTotal = endHour * 60 + endTok.minute;
          let startHour: number | null = null;
          if (startTok.meridiem) {
            startHour = resolveHour24(startTok);
          } else if (endTok.meridiem && startTok.rawHour >= 1 && startTok.rawHour <= 12) {
            const withSameMer = resolveHour24(startTok, endTok.meridiem);
            if (withSameMer !== null && withSameMer * 60 + startTok.minute < endTotal) {
              startHour = withSameMer;
            } else {
              const altMer = endTok.meridiem === 'pm' ? 'am' : 'pm';
              startHour = resolveHour24(startTok, altMer);
            }
          } else {
            startHour = resolveHour24(startTok);
          }

          if (startHour !== null) {
            const startTotal = startHour * 60 + startTok.minute;
            let diff = endTotal - startTotal;
            if (diff <= 0) diff += 24 * 60;
            const durationMinutes = diff > 0 && diff <= 16 * 60 ? diff : DEFAULT_DURATION_MINUTES;
            results.push({ hour: startHour, minute: startTok.minute, durationMinutes });
            continue;
          }
        }
      }
    }

    // Not a valid range; try parsing group 1 as a standalone explicit time token.
    const singleTok = parseSingleTimeToken(h1, cMin1, hSep1, hMin1, mer1);
    if (!singleTok) continue;
    const hour = resolveHour24(singleTok);
    if (hour === null) continue;
    results.push({ hour, minute: singleTok.minute, durationMinutes: DEFAULT_DURATION_MINUTES });
  }
  return results;
}

function normalizeSlotsInput(input: ServiceSlot[] | string): ServiceSlot[] {
  if (typeof input === 'string') {
    try {
      const parsed = JSON.parse(input);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((s) => s && typeof s.day === 'string' && typeof s.time === 'string')
        .map((s) => ({ day: s.day.trim(), time: s.time.trim() }))
        .filter((s) => s.day.length > 0 || s.time.length > 0);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(input)) return [];
  return input
    .filter((s) => s && (typeof s.day === 'string' || typeof s.time === 'string'))
    .map((s) => ({ day: String(s.day || '').trim(), time: String(s.time || '').trim() }))
    .filter((s) => s.day.length > 0 || s.time.length > 0);
}

/**
 * Parses `ServiceSlot` entries (12h, 24h, `14h30`, `8.30am - 10.30am`, multi-service
 * strings like `8:00 AM & 10:30 AM`, weekday names, and Seventh-day Adventist Sabbath)
 * into structured weekly occurrences, falling back gracefully to Sunday 09:00 (120 min)
 * (or Saturday 09:00 for SDA churches) when unparseable.
 */
export function parseServiceSchedule(
  input: ServiceSlot[] | string,
  options: ParseScheduleOptions = {}
): ParsedServiceOccurrence[] {
  const isSda =
    Boolean(options.isSda) ||
    /\b(adventist|sda)\b/i.test(`${options.denomination || ''} ${options.churchName || ''}`);
  const defaultWeekday = isSda ? 6 : 0;
  const defaultLabel = isSda ? 'Sabbath Worship' : 'Sunday Worship';

  const slots = normalizeSlotsInput(input);
  const occurrences: ParsedServiceOccurrence[] = [];
  const seen = new Set<string>();

  for (const slot of slots) {
    const slotWeekday = detectWeekday(slot.day) ?? detectWeekday(slot.time);
    const segments = (slot.time || slot.day).split(/\s*(?:&|,|;|\/|\||\band\b)\s*/i).filter(Boolean);

    for (const seg of segments) {
      const segWeekday = detectWeekday(seg) ?? slotWeekday ?? defaultWeekday;
      let times = extractTimesFromSegment(seg);
      if (times.length === 0 && slot.time && seg === slot.time) {
        times = extractTimesFromSegment(slot.day);
      }
      const label = slot.day || (segWeekday === 6 && isSda ? 'Sabbath Worship' : defaultLabel);
      for (const t of times) {
        const key = `${segWeekday}:${t.hour}:${t.minute}`;
        if (seen.has(key)) continue;
        seen.add(key);
        occurrences.push({
          weekday: segWeekday,
          hour: t.hour,
          minute: t.minute,
          durationMinutes: t.durationMinutes,
          label
        });
      }
    }
  }

  if (occurrences.length === 0) {
    return [
      {
        weekday: defaultWeekday,
        hour: 9,
        minute: 0,
        durationMinutes: DEFAULT_DURATION_MINUTES,
        label: defaultLabel
      }
    ];
  }

  return occurrences;
}

export function formatServiceTime12h(hour: number, minute: number): string {
  const h = ((hour % 24) + 24) % 24;
  const mer = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(minute).padStart(2, '0')} ${mer}`;
}

/**
 * Formats the live smartphone service status banner in the church's local IANA time zone.
 */
export function formatServiceCountdown(
  church: Pick<ChurchRecord, 'country' | 'services_json' | 'denomination' | 'name'>,
  at: Date = new Date()
): string {
  const iana = getCountryTimeZone(church.country);
  const local = getZonedDateParts(iana, at);
  const nowMin = local.hour * 60 + local.minute;
  const isSda = /\b(adventist|sda)\b/i.test(`${church.denomination || ''} ${church.name || ''}`);
  const rawSlots = normalizeSlotsInput(church.services_json);
  const hasConfiguredTimes =
    rawSlots.length > 0 && rawSlots.some((s) => extractTimesFromSegment(s.time || s.day).length > 0);
  const schedule = parseServiceSchedule(rawSlots, {
    isSda,
    denomination: church.denomination,
    churchName: church.name
  });

  if (!hasConfiguredTimes) {
    const primaryDay = isSda ? 6 : 0;
    const title = isSda ? 'Sabbath Worship' : 'Sunday Worship';
    const daysUntil = (primaryDay - local.weekday + 7) % 7;
    if (daysUntil === 0) return `${title} Today · Welcome!`;
    if (daysUntil === 1) return `Next ${title}: Tomorrow`;
    return `Next ${title} in ${daysUntil} days`;
  }

  let best = schedule[0];
  let bestDeltaMin = Number.POSITIVE_INFINITY;
  let activeToday: ParsedServiceOccurrence | null = null;

  for (const occ of schedule) {
    const startMin = occ.hour * 60 + occ.minute;
    let daysUntil = (occ.weekday - local.weekday + 7) % 7;
    if (daysUntil === 0) {
      if (nowMin < startMin + occ.durationMinutes) {
        if (!activeToday || startMin < activeToday.hour * 60 + activeToday.minute) {
          activeToday = occ;
        }
      } else if (schedule.length > 1) {
        daysUntil = 7;
      }
    }
    const deltaMin = daysUntil * 1440 + (startMin - nowMin);
    const rankMin = deltaMin < -occ.durationMinutes && schedule.length > 1 ? deltaMin + 7 * 1440 : deltaMin;
    if (rankMin < bestDeltaMin) {
      bestDeltaMin = rankMin;
      best = occ;
    }
  }

  if (activeToday) {
    const title =
      activeToday.weekday === 0
        ? 'Sunday Worship'
        : activeToday.weekday === 6 && isSda
          ? 'Sabbath Worship'
          : activeToday.label || 'Worship Service';
    return `${title} Today · Welcome!`;
  }

  const daysUntil = (best.weekday - local.weekday + 7) % 7;
  const title =
    best.weekday === 0
      ? 'Sunday Worship'
      : best.weekday === 6 && isSda
        ? 'Sabbath Worship'
        : 'Service';
  if (daysUntil === 0) {
    return `${title === 'Service' ? best.label || 'Worship Service' : title} Today · Welcome!`;
  }
  const timeStr = formatServiceTime12h(best.hour, best.minute);
  if (daysUntil === 1) {
    return `Next ${title}: Tomorrow · ${timeStr}`;
  }
  return `Next ${title} in ${daysUntil} days · ${timeStr}`;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatIcsLocalDateTime(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second = 0
): string {
  return `${String(year).padStart(4, '0')}${pad2(month)}${pad2(day)}T${pad2(hour)}${pad2(minute)}${pad2(second)}`;
}

export function formatIcsUtcTimestamp(d: Date): string {
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

export function formatIcsUtcOffset(offsetMinutes: number): string {
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const abs = Math.abs(offsetMinutes);
  const hh = pad2(Math.floor(abs / 60));
  const mm = pad2(abs % 60);
  return `${sign}${hh}${mm}`;
}

/**
 * Escapes RFC 5545 §3.3.11 TEXT property values (`\\`, `\;`, `\,`, `\n`).
 */
export function escapeIcsText(value: string): string {
  return String(value ?? '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

/**
 * Folds an iCalendar content line so every physical line is <= 75 UTF-8 octets
 * per RFC 5545 §3.1 (`\r\n ` continuation), without splitting multi-byte UTF-8 characters.
 */
export function foldIcsLine(line: string): string {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 75) return line;
  const parts: string[] = [];
  let current = '';
  let currentBytes = 0;
  for (const ch of line) {
    const chBytes = encoder.encode(ch).length;
    if (currentBytes + chBytes > 75 && current.length > 0) {
      parts.push(current);
      current = ` ${ch}`;
      currentBytes = 1 + chBytes;
    } else {
      current += ch;
      currentBytes += chBytes;
    }
  }
  if (current.length > 0) parts.push(current);
  return parts.join('\r\n');
}

/**
 * Generates an RFC 5545 §3.6.5 `VTIMEZONE` block dynamically from `Intl.DateTimeFormat`
 * so Google Calendar, Apple Calendar, Microsoft Outlook, and Proton Calendar all resolve
 * `DTSTART;TZID=<iana>` and `RRULE:FREQ=WEEKLY` accurately across DST transitions.
 */
export function buildVTimezoneLines(timeZone: string, refDate: Date = new Date()): string[] {
  const safeTz = normalizeIanaTimeZone(timeZone) || FALLBACK_TIMEZONE;
  const refYear = refDate.getUTCFullYear();
  const cacheKey = `${safeTz}:${refYear}`;
  const cached = vtimezoneCache.get(cacheKey);
  if (cached) return cached;
  if (vtimezoneCache.size > 512) vtimezoneCache.clear();

  const startMs = Date.UTC(refYear - 1, 0, 1, 0, 0, 0);
  const endMs = Date.UTC(refYear + 2, 0, 1, 0, 0, 0);
  const stepMs = 14 * 24 * 3600_000;

  interface Transition {
    fromOffset: number;
    toOffset: number;
    isDaylight: boolean;
    localStart: string;
  }

  const transitions: Transition[] = [];
  let prevMs = startMs;
  let prevOff = getTimeZoneOffsetMinutes(safeTz, new Date(prevMs));

  for (let currMs = startMs + stepMs; currMs <= endMs; currMs += stepMs) {
    const currOff = getTimeZoneOffsetMinutes(safeTz, new Date(currMs));
    if (currOff !== prevOff) {
      let loMin = Math.floor(prevMs / 60_000);
      let hiMin = Math.floor(currMs / 60_000);
      while (hiMin - loMin > 1) {
        const midMin = Math.floor((loMin + hiMin) / 2);
        const midOff = getTimeZoneOffsetMinutes(safeTz, new Date(midMin * 60_000));
        if (midOff === prevOff) {
          loMin = midMin;
        } else {
          hiMin = midMin;
        }
      }
      const fromOffset = getTimeZoneOffsetMinutes(safeTz, new Date((hiMin - 1) * 60_000));
      const toOffset = getTimeZoneOffsetMinutes(safeTz, new Date(hiMin * 60_000));
      if (fromOffset !== toOffset) {
        // Local wall-clock time at transition onset expressed in TZOFFSETFROM
        const onsetLocal = new Date(hiMin * 60_000 + fromOffset * 60_000);
        const localStart = formatIcsLocalDateTime(
          onsetLocal.getUTCFullYear(),
          onsetLocal.getUTCMonth() + 1,
          onsetLocal.getUTCDate(),
          onsetLocal.getUTCHours(),
          onsetLocal.getUTCMinutes(),
          0
        );
        transitions.push({
          fromOffset,
          toOffset,
          isDaylight: toOffset > fromOffset,
          localStart
        });
      }
    }
    prevMs = currMs;
    prevOff = currOff;
  }

  const lines: string[] = ['BEGIN:VTIMEZONE', `TZID:${safeTz}`, `X-LIC-LOCATION:${safeTz}`];

  if (transitions.length === 0) {
    const offStr = formatIcsUtcOffset(getTimeZoneOffsetMinutes(safeTz, refDate));
    lines.push(
      'BEGIN:STANDARD',
      'DTSTART:19700101T000000',
      `TZOFFSETFROM:${offStr}`,
      `TZOFFSETTO:${offStr}`,
      'END:STANDARD'
    );
  } else {
    const groups = new Map<string, Transition[]>();
    for (const tr of transitions) {
      const key = `${tr.isDaylight ? 'DAYLIGHT' : 'STANDARD'}:${tr.fromOffset}:${tr.toOffset}`;
      const list = groups.get(key) || [];
      list.push(tr);
      groups.set(key, list);
    }
    for (const list of groups.values()) {
      const first = list[0];
      const comp = first.isDaylight ? 'DAYLIGHT' : 'STANDARD';
      lines.push(
        `BEGIN:${comp}`,
        `DTSTART:${first.localStart}`,
        ...list.slice(1).map((t) => `RDATE:${t.localStart}`),
        `TZOFFSETFROM:${formatIcsUtcOffset(first.fromOffset)}`,
        `TZOFFSETTO:${formatIcsUtcOffset(first.toOffset)}`,
        `END:${comp}`
      );
    }
  }

  lines.push('END:VTIMEZONE');
  vtimezoneCache.set(cacheKey, lines);
  return lines;
}

const MONTH_INDEX: Record<string, number> = {
  jan: 1, january: 1,
  feb: 2, february: 2,
  mar: 3, march: 3,
  apr: 4, april: 4,
  may: 5,
  jun: 6, june: 6,
  jul: 7, july: 7,
  aug: 8, august: 8,
  sep: 9, sept: 9, september: 9,
  oct: 10, october: 10,
  nov: 11, november: 11,
  dec: 12, december: 12
};

interface ParsedNoticeStart {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  durationMinutes: number;
}

function parseNoticeDateTime(
  notice: ChurchNotice,
  refLocal: ZonedDateParts,
  defaultHour: number,
  defaultMinute: number
): ParsedNoticeStart | null {
  const raw = String(notice.event_date || '').trim();
  if (!raw) return null;

  let year: number | null = null;
  let month: number | null = null;
  let day: number | null = null;
  let remainder = raw;

  // 1. ISO date YYYY-MM-DD
  const isoMatch = raw.match(/\b(20\d{2})-(\d{1,2})-(\d{1,2})\b/);
  if (isoMatch) {
    year = Number(isoMatch[1]);
    month = Number(isoMatch[2]);
    day = Number(isoMatch[3]);
    remainder = raw.replace(isoMatch[0], ' ');
  }

  // 2. Day + Month name ("Sat 10 Jan · 3 PM", "10 January 2027") or Month name + Day ("Jan 10, 2027")
  if (month === null || day === null) {
    const dmMatch = raw.match(
      /\b(\d{1,2})(?:st|nd|rd|th)?\s+(?:of\s+)?(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b(?:\s*,?\s*(20\d{2}))?/i
    );
    const mdMatch =
      !dmMatch &&
      raw.match(
        /\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:\s*,?\s*(20\d{2}))?/i
      );

    if (dmMatch) {
      day = Number(dmMatch[1]);
      month = MONTH_INDEX[dmMatch[2].toLowerCase()];
      if (dmMatch[3]) year = Number(dmMatch[3]);
      remainder = raw.replace(dmMatch[0], ' ');
    } else if (mdMatch) {
      month = MONTH_INDEX[mdMatch[1].toLowerCase()];
      day = Number(mdMatch[2]);
      if (mdMatch[3]) year = Number(mdMatch[3]);
      remainder = raw.replace(mdMatch[0], ' ');
    }
  }

  if (month === null || day === null || month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  if (year === null) {
    const labelYear = String(notice.month_label || '').match(/\b(20\d{2})\b/);
    if (labelYear) {
      year = Number(labelYear[1]);
    } else {
      year = month < refLocal.month ? refLocal.year + 1 : refLocal.year;
    }
  }

  // Validate real calendar date (e.g. reject Feb 30)
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() + 1 !== month ||
    check.getUTCDate() !== day
  ) {
    return null;
  }

  const times = extractTimesFromSegment(remainder);
  const firstTime = times[0];
  return {
    year,
    month,
    day,
    hour: firstTime ? firstTime.hour : defaultHour,
    minute: firstTime ? firstTime.minute : defaultMinute,
    durationMinutes: firstTime ? firstTime.durationMinutes : DEFAULT_DURATION_MINUTES
  };
}

/**
 * Computes the next occurrence of a weekly `ParsedServiceOccurrence` in `timeZone` at or after `at`.
 */
export function getNextServiceOccurrence(
  occ: ParsedServiceOccurrence,
  timeZone: string,
  at: Date = new Date()
): {
  startLocal: string;
  endLocal: string;
  startUtc: Date;
  endUtc: Date;
  byDay: string;
} {
  const safeTz = normalizeIanaTimeZone(timeZone) || FALLBACK_TIMEZONE;
  const nowLocal = getZonedDateParts(safeTz, at);
  let daysAhead = (occ.weekday - nowLocal.weekday + 7) % 7;

  if (daysAhead === 0) {
    const todayStartUtc = zonedLocalToUtc(
      safeTz,
      nowLocal.year,
      nowLocal.month,
      nowLocal.day,
      occ.hour,
      occ.minute,
      0
    );
    if (todayStartUtc.getTime() <= at.getTime()) {
      daysAhead = 7;
    }
  }

  const targetCal = new Date(Date.UTC(nowLocal.year, nowLocal.month - 1, nowLocal.day + daysAhead));
  const y = targetCal.getUTCFullYear();
  const m = targetCal.getUTCMonth() + 1;
  const d = targetCal.getUTCDate();

  const startLocal = formatIcsLocalDateTime(y, m, d, occ.hour, occ.minute, 0);
  const startUtc = zonedLocalToUtc(safeTz, y, m, d, occ.hour, occ.minute, 0);
  const endUtc = new Date(startUtc.getTime() + occ.durationMinutes * 60_000);
  const endParts = getZonedDateParts(safeTz, endUtc);
  const endLocal = formatIcsLocalDateTime(
    endParts.year,
    endParts.month,
    endParts.day,
    endParts.hour,
    endParts.minute,
    endParts.second
  );

  return {
    startLocal,
    endLocal,
    startUtc,
    endUtc,
    byDay: BYDAY_CODES[occ.weekday] || 'SU'
  };
}

/**
 * Generates an RFC 5545 compliant `.ics` calendar feed for the church's weekly services
 * and dated Monthly Village Noticeboard events in the church's real IANA time zone.
 *
 * Preserves the `@openchurch-africa` UID domain suffix (and `${slug}-weekly-worship@openchurch-africa`
 * on the primary Sunday/Sabbath service) so existing calendar subscribers never get duplicates.
 */
export function buildChurchCalendarIcs(
  church: ChurchRecord,
  notices: ChurchNotice[] = [],
  at: Date = new Date()
): string {
  const timeZone = getCountryTimeZone(church.country);
  const isSda = /\b(adventist|sda)\b/i.test(`${church.denomination || ''} ${church.name || ''}`);
  const primaryDay = isSda ? 6 : 0;

  const rawSlots = normalizeSlotsInput(church.services_json);
  const schedule = parseServiceSchedule(rawSlots, {
    isSda,
    denomination: church.denomination,
    churchName: church.name
  });

  // Identify primary worship occurrence so it keeps `${slug}-weekly-worship@openchurch-africa`
  let primaryIndex = schedule.findIndex((o) => o.weekday === primaryDay);
  if (primaryIndex < 0) primaryIndex = 0;

  const location = church.directions || church.area || `${church.city}, ${church.country}`;
  const nowLocal = getZonedDateParts(timeZone, at);

  const datedNotices: Array<{ notice: ChurchNotice; parsed: ParsedNoticeStart }> = [];
  const undatedNoticeNotes: string[] = [];
  for (const n of notices.slice(0, 12)) {
    const primaryOcc = schedule[primaryIndex];
    const parsed = parseNoticeDateTime(n, nowLocal, primaryOcc.hour, primaryOcc.minute);
    if (parsed) {
      datedNotices.push({ notice: n, parsed });
    } else if (n.title) {
      const tag = n.event_date || n.month_label;
      undatedNoticeNotes.push(tag ? `${n.title} (${tag})` : n.title);
    }
  }

  const descriptionLines = [
    church.announcement,
    rawSlots.length > 0 ? `Services: ${rawSlots.map((s) => `${s.day} ${s.time}`.trim()).join(', ')}` : '',
    undatedNoticeNotes.length > 0 ? `Notices: ${undatedNoticeNotes.join('; ')}` : '',
    church.phone ? `Phone: ${church.phone}` : ''
  ].filter(Boolean);
  const escapedDescription = escapeIcsText(descriptionLines.join('\n'));
  const escapedLocation = escapeIcsText(location);
  const dtStamp = formatIcsUtcTimestamp(at);

  const rawLines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//OpenChurch Africa//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(church.name)}`,
    `X-WR-TIMEZONE:${timeZone}`,
    ...buildVTimezoneLines(timeZone, at)
  ];

  for (let i = 0; i < schedule.length; i++) {
    const occ = schedule[i];
    const next = getNextServiceOccurrence(occ, timeZone, at);
    const uid =
      i === primaryIndex
        ? `${church.slug}-weekly-worship@openchurch-africa`
        : `${church.slug}-service-${next.byDay.toLowerCase()}-${pad2(occ.hour)}${pad2(occ.minute)}@openchurch-africa`;
    const summaryText = `${church.name} — ${occ.label}`;
    const escapedSummary = escapeIcsText(summaryText);

    rawLines.push(
      'BEGIN:VEVENT',
      `UID:${uid}`,
      `DTSTAMP:${dtStamp}`,
      `DTSTART;TZID=${timeZone}:${next.startLocal}`,
      `DTEND;TZID=${timeZone}:${next.endLocal}`,
      `RRULE:FREQ=WEEKLY;BYDAY=${next.byDay}`,
      `SUMMARY:${escapedSummary}`,
      `LOCATION:${escapedLocation}`,
      `DESCRIPTION:${escapedDescription}`,
      'BEGIN:VALARM',
      'TRIGGER:-PT24H',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeIcsText(`Tomorrow: ${summaryText}`)}`,
      'END:VALARM',
      'BEGIN:VALARM',
      'TRIGGER:-PT2H',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeIcsText(`In 2 hours: ${summaryText}`)}`,
      'END:VALARM',
      'END:VEVENT'
    );
  }

  for (const { notice, parsed } of datedNotices) {
    const startLocal = formatIcsLocalDateTime(
      parsed.year,
      parsed.month,
      parsed.day,
      parsed.hour,
      parsed.minute,
      0
    );
    const startUtc = zonedLocalToUtc(
      timeZone,
      parsed.year,
      parsed.month,
      parsed.day,
      parsed.hour,
      parsed.minute,
      0
    );
    const endUtc = new Date(startUtc.getTime() + parsed.durationMinutes * 60_000);
    const endParts = getZonedDateParts(timeZone, endUtc);
    const endLocal = formatIcsLocalDateTime(
      endParts.year,
      endParts.month,
      endParts.day,
      endParts.hour,
      endParts.minute,
      endParts.second
    );
    const noticeSummary = `${church.name}: ${notice.title}`;
    const noticeDesc = [notice.body, notice.event_date, notice.month_label].filter(Boolean).join('\n') || church.name;

    rawLines.push(
      'BEGIN:VEVENT',
      `UID:${church.slug}-notice-${notice.id}@openchurch-africa`,
      `DTSTAMP:${dtStamp}`,
      `DTSTART;TZID=${timeZone}:${startLocal}`,
      `DTEND;TZID=${timeZone}:${endLocal}`,
      `SUMMARY:${escapeIcsText(noticeSummary)}`,
      `LOCATION:${escapedLocation}`,
      `DESCRIPTION:${escapeIcsText(noticeDesc)}`,
      'BEGIN:VALARM',
      'TRIGGER:-PT24H',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeIcsText(`Tomorrow: ${noticeSummary}`)}`,
      'END:VALARM',
      'BEGIN:VALARM',
      'TRIGGER:-PT2H',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeIcsText(`In 2 hours: ${noticeSummary}`)}`,
      'END:VALARM',
      'END:VEVENT'
    );
  }

  rawLines.push('END:VCALENDAR');
  return `${rawLines.map(foldIcsLine).join('\r\n')}\r\n`;
}
