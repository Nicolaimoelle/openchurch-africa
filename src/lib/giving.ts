/**
 * Worldwide 251-Country Regional Giving & Currency Resolver (`src/lib/giving.ts`).
 *
 * Maps every country in `src/data/our-father.json` (via `countryToAlpha2`) to
 * authentic local currencies, direct giving method labels, UPI deep links (`upi://pay`),
 * and Banco Central do Brasil EMVCo Static PIX payloads — with zero database schema
 * changes and zero platform fees or payment intermediation.
 */
import type { ChurchRecord } from '../types';
import { resolveLocale, t, type MessageKey, type PreviewOptions } from '../i18n';
import { countryToAlpha2 } from './our-father';

export type GivingScheme = 'mpesa' | 'pix' | 'upi' | 'momo' | 'iban' | 'bank' | 'generic';

export interface RegionalGivingProfile {
  currencyCode: string;
  methodLabel: string;
  primaryFieldKey: MessageKey;
  accountFieldKey: MessageKey;
  scheme: GivingScheme;
}

export interface ResolvedChurchGiving {
  countryAlpha2?: string;
  currencyCode: string;
  methodLabel: string;
  primaryLabel: string;
  accountLabel: string;
  scheme: GivingScheme;
  isCustomizedCurrency: boolean;
  isCustomizedMethod: boolean;
  /** Non-empty `upi://pay?pa=<id>&pn=<name>&cu=INR` when `mpesa_paybill` is a valid UPI VPA on an Indian/UPI church. */
  upiUri: string;
  /** Non-empty BCB EMVCo Static PIX BR Code (`000201...6304XXXX`) when Brazil/PIX church has a PIX key. */
  pixPayload: string;
  qrTitleKey: MessageKey;
  qrHintKey: MessageKey;
}

const p = (
  currencyCode: string,
  methodLabel: string,
  primaryFieldKey: MessageKey,
  accountFieldKey: MessageKey,
  scheme: GivingScheme
): RegionalGivingProfile => ({
  currencyCode,
  methodLabel,
  primaryFieldKey,
  accountFieldKey,
  scheme
});

