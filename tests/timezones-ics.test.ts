import { describe, expect, it } from 'vitest';
import shared from '../src/data/our-father.json';
import {
  buildSundayIcs,
  formatServiceCountdown,
  getCountryTimeZone,
  getCountryUtcOffsetHours,
  parseServiceSchedule
} from '../src/lib/lite-detect';
import { renderChurchModernHtml } from '../src/lib/modern-template';
import {
  COUNTRY_TIMEZONES,
  escapeIcsText,
  foldIcsLine,
  zonedLocalToUtc
} from '../src/lib/timezones';
import type { ChurchNotice, ChurchRecord } from '../src/types';

const baseChurch: ChurchRecord = {
  slug: 'christ-coworkers-nakuru',
  name: 'Christ Co-Workers Fellowship',
  denomination: 'Community Fellowship',
  country: 'Kenya',
  city: 'Nakuru',
  area: 'Langa Langa Mwisho, Baringo Rd, Nakuru',
  directions: 'Langa Langa Mwisho along Baringo Road, Nakuru; opposite Gate B, Plot 12\\A.',
  phone: '+254 51 221 3186',
  whatsapp: '+254700123456',
  template: 'warm-community',
  accent_color: '',
  welcome_text: 'Welcome to Christ Co-Workers Fellowship in Nakuru.',
  announcement: 'Sunday worship at 9:30 AM, choir at 8:30 AM; all neighbours welcome!',
  services_json: JSON.stringify([{ day: 'Sunday Service', time: '9:30 AM' }]),
  mpesa_paybill: '247247',
  mpesa_account: 'GRACE-NAKURU',
  livestream_url: '',
  show_giving: 1,
  show_livestream: 0,
  show_candles: 1,
  hero_photo_key: '',
  logo_photo_key: '',
  hero_focus: 'center',
  local_greeting: 'Karibu Sana',
  audio_title: '',
  audio_mime: '',
  google_review_url: '',
  verse_text: 'The Lord bless you and keep you.',
  verse_ref: 'Numbers 6:24',
  ministries_json: '[]',
  first_visit_json: '{}',
  status: 'live',
  pastor_pin: '4821',
  magic_token: 'nk-ccf-9a7f3c',
  short_code: 1,
  outreach_stage: 'live',
  outreach_notes: '',
  custom_domain: '',
  source_note: '',
  created_at: '2026-12-20T00:00:00Z',
  updated_at: '2026-12-20T00:00:00Z'
};

function unfoldIcs(ics: string): string {
  return ics.replace(/\r\n[ \t]/g, '');
}

