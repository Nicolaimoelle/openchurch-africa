import { describe, expect, it } from 'vitest';
import {
  buildGlobeHref,
  countryToAlpha2,
  formatPrayedCount,
  getOurFather,
  renderOurFatherLiteSection,
  renderOurFatherModernSection
} from '../src/lib/our-father';
import { renderChurchLiteHtml, renderChurchModernHtml } from '../src/lib/templates';
import shared from '../src/data/our-father.json';
import type { ChurchRecord } from '../src/types';

const church = { slug: 'grace-nakuru', name: 'Grace <Chapel>', country: 'Kenya' };
const state = { total: 1204, justPrayed: false, globeUrl: 'https://paternoster.example.org/' };

describe('country → language', () => {
  it('resolves official names, everyday aliases and codes', () => {
    expect(countryToAlpha2('Kenya')).toBe('KE');
    expect(countryToAlpha2('Tanzania')).toBe('TZ');
    expect(countryToAlpha2('United Republic of Tanzania')).toBe('TZ');
    expect(countryToAlpha2('DRC')).toBe('CD');
    expect(countryToAlpha2("Côte d'Ivoire")).toBe('CI');
    expect(countryToAlpha2('USA')).toBe('US');
    expect(countryToAlpha2('the Philippines')).toBe('PH');
    expect(countryToAlpha2('br')).toBe('BR');
    expect(countryToAlpha2('Atlantis')).toBeUndefined();
  });

  it("uses the nation's own language first", () => {
    expect(getOurFather('Kenya').prayer.id).toBe('sw');
    expect(getOurFather('Brazil').prayer.id).toBe('pt');
    expect(getOurFather('Peru').prayer.id).toBe('es-419');
    expect(getOurFather('Philippines').prayer.id).toBe('tl');
    expect(getOurFather('Ghana').prayer.id).toBe('en');
    expect(getOurFather('Ghana').usingFallback).toBe(false);
  });

  it('falls back to English honestly for unknown or unprepared countries', () => {
    const unknown = getOurFather('Atlantis');
    expect(unknown.prayer.id).toBe('en');
    expect(unknown.usingFallback).toBe(true);
  });

  it('keeps every line aligned with its English meaning line', () => {
    const sw = getOurFather('Kenya');
    expect(sw.lines.length).toBeGreaterThanOrEqual(9);
    for (const l of sw.lines) {
      expect(l.text.length).toBeGreaterThan(0);
      expect(l.english.length).toBeGreaterThan(0);
    }
  });

  it('only shows texts from the shared Pater Noster source, none marked reviewed by a machine', () => {
    const data = shared as { prayers: Array<{ id: string; review: string }> };
    expect(data.prayers.find((p) => p.id === 'en')).toBeTruthy();
    for (const p of data.prayers) expect(['needs-review', 'reviewed']).toContain(p.review);
  });
});

describe('counter text and globe link', () => {
  it('reads naturally', () => {
    expect(formatPrayedCount(0)).toMatch(/first/);
    expect(formatPrayedCount(1)).toBe('Prayed once through this church.');
    expect(formatPrayedCount(1204)).toBe('Prayed 1,204 times through this church.');
  });

  it('links to the nation on the globe, or hides the link when no globe is configured', () => {
    expect(buildGlobeHref('https://paternoster.example.org/', 'KE', 'grace-nakuru')).toBe(
      'https://paternoster.example.org/?church=grace-nakuru#KE'
    );
    expect(buildGlobeHref('', 'KE', 'x')).toBe('');
    expect(buildGlobeHref('javascript:alert(1)', 'KE', 'x')).toBe('');
  });
});

describe('church page sections', () => {
  it('smartphone section: language, escaping, count, Amen form, globe link', () => {
    const html = renderOurFatherModernSection(church, state);
    expect(html).toContain('id="our-father"');
    expect(html).toContain('lang="sw');
    expect(html).toContain('Baba yetu');
    expect(html).toContain('Grace &lt;Chapel&gt;');
    expect(html).not.toContain('Grace <Chapel>');
    expect(html).toContain('action="/c/grace-nakuru/our-father"');
    expect(html).toContain('Prayed 1,204 times');
    expect(html).toContain('https://paternoster.example.org/?church=grace-nakuru#KE');
    expect(html).toContain('Show English under each line');
    expect(html).toContain('native-speaker check');
  });

  it('Nokia lite section works with no JavaScript and posts back to lite view', () => {
    const html = renderOurFatherLiteSection(church, { ...state, justPrayed: true });
    expect(html).toContain('action="/c/grace-nakuru/our-father?lite=1"');
    expect(html).toContain('Thank you for praying');
    expect(html).not.toContain('<script');
    expect(html.length).toBeLessThan(2000);
  });

  it('marks right-to-left languages', () => {
    const html = renderOurFatherModernSection({ ...church, country: 'Egypt' }, state);
    expect(html).toContain('dir="rtl"');
  });

  it('appears on both full church pages', () => {
    const record = {
      slug: 'grace-nakuru', name: 'Grace Chapel', denomination: '', country: 'Kenya', city: 'Nakuru', area: '',
      directions: '', phone: '', whatsapp: '', template: 'warm-community', accent_color: '', welcome_text: '',
      announcement: '', services_json: '[]', mpesa_paybill: '', mpesa_account: '', livestream_url: '', show_giving: 0,
      show_livestream: 0, show_candles: 1, hero_photo_key: '', logo_photo_key: '', hero_focus: 'center',
      local_greeting: '', audio_title: '', audio_mime: '', google_review_url: '', verse_text: '', verse_ref: '',
      ministries_json: '[]', first_visit_json: '{}', status: 'live', pastor_pin: '', magic_token: '', short_code: 0,
      outreach_stage: 'ready', outreach_notes: '', custom_domain: '', source_note: '', created_at: '', updated_at: ''
    } as unknown as ChurchRecord;
    const modern = renderChurchModernHtml(record, [], 'https://x.test', [], false, [], [], [], [], state);
    const lite = renderChurchLiteHtml(record, 'https://x.test/c/grace-nakuru', [], false, [], [], state);
    expect(modern).toContain('id="our-father"');
    expect(modern).toContain('href="#our-father"');
    expect(lite).toContain('PRAY THE OUR FATHER');
  });
});
