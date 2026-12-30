import type { ChurchRecord } from '../types';
import { countryToAlpha2 } from './our-father';

/**
 * Open Doors World Watch List (2026) Persecution-Risk Safety Gate.
 *
 * A public church website with street directions, a Google Maps pin, and a pastor's phone number
 * is a blessing in open countries — and a grave physical danger in closed or high-persecution regions.
 *
 * Tier 1 (`EXTREME_RESTRICTED_COUNTRIES`):
 *   Closed or extreme state/militant restriction countries where automated lead imports MUST skip
 *   records by default (unless `--allow-restricted` is explicitly passed), and any unapproved
 *   `status = 'draft'` page automatically redacts street addresses, Google Maps links, and phone
 *   numbers from public visitors while enforcing `noindex, nofollow`.
 *
 * Tier 2 (`PROTECTED_DRAFT_COUNTRIES`):
 *   Remaining World Watch List Top-50 high-persecution countries (e.g. Nigeria, where southern/central
 *   congregations actively want websites while northern states face severe violence, or India, China,
 *   Pakistan, Sudan, Myanmar, Egypt, Ethiopia, DR Congo, Mexico, Colombia). Leads may be prepared
 *   only as hidden `status = 'draft'` (`noindex, nofollow`) and are NEVER auto-published until the
 *   pastor personally claims and approves the site.
 */

/** Tier 1 — Extreme / closed countries skipped by default in automated imports. */
export const EXTREME_RESTRICTED_COUNTRIES: ReadonlySet<string> = new Set([
  'KP', // North Korea
  'SO', // Somalia
  'YE', // Yemen
  'LY', // Libya
  'ER', // Eritrea
  'AF', // Afghanistan
  'IR', // Iran
  'SA', // Saudi Arabia
  'MV', // Maldives
  'MR', // Mauritania
  'TM'  // Turkmenistan
]);

/** Tier 2 — Other Open Doors WWL Top-50 countries: strictly `draft` (`noindex, nofollow`) until pastor-approved. */
export const PROTECTED_DRAFT_COUNTRIES: ReadonlySet<string> = new Set([
  'SD', // Sudan
  'NG', // Nigeria
  'PK', // Pakistan
  'IN', // India
  'MM', // Myanmar
  'SY', // Syria
  'IQ', // Iraq
  'CN', // China
  'ML', // Mali
  'DZ', // Algeria
  'BF', // Burkina Faso
  'LA', // Laos
  'CU', // Cuba
  'NE', // Niger
  'CF', // Central African Republic
  'NI', // Nicaragua
  'OM', // Oman
  'ET', // Ethiopia
  'TN', // Tunisia
  'CD', // Democratic Republic of the Congo
  'BT', // Bhutan
  'MX', // Mexico
  'EG', // Egypt
  'MZ', // Mozambique
  'QA', // Qatar
  'UZ', // Uzbekistan
  'KM', // Comoros
  'CM', // Cameroon
  'VN', // Vietnam
  'TJ', // Tajikistan
  'CO', // Colombia
  'KZ', // Kazakhstan
  'TR', // Türkiye
  'KG', // Kyrgyzstan
  'BD', // Bangladesh
  'MA', // Morocco
  'BN', // Brunei
  'JO', // Jordan
  'DJ', // Djibouti
  'BH', // Bahrain
  'KW', // Kuwait
  'NP', // Nepal
  'LK'  // Sri Lanka
]);

/** Union of Tier 1 and Tier 2 high-persecution countries (Open Doors WWL coverage). */
export const HIGH_PERSECUTION_COUNTRIES: ReadonlySet<string> = new Set([
  ...EXTREME_RESTRICTED_COUNTRIES,
  ...PROTECTED_DRAFT_COUNTRIES
]);

const EXTRA_SAFETY_COUNTRY_ALIASES: Record<string, string> = {
  dprk: 'KP',
  'korea democratic peoples republic of': 'KP',
  'democratic peoples republic of korea': 'KP',
  'korea north': 'KP',
  'iran islamic republic of': 'IR',
  'lao pdr': 'LA',
  'syrian arab republic': 'SY',
  'russian federation': 'RU',
  'congo the democratic republic of the': 'CD',
  'democratic republic of the congo': 'CD'
};

function resolveSafetyAlpha2(country: string): string | undefined {
  const direct = countryToAlpha2(country);
  if (direct) return direct;
  const normalized = String(country || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  return EXTRA_SAFETY_COUNTRY_ALIASES[normalized];
}

export type PersecutionTier = 'tier1-restricted' | 'tier2-protected' | 'standard';

export function getPersecutionTier(country: string): PersecutionTier {
  const a2 = resolveSafetyAlpha2(country);
  if (!a2) return 'standard';
  if (EXTREME_RESTRICTED_COUNTRIES.has(a2)) return 'tier1-restricted';
  if (PROTECTED_DRAFT_COUNTRIES.has(a2)) return 'tier2-protected';
  return 'standard';
}

export function isExtremeRestrictedCountry(country: string): boolean {
  return getPersecutionTier(country) === 'tier1-restricted';
}

export function isProtectedDraftCountry(country: string): boolean {
  return getPersecutionTier(country) === 'tier2-protected';
}

export function isHighPersecutionCountry(country: string): boolean {
  return getPersecutionTier(country) !== 'standard';
}

export function shouldSkipRestrictedImport(
  country: string,
  options?: { allowRestricted?: boolean }
): boolean {
  if (options?.allowRestricted) return false;
  return isExtremeRestrictedCountry(country);
}

/**
 * Automated imports NEVER auto-publish Tier-1 or Tier-2 churches; they always stay `'draft'`
 * (`noindex, nofollow`) until personally claimed and approved by the pastor.
 */
export function resolveSafeImportStatus(
  country: string,
  requestedStatus: 'draft' | 'live' = 'draft'
): 'draft' | 'live' {
  if (isHighPersecutionCountry(country)) return 'draft';
  return requestedStatus;
}

/**
 * Returns `true` when an unapproved (`status !== 'live'`) church in a Tier-1 restricted country
 * must have exact street directions, Google Maps pin links, and raw phone numbers redacted from
 * unauthenticated public visitors.
 */
export function isProtectedLocationHidden(
  church: Pick<ChurchRecord, 'country' | 'status'>
): boolean {
  if (church.status === 'live') return false;
  return isExtremeRestrictedCountry(church.country);
}