describe('251-country IANA time zone resolver & real UTC offsets', () => {
  it('resolves all 251 countries in our-father.json to valid Intl IANA time zones', () => {
    const countries = (shared as { countries: Array<{ a2: string; name: string }> }).countries;
    expect(countries.length).toBe(251);

    for (const { a2, name } of countries) {
      const tzByCode = getCountryTimeZone(a2);
      const tzByName = getCountryTimeZone(name);
      expect(tzByCode).toBeTruthy();
      expect(tzByName).toBe(tzByCode);
      expect(() => new Intl.DateTimeFormat('en-US', { timeZone: tzByCode }).format(new Date())).not.toThrow();

      if (a2 !== 'KE') {
        expect(COUNTRY_TIMEZONES[a2.toUpperCase()]).toBe(tzByCode);
        expect(tzByCode).not.toBe('Africa/Nairobi');
      }
    }

    // Fallback to Africa/Nairobi ONLY when country is completely unknown
    expect(getCountryTimeZone('Atlantis')).toBe('Africa/Nairobi');
    expect(getCountryTimeZone('')).toBe('Africa/Nairobi');
  });

  it('handles African countries, fractional-hour zones, Southern Hemisphere, and winter/summer DST shifts', () => {
    const winter = new Date('2026-01-15T12:00:00Z');
    const summer = new Date('2026-07-15T12:00:00Z');

    // Africa (backwards-compatible offsets)
    expect(getCountryTimeZone('Kenya')).toBe('Africa/Nairobi');
    expect(getCountryUtcOffsetHours('Kenya', winter)).toBe(3);
    expect(getCountryTimeZone('South Africa')).toBe('Africa/Johannesburg');
    expect(getCountryUtcOffsetHours('South Africa', winter)).toBe(2);
    expect(getCountryTimeZone('Nigeria')).toBe('Africa/Lagos');
    expect(getCountryUtcOffsetHours('Nigeria', winter)).toBe(1);
    expect(getCountryTimeZone('Ghana')).toBe('Africa/Accra');
    const ghanaOffset = getCountryUtcOffsetHours('Ghana', winter);
    expect(Object.is(ghanaOffset, 0)).toBe(true);
    expect(getCountryTimeZone('DRC')).toBe('Africa/Kinshasa');
    expect(getCountryUtcOffsetHours('DRC', winter)).toBe(1);

    // Half-hour and quarter-hour zones
    expect(getCountryTimeZone('India')).toBe('Asia/Kolkata');
    expect(getCountryUtcOffsetHours('India', winter)).toBe(5.5);
    expect(getCountryTimeZone('Nepal')).toBe('Asia/Kathmandu');
    expect(getCountryUtcOffsetHours('Nepal', winter)).toBe(5.75);

    // Northern Hemisphere DST zones
    expect(getCountryTimeZone('USA')).toBe('America/New_York');
    expect(getCountryUtcOffsetHours('USA', winter)).toBe(-5);
    expect(getCountryUtcOffsetHours('USA', summer)).toBe(-4);

    expect(getCountryTimeZone('Denmark')).toBe('Europe/Copenhagen');
    expect(getCountryUtcOffsetHours('Denmark', winter)).toBe(1);
    expect(getCountryUtcOffsetHours('Denmark', summer)).toBe(2);

    // Southern Hemisphere zones
    expect(getCountryTimeZone('Brazil')).toBe('America/Sao_Paulo');
    expect(getCountryUtcOffsetHours('Brazil', winter)).toBe(-3);
    expect(getCountryUtcOffsetHours('Brazil', summer)).toBe(-3);

    expect(getCountryTimeZone('Australia')).toBe('Australia/Sydney');
    expect(getCountryUtcOffsetHours('Australia', winter)).toBe(11); // Southern summer (AEDT)
    expect(getCountryUtcOffsetHours('Australia', summer)).toBe(10); // Southern winter (AEST)

    // Exact local-to-UTC conversions across DST and fractional zones
    expect(zonedLocalToUtc('Asia/Kolkata', 2026, 7, 5, 9, 30).toISOString()).toBe('2026-07-05T04:00:00.000Z');
    expect(zonedLocalToUtc('Asia/Kathmandu', 2026, 7, 5, 9, 30).toISOString()).toBe('2026-07-05T03:45:00.000Z');
    expect(zonedLocalToUtc('America/New_York', 2026, 1, 18, 9, 30).toISOString()).toBe('2026-01-18T14:30:00.000Z');
    expect(zonedLocalToUtc('America/New_York', 2026, 7, 19, 9, 30).toISOString()).toBe('2026-07-19T13:30:00.000Z');
  });
});

