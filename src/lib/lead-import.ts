import type { TemplateId } from '../types';
import shared from '../data/our-father.json';
import { getRegionalGivingDefault } from './giving';
import { countryToAlpha2, getOurFather } from './our-father';
import {
  EXTREME_RESTRICTED_COUNTRIES,
  getPersecutionTier,
  resolveSafeImportStatus,
  shouldSkipRestrictedImport,
  type PersecutionTier
} from './safety';

interface SharedCountryEntry {
  a2: string;
  name: string;
}

const SHARED_COUNTRIES = (shared as unknown as { countries: SharedCountryEntry[] }).countries;
const OFFICIAL_NAME_BY_A2 = new Map<string, string>(SHARED_COUNTRIES.map((c) => [c.a2, c.name]));

/** Friendly canonical English country names where UN/ISO long forms are awkward on church headers. */
const CANONICAL_COUNTRY_OVERRIDES: Record<string, string> = {
  BO: 'Bolivia',
  BN: 'Brunei',
  CD: 'DR Congo',
  CG: 'Republic of the Congo',
  CI: "Côte d'Ivoire",
  CN: 'China',
  CZ: 'Czech Republic',
  FM: 'Micronesia',
  GB: 'United Kingdom',
  GM: 'Gambia',
  IR: 'Iran',
  KP: 'North Korea',
  KR: 'South Korea',
  LA: 'Laos',
  MD: 'Moldova',
  MK: 'North Macedonia',
  PS: 'Palestine',
  RU: 'Russia',
  SY: 'Syria',
  TW: 'Taiwan',
  TZ: 'Tanzania',
  US: 'United States',
  VA: 'Vatican City',
  VE: 'Venezuela',
  VN: 'Vietnam'
};

/** ISO 3166-1 alpha-3 & local endonyms frequently emitted by Overture Maps and Geofabrik OSM. */
const EXTRA_COUNTRY_TO_A2: Record<string, string> = {
  afg: 'AF', ago: 'AO', alb: 'AL', are: 'AE', arg: 'AR', arm: 'AM', aus: 'AU', aut: 'AT', aze: 'AZ',
  bdi: 'BI', bel: 'BE', ben: 'BJ', bfa: 'BF', bgd: 'BD', bgr: 'BG', bhr: 'BH', bhs: 'BS', bih: 'BA',
  blr: 'BY', blz: 'BZ', bol: 'BO', bra: 'BR', brasil: 'BR', brb: 'BB', brn: 'BN', btn: 'BT', bwa: 'BW',
  caf: 'CF', can: 'CA', che: 'CH', chl: 'CL', chn: 'CN', civ: 'CI', cmr: 'CM', cod: 'CD', cog: 'CG',
  col: 'CO', com: 'KM', cpv: 'CV', cri: 'CR', cub: 'CU', cyp: 'CY', cze: 'CZ',
  deu: 'DE', dji: 'DJ', dma: 'DM', dnk: 'DK', dom: 'DO', dza: 'DZ',
  ecu: 'EC', egy: 'EG', eri: 'ER', esp: 'ES', espana: 'ES', est: 'EE', eth: 'ET',
  fin: 'FI', fji: 'FJ', fra: 'FR', fsm: 'FM',
  gab: 'GA', gbr: 'GB', geo: 'GE', gha: 'GH', gin: 'GN', gmb: 'GM', gnb: 'GW', gnq: 'GQ', grc: 'GR',
  grd: 'GD', gtm: 'GT', guy: 'GY',
  hkg: 'HK', hnd: 'HN', hrv: 'HR', hti: 'HT', hun: 'HU',
  idn: 'ID', ind: 'IN', irl: 'IE', irn: 'IR', irq: 'IQ', isl: 'IS', isr: 'IL', ita: 'IT',
  jam: 'JM', jor: 'JO', jpn: 'JP',
  kaz: 'KZ', ken: 'KE', kgz: 'KG', khm: 'KH', kir: 'KI', kna: 'KN', kor: 'KR', kwt: 'KW',
  lao: 'LA', lbn: 'LB', lbr: 'LR', lby: 'LY', lca: 'LC', lka: 'LK', lso: 'LS', ltu: 'LT', lux: 'LU', lva: 'LV',
  mar: 'MA', mda: 'MD', mdg: 'MG', mdv: 'MV', mex: 'MX', mhl: 'MH', mkd: 'MK', mli: 'ML', mlt: 'MT',
  mmr: 'MM', mne: 'ME', mng: 'MN', moz: 'MZ', mocambique: 'MZ', mrt: 'MR', mus: 'MU', mwi: 'MW', mys: 'MY',
  nam: 'NA', ner: 'NE', nga: 'NG', nic: 'NI', nld: 'NL', nor: 'NO', npl: 'NP', nru: 'NR', nzl: 'NZ',
  omn: 'OM',
  pak: 'PK', pan: 'PA', per: 'PE', phl: 'PH', filipinas: 'PH', plw: 'PW', png: 'PG', pol: 'PL',
  pri: 'PR', prk: 'KP', dprk: 'KP', prt: 'PT', pry: 'PY', pse: 'PS',
  qat: 'QA',
  rom: 'RO', rou: 'RO', romania: 'RO', rus: 'RU', rwa: 'RW',
  sau: 'SA', sdn: 'SD', sen: 'SN', sgp: 'SG', slb: 'SB', sle: 'SL', slv: 'SV', smr: 'SM', som: 'SO',
  srb: 'RS', ssd: 'SS', stp: 'ST', sur: 'SR', svk: 'SK', svn: 'SI', swe: 'SE', swz: 'SZ', syc: 'SC', syr: 'SY',
  tcd: 'TD', tgo: 'TG', tha: 'TH', tjk: 'TJ', tkm: 'TM', tls: 'TL', ton: 'TO', tto: 'TT', tun: 'TN',
  tur: 'TR', tuv: 'TV', twn: 'TW', tza: 'TZ',
  uga: 'UG', ukr: 'UA', ukrayina: 'UA', ukraina: 'UA', ury: 'UY', usa: 'US', uzb: 'UZ',
  vat: 'VA', vct: 'VC', ven: 'VE', vnm: 'VN', vut: 'VU',
  wsm: 'WS',
  yem: 'YE',
  zaf: 'ZA', zmb: 'ZM', zwe: 'ZW',
  'republique democratique du congo': 'CD',
  'rep dem du congo': 'CD',
  'congo rdc': 'CD',
  'rd congo': 'CD'
};

