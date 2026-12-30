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
import { resolveLocale, t, type PreviewOptions } from '../i18n';
import { spriteIcons as icons } from './icons';
import { escapeHtml, getCountryTimeZone, parseMinistries, parseServices } from './lite-detect';
import { isProtectedLocationHidden } from './safety';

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

/** Resolves an IANA time zone for a church from an explicit timezone field or all 251 country names/codes. */
export function resolveChurchTimeZone(country: string, explicitTimeZone?: string | null): string {
  const explicit = String(explicitTimeZone || '').trim();
  if (explicit && isValidTimeZone(explicit)) return explicit;

  const resolved = getCountryTimeZone(country);
  return isValidTimeZone(resolved) ? resolved : 'Africa/Nairobi';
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
    opts?: PreviewOptions;
  }
): ServicePulseState {
  const { opts } = options;
  const loc = resolveLocale(options.locale, opts);
  const timeZone = isValidTimeZone(options.timeZone) ? options.timeZone : 'Africa/Nairobi';
  const now = options.now || new Date();
  const { weekday, minuteOfDay } = getLocalClockInZone(now, timeZone);
  const weekdayNames = t(loc, 'pulse.weekdays', undefined, opts).split(',');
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
        return { state: 'live', isLive: true, text: t(loc, 'pulse.live', undefined, opts), timeZone };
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
          ? t(loc, 'pulse.hm', { h, m }, opts)
          : h > 0
            ? t(loc, 'pulse.h', { h }, opts)
            : t(loc, 'pulse.m', { m }, opts);
      return {
        state: 'today',
        isLive: false,
        text: t(loc, 'pulse.todayIn', { duration }, opts),
        timeZone
      };
    }

    if (best.weekday === (weekday + 1) % 7 && bestDiff <= 2880) {
      return {
        state: 'tomorrow',
        isLive: false,
        text: t(loc, 'pulse.tomorrowAt', { service: best.label, time: best.timeText }, opts),
        timeZone
      };
    }

    return {
      state: 'upcoming',
      isLive: false,
      text: t(loc, 'pulse.nextAt', { day: dayName(best.weekday), time: best.timeText }, opts),
      timeZone
    };
  }

  const targetDay = slots[0]?.weekday ?? (options.isSda ? 6 : 0);
  const daysUntil = (targetDay - weekday + 7) % 7;
  if (daysUntil === 0) {
    return { state: 'today', isLive: false, text: t(loc, 'countdown.today', undefined, opts), timeZone };
  }
  if (daysUntil === 1) {
    return {
      state: 'tomorrow',
      isLive: false,
      text: t(loc, 'pulse.tomorrowDay', { day: dayName(targetDay) }, opts),
      timeZone
    };
  }
  return {
    state: 'upcoming',
    isLive: false,
    text: t(loc, 'pulse.nextDay', { day: dayName(targetDay) }, opts),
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
  locale = 'en',
  opts?: PreviewOptions
): Record<AdvisorChoiceId, AdvisorRecommendation> {
  const loc = resolveLocale(locale, opts);
  const services = parseServices(church.services_json);
  const ministries = parseMinistries(church.ministries_json);
  const cfg = parseFirstVisitConfig(church.first_visit_json);
  const fallbackService = t(loc, 'services.fallbackTitle', undefined, opts);
  const hideContact = isProtectedLocationHidden(church);
  const waPhone = hideContact ? '' : church.whatsapp || church.phone;

  const arrivalBase = cfg.arrival || t(loc, 'advisor.default.arrival', undefined, opts);
  const dressAndFellowship =
    cfg.dress || cfg.fellowship
      ? `${cfg.dress || t(loc, 'advisor.default.dress', undefined, opts)} ${cfg.fellowship || t(loc, 'advisor.default.fellowship', undefined, opts)}`
      : t(loc, 'advisor.default.dressAndFellowship', undefined, opts);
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
      : t(loc, 'advisor.default.children', undefined, opts));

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
    : t(loc, 'advisor.youth.defaultCommunity', undefined, opts);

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
    ? `${t(loc, 'advisor.prayer.defaultQuiet', undefined, opts)} (${prayerMin.name})`
    : t(loc, 'advisor.prayer.defaultQuiet', undefined, opts);

  return {
    family: {
      id: 'family',
      tabLabel: t(loc, 'advisor.tab.family', undefined, opts),
      serviceBadge: t(loc, 'advisor.recommendedPrefix', { service: familyService }, opts),
      ministryBadge: familyMin
        ? `${familyMin.name}${familyMin.schedule ? ` · ${familyMin.schedule}` : ''}`
        : t(loc, 'advisor.family.defaultMinistry', undefined, opts),
      summary: cfg.familyNote || t(loc, 'advisor.family.summary', undefined, opts),
      detail: familyDetail,
      expectations,
      prefillNote: t(loc, 'advisor.prefill.family', undefined, opts),
      partySize: 3,
      whatsappHref: buildAdvisorWaHref(waPhone, t(loc, 'advisor.wa.family', { church: church.name }, opts))
    },
    youth: {
      id: 'youth',
      tabLabel: t(loc, 'advisor.tab.youth', undefined, opts),
      serviceBadge: t(loc, 'advisor.recommendedPrefix', { service: youthService }, opts),
      ministryBadge: youthMin
        ? `${youthMin.name}${youthMin.schedule ? ` · ${youthMin.schedule}` : ''}`
        : t(loc, 'advisor.youth.defaultMinistry', undefined, opts),
      summary: cfg.youthNote || t(loc, 'advisor.youth.summary', undefined, opts),
      detail: youthDetail,
      expectations,
      prefillNote: t(loc, 'advisor.prefill.youth', undefined, opts),
      partySize: 1,
      whatsappHref: buildAdvisorWaHref(waPhone, t(loc, 'advisor.wa.youth', { church: church.name }, opts))
    },
    prayer: {
      id: 'prayer',
      tabLabel: t(loc, 'advisor.tab.prayer', undefined, opts),
      serviceBadge: t(loc, 'advisor.recommendedPrefix', { service: prayerService }, opts),
      ministryBadge: prayerMin
        ? `${prayerMin.name}${prayerMin.schedule ? ` · ${prayerMin.schedule}` : ''}`
        : t(loc, 'advisor.prayer.defaultMinistry', undefined, opts),
      summary: cfg.prayerNote || t(loc, 'advisor.prayer.summary', undefined, opts),
      detail: prayerDetail,
      expectations,
      prefillNote: t(loc, 'advisor.prefill.prayer', undefined, opts),
      partySize: 1,
      whatsappHref: buildAdvisorWaHref(waPhone, t(loc, 'advisor.wa.prayer', { church: church.name }, opts))
    }
  };
}

