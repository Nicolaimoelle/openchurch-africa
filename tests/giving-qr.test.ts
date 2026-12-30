import { describe, expect, it } from 'vitest';
import shared from '../src/data/our-father.json';
import worker from '../src/index';
import {
  buildGivingQrPayload,
  buildPixStaticPayload,
  buildUpiPayUri,
  crc16CcittFalse,
  formatGivingAmount,
  isValidUpiVpa,
  resolveChurchGiving
} from '../src/lib/giving';
import {
  computeFormatBits,
  computeVersionBits,
  encodeQrMatrix,
  gfMul,
  reedSolomonEncode,
  renderQrSvg,
  type QrEcLevel
} from '../src/lib/qr-svg';
import { renderChurchLiteHtml, renderChurchModernHtml } from '../src/lib/templates';
import type {
  ChurchNotice,
  ChurchRecord,
  ChurchSermon,
  ChurchTestimony,
  Env,
  PrayerCandle
} from '../src/types';

const GF_EXP_TEST = (() => {
  const exp = new Uint8Array(512);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    exp[i] = x;
    exp[i + 255] = x;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  return exp;
})();

/** Evaluates Reed-Solomon syndromes S_j = C(alpha^j) for j = 0 .. ecLen - 1. Valid codewords have all 0s. */
function computeRsSyndromes(codeword: Uint8Array, ecLen: number): number[] {
  const syndromes: number[] = [];
  for (let j = 0; j < ecLen; j++) {
    const root = GF_EXP_TEST[j];
    let acc = 0;
    for (let i = 0; i < codeword.length; i++) {
      acc = gfMul(acc, root) ^ codeword[i];
    }
    syndromes.push(acc);
  }
  return syndromes;
}

/** Parses our single-<path> horizontal-stroke SVG back into a 0/1 module matrix of size N×N. */
function rasterizeQrSvg(svg: string, margin = 4): number[][] {
  const vb = svg.match(/viewBox="0 0 (\d+) (\d+)"/);
  expect(vb).not.toBeNull();
  const dim = Number(vb![1]);
  expect(Number(vb![2])).toBe(dim);
  const size = dim - margin * 2;
  const grid = Array.from({ length: size }, () => Array(size).fill(0));

  const paths = [...svg.matchAll(/<path\b[^>]*\bd="([^"]+)"[^>]*\/>/g)];
  expect(paths.length).toBe(1);

  const d = paths[0][1];
  const tokens = d.match(/[Mmh][+-]?\d+(?: [+-]?\d+)?/g) || [];
  let x = 0;
  let y = 0;
  for (const tok of tokens) {
    const cmd = tok[0];
    const nums = tok
      .slice(1)
      .trim()
      .split(/\s+/)
      .map(Number);
    if (cmd === 'M') {
      x = nums[0];
      y = nums[1];
    } else if (cmd === 'm') {
      x += nums[0];
      y += nums[1];
    } else if (cmd === 'h') {
      const w = nums[0];
      const r = y - margin;
      for (let dx = 0; dx < w; dx++) {
        const c = x + dx - margin;
        grid[r][c] = 1;
      }
      x += w;
    }
  }
  return grid;
}

