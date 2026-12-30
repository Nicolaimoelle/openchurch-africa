/**
 * Play Brand Signature Pieces for OpenChurch:
 *  - #1 Live Service Status Pulse (IANA local time, server-rendered + tiny Intl.DateTimeFormat enhancer)
 *  - #3 20-Second 3-Tap "New Here?" Guided Visitor Advisor (accessible pill tabs, zero CLS, first_visit_json support)
 *
 * Restraint rules (Bang & Olufsen / Porsche standard):
 *  - Max 1 interactive chooser piece on the page (#visitor-advisor inside #visit)
 *  - Smooth 200ms transitions, prefers-reduced-motion: reduce honoured, >= 44px tap targets, WCAG AA contrast
 *  - Zero external dependencies, zero fabricated service times
 */
import type { ChurchRecord, MinistryItem, ServiceSlot } from '../types';
import { resolveLocale, t } from '../i18n';
import { spriteIcons as icons } from './icons';
import { escapeHtml, parseMinistries, parseServices } from './lite-detect';
import { countryToAlpha2 } from './our-father';

export type AdvisorChoiceId = 'family' | 'youth' | 'prayer';

export interface FirstVisitConfig {
  arrival?: string;
  dress?: string;
  children?: string;
  parking?: string;
  fellowship?: string;
  familyNote?: string;
  youthNote?: string;
  prayerNote?: string;
}

export interface ParsedServiceSlot {
  /** 0 = Sunday .. 6 = Saturday */
  weekday: number;
  /** Minutes since local midnight (0..1439), or null when no clock digits are present */
  startMin: number | null;
  /** Estimated service duration in minutes */
  durationMin: number;
  /** Service label from services_json, e.g. "Sunday Service" */
  label: string;
  /** Display time string, e.g. "9:30 AM" */
  timeText: string;
}

export interface ServicePulseState {
  state: 'live' | 'today' | 'tomorrow' | 'upcoming';
  isLive: boolean;
  text: string;
  timeZone: string;
}

export interface AdvisorRecommendation {
  id: AdvisorChoiceId;
  tabLabel: string;
  serviceBadge: string;
  ministryBadge: string;
  summary: string;
  detail: string;
  expectations: string;
  prefillNote: string;
  partySize: number;
  whatsappHref: string;
}

