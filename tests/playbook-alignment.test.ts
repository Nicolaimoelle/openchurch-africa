import { describe, expect, it } from 'vitest';
import worker from '../src/index';
import {
  activeLocales,
  ALL_BUNDLES,
  availableLocales,
  da,
  DA_MESSAGES,
  de,
  DE_MESSAGES,
  en,
  EN_MESSAGES,
  es,
  fr,
  id,
  ID_MESSAGES,
  isPreviewUrl,
  it as itBundle,
  IT_MESSAGES,
  PREVIEW_NOTICE_TEXT,
  pt,
  resolveLocale,
  resolveLocaleFromUrl,
  ro,
  RO_MESSAGES,
  sw,
  t,
  tl,
  TL_MESSAGES,
  uk,
  UK_MESSAGES,
  WAVE1_BUNDLES,
  WAVE2_BUNDLES,
  type MessageKey
} from '../src/i18n';
import {
  buildStandaloneChurchHtml,
  renderChurchLiteHtml,
  renderChurchModernHtml
} from '../src/lib/templates';
import type {
  ChurchNotice,
  ChurchPhoto,
  ChurchRecord,
  ChurchSermon,
  ChurchTestimony,
  Env,
  PrayerCandle,
  TemplateId
} from '../src/types';

const utf8Bytes = (s: string) => new TextEncoder().encode(s).byteLength;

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

const LANGUAGE_MATRIX: ReadonlyArray<{ lang: string; country: string }> = [
  { lang: 'en', country: 'Kenya' },
  { lang: 'fr', country: 'DR Congo' },
  { lang: 'pt', country: 'Brazil' },
  { lang: 'es', country: 'Mexico' },
  { lang: 'sw', country: 'Kenya' },
  { lang: 'da', country: 'Denmark' },
  { lang: 'tl', country: 'Philippines' },
  { lang: 'de', country: 'Germany' },
  { lang: 'it', country: 'Italy' },
  { lang: 'ro', country: 'Romania' },
  { lang: 'uk', country: 'Ukraine' },
  { lang: 'id', country: 'Indonesia' }
];