/** Full round-trip decoder: extracts format bits, unmasks data modules from rasterized SVG, and decodes Byte-mode UTF-8! */
function decodeBytePayloadFromSvg(svg: string): {
  text: string;
  version: number;
  ecLevel: QrEcLevel;
  mask: number;
} {
  const grid = rasterizeQrSvg(svg, 4);
  const size = grid.length;
  const version = (size - 17) / 4;
  expect(Number.isInteger(version)).toBe(true);

  // Read Copy 1 & Copy 2 15-bit format words and verify they match
  let fmt1 = 0;
  for (let i = 0; i <= 5; i++) fmt1 |= grid[i][8] << i;
  fmt1 |= grid[7][8] << 6;
  fmt1 |= grid[8][8] << 7;
  fmt1 |= grid[8][7] << 8;
  for (let i = 9; i < 15; i++) fmt1 |= grid[8][14 - i] << i;

  let fmt2 = 0;
  for (let i = 0; i < 8; i++) fmt2 |= grid[8][size - 1 - i] << i;
  for (let i = 8; i < 15; i++) fmt2 |= grid[size - 15 + i][8] << i;
  expect(fmt2).toBe(fmt1);

  const unmaskedFmt = fmt1 ^ 0x5412;
  const data5 = unmaskedFmt >>> 10;
  const ecBits = data5 >>> 3;
  const mask = data5 & 0b111;
  const ecLevel: QrEcLevel = ecBits === 0b01 ? 'L' : 'M';
  expect(computeFormatBits(ecLevel, mask)).toBe(fmt1);

  // Reconstruct function-module mask for this version
  const ref = encodeQrMatrix('A', { ecLevel });
  void ref;
  const isFn = Array.from({ length: size }, () => Array(size).fill(false));
  const markFinder = (r0: number, c0: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = r0 + dr;
        const c = c0 + dc;
        if (r >= 0 && r < size && c >= 0 && c < size) isFn[r][c] = true;
      }
    }
  };
  markFinder(0, 0);
  markFinder(0, size - 7);
  markFinder(size - 7, 0);

  const alignTable = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  const align = alignTable[version - 1];
  for (let i = 0; i < align.length; i++) {
    for (let j = 0; j < align.length; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === align.length - 1) || (i === align.length - 1 && j === 0)) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) isFn[align[i] + dr][align[j] + dc] = true;
      }
    }
  }
  for (let i = 8; i < size - 8; i++) {
    isFn[6][i] = true;
    isFn[i][6] = true;
  }
  for (let i = 0; i <= 8; i++) {
    isFn[i][8] = true;
    isFn[8][i] = true;
  }
  for (let i = 0; i < 8; i++) {
    isFn[8][size - 1 - i] = true;
    isFn[size - 1 - i][8] = true;
  }
  if (version >= 7) {
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 3; c++) {
        isFn[r][size - 11 + c] = true;
        isFn[size - 11 + c][r] = true;
      }
    }
  }

  const maskFn = (m: number, r: number, c: number): boolean => {
    switch (m) {
      case 0:
        return (r + c) % 2 === 0;
      case 1:
        return r % 2 === 0;
      case 2:
        return c % 3 === 0;
      case 3:
        return (r + c) % 3 === 0;
      case 4:
        return ((r >>> 1) + Math.floor(c / 3)) % 2 === 0;
      case 5:
        return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6:
        return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      default:
        return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
    }
  };

  const bits: number[] = [];
  let upward = true;
  for (let rightCol = size - 1; rightCol >= 1; rightCol -= 2) {
    if (rightCol === 6) rightCol = 5;
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step;
      for (let dx = 0; dx < 2; dx++) {
        const c = rightCol - dx;
        if (isFn[r][c]) continue;
        const bit = grid[r][c] ^ (maskFn(mask, r, c) ? 1 : 0);
        bits.push(bit);
      }
    }
    upward = !upward;
  }

  const codewords = new Uint8Array(Math.floor(bits.length / 8));
  for (let i = 0; i < codewords.length; i++) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | bits[i * 8 + j];
    codewords[i] = b;
  }

  // De-interleave blocks per Table 9 and verify RS syndromes = 0 on every block!
  const specs: Record<QrEcLevel, Array<[number, number, number, number, number]>> = {
    L: [
      [7, 1, 19, 0, 0],
      [10, 1, 34, 0, 0],
      [15, 1, 55, 0, 0],
      [20, 1, 80, 0, 0],
      [26, 1, 108, 0, 0],
      [18, 2, 68, 0, 0],
      [20, 2, 78, 0, 0],
      [24, 2, 97, 0, 0],
      [30, 2, 116, 0, 0],
      [18, 2, 68, 2, 69]
    ],
    M: [
      [10, 1, 16, 0, 0],
      [16, 1, 28, 0, 0],
      [26, 1, 44, 0, 0],
      [18, 2, 32, 0, 0],
      [24, 2, 43, 0, 0],
      [16, 4, 27, 0, 0],
      [18, 4, 31, 0, 0],
      [22, 2, 38, 2, 39],
      [22, 3, 36, 2, 37],
      [26, 4, 43, 1, 44]
    ]
  };
  const [ecLen, g1B, g1D, g2B, g2D] = specs[ecLevel][version - 1];
  const blockLens = [...Array(g1B).fill(g1D), ...Array(g2B).fill(g2D)] as number[];
  const dataBlocks = blockLens.map((len) => new Uint8Array(len));
  const ecBlocks = blockLens.map(() => new Uint8Array(ecLen));
  const maxD = Math.max(g1D, g2D);
  let pos = 0;
  for (let col = 0; col < maxD; col++) {
    for (let b = 0; b < blockLens.length; b++) {
      if (col < blockLens[b]) dataBlocks[b][col] = codewords[pos++];
    }
  }
  for (let col = 0; col < ecLen; col++) {
    for (let b = 0; b < blockLens.length; b++) {
      ecBlocks[b][col] = codewords[pos++];
    }
  }

  for (let b = 0; b < blockLens.length; b++) {
    const full = new Uint8Array(dataBlocks[b].length + ecLen);
    full.set(dataBlocks[b], 0);
    full.set(ecBlocks[b], dataBlocks[b].length);
    const syndromes = computeRsSyndromes(full, ecLen);
    expect(syndromes.every((s) => s === 0)).toBe(true);
  }

  // Concatenate data codewords and parse Byte-mode stream
  const totalData = blockLens.reduce((a, b) => a + b, 0);
  const dataStream = new Uint8Array(totalData);
  let dOff = 0;
  for (const blk of dataBlocks) {
    dataStream.set(blk, dOff);
    dOff += blk.length;
  }

  const readBits = (startBit: number, len: number): number => {
    let val = 0;
    for (let i = 0; i < len; i++) {
      const idx = startBit + i;
      val = (val << 1) | ((dataStream[idx >>> 3] >>> (7 - (idx & 7))) & 1);
    }
    return val;
  };
  expect(readBits(0, 4)).toBe(0b0100); // Byte mode
  const countBits = version <= 9 ? 8 : 16;
  const byteLen = readBits(4, countBits);
  const out = new Uint8Array(byteLen);
  for (let i = 0; i < byteLen; i++) {
    out[i] = readBits(4 + countBits + i * 8, 8);
  }
  return {
    text: new TextDecoder().decode(out),
    version,
    ecLevel,
    mask
  };
}