const COUNTRY_ALPHA2_TZ: Record<string, string> = {
  // Africa
  KE: 'Africa/Nairobi',
  UG: 'Africa/Kampala',
  TZ: 'Africa/Dar_es_Salaam',
  ET: 'Africa/Addis_Ababa',
  ER: 'Africa/Asmara',
  DJ: 'Africa/Djibouti',
  SO: 'Africa/Mogadishu',
  SS: 'Africa/Juba',
  SD: 'Africa/Khartoum',
  RW: 'Africa/Kigali',
  BI: 'Africa/Bujumbura',
  ZA: 'Africa/Johannesburg',
  ZM: 'Africa/Lusaka',
  ZW: 'Africa/Harare',
  MW: 'Africa/Blantyre',
  MZ: 'Africa/Maputo',
  BW: 'Africa/Gaborone',
  NA: 'Africa/Windhoek',
  LS: 'Africa/Maseru',
  SZ: 'Africa/Mbabane',
  EG: 'Africa/Cairo',
  NG: 'Africa/Lagos',
  CM: 'Africa/Douala',
  CD: 'Africa/Kinshasa',
  CG: 'Africa/Brazzaville',
  GA: 'Africa/Libreville',
  CF: 'Africa/Bangui',
  TD: 'Africa/Ndjamena',
  AO: 'Africa/Luanda',
  BJ: 'Africa/Porto-Novo',
  NE: 'Africa/Niamey',
  GH: 'Africa/Accra',
  CI: 'Africa/Abidjan',
  SN: 'Africa/Dakar',
  SL: 'Africa/Freetown',
  LR: 'Africa/Monrovia',
  GM: 'Africa/Banjul',
  GN: 'Africa/Conakry',
  ML: 'Africa/Bamako',
  BF: 'Africa/Ouagadougou',
  TG: 'Africa/Lome',
  CV: 'Atlantic/Cape_Verde',
  MG: 'Indian/Antananarivo',
  MU: 'Indian/Mauritius',
  // Americas
  BR: 'America/Sao_Paulo',
  MX: 'America/Mexico_City',
  CO: 'America/Bogota',
  PE: 'America/Lima',
  AR: 'America/Argentina/Buenos_Aires',
  CL: 'America/Santiago',
  VE: 'America/Caracas',
  EC: 'America/Guayaquil',
  BO: 'America/La_Paz',
  PY: 'America/Asuncion',
  UY: 'America/Montevideo',
  GT: 'America/Guatemala',
  HN: 'America/Tegucigalpa',
  SV: 'America/El_Salvador',
  NI: 'America/Managua',
  CR: 'America/Costa_Rica',
  PA: 'America/Panama',
  DO: 'America/Santo_Domingo',
  HT: 'America/Port-au-Prince',
  JM: 'America/Jamaica',
  TT: 'America/Port_of_Spain',
  US: 'America/New_York',
  CA: 'America/Toronto',
  // Europe, Asia & Oceania
  GB: 'Europe/London',
  IE: 'Europe/Dublin',
  DK: 'Europe/Copenhagen',
  SE: 'Europe/Stockholm',
  NO: 'Europe/Oslo',
  DE: 'Europe/Berlin',
  FR: 'Europe/Paris',
  ES: 'Europe/Madrid',
  PT: 'Europe/Lisbon',
  IT: 'Europe/Rome',
  NL: 'Europe/Amsterdam',
  BE: 'Europe/Brussels',
  CH: 'Europe/Zurich',
  PL: 'Europe/Warsaw',
  RO: 'Europe/Bucharest',
  UA: 'Europe/Kyiv',
  GR: 'Europe/Athens',
  PH: 'Asia/Manila',
  IN: 'Asia/Kolkata',
  ID: 'Asia/Jakarta',
  KR: 'Asia/Seoul',
  JP: 'Asia/Tokyo',
  SG: 'Asia/Singapore',
  MY: 'Asia/Kuala_Lumpur',
  PK: 'Asia/Karachi',
  LK: 'Asia/Colombo',
  LB: 'Asia/Beirut',
  JO: 'Asia/Amman',
  AU: 'Australia/Sydney',
  NZ: 'Pacific/Auckland',
  PG: 'Pacific/Port_Moresby',
  FJ: 'Pacific/Fiji'
};

const VALID_TZ_CACHE = new Map<string, boolean>();

function isValidTimeZone(tz: string): boolean {
  if (!tz) return false;
  const cached = VALID_TZ_CACHE.get(tz);
  if (cached !== undefined) return cached;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz });
    VALID_TZ_CACHE.set(tz, true);
    return true;
  } catch {
    VALID_TZ_CACHE.set(tz, false);
    return false;
  }
}

/** Resolves an IANA time zone for a church from an explicit timezone field or country name/code. */
export function resolveChurchTimeZone(country: string, explicitTimeZone?: string | null): string {
  const explicit = String(explicitTimeZone || '').trim();
  if (explicit && isValidTimeZone(explicit)) return explicit;

  const a2 = countryToAlpha2(country);
  if (a2 && COUNTRY_ALPHA2_TZ[a2] && isValidTimeZone(COUNTRY_ALPHA2_TZ[a2])) {
    return COUNTRY_ALPHA2_TZ[a2];
  }
  return 'Africa/Nairobi';
}

