import type { ChurchNotice, ChurchRecord, ServiceSlot } from '../types';

const LITE_UA_PATTERN = /nokia|kaios|opera mini|operamini|ucbrowser|ucweb|blackberry|symbian|series40|s40|midp|cldc|wap|netfront|obigo|dorado|maui/i;

/**
 * Detects whether a request comes from an old feature phone (Nokia, KaiOS,
 * Opera Mini, etc.) or explicitly requested `?lite=1`.
 */
export function isLiteRequest(request: Request, url: URL): boolean {
  const liteParam = url.searchParams.get('lite');
  if (liteParam === '1' || liteParam === 'true') return true;
  if (liteParam === '0' || liteParam === 'false') return false;
  const ua = request.headers.get('user-agent') || '';
  return LITE_UA_PATTERN.test(ua);
}

export function escapeHtml(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeUrl(raw: string): string {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return '';
}

export function parseServices(servicesJson: string): ServiceSlot[] {
  try {
    const parsed = JSON.parse(servicesJson);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((s) => s && typeof s.day === 'string' && typeof s.time === 'string')
      .map((s) => ({ day: s.day.trim(), time: s.time.trim() }))
      .filter((s) => s.day.length > 0 && s.time.length > 0);
  } catch {
    return [];
  }
}

export function cleanTelHref(phone: string): string {
  return String(phone || '').replace(/[^\d+]/g, '');
}

export function cleanWhatsAppHref(phoneOrWa: string, churchName: string): string {
  const digits = String(phoneOrWa || '').replace(/\D/g, '');
  if (!digits) return '';
  const msg = encodeURIComponent(`Hello ${churchName}, I found your church website and would like to connect.`);
  return `https://wa.me/${digits}?text=${msg}`;
}

export function formatLastUpdated(iso: string): string {
  const d = new Date(iso || Date.now());
  if (Number.isNaN(d.getTime())) return 'Recently updated';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

/**
 * Builds a <= 160-character SMS bulletin for congregation members on basic voice/SMS-only phones.
 */
export function buildSmsBulletin(church: ChurchRecord): string {
  const services = parseServices(church.services_json);
  const firstService = services[0] ? ` ${services[0].day}: ${services[0].time}.` : '';
  const loc = church.area ? ` Loc: ${church.area}.` : '';
  const phone = church.phone ? ` Call ${church.phone}` : '';
  const notice = church.announcement ? ` ${church.announcement}` : '';
  const raw = `${church.name}:${notice}${firstService}${loc}${phone}`.replace(/\s+/g, ' ').trim();
  return raw.length <= 160 ? raw : `${raw.slice(0, 157)}...`;
}

/**
 * Splits a church's Monthly Village Noticeboard into clean <=160-character SMS parts
 * ready for pastors to forward to village members on basic keypad phones.
 */
export function buildMonthlySmsBroadcast(church: ChurchRecord, notices: ChurchNotice[]): string[] {
  if (notices.length === 0) return [buildSmsBulletin(church)];
  const items = notices.slice(0, 6).map((n) => {
    const datePart = n.event_date ? ` (${n.event_date})` : '';
    const bodyPart = n.body ? ` - ${n.body}` : '';
    return `${n.title}${datePart}${bodyPart}`.replace(/\s+/g, ' ').trim();
  });
  const full = `${church.name} Monthly Notices: ${items.join(' | ')}`;
  if (full.length <= 160) return [full];

  const chunks: string[] = [];
  let current = `${church.name} Notices:`;
  for (const item of items) {
    const candidate = `${current} ${item};`;
    if (candidate.length <= 152) {
      current = candidate;
    } else {
      if (current.length > `${church.name} Notices:`.length) chunks.push(current.trim());
      current = `${church.name}: ${item};`.slice(0, 152);
    }
  }
  if (current.trim()) chunks.push(current.trim());
  const total = chunks.length;
  return chunks.map((c, idx) => (total > 1 ? `(${idx + 1}/${total}) ${c}`.slice(0, 160) : c.slice(0, 160)));
}

export function getCountryUtcOffsetHours(country: string): number {
  const c = String(country || '').trim().toLowerCase();
  if (c.includes('kenya') || c.includes('uganda') || c.includes('tanzania') || c.includes('ethiopia')) return 3;
  if (c.includes('south africa') || c.includes('zambia') || c.includes('zimbabwe') || c.includes('malawi') || c.includes('rwanda') || c.includes('botswana') || c.includes('namibia')) return 2;
  if (c.includes('nigeria') || c.includes('cameroon')) return 1;
  if (c.includes('ghana') || c.includes('sierra leone') || c.includes('liberia') || c.includes('gambia')) return 0;
  return 3;
}

/**
 * Generates an RFC 5545 .ics calendar file for the church's next Sunday service
 * using the church's African country timezone offset.
 */
export function buildSundayIcs(church: ChurchRecord): string {
  const services = parseServices(church.services_json);
  const summary = `${church.name} — Sunday Worship`;
  const location = church.directions || church.area || `${church.city}, ${church.country}`;
  const description = [
    church.announcement,
    services.length > 0 ? `Services: ${services.map((s) => `${s.day} ${s.time}`).join(', ')}` : '',
    church.phone ? `Phone: ${church.phone}` : ''
  ]
    .filter(Boolean)
    .join('\\n');

  const utcOffset = getCountryUtcOffsetHours(church.country);
  const localStartHour = 9;
  const utcStartHour = Math.max(0, localStartHour - utcOffset);

  const now = new Date();
  const daysUntilSunday = (7 - now.getUTCDay()) % 7 || 7;
  const nextSun = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + daysUntilSunday, utcStartHour, 0, 0)
  );
  const endSun = new Date(nextSun.getTime() + 2 * 60 * 60 * 1000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//OpenChurch Africa//EN',
    'BEGIN:VEVENT',
    `UID:${church.slug}-sunday@openchurch-africa`,
    `DTSTAMP:${fmt(now)}`,
    `DTSTART:${fmt(nextSun)}`,
    `DTEND:${fmt(endSun)}`,
    `SUMMARY:${summary.replace(/[\r\n]+/g, ' ')}`,
    `LOCATION:${location.replace(/[\r\n]+/g, ' ')}`,
    `DESCRIPTION:${description.replace(/[\r\n]+/g, ' ')}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
}

export interface VoiceUpdateResult {
  announcement: string;
  services: ServiceSlot[];
  mpesa_paybill?: string;
  mpesa_account?: string;
  summary: string[];
}

/**
 * Parses natural-language pastor voice notes ("Whisperflow") into structured church updates.
 */
export function parsePastorVoiceCommand(
  rawText: string,
  currentServices: ServiceSlot[]
): VoiceUpdateResult {
  const text = rawText.trim();
  const services = currentServices.map((s) => ({ ...s }));
  const summary: string[] = [];

  const upsertService = (labelMatch: RegExp, defaultLabel: string, time: string) => {
    const idx = services.findIndex((s) => labelMatch.test(s.day));
    if (idx >= 0) {
      services[idx].time = time;
    } else {
      services.push({ day: defaultLabel, time });
    }
  };

  const normalizeTime = (raw: string, fallbackMeridiem: 'AM' | 'PM') => {
    const clean = raw.trim().toUpperCase().replace(/\s+/g, ' ');
    if (clean.includes('AM') || clean.includes('PM')) return clean;
    return `${clean} ${fallbackMeridiem}`;
  };

  const sunMatch = text.match(/sunday[^0-9]{0,30}(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/i);
  if (sunMatch) {
    const t = normalizeTime(sunMatch[1], 'AM');
    upsertService(/sunday/i, 'Sunday Service', t);
    summary.push(`Sunday Service → ${t}`);
  }

  const wedMatch = text.match(/(?:wednesday|midweek|prayer)[^0-9]{0,25}(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/i);
  if (wedMatch) {
    const t = normalizeTime(wedMatch[1], 'PM');
    upsertService(/wednesday|prayer|midweek/i, 'Wednesday Prayer', t);
    summary.push(`Wednesday Prayer → ${t}`);
  }

  const satMatch = text.match(/(?:saturday|youth|choir)[^0-9]{0,25}(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/i);
  if (satMatch) {
    const t = normalizeTime(satMatch[1], 'PM');
    upsertService(/saturday|youth|choir/i, 'Saturday Youth & Choir', t);
    summary.push(`Saturday Youth & Choir → ${t}`);
  }

  let mpesa_paybill: string | undefined;
  const paybillMatch = text.match(/paybill\s*(?:number|is|to)?\s*(\d{5,8})/i);
  if (paybillMatch) {
    mpesa_paybill = paybillMatch[1];
    summary.push(`M-Pesa Paybill → ${mpesa_paybill}`);
  }

  let mpesa_account: string | undefined;
  const accMatch = text.match(/account\s+(?:name\s+)?(?:is\s+|to\s+)?([a-z0-9\s-]{2,28})/i);
  if (accMatch) {
    mpesa_account = accMatch[1].split(/[.,;!?]/)[0].trim().toUpperCase().replace(/\s+/g, '-');
    summary.push(`M-Pesa Account → ${mpesa_account}`);
  }

  summary.unshift('Weekly announcement updated');

  return {
    announcement: text,
    services,
    mpesa_paybill,
    mpesa_account,
    summary
  };
}