const ADVISOR_ORDER: readonly AdvisorChoiceId[] = ['family', 'youth', 'prayer'];

/** Renders the 3-choice Play Brand Guided Visitor Advisor inside `#visit`. */
export function renderVisitorAdvisorModernHtml(
  church: ChurchRecord,
  locale = 'en',
  opts?: PreviewOptions
): string {
  const loc = resolveLocale(locale, opts);
  const recs = buildVisitorAdvisorRecommendations(church, loc, opts);
  const hideContact = isProtectedLocationHidden(church);
  const waDigits = hideContact ? '' : String(church.whatsapp || church.phone || '').replace(/\D/g, '');

  const tabsHtml = ADVISOR_ORDER.map((id, idx) => {
    const rec = recs[id];
    const sel = idx === 0;
    return `<button type="button" role="tab" id="adv-t-${id}" aria-selected="${sel}" aria-controls="adv-p-${id}" tabindex="${sel ? '0' : '-1'}">${escapeHtml(rec.tabLabel)}</button>`;
  }).join('');

  const panelsHtml = ADVISOR_ORDER.map((id, idx) => {
    const rec = recs[id];
    return `<div role="tabpanel" id="adv-p-${id}" aria-labelledby="adv-t-${id}"${idx === 0 ? '' : ' hidden'} data-party="${rec.partySize}"><div class="adv-m"><span class="tag">${escapeHtml(rec.serviceBadge)}</span><b>${escapeHtml(rec.ministryBadge)}</b></div><p class="adv-s">${escapeHtml(rec.summary)}</p><p class="snt">${escapeHtml(rec.detail)}</p></div>`;
  }).join('');

  const initialWa = recs.family.whatsappHref;

  return `<div id="visitor-advisor" class="pnl adv" data-r><div class="adv-h"><div><span class="eys">${escapeHtml(t(loc, 'advisor.eyebrow', undefined, opts))}</span><h3 id="adv-title" class="pt">${escapeHtml(t(loc, 'advisor.title', undefined, opts))}</h3></div><p class="snt">${escapeHtml(t(loc, 'advisor.lead', undefined, opts))}</p></div><div class="adv-tabs" role="tablist" aria-labelledby="adv-title">${tabsHtml}</div><div class="adv-b">${panelsHtml}<p class="adv-e">${escapeHtml(recs.family.expectations)}</p></div><div class="br mt"><a class="btn bp" href="/c/${escapeHtml(church.slug)}/calendar.ics">${icons.calendar(15)} ${escapeHtml(t(loc, 'advisor.action.calendar', undefined, opts))}</a>${initialWa ? `<a id="adv-wa" class="btn bo" data-ph="${escapeHtml(waDigits)}" href="${escapeHtml(initialWa)}" target="_blank">${icons.whatsapp(15)} ${escapeHtml(t(loc, 'advisor.action.whatsapp', undefined, opts))}</a>` : ''}<a id="adv-plan" class="btn ${initialWa ? 'bg' : 'bo'}" href="#visit-form">${escapeHtml(t(loc, 'advisor.action.planVisit', undefined, opts))}</a></div></div>`;
}

