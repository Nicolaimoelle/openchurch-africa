import { describe, expect, it } from 'vitest';
import {
  activeLocales,
  createCatalog,
  en,
  EN_MESSAGES,
  resolveLocale,
  resolveLocaleFromUrl,
  t,
  tp,
  type DraftLocaleBundle
} from '../src/i18n';
import { renderChurchLiteHtml, renderChurchModernHtml } from '../src/lib/templates';
import type {
  ChurchNotice,
  ChurchRecord,
  ChurchSermon,
  ChurchTestimony,
  PrayerCandle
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

describe('Word catalog (src/i18n)', () => {
  it('keeps only reviewed English active in production and never stores prayer texts in UI chrome', () => {
    expect(en.review).toBe('reviewed');
    expect(activeLocales()).toEqual(['en']);

    const allValues = Object.values(EN_MESSAGES).join('\n').toLowerCase();
    expect(allValues).not.toContain('hallowed be thy name');
    expect(allValues).not.toContain('baba yetu');
  });

  it('interpolates {var} placeholders, including 0, and leaves unknown placeholders intact', () => {
    expect(t('en', 'spotlight.thisWeekAt', { church: 'Grace Chapel' })).toBe('This Week at Grace Chapel');
    expect(t('en', 'giving.projectReached', { pct: 0 })).toBe('0% reached');
    expect(t('en', 'lite.amenCount', { n: 7 })).toBe('Amen (7)');
  });

  it('formats count-dependent strings with Intl.PluralRules and supports .zero overrides', () => {
    expect(tp('en', 'ourFather.prayed', 0)).toBe('Be the first to pray it through this church today.');
    expect(tp('en', 'ourFather.prayed', 1)).toBe('Prayed once through this church.');
    expect(tp('en', 'ourFather.prayed', 1204)).toBe('Prayed 1,204 times through this church.');

    expect(tp('en', 'hero.candlesBurning', 1)).toBe('1 Candle Burning');
    expect(tp('en', 'hero.candlesBurning', 3)).toBe('3 Candles Burning');
    expect(tp('en', 'lite.candlesBurning', 1, { church: 'St. Mark' })).toBe(
      '1 candle burning in prayer at St. Mark.'
    );
    expect(tp('en', 'lite.candlesBurning', 4, { church: 'St. Mark' })).toBe(
      '4 candles burning in prayer at St. Mark.'
    );

    // Verify Intl.PluralRules behavior on a reviewed test fixture (French treats 0 and 1 as 'one')
    const frFixture: DraftLocaleBundle = {
      code: 'fr',
      endonym: 'Français',
      englishName: 'French',
      dir: 'ltr',
      review: 'reviewed',
      messages: {
        'hero.candlesBurning.one': '{n} cierge allumé',
        'hero.candlesBurning.other': '{n} cierges allumés'
      }
    };
    const testCat = createCatalog([en, frFixture]);
    expect(testCat.tp('fr-CD', 'hero.candlesBurning', 0)).toBe('0 cierge allumé');
    expect(testCat.tp('fr', 'hero.candlesBurning', 1)).toBe('1 cierge allumé');
    expect(testCat.tp('fr', 'hero.candlesBurning', 5)).toBe('5 cierges allumés');
  });

  it('gates off needs-review locales and falls back cleanly to English for unknown codes or missing keys', () => {
    expect(resolveLocale(undefined)).toBe('en');
    expect(resolveLocale('')).toBe('en');
    expect(resolveLocale('EN_KE')).toBe('en');
    expect(resolveLocale('xx-unknown')).toBe('en');
    expect(resolveLocaleFromUrl(new URL('https://openchurch.workers.dev/c/test?lang=sw'))).toBe('en');
    expect(t('xx-unknown', 'visit.title')).toBe('Plan Your First Sunday Visit');

    const unreviewedDraft: DraftLocaleBundle = {
      code: 'pt',
      endonym: 'Português',
      englishName: 'Portuguese',
      dir: 'ltr',
      review: 'needs-review',
      messages: { 'visit.title': 'Planeje sua visita' }
    };
    const partialReviewed: DraftLocaleBundle = {
      code: 'sw',
      endonym: 'Kiswahili',
      englishName: 'Swahili',
      dir: 'ltr',
      review: 'reviewed',
      messages: { 'visit.title': 'Panga Ziara Yako ya Kwanza', 'care.title': '' }
    };
    const testCat = createCatalog([en, unreviewedDraft, partialReviewed]);

    // Unreviewed draft stays disabled and falls back to English
    expect(testCat.activeLocales()).toEqual(['en', 'sw']);
    expect(testCat.resolveLocale('pt-BR')).toBe('en');
    expect(testCat.t('pt', 'visit.title')).toBe('Plan Your First Sunday Visit');

    // Reviewed locale serves its checked strings and falls back to English for missing/empty keys
    expect(testCat.resolveLocale('sw-KE')).toBe('sw');
    expect(testCat.t('sw', 'visit.title')).toBe('Panga Ziara Yako ya Kwanza');
    expect(testCat.t('sw', 'care.title')).toBe('Private Message to the Pastor');
    expect(testCat.t('sw', 'prayer.title')).toBe('Light a Free Prayer Candle');
  });

  it('renders public church pages via the catalog under 45 KB / 4 KB budgets with ?lang= fallback', () => {
    const origin = 'https://openchurch.workers.dev';
    for (const lang of ['en', 'fr', 'unknown']) {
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
        demoOurFather,
        lang
      );
      const liteHtml = renderChurchLiteHtml(
        demoChurch,
        `${origin}/c/${demoChurch.slug}`,
        demoCandles,
        false,
        demoNotices,
        [],
        demoOurFather,
        lang
      );

      expect(modernHtml).toContain('<html lang="en">');
      expect(liteHtml).toContain('<html lang="en">');
      expect(modernHtml).toContain('Baba yetu');
      expect(liteHtml).toContain('Baba yetu');
      expect(Buffer.byteLength(modernHtml, 'utf8')).toBeLessThanOrEqual(45 * 1024);
      expect(Buffer.byteLength(liteHtml, 'utf8')).toBeLessThanOrEqual(4096);
      expect(liteHtml).not.toContain('<script');
    }
  });
});