describe('parseServiceSchedule', () => {
  it('parses 12h, 24h, 14h30, dot times, ranges, multi-service slots, and weekday names', () => {
    expect(parseServiceSchedule([{ day: 'Sunday Service', time: '9:30 AM' }])).toEqual([
      { weekday: 0, hour: 9, minute: 30, durationMinutes: 120, label: 'Sunday Service' }
    ]);

    expect(parseServiceSchedule([{ day: 'Sunday Service', time: '8:00 AM & 10:30 AM' }])).toEqual([
      { weekday: 0, hour: 8, minute: 0, durationMinutes: 120, label: 'Sunday Service' },
      { weekday: 0, hour: 10, minute: 30, durationMinutes: 120, label: 'Sunday Service' }
    ]);

    expect(parseServiceSchedule([{ day: 'Wednesday Bible Study', time: '18:00' }])).toEqual([
      { weekday: 3, hour: 18, minute: 0, durationMinutes: 120, label: 'Wednesday Bible Study' }
    ]);

    expect(parseServiceSchedule([{ day: 'Saturday Youth', time: '4pm - 5:30pm' }])).toEqual([
      { weekday: 6, hour: 16, minute: 0, durationMinutes: 90, label: 'Saturday Youth' }
    ]);

    expect(parseServiceSchedule([{ day: 'Culte du Dimanche', time: '14h30' }])).toEqual([
      { weekday: 0, hour: 14, minute: 30, durationMinutes: 120, label: 'Culte du Dimanche' }
    ]);

    expect(parseServiceSchedule([{ day: 'First Service', time: '8.30am - 10.30am' }])).toEqual([
      { weekday: 0, hour: 8, minute: 30, durationMinutes: 120, label: 'First Service' }
    ]);

    expect(parseServiceSchedule([{ day: 'Early Prayer', time: '8.30am' }])).toEqual([
      { weekday: 0, hour: 8, minute: 30, durationMinutes: 120, label: 'Early Prayer' }
    ]);

    // Shared end-meridiem ranges and overnight Friday vigil
    expect(
      parseServiceSchedule([
        { day: 'Sunday Morning', time: '10:30 - 12:30 PM' },
        { day: 'Friday Kesha Vigil', time: '10:00 PM - 2:00 AM' }
      ])
    ).toEqual([
      { weekday: 0, hour: 10, minute: 30, durationMinutes: 120, label: 'Sunday Morning' },
      { weekday: 5, hour: 22, minute: 0, durationMinutes: 240, label: 'Friday Kesha Vigil' }
    ]);
  });

  it('supports Seventh-day Adventist Sabbath and falls back gracefully to Sunday 09:00 (120 min)', () => {
    expect(parseServiceSchedule([{ day: 'Sabbath Divine Service', time: '9:30 AM' }])).toEqual([
      { weekday: 6, hour: 9, minute: 30, durationMinutes: 120, label: 'Sabbath Divine Service' }
    ]);

    expect(
      parseServiceSchedule([], { denomination: 'Seventh-day Adventist Church' })
    ).toEqual([
      { weekday: 6, hour: 9, minute: 0, durationMinutes: 120, label: 'Sabbath Worship' }
    ]);

    expect(parseServiceSchedule([])).toEqual([
      { weekday: 0, hour: 9, minute: 0, durationMinutes: 120, label: 'Sunday Worship' }
    ]);

    expect(parseServiceSchedule([{ day: 'Sunday Gathering', time: 'Ask Pastor on WhatsApp' }])).toEqual([
      { weekday: 0, hour: 9, minute: 0, durationMinutes: 120, label: 'Sunday Worship' }
    ]);
  });
});

