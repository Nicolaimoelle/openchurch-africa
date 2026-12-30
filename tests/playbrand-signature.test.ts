import { describe, expect, it } from 'vitest';
import { EN_MESSAGES, t } from '../src/i18n';
import {
  buildVisitorAdvisorRecommendations,
  computeServicePulse,
  parseFirstVisitConfig,
  parseServiceSchedule,
  renderVisitorAdvisorModernHtml,
  resolveChurchTimeZone,
  serializeScheduleForClient
} from '../src/lib/playbrand-signature';
import { renderChurchLiteHtml, renderChurchModernHtml } from '../src/lib/templates';
import type {
  ChurchNotice,
  ChurchRecord,
  ChurchSermon,
  ChurchTestimony,
  PrayerCandle
} from '../src/types';

const baseChurch: ChurchRecord = {
  slug: 'charismata-ministries-nakuru',
  name: 'Charismata Ministries Network',
  denomination: 'Christian Ministry',
  country: 'Kenya',
  city: 'Nakuru',
  area: 'West Rd, Nakuru',
  directions: 'West Road, Nakuru, Kenya.',
  phone: '+254 51 221 4489',
  whatsapp: '+254712345678',
  template: 'warm-community',
  accent_color: '',
  welcome_text: 'Welcome to Charismata Ministries Network on West Road, Nakuru.',
  announcement: 'Join us this Sunday for worship and fellowship.',
  services_json: JSON.stringify([
    { day: 'Sunday Service', time: '9:30 - 11:30 AM' },
    { day: 'Midweek Prayer', time: '5:30 PM' }
  ]),
  mpesa_paybill: '247247',
  mpesa_account: 'CHARISMATA',
  livestream_url: '',
  show_giving: 1,
  show_livestream: 0,
  show_candles: 1,
  hero_photo_key: '',
  logo_photo_key: '',
  hero_focus: 'center',
  local_greeting: 'Karibu Sana',
  audio_title: 'Sunday Blessing',
  audio_mime: 'audio/webm',
  google_review_url: '',
  verse_text: 'The Lord bless you and keep you.',
  verse_ref: 'Numbers 6:24',
  ministries_json: JSON.stringify([
    { name: 'Sunday School & Kids', schedule: 'Sun 9:30 AM', description: 'Bible stories for children.' },
    { name: 'Youth & Campus Fellowship', schedule: 'Sat 3:00 PM', description: 'Worship and mentorship.' },
    { name: 'Intercessory Prayer Team', schedule: 'Wed 5:30 PM', description: 'Quiet prayer for the city.' }
  ]),
  first_visit_json: '{}',
  status: 'live',
  pastor_pin: '8162',
  magic_token: 'nk-cha-5b8e2f',
  short_code: 5,
  outreach_stage: 'ready',
  outreach_notes: '',
  custom_domain: '',
  source_note: '',
  created_at: '2026-12-20T00:00:00Z',
  updated_at: '2026-12-20T00:00:00Z'
};