const EURO_IBAN = p('EUR', 'IBAN', 'giving.field.iban', 'giving.field.recipientRef', 'iban');
const XOF_MOMO = p('XOF', 'Orange Money / Wave', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo');
const XAF_MOMO = p('XAF', 'Orange Money / Wave', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo');
const XCD_BANK = p('XCD', 'Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank');
const USD_BANK = p('USD', 'Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank');
const GBP_BANK = p('GBP', 'Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank');
const AUD_BANK = p('AUD', 'PayID / Bank Transfer', 'giving.field.handleOrNumber', 'giving.field.bankRef', 'bank');
const NZD_BANK = p('NZD', 'Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank');
const DKK_MP = p('DKK', 'MobilePay', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo');
const NOK_VIPPS = p('NOK', 'Vipps / Kontonummer', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo');
const CHF_TWINT = p('CHF', 'TWINT / IBAN', 'giving.field.ibanPhone', 'giving.field.recipientRef', 'iban');
const XPF_BANK = p('XPF', 'Bank Transfer', 'giving.field.iban', 'giving.field.recipientRef', 'iban');

const KENYA_DEFAULT = p('KES', 'M-Pesa', 'giving.field.paybillTill', 'giving.field.account', 'mpesa');
const WORLD_FALLBACK = p('USD', 'Bank / Mobile Transfer', 'giving.field.accountNumber', 'giving.field.accountRef', 'generic');

/**
 * Complete 251-country map covering every ISO 3166-1 alpha-2 entry in `our-father.json`
 * (plus `'EU'` regional alias).
 */
const REGIONAL_PROFILES: Record<string, RegionalGivingProfile> = {
  // East Africa & Horn of Africa
  KE: KENYA_DEFAULT,
  TZ: p('TZS', 'M-Pesa / Mixx', 'giving.field.mobileNumber', 'giving.field.accountRef', 'mpesa'),
  UG: p('UGX', 'MTN MoMo / Airtel', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  RW: p('RWF', 'MTN MoMo / Airtel', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  BI: p('BIF', 'EcoCash / Lumicash', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  ET: p('ETB', 'telebirr / CBE Birr', 'giving.field.mobileNumber', 'giving.field.recipientRef', 'momo'),
  ER: p('ERN', 'Bank / Direct Giving', 'giving.field.accountNumber', 'giving.field.accountRef', 'bank'),
  DJ: p('DJF', 'Waafi / D-Money', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  SO: p('USD', 'EVC Plus / Zaad', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  SS: p('SSP', 'm-Gurush / MoMo', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  SD: p('SDG', 'Bankak / Transfer', 'giving.field.accountNumber', 'giving.field.accountRef', 'bank'),

  // West Africa (Anglophone, Lusophone & Francophone UEMOA)
  GH: p('GHS', 'MTN MoMo', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  NG: p('NGN', 'Bank Transfer / OPay', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  LR: p('USD', 'MTN MoMo / Orange Money', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  SL: p('SLE', 'Orange Money / Afrimoney', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  GM: p('GMD', 'Wave / QMoney', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  CV: p('CVE', 'Bank Transfer', 'giving.field.iban', 'giving.field.accountRef', 'iban'),
  CI: XOF_MOMO,
  SN: XOF_MOMO,
  BF: XOF_MOMO,
  BJ: XOF_MOMO,
  ML: XOF_MOMO,
  NE: XOF_MOMO,
  TG: XOF_MOMO,
  GW: XOF_MOMO,
  GN: p('GNF', 'Orange Money / MTN MoMo', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  MR: p('MRU', 'Bankily / Masrvi', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),

  // Central Africa
  CD: p('USD', 'M-Pesa / Orange Money', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  CM: XAF_MOMO,
  CG: XAF_MOMO,
  GA: XAF_MOMO,
  TD: XAF_MOMO,
  CF: XAF_MOMO,
  GQ: XAF_MOMO,
  AO: p('AOA', 'Multicaixa / IBAN', 'giving.field.iban', 'giving.field.accountRef', 'iban'),
  ST: p('STN', 'Bank Transfer', 'giving.field.accountNumber', 'giving.field.accountRef', 'bank'),

  // Southern Africa & Indian Ocean
  ZA: p('ZAR', 'EFT / SnapScan', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  ZM: p('ZMW', 'Airtel / MTN MoMo', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  ZW: p('USD', 'EcoCash / InnBucks', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  MW: p('MWK', 'Airtel Money / TNM Mpamba', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  MZ: p('MZN', 'M-Pesa / e-Mola', 'giving.field.mobileNumber', 'giving.field.accountRef', 'mpesa'),
  BW: p('BWP', 'Orange Money / EFT', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  NA: p('NAD', 'EFT / PayToday', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  LS: p('LSL', 'M-Pesa / EcoCash', 'giving.field.mobileNumber', 'giving.field.accountRef', 'mpesa'),
  SZ: p('SZL', 'MTN MoMo / EFT', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  MG: p('MGA', 'MVola / Orange Money', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  MU: p('MUR', 'Juice / Blink', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  SC: p('SCR', 'Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  KM: p('KMF', 'MVola / Huri Money', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),

  // North Africa
  EG: p('EGP', 'InstaPay / Vodafone Cash', 'giving.field.handleOrNumber', 'giving.field.accountRef', 'momo'),
  MA: p('MAD', 'IBAN / Bank Transfer', 'giving.field.iban', 'giving.field.recipientRef', 'iban'),
  EH: p('MAD', 'IBAN / Bank Transfer', 'giving.field.iban', 'giving.field.recipientRef', 'iban'),
  DZ: p('DZD', 'CCP / BaridiMob', 'giving.field.accountNumber', 'giving.field.recipientRef', 'bank'),
  TN: p('TND', 'IBAN / D17', 'giving.field.iban', 'giving.field.recipientRef', 'iban'),
  LY: p('LYD', 'Bank Transfer', 'giving.field.accountNumber', 'giving.field.accountRef', 'bank'),

  // Latin America & Caribbean (Colab Track A)
  BR: p('BRL', 'PIX', 'giving.field.pixKey', 'giving.field.recipientRef', 'pix'),
  MX: p('MXN', 'SPEI / CLABE', 'giving.field.clabe', 'giving.field.bankRef', 'bank'),
  CO: p('COP', 'Nequi / Daviplata', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  PE: p('PEN', 'Yape / Plin', 'giving.field.mobileNumber', 'giving.field.recipientRef', 'momo'),
  AR: p('ARS', 'Mercado Pago / CBU', 'giving.field.handleOrNumber', 'giving.field.recipientRef', 'bank'),
  CL: p('CLP', 'Transferencia / CuentaRUT', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  BO: p('BOB', 'QR Simple / Transferencia', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  PY: p('PYG', 'Alias / Transferencia', 'giving.field.handleOrNumber', 'giving.field.bankRef', 'bank'),
  UY: p('UYU', 'Transferencia Bancaria', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  VE: p('VES', 'Pago Móvil', 'giving.field.mobileNumber', 'giving.field.bankRef', 'momo'),
  EC: p('USD', 'Transferencia Bancaria', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  SV: p('USD', 'Transferencia Bancaria', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  PA: p('USD', 'Yappy / Transferencia', 'giving.field.mobileNumber', 'giving.field.bankRef', 'momo'),
  CR: p('CRC', 'SINPE Móvil', 'giving.field.mobileNumber', 'giving.field.recipientRef', 'momo'),
  GT: p('GTQ', 'Transferencia Bancaria', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  HN: p('HNL', 'Transferencia / Tigo Money', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  NI: p('NIO', 'Transferencia Bancaria', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  DO: p('DOP', 'Transferencia Bancaria', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  CU: p('CUP', 'Transferencia', 'giving.field.accountNumber', 'giving.field.recipientRef', 'bank'),
  HT: p('HTG', 'MonCash / Natcash', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  PR: p('USD', 'ATH Móvil / Zelle', 'giving.field.handleOrNumber', 'giving.field.memoRef', 'momo'),
  JM: p('JMD', 'Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  TT: p('TTD', 'Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  BB: p('BBD', 'Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  BS: p('BSD', 'Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  BZ: p('BZD', 'Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  GY: p('GYD', 'MMG / Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  SR: p('SRD', 'Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  KY: p('KYD', 'Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  BM: p('BMD', 'Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  AW: p('AWG', 'Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  CW: p('ANG', 'Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  SX: p('ANG', 'Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  AG: XCD_BANK,
  AI: XCD_BANK,
  DM: XCD_BANK,
  GD: XCD_BANK,
  KN: XCD_BANK,
  LC: XCD_BANK,
  MS: XCD_BANK,
  VC: XCD_BANK,
  VG: USD_BANK,
  VI: USD_BANK,
  TC: USD_BANK,
  BQ: USD_BANK,

  // South, Southeast & East Asia (Colab Track A & B)
  IN: p('INR', 'UPI', 'giving.field.upiId', 'giving.field.accountRef', 'upi'),
  PH: p('PHP', 'GCash / Maya', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  ID: p('IDR', 'QRIS / Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  SG: p('SGD', 'PayNow', 'giving.field.handleOrNumber', 'giving.field.accountRef', 'momo'),
  MY: p('MYR', 'DuitNow / Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  TH: p('THB', 'PromptPay', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  VN: p('VND', 'VietQR / Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  KH: p('USD', 'KHQR / ABA Pay', 'giving.field.accountNumber', 'giving.field.accountRef', 'bank'),
  MM: p('MMK', 'KBZPay / WavePay', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  LA: p('LAK', 'BCEL One / Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  BN: p('BND', 'Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  TL: USD_BANK,
  PK: p('PKR', 'Easypaisa / JazzCash', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  BD: p('BDT', 'bKash / Nagad', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  LK: p('LKR', 'LANKAQR / Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  NP: p('NPR', 'Fonepay / eSewa', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  BT: p('BTN', 'mBoB / Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  MV: p('MVR', 'Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  AF: p('AFN', 'Direct Giving', 'giving.field.accountNumber', 'giving.field.accountRef', 'generic'),
  JP: p('JPY', 'Bank Transfer / PayPay', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  KR: p('KRW', 'Bank Transfer / KakaoPay', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  KP: p('KPW', 'Direct Giving', 'giving.field.accountNumber', 'giving.field.accountRef', 'generic'),
  TW: p('TWD', 'Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  HK: p('HKD', 'FPS / PayMe', 'giving.field.handleOrNumber', 'giving.field.accountRef', 'momo'),
  MO: p('MOP', 'Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  CN: p('CNY', 'Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  MN: p('MNT', 'QPay / Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  KZ: p('KZT', 'Kaspi / Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  UZ: p('UZS', 'Click / Payme', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  KG: p('KGS', 'MBANK / ELQR', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  TJ: p('TJS', 'Alif / DCity', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  TM: p('TMT', 'Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),

  // Oceania & Pacific
  AU: AUD_BANK,
  CX: AUD_BANK,
  CC: AUD_BANK,
  NF: AUD_BANK,
  HM: AUD_BANK,
  KI: AUD_BANK,
  NR: AUD_BANK,
  TV: AUD_BANK,
  NZ: NZD_BANK,
  CK: NZD_BANK,
  NU: NZD_BANK,
  PN: NZD_BANK,
  TK: NZD_BANK,
  PG: p('PGK', 'Bank Transfer / CellMoni', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  FJ: p('FJD', 'M-PAiSA / Bank Transfer', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  SB: p('SBD', 'Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  VU: p('VUV', 'Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  WS: p('WST', 'M-Tala / Bank Transfer', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  TO: p('TOP', 'Bank Transfer', 'giving.field.accountNumber', 'giving.field.bankRef', 'bank'),
  PF: XPF_BANK,
  NC: XPF_BANK,
  WF: XPF_BANK,
  AS: USD_BANK,
  GU: USD_BANK,
  MP: USD_BANK,
  UM: USD_BANK,
  FM: USD_BANK,
  MH: USD_BANK,
  PW: USD_BANK,
  IO: USD_BANK,
  AQ: USD_BANK,

  // Europe (Colab Track B: Ukraine, Romania, Nordics, UK, Eurozone & Eastern Europe)
  UA: p('UAH', 'IBAN / Monobank', 'giving.field.ibanCard', 'giving.field.recipientRef', 'iban'),
  RO: p('RON', 'IBAN / BT Pay', 'giving.field.ibanPhone', 'giving.field.recipientRef', 'iban'),
  DK: DKK_MP,
  FO: DKK_MP,
  GL: DKK_MP,
  SE: p('SEK', 'Swish / Bankgiro', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  NO: NOK_VIPPS,
  SJ: NOK_VIPPS,
  BV: NOK_VIPPS,
  CH: CHF_TWINT,
  LI: CHF_TWINT,
  PL: p('PLN', 'BLIK / IBAN', 'giving.field.ibanPhone', 'giving.field.recipientRef', 'iban'),
  CZ: p('CZK', 'IBAN / QR Platba', 'giving.field.iban', 'giving.field.recipientRef', 'iban'),
  HU: p('HUF', 'IBAN / Bank Transfer', 'giving.field.iban', 'giving.field.recipientRef', 'iban'),
  BG: p('BGN', 'IBAN / Bank Transfer', 'giving.field.iban', 'giving.field.recipientRef', 'iban'),
  IS: p('ISK', 'IBAN / Bank Transfer', 'giving.field.iban', 'giving.field.recipientRef', 'iban'),
  GB: GBP_BANK,
  IM: GBP_BANK,
  JE: GBP_BANK,
  GG: GBP_BANK,
  GI: GBP_BANK,
  FK: GBP_BANK,
  SH: GBP_BANK,
  GS: GBP_BANK,
  EU: EURO_IBAN,
  AT: EURO_IBAN,
  BE: EURO_IBAN,
  CY: EURO_IBAN,
  DE: EURO_IBAN,
  EE: EURO_IBAN,
  ES: EURO_IBAN,
  FI: EURO_IBAN,
  AX: EURO_IBAN,
  FR: EURO_IBAN,
  GF: EURO_IBAN,
  GP: EURO_IBAN,
  MQ: EURO_IBAN,
  YT: EURO_IBAN,
  RE: EURO_IBAN,
  BL: EURO_IBAN,
  MF: EURO_IBAN,
  PM: EURO_IBAN,
  TF: EURO_IBAN,
  GR: EURO_IBAN,
  HR: EURO_IBAN,
  IE: EURO_IBAN,
  IT: EURO_IBAN,
  LT: EURO_IBAN,
  LU: EURO_IBAN,
  LV: EURO_IBAN,
  MC: EURO_IBAN,
  ME: EURO_IBAN,
  MT: EURO_IBAN,
  NL: EURO_IBAN,
  PT: EURO_IBAN,
  SI: EURO_IBAN,
  SK: EURO_IBAN,
  SM: EURO_IBAN,
  VA: EURO_IBAN,
  AD: EURO_IBAN,
  XK: EURO_IBAN,
  AL: p('ALL', 'IBAN / Bank Transfer', 'giving.field.iban', 'giving.field.recipientRef', 'iban'),
  BA: p('BAM', 'IBAN / Bank Transfer', 'giving.field.iban', 'giving.field.recipientRef', 'iban'),
  BY: p('BYN', 'IBAN / Bank Transfer', 'giving.field.iban', 'giving.field.recipientRef', 'iban'),
  GE: p('GEL', 'IBAN / Bank Transfer', 'giving.field.iban', 'giving.field.recipientRef', 'iban'),
  MD: p('MDL', 'IBAN / MIA', 'giving.field.iban', 'giving.field.recipientRef', 'iban'),
  MK: p('MKD', 'IBAN / Bank Transfer', 'giving.field.iban', 'giving.field.recipientRef', 'iban'),
  RS: p('RSD', 'IBAN / IPS QR', 'giving.field.iban', 'giving.field.recipientRef', 'iban'),
  RU: p('RUB', 'SBP / Bank Transfer', 'giving.field.accountNumber', 'giving.field.recipientRef', 'bank'),
  TR: p('TRY', 'IBAN / FAST', 'giving.field.iban', 'giving.field.recipientRef', 'iban'),
  AM: p('AMD', 'Idram / Bank Transfer', 'giving.field.accountNumber', 'giving.field.recipientRef', 'bank'),
  AZ: p('AZN', 'IBAN / Bank Transfer', 'giving.field.iban', 'giving.field.recipientRef', 'iban'),

  // Middle East
  IL: p('ILS', 'Bit / Bank Transfer', 'giving.field.handleOrNumber', 'giving.field.accountRef', 'momo'),
  PS: p('ILS', 'IBAN / PalPay', 'giving.field.iban', 'giving.field.recipientRef', 'iban'),
  JO: p('JOD', 'CliQ / IBAN', 'giving.field.iban', 'giving.field.recipientRef', 'iban'),
  LB: p('USD', 'Whish Money / Transfer', 'giving.field.mobileNumber', 'giving.field.recipientRef', 'momo'),
  IQ: p('IQD', 'ZainCash / Qi Card', 'giving.field.mobileNumber', 'giving.field.accountRef', 'momo'),
  SA: p('SAR', 'IBAN / STC Pay', 'giving.field.iban', 'giving.field.recipientRef', 'iban'),
  AE: p('AED', 'IBAN / Bank Transfer', 'giving.field.iban', 'giving.field.recipientRef', 'iban'),
  QA: p('QAR', 'IBAN / Fawran', 'giving.field.iban', 'giving.field.recipientRef', 'iban'),
  KW: p('KWD', 'Wamd / IBAN', 'giving.field.iban', 'giving.field.recipientRef', 'iban'),
  BH: p('BHD', 'BenefitPay / IBAN', 'giving.field.iban', 'giving.field.recipientRef', 'iban'),
  OM: p('OMR', 'Thawani / IBAN', 'giving.field.iban', 'giving.field.recipientRef', 'iban'),
  YE: p('YER', 'Direct Giving', 'giving.field.accountNumber', 'giving.field.accountRef', 'generic'),
  SY: p('SYP', 'Direct Giving', 'giving.field.accountNumber', 'giving.field.accountRef', 'generic'),
  IR: p('IRR', 'Direct Giving', 'giving.field.accountNumber', 'giving.field.accountRef', 'generic'),

  // North America
  US: p('USD', 'Zelle / Giving', 'giving.field.handleOrNumber', 'giving.field.memoRef', 'generic'),
  CA: p('CAD', 'Interac e-Transfer', 'giving.field.handleOrNumber', 'giving.field.memoRef', 'generic')
};

const EXTRA_REGION_ALIASES: Record<string, string> = {
  eu: 'EU',
  europe: 'EU',
  'european union': 'EU',
  eurozone: 'EU'
};

export function getRegionalGivingDefault(country: string): RegionalGivingProfile & { countryAlpha2?: string } {
  const trimmed = String(country || '').trim();
  if (!trimmed) return { ...KENYA_DEFAULT, countryAlpha2: 'KE' };
  const aliasA2 = EXTRA_REGION_ALIASES[trimmed.toLowerCase()];
  const a2 = aliasA2 || countryToAlpha2(trimmed);
  const profile = (a2 && REGIONAL_PROFILES[a2]) || WORLD_FALLBACK;
  return { ...profile, countryAlpha2: a2 };
}

/**
 * Validates an NPCI UPI Virtual Payment Address (`handle@psp`, e.g. `gracechurch@okaxis` or `church@bank`).
 * PSP handles in UPI never contain dots, avoiding false matches on regular web email addresses (`info@church.org`).
 */
export function isValidUpiVpa(value: string): boolean {
  const v = String(value || '').trim();
  return /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9]{1,63}$/.test(v);
}

/**
 * Builds an NPCI-compliant `upi://pay` deep link (`pa=<id>&pn=<name>&cu=INR`).
 * Preserves literal `@` in `pa` for maximum compatibility across GPay, PhonePe, Paytm, and BHIM.
 */
export function buildUpiPayUri(vpa: string, payeeName: string, currencyCode = 'INR'): string {
  const cleanVpa = String(vpa || '').trim();
  if (!isValidUpiVpa(cleanVpa)) return '';
  const cleanName = encodeURIComponent(String(payeeName || 'Church').trim().slice(0, 80) || 'Church');
  const cleanCu = /^[A-Z]{3}$/.test(String(currencyCode || '').trim().toUpperCase())
    ? String(currencyCode).trim().toUpperCase()
    : 'INR';
  return `upi://pay?pa=${cleanVpa}&pn=${cleanName}&cu=${cleanCu}`;
}

/**
 * Computes CRC-16/CCITT-FALSE (`poly = 0x1021`, `init = 0xFFFF`, `xorOut = 0x0000`)
 * required by EMV® QRCPS-MPM and Banco Central do Brasil Static PIX ("BR Code").
 */
export function crc16CcittFalse(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= (payload.charCodeAt(i) & 0xff) << 8;
    for (let b = 0; b < 8; b++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function toAsciiField(value: string, maxLen: number, fallback: string): string {
  const cleaned = String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
  return cleaned || fallback;
}

export function normalizePixKey(raw: string): string {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  if (trimmed.includes('@')) return trimmed.toLowerCase();
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmed)) {
    return trimmed.toLowerCase();
  }
  if (trimmed.startsWith('+')) {
    const digits = trimmed.replace(/\D/g, '');
    return digits ? `+${digits}` : trimmed;
  }
  if (/^[\d.\s/-]+$/.test(trimmed)) {
    const digits = trimmed.replace(/\D/g, '');
    if (digits.length === 11 || digits.length === 14) return digits;
    if (digits.length >= 10) return digits;
  }
  return trimmed;
}

/**
 * Generates an official Banco Central do Brasil EMVCo Static PIX BR Code ("Pix Copia e Cola").
 */
export function buildPixStaticPayload(params: {
  pixKey: string;
  merchantName: string;
  merchantCity: string;
}): string {
  const key = normalizePixKey(params.pixKey);
  if (!key || key.length > 77) return '';
  const tlv = (id: string, val: string) => `${id}${String(val.length).padStart(2, '0')}${val}`;
  const mai = tlv('00', 'br.gov.bcb.pix') + tlv('01', key);
  const name = toAsciiField(params.merchantName, 25, 'IGREJA');
  const city = toAsciiField(params.merchantCity, 15, 'BRASIL');
  const base =
    tlv('00', '01') +
    tlv('26', mai) +
    tlv('52', '0000') +
    tlv('53', '986') +
    tlv('58', 'BR') +
    tlv('59', name) +
    tlv('60', city) +
    tlv('62', tlv('05', '***')) +
    '6304';
  return base + crc16CcittFalse(base);
}

/**
 * Formats a church project or giving amount cleanly via `Intl.NumberFormat`
 * (normalizing non-breaking spaces to standard ASCII `' '` for consistent display).
 */
export function formatGivingAmount(
  amount: number,
  currencyCode: string,
  locale = 'en',
  countryAlpha2?: string
): string {
  const num = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  const isInt = Math.abs(num - Math.round(num)) < 1e-6;
  const cleanCurrency = /^[A-Z]{3}$/.test(String(currencyCode || '').trim().toUpperCase())
    ? String(currencyCode).trim().toUpperCase()
    : 'KES';
  const baseLocale = String(locale || 'en').trim() || 'en';
  const fmtLocale = baseLocale === 'en' && countryAlpha2 === 'IN' && cleanCurrency === 'INR' ? 'en-IN' : baseLocale;

  try {
    return new Intl.NumberFormat(fmtLocale, {
      style: 'currency',
      currency: cleanCurrency,
      minimumFractionDigits: isInt ? 0 : undefined,
      maximumFractionDigits: isInt ? 0 : 2
    })
      .format(num)
      .replace(/[\u00a0\u202f]+/g, ' ')
      .trim();
  } catch {
    return `${cleanCurrency} ${Math.round(num).toLocaleString('en-US')}`;
  }
}

export type GivingChurchInput = Pick<
  ChurchRecord,
  'country' | 'name' | 'city' | 'slug' | 'currency_code' | 'mobile_money_label' | 'mpesa_paybill' | 'mpesa_account'
>;

/**
 * Resolves a church's regional currency, payment method label, field labels, UPI deep link, and PIX QR payload.
 *
 * Backwards-compatibility invariant:
 * - When `church.country` is Kenya (or blank), saved `currency_code` / `mobile_money_label` are preserved 100% (defaulting to `KES` / `M-Pesa`).
 * - On non-Kenyan churches, if `currency_code` or `mobile_money_label` is unset OR still sitting at the untouched SQLite Kenya default (`KES` / `M-Pesa`),
 *   it upgrades automatically to that nation's regional default; any explicit pastor customization is preserved 100%.
 */
export function resolveChurchGiving(
  church: GivingChurchInput,
  locale = 'en',
  opts?: PreviewOptions
): ResolvedChurchGiving {
  const loc = resolveLocale(locale, opts);
  const regional = getRegionalGivingDefault(church.country);
  const isKenya = regional.countryAlpha2 === 'KE';

  const savedCurrency = String(church.currency_code || '').trim().toUpperCase();
  const hasValidSavedCurrency = /^[A-Z]{3}$/.test(savedCurrency);
  const isCustomizedCurrency = hasValidSavedCurrency && (isKenya || savedCurrency !== 'KES');
  const currencyCode = isCustomizedCurrency ? savedCurrency : regional.currencyCode;

  const savedMethod = String(church.mobile_money_label || '').trim();
  const isKenyaTemplateMethod = /^m-?pesa$/i.test(savedMethod);
  const isCustomizedMethod = Boolean(savedMethod) && (isKenya || !isKenyaTemplateMethod);
  const methodLabel = isCustomizedMethod ? savedMethod : regional.methodLabel;

  // Detect effective scheme when pastor customized the method label (e.g. custom "UPI" or "PIX")
  let scheme: GivingScheme = regional.scheme;
  if (isCustomizedMethod) {
    if (/\bpix\b/i.test(methodLabel)) scheme = 'pix';
    else if (/\bupi\b/i.test(methodLabel)) scheme = 'upi';
    else if (/\biban\b/i.test(methodLabel)) scheme = 'iban';
  }

  let primaryFieldKey = regional.primaryFieldKey;
  if (isCustomizedMethod && scheme !== regional.scheme) {
    if (scheme === 'pix') primaryFieldKey = 'giving.field.pixKey';
    else if (scheme === 'upi') primaryFieldKey = 'giving.field.upiId';
    else if (scheme === 'iban') primaryFieldKey = 'giving.field.iban';
    else primaryFieldKey = 'giving.paybillLabel';
  }

  const primaryLabel = t(loc, primaryFieldKey, { method: methodLabel }, opts);
  const accountLabel = t(loc, regional.accountFieldKey, { method: methodLabel }, opts);

  const paybill = String(church.mpesa_paybill || '').trim();
  const upiUri =
    paybill && (scheme === 'upi' || (regional.countryAlpha2 === 'IN' && isValidUpiVpa(paybill)))
      ? buildUpiPayUri(paybill, church.name, currencyCode)
      : '';

  const pixPayload =
    paybill && scheme === 'pix'
      ? buildPixStaticPayload({
          pixKey: paybill,
          merchantName: church.name,
          merchantCity: church.city || 'BRASIL'
        })
      : '';

  const qrTitleKey: MessageKey = upiUri
    ? 'giving.qrTitleUpi'
    : pixPayload
      ? 'giving.qrTitlePix'
      : 'giving.qrTitle';
  const qrHintKey: MessageKey = upiUri
    ? 'giving.qrHintUpi'
    : pixPayload
      ? 'giving.qrHintPix'
      : 'giving.qrHint';

  return {
    countryAlpha2: regional.countryAlpha2,
    currencyCode,
    methodLabel,
    primaryLabel,
    accountLabel,
    scheme,
    isCustomizedCurrency,
    isCustomizedMethod,
    upiUri,
    pixPayload,
    qrTitleKey,
    qrHintKey
  };
}

/**
 * Builds the exact payload encoded into `GET /c/:slug/giving-qr.svg`:
 * 1. `upi://pay?...` when the church has a valid UPI VPA
 * 2. Official BCB EMVCo Static PIX BR Code (or raw PIX key fallback) for Brazil / PIX churches
 * 3. Canonical church giving anchor `${origin}/c/${slug}#giving` (or text summary if no origin)
 */
export function buildGivingQrPayload(church: GivingChurchInput, origin = ''): string {
  const giving = resolveChurchGiving(church);
  const paybill = String(church.mpesa_paybill || '').trim();
  if (giving.upiUri) return giving.upiUri;
  if (giving.pixPayload) return giving.pixPayload;
  if (giving.scheme === 'pix' && paybill) return paybill;
  const cleanOrigin = String(origin || '').trim().replace(/\/+$/, '');
  if (cleanOrigin) return `${cleanOrigin}/c/${church.slug}#giving`;
  if (paybill) {
    const acc = String(church.mpesa_account || '').trim();
    return `${giving.methodLabel}: ${paybill}${acc ? ` (${acc})` : ''}`;
  }
  return `/c/${church.slug}#giving`;
}