describe('buildSundayIcs RFC 5545 invariants & worldwide time zones', () => {
  const fixedNow = new Date('2026-12-30T10:00:00Z'); // Wednesday

  it('emits real 09:30 service time, @openchurch-africa UID, -PT24H & -PT2H VALARMs, CRLF, and <=75-octet lines', () => {
    const notices: ChurchNotice[] = [
      {
        id: 'n1',
        church_slug: baseChurch.slug,
        month_label: 'January 2027',
        title: 'Monthly Youth Fellowship, Tea; Choir Practice',
        body: 'All youth across Langa Langa, Phase 2; bring a friend.\nTea served after.',
        event_date: 'Sat 10 Jan · 3 PM',
        pinned: 1,
        created_at: '2026-12-20T00:00:00Z'
      },
      {
        id: 'n2',
        church_slug: baseChurch.slug,
        month_label: 'January 2027',
        title: 'Ongoing Choir Registration',
        body: 'Speak with the choir leader after Sunday service.',
        event_date: '',
        pinned: 0,
        created_at: '2026-12-20T00:00:00Z'
      }
    ];

    const ics = buildSundayIcs(baseChurch, notices, fixedNow);

    // 1. Strict CRLF line endings (no bare \n without preceding \r, ends with \r\n)
    expect(ics.endsWith('\r\n')).toBe(true);
    expect(ics.replace(/\r\n/g, '')).not.toContain('\n');

    // 2. Every physical line is <= 75 UTF-8 octets
    const encoder = new TextEncoder();
    const physicalLines = ics.slice(0, -2).split('\r\n');
    for (const line of physicalLines) {
      expect(encoder.encode(line).length).toBeLessThanOrEqual(75);
    }

    // 3. Unfolded semantic assertions
    const unfolded = unfoldIcs(ics);
    expect(unfolded).toContain('BEGIN:VCALENDAR\r\n');
    expect(unfolded).toContain('X-WR-TIMEZONE:Africa/Nairobi\r\n');
    expect(unfolded).toContain('BEGIN:VTIMEZONE\r\nTZID:Africa/Nairobi\r\n');
    expect(unfolded).toContain('TZOFFSETTO:+0300\r\n');

    // Backward-compatible primary UID with @openchurch-africa suffix
    expect(unfolded).toContain('UID:christ-coworkers-nakuru-weekly-worship@openchurch-africa\r\n');

    // Real 09:30 -> 11:30 start/end on next Sunday (2027-01-03), NOT hardcoded 09:00!
    expect(unfolded).toContain('DTSTART;TZID=Africa/Nairobi:20270103T093000\r\n');
    expect(unfolded).toContain('DTEND;TZID=Africa/Nairobi:20270103T113000\r\n');
    expect(unfolded).not.toContain('20270103T090000');
    expect(unfolded).toContain('RRULE:FREQ=WEEKLY;BYDAY=SU\r\n');

    // Both Play Brand Booker reminders (-PT24H and -PT2H)
    expect(unfolded).toContain('TRIGGER:-PT24H\r\nACTION:DISPLAY\r\n');
    expect(unfolded).toContain('TRIGGER:-PT2H\r\nACTION:DISPLAY\r\n');

    // Escaping of commas, semicolons, backslashes, and newlines
    expect(unfolded).toContain('opposite Gate B\\, Plot 12\\\\A.');
    expect(unfolded).toContain('Sunday worship at 9:30 AM\\, choir at 8:30 AM\\; all neighbours welcome!');

    // Dated notice becomes a real dated VEVENT at 15:00; undated notice is kept in notes without a fake date
    expect(unfolded).toContain('UID:christ-coworkers-nakuru-notice-n1@openchurch-africa\r\n');
    expect(unfolded).toContain('DTSTART;TZID=Africa/Nairobi:20270110T150000\r\n');
    expect(unfolded).not.toContain('UID:christ-coworkers-nakuru-notice-n2@openchurch-africa');
    expect(unfolded).toContain('Notices: Ongoing Choir Registration');
  });

  it('supports multi-service schedules, DST VTIMEZONE blocks, fractional zones, and UTF-8 folding', () => {
    const multiChurch: ChurchRecord = {
      ...baseChurch,
      slug: 'igreja-esperanca-sp',
      name: 'Igreja Evangélica Esperança — São Paulo & Região Metropolitana',
      country: 'Brazil',
      city: 'São Paulo',
      services_json: JSON.stringify([
        { day: 'Culto de Domingo', time: '8:00 AM & 10:30 AM' },
        { day: 'Quarta Estudo Bíblico', time: '19h30 - 21h00' }
      ])
    };
    const spIcs = buildSundayIcs(multiChurch, [], fixedNow);
    const encoder = new TextEncoder();
    for (const line of spIcs.slice(0, -2).split('\r\n')) {
      expect(encoder.encode(line).length).toBeLessThanOrEqual(75);
    }
    const spUnfolded = unfoldIcs(spIcs);
    expect(spUnfolded).toContain('X-WR-TIMEZONE:America/Sao_Paulo\r\n');
    expect(spUnfolded).toContain('UID:igreja-esperanca-sp-weekly-worship@openchurch-africa\r\n');
    expect(spUnfolded).toContain('UID:igreja-esperanca-sp-service-su-1030@openchurch-africa\r\n');
    expect(spUnfolded).toContain('UID:igreja-esperanca-sp-service-we-1930@openchurch-africa\r\n');
    expect(spUnfolded).toContain('DTSTART;TZID=America/Sao_Paulo:20270103T080000\r\n');
    expect(spUnfolded).toContain('DTSTART;TZID=America/Sao_Paulo:20270103T103000\r\n');
    expect(spUnfolded).toContain('DTSTART;TZID=America/Sao_Paulo:20261230T193000\r\n');
    expect(spUnfolded).toContain('DTEND;TZID=America/Sao_Paulo:20261230T210000\r\n');

    // DST VTIMEZONE (Europe/Copenhagen has both DAYLIGHT +0200 and STANDARD +0100)
    const dkIcs = unfoldIcs(
      buildSundayIcs({ ...baseChurch, slug: 'kilde-kbh', country: 'Denmark', city: 'København' }, [], fixedNow)
    );
    expect(dkIcs).toContain('TZID:Europe/Copenhagen\r\n');
    expect(dkIcs).toContain('BEGIN:DAYLIGHT\r\n');
    expect(dkIcs).toContain('TZOFFSETTO:+0200\r\n');
    expect(dkIcs).toContain('BEGIN:STANDARD\r\n');
    expect(dkIcs).toContain('TZOFFSETTO:+0100\r\n');

    // Fractional VTIMEZONE (Nepal +0545) and ICU alias countries keep matching TZIDs everywhere
    for (const country of ['Nepal', 'India', 'Ukraine', 'Vietnam', 'Greenland', 'Argentina', 'Australia', 'USA', 'DRC', 'Ghana', 'Kenya']) {
      const rawIcs = buildSundayIcs({ ...baseChurch, slug: 'tz-check', country }, [], fixedNow);
      expect(encoder.encode(rawIcs).length).toBeLessThanOrEqual(6144);
      const unf = unfoldIcs(rawIcs);
      const tz = getCountryTimeZone(country);
      expect(unf).toContain(`X-WR-TIMEZONE:${tz}\r\n`);
      expect(unf).toContain(`BEGIN:VTIMEZONE\r\nTZID:${tz}\r\n`);
      expect(unf).toContain(`DTSTART;TZID=${tz}:`);
    }
    const npIcs = unfoldIcs(
      buildSundayIcs({ ...baseChurch, slug: 'grace-ktm', country: 'Nepal', city: 'Kathmandu' }, [], fixedNow)
    );
    expect(npIcs).toContain('TZID:Asia/Kathmandu\r\n');
    expect(npIcs).toContain('TZOFFSETTO:+0545\r\n');

    // Direct fold/escape unit checks with 4-byte UTF-8 characters
    const longUtf8 = `SUMMARY:${escapeIcsText('አዲስ አበባ ቤተ ክርስቲያን — København — São Paulo — 🙏🏽 Worship, Prayer; Fellowship')}`;
    const folded = foldIcsLine(longUtf8);
    for (const part of folded.split('\r\n')) {
      expect(encoder.encode(part).length).toBeLessThanOrEqual(75);
    }
    expect(unfoldIcs(folded)).toBe(longUtf8);
  });
});