const WEEKDAY_PATTERNS: ReadonlyArray<[RegExp, number]> = [
  [/\b(sun(?:day)?|domin\w*|jumapili|lord'?s\s+day)\b/i, 0],
  [/\b(mon(?:day)?|lundi|jumatatu)\b/i, 1],
  [/\b(tue(?:s(?:day)?)?|mardi|jumanne)\b/i, 2],
  [/\b(wed(?:nesday)?|midweek|mercredi|jumatano)\b/i, 3],
  [/\b(thu(?:r(?:s(?:day)?)?)?|jeudi|alhamisi)\b/i, 4],
  [/\b(fri(?:day)?|kesha|vigil|vendredi|ijumaa)\b/i, 5],
  [/\b(sat(?:urday)?|sabbath|samedi|jumamosi)\b/i, 6]
];

function detectWeekday(text: string, fallbackWeekday: number): number {
  for (const [re, idx] of WEEKDAY_PATTERNS) {
    if (re.test(text)) return idx;
  }
  return fallbackWeekday;
}

function parseClockMinutes(raw: string, inheritedMeridiem?: 'AM' | 'PM'): number | null {
  const m = raw.trim().match(/(\d{1,2})(?:[:.](\d{2}))?\s*(a\.?m\.?|p\.?m\.?)?/i);
  if (!m) return null;
  let hour = Number(m[1]);
  const minute = m[2] ? Number(m[2]) : 0;
  if (!Number.isFinite(hour) || !Number.isFinite(minute) || minute < 0 || minute > 59 || hour > 24) {
    return null;
  }
  const merRaw = m[3] ? m[3].replace(/\./g, '').toUpperCase() : inheritedMeridiem;
  if (merRaw === 'PM') {
    if (hour < 12) hour += 12;
  } else if (merRaw === 'AM') {
    if (hour === 12) hour = 0;
  } else if (hour === 24) {
    hour = 0;
  }
  if (hour < 0 || hour > 23) return null;
  return hour * 60 + minute;
}

function parseTimeSegments(timeStr: string): Array<{ startMin: number | null; durationMin: number; display: string }> {
  const clean = timeStr.trim();
  if (!clean) return [{ startMin: null, durationMin: 120, display: '' }];

  const multiParts = clean.split(/\s*(?:&|,|\/|\band\b)\s*/i).filter(Boolean);
  if (multiParts.length > 1 && multiParts.every((p) => /\d/.test(p))) {
    const trailingMer = clean.match(/(a\.?m\.?|p\.?m\.?)\s*$/i);
    const fallbackMer = trailingMer
      ? (trailingMer[1].replace(/\./g, '').toUpperCase() as 'AM' | 'PM')
      : undefined;
    return multiParts.map((part) => ({
      startMin: parseClockMinutes(part, fallbackMer),
      durationMin: 120,
      display: part.trim()
    }));
  }

  const rangeParts = clean.split(/\s*(?:-|–|—|\bto\b)\s*/i);
  if (rangeParts.length === 2 && /\d/.test(rangeParts[0]) && /\d/.test(rangeParts[1])) {
    const endMerMatch = rangeParts[1].match(/(a\.?m\.?|p\.?m\.?)/i);
    const endMer = endMerMatch ? (endMerMatch[1].replace(/\./g, '').toUpperCase() as 'AM' | 'PM') : undefined;
    const endMin = parseClockMinutes(rangeParts[1], endMer);
    let startMer = endMer;
    const startHasOwnMer = /(a\.?m\.?|p\.?m\.?)/i.test(rangeParts[0]);
    if (!startHasOwnMer && endMer === 'PM') {
      const rawStartHr = Number((rangeParts[0].match(/(\d{1,2})/) || [])[1] || 0);
      const rawEndHr = Number((rangeParts[1].match(/(\d{1,2})/) || [])[1] || 0);
      if (rawEndHr === 12 || (rawStartHr >= 7 && rawStartHr < 12 && rawStartHr > rawEndHr)) {
        startMer = 'AM';
      }
    }
    const startMin = parseClockMinutes(rangeParts[0], startHasOwnMer ? undefined : startMer);
    let durationMin = 120;
    if (startMin !== null && endMin !== null && endMin > startMin) {
      durationMin = Math.min(300, Math.max(45, endMin - startMin));
    }
    const startDisplay = rangeParts[0].trim();
    const display = startHasOwnMer || !startMer ? startDisplay : `${startDisplay} ${startMer}`;
    return [{ startMin, durationMin, display }];
  }

  return [{ startMin: parseClockMinutes(clean), durationMin: 120, display: clean }];
}

/** Parses `church.services_json` into structured weekday + local clock-minute slots. */
export function parseServiceSchedule(
  servicesJson: string,
  church?: Pick<ChurchRecord, 'denomination' | 'name'>
): ParsedServiceSlot[] {
  const rawSlots = parseServices(servicesJson);
  const isSda = /adventist|\bsda\b/i.test(`${church?.denomination || ''} ${church?.name || ''}`);
  const defaultDay = isSda ? 6 : 0;
  const out: ParsedServiceSlot[] = [];

  for (const s of rawSlots) {
    const weekday = detectWeekday(`${s.day} ${s.time}`, defaultDay);
    for (const seg of parseTimeSegments(s.time)) {
      out.push({
        weekday,
        startMin: seg.startMin,
        durationMin: seg.durationMin,
        label: s.day,
        timeText: seg.display || s.time
      });
    }
  }
  return out;
}

/** Compact JSON tuple `[weekday, startMin, durationMin, label, timeText][]` for client live-pulse hydration. */
export function serializeScheduleForClient(slots: readonly ParsedServiceSlot[]): string {
  const timed = slots
    .filter((s): s is ParsedServiceSlot & { startMin: number } => s.startMin !== null)
    .slice(0, 8)
    .map((s) => [s.weekday, s.startMin, s.durationMin, s.label, s.timeText]);
  return JSON.stringify(timed);
}

const SHORT_WD_INDEX: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6
};

function getLocalClockInZone(now: Date, timeZone: string): { weekday: number; minuteOfDay: number } {
  let weekday = now.getUTCDay();
  let hour = now.getUTCHours();
  let minute = now.getUTCMinutes();
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23'
    }).formatToParts(now);
    for (const p of parts) {
      if (p.type === 'weekday' && SHORT_WD_INDEX[p.value] !== undefined) weekday = SHORT_WD_INDEX[p.value];
      if (p.type === 'hour') hour = Number(p.value) % 24;
      if (p.type === 'minute') minute = Number(p.value);
    }
  } catch {
    // Fallback to UTC if timeZone fails
  }
  return { weekday, minuteOfDay: hour * 60 + minute };
}