describe('Play Brand Signature #1 — Live Service Status Pulse', () => {
  it('resolves valid IANA timezones from explicit overrides or church country with safe fallback', () => {
    expect(resolveChurchTimeZone('Kenya')).toBe('Africa/Nairobi');
    expect(resolveChurchTimeZone('Ghana')).toBe('Africa/Accra');
    expect(resolveChurchTimeZone('Nigeria')).toBe('Africa/Lagos');
    expect(resolveChurchTimeZone('South Africa')).toBe('Africa/Johannesburg');
    expect(resolveChurchTimeZone('Brazil')).toBe('America/Sao_Paulo');
    expect(resolveChurchTimeZone('Kenya', 'America/Chicago')).toBe('America/Chicago');
    expect(resolveChurchTimeZone('Kenya', 'Invalid/Zone_Name')).toBe('Africa/Nairobi');
    expect(resolveChurchTimeZone('Unknown Atlantis')).toBe('Africa/Nairobi');
  });

  it('parses multi-time schedules, ranges, multilingual weekdays, and SDA Saturday defaults', () => {
    const slots = parseServiceSchedule(
      JSON.stringify([
        { day: 'Sunday Worship', time: '8:00 & 10:30 AM' },
        { day: 'Jumatano Midweek', time: '5:30 - 7:00 PM' },
        { day: 'Friday Kesha', time: '9:00 PM' },
        { day: 'Main Service', time: '10:30 - 12:30 PM' }
      ])
    );
    expect(slots).toHaveLength(5);
    expect(slots[0]).toMatchObject({ weekday: 0, startMin: 480, timeText: '8:00' });
    expect(slots[1]).toMatchObject({ weekday: 0, startMin: 630, timeText: '10:30 AM' });
    expect(slots[2]).toMatchObject({ weekday: 3, startMin: 1050, durationMin: 90 });
    expect(slots[3]).toMatchObject({ weekday: 5, startMin: 1260 });
    // Smart AM->PM crossover inference for "10:30 - 12:30 PM"
    expect(slots[4]).toMatchObject({ weekday: 0, startMin: 630, durationMin: 120, timeText: '10:30 AM' });

    const sdaSlots = parseServiceSchedule(
      JSON.stringify([{ day: 'Divine Worship', time: '9:00 AM' }]),
      { denomination: 'Seventh-day Adventist', name: 'Nakuru Central SDA' }
    );
    expect(sdaSlots[0].weekday).toBe(6);

    const serialized = JSON.parse(serializeScheduleForClient(slots));
    expect(serialized[0]).toEqual([0, 480, 120, 'Sunday Worship', '8:00']);
  });

  it('computes live, today, tomorrow, upcoming, and untimed fallback states in church local time', () => {
    // Sunday 9:30 - 11:30 AM EAT (Africa/Nairobi = UTC+3 -> 06:30 - 08:30 UTC)
    const slots = parseServiceSchedule(
      JSON.stringify([{ day: 'Sunday Service', time: '9:30 - 11:30 AM' }])
    );

    // 2026-12-27 is a Sunday.
    // 09:15 EAT (06:15 UTC) -> inside 20-minute doors-open lead window => live
    const doorsOpen = computeServicePulse(slots, {
      timeZone: 'Africa/Nairobi',
      now: new Date('2026-12-27T06:15:00Z')
    });
    expect(doorsOpen.state).toBe('live');
    expect(doorsOpen.isLive).toBe(true);
    expect(doorsOpen.text).toBe(t('en', 'pulse.live'));

    // 08:00 EAT (05:00 UTC) -> 1h 30m before 09:30 EAT => today countdown
    const sameMorning = computeServicePulse(slots, {
      timeZone: 'Africa/Nairobi',
      now: new Date('2026-12-27T05:00:00Z')
    });
    expect(sameMorning.state).toBe('today');
    expect(sameMorning.isLive).toBe(false);
    expect(sameMorning.text).toBe('Today · Service starts in 1h 30m');

    // Saturday 2026-12-26 14:00 EAT (11:00 UTC) => tomorrow
    const saturday = computeServicePulse(slots, {
      timeZone: 'Africa/Nairobi',
      now: new Date('2026-12-26T11:00:00Z')
    });
    expect(saturday.state).toBe('tomorrow');
    expect(saturday.text).toBe('Tomorrow · Sunday Service at 9:30 AM');

    // Wednesday 2026-12-30 12:00 EAT (09:00 UTC) => upcoming
    const midweek = computeServicePulse(slots, {
      timeZone: 'Africa/Nairobi',
      now: new Date('2026-12-30T09:00:00Z')
    });
    expect(midweek.state).toBe('upcoming');
    expect(midweek.text).toBe('Next Gathering · Sunday 9:30 AM');

    // Untimed / draft church fallback (never invents clock digits)
    const untimedPulse = computeServicePulse([], {
      timeZone: 'Africa/Nairobi',
      isSda: true,
      now: new Date('2026-12-30T09:00:00Z')
    });
    expect(untimedPulse.state).toBe('upcoming');
    expect(untimedPulse.text).toBe('Next Gathering · Saturday');
  });

  it('renders pulse data attributes and server fallback in modern HTML without fabricating times', () => {
    const html = renderChurchModernHtml(baseChurch, [], 'https://openchurch.workers.dev');
    expect(html).toContain('id="sunday-countdown"');
    expect(html).toContain('data-tz="Africa/Nairobi"');
    expect(html).toContain('data-svc="[[0,570,120,&quot;Sunday Service&quot;,&quot;9:30 AM&quot;],[3,1050,120,&quot;Midweek Prayer&quot;,&quot;5:30 PM&quot;]]"');
    expect(html).toContain('id="hero-pulse"');

    // Draft church with empty services_json emits data-svc="[]" and zero fake times in pulse
    const draftHtml = renderChurchModernHtml(
      { ...baseChurch, services_json: '[]' },
      [],
      'https://openchurch.workers.dev'
    );
    expect(draftHtml).toContain('data-svc="[]"');
  });
});