export interface CountryDefaults {
  currency_code: string;
  mobile_money_label: string;
  local_greeting: string;
}

const COUNTRY_DEFAULTS_BY_A2: Record<string, CountryDefaults> = {
  // East & Horn of Africa
  KE: { currency_code: 'KES', mobile_money_label: 'M-Pesa', local_greeting: 'Karibu Sana' },
  TZ: { currency_code: 'TZS', mobile_money_label: 'M-Pesa / Mixx', local_greeting: 'Karibu Sana' },
  UG: { currency_code: 'UGX', mobile_money_label: 'MTN MoMo / Airtel', local_greeting: 'Tukusanyukidde' },
  RW: { currency_code: 'RWF', mobile_money_label: 'MTN MoMo', local_greeting: 'Murakaza Neza' },
  BI: { currency_code: 'BIF', mobile_money_label: 'Lumicash / EcoCash', local_greeting: 'Murakaza Neza' },
  ET: { currency_code: 'ETB', mobile_money_label: 'telebirr / CBE Birr', local_greeting: 'Enkuan Dehna Metu' },
  SS: { currency_code: 'SSP', mobile_money_label: 'm-Gurush / MoMo', local_greeting: 'Welcome Home' },

  // West Africa (Anglophone)
  GH: { currency_code: 'GHS', mobile_money_label: 'MTN MoMo', local_greeting: 'Akwaaba' },
  NG: { currency_code: 'NGN', mobile_money_label: 'Bank Transfer / OPay', local_greeting: 'You Are Welcome' },
  SL: { currency_code: 'SLE', mobile_money_label: 'Orange / Afrimoney', local_greeting: 'Kushe · Welcome' },
  LR: { currency_code: 'LRD', mobile_money_label: 'MTN MoMo / Orange', local_greeting: 'Welcome Home' },
  GM: { currency_code: 'GMD', mobile_money_label: 'Wave / QMoney', local_greeting: 'Welcome Home' },

  // Francophone Africa & Haiti
  CD: { currency_code: 'CDF', mobile_money_label: 'M-Pesa / Orange Money', local_greeting: 'Bienvenue' },
  CG: { currency_code: 'XAF', mobile_money_label: 'MTN / Airtel Money', local_greeting: 'Bienvenue' },
  CM: { currency_code: 'XAF', mobile_money_label: 'Orange / MTN MoMo', local_greeting: 'Bienvenue' },
  GA: { currency_code: 'XAF', mobile_money_label: 'Airtel Money', local_greeting: 'Bienvenue' },
  TD: { currency_code: 'XAF', mobile_money_label: 'Airtel / Moov Money', local_greeting: 'Bienvenue' },
  CF: { currency_code: 'XAF', mobile_money_label: 'Orange Money', local_greeting: 'Bienvenue' },
  CI: { currency_code: 'XOF', mobile_money_label: 'Orange Money / Wave', local_greeting: 'Bienvenue' },
  SN: { currency_code: 'XOF', mobile_money_label: 'Wave / Orange Money', local_greeting: 'Bienvenue' },
  ML: { currency_code: 'XOF', mobile_money_label: 'Orange Money', local_greeting: 'Bienvenue' },
  BF: { currency_code: 'XOF', mobile_money_label: 'Orange / Moov Money', local_greeting: 'Bienvenue' },
  NE: { currency_code: 'XOF', mobile_money_label: 'Airtel Money', local_greeting: 'Bienvenue' },
  BJ: { currency_code: 'XOF', mobile_money_label: 'MTN MoMo / Moov', local_greeting: 'Bienvenue' },
  TG: { currency_code: 'XOF', mobile_money_label: 'TMoney / Flooz', local_greeting: 'Bienvenue' },
  GN: { currency_code: 'GNF', mobile_money_label: 'Orange / MTN Money', local_greeting: 'Bienvenue' },
  MG: { currency_code: 'MGA', mobile_money_label: 'MVola / Orange Money', local_greeting: 'Tonga soa' },
  HT: { currency_code: 'HTG', mobile_money_label: 'MonCash', local_greeting: 'Bienvenue' },
  FR: { currency_code: 'EUR', mobile_money_label: 'Virement IBAN', local_greeting: 'Bienvenue' },
  BE: { currency_code: 'EUR', mobile_money_label: 'Virement IBAN', local_greeting: 'Bienvenue' },

  // Southern Africa
  ZA: { currency_code: 'ZAR', mobile_money_label: 'EFT / SnapScan', local_greeting: 'Sawubona · Welcome' },
  ZM: { currency_code: 'ZMW', mobile_money_label: 'Airtel / MTN Money', local_greeting: 'Mwaiseni' },
  MW: { currency_code: 'MWK', mobile_money_label: 'Airtel Money / Mpamba', local_greeting: 'Takulandirani' },
  ZW: { currency_code: 'USD', mobile_money_label: 'EcoCash', local_greeting: 'Mauya · Welcome' },
  BW: { currency_code: 'BWP', mobile_money_label: 'Orange Money', local_greeting: 'Dumelang · Welcome' },
  NA: { currency_code: 'NAD', mobile_money_label: 'EWallet / EFT', local_greeting: 'Welcome Home' },
  LS: { currency_code: 'LSL', mobile_money_label: 'M-Pesa / EcoCash', local_greeting: 'Khotso · Welcome' },
  SZ: { currency_code: 'SZL', mobile_money_label: 'MTN MoMo', local_greeting: 'Sawubona · Welcome' },

  // Lusophone (Brazil, Angola, Mozambique, Portugal, Cape Verde, etc.)
  BR: { currency_code: 'BRL', mobile_money_label: 'PIX', local_greeting: 'Seja bem-vindo' },
  AO: { currency_code: 'AOA', mobile_money_label: 'Multicaixa Express', local_greeting: 'Seja bem-vindo' },
  MZ: { currency_code: 'MZN', mobile_money_label: 'M-Pesa / e-Mola', local_greeting: 'Seja bem-vindo' },
  PT: { currency_code: 'EUR', mobile_money_label: 'MB WAY / IBAN', local_greeting: 'Seja bem-vindo' },
  CV: { currency_code: 'CVE', mobile_money_label: 'Transferência', local_greeting: 'Seja bem-vindo' },
  GW: { currency_code: 'XOF', mobile_money_label: 'Orange Money', local_greeting: 'Seja bem-vindo' },
  ST: { currency_code: 'STN', mobile_money_label: 'Transferência', local_greeting: 'Seja bem-vindo' },
  TL: { currency_code: 'USD', mobile_money_label: 'MOSAN / BNCTL', local_greeting: 'Seja bem-vindo' },

  // Spanish Latin America & Spain
  MX: { currency_code: 'MXN', mobile_money_label: 'SPEI / CLABE', local_greeting: 'Bienvenidos' },
  CO: { currency_code: 'COP', mobile_money_label: 'Nequi / Daviplata', local_greeting: 'Bienvenidos' },
  PE: { currency_code: 'PEN', mobile_money_label: 'Yape / Plin', local_greeting: 'Bienvenidos' },
  AR: { currency_code: 'ARS', mobile_money_label: 'Mercado Pago / Alias', local_greeting: 'Bienvenidos' },
  CL: { currency_code: 'CLP', mobile_money_label: 'Transferencia', local_greeting: 'Bienvenidos' },
  VE: { currency_code: 'VES', mobile_money_label: 'Pago Móvil', local_greeting: 'Bienvenidos' },
  EC: { currency_code: 'USD', mobile_money_label: 'Transferencia', local_greeting: 'Bienvenidos' },
  BO: { currency_code: 'BOB', mobile_money_label: 'QR Simple', local_greeting: 'Bienvenidos' },
  PY: { currency_code: 'PYG', mobile_money_label: 'Transferencia / Alias', local_greeting: 'Bienvenidos' },
  UY: { currency_code: 'UYU', mobile_money_label: 'Transferencia', local_greeting: 'Bienvenidos' },
  GT: { currency_code: 'GTQ', mobile_money_label: 'Transferencia', local_greeting: 'Bienvenidos' },
  HN: { currency_code: 'HNL', mobile_money_label: 'Transferencia', local_greeting: 'Bienvenidos' },
  SV: { currency_code: 'USD', mobile_money_label: 'Transferencia', local_greeting: 'Bienvenidos' },
  NI: { currency_code: 'NIO', mobile_money_label: 'Transferencia', local_greeting: 'Bienvenidos' },
  CR: { currency_code: 'CRC', mobile_money_label: 'SINPE Móvil', local_greeting: 'Bienvenidos' },
  PA: { currency_code: 'USD', mobile_money_label: 'Yappy / ACH', local_greeting: 'Bienvenidos' },
  DO: { currency_code: 'DOP', mobile_money_label: 'Transferencia', local_greeting: 'Bienvenidos' },
  CU: { currency_code: 'CUP', mobile_money_label: 'Transfermóvil', local_greeting: 'Bienvenidos' },
  PR: { currency_code: 'USD', mobile_money_label: 'ATH Móvil', local_greeting: 'Bienvenidos' },
  GQ: { currency_code: 'XAF', mobile_money_label: 'Transferencia', local_greeting: 'Bienvenidos' },
  ES: { currency_code: 'EUR', mobile_money_label: 'Bizum / IBAN', local_greeting: 'Bienvenidos' },

  // Asia & Europe Geofabrik + Overture priority nations
  PH: { currency_code: 'PHP', mobile_money_label: 'GCash / Maya', local_greeting: 'Maligayang pagdating' },
  ID: { currency_code: 'IDR', mobile_money_label: 'QRIS / Transfer Bank', local_greeting: 'Selamat datang' },
  IN: { currency_code: 'INR', mobile_money_label: 'UPI', local_greeting: 'Namaste · Welcome' },
  UA: { currency_code: 'UAH', mobile_money_label: 'IBAN / Monobank', local_greeting: 'Ласкаво просимо' },
  RO: { currency_code: 'RON', mobile_money_label: 'IBAN / Transfer', local_greeting: 'Bine ați venit' },
  MD: { currency_code: 'MDL', mobile_money_label: 'MIA / IBAN', local_greeting: 'Bine ați venit' },

  // Europe, North America & Oceania common countries
  US: { currency_code: 'USD', mobile_money_label: 'Zelle / Giving', local_greeting: 'Welcome Home' },
  CA: { currency_code: 'CAD', mobile_money_label: 'Interac e-Transfer', local_greeting: 'Welcome Home' },
  GB: { currency_code: 'GBP', mobile_money_label: 'Bank Transfer', local_greeting: 'Welcome Home' },
  AU: { currency_code: 'AUD', mobile_money_label: 'PayID / Transfer', local_greeting: 'Welcome Home' },
  NZ: { currency_code: 'NZD', mobile_money_label: 'Bank Transfer', local_greeting: 'Nau Mai · Welcome' },
  PG: { currency_code: 'PGK', mobile_money_label: 'CellMoni / Transfer', local_greeting: 'Welcome Home' },
  DK: { currency_code: 'DKK', mobile_money_label: 'MobilePay', local_greeting: 'Velkommen' },
  SE: { currency_code: 'SEK', mobile_money_label: 'Swish', local_greeting: 'Välkommen' },
  NO: { currency_code: 'NOK', mobile_money_label: 'Vipps', local_greeting: 'Velkommen' },
  PL: { currency_code: 'PLN', mobile_money_label: 'BLIK / IBAN', local_greeting: 'Serdecznie witamy' },
  DE: { currency_code: 'EUR', mobile_money_label: 'IBAN', local_greeting: 'Herzlich willkommen' },
  IT: { currency_code: 'EUR', mobile_money_label: 'IBAN', local_greeting: 'Benvenuti' },
  NL: { currency_code: 'EUR', mobile_money_label: 'iDEAL / IBAN', local_greeting: 'Welkom' },
  EG: { currency_code: 'EGP', mobile_money_label: 'InstaPay / Wallet', local_greeting: 'Ahlan wa Sahlan' },
  LB: { currency_code: 'USD', mobile_money_label: 'Transfer', local_greeting: 'Ahlan wa Sahlan' },
  KR: { currency_code: 'KRW', mobile_money_label: 'Bank Transfer', local_greeting: '환영합니다' }
};