/** Computes the calm, authoritative Live Service Status Pulse in the church's local IANA time zone. */
export function computeServicePulse(
  slots: readonly ParsedServiceSlot[],
  options: {
    timeZone: string;
    locale?: string;
    now?: Date;
    isSda?: boolean;
  }
): ServicePulseState {
  const loc = resolveLocale(options.locale);
  const timeZone = isValidTimeZone(options.timeZone) ? options.timeZone : 'Africa/Nairobi';
  const now = options.now || new Date();
  const { weekday, minuteOfDay } = getLocalClockInZone(now, timeZone);
  const weekdayNames = t(loc, 'pulse.weekdays').split(',');
  const dayName = (idx: number) => weekdayNames[idx] || weekdayNames[0] || 'Sunday';

  const timed = slots.filter((s): s is ParsedServiceSlot & { startMin: number } => s.startMin !== null);
  if (timed.length > 0) {
    const WEEK_MINS = 10080;
    const nowWeekMin = weekday * 1440 + minuteOfDay;
    const DOORS_LEAD = 20;

    for (const slot of timed) {
      const startWeekMin = slot.weekday * 1440 + slot.startMin;
      const elapsedSinceOpen = (nowWeekMin - (startWeekMin - DOORS_LEAD) + WEEK_MINS) % WEEK_MINS;
      if (elapsedSinceOpen < DOORS_LEAD + (slot.durationMin || 120)) {
        return { state: 'live', isLive: true, text: t(loc, 'pulse.live'), timeZone };
      }
    }

    let best = timed[0];
    let bestDiff = WEEK_MINS;
    for (const slot of timed) {
      const startWeekMin = slot.weekday * 1440 + slot.startMin;
      const diff = (startWeekMin - nowWeekMin + WEEK_MINS) % WEEK_MINS;
      if (diff < bestDiff) {
        bestDiff = diff;
        best = slot;
      }
    }

    if (best.weekday === weekday && best.startMin > minuteOfDay) {
      const h = Math.floor(bestDiff / 60);
      const m = bestDiff % 60;
      const duration =
        h > 0 && m > 0
          ? t(loc, 'pulse.hm', { h, m })
          : h > 0
            ? t(loc, 'pulse.h', { h })
            : t(loc, 'pulse.m', { m });
      return {
        state: 'today',
        isLive: false,
        text: t(loc, 'pulse.todayIn', { duration }),
        timeZone
      };
    }

    if (best.weekday === (weekday + 1) % 7 && bestDiff <= 2880) {
      return {
        state: 'tomorrow',
        isLive: false,
        text: t(loc, 'pulse.tomorrowAt', { service: best.label, time: best.timeText }),
        timeZone
      };
    }

    return {
      state: 'upcoming',
      isLive: false,
      text: t(loc, 'pulse.nextAt', { day: dayName(best.weekday), time: best.timeText }),
      timeZone
    };
  }

  const targetDay = slots[0]?.weekday ?? (options.isSda ? 6 : 0);
  const daysUntil = (targetDay - weekday + 7) % 7;
  if (daysUntil === 0) {
    return { state: 'today', isLive: false, text: t(loc, 'countdown.today'), timeZone };
  }
  if (daysUntil === 1) {
    return {
      state: 'tomorrow',
      isLive: false,
      text: t(loc, 'pulse.tomorrowDay', { day: dayName(targetDay) }),
      timeZone
    };
  }
  return {
    state: 'upcoming',
    isLive: false,
    text: t(loc, 'pulse.nextDay', { day: dayName(targetDay) }),
    timeZone
  };
}