describe('Smartphone #sunday-countdown local IANA timezone behavior', () => {
  it('passes data-iana and data-tz fallback in renderChurchModernHtml and computes accurate local countdowns', () => {
    const brazilChurch: ChurchRecord = { ...baseChurch, country: 'Brazil', city: 'São Paulo' };
    const html = renderChurchModernHtml(brazilChurch, [], 'https://openchurch.workers.dev');
    expect(html).toContain('id="sunday-countdown"');
    expect(html).toContain('data-iana="America/Sao_Paulo"');
    expect(html).toContain('data-tz="-3"');
    expect(html).toContain('Intl.DateTimeFormat');

    // Sunday 02:00 UTC is already Sunday 05:00 in Nakuru, but still Saturday 23:00 in São Paulo!
    const satNightInBrazil = new Date('2026-07-05T02:00:00Z');
    expect(formatServiceCountdown(baseChurch, satNightInBrazil)).toBe('Sunday Worship Today · Welcome!');
    expect(formatServiceCountdown(brazilChurch, satNightInBrazil)).toBe(
      'Next Sunday Worship: Tomorrow · 9:30 AM'
    );

    // Saturday 18:45 UTC is Sunday 00:15 IST (+05:30) in Kolkata, India!
    const kolkataChurch: ChurchRecord = { ...baseChurch, country: 'India', city: 'Kolkata' };
    expect(formatServiceCountdown(kolkataChurch, new Date('2026-07-04T18:45:00Z'))).toBe(
      'Sunday Worship Today · Welcome!'
    );

    // Summer CEST (+02:00) in Copenhagen: Saturday 22:30 UTC is already Sunday 00:30 local
    const cphChurch: ChurchRecord = { ...baseChurch, country: 'Denmark', city: 'Copenhagen' };
    expect(formatServiceCountdown(cphChurch, new Date('2026-07-04T22:30:00Z'))).toBe(
      'Sunday Worship Today · Welcome!'
    );
    // Winter CET (+01:00) in Copenhagen: Saturday 22:30 UTC is still Saturday 23:30 local
    expect(formatServiceCountdown(cphChurch, new Date('2026-01-10T22:30:00Z'))).toBe(
      'Next Sunday Worship: Tomorrow · 9:30 AM'
    );

    // Multi-service Manila church on Monday morning -> Wednesday service in 2 days
    const manilaChurch: ChurchRecord = {
      ...baseChurch,
      country: 'Philippines',
      city: 'Manila',
      services_json: JSON.stringify([
        { day: 'Sunday Service', time: '9:30 AM' },
        { day: 'Wednesday Prayer', time: '18:00' }
      ])
    };
    expect(formatServiceCountdown(manilaChurch, new Date('2026-07-06T01:00:00Z'))).toBe(
      'Next Service in 2 days · 6:00 PM'
    );
  });
});