const GREETING_BY_PRAYER_LANG: Record<string, string> = {
  sw: 'Karibu Sana',
  pt: 'Seja bem-vindo',
  'es-419': 'Bienvenidos',
  'es-ES': 'Bienvenidos',
  fr: 'Bienvenue',
  tl: 'Maligayang pagdating',
  id: 'Selamat datang',
  uk: 'Ласкаво просимо',
  ro: 'Bine ați venit',
  da: 'Velkommen',
  nb: 'Velkommen',
  sv: 'Välkommen',
  de: 'Herzlich willkommen',
  it: 'Benvenuti',
  nl: 'Welkom',
  pl: 'Serdecznie witamy'
};

const CYRILLIC_MAP: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'h', ґ: 'g', д: 'd', е: 'e', є: 'ie', ж: 'zh', з: 'z',
  и: 'y', і: 'i', ї: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p',
  р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch',
  ь: '', ю: 'iu', я: 'ia', ы: 'y', э: 'e', ъ: '', ё: 'io'
};

const LATIN_LIGATURES: Record<string, string> = {
  ł: 'l', ø: 'o', æ: 'ae', œ: 'oe', ß: 'ss', đ: 'd', ð: 'd', þ: 'th'
};

/** Pure 32-bit FNV-1a hash (runs identically in Cloudflare Workers, Vitest, and Node CLI). */
function fnv1a32(input: string, seed = 0x811c9dc5): number {
  let h = seed >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

export function deterministicLeadPin(seed: string): string {
  const num = (fnv1a32(`pin:${seed}`) % 9000) + 1000;
  return String(num);
}

export function deterministicLeadMagicToken(seed: string): string {
  const h1 = fnv1a32(`m1:${seed}`, 0x811c9dc5).toString(16).padStart(8, '0');
  const h2 = fnv1a32(`m2:${seed}`, 0x9e3779b9).toString(16).padStart(8, '0');
  const h3 = fnv1a32(`m3:${seed}`, 0x85ebca6b).toString(16).padStart(8, '0');
  return `oc-${(h1 + h2 + h3).slice(0, 17)}`;
}

/**
 * Deterministic ASCII slugifier (`slugify(name + '-' + city)`).
 * Transliterates Cyrillic (Ukraine) and strips Latin diacritics (Brazil, Mexico, Romania, Francophone Africa)
 * so routes match `/c/:slug` (`[a-z0-9-]+`).
 */
export function slugifyLead(text: string): string {
  const lower = String(text || '').toLowerCase();
  let transliterated = '';
  for (let i = 0; i < lower.length; i++) {
    const ch = lower[i];
    if (Object.prototype.hasOwnProperty.call(CYRILLIC_MAP, ch)) {
      transliterated += CYRILLIC_MAP[ch];
    } else if (Object.prototype.hasOwnProperty.call(LATIN_LIGATURES, ch)) {
      transliterated += LATIN_LIGATURES[ch];
    } else {
      transliterated += ch;
    }
  }
  return transliterated
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
    .replace(/-+$/g, '');
}

export function normalizeCountryInfo(rawCountry: string): { alpha2?: string; country: string } {
  const trimmed = String(rawCountry || '').trim();
  if (!trimmed) return { alpha2: undefined, country: '' };

  let a2 = countryToAlpha2(trimmed);
  if (!a2) {
    const asciiKey = slugifyLead(trimmed).replace(/-/g, ' ');
    a2 = EXTRA_COUNTRY_TO_A2[asciiKey] || (asciiKey ? countryToAlpha2(asciiKey) : undefined);
  }
  if (!a2 && /україн/i.test(trimmed)) a2 = 'UA';

  if (!a2) {
    return { alpha2: undefined, country: trimmed.slice(0, 40) };
  }

  const canonical =
    CANONICAL_COUNTRY_OVERRIDES[a2] || OFFICIAL_NAME_BY_A2.get(a2) || trimmed;
  return { alpha2: a2, country: canonical };
}

export interface SafeWorldwideCountry {
  a2: string;
  country: string;
}

let SAFE_WORLDWIDE_CACHE: readonly SafeWorldwideCountry[] | null = null;

/**
 * Returns all safe worldwide countries from `src/data/our-father.json`
 * (excluding Tier-1 extreme persecution-risk countries), sorted alphabetically by canonical English name.
 */
export function listSafeWorldwideCountries(): readonly SafeWorldwideCountry[] {
  if (SAFE_WORLDWIDE_CACHE) return SAFE_WORLDWIDE_CACHE;
  const seen = new Set<string>();
  const out: SafeWorldwideCountry[] = [];
  for (const entry of SHARED_COUNTRIES) {
    const a2 = String(entry.a2 || '').toUpperCase();
    if (!a2 || seen.has(a2) || EXTREME_RESTRICTED_COUNTRIES.has(a2)) continue;
    seen.add(a2);
    const country = CANONICAL_COUNTRY_OVERRIDES[a2] || entry.name;
    out.push({ a2, country });
  }
  out.sort((a, b) => a.country.localeCompare(b.country, 'en'));
  SAFE_WORLDWIDE_CACHE = out;
  return out;
}

export function getCountryDefaults(countryOrAlpha2: string): CountryDefaults {
  const { alpha2, country } = normalizeCountryInfo(countryOrAlpha2);
  if (alpha2 && COUNTRY_DEFAULTS_BY_A2[alpha2]) {
    return COUNTRY_DEFAULTS_BY_A2[alpha2];
  }
  const ofContent = getOurFather(alpha2 || country);
  const greeting = GREETING_BY_PRAYER_LANG[ofContent.prayer.id] || 'Welcome Home';
  const regional = getRegionalGivingDefault(alpha2 || country);
  return {
    currency_code: regional.currencyCode || 'USD',
    mobile_money_label: regional.methodLabel || 'Mobile Money',
    local_greeting: greeting
  };
}

/** RFC 4180 CSV parser supporting quoted fields, escaped `""`, multiline quotes, and UTF-8 BOM. */
export function parseCsvRows(csvText: string): Array<Record<string, string>> {
  const src = String(csvText || '').replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && src[i + 1] === '\n') i++;
      row.push(field);
      field = '';
      if (row.length > 1 || (row.length === 1 && row[0].trim() !== '')) {
        rows.push(row);
      }
      row = [];
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.length > 1 || (row.length === 1 && row[0].trim() !== '')) {
      rows.push(row);
    }
  }

  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim());
  const out: Array<Record<string, string>> = [];
  for (let r = 1; r < rows.length; r++) {
    const vals = rows[r];
    const obj: Record<string, string> = {};
    for (let c = 0; c < headers.length; c++) {
      const key = headers[c];
      if (!key) continue;
      obj[key] = (vals[c] ?? '').trim();
    }
    out.push(obj);
  }
  return out;
}