function cleanText(val: unknown, maxLen = 220): string | undefined {
  if (typeof val !== 'string') return undefined;
  const trimmed = val.trim().replace(/\s+/g, ' ').slice(0, maxLen);
  return trimmed.length > 0 ? trimmed : undefined;
}

/** Parses optional `church.first_visit_json` overrides safely with snake_case and camelCase support. */
export function parseFirstVisitConfig(raw?: string | null): FirstVisitConfig {
  if (!raw) return {};
  try {
    const obj = JSON.parse(raw);
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return {};
    const rec = obj as Record<string, unknown>;
    return {
      arrival: cleanText(rec.arrival ?? rec.arrival_time ?? rec.arrivalTime),
      dress: cleanText(rec.dress ?? rec.dress_code ?? rec.dressCode),
      children: cleanText(rec.children ?? rec.kids ?? rec.sunday_school ?? rec.sundaySchool),
      parking: cleanText(rec.parking ?? rec.transport),
      fellowship: cleanText(rec.fellowship ?? rec.after_service ?? rec.afterService),
      familyNote: cleanText(rec.family_note ?? rec.familyNote ?? rec.family),
      youthNote: cleanText(rec.youth_note ?? rec.youthNote ?? rec.youth),
      prayerNote: cleanText(rec.prayer_note ?? rec.prayerNote ?? rec.prayer)
    };
  } catch {
    return {};
  }
}

function pickService(services: readonly ServiceSlot[], pattern: RegExp, fallbackLabel: string): string {
  const matched = services.find((s) => pattern.test(`${s.day} ${s.time}`)) || services[0];
  return matched ? `${matched.day} · ${matched.time}` : fallbackLabel;
}

function pickMinistry(
  ministries: readonly MinistryItem[],
  pattern: RegExp,
  exclude?: RegExp
): MinistryItem | undefined {
  return ministries.find(
    (m) => (!exclude || !exclude.test(m.name)) && pattern.test(`${m.name} ${m.description}`)
  );
}