describe('Play Brand Signature #3 — 3-Tap "New Here?" Guided Visitor Advisor', () => {
  it('exposes complete i18n keys in EN_MESSAGES for both Pulse and Visitor Advisor', () => {
    const requiredKeys = [
      'pulse.weekdays',
      'pulse.live',
      'pulse.todayIn',
      'pulse.hm',
      'pulse.h',
      'pulse.m',
      'pulse.tomorrowAt',
      'pulse.nextAt',
      'advisor.eyebrow',
      'advisor.title',
      'advisor.lead',
      'advisor.tab.family',
      'advisor.tab.youth',
      'advisor.tab.prayer',
      'advisor.action.calendar',
      'advisor.action.whatsapp',
      'advisor.action.planVisit'
    ] as const;
    for (const key of requiredKeys) {
      expect(EN_MESSAGES[key].length).toBeGreaterThan(0);
    }
  });

  it('builds 3 tailored recommendations from real church data and supports first_visit_json overrides', () => {
    const customChurch: ChurchRecord = {
      ...baseChurch,
      first_visit_json: JSON.stringify({
        arrival_time: 'Arrive 20 minutes early at the West Road gate.',
        dress_code: 'Smart or casual — everyone is welcome.',
        sunday_school: 'Dedicated nursery and Sunday school check-in at 9:15 AM.',
        parking: 'Free shaded compound parking.',
        after_service: 'Join us for Kenyan chai on the lawn.',
        family_note: 'Families sit together for praise before kids head to Sunday school.',
        youthNote: 'University students meet right by the sound desk after worship.',
        prayer_note: 'Elders pray quietly at the front altar from 9:00 AM.'
      })
    };

    const parsedCfg = parseFirstVisitConfig(customChurch.first_visit_json);
    expect(parsedCfg.arrival).toBe('Arrive 20 minutes early at the West Road gate.');
    expect(parsedCfg.youthNote).toBe('University students meet right by the sound desk after worship.');
    expect(parseFirstVisitConfig('not-valid-json')).toEqual({});
    expect(parseFirstVisitConfig('["array"]')).toEqual({});

    const recs = buildVisitorAdvisorRecommendations(customChurch);
    expect(recs.family.partySize).toBe(3);
    expect(recs.youth.partySize).toBe(1);
    expect(recs.prayer.partySize).toBe(1);
    expect(recs.family.summary).toContain('Families sit together');
    expect(recs.family.detail).toContain('9:15 AM');
    expect(recs.family.expectations).toContain('West Road gate');
    expect(recs.family.expectations).toContain('Free shaded compound parking');
    expect(recs.family.expectations).toContain('Kenyan chai');
    expect(recs.youth.ministryBadge).toContain('Youth & Campus Fellowship');
    expect(recs.prayer.ministryBadge).toContain('Intercessory Prayer Team');
    expect(recs.family.whatsappHref).toContain('https://wa.me/254712345678?text=');
  });

  it('renders WAI-ARIA compliant tabs, tabpanels, .ics calendar & WhatsApp CTAs, and Nokia Lite fallback', () => {
    const advisorChurch: ChurchRecord = {
      ...baseChurch,
      first_visit_json: JSON.stringify({
        arrival: 'Doors open 20 min early <welcome>.'
      })
    };
    const advisorHtml = renderVisitorAdvisorModernHtml(advisorChurch);

    // WAI-ARIA tablist / tab / tabpanel contract
    expect(advisorHtml).toContain('id="visitor-advisor"');
    expect(advisorHtml).toContain('role="tablist" aria-labelledby="adv-title"');
    expect(advisorHtml).toContain('role="tab" id="adv-t-family" aria-selected="true" aria-controls="adv-p-family" tabindex="0"');
    expect(advisorHtml).toContain('role="tab" id="adv-t-youth" aria-selected="false" aria-controls="adv-p-youth" tabindex="-1"');
    expect(advisorHtml).toContain('role="tab" id="adv-t-prayer" aria-selected="false" aria-controls="adv-p-prayer" tabindex="-1"');

    expect(advisorHtml).toContain('role="tabpanel" id="adv-p-family" aria-labelledby="adv-t-family" data-party="3"');
    expect(advisorHtml).toContain('role="tabpanel" id="adv-p-youth" aria-labelledby="adv-t-youth" hidden data-party="1"');
    expect(advisorHtml).toContain('role="tabpanel" id="adv-p-prayer" aria-labelledby="adv-t-prayer" hidden data-party="1"');

    // Escapes custom first_visit_json safely and wires .ics, WhatsApp, and #visit-form actions
    expect(advisorHtml).toContain('Doors open 20 min early &lt;welcome&gt;.');
    expect(advisorHtml).not.toContain('<welcome>');
    expect(advisorHtml).toContain(`href="/c/${advisorChurch.slug}/calendar.ics"`);
    expect(advisorHtml).toContain('id="adv-wa"');
    expect(advisorHtml).toContain('data-ph="254712345678"');
    expect(advisorHtml).toContain('href="#visit-form"');

    // Hides WhatsApp CTA gracefully when church has neither WhatsApp nor phone
    const noPhoneHtml = renderVisitorAdvisorModernHtml({ ...baseChurch, whatsapp: '', phone: '' });
    expect(noPhoneHtml).not.toContain('id="adv-wa"');

    // Nokia Lite renders custom first_visit_json arrival note cleanly with zero JS
    const liteHtml = renderChurchLiteHtml(advisorChurch, `https://openchurch.workers.dev/c/${advisorChurch.slug}`);
    expect(liteHtml).toContain('Doors open 20 min early &lt;welcome&gt;.');
    expect(liteHtml).not.toContain('<script');
  });
});