function unwrapGeoJsonFeature(item: unknown): Record<string, unknown> | null {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return null;
  const rec = item as Record<string, unknown>;
  if (rec.type === 'Feature' && rec.properties && typeof rec.properties === 'object') {
    const props = { ...(rec.properties as Record<string, unknown>) };
    if (rec.id !== undefined && props.id === undefined) props.id = rec.id;
    return props;
  }
  return rec;
}

/** Parses `.csv`, `.json` (array / wrapper / GeoJSON FeatureCollection), or `.ndjson`/`.jsonl`. */
export function parseLeadRecords(
  content: string,
  format?: 'csv' | 'json' | 'ndjson' | 'jsonl'
): Array<Record<string, unknown>> {
  const trimmed = String(content || '').replace(/^\uFEFF/, '').trim();
  if (!trimmed) return [];

  const detected =
    format ||
    (trimmed.startsWith('[')
      ? 'json'
      : trimmed.startsWith('{')
        ? trimmed.includes('\n{')
          ? 'ndjson'
          : 'json'
        : 'csv');

  if (detected === 'csv') {
    return parseCsvRows(trimmed);
  }

  if (detected === 'ndjson' || detected === 'jsonl') {
    const out: Array<Record<string, unknown>> = [];
    for (const line of trimmed.split(/\r?\n/)) {
      const clean = line.trim();
      if (!clean) continue;
      const parsed = unwrapGeoJsonFeature(JSON.parse(clean));
      if (parsed) out.push(parsed);
    }
    return out;
  }

  // Try standard JSON first; if multi-line NDJSON was passed with format='json' fallback cleanly
  try {
    const parsed = JSON.parse(trimmed) as unknown;
    if (Array.isArray(parsed)) {
      return parsed.map(unwrapGeoJsonFeature).filter((x): x is Record<string, unknown> => x !== null);
    }
    if (parsed && typeof parsed === 'object') {
      const obj = parsed as Record<string, unknown>;
      for (const listKey of ['leads', 'records', 'churches', 'features', 'items']) {
        if (Array.isArray(obj[listKey])) {
          return (obj[listKey] as unknown[])
            .map(unwrapGeoJsonFeature)
            .filter((x): x is Record<string, unknown> => x !== null);
        }
      }
      const single = unwrapGeoJsonFeature(obj);
      return single ? [single] : [];
    }
    return [];
  } catch {
    return parseLeadRecords(trimmed, 'ndjson');
  }
}