describe('1. All 12 UI Word Catalogs (Wave-1 + Wave-2 Top-Lead Languages)', () => {
  const enKeys = Object.keys(EN_MESSAGES) as MessageKey[];
  const rawEmojiRe = /[\p{Extended_Pictographic}]/u;

  it('registers all 12 catalogs with 100% key parity, placeholder parity, zero raw emojis, zero SaaS jargon, and zero prayer texts', () => {
    expect(WAVE1_BUNDLES.map((b) => b.code)).toEqual(['en', 'fr', 'pt', 'es', 'sw']);
    expect(WAVE2_BUNDLES.map((b) => b.code)).toEqual(['da', 'tl', 'de', 'it', 'ro', 'uk', 'id']);
    expect(ALL_BUNDLES.map((b) => b.code)).toEqual([
      'en',
      'fr',
      'pt',
      'es',
      'sw',
      'da',
      'tl',
      'de',
      'it',
      'ro',
      'uk',
      'id'
    ]);
    expect(availableLocales()).toEqual([
      'en',
      'fr',
      'pt',
      'es',
      'sw',
      'da',
      'tl',
      'de',
      'it',
      'ro',
      'uk',
      'id'
    ]);
    expect(activeLocales()).toEqual(['en']);
    expect(en.review).toBe('reviewed');

    const extractPlaceholders = (msg: string) =>
      [...msg.matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map((m) => m[1]).sort();

    for (const bundle of [fr, pt, es, sw, da, tl, de, itBundle, ro, uk, id]) {
      expect(bundle.review).toBe('needs-review');
    }

    for (const bundle of ALL_BUNDLES) {
      expect(Object.keys(bundle.messages).sort()).toEqual([...enKeys].sort());

      for (const key of enKeys) {
        const val = bundle.messages[key];
        expect(typeof val, `${bundle.code}:${key}`).toBe('string');
        expect(val.trim().length, `${bundle.code}:${key}`).toBeGreaterThan(0);
        expect(extractPlaceholders(val), `${bundle.code}:${key}`).toEqual(
          extractPlaceholders(EN_MESSAGES[key])
        );
        expect(rawEmojiRe.test(val), `Emoji found in ${bundle.code}:${key}`).toBe(false);
      }

      // Prayer texts themselves NEVER live in UI chrome catalogs
      const joined = Object.values(bundle.messages).join('\n').toLowerCase();
      expect(joined).not.toContain('hallowed be thy name');
      expect(joined).not.toContain('que ton nom soit sanctifié');
      expect(joined).not.toContain('santificado seja o vosso nome');
      expect(joined).not.toContain('santificado sea tu nombre');
      expect(joined).not.toContain('jina lako litukuzwe');
      expect(joined).not.toContain('helliget vorde dit navn');
      expect(joined).not.toContain('sambahin ang ngalan mo');
      expect(joined).not.toContain('geheiligt werde dein name');
      expect(joined).not.toContain('sia santificato il tuo nome');
      expect(joined).not.toContain('sfințească-se numele tău');
      expect(joined).not.toContain('нехай святиться ім’я твоє');
      expect(joined).not.toContain('dikuduskanlah nama-mu');

      // Zero corporate SaaS jargon
      expect(joined).not.toMatch(/\b(saas|crm|upsell|funnel|churn)\b/);
    }

    // Exported Wave-2 catalog objects match their bundles
    expect(da.messages).toBe(DA_MESSAGES);
    expect(tl.messages).toBe(TL_MESSAGES);
    expect(de.messages).toBe(DE_MESSAGES);
    expect(itBundle.messages).toBe(IT_MESSAGES);
    expect(ro.messages).toBe(RO_MESSAGES);
    expect(uk.messages).toBe(UK_MESSAGES);
    expect(id.messages).toBe(ID_MESSAGES);
  });

  it('gates off all 11 needs-review catalogs in public traffic and activates them via ?lang=<code>&preview=1', () => {
    const origin = 'https://openchurch.workers.dev';
    const liveChurch: ChurchRecord = { ...demoChurch, status: 'live' };

    for (const code of ['fr', 'pt', 'es', 'sw', 'da', 'tl', 'de', 'it', 'ro', 'uk', 'id']) {
      expect(resolveLocale(code)).toBe('en');
      const publicUrl = new URL(`${origin}/c/grace?lang=${code}`);
      expect(isPreviewUrl(publicUrl)).toBe(false);
      expect(resolveLocaleFromUrl(publicUrl)).toBe('en');

      const gatedModern = renderChurchModernHtml(
        liveChurch,
        [],
        origin,
        demoCandles,
        false,
        demoNotices,
        [],
        [],
        [],
        demoOurFather,
        code,
        false
      );
      const gatedLite = renderChurchLiteHtml(
        liveChurch,
        `${origin}/c/${liveChurch.slug}`,
        demoCandles,
        false,
        demoNotices,
        [],
        demoOurFather,
        code,
        false
      );
      expect(gatedModern).toContain('<html lang="en">');
      expect(gatedLite).toContain('<html lang="en">');
      expect(gatedModern).not.toContain(PREVIEW_NOTICE_TEXT);
      expect(gatedLite).not.toContain(PREVIEW_NOTICE_TEXT);

      // Unlocked with ?preview=1
      expect(resolveLocale(code, { allowPreview: true })).toBe(code);
      const previewUrl = new URL(`${origin}/c/grace?lang=${code}&preview=1`);
      expect(isPreviewUrl(previewUrl)).toBe(true);
      expect(resolveLocaleFromUrl(previewUrl)).toBe(code);

      const previewModern = renderChurchModernHtml(
        liveChurch,
        [],
        origin,
        demoCandles,
        false,
        demoNotices,
        [],
        [],
        [],
        demoOurFather,
        code,
        true
      );
      const previewLite = renderChurchLiteHtml(
        liveChurch,
        `${origin}/c/${liveChurch.slug}`,
        demoCandles,
        false,
        demoNotices,
        [],
        demoOurFather,
        code,
        true
      );
      expect(previewModern).toContain(`<html lang="${code}">`);
      expect(previewLite).toContain(`<html lang="${code}">`);
      expect(previewModern).toContain(PREVIEW_NOTICE_TEXT);
      expect(previewLite).toContain(PREVIEW_NOTICE_TEXT);
      expect(previewModern).toContain(`?lite=1&amp;lang=${code}&amp;preview=1`);
      expect(previewLite).toContain(`?lite=0&amp;lang=${code}&amp;preview=1`);
      expect(previewModern).toContain(
        `/c/${liveChurch.slug}/download.html?lang=${code}&amp;preview=1`
      );
    }

    // Spot-check warm church phrasing across Wave-2 languages (including Danish for Denmark's 1,428 churches)
    expect(t('da', 'ourFather.title', undefined, { allowPreview: true })).toBe('Bed Fadervor');
    expect(t('da', 'footer.downloadHtml', undefined, { allowPreview: true })).toBe('Hent HTML');
    expect(t('tl', 'ourFather.title', undefined, { allowPreview: true })).toContain('Ama Namin');
    expect(t('de', 'ourFather.title', undefined, { allowPreview: true })).toContain('Vaterunser');
    expect(t('it', 'ourFather.title', undefined, { allowPreview: true })).toContain('Padre Nostro');
    expect(t('ro', 'ourFather.title', undefined, { allowPreview: true })).toContain('Tatăl Nostru');
    expect(t('uk', 'ourFather.title', undefined, { allowPreview: true })).toContain('Отче наш');
    expect(t('id', 'ourFather.title', undefined, { allowPreview: true })).toContain('Doa Bapa Kami');
  });

  it('keeps Modern Smartphone <= 45 KB and Old Nokia Lite <= 4 KB (0 <script, 0 <img) across all 12 languages, 3 templates, and draft/live status', () => {
    const origin = 'https://openchurch.workers.dev';
    const templates: TemplateId[] = ['warm-community', 'classic-sanctuary', 'modern-worship'];

    for (const { lang, country } of LANGUAGE_MATRIX) {
      for (const status of ['draft', 'live'] as const) {
        for (const tpl of templates) {
          const churchForLocale: ChurchRecord = {
            ...demoChurch,
            country,
            template: tpl,
            status
          };
          const modernHtml = renderChurchModernHtml(
            churchForLocale,
            [],
            origin,
            demoCandles,
            false,
            demoNotices,
            demoSermons,
            demoTestimonies,
            [],
            demoOurFather,
            lang,
            true
          );
          expect(
            utf8Bytes(modernHtml),
            `Modern byte budget exceeded for ${lang} (${country}, ${tpl}, ${status})`
          ).toBeLessThanOrEqual(45 * 1024);

          const scripts = [
            ...modernHtml.matchAll(/<script(?![^>]*ld\+json)[^>]*>([\s\S]*?)<\/script>/g)
          ];
          expect(scripts).toHaveLength(1);
          expect(() => new Function(scripts[0][1])).not.toThrow();
        }

        const liteChurch: ChurchRecord = { ...demoChurch, country, status };
        const liteHtml = renderChurchLiteHtml(
          liteChurch,
          `${origin}/c/${demoChurch.slug}`,
          demoCandles,
          false,
          demoNotices,
          [],
          demoOurFather,
          lang,
          true
        );
        expect(
          utf8Bytes(liteHtml),
          `Lite byte budget exceeded for ${lang} (${country}, ${status})`
        ).toBeLessThanOrEqual(4096);
        expect(liteHtml).not.toContain('<script');
        expect(liteHtml).not.toContain('<img');
      }
    }
  });
});

describe('2. Playbook §1.1 Unclaimed Draft Preview Notice', () => {
  it('displays a calm 1-line unclaimed preview notice on draft churches and hides it once live', () => {
    const origin = 'https://openchurch.workers.dev';
    const draftChurch: ChurchRecord = { ...demoChurch, country: 'Denmark', status: 'draft' };
    const liveChurch: ChurchRecord = { ...draftChurch, status: 'live' };

    const draftModernEn = renderChurchModernHtml(draftChurch, [], origin);
    const draftLiteEn = renderChurchLiteHtml(draftChurch, `${origin}/c/${draftChurch.slug}`);
    expect(draftModernEn).toContain(EN_MESSAGES['draft.unclaimedNotice']);
    expect(draftLiteEn).toContain(EN_MESSAGES['draft.unclaimedNotice']);

    const draftModernDa = renderChurchModernHtml(
      draftChurch,
      [],
      origin,
      [],
      false,
      [],
      [],
      [],
      [],
      demoOurFather,
      'da',
      true
    );
    const draftLiteDa = renderChurchLiteHtml(
      draftChurch,
      `${origin}/c/${draftChurch.slug}`,
      [],
      false,
      [],
      [],
      demoOurFather,
      'da',
      true
    );
    expect(draftModernDa).toContain(DA_MESSAGES['draft.unclaimedNotice']);
    expect(draftLiteDa).toContain(DA_MESSAGES['draft.unclaimedNotice']);

    const liveModernEn = renderChurchModernHtml(liveChurch, [], origin);
    const liveLiteEn = renderChurchLiteHtml(liveChurch, `${origin}/c/${liveChurch.slug}`);
    expect(liveModernEn).not.toContain(EN_MESSAGES['draft.unclaimedNotice']);
    expect(liveLiteEn).not.toContain(EN_MESSAGES['draft.unclaimedNotice']);
  });
});

describe('3. Playbook §2.6 Zero-Lock-In Standalone HTML Export & @media print A4 Welcome Sheet', () => {
  it('includes @media print A4 rules hiding sticky chrome/forms and a Download HTML footer link on Modern pages', () => {
    const origin = 'https://openchurch.workers.dev';
    const html = renderChurchModernHtml({ ...demoChurch, status: 'live' }, [], origin);
    expect(html).toContain('@media print{');
    expect(html).toContain('@page{size:A4');
    expect(html).toContain('display:none!important');
    expect(html).toContain(`/c/${demoChurch.slug}/download.html`);
    expect(html).toContain(EN_MESSAGES['footer.downloadHtml']);
  });

  it('serves GET /c/:slug/download.html with Content-Disposition attachment and fully self-contained absolute URLs', async () => {
    const danishChurch: ChurchRecord = {
      ...demoChurch,
      slug: 'vor-frue-aarhus',
      name: 'Vor Frue Kirke',
      denomination: 'Folkekirken',
      country: 'Denmark',
      city: 'Aarhus',
      area: 'Frue Kirkeplads 3, Aarhus',
      directions: 'Frue Kirkeplads 3, 8000 Aarhus C',
      phone: '+45 86 12 12 43',
      whatsapp: '+4586121243',
      local_greeting: 'Velkommen',
      hero_photo_key: 'vor-frue-aarhus/hero.jpg',
      status: 'live'
    };
    const photos: ChurchPhoto[] = [
      {
        id: 'p1',
        church_slug: danishChurch.slug,
        r2_key: 'vor-frue-aarhus/sanctuary.jpg',
        caption: 'Kirkerummet',
        role: 'gallery',
        size_kb: 42,
        sort_order: 1,
        created_at: '2026-12-20T00:00:00Z'
      }
    ];

    const mockDb = {
      prepare(sql: string) {
        return {
          bind(...args: unknown[]) {
            return {
              async first<T>() {
                if (sql.includes('FROM churches WHERE slug = ?')) {
                  return (args[0] === danishChurch.slug ? danishChurch : null) as T;
                }
                if (sql.includes('FROM our_father_prayers')) {
                  return { total: 42 } as T;
                }
                return null;
              },
              async all<T>() {
                if (sql.includes('FROM church_photos')) return { results: photos as unknown as T[] };
                if (sql.includes('FROM prayer_candles')) return { results: [] as T[] };
                if (sql.includes('FROM church_notices')) return { results: [] as T[] };
                if (sql.includes('FROM church_sermons')) return { results: [] as T[] };
                if (sql.includes('FROM church_testimonies')) return { results: [] as T[] };
                return { results: [] as T[] };
              }
            };
          }
        };
      }
    };

    const mockEnv = {
      DB: mockDb,
      PATERNOSTER_URL: 'https://paternoster.example.org'
    } as unknown as Env;

    const res = await worker.fetch(
      new Request('https://openchurch.workers.dev/c/vor-frue-aarhus/download.html?lang=da&preview=1'),
      mockEnv
    );
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toContain('text/html');
    expect(res.headers.get('Content-Disposition')).toBe(
      'attachment; filename="vor-frue-aarhus-website.html"'
    );

    const html = await res.text();
    expect(html).toContain('<html lang="da">');
    expect(html).toContain('Vor Frue');
    expect(html).toContain('@media print{');
    expect(utf8Bytes(html)).toBeLessThanOrEqual(45 * 1024);

    // Every root-relative link, asset, and form action is rewritten to absolute origin URLs
    expect(html).toContain('href="https://openchurch.workers.dev/c/vor-frue-aarhus/calendar.ics"');
    expect(html).toContain('href="https://openchurch.workers.dev/c/vor-frue-aarhus/contact.vcf"');
    expect(html).toContain('href="https://openchurch.workers.dev/c/vor-frue-aarhus/notices"');
    expect(html).toContain('href="https://openchurch.workers.dev/c/vor-frue-aarhus/poster"');
    expect(html).toContain('src="https://openchurch.workers.dev/media/vor-frue-aarhus/hero.jpg"');
    expect(html).toContain('action="https://openchurch.workers.dev/c/vor-frue-aarhus/visit"');
    expect(html).not.toMatch(/\b(href|src|action)="\/(?!\/)/);

    // Anchor links, tel:, and inline SVG symbol <use href="#i-..."> stay intact
    expect(html).toContain('href="#visit"');
    expect(html).toContain('href="#services"');
    expect(html).toContain('href="tel:+4586121243"');
    expect(html).toContain('<use href="#i-');

    // Direct helper idempotence check & 404 on unknown slug
    expect(buildStandaloneChurchHtml(html, 'https://openchurch.workers.dev/')).toBe(html);
    const missing = await worker.fetch(
      new Request('https://openchurch.workers.dev/c/unknown-church/download.html'),
      mockEnv
    );
    expect(missing.status).toBe(404);
  });
});

describe('4. Worldwide 441,658-Church Self-Serve Finder, 1-Tap Pre-Fill & Responsive Craft', () => {
  it('renders the 441,658-church worldwide finder on GET / (zero Google Fonts, zero /admin hero link, 200 /favicon.ico) and returns 200 with empty body on HEAD / and HEAD /c/:slug', async () => {
    const mockDb = {
      prepare(sql: string) {
        const exec = (args: unknown[]) => ({
          async first<T>() {
            if (sql.includes('FROM churches WHERE slug = ?')) {
              return (args[0] === demoChurch.slug ? demoChurch : null) as T;
            }
            if (sql.includes('FROM our_father_prayers')) return { total: 12 } as T;
            return null;
          },
          async all<T>() {
            if (sql.includes('FROM churches ORDER BY')) return { results: [demoChurch] as unknown as T[] };
            return { results: [] as T[] };
          }
        });
        return {
          ...exec([]),
          bind(...args: unknown[]) {
            return exec(args);
          }
        };
      }
    };
    const mockEnv = {
      DB: mockDb,
      PATERNOSTER_URL: 'https://paternoster.nicolaimoelgaard.workers.dev'
    } as unknown as Env;

    const homeRes = await worker.fetch(new Request('https://openchurch.workers.dev/'), mockEnv);
    expect(homeRes.status).toBe(200);
    const homeHtml = await homeRes.text();
    expect(homeHtml).toContain('441,658');
    expect(homeHtml).toContain('220 Countries');
    expect(homeHtml).toContain('id="find-your-church"');
    expect(homeHtml).toContain('Find Your Church &amp; Get Your Free Website');
    expect(homeHtml).toContain('Type your church name or town…');
    expect(homeHtml).toContain('/data/leads/index.json');
    expect(homeHtml).toContain('-top.json');
    expect(homeHtml).toContain('Get Free Website →');
    expect(homeHtml).toContain('create free website');
    expect(homeHtml).not.toContain('Give-Away Admin CRM');
    expect(homeHtml).not.toContain('fonts.googleapis.com');
    expect(homeHtml).not.toContain('fonts.gstatic.com');

    // Favicon returns 200 SVG on both GET and HEAD (zero browser console 404s)
    const favGet = await worker.fetch(new Request('https://openchurch.workers.dev/favicon.ico'), mockEnv);
    expect(favGet.status).toBe(200);
    expect(favGet.headers.get('Content-Type')).toContain('image/svg+xml');
    const favHead = await worker.fetch(
      new Request('https://openchurch.workers.dev/favicon.ico', { method: 'HEAD' }),
      mockEnv
    );
    expect(favHead.status).toBe(200);

    // Modern church page keeps @media(max-width:980px) AFTER .sng desktop columns and renders zero dashed wireframe boxes when photos=[]
    const modernRes = await worker.fetch(
      new Request(`https://openchurch.workers.dev/c/${demoChurch.slug}`),
      mockEnv
    );
    const modernBody = await modernRes.text();
    const sngIdx = modernBody.indexOf('.sng{grid-template-columns:');
    const mqIdx = modernBody.indexOf('@media(max-width:980px)');
    expect(sngIdx).toBeGreaterThan(-1);
    expect(mqIdx).toBeGreaterThan(sngIdx);
    expect(modernBody).not.toContain('dashed');

    // HEAD checks return 200 with empty body
    const headHome = await worker.fetch(
      new Request('https://openchurch.workers.dev/', { method: 'HEAD' }),
      mockEnv
    );
    expect(headHome.status).toBe(200);
    expect(await headHome.text()).toBe('');

    const headChurch = await worker.fetch(
      new Request(`https://openchurch.workers.dev/c/${demoChurch.slug}`, { method: 'HEAD' }),
      mockEnv
    );
    expect(headChurch.status).toBe(200);
    expect(await headChurch.text()).toBe('');
  });

  it('pre-fills GET /new across safe worldwide countries with collapsed finder disclosure, without hardcoded 9:00 AM, and excludes Tier-1 restricted countries', async () => {
    const mockEnv = {
      DB: {},
      PATERNOSTER_URL: 'https://paternoster.nicolaimoelgaard.workers.dev'
    } as unknown as Env;

    const claimRes = await worker.fetch(
      new Request(
        'https://openchurch.workers.dev/new?name=Vor+Frue+Kirke&city=Aarhus&country=Denmark&area=Frue+Kirkeplads+3&denomination=Lutheran'
      ),
      mockEnv
    );
    expect(claimRes.status).toBe(200);
    const html = await claimRes.text();

    // Pre-filled inputs + green confirmation banner
    expect(html).toContain('value="Vor Frue Kirke"');
    expect(html).toContain('value="Aarhus"');
    expect(html).toContain('value="Frue Kirkeplads 3"');
    expect(html).toContain('value="Lutheran"');
    expect(html).toContain('<option value="Denmark" data-a2="DK" selected>Denmark</option>');
    expect(html).toContain(
      'Ready for <strong>Vor Frue Kirke</strong> in <strong>Aarhus, Denmark</strong>'
    );

    // Compact 441,658-church auto-fill finder collapsed in <details> when pre-filled
    expect(html).toContain('<details class="finder-disclosure" id="finder-disclosure">');
    expect(html).toContain('id="claim-finder"');
    expect(html).toContain('441,658');
    expect(html).toContain('/data/leads/index.json');

    // Safe worldwide countries included; Tier-1 restricted countries excluded
    for (const safe of [
      'Brazil',
      'Denmark',
      'India',
      'Kenya',
      'Mexico',
      'Philippines',
      'Romania',
      'Ukraine',
      'United States'
    ]) {
      expect(html).toContain(`value="${safe}"`);
    }
    for (const tier1 of ['North Korea', 'Yemen', 'Somalia', 'Afghanistan', 'Iran']) {
      expect(html).not.toContain(`value="${tier1}"`);
    }

    // No hardcoded 9:00 AM value in #f-time
    expect(html).not.toContain('value="9:00 AM"');
    expect(html).toContain('placeholder="e.g. 9:30 AM (optional — add anytime)"');
  });

  it('applies getCountryDefaults (Denmark -> DKK/MobilePay/Velkommen, Brazil -> BRL/PIX/Seja bem-vindo) and optional sunday_time on POST /api/claim', async () => {
    const inserted: Array<unknown[]> = [];
    const mockDb = {
      prepare(sql: string) {
        const exec = (args: unknown[]) => ({
          async first<T>() {
            if (sql.includes('MAX(short_code)')) return { max_code: inserted.length + 10 } as T;
            if (sql.includes('FROM churches WHERE slug = ?')) return null;
            return null;
          },
          async run() {
            if (sql.includes('INSERT INTO churches')) {
              inserted.push(args);
            }
            return { success: true };
          }
        });
        return {
          ...exec([]),
          bind(...args: unknown[]) {
            return exec(args);
          }
        };
      }
    };
    const mockEnv = {
      DB: mockDb,
      PATERNOSTER_URL: 'https://paternoster.nicolaimoelgaard.workers.dev'
    } as unknown as Env;

    // 1) Danish church without sunday_time -> DKK, MobilePay, Velkommen, services_json = '[]'
    const dkRes = await worker.fetch(
      new Request('https://openchurch.workers.dev/api/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'cf-connecting-ip': '203.0.113.10' },
        body: JSON.stringify({
          name: 'Vor Frue Kirke',
          city: 'Aarhus',
          country: 'Denmark',
          area: 'Frue Kirkeplads 3'
        })
      }),
      mockEnv
    );
    expect(dkRes.status).toBe(201);
    const dkJson = (await dkRes.json()) as Record<string, unknown>;
    expect(dkJson.ok).toBe(true);
    expect(dkJson.slug).toBe('vor-frue-kirke-aarhus');
    expect(dkJson.currency_code).toBe('DKK');
    expect(dkJson.mobile_money_label).toBe('MobilePay');
    expect(dkJson.local_greeting).toBe('Velkommen');
    // Bind indices: 11 = services_json, 12 = currency_code, 13 = mobile_money_label, 14 = local_greeting
    expect(inserted[0][11]).toBe('[]');
    expect(inserted[0][12]).toBe('DKK');
    expect(inserted[0][13]).toBe('MobilePay');
    expect(inserted[0][14]).toBe('Velkommen');

    // 2) Brazilian church with explicit sunday_time -> BRL, PIX, Seja bem-vindo, populated services_json
    const brRes = await worker.fetch(
      new Request('https://openchurch.workers.dev/api/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'cf-connecting-ip': '203.0.113.11' },
        body: JSON.stringify({
          name: 'Igreja Batista da Graça',
          city: 'São Paulo',
          country: 'Brazil',
          sunday_time: '10:00 AM'
        })
      }),
      mockEnv
    );
    expect(brRes.status).toBe(201);
    const brJson = (await brRes.json()) as Record<string, unknown>;
    expect(brJson.slug).toBe('igreja-batista-da-graca-sao-paulo');
    expect(brJson.currency_code).toBe('BRL');
    expect(brJson.mobile_money_label).toBe('PIX');
    expect(brJson.local_greeting).toBe('Seja bem-vindo');
    expect(inserted[1][11]).toBe(JSON.stringify([{ day: 'Sunday Service', time: '10:00 AM' }]));
    expect(inserted[1][12]).toBe('BRL');
    expect(inserted[1][13]).toBe('PIX');
    expect(inserted[1][14]).toBe('Seja bem-vindo');

    // 3) Tier-1 restricted country rejected for congregation safety
    const kpRes = await worker.fetch(
      new Request('https://openchurch.workers.dev/api/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'cf-connecting-ip': '203.0.113.12' },
        body: JSON.stringify({
          name: 'Test Fellowship',
          city: 'Pyongyang',
          country: 'North Korea'
        })
      }),
      mockEnv
    );
    expect(kpRes.status).toBe(400);
  });
});

