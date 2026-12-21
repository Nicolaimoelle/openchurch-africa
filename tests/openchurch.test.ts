import { describe, expect, it } from 'vitest';
import {
  buildChurchVCard,
  buildGoogleReviewUrl,
  buildMonthlySmsBroadcast,
  buildReviewInviteMessage,
  buildSmsBulletin,
  buildSundayIcs,
  getCountryUtcOffsetHours,
  isLiteRequest,
  parsePastorVoiceCommand
} from '../src/lib/lite-detect';
import {
  renderChurchLiteHtml,
  renderChurchModernHtml,
  renderChurchNoticesHtml,
  renderChurchPosterHtml
} from '../src/lib/templates';
import {
  buildWhatsAppHandoverText,
  renderAdminCrmHtml,
  renderClaimPageHtml
} from '../src/lib/admin-and-claim';
import type { ChurchNotice, ChurchRecord, PrayerCandle } from '../src/types';

const sampleChurch: ChurchRecord = {
  slug: 'christ-coworkers-nakuru',
  name: 'Christ Co-Workers Fellowship',
  denomination: 'Community Fellowship',
  country: 'Kenya',
  city: 'Nakuru',
  area: 'Langa Langa Mwisho, Baringo Rd, Nakuru',
  directions: 'Langa Langa Mwisho along Baringo Road, Nakuru.',
  phone: '+254 51 221 3186',
  whatsapp: '+254700123456',
  template: 'warm-community',
  accent_color: '',
  welcome_text: 'Welcome to Christ Co-Workers Fellowship in Nakuru.',
  announcement: 'Sunday worship at 9:30 AM. All are welcome!',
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
  audio_title: 'Sunday Blessing',
  audio_mime: 'audio/webm',
  google_review_url: '',
  verse_text: 'The Lord bless you and keep you.',
  verse_ref: 'Numbers 6:24',
  ministries_json: JSON.stringify([{ name: 'Youth Fellowship', schedule: 'Sat 3 PM', description: 'Youth worship & study.' }]),
  first_visit_json: '{}',
  status: 'draft',
  pastor_pin: '4821',
  magic_token: 'nk-ccf-9a7f3c',
  short_code: 1,
  outreach_stage: 'ready',
  outreach_notes: '',
  custom_domain: '',
  source_note: '',
  created_at: '2026-12-20T00:00:00Z',
  updated_at: '2026-12-20T00:00:00Z'
};

const sampleNotices: ChurchNotice[] = [
  {
    id: 'n1',
    church_slug: 'christ-coworkers-nakuru',
    month_label: 'January 2027',
    title: 'Monthly Youth Fellowship & Choir Practice',
    body: 'All youth across Langa Langa are invited for worship and tea.',
    event_date: 'Sat 10 Jan · 3 PM',
    pinned: 1,
    created_at: '2026-12-20T00:00:00Z'
  },
  {
    id: 'n2',
    church_slug: 'christ-coworkers-nakuru',
    month_label: 'January 2027',
    title: 'Community Food & School Uniform Drive',
    body: 'Supporting local primary school families before term opens.',
    event_date: 'Sun 18 Jan · 11 AM',
    pinned: 1,
    created_at: '2026-12-20T00:00:00Z'
  }
];

const sampleCandles: PrayerCandle[] = [
  {
    id: 'c1',
    church_slug: 'christ-coworkers-nakuru',
    first_name: 'Grace',
    intention: 'Peace and healing for our village',
    amen_count: 7,
    created_at: '2026-12-20T00:00:00Z'
  }
];