function extractFirstString(val: unknown): string {
  if (val === null || val === undefined) return '';
  if (Array.isArray(val)) {
    for (const item of val) {
      const s = extractFirstString(item);
      if (s) return s;
    }
    return '';
  }
  if (typeof val === 'object') {
    const o = val as Record<string, unknown>;
    return extractFirstString(o.primary ?? o.value ?? o.freeform ?? o.url ?? '');
  }
  const str = String(val).trim();
  if (!str) return '';
  if (str.startsWith('[') && str.endsWith(']')) {
    try {
      const arr = JSON.parse(str);
      if (Array.isArray(arr)) return extractFirstString(arr);
    } catch {
      // treat as plain string
    }
  }
  return str;
}

const EMPTY_WEBSITE_TOKENS = new Set(['', '[]', '{}', 'null', 'none', 'n/a', 'na', 'no', 'false', '0', '-']);

/**
 * Returns `true` if a lead record already has a website (or `website_status !== 'NO_WEBSITE'` when present).
 */
export function leadHasExistingWebsite(raw: Record<string, unknown>): boolean {
  const statusRaw = extractFirstString(raw.website_status);
  if (statusRaw && statusRaw.toUpperCase() !== 'NO_WEBSITE') {
    return true;
  }

  const hasWebFlag = raw.has_website;
  if (
    hasWebFlag === true ||
    (typeof hasWebFlag === 'string' && /^(true|1|yes)$/i.test(hasWebFlag.trim()))
  ) {
    return true;
  }

  const candidates = [
    raw.website,
    raw.websites,
    raw['contact:website'],
    raw.contact_website,
    raw.existing_url,
    raw.url,
    raw.homepage
  ];
  for (const cand of candidates) {
    const val = extractFirstString(cand);
    if (val && !EMPTY_WEBSITE_TOKENS.has(val.toLowerCase())) {
      return true;
    }
  }
  return false;
}

