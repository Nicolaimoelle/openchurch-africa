import { describe, expect, it } from 'vitest';
import {
  buildSmsBulletin,
  buildSundayIcs,
  isLiteRequest,
  parsePastorVoiceCommand
} from '../src/lib/lite-detect';
import { renderChurchLiteHtml, renderChurchModernHtml } from '../src/lib/templates';
import type { ChurchRecord } from '../src/types';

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
  status: 'draft',
  pastor_pin: '4821',
  custom_domain: '',
  source_note: '',
  created_at: '2026-12-20T00:00:00Z',
  updated_at: '2026-12-20T00:00:00Z'
};

describe('OpenChurch Africa core helpers', () => {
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

  it('keeps SMS bulletin within 160 characters', () => {
    const sms = buildSmsBulletin(sampleChurch);
    expect(sms.length).toBeLessThanOrEqual(160);
    expect(sms).toContain('Christ Co-Workers Fellowship');
  });

  it('renders Old Nokia Lite HTML under 5 KB with zero <script> tags and includes Prayer Candle form', () => {
    const html = renderChurchLiteHtml(sampleChurch, 'https://openchurch.workers.dev/c/christ-coworkers-nakuru', []);
    expect(html.length).toBeLessThan(5000);
    expect(html).not.toContain('<script');
    expect(html).toContain('noindex, nofollow');
    expect(html).toContain('LIGHT A FREE PRAYER CANDLE');
  });

  it('renders Modern Smartphone HTML with Prayer Candle section and switches to index when live', () => {
    const liveChurch: ChurchRecord = { ...sampleChurch, status: 'live' };
    const html = renderChurchModernHtml(liveChurch, [], 'https://openchurch.workers.dev', []);
    expect(html).toContain('index, follow');
    expect(html).toContain('Light a Free Prayer Candle');
    expect(buildSundayIcs(liveChurch)).toContain('BEGIN:VCALENDAR');
  });
});