const baseChurch: ChurchRecord = {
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
    church_slug: baseChurch.slug,
    month_label: 'January 2027',
    title: 'Monthly Youth Fellowship & Choir Practice',
    body: 'All youth across Langa Langa are invited for worship and tea.',
    event_date: 'Sat 10 Jan · 3 PM',
    pinned: 1,
    created_at: '2026-12-20T00:00:00Z'
  }
];

const demoCandles: PrayerCandle[] = [
  {
    id: 'c1',
    church_slug: baseChurch.slug,
    first_name: 'Grace',
    intention: 'Peace and healing for our village',
    amen_count: 7,
    created_at: '2026-12-20T00:00:00Z'
  }
];

const demoSermons: ChurchSermon[] = [
  {
    id: 's1',
    church_slug: baseChurch.slug,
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
    church_slug: baseChurch.slug,
    author_name: 'Mary',
    body: 'Thankful for healing in our family!',
    praise_count: 4,
    created_at: '2026-12-20T00:00:00Z'
  }
];

describe('Zero-dependency ISO/IEC 18004 SVG QR Code generator (src/lib/qr-svg.ts)', () => {
  it('places exact 7x7 finder patterns, white separators, timing lines, alignment patterns, and dark module', () => {
    const qr = encodeQrMatrix('https://openchurch.workers.dev/c/christ-coworkers-nakuru', { ecLevel: 'M' });
    expect(qr.version).toBe(4);
    expect(qr.size).toBe(33);

    const checkFinder = (r0: number, c0: number) => {
      for (let dr = 0; dr < 7; dr++) {
        for (let dc = 0; dc < 7; dc++) {
          const expected =
            dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4) ? 1 : 0;
          expect(qr.modules[r0 + dr][c0 + dc]).toBe(expected);
        }
      }
    };
    checkFinder(0, 0);
    checkFinder(0, qr.size - 7);
    checkFinder(qr.size - 7, 0);

    // White 1-module separators around top-left finder
    for (let i = 0; i < 8; i++) {
      expect(qr.modules[7][i]).toBe(0);
      expect(qr.modules[i][7]).toBe(0);
    }

    // Alternating timing pattern along row 6 and col 6
    for (let i = 8; i < qr.size - 8; i++) {
      expect(qr.modules[6][i]).toBe(i % 2 === 0 ? 1 : 0);
      expect(qr.modules[i][6]).toBe(i % 2 === 0 ? 1 : 0);
    }

    // 5x5 Alignment pattern centered at (26, 26) on Version 4
    for (let dr = -2; dr <= 2; dr++) {
      for (let dc = -2; dc <= 2; dc++) {
        const expected = Math.max(Math.abs(dr), Math.abs(dc)) === 1 ? 0 : 1;
        expect(qr.modules[26 + dr][26 + dc]).toBe(expected);
      }
    }

    // Fixed Dark Module at (4 * V + 9, 8)
    expect(qr.modules[4 * qr.version + 9][8]).toBe(1);
  });

  it('computes exact ISO/IEC 18004 Format BCH (Annex C), Version BCH (Annex D), and zero-syndrome GF(256) Reed-Solomon codewords', () => {
    // ISO/IEC 18004 Annex C Table C.1 test vectors
    expect(computeFormatBits('M', 0)).toBe(0x5412);
    expect(computeFormatBits('M', 2)).toBe(0x5e7c);
    expect(computeFormatBits('M', 5)).toBe(0x40ce);
    expect(computeFormatBits('L', 0)).toBe(0x77c4);
    expect(computeFormatBits('L', 3)).toBe(0x789d);

    // ISO/IEC 18004 Annex D Table D.1 test vectors
    expect(computeVersionBits(7)).toBe(0x07c94);
    expect(computeVersionBits(8)).toBe(0x085bc);
    expect(computeVersionBits(10)).toBe(0x0a4d3);

    // Reed-Solomon GF(256) codeword zero-syndrome verification
    const msg = new TextEncoder().encode('OpenChurch Worldwide Giving 2026');
    const ec = reedSolomonEncode(msg, 18);
    const full = new Uint8Array(msg.length + ec.length);
    full.set(msg, 0);
    full.set(ec, msg.length);
    const syndromes = computeRsSyndromes(full, 18);
    expect(syndromes).toEqual(Array(18).fill(0));

    // Flipping any byte must produce non-zero syndromes (error detection works)
    full[5] ^= 0x42;
    expect(computeRsSyndromes(full, 18).some((s) => s !== 0)).toBe(true);
  });

  it('renders deterministic single-<path> SVGs <= 4 KB and round-trip decodes back to exact UTF-8 payloads (URLs, UPI, EMVCo PIX)', () => {
    const payloads = [
      'https://openchurch.workers.dev/1',
      'https://openchurch.workers.dev/c/christ-coworkers-nakuru#giving',
      'upi://pay?pa=stthomas.kochi@okaxis&pn=St%20Thomas%20Mar%20Thoma%20Church&cu=INR',
      buildPixStaticPayload({
        pixKey: '123e4567-e89b-12d3-a456-426614174000',
        merchantName: 'Igreja Batista da Graça',
        merchantCity: 'São Paulo'
      }),
      'Igreja São José · Dízimos & Ofertas — 100% Direto'
    ];

    for (const payload of payloads) {
      const svg1 = renderQrSvg(payload);
      const svg2 = renderQrSvg(payload);
      expect(svg1).toBe(svg2);
      expect(svg1.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')).toBe(true);
      expect(svg1.endsWith('</svg>')).toBe(true);
      expect(Buffer.byteLength(svg1, 'utf8')).toBeLessThanOrEqual(4096);

      // Verify rasterized SVG pixels match encodeQrMatrix 1-to-1 AND decode back to exact UTF-8 string
      const matrix = encodeQrMatrix(payload);
      const raster = rasterizeQrSvg(svg1, 4);
      expect(raster.length).toBe(matrix.size);
      for (let r = 0; r < matrix.size; r++) {
        expect(raster[r]).toEqual(Array.from(matrix.modules[r]));
      }

      const decoded = decodeBytePayloadFromSvg(svg1);
      expect(decoded.text).toBe(payload);
      expect(decoded.version).toBe(matrix.version);
      expect(decoded.mask).toBe(matrix.mask);
    }
  });
});