function chooseTemplate(denomination: string, name: string): TemplateId {
  const d = `${denomination} ${name}`.toLowerCase();
  if (
    /catholic|cat[oó]lic|parish|paroisse|par[oó]quia|orthodox|ortodox|anglican|ack\b|lutheran|adventist|\bsda\b|presbyterian|methodist|reformed/.test(
      d
    )
  ) {
    return 'classic-sanctuary';
  }
  if (
    /pentecost|assembl|winners|deliverance|miracle|charismat|redeemed|rccg|full gospel|evang[eé]lic|revival|apostolic/.test(
      d
    )
  ) {
    return 'modern-worship';
  }
  return 'warm-community';
}

function cleanPhoneField(rawVal: unknown): string {
  const first = extractFirstString(rawVal).split(/[;|,]/)[0]?.trim() || '';
  if (!first || EMPTY_WEBSITE_TOKENS.has(first.toLowerCase())) return '';
  const digits = first.replace(/\D/g, '');
  if (digits.length < 6) return '';
  return first.replace(/[\r\n\t]+/g, ' ').slice(0, 32);
}

function cleanEmailField(rawVal: unknown): string {
  const first = extractFirstString(rawVal).split(/[;|,\s]/)[0]?.trim() || '';
  if (!first || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(first)) return '';
  return first.slice(0, 100);
}

function extractAddressFields(raw: Record<string, unknown>): {
  countryRaw: string;
  cityRaw: string;
  areaRaw: string;
} {
  let addrObj: Record<string, unknown> | undefined;
  if (Array.isArray(raw.addresses) && raw.addresses[0] && typeof raw.addresses[0] === 'object') {
    addrObj = raw.addresses[0] as Record<string, unknown>;
  } else if (raw.addresses && typeof raw.addresses === 'object' && !Array.isArray(raw.addresses)) {
    addrObj = raw.addresses as Record<string, unknown>;
  } else if (typeof raw.addresses === 'string' && raw.addresses.trim().startsWith('[')) {
    try {
      const parsed = JSON.parse(raw.addresses);
      if (Array.isArray(parsed) && parsed[0] && typeof parsed[0] === 'object') {
        addrObj = parsed[0] as Record<string, unknown>;
      }
    } catch {
      // ignore malformed JSON
    }
  }

  const countryRaw =
    extractFirstString(
      raw.country ??
        raw.country_code ??
        raw.country_alpha2 ??
        raw.iso_country ??
        raw['addr:country'] ??
        addrObj?.country
    ) || '';

  const cityRaw =
    extractFirstString(
      raw.city ??
        raw.locality ??
        raw.town ??
        raw.municipality ??
        raw['addr:city'] ??
        addrObj?.locality ??
        raw.region ??
        addrObj?.region
    ) || '';

  const areaRaw =
    extractFirstString(
      raw.address ??
        raw.area ??
        raw.street ??
        raw.street_address ??
        raw.freeform ??
        raw['addr:full'] ??
        raw['addr:street'] ??
        addrObj?.freeform ??
        raw.neighbourhood ??
        raw.suburb
    ) || '';

  return { countryRaw, cityRaw, areaRaw };
}

export interface PreparedChurchLead {
  slug: string;
  name: string;
  denomination: string;
  country: string;
  country_alpha2: string;
  persecution_tier: PersecutionTier;
  our_father_lang: string;
  city: string;
  area: string;
  directions: string;
  phone: string;
  whatsapp: string;
  email: string;
  template: TemplateId;
  welcome_text: string;
  announcement: string;
  services_json: string;
  ministries_json: string;
  local_greeting: string;
  currency_code: string;
  mobile_money_label: string;
  verse_text: string;
  verse_ref: string;
  google_review_url: string;
  status: 'draft';
  pastor_pin: string;
  magic_token: string;
  short_code: number;
  outreach_stage: 'ready';
  source_note: string;
}

export interface SqlBatchFile {
  filename: string;
  statement_count: number;
  sql: string;
}

export interface LeadImportSummary {
  generated_at: string;
  total_raw_records: number;
  total_leads: number;
  skipped_has_website: number;
  skipped_restricted: number;
  skipped_restricted_by_country: Record<string, number>;
  skipped_invalid: number;
  counts_by_country: Record<string, number>;
  counts_by_alpha2: Record<string, number>;
  counts_by_our_father_lang: Record<string, number>;
  with_verified_phone: number;
  with_verified_email: number;
  with_social_url?: number;
  tier1_reachable?: number;
  sql_batches: Array<{ filename: string; statement_count: number }>;
}