describe('Play Brand restraint & strict byte budgets (<= 45 KB modern, <= 4 KB Nokia Lite)', () => {
  it('renders at most one interactive chooser piece and keeps rich pages within 45 KB / 4 KB budgets', () => {
    const richChurch: ChurchRecord = {
      ...baseChurch,
      first_visit_json: JSON.stringify({
        arrival: 'Arrive 15 minutes early — ushers greet you at the main gate.',
        dress: 'Come comfortable and just as you are.',
        children: 'Sunday school welcomes children ages 3–12 during worship.',
        fellowship: 'Stay for tea and fellowship after the blessing.'
      })
    };
    const notices: ChurchNotice[] = [
      {
        id: 'n1',
        church_slug: richChurch.slug,
        month_label: 'January 2027',
        title: 'Monthly Youth & Choir Fellowship',
        body: 'All youth across Nakuru West are warmly invited.',
        event_date: 'Sat 10 Jan · 3 PM',
        pinned: 1,
        created_at: '2026-12-20T00:00:00Z'
      }
    ];
    const candles: PrayerCandle[] = [
      {
        id: 'c1',
        church_slug: richChurch.slug,
        first_name: 'Grace',
        intention: 'Peace and healing for our family',
        amen_count: 5,
        created_at: '2026-12-20T00:00:00Z'
      }
    ];
    const sermons: ChurchSermon[] = [
      {
        id: 's1',
        church_slug: richChurch.slug,
        title: 'Walking in Light',
        speaker: 'Pastor Daniel',
        scripture: 'Psalm 27:1',
        summary: 'The Lord is my light and salvation.',
        media_url: 'https://example.org/sermon',
        preached_date: 'Sun 21 Dec',
        created_at: '2026-12-20T00:00:00Z'
      }
    ];
    const testimonies: ChurchTestimony[] = [
      {
        id: 't1',
        church_slug: richChurch.slug,
        author_name: 'Mary',
        body: 'Grateful for warm fellowship!',
        praise_count: 3,
        created_at: '2026-12-20T00:00:00Z'
      }
    ];
    const ourFather = {
      total: 412,
      justPrayed: false,
      globeUrl: 'https://paternoster.example.org/'
    };

    const modernHtml = renderChurchModernHtml(
      richChurch,
      [],
      'https://openchurch.workers.dev',
      candles,
      false,
      notices,
      sermons,
      testimonies,
      [],
      ourFather
    );
    const liteHtml = renderChurchLiteHtml(
      richChurch,
      `https://openchurch.workers.dev/c/${richChurch.slug}`,
      candles,
      false,
      notices,
      [],
      ourFather
    );

    const modernBytes = Buffer.byteLength(modernHtml, 'utf8');
    const liteBytes = Buffer.byteLength(liteHtml, 'utf8');

    expect(modernBytes).toBeLessThanOrEqual(45 * 1024);
    expect(liteBytes).toBeLessThanOrEqual(4096);
    expect(liteHtml).not.toContain('<script');
    expect(liteHtml).not.toContain('<img');
    expect([...modernHtml.matchAll(/role="tablist"/g)]).toHaveLength(1);
  });
});