/** Play Brand Signature CSS (200ms restraint, >=44px targets, reduced-motion safe). */
export const PLAYBRAND_SIGNATURE_CSS = `
.ld.live{background:#fbbf24;box-shadow:0 0 0 4px #fbbf2440}
.hpulse{display:inline-flex;align-items:center;gap:8px;margin:0 0 18px;padding:6px 13px;border-radius:999px;background:#fff1;border:1px solid #f0c49742;color:#f5f3ef;font-size:12.5px;font-weight:600}
.adv{margin:0 0 28px;border-top:3px solid var(--gd)}
.adv-h{display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:10px 24px;margin:0 0 18px}
.adv-h .pt{margin:0}
.adv-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:0 0 16px}
.adv [role=tab]{min-height:46px;padding:10px 14px;border-radius:999px;border:1px solid var(--ls);background:var(--sf);font:600 13.5px/1.25 var(--fs);transition:background .2s,color .2s,border-color .2s}
.adv [role=tab]:hover{border-color:var(--ac)}
.adv [role=tab][aria-selected=true]{background:var(--ac);color:var(--oa);border-color:var(--ac)}
.adv [role=tab]:focus-visible{outline:2px solid var(--ac);outline-offset:2px}
.adv-b{padding:18px 20px;border:1px solid var(--ln);border-radius:16px;background:var(--sw)}
.adv-in{animation:advIn .2s var(--ez)}
@keyframes advIn{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}
.adv-m{display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px;margin:0 0 8px}
.adv-m b{font-size:12.5px;color:var(--gi)}
.adv-s{margin:0 0 6px;font:600 19px/1.3 var(--fd)}
.adv-e{margin-top:10px;padding-top:10px;border-top:1px solid var(--ln);font-size:13px;color:var(--is)}
@media(max-width:680px){.adv-tabs{grid-template-columns:1fr}}
`;