describe('251-country Regional Giving & Currency Resolver (src/lib/giving.ts)', () => {
  it('resolves valid ISO 4217 currencies and local giving methods across all 251 countries in our-father.json', () => {
    expect(shared.countries.length).toBe(251);
    for (const c of shared.countries) {
      const resolved = resolveChurchGiving({
        slug: 'test-church',
        name: 'Grace Church',
        city: 'Central',
        country: c.name,
        currency_code: 'KES',
        mobile_money_label: 'M-Pesa',
        mpesa_paybill: '123456',
        mpesa_account: 'OFFERING'
      });

      expect(resolved.countryAlpha2).toBe(c.a2);
      expect(resolved.currencyCode).toMatch(/^[A-Z]{3}$/);
      expect(resolved.methodLabel.length).toBeGreaterThan(1);
      expect(resolved.primaryLabel.length).toBeGreaterThan(1);
      expect(resolved.accountLabel.length).toBeGreaterThan(1);

      // Every non-Kenya country must automatically replace untouched Kenya template defaults (KES / M-Pesa)
      if (c.a2 !== 'KE') {
        expect(resolved.currencyCode).not.toBe('KES');
        expect(resolved.methodLabel).not.toBe('M-Pesa');
      }

      // Currency code must format cleanly with Intl.NumberFormat without throwing
      expect(() => new Intl.NumberFormat('en', { style: 'currency', currency: resolved.currencyCode }).format(1000)).not.toThrow();
    }
  });

  it('resolves authentic regional currencies, payment methods, PIX BR Codes, and UPI links across global priority countries', () => {
    const check = (country: string, paybill = '123456') =>
      resolveChurchGiving({
        slug: 'grace-church',
        name: 'Grace Fellowship',
        city: 'São Paulo',
        country,
        currency_code: 'KES',
        mobile_money_label: 'M-Pesa',
        mpesa_paybill: paybill,
        mpesa_account: 'TITHE'
      });

    expect(check('Kenya')).toMatchObject({
      countryAlpha2: 'KE',
      currencyCode: 'KES',
      methodLabel: 'M-Pesa',
      primaryLabel: 'Paybill / Till',
      accountLabel: 'Account'
    });
    expect(check('Tanzania')).toMatchObject({ countryAlpha2: 'TZ', currencyCode: 'TZS', methodLabel: 'M-Pesa / Mixx' });
    expect(check('Uganda')).toMatchObject({ countryAlpha2: 'UG', currencyCode: 'UGX', methodLabel: 'MTN MoMo / Airtel' });
    expect(check('Ghana')).toMatchObject({ countryAlpha2: 'GH', currencyCode: 'GHS', methodLabel: 'MTN MoMo' });
    expect(check('Nigeria')).toMatchObject({
      countryAlpha2: 'NG',
      currencyCode: 'NGN',
      methodLabel: 'Bank Transfer / OPay',
      primaryLabel: 'Account Number'
    });
    expect(check('DRC')).toMatchObject({ countryAlpha2: 'CD', currencyCode: 'USD', methodLabel: 'M-Pesa / Orange Money' });
    expect(check('Ivory Coast')).toMatchObject({ countryAlpha2: 'CI', currencyCode: 'XOF', methodLabel: 'Orange Money / Wave' });
    expect(check('Cameroon')).toMatchObject({ countryAlpha2: 'CM', currencyCode: 'XAF', methodLabel: 'Orange Money / Wave' });
    expect(check('South Africa')).toMatchObject({ countryAlpha2: 'ZA', currencyCode: 'ZAR', methodLabel: 'EFT / SnapScan' });
    expect(check('Ethiopia')).toMatchObject({ countryAlpha2: 'ET', currencyCode: 'ETB', methodLabel: 'telebirr / CBE Birr' });

    // Brazil PIX + EMVCo Static PIX BR Code + CRC-16/CCITT-FALSE
    expect(crc16CcittFalse('123456789')).toBe('29B1');
    const br = check('Brazil', '12.345.678/0001-95');
    expect(br).toMatchObject({
      countryAlpha2: 'BR',
      currencyCode: 'BRL',
      methodLabel: 'PIX',
      primaryLabel: 'PIX Key',
      accountLabel: 'Recipient / Reference'
    });
    expect(br.pixPayload).toContain('000201');
    expect(br.pixPayload).toContain('0014br.gov.bcb.pix011412345678000195');
    expect(br.pixPayload).toContain('53039865802BR');
    expect(br.pixPayload).toContain('5916GRACE FELLOWSHIP6009SAO PAULO');
    expect(br.pixPayload.slice(-4)).toBe(crc16CcittFalse(br.pixPayload.slice(0, -4)));

    // Spanish Latin America
    expect(check('Mexico')).toMatchObject({
      countryAlpha2: 'MX',
      currencyCode: 'MXN',
      methodLabel: 'SPEI / CLABE',
      primaryLabel: 'CLABE / Account'
    });
    expect(check('Colombia')).toMatchObject({ countryAlpha2: 'CO', currencyCode: 'COP', methodLabel: 'Nequi / Daviplata' });
    expect(check('Peru')).toMatchObject({ countryAlpha2: 'PE', currencyCode: 'PEN', methodLabel: 'Yape / Plin' });

    // India UPI VPA vs non-VPA
    expect(isValidUpiVpa('gracechurch@okaxis')).toBe(true);
    expect(isValidUpiVpa('info@gracechurch.org')).toBe(false);
    expect(buildUpiPayUri('gracechurch@okaxis', 'Grace Fellowship')).toBe(
      'upi://pay?pa=gracechurch@okaxis&pn=Grace%20Fellowship&cu=INR'
    );
    const indiaUpi = check('India', 'gracechurch@okaxis');
    expect(indiaUpi).toMatchObject({
      countryAlpha2: 'IN',
      currencyCode: 'INR',
      methodLabel: 'UPI',
      primaryLabel: 'UPI ID',
      upiUri: 'upi://pay?pa=gracechurch@okaxis&pn=Grace%20Fellowship&cu=INR'
    });
    expect(check('India', '001122334455').upiUri).toBe('');

    // Asia, Eastern & Western Europe, North America
    expect(check('Philippines')).toMatchObject({ countryAlpha2: 'PH', currencyCode: 'PHP', methodLabel: 'GCash / Maya' });
    expect(check('Indonesia')).toMatchObject({ countryAlpha2: 'ID', currencyCode: 'IDR', methodLabel: 'QRIS / Bank Transfer' });
    expect(check('Ukraine')).toMatchObject({
      countryAlpha2: 'UA',
      currencyCode: 'UAH',
      methodLabel: 'IBAN / Monobank',
      primaryLabel: 'IBAN / Card'
    });
    expect(check('Romania')).toMatchObject({
      countryAlpha2: 'RO',
      currencyCode: 'RON',
      methodLabel: 'IBAN / BT Pay',
      primaryLabel: 'IBAN / Phone'
    });
    expect(check('Denmark')).toMatchObject({ countryAlpha2: 'DK', currencyCode: 'DKK', methodLabel: 'MobilePay' });
    expect(check('EU')).toMatchObject({ countryAlpha2: 'EU', currencyCode: 'EUR', methodLabel: 'IBAN' });
    expect(check('UK')).toMatchObject({ countryAlpha2: 'GB', currencyCode: 'GBP', methodLabel: 'Bank Transfer' });
    expect(check('USA')).toMatchObject({ countryAlpha2: 'US', currencyCode: 'USD', methodLabel: 'Zelle / Giving' });
  });

  it('preserves Kenyan defaults and explicit pastor customizations 100% while formatting project amounts via Intl.NumberFormat', () => {
    const customGhana = resolveChurchGiving({
      slug: 'accra-chapel',
      name: 'Accra Grace Chapel',
      city: 'Accra',
      country: 'Ghana',
      currency_code: 'USD',
      mobile_money_label: 'Telecel Cash',
      mpesa_paybill: '0209998888',
      mpesa_account: 'BUILDING'
    });
    expect(customGhana.currencyCode).toBe('USD');
    expect(customGhana.methodLabel).toBe('Telecel Cash');
    expect(customGhana.isCustomizedCurrency).toBe(true);
    expect(customGhana.isCustomizedMethod).toBe(true);

    const customKenya = resolveChurchGiving({
      slug: 'nairobi-fellowship',
      name: 'Nairobi Fellowship',
      city: 'Nairobi',
      country: 'Kenya',
      currency_code: 'KES',
      mobile_money_label: 'M-Pesa',
      mpesa_paybill: '247247',
      mpesa_account: 'TITHE'
    });
    expect(customKenya.currencyCode).toBe('KES');
    expect(customKenya.methodLabel).toBe('M-Pesa');

    expect(formatGivingAmount(250000, 'KES', 'en', 'KE')).toBe('KES 250,000');
    expect(formatGivingAmount(150000, 'INR', 'en', 'IN')).toBe('₹1,50,000');
    expect(formatGivingAmount(25000, 'BRL', 'en', 'BR')).toBe('R$25,000');
    expect(formatGivingAmount(80000, 'PHP', 'en', 'PH')).toBe('₱80,000');
    expect(formatGivingAmount(5000, 'USD', 'en', 'US')).toBe('$5,000');
  });
});