export interface LeadImportOptions {
  allowRestricted?: boolean;
  batchSize?: number;
  shortCodeBase?: number;
  defaultCountry?: string;
  existingSlugs?: Iterable<string>;
  generatedAt?: string;
  skipSql?: boolean;
}

export interface LeadImportResult {
  leads: PreparedChurchLead[];
  summary: LeadImportSummary;
  batches: SqlBatchFile[];
}

function sqlLiteral(value: string | number): string {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? String(Math.trunc(value)) : '0';
  }
  const cleaned = String(value ?? '')
    .replace(/\u0000/g, '')
    .replace(/[\r\n]+/g, ' ')
    .trim();
  return `'${cleaned.replace(/'/g, "''")}'`;
}

export function buildChurchInsertSql(lead: PreparedChurchLead): string {
  const cols =
    'slug, name, denomination, country, city, area, directions, phone, whatsapp, template, welcome_text, announcement, services_json, ministries_json, local_greeting, currency_code, mobile_money_label, verse_text, verse_ref, google_review_url, status, pastor_pin, magic_token, short_code, outreach_stage, source_note';
  const vals = [
    sqlLiteral(lead.slug),
    sqlLiteral(lead.name),
    sqlLiteral(lead.denomination),
    sqlLiteral(lead.country),
    sqlLiteral(lead.city),
    sqlLiteral(lead.area),
    sqlLiteral(lead.directions),
    sqlLiteral(lead.phone),
    sqlLiteral(lead.whatsapp),
    sqlLiteral(lead.template),
    sqlLiteral(lead.welcome_text),
    sqlLiteral(lead.announcement),
    sqlLiteral(lead.services_json),
    sqlLiteral(lead.ministries_json),
    sqlLiteral(lead.local_greeting),
    sqlLiteral(lead.currency_code),
    sqlLiteral(lead.mobile_money_label),
    sqlLiteral(lead.verse_text),
    sqlLiteral(lead.verse_ref),
    sqlLiteral(lead.google_review_url),
    sqlLiteral(lead.status),
    sqlLiteral(lead.pastor_pin),
    sqlLiteral(lead.magic_token),
    sqlLiteral(lead.short_code),
    sqlLiteral(lead.outreach_stage),
    sqlLiteral(lead.source_note)
  ].join(', ');
  return `INSERT OR IGNORE INTO churches (${cols}) VALUES (${vals});`;
}

export function buildLeadSqlBatches(
  leads: readonly PreparedChurchLead[],
  batchSize = 250
): SqlBatchFile[] {
  const size = Math.max(1, Math.trunc(batchSize) || 250);
  const batches: SqlBatchFile[] = [];
  for (let i = 0; i < leads.length; i += size) {
    const slice = leads.slice(i, i + size);
    const batchNum = String(batches.length + 1).padStart(4, '0');
    const filename = `batch-${batchNum}.sql`;
    const header = `-- OpenChurch Worldwide Lead Import (${filename}: ${slice.length} idempotent draft records)\n`;
    const sql = header + slice.map(buildChurchInsertSql).join('\n') + '\n';
    batches.push({
      filename,
      statement_count: slice.length,
      sql
    });
  }
  return batches;
}

/**
 * Pure Worldwide Colab Overture Maps + Geofabrik OSM lead normalization, safety filtering,
 * deterministic slug deduplication, summary aggregation, and D1 SQL batch builder.
 */
