import { describe, expect, it } from 'vitest';
import {
  activeLocales,
  availableLocales,
  en,
  EN_MESSAGES,
  es,
  ES_MESSAGES,
  fr,
  FR_MESSAGES,
  isPreviewUrl,
  PREVIEW_NOTICE_TEXT,
  pt,
  PT_MESSAGES,
  resolveLocale,
  resolveLocaleFromUrl,
  sw,
  SW_MESSAGES,
  t,
  tp,
  WAVE1_BUNDLES,
  type MessageKey
} from '../src/i18n';
import {
  buildChurchInsertSql,
  getCountryDefaults,
  importWorldwideLeads,
  leadHasExistingWebsite,
  normalizeCountryInfo,
  parseLeadRecords,
  slugifyLead
} from '../src/lib/lead-import';
import {
  EXTREME_RESTRICTED_COUNTRIES,
  getPersecutionTier,
  HIGH_PERSECUTION_COUNTRIES,
  isExtremeRestrictedCountry,
  isProtectedDraftCountry,
  isProtectedLocationHidden,
  PROTECTED_DRAFT_COUNTRIES,
  resolveSafeImportStatus,
  shouldSkipRestrictedImport
} from '../src/lib/safety';
import { renderChurchLiteHtml, renderChurchModernHtml } from '../src/lib/templates';
import type {
  ChurchNotice,
  ChurchRecord,
  ChurchSermon,
  ChurchTestimony,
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

describe('1. Persecution-Risk Safety Gate (src/lib/safety.ts)', () => {
  it('separates Open Doors WWL countries into disjoint Tier-1 restricted and Tier-2 protected draft sets', () => {
    for (const code of ['KP', 'SO', 'YE', 'LY', 'ER', 'AF', 'IR', 'SA', 'MV', 'MR', 'TM']) {
      expect(EXTREME_RESTRICTED_COUNTRIES.has(code)).toBe(true);
      expect(PROTECTED_DRAFT_COUNTRIES.has(code)).toBe(false);
      expect(HIGH_PERSECUTION_COUNTRIES.has(code)).toBe(true);
    }

    // Nigeria, India, Pakistan, Sudan, China, DR Congo, Mexico are Tier 2 (imported strictly as hidden draft, not skipped)
    for (const country of ['Nigeria', 'India', 'Pakistan', 'Sudan', 'China', 'DR Congo', 'Mexico']) {
      expect(getPersecutionTier(country)).toBe('tier2-protected');
      expect(isProtectedDraftCountry(country)).toBe(true);
      expect(isExtremeRestrictedCountry(country)).toBe(false);
      expect(shouldSkipRestrictedImport(country)).toBe(false);
      expect(resolveSafeImportStatus(country, 'live')).toBe('draft');
    }

    // Tier-1 names & aliases resolve cleanly and are skipped by default unless allowRestricted is true
    for (const country of ['North Korea', 'DPRK', 'Somalia', 'Yemen', 'Iran', 'Afghanistan', 'Saudi Arabia']) {
      expect(getPersecutionTier(country)).toBe('tier1-restricted');
      expect(isExtremeRestrictedCountry(country)).toBe(true);
      expect(shouldSkipRestrictedImport(country)).toBe(true);
      expect(shouldSkipRestrictedImport(country, { allowRestricted: true })).toBe(false);
      expect(resolveSafeImportStatus(country, 'live')).toBe('draft');
    }

    // Open countries are 'standard'
    for (const country of ['Kenya', 'Brazil', 'Philippines', 'Romania', 'Ukraine', 'Ghana']) {
      expect(getPersecutionTier(country)).toBe('standard');
      expect(shouldSkipRestrictedImport(country)).toBe(false);
    }
  });

  it('redacts street directions, Google Maps pin links, and phone numbers on unapproved Tier-1 drafts while keeping Our Father & Prayer Candles safe', () => {
    const restrictedDraft: ChurchRecord = {
      ...demoChurch,
      slug: 'hope-fellowship-sanaa',
      name: 'Hope Fellowship',
      country: 'Yemen',
      city: 'Sanaa',
      area: '14 Al-Zubairi Street, Apartment 3B',
      directions: 'Behind Central Market Gate 4, 14 Al-Zubairi Street',
      phone: '+967 1 555 0199',
      whatsapp: '+967775550199',
      google_review_url: 'https://www.google.com/maps/search/?api=1&query=14+Al-Zubairi+Street',
      status: 'draft'
    };

    expect(isProtectedLocationHidden(restrictedDraft)).toBe(true);

    const origin = 'https://openchurch.workers.dev';
    const modernHtml = renderChurchModernHtml(
      restrictedDraft,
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
      restrictedDraft,
      `${origin}/c/${restrictedDraft.slug}`,
      demoCandles,
      false,
      demoNotices,
      [],
      demoOurFather
    );

    // Enforces noindex, nofollow on both Modern & Nokia Lite
    expect(modernHtml).toContain('<meta name="robots" content="noindex, nofollow">');
    expect(liteHtml).toContain('<meta name="robots" content="noindex, nofollow">');

    // Zero street address, raw phone digits, tel:, wa.me/<phone>, Google Maps pin, or .vcf leaks
    for (const html of [modernHtml, liteHtml]) {
      expect(html).not.toContain('Al-Zubairi');
      expect(html).not.toContain('Central Market Gate 4');
      expect(html).not.toContain('555 0199');
      expect(html).not.toContain('967775550199');
      expect(html).not.toContain('tel:');
      expect(html).not.toContain('google.com/maps');
      expect(html).not.toContain('/contact.vcf');
    }
    expect(modernHtml).not.toContain('wa.me/967');
    expect(modernHtml).not.toContain('"streetAddress"');
    expect(modernHtml).not.toContain('"telephone"');

    // Prayer Candles & Our Father (Arabic for Yemen) remain intact and safe
    expect(modernHtml).toContain('id="our-father"');
    expect(modernHtml).toContain('dir="rtl"');
    expect(modernHtml).toContain('id="prayer"');
    expect(liteHtml).toContain('PRAY THE OUR FATHER');
    expect(liteHtml).toContain('LIGHT A FREE PRAYER CANDLE');

    // Once personally claimed and approved (`status = 'live'`), pastor's details are shown
    const pastorApproved: ChurchRecord = { ...restrictedDraft, status: 'live' };
    expect(isProtectedLocationHidden(pastorApproved)).toBe(false);
    const approvedModern = renderChurchModernHtml(pastorApproved, [], origin);
    expect(approvedModern).toContain('Al-Zubairi');
    expect(approvedModern).toContain('555 0199');
  });
});

describe('2. Worldwide Colab Overture + OSM Lead Importer (src/lib/lead-import.ts)', () => {
  it('parses nation-*.csv format cleanly, filters out existing websites, and skips Tier-1 restricted countries by default', () => {
    const csv = [
      'rank,benefit_score,name,denomination,country,city,region,address,phone,email,website_status,google_maps_search_url,osm_id',
      '1,100,"Winners\' Chapel International Eldoret",Pentecostal,Kenya,Eldoret,Rift Valley,"Winners avenue, Eldoret, Kenya",+254720618406,wmaeldoret@gmail.com,NO_WEBSITE,https://www.google.com/maps/search/?api=1&query=Winners,node/4303805089',
      '2,95,"Igreja Batista da Graça",Baptist,Brasil,"São Paulo",SP,"Rua Augusta 410, São Paulo",+55 11 99888-7766,contato@igrejagraca.org,NO_WEBSITE,,way/99112',
      '3,80,"Already Online Cathedral",Catholic,Kenya,Nairobi,Nairobi,"Kenyatta Ave",+254700000001,,HAS_WEBSITE,,node/222',
      '4,80,"Social Link Chapel",Pentecostal,Kenya,Nairobi,Nairobi,"Moi Ave",,,SOCIAL_ONLY,,node/223',
      '5,70,"Hidden House Fellowship",Christian,Somalia,Mogadishu,Banaadir,"12 Maka Al Mukarama Rd",+252615550100,,NO_WEBSITE,,node/999'
    ].join('\n');

    const rows = parseLeadRecords(csv, 'csv');
    expect(rows).toHaveLength(5);

    const res = importWorldwideLeads(rows, { batchSize: 1, generatedAt: '2026-12-30T00:00:00Z' });
    expect(res.summary.total_raw_records).toBe(5);
    expect(res.summary.total_leads).toBe(2);
    expect(res.summary.skipped_has_website).toBe(2);
    expect(res.summary.skipped_restricted).toBe(1);
    expect(res.summary.skipped_restricted_by_country).toEqual({ Somalia: 1 });
    expect(res.summary.counts_by_country).toEqual({ Kenya: 1, Brazil: 1 });
    expect(res.summary.counts_by_our_father_lang).toEqual({ sw: 1, pt: 1 });
    expect(res.summary.with_verified_phone).toBe(2);
    expect(res.summary.with_verified_email).toBe(2);
    expect(res.batches).toHaveLength(2);

    const [ke, br] = res.leads;
    expect(ke.slug).toBe('winners-chapel-international-eldoret-eldoret');
    expect(ke.status).toBe('draft');
    expect(ke.currency_code).toBe('KES');
    expect(ke.mobile_money_label).toBe('M-Pesa');
    expect(ke.local_greeting).toBe('Karibu Sana');
    expect(ke.template).toBe('modern-worship');

    expect(br.slug).toBe('igreja-batista-da-graca-sao-paulo');
    expect(br.country).toBe('Brazil');
    expect(br.country_alpha2).toBe('BR');
    expect(br.status).toBe('draft');
    expect(br.currency_code).toBe('BRL');
    expect(br.mobile_money_label).toBe('PIX');
    expect(br.local_greeting).toBe('Seja bem-vindo');

    // Verify SQL single-quote escaping (`Winners' Chapel` -> `Winners'' Chapel`) and idempotent INSERT OR IGNORE
    const sql = buildChurchInsertSql(ke);
    expect(sql).toContain('INSERT OR IGNORE INTO churches');
    expect(sql).toContain("'Winners'' Chapel International Eldoret'");
    expect(sql).toContain("'draft'");

    // With allowRestricted: true, Somalia lead is included strictly as 'draft'
    const allowed = importWorldwideLeads(rows, { allowRestricted: true });
    expect(allowed.summary.total_leads).toBe(3);
    expect(allowed.summary.skipped_restricted).toBe(0);
    const soLead = allowed.leads.find((l) => l.country_alpha2 === 'SO');
    expect(soLead?.status).toBe('draft');
    expect(soLead?.persecution_tier).toBe('tier1-restricted');
  });

  it('parses Overture Maps NDJSON/JSONL and GeoJSON records, deduplicates slugs deterministically, and assigns worldwide local greetings', () => {
    const ndjson = [
      JSON.stringify({
        overture_id: 'ov-mx-1',
        names: { primary: 'Parroquia San José' },
        categories: { primary: 'catholic_church' },
        addresses: [{ country: 'MX', locality: 'León', freeform: 'Calle Madero 112' }],
        websites: [],
        phones: ['+52 477 123 4567']
      }),
      JSON.stringify({
        overture_id: 'ov-mx-2',
        names: { primary: 'Parroquia San José' },
        categories: { primary: 'catholic_church' },
        addresses: [{ country: 'México', locality: 'León', freeform: 'Blvd. López Mateos 800' }],
        websites: []
      }),
      JSON.stringify({
        overture_id: 'ov-mx-has-site',
        names: { primary: 'Iglesia Con Sitio Web' },
        addresses: [{ country: 'MX', locality: 'Monterrey' }],
        websites: ['https://iglesiaconsitio.mx']
      }),
      JSON.stringify({
        source: 'osm',
        osm_id: 'node/701',
        name: 'Église Évangélique de la Grâce',
        country: 'COD',
        city: 'Kinshasa'
      }),
      JSON.stringify({
        source: 'osm',
        osm_id: 'node/702',
        name: 'Sampaguita Christian Fellowship',
        country: 'PHL',
        city: 'Quezon City'
      }),
      JSON.stringify({
        source: 'osm',
        osm_id: 'node/703',
        name: 'Gereja Kristen Kasih',
        country: 'Indonesia',
        city: 'Manado'
      }),
      JSON.stringify({
        source: 'osm',
        osm_id: 'node/704',
        name: 'Церква Святого Миколая',
        country: 'Україна',
        city: 'Київ'
      }),
      JSON.stringify({
        source: 'osm',
        osm_id: 'node/705',
        name: 'Biserica Sfântul Nicolae',
        denomination: 'Orthodox',
        country: 'România',
        city: 'Cluj-Napoca'
      }),
      JSON.stringify({
        source: 'osm',
        osm_id: 'node/706',
        name: 'St. Thomas Fellowship',
        country: 'IND',
        city: 'Kochi'
      })
    ].join('\n');

    const records = parseLeadRecords(ndjson, 'ndjson');
    expect(records).toHaveLength(9);
    expect(leadHasExistingWebsite(records[2])).toBe(true);
    expect(leadHasExistingWebsite(records[0])).toBe(false);

    const res = importWorldwideLeads(records);
    expect(res.summary.total_leads).toBe(8);
    expect(res.summary.skipped_has_website).toBe(1);

    // Deterministic slug deduplication for two churches named "Parroquia San José" in León
    expect(res.leads[0].slug).toBe('parroquia-san-jose-leon');
    expect(res.leads[1].slug).toBe('parroquia-san-jose-leon-2');
    expect(res.leads[0].local_greeting).toBe('Bienvenidos');
    expect(res.leads[0].currency_code).toBe('MXN');
    expect(res.leads[0].template).toBe('classic-sanctuary');

    const byA2 = new Map(res.leads.map((l) => [l.country_alpha2, l]));
    expect(byA2.get('CD')?.local_greeting).toBe('Bienvenue');
    expect(byA2.get('CD')?.our_father_lang).toBe('fr');

    expect(byA2.get('PH')?.local_greeting).toBe('Maligayang pagdating');
    expect(byA2.get('PH')?.currency_code).toBe('PHP');
    expect(byA2.get('PH')?.our_father_lang).toBe('tl');

    expect(byA2.get('ID')?.local_greeting).toBe('Selamat datang');
    expect(byA2.get('ID')?.currency_code).toBe('IDR');

    expect(byA2.get('UA')?.local_greeting).toBe('Ласкаво просимо');
    expect(byA2.get('UA')?.slug).toBe('tserkva-sviatoho-mykolaia-kyiv');
    expect(byA2.get('UA')?.our_father_lang).toBe('uk');

    expect(byA2.get('RO')?.local_greeting).toBe('Bine ați venit');
    expect(byA2.get('RO')?.template).toBe('classic-sanctuary');

    // India is Tier 2: imported strictly as hidden draft
    expect(byA2.get('IN')?.persecution_tier).toBe('tier2-protected');
    expect(byA2.get('IN')?.status).toBe('draft');
    expect(byA2.get('IN')?.mobile_money_label).toBe('UPI');

    // Helper direct checks
    expect(normalizeCountryInfo('BRA')).toEqual({ alpha2: 'BR', country: 'Brazil' });
    expect(getCountryDefaults('Romania').local_greeting).toBe('Bine ați venit');
    expect(slugifyLead('Kościół Świętego Jana — Łódź')).toBe('kosciol-swietego-jana-lodz');
  });
});

describe('3. Wave-1 UI Word Catalogs (fr, pt, es, sw), Preview Opt-In & Byte Budgets', () => {
  const enKeys = Object.keys(EN_MESSAGES) as MessageKey[];

  it('maintains 100% key parity, placeholder parity, needs-review honesty status, and zero prayer texts across fr, pt, es, and sw', () => {
    expect(WAVE1_BUNDLES.map((b) => b.code)).toEqual(['en', 'fr', 'pt', 'es', 'sw']);
    expect(availableLocales().slice(0, 5)).toEqual(['en', 'fr', 'pt', 'es', 'sw']);
    expect(activeLocales()).toEqual(['en']);

    const extractPlaceholders = (msg: string) =>
      [...msg.matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map((m) => m[1]).sort();

    for (const [bundle, messages] of [
      [fr, FR_MESSAGES],
      [pt, PT_MESSAGES],
      [es, ES_MESSAGES],
      [sw, SW_MESSAGES]
    ] as const) {
      expect(bundle.review).toBe('needs-review');
      expect(Object.keys(messages).sort()).toEqual([...enKeys].sort());

      for (const key of enKeys) {
        const val = messages[key];
        expect(typeof val).toBe('string');
        expect(val.trim().length).toBeGreaterThan(0);
        expect(extractPlaceholders(val)).toEqual(extractPlaceholders(EN_MESSAGES[key]));
      }

      // Prayer lines themselves never live inside UI chrome catalogs
      const joined = Object.values(messages).join('\n').toLowerCase();
      expect(joined).not.toContain('hallowed be thy name');
      expect(joined).not.toContain('que ton nom soit sanctifié');
      expect(joined).not.toContain('santificado seja o vosso nome');
      expect(joined).not.toContain('santificado sea tu nombre');
      expect(joined).not.toContain('jina lako litukuzwe');
    }
  });

  it('gates off needs-review catalogs in normal public traffic and unlocks them with ?preview=1 + honest review notice', () => {
    const origin = 'https://openchurch.workers.dev';

    for (const code of ['fr', 'pt', 'es', 'sw']) {
      // Gated off without preview=1
      expect(resolveLocale(code)).toBe('en');
      const publicUrl = new URL(`${origin}/c/grace?lang=${code}`);
      expect(isPreviewUrl(publicUrl)).toBe(false);
      expect(resolveLocaleFromUrl(publicUrl)).toBe('en');

      const gatedModern = renderChurchModernHtml(demoChurch, [], origin, demoCandles, false, demoNotices, [], [], [], demoOurFather, code, false);
      const gatedLite = renderChurchLiteHtml(demoChurch, `${origin}/c/${demoChurch.slug}`, demoCandles, false, demoNotices, [], demoOurFather, code, false);
      expect(gatedModern).toContain('<html lang="en">');
      expect(gatedLite).toContain('<html lang="en">');
      expect(gatedModern).not.toContain(PREVIEW_NOTICE_TEXT);
      expect(gatedLite).not.toContain(PREVIEW_NOTICE_TEXT);

      // Active with preview=1
      expect(resolveLocale(code, { allowPreview: true })).toBe(code);
      const previewUrl = new URL(`${origin}/c/grace?lang=${code}&preview=1`);
      expect(isPreviewUrl(previewUrl)).toBe(true);
      expect(resolveLocaleFromUrl(previewUrl)).toBe(code);

      const previewModern = renderChurchModernHtml(demoChurch, [], origin, demoCandles, false, demoNotices, [], [], [], demoOurFather, code, true);
      const previewLite = renderChurchLiteHtml(demoChurch, `${origin}/c/${demoChurch.slug}`, demoCandles, false, demoNotices, [], demoOurFather, code, true);
      expect(previewModern).toContain(`<html lang="${code}">`);
      expect(previewLite).toContain(`<html lang="${code}">`);
      expect(previewModern).toContain(PREVIEW_NOTICE_TEXT);
      expect(previewLite).toContain(PREVIEW_NOTICE_TEXT);
      expect(previewModern).toContain(`?lite=1&amp;lang=${code}&amp;preview=1`);
      expect(previewLite).toContain(`?lite=0&amp;lang=${code}&amp;preview=1`);
    }

    // Spot-check natural church translations in preview mode
    expect(t('fr', 'visit.title', undefined, { allowPreview: true })).toContain('premier dimanche');
    expect(t('pt', 'prayer.title', undefined, { allowPreview: true })).toContain('Vela de Oração');
    expect(t('es', 'ourFather.title', undefined, { allowPreview: true })).toContain('Padre Nuestro');
    expect(t('sw', 'services.title', undefined, { allowPreview: true })).toContain('Ratiba za Ibada');
    expect(tp('sw', 'hero.candlesBurning', 3, undefined, { allowPreview: true })).toBe('Mishumaa 3 Inawaka');
  });

  it('keeps Modern Smartphone <= 45 KB and Old Nokia Lite <= 4 KB across all 5 Wave-1 languages (en, fr, pt, es, sw) and all 3 templates', () => {
    const origin = 'https://openchurch.workers.dev';
    const templates: TemplateId[] = ['warm-community', 'classic-sanctuary', 'modern-worship'];
    const languageMatrix: Array<{ lang: string; country: string }> = [
      { lang: 'en', country: 'Kenya' },
      { lang: 'fr', country: 'DR Congo' },
      { lang: 'pt', country: 'Brazil' },
      { lang: 'es', country: 'Mexico' },
      { lang: 'sw', country: 'Kenya' }
    ];

    for (const { lang, country } of languageMatrix) {
      for (const tpl of templates) {
        const churchForLocale: ChurchRecord = { ...demoChurch, country, template: tpl };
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
        const liteHtml = renderChurchLiteHtml(
          churchForLocale,
          `${origin}/c/${demoChurch.slug}`,
          demoCandles,
          false,
          demoNotices,
          [],
          demoOurFather,
          lang,
          true
        );

        expect(utf8Bytes(modernHtml)).toBeLessThanOrEqual(45 * 1024);
        expect(utf8Bytes(liteHtml)).toBeLessThanOrEqual(4096);
        expect(liteHtml).not.toContain('<script');
        expect(liteHtml).not.toContain('<img');

        const scripts = [...modernHtml.matchAll(/<script(?![^>]*ld\+json)[^>]*>([\s\S]*?)<\/script>/g)];
        expect(scripts).toHaveLength(1);
        expect(() => new Function(scripts[0][1])).not.toThrow();
      }
    }
  });
});