describe('Templates & Worker SVG QR routes (/c/:slug/qr.svg & /c/:slug/giving-qr.svg)', () => {
  it('renders regional labels, UPI tap button, lazy giving-qr.svg, and Intl amounts under 45 KB Modern / 4 KB Lite budgets', () => {
    const origin = 'https://openchurch.workers.dev';

    // Brazil PIX church with active building project
    const brazilChurch: ChurchRecord = {
      ...baseChurch,
      slug: 'igreja-graca-sp',
      name: 'Igreja da Graça',
      country: 'Brazil',
      city: 'São Paulo',
      area: 'Vila Mariana, São Paulo',
      directions: 'Rua Domingos de Morais, São Paulo.',
      local_greeting: 'Paz do Senhor',
      currency_code: 'KES',
      mobile_money_label: 'M-Pesa',
      mpesa_paybill: 'oferta@igrejagraca.org.br',
      mpesa_account: 'TEMPLO',
      project_title: 'Roof Restoration',
      project_raised: 15000,
      project_goal: 30000
    };
    const brModern = renderChurchModernHtml(
      brazilChurch,
      [],
      origin,
      demoCandles,
      false,
      demoNotices,
      demoSermons,
      demoTestimonies
    );
    const brLite = renderChurchLiteHtml(brazilChurch, `${origin}/c/${brazilChurch.slug}`, demoCandles, false, demoNotices);

    expect(brModern).toContain('PIX &amp; Community Giving');
    expect(brModern).toContain('PIX Key');
    expect(brModern).toContain('Recipient / Reference');
    expect(brModern).toContain('R$15,000 raised of R$30,000 goal');
    expect(brModern).toContain('src="/c/igreja-graca-sp/giving-qr.svg"');
    expect(brModern).toContain('width="132" height="132" loading="lazy"');
    expect(Buffer.byteLength(brModern, 'utf8')).toBeLessThanOrEqual(45 * 1024);

    expect(brLite).toContain('GIVING (PIX)');
    expect(brLite).toContain('PIX Key:');
    expect(brLite).toContain('R$15,000 / R$30,000');
    expect(brLite).not.toContain('<script');
    expect(brLite).not.toContain('<img');
    expect(Buffer.byteLength(brLite, 'utf8')).toBeLessThanOrEqual(4096);

    // India UPI church with valid VPA
    const indiaChurch: ChurchRecord = {
      ...baseChurch,
      slug: 'grace-kochi',
      name: 'Grace Mar Thoma Church',
      country: 'India',
      city: 'Kochi',
      area: 'Fort Kochi',
      directions: 'Princess Street, Fort Kochi.',
      local_greeting: 'Welcome',
      currency_code: 'KES',
      mobile_money_label: 'M-Pesa',
      mpesa_paybill: 'gracekochi@okaxis',
      mpesa_account: 'MISSION',
      project_title: 'Youth Hall',
      project_raised: 75000,
      project_goal: 150000
    };
    const inModern = renderChurchModernHtml(indiaChurch, [], origin, demoCandles, false, demoNotices, demoSermons, demoTestimonies);
    expect(inModern).toContain('UPI &amp; Community Giving');
    expect(inModern).toContain('UPI ID');
    expect(inModern).toContain('₹75,000 raised of ₹1,50,000 goal');
    expect(inModern).toContain('href="upi://pay?pa=gracekochi@okaxis&amp;pn=Grace%20Mar%20Thoma%20Church&amp;cu=INR"');
    expect(inModern).toContain('Pay via UPI App');
    expect(Buffer.byteLength(inModern, 'utf8')).toBeLessThanOrEqual(45 * 1024);
  });

  it('serves GET /c/:slug/qr.svg and GET /c/:slug/giving-qr.svg with Cache-Control public max-age=3600 and scannable payloads', async () => {
    const churchesBySlug = new Map<string, ChurchRecord>([
      [baseChurch.slug, baseChurch],
      [
        'igreja-sp',
        {
          ...baseChurch,
          slug: 'igreja-sp',
          name: 'Igreja Batista Luz',
          country: 'Brazil',
          city: 'São Paulo',
          mpesa_paybill: 'luz@igreja.org.br',
          mpesa_account: 'MISSOES'
        }
      ],
      [
        'st-thomas-kochi',
        {
          ...baseChurch,
          slug: 'st-thomas-kochi',
          name: 'St Thomas Church',
          country: 'India',
          city: 'Kochi',
          mpesa_paybill: 'stthomas@okaxis',
          mpesa_account: 'OFFERING'
        }
      ]
    ]);

    const fakeEnv = {
      DB: {
        prepare: () => ({
          bind: (slug: string) => ({
            first: async () => churchesBySlug.get(slug) || null
          })
        })
      }
    } as unknown as Env;

    // 1. Share QR (/c/:slug/qr.svg)
    const shareRes = await worker.fetch(new Request('https://openchurch.workers.dev/c/christ-coworkers-nakuru/qr.svg'), fakeEnv);
    expect(shareRes.status).toBe(200);
    expect(shareRes.headers.get('content-type')).toBe('image/svg+xml; charset=utf-8');
    expect(shareRes.headers.get('cache-control')).toBe('public, max-age=3600');
    const shareSvg = await shareRes.text();
    expect(Buffer.byteLength(shareSvg, 'utf8')).toBeLessThanOrEqual(4096);
    expect(decodeBytePayloadFromSvg(shareSvg).text).toBe('https://openchurch.workers.dev/c/christ-coworkers-nakuru');

    // 2. Kenya Giving QR -> canonical #giving anchor
    const keGiveRes = await worker.fetch(
      new Request('https://openchurch.workers.dev/c/christ-coworkers-nakuru/giving-qr.svg'),
      fakeEnv
    );
    expect(keGiveRes.status).toBe(200);
    expect(keGiveRes.headers.get('cache-control')).toBe('public, max-age=3600');
    const keGiveSvg = await keGiveRes.text();
    expect(decodeBytePayloadFromSvg(keGiveSvg).text).toBe('https://openchurch.workers.dev/c/christ-coworkers-nakuru#giving');

    // 3. Brazil Giving QR -> official EMVCo Static PIX BR Code
    const brGiveRes = await worker.fetch(new Request('https://openchurch.workers.dev/c/igreja-sp/giving-qr.svg'), fakeEnv);
    expect(brGiveRes.status).toBe(200);
    const brGiveSvg = await brGiveRes.text();
    expect(Buffer.byteLength(brGiveSvg, 'utf8')).toBeLessThanOrEqual(4096);
    const decodedPix = decodeBytePayloadFromSvg(brGiveSvg).text;
    expect(decodedPix).toBe(buildGivingQrPayload(churchesBySlug.get('igreja-sp')!, 'https://openchurch.workers.dev'));
    expect(decodedPix).toContain('0014br.gov.bcb.pix');

    // 4. India Giving QR -> NPCI upi://pay deep link
    const inGiveRes = await worker.fetch(new Request('https://openchurch.workers.dev/c/st-thomas-kochi/giving-qr.svg'), fakeEnv);
    expect(inGiveRes.status).toBe(200);
    const inGiveSvg = await inGiveRes.text();
    expect(decodeBytePayloadFromSvg(inGiveSvg).text).toBe(
      'upi://pay?pa=stthomas@okaxis&pn=St%20Thomas%20Church&cu=INR'
    );

    // 5. Missing church -> 404
    const notFound = await worker.fetch(new Request('https://openchurch.workers.dev/c/missing-church/giving-qr.svg'), fakeEnv);
    expect(notFound.status).toBe(404);
  });
});