export function importWorldwideLeads(
  rawRecords: readonly Record<string, unknown>[],
  options?: LeadImportOptions
): LeadImportResult {
  const allowRestricted = Boolean(options?.allowRestricted);
  const batchSize = Math.max(1, Math.trunc(options?.batchSize || 250));
  const shortCodeBase = Math.max(0, Math.trunc(options?.shortCodeBase || 0));
  const usedSlugs = new Set<string>(options?.existingSlugs || []);

  let skippedHasWebsite = 0;
  let skippedRestricted = 0;
  let skippedInvalid = 0;
  let withVerifiedPhone = 0;
  let withVerifiedEmail = 0;
  let withSocialUrl = 0;
  let tier1Reachable = 0;

  const skippedRestrictedByCountry: Record<string, number> = {};
  const countsByCountry: Record<string, number> = {};
  const countsByAlpha2: Record<string, number> = {};
  const countsByOurFatherLang: Record<string, number> = {};
  const leads: PreparedChurchLead[] = [];

  for (let i = 0; i < rawRecords.length; i++) {
    const raw = rawRecords[i];
    if (!raw || typeof raw !== 'object') {
      skippedInvalid++;
      continue;
    }

    const name = extractFirstString(
      raw.name ?? raw.primary_name ?? raw.church_name ?? raw.names ?? raw.title
    )
      .replace(/[\r\n\t]+/g, ' ')
      .trim()
      .slice(0, 100);

    if (!name || /^(unnamed|unknown|null)$/i.test(name)) {
      skippedInvalid++;
      continue;
    }

    if (leadHasExistingWebsite(raw)) {
      skippedHasWebsite++;
      continue;
    }

    const { countryRaw, cityRaw, areaRaw } = extractAddressFields(raw);
    const effectiveCountryRaw = countryRaw || options?.defaultCountry || '';
    const { alpha2, country } = normalizeCountryInfo(effectiveCountryRaw);
    if (!country) {
      skippedInvalid++;
      continue;
    }

    if (shouldSkipRestrictedImport(alpha2 || country, { allowRestricted })) {
      skippedRestricted++;
      skippedRestrictedByCountry[country] = (skippedRestrictedByCountry[country] || 0) + 1;
      continue;
    }

    const city = (cityRaw || country).replace(/[\r\n\t]+/g, ' ').trim().slice(0, 50);
    const baseSlug =
      slugifyLead(`${name}-${city}`) ||
      `church-${fnv1a32(`${name}:${city}:${country}:${i}`).toString(16).padStart(8, '0')}`;

    let slug = baseSlug;
    let suffix = 2;
    while (usedSlugs.has(slug)) {
      const prefix = baseSlug.slice(0, Math.max(1, 47 - String(suffix).length));
      slug = `${prefix}-${suffix++}`;
    }
    usedSlugs.add(slug);

    const rawDenom = extractFirstString(
      raw.denomination ?? raw.religion_denomination ?? raw.subtype ?? raw.category ?? raw.categories
    )
      .replace(/_/g, ' ')
      .replace(/[\r\n\t]+/g, ' ')
      .trim();
    const denomination = (
      rawDenom && !/^(place of worship|christian place of worship|church|christian|religious organization)$/i.test(rawDenom)
        ? rawDenom
        : 'Community Church'
    ).slice(0, 60);

    const phone = cleanPhoneField(
      raw.phone ?? raw.phones ?? raw['contact:phone'] ?? raw.telephone ?? raw.mobile ?? raw.whatsapp
    );
    const whatsapp = cleanPhoneField(raw.whatsapp) || phone;
    const email = cleanEmailField(raw.email ?? raw.emails ?? raw['contact:email']);
    const socialUrl = extractFirstString(raw.social_url ?? raw.facebook ?? raw.socials).trim();
    const reachTier = extractFirstString(raw.tier).toUpperCase();

    if (phone) withVerifiedPhone++;
    if (email) withVerifiedEmail++;
    if (socialUrl) withSocialUrl++;
    if (reachTier === 'TIER_1_REACHABLE' || phone || email || socialUrl) tier1Reachable++;

    const tier = getPersecutionTier(alpha2 || country);
    const cleanArea = (areaRaw && areaRaw !== `${city}, ${country}` ? areaRaw : '')
      .replace(/[\r\n\t]+/g, ' ')
      .trim()
      .slice(0, 120);
    const directions = cleanArea;
    const googleMapsUrl = extractFirstString(
      raw.google_maps_search_url ?? raw.google_review_url
    ).slice(0, 300);

    const defaults = getCountryDefaults(alpha2 || country);
    const ofContent = getOurFather(alpha2 || country);
    const ourFatherLang = ofContent.prayer.id;
    const template = chooseTemplate(denomination, name);

    const srcType = extractFirstString(raw.source).toUpperCase();
    const srcId = extractFirstString(raw.osm_id ?? raw.overture_id ?? raw.gers_id ?? raw.id);
    const sourceParts: string[] = [];
    if (srcType) sourceParts.push(srcType);
    else if (raw.osm_id) sourceParts.push('OSM');
    else if (raw.overture_id || raw.gers_id) sourceParts.push('OVERTURE');
    else sourceParts.push('COLAB');
    if (srcId) sourceParts.push(srcId);
    if (alpha2) sourceParts.push(`[${alpha2}]`);
    if (socialUrl) sourceParts.push(socialUrl);
    const sourceNote = sourceParts.join(' ').slice(0, 180);

    // Every imported lead stays strictly in hidden `draft` status (`noindex, nofollow`).
    const safeStatus = resolveSafeImportStatus(alpha2 || country, 'draft') as 'draft';

    const prepared: PreparedChurchLead = {
      slug,
      name,
      denomination,
      country,
      country_alpha2: alpha2 || '',
      persecution_tier: tier,
      our_father_lang: ourFatherLang,
      city,
      area: cleanArea,
      directions,
      phone,
      whatsapp,
      email,
      template,
      welcome_text: '',
      announcement: '',
      services_json: '[]',
      ministries_json: '[]',
      local_greeting: defaults.local_greeting,
      currency_code: defaults.currency_code,
      mobile_money_label: defaults.mobile_money_label,
      verse_text: '',
      verse_ref: '',
      google_review_url: googleMapsUrl,
      status: safeStatus,
      pastor_pin: deterministicLeadPin(slug),
      magic_token: deterministicLeadMagicToken(slug),
      short_code: shortCodeBase > 0 ? shortCodeBase + leads.length : 0,
      outreach_stage: 'ready',
      source_note: sourceNote
    };

    leads.push(prepared);
    countsByCountry[country] = (countsByCountry[country] || 0) + 1;
    if (alpha2) countsByAlpha2[alpha2] = (countsByAlpha2[alpha2] || 0) + 1;
    countsByOurFatherLang[ourFatherLang] = (countsByOurFatherLang[ourFatherLang] || 0) + 1;
  }

  const batches = options?.skipSql ? [] : buildLeadSqlBatches(leads, batchSize);
  const batchMeta = options?.skipSql
    ? Array.from({ length: Math.ceil(leads.length / batchSize) }, (_, idx) => ({
        filename: `batch-${String(idx + 1).padStart(4, '0')}.sql`,
        statement_count: Math.min(batchSize, leads.length - idx * batchSize)
      }))
    : batches.map((b) => ({
        filename: b.filename,
        statement_count: b.statement_count
      }));
  const summary: LeadImportSummary = {
    generated_at: options?.generatedAt || new Date().toISOString(),
    total_raw_records: rawRecords.length,
    total_leads: leads.length,
    skipped_has_website: skippedHasWebsite,
    skipped_restricted: skippedRestricted,
    skipped_restricted_by_country: skippedRestrictedByCountry,
    skipped_invalid: skippedInvalid,
    counts_by_country: countsByCountry,
    counts_by_alpha2: countsByAlpha2,
    counts_by_our_father_lang: countsByOurFatherLang,
    with_verified_phone: withVerifiedPhone,
    with_verified_email: withVerifiedEmail,
    with_social_url: withSocialUrl,
    tier1_reachable: tier1Reachable,
    sql_batches: batchMeta
  };

  return { leads, summary, batches };
}