describe('OpenChurch Africa Sprint 1 core helpers & templates', () => {
  it('detects Old Nokia and Opera Mini browsers as Lite requests', () => {
    const nokiaReq = new Request('https://openchurch.workers.dev/c/test', {
      headers: { 'User-Agent': 'Mozilla/5.0 (Mobile; Nokia_2720_Flip; rv:48.0) Gecko/48.0 Firefox/48.0 KAIOS/2.5' }
    });
    expect(isLiteRequest(nokiaReq, new URL(nokiaReq.url))).toBe(true);

    const operaMiniReq = new Request('https://openchurch.workers.dev/c/test', {
      headers: { 'User-Agent': 'Opera/9.80 (J2ME/MIDP; Opera Mini/9.80/27.1407; U; en) Presto/2.8.119' }
    });
    expect(isLiteRequest(operaMiniReq, new URL(operaMiniReq.url))).toBe(true);

    const modernReq = new Request('https://openchurch.workers.dev/c/test', {
      headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/125.0.0.0 Mobile Safari/537.36' }
    });
    expect(isLiteRequest(modernReq, new URL(modernReq.url))).toBe(false);
    expect(isLiteRequest(modernReq, new URL('https://openchurch.workers.dev/c/test?lite=1'))).toBe(true);
  });

  it('parses natural-language Pastor Whisperflow voice notes', () => {
    const parsed = parsePastorVoiceCommand(
      'Sunday service starts at 9:30 AM. Youth choir practice is Saturday at 4:00 PM. Paybill 247247, account Roof Fund.',
      []
    );
    expect(parsed.services).toEqual([
      { day: 'Sunday Service', time: '9:30 AM' },
      { day: 'Saturday Youth & Choir', time: '4:00 PM' }
    ]);
    expect(parsed.mpesa_paybill).toBe('247247');
    expect(parsed.mpesa_account).toBe('ROOF-FUND');
  });

  it('keeps weekly and monthly SMS broadcasts within 160 characters per part', () => {
    const sms = buildSmsBulletin(sampleChurch);
    expect(sms.length).toBeLessThanOrEqual(160);
    const parts = buildMonthlySmsBroadcast(sampleChurch, sampleNotices);
    expect(parts.length).toBeGreaterThanOrEqual(1);
    for (const p of parts) {
      expect(p.length).toBeLessThanOrEqual(160);
    }
  });

  it('renders Old Nokia Lite HTML under 5 KB with zero <script> tags, Monthly Noticeboard, and Amen form', () => {
    const html = renderChurchLiteHtml(
      sampleChurch,
      'https://openchurch.workers.dev/c/christ-coworkers-nakuru',
      sampleCandles,
      false,
      sampleNotices
    );
    expect(html.length).toBeLessThan(5000);
    expect(html).not.toContain('<script');
    expect(html).toContain('noindex, nofollow');
    expect(html).toContain('MONTHLY VILLAGE NOTICEBOARD');
    expect(html).toContain('Amen (7)');
    expect(html).toContain('Updated');
  });

  it('renders Modern Smartphone HTML with zero raw emojis, Monthly Noticeboard, and Prayer Candle Amen counter', () => {
    const liveChurch: ChurchRecord = { ...sampleChurch, status: 'live' };
    const html = renderChurchModernHtml(
      liveChurch,
      [],
      'https://openchurch.workers.dev',
      sampleCandles,
      false,
      sampleNotices
    );
    expect(html).toContain('index, follow');
    expect(html).toContain('Monthly Village Noticeboard');
    expect(html).toContain('Light a Free Prayer Candle');
    expect(html).toContain('Amen <span class="amen-num">7</span>');
    expect(html).not.toMatch(/[📞📍🕯️🏛️🙌🎙️]/u);
    expect(buildSundayIcs(liveChurch)).toContain('BEGIN:VCALENDAR');
    expect(renderChurchNoticesHtml(liveChurch, sampleNotices, true)).toContain('Monthly Notices');
  });

  it('supports Sprint 2 multi-country timezones, hero framing, local greeting, and pastor audio encouragement', () => {
    expect(getCountryUtcOffsetHours('Kenya')).toBe(3);
    expect(getCountryUtcOffsetHours('South Africa')).toBe(2);
    expect(getCountryUtcOffsetHours('Nigeria')).toBe(1);
    expect(getCountryUtcOffsetHours('Ghana')).toBe(0);

    const ghanaIcs = buildSundayIcs({ ...sampleChurch, country: 'Ghana', city: 'Accra' });
    const kenyaIcs = buildSundayIcs({ ...sampleChurch, country: 'Kenya', city: 'Nakuru' });
    expect(ghanaIcs).not.toEqual(kenyaIcs);

    const framedChurch: ChurchRecord = {
      ...sampleChurch,
      status: 'live',
      hero_photo_key: 'christ-coworkers-nakuru/hero.jpg',
      hero_focus: 'top',
      local_greeting: 'Karibu Sana',
      audio_title: 'Sunday Blessing',
      audio_mime: 'audio/webm'
    };
    const modernHtml = renderChurchModernHtml(
      framedChurch,
      [],
      'https://openchurch.workers.dev',
      sampleCandles,
      false,
      sampleNotices
    );
    expect(modernHtml).toContain('object-position:top');
    expect(modernHtml).toContain('Karibu Sana');
    expect(modernHtml).toContain('<audio controls');
    expect(modernHtml).toContain('/audio/christ-coworkers-nakuru');

    const liteHtml = renderChurchLiteHtml(
      framedChurch,
      'https://openchurch.workers.dev/c/christ-coworkers-nakuru',
      sampleCandles,
      false,
      sampleNotices
    );
    expect(liteHtml).not.toContain('<audio');
    expect(liteHtml).not.toContain('<script');
  });

  it('supports Sprint 3 short Nokia keypad URLs, /new claim page, /admin CRM, and keeps the prayer note strictly in WhatsApp handover', () => {
    const origin = 'https://openchurch.workers.dev';
    const waText = buildWhatsAppHandoverText(sampleChurch, origin);
    expect(waText).toContain(`${origin}/1`);
    expect(waText).toContain('?key=nk-ccf-9a7f3c');
    expect(waText).toContain('keep me and the people closest to me in your prayers');

    // Ensure the personal prayer note NEVER appears on the public website (Modern or Old Nokia Lite)
    const modernHtml = renderChurchModernHtml(sampleChurch, [], origin, sampleCandles, false, sampleNotices);
    const liteHtml = renderChurchLiteHtml(sampleChurch, `${origin}/c/${sampleChurch.slug}`, sampleCandles, false, sampleNotices);
    expect(modernHtml.toLowerCase()).not.toContain('closest to me in your prayers');
    expect(liteHtml.toLowerCase()).not.toContain('closest to me in your prayers');

    const posterHtml = renderChurchPosterHtml(sampleChurch, `${origin}/c/${sampleChurch.slug}`, sampleNotices);
    expect(posterHtml).toContain(`${origin}/1`);

    const claimHtml = renderClaimPageHtml(origin);
    expect(claimHtml).toContain('/api/claim');
    expect(claimHtml).toContain('Claim Your Free Church Website');

    const crmHtml = renderAdminCrmHtml([sampleChurch], [], origin, 'test-key');
    expect(crmHtml).toContain('WhatsApp Handover');
    expect(crmHtml).toContain('/1');
    expect(crmHtml).toContain('https://wa.me/254700123456');
  });

  it('supports Sprint 4 Google 5-star review engine, vCard, Sermons, Ministries, Plan Visit, Testimonies & Pastor Care', () => {
    const origin = 'https://openchurch.workers.dev';
    expect(buildGoogleReviewUrl(sampleChurch)).toContain('google.com/maps/search');
    expect(buildGoogleReviewUrl({ ...sampleChurch, google_review_url: 'https://g.page/r/test/review' })).toBe(
      'https://g.page/r/test/review'
    );
    expect(buildReviewInviteMessage(sampleChurch, origin)).toContain('Google review');
    expect(buildChurchVCard(sampleChurch, origin)).toContain('BEGIN:VCARD');

    const html = renderChurchModernHtml(
      sampleChurch,
      [],
      origin,
      sampleCandles,
      false,
      sampleNotices,
      [
        {
          id: 's1',
          church_slug: sampleChurch.slug,
          title: 'Walking in Peace',
          speaker: 'Pastor Samuel',
          scripture: 'Philippians 4:7',
          summary: 'Trust God in every season.',
          media_url: '',
          preached_date: 'Sun 21 Dec',
          created_at: '2026-12-20T00:00:00Z'
        }
      ],
      [
        {
          id: 't1',
          church_slug: sampleChurch.slug,
          author_name: 'Mary',
          body: 'Thankful for healing in our family!',
          praise_count: 4,
          created_at: '2026-12-20T00:00:00Z'
        }
      ]
    );
    expect(html).toContain('Leave a Google Review');
    expect(html).toContain('Scripture of the Week');
    expect(html).toContain('Walking in Peace');
    expect(html).toContain('Youth Fellowship');
    expect(html).toContain('Plan Your First Sunday Visit');
    expect(html).toContain('Community Praise &amp; Testimonies');
    expect(html).toContain('Private Message to the Pastor');
    expect(html).toContain('/contact.vcf');
  });
});