function buildAdvisorWaHref(phoneOrWa: string, message: string): string {
  const digits = String(phoneOrWa || '').replace(/\D/g, '');
  if (!digits) return '';
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/** Builds the 3 tailored visitor paths from the church's real services, ministries, and first_visit_json. */
export function buildVisitorAdvisorRecommendations(
  church: ChurchRecord,
  locale = 'en'
): Record<AdvisorChoiceId, AdvisorRecommendation> {
  const loc = resolveLocale(locale);
  const services = parseServices(church.services_json);
  const ministries = parseMinistries(church.ministries_json);
  const cfg = parseFirstVisitConfig(church.first_visit_json);
  const fallbackService = t(loc, 'services.fallbackTitle');
  const waPhone = church.whatsapp || church.phone;

  const arrivalBase = cfg.arrival || t(loc, 'advisor.default.arrival');
  const dressAndFellowship =
    cfg.dress || cfg.fellowship
      ? `${cfg.dress || t(loc, 'advisor.default.dress')} ${cfg.fellowship || t(loc, 'advisor.default.fellowship')}`
      : t(loc, 'advisor.default.dressAndFellowship');
  const expectations = [arrivalBase, cfg.parking, dressAndFellowship].filter(Boolean).join(' ');

  const familyService = pickService(
    services,
    /\b(family|sunday|morning|first|main|worship|mass|sabbath)\b/i,
    fallbackService
  );
  const familyMin = pickMinistry(ministries, /\b(child|kid|sunday school|nursery|junior|family)\b/i);
  const familyDetail =
    cfg.children ||
    (familyMin
      ? `${familyMin.name}${familyMin.description ? ` — ${familyMin.description}` : ''}`
      : t(loc, 'advisor.default.children'));

  const youthService = pickService(
    services,
    /\b(youth|young|student|contemporary|second|evening|saturday)\b/i,
    fallbackService
  );
  const youthMin = pickMinistry(
    ministries,
    /\b(youth|young|student|campus|college|choir|fellowship|community)\b/i
  );
  const youthDetail = youthMin
    ? `${youthMin.name}${youthMin.schedule ? ` (${youthMin.schedule})` : ''}${youthMin.description ? ` — ${youthMin.description}` : ''}`
    : t(loc, 'advisor.youth.defaultCommunity');

  const prayerService = pickService(
    services,
    /\b(early|first|prayer|morning|sunday|sabbath|midweek|wednesday)\b/i,
    fallbackService
  );
  const prayerMin = pickMinistry(
    ministries,
    /\b(prayer|intercess|bible|study|worship|choir)\b/i,
    /\b(youth|young|student|child|kid|sunday school|nursery)\b/i
  );
  const prayerDetail = prayerMin
    ? `${t(loc, 'advisor.prayer.defaultQuiet')} (${prayerMin.name})`
    : t(loc, 'advisor.prayer.defaultQuiet');

  return {
    family: {
      id: 'family',
      tabLabel: t(loc, 'advisor.tab.family'),
      serviceBadge: t(loc, 'advisor.recommendedPrefix', { service: familyService }),
      ministryBadge: familyMin
        ? `${familyMin.name}${familyMin.schedule ? ` · ${familyMin.schedule}` : ''}`
        : t(loc, 'advisor.family.defaultMinistry'),
      summary: cfg.familyNote || t(loc, 'advisor.family.summary'),
      detail: familyDetail,
      expectations,
      prefillNote: t(loc, 'advisor.prefill.family'),
      partySize: 3,
      whatsappHref: buildAdvisorWaHref(waPhone, t(loc, 'advisor.wa.family', { church: church.name }))
    },
    youth: {
      id: 'youth',
      tabLabel: t(loc, 'advisor.tab.youth'),
      serviceBadge: t(loc, 'advisor.recommendedPrefix', { service: youthService }),
      ministryBadge: youthMin
        ? `${youthMin.name}${youthMin.schedule ? ` · ${youthMin.schedule}` : ''}`
        : t(loc, 'advisor.youth.defaultMinistry'),
      summary: cfg.youthNote || t(loc, 'advisor.youth.summary'),
      detail: youthDetail,
      expectations,
      prefillNote: t(loc, 'advisor.prefill.youth'),
      partySize: 1,
      whatsappHref: buildAdvisorWaHref(waPhone, t(loc, 'advisor.wa.youth', { church: church.name }))
    },
    prayer: {
      id: 'prayer',
      tabLabel: t(loc, 'advisor.tab.prayer'),
      serviceBadge: t(loc, 'advisor.recommendedPrefix', { service: prayerService }),
      ministryBadge: prayerMin
        ? `${prayerMin.name}${prayerMin.schedule ? ` · ${prayerMin.schedule}` : ''}`
        : t(loc, 'advisor.prayer.defaultMinistry'),
      summary: cfg.prayerNote || t(loc, 'advisor.prayer.summary'),
      detail: prayerDetail,
      expectations,
      prefillNote: t(loc, 'advisor.prefill.prayer'),
      partySize: 1,
      whatsappHref: buildAdvisorWaHref(waPhone, t(loc, 'advisor.wa.prayer', { church: church.name }))
    }
  };
}

const ADVISOR_ORDER: readonly AdvisorChoiceId[] = ['family', 'youth', 'prayer'];

/** Renders the 3-choice Play Brand Guided Visitor Advisor inside `#visit`. */
export function renderVisitorAdvisorModernHtml(church: ChurchRecord, locale = 'en'): string {
  const loc = resolveLocale(locale);
  const recs = buildVisitorAdvisorRecommendations(church, loc);
  const waDigits = String(church.whatsapp || church.phone || '').replace(/\D/g, '');

  const tabsHtml = ADVISOR_ORDER.map((id, idx) => {
    const rec = recs[id];
    const sel = idx === 0;
    return `<button type="button" role="tab" id="adv-t-${id}" aria-selected="${sel}" aria-controls="adv-p-${id}" tabindex="${sel ? '0' : '-1'}">${escapeHtml(rec.tabLabel)}</button>`;
  }).join('');

  const panelsHtml = ADVISOR_ORDER.map((id, idx) => {
    const rec = recs[id];
    return `<div role="tabpanel" id="adv-p-${id}" aria-labelledby="adv-t-${id}"${idx === 0 ? '' : ' hidden'} data-party="${rec.partySize}"><div class="adv-m"><span class="tag">${escapeHtml(rec.serviceBadge)}</span><b>${escapeHtml(rec.ministryBadge)}</b></div><p class="adv-s">${escapeHtml(rec.summary)}</p><p class="snote">${escapeHtml(rec.detail)}</p></div>`;
  }).join('');

  const initialWa = recs.family.whatsappHref;

  return `<div id="visitor-advisor" class="pnl adv" data-r><div class="adv-h"><div><span class="eys">${escapeHtml(t(loc, 'advisor.eyebrow'))}</span><h3 id="adv-title" class="pt">${escapeHtml(t(loc, 'advisor.title'))}</h3></div><p class="snote">${escapeHtml(t(loc, 'advisor.lead'))}</p></div><div class="adv-tabs" role="tablist" aria-labelledby="adv-title">${tabsHtml}</div><div class="adv-b">${panelsHtml}<p class="adv-e">${escapeHtml(recs.family.expectations)}</p></div><div class="br mt"><a class="btn bp" href="/c/${escapeHtml(church.slug)}/calendar.ics">${icons.calendar(15)} ${escapeHtml(t(loc, 'advisor.action.calendar'))}</a>${initialWa ? `<a id="adv-wa" class="btn bo" data-ph="${escapeHtml(waDigits)}" href="${escapeHtml(initialWa)}" target="_blank">${icons.whatsapp(15)} ${escapeHtml(t(loc, 'advisor.action.whatsapp'))}</a>` : ''}<a id="adv-plan" class="btn ${initialWa ? 'bg' : 'bo'}" href="#visit-form">${escapeHtml(t(loc, 'advisor.action.planVisit'))}</a></div></div>`;
}

/** Play Brand Signature CSS (200ms restraint, >=44px targets, reduced-motion safe). */
export const PLAYBRAND_SIGNATURE_CSS = `
.ldot.live{background:#fbbf24;box-shadow:0 0 0 4px #fbbf2440}
.hpulse{gap:8px;padding:6px 13px;background:#fff1;border:1px solid #f0c49742;color:#f5f3ef}
.adv{margin:0 0 28px}
.adv-h{align-items:flex-end;gap:10px 24px}
.adv-h .pt{margin:0}
.adv-tabs{grid-template-columns:repeat(3,1fr);gap:10px}
.adv [role=tab]{min-height:46px;padding:10px 14px;border:1px solid var(--ls);line-height:1.25;transition:background .2s,color .2s,border-color .2s}
.adv [role=tab]:hover{border-color:var(--ac)}
.adv [role=tab][aria-selected=true]{background:var(--ac);color:var(--oa);border-color:var(--ac)}
.adv [role=tab]:focus-visible{outline:2px solid var(--ac);outline-offset:2px}
.adv-b{padding:18px 20px}
.adv-in{animation:advIn .2s var(--ez)}
@keyframes advIn{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}
.adv-m{gap:8px 12px;margin:0 0 8px}
.adv-s{margin:0 0 6px;font-size:19px;line-height:1.3}
.adv-e{margin-top:10px;padding-top:10px}
`;
