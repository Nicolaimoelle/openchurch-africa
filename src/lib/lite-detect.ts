import type { ChurchNotice, ChurchRecord, MinistryItem, ServiceSlot } from '../types';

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
export function buildSundayIcs(church: ChurchRecord, notices: ChurchNotice[] = []): string {
  const services = parseServices(church.services_json);
  const isSda = /adventist|sda/i.test(`${church.denomination} ${church.name}`);
  const targetDayIdx = isSda ? 6 : 0; // Saturday for SDA, Sunday for all other churches
  const worshipLabel = isSda ? 'Sabbath Worship' : 'Sunday Worship';
  const summary = `${church.name} — ${worshipLabel}`;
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
  const daysUntil = (targetDayIdx - now.getUTCDay() + 7) % 7 || 7;
  const nextService = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + daysUntil, utcStartHour, 0, 0)
  );
  const endService = new Date(nextService.getTime() + 2 * 60 * 60 * 1000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const cleanIcs = (s: string) => String(s || '').replace(/[\r\n]+/g, ' ').replace(/([,;])/g, '\\$1');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//OpenChurch Africa//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${cleanIcs(church.name)}`,
    'BEGIN:VEVENT',
    `UID:${church.slug}-weekly-worship@openchurch-africa`,
    `DTSTAMP:${fmt(now)}`,
    `DTSTART:${fmt(nextService)}`,
    `DTEND:${fmt(endService)}`,
    `RRULE:FREQ=WEEKLY;BYDAY=${isSda ? 'SA' : 'SU'}`,
    `SUMMARY:${cleanIcs(summary)}`,
    `LOCATION:${cleanIcs(location)}`,
    `DESCRIPTION:${description.replace(/[\r\n]+/g, ' ')}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT24H',
    'ACTION:DISPLAY',
    `DESCRIPTION:Tomorrow: ${cleanIcs(summary)}`,
    'END:VALARM',
    'BEGIN:VALARM',
    'TRIGGER:-PT2H',
    'ACTION:DISPLAY',
    `DESCRIPTION:In 2 hours: ${cleanIcs(summary)}`,
    'END:VALARM',
    'END:VEVENT'
  ];

  // Add upcoming Monthly Village Noticeboard events
  for (let i = 0; i < Math.min(notices.length, 12); i++) {
    const n = notices[i];
    const parsed = n.event_date ? new Date(n.event_date) : null;
    const start =
      parsed && !isNaN(parsed.getTime())
        ? new Date(Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate(), utcStartHour, 0, 0))
        : new Date(nextService.getTime() + (i + 1) * 7 * 24 * 60 * 60 * 1000);
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
    lines.push(
      'BEGIN:VEVENT',
      `UID:${church.slug}-notice-${n.id}@openchurch-africa`,
      `DTSTAMP:${fmt(now)}`,
      `DTSTART:${fmt(start)}`,
      `DTEND:${fmt(end)}`,
      `SUMMARY:${cleanIcs(`${church.name}: ${n.title}`)}`,
      `LOCATION:${cleanIcs(location)}`,
      `DESCRIPTION:${cleanIcs(n.body || n.event_date || n.month_label || church.name)}`,
      'BEGIN:VALARM',
      'TRIGGER:-PT24H',
      'ACTION:DISPLAY',
      `DESCRIPTION:Reminder: ${cleanIcs(n.title)}`,
      'END:VALARM',
      'END:VEVENT'
    );
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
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

  const sunMatch = text.match(/(?:sunday|next\s+mass|\bmass\b)[^0-9]{0,30}(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/i);
  if (sunMatch) {
    const t = normalizeTime(sunMatch[1], 'AM');
    upsertService(/sunday|mass/i, 'Sunday Service', t);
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

export function parseMinistries(jsonStr: string | undefined): MinistryItem[] {
  if (!jsonStr) return [];
  try {
    const parsed = JSON.parse(jsonStr);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((m) => m && typeof m.name === 'string' && m.name.trim())
      .map((m) => ({
        name: String(m.name).trim().slice(0, 60),
        schedule: String(m.schedule || '').trim().slice(0, 60),
        description: String(m.description || '').trim().slice(0, 180)
      }))
      .slice(0, 10);
  } catch {
    return [];
  }
}

/**
 * Returns the church's direct Google Review URL if set by the pastor,
 * or falls back to a clean Google Maps search for the church so the 1-tap button
 * works immediately out of the box.
 */
export function buildGoogleReviewUrl(church: Pick<ChurchRecord, 'google_review_url' | 'name' | 'city' | 'country'>): string {
  const clean = sanitizeUrl(church.google_review_url || '');
  if (clean) return clean;
  const q = encodeURIComponent(`${church.name}, ${church.city}, ${church.country}`);
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}

/**
 * 100% Google-policy-safe review invitation message (warm, respectful, no gating/incentives)
 * for pastors to share via WhatsApp or SMS after Sunday service.
 */
export function buildReviewInviteMessage(church: ChurchRecord, origin: string): string {
  const reviewUrl = buildGoogleReviewUrl(church);
  return `Thank you for worshipping with ${church.name} in ${church.city}! If our church blessed you or your family, a quick Google review helps neighbours and newcomers find us: ${reviewUrl} — God bless you! (${origin}/c/${church.slug})`;
}

/**
 * Generates a standard vCard (.vcf) so members & visitors can save the church's
 * phone number, location, and website to their phone contacts in 1 tap.
 */
export function buildChurchVCard(church: ChurchRecord, origin: string): string {
  const esc = (s: string) => (s || '').replace(/[\r\n,;]/g, ' ').trim();
  const site = church.short_code > 0 ? `${origin}/${church.short_code}` : `${origin}/c/${church.slug}`;
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${esc(church.name)}`,
    `ORG:${esc(church.name)}`,
    church.phone ? `TEL;TYPE=CELL,VOICE:${esc(church.phone)}` : '',
    `ADR;TYPE=WORK:;;${esc(church.area || church.directions)};${esc(church.city)};;;${esc(church.country)}`,
    `URL:${site}`,
    `NOTE:Sunday worship & Monthly Village Noticeboard at ${site}`,
    'END:VCARD'
  ].filter(Boolean);
  return `${lines.join('\r\n')}\r\n`;
}
