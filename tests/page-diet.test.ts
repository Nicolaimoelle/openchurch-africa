import { describe, expect, it } from 'vitest';
import { compactHtml, minifyCss, minifyJs } from '../src/lib/minify';
import { renderChurchLiteHtml, renderChurchModernHtml } from '../src/lib/templates';
import type {
  ChurchNotice,
  ChurchRecord,
  ChurchSermon,
  ChurchTestimony,
  PrayerCandle,
  TemplateId
} from '../src/types';

const demoChurch: ChurchRecord = {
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
  ministries_json: JSON.stringify([
    { name: 'Youth Fellowship', schedule: 'Sat 3 PM', description: 'Youth worship & study.' }
  ]),
  first_visit_json: '{}',
  status: 'live',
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

const demoNotices: ChurchNotice[] = [
  {
    id: 'n1',
    church_slug: demoChurch.slug,
    month_label: 'January 2027',
    title: 'Monthly Youth Fellowship & Choir Practice',
    body: 'All youth across Langa Langa are invited for worship and tea.',
    event_date: 'Sat 10 Jan · 3 PM',
    pinned: 1,
    created_at: '2026-12-20T00:00:00Z'
  },
  {
    id: 'n2',
    church_slug: demoChurch.slug,
    month_label: 'January 2027',
    title: 'Community Food & School Uniform Drive',
    body: 'Supporting local primary school families before term opens.',
    event_date: 'Sun 18 Jan · 11 AM',
    pinned: 1,
    created_at: '2026-12-20T00:00:00Z'
  }
];

const demoCandles: PrayerCandle[] = [
  {
    id: 'c1',
    church_slug: demoChurch.slug,
    first_name: 'Grace',
    intention: 'Peace and healing for our village',
    amen_count: 7,
    created_at: '2026-12-20T00:00:00Z'
  },
  {
    id: 'c2',
    church_slug: demoChurch.slug,
    first_name: 'Samuel',
    intention: 'Safe exams for our youth',
    amen_count: 3,
    created_at: '2026-12-20T00:00:00Z'
  },
  {
    id: 'c3',
    church_slug: demoChurch.slug,
    first_name: 'Esther',
    intention: 'Thanksgiving for rain and harvest',
    amen_count: 12,
    created_at: '2026-12-20T00:00:00Z'
  }
];

const demoSermons: ChurchSermon[] = [
  {
    id: 's1',
    church_slug: demoChurch.slug,
    title: 'Walking in Peace',
    speaker: 'Pastor Samuel',
    scripture: 'Philippians 4:7',
    summary: 'Trust God in every season.',
    media_url: 'https://example.org/sermon-1',
    preached_date: 'Sun 21 Dec',
    created_at: '2026-12-20T00:00:00Z'
  }
];

const demoTestimonies: ChurchTestimony[] = [
  {
    id: 't1',
    church_slug: demoChurch.slug,
    author_name: 'Mary',
    body: 'Thankful for healing in our family!',
    praise_count: 4,
    created_at: '2026-12-20T00:00:00Z'
  }
];

const demoOurFather = {
  total: 1204,
  justPrayed: false,
  globeUrl: 'https://paternoster.example.org/'
};

describe('Page weight diet & zero-external-font craft', () => {
  it('keeps modern smartphone HTML <= 45 KB and Nokia lite HTML <= 4 KB on the full demo church', () => {
    const origin = 'https://openchurch.workers.dev';
    const modernHtml = renderChurchModernHtml(
      demoChurch,
      [],
      origin,
      demoCandles,
      false,
      demoNotices,
      demoSermons,
      demoTestimonies,
      [],
      demoOurFather
    );
    const liteHtml = renderChurchLiteHtml(
      demoChurch,
      `${origin}/c/${demoChurch.slug}`,
      demoCandles,
      false,
      demoNotices,
      [],
      demoOurFather
    );

    expect(Buffer.byteLength(modernHtml, 'utf8')).toBeLessThanOrEqual(45 * 1024);
    expect(Buffer.byteLength(liteHtml, 'utf8')).toBeLessThanOrEqual(4096);
    expect(liteHtml).not.toContain('<script');
    expect(liteHtml).not.toContain('<img');
  });

  it('uses editorial system font stacks with zero external Google Fonts requests and valid minified JS', () => {
    const templates: TemplateId[] = ['warm-community', 'classic-sanctuary', 'modern-worship'];
    for (const tpl of templates) {
      const html = renderChurchModernHtml(
        { ...demoChurch, template: tpl },
        [],
        'https://openchurch.workers.dev',
        demoCandles,
        false,
        demoNotices,
        demoSermons,
        demoTestimonies,
        [],
        demoOurFather
      );
      expect(Buffer.byteLength(html, 'utf8')).toBeLessThanOrEqual(45 * 1024);
      expect(html).not.toContain('fonts.googleapis.com');
      expect(html).not.toContain('fonts.gstatic.com');
      expect(html).toContain('Iowan Old Style');
      expect(html).toContain('Palatino');
      expect(html).toContain('system-ui');
      expect(html).toContain('role="img" aria-label="5 out of 5 stars"');

      const scripts = [...html.matchAll(/<script(?![^>]*ld\+json)[^>]*>([\s\S]*?)<\/script>/g)];
      expect(scripts.length).toBe(1);
      expect(() => new Function(scripts[0][1])).not.toThrow();
    }
  });

  it('minifies CSS, JS, and HTML safely without breaking calc(), strings, or inline spaces', () => {
    expect(minifyCss('/* c */ .w { width: calc(100% - 40px); color: #ffffff; opacity: 0.5; }')).toBe(
      '.w{width:calc(100% - 40px);color:#fff;opacity:.5}'
    );
    const js = minifyJs(`
      // comment
      const msg = 'Hello   /* keep */  world';
      const parts = msg.trim().split(/\\s+/);
      return parts.length;
    `);
    expect(new Function(js)()).toBe(5);
    expect(compactHtml('<div>\n  <span>One</span>\n  <span>Two</span>\n</div>')).toBe(
      '<div><span>One</span> <span>Two</span></div>'
    );
  });
});
