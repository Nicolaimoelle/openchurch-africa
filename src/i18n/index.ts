import { en, EN_MESSAGES } from './en';
import type {
  DraftLocaleBundle,
  LocaleBundle,
  MessageKey,
  PluralBaseKey,
  TranslationVars
} from './types';

export { en, EN_MESSAGES };
export type {
  DraftLocaleBundle,
  LocaleBundle,
  MessageCatalog,
  MessageKey,
  PluralBaseKey,
  ReviewStatus,
  TextDirection,
  TranslationVars
} from './types';

function interpolate(template: string, vars?: TranslationVars): string {
  if (!vars) return template;
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, key: string) =>
    Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : match
  );
}

function normalizeTag(raw?: string | null): string {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/_/g, '-');
}

export interface WordCatalog {
  /** Active reviewed locale codes enabled for visitors. */
  activeLocales(): string[];
  /** Normalizes a locale tag (or `?lang=`) to an active reviewed locale code, falling back to `'en'`. */
  resolveLocale(raw?: string | null, fallback?: string | null): string;
  /** Reads `?lang=` from a request URL (or optional church locale), falling back cleanly to `'en'`. */
  resolveLocaleFromUrl(url: URL, churchLocale?: string | null): string;
  /** Returns metadata (`code`, `dir`, `endonym`, `review`) for the resolved locale. */
  getBundle(locale?: string | null): DraftLocaleBundle;
  /** Looks up a message key with `{var}` interpolation and automatic English fallback. */
  t(locale: string | null | undefined, key: MessageKey, vars?: TranslationVars): string;
  /** Formats a count-dependent phrase via `Intl.PluralRules` with `{n}` and English fallback. */
  tp(
    locale: string | null | undefined,
    baseKey: PluralBaseKey,
    count: number,
    vars?: TranslationVars
  ): string;
}

/**
 * Builds an immutable word catalog. Only bundles marked `review: 'reviewed'` become active;
 * `'needs-review'` drafts remain gated off and fall back cleanly to `'en'`.
 */
export function createCatalog(bundles: readonly (LocaleBundle | DraftLocaleBundle)[]): WordCatalog {
  const active = new Map<string, DraftLocaleBundle>();
  active.set('en', en);
  for (const b of bundles) {
    if (b.review === 'reviewed') {
      active.set(normalizeTag(b.code), b);
    }
  }

  const pluralCache = new Map<string, Intl.PluralRules>();
  const getPluralRules = (code: string): Intl.PluralRules => {
    let rules = pluralCache.get(code);
    if (!rules) {
      try {
        rules = new Intl.PluralRules(code);
      } catch {
        rules = new Intl.PluralRules('en');
      }
      pluralCache.set(code, rules);
    }
    return rules;
  };

  const resolveSingle = (raw?: string | null): string | undefined => {
    const tag = normalizeTag(raw);
    if (!tag) return undefined;
    if (active.has(tag)) return tag;
    const primary = tag.split('-')[0];
    if (primary && active.has(primary)) return primary;
    return undefined;
  };

  const resolveLocale = (raw?: string | null, fallback?: string | null): string =>
    resolveSingle(raw) || resolveSingle(fallback) || 'en';

  const resolveLocaleFromUrl = (url: URL, churchLocale?: string | null): string =>
    resolveLocale(url.searchParams.get('lang'), churchLocale);

  const getBundle = (locale?: string | null): DraftLocaleBundle =>
    active.get(resolveLocale(locale)) || en;

  const t = (locale: string | null | undefined, key: MessageKey, vars?: TranslationVars): string => {
    const bundle = getBundle(locale);
    const raw = bundle.messages[key];
    const template = typeof raw === 'string' && raw.length > 0 ? raw : EN_MESSAGES[key];
    return interpolate(template, vars);
  };

  const tp = (
    locale: string | null | undefined,
    baseKey: PluralBaseKey,
    count: number,
    vars?: TranslationVars
  ): string => {
    const code = resolveLocale(locale);
    const bundle = active.get(code) || en;
    const num = Math.max(0, Number.isFinite(Number(count)) ? Number(count) : 0);
    let formattedN: string;
    try {
      formattedN = num.toLocaleString(code);
    } catch {
      formattedN = num.toLocaleString('en-US');
    }
    const mergedVars: TranslationVars = { n: formattedN, ...(vars || {}) };

    const lookup = (messages: Partial<Record<MessageKey, string>>, suffix: string): string | undefined => {
      const val = messages[`${baseKey}.${suffix}` as MessageKey];
      return typeof val === 'string' && val.length > 0 ? val : undefined;
    };

    if (num === 0) {
      const zeroMsg = lookup(bundle.messages, 'zero') ?? (bundle === en ? undefined : lookup(EN_MESSAGES, 'zero'));
      if (zeroMsg !== undefined) {
        // Only use English .zero fallback if the active bundle did not provide its own plural rule override for 0
        const bundleZeroRule = lookup(bundle.messages, getPluralRules(code).select(0));
        if (lookup(bundle.messages, 'zero') !== undefined || !bundleZeroRule) {
          return interpolate(zeroMsg, mergedVars);
        }
      }
    }

    const rule = getPluralRules(code).select(num);
    const localized = lookup(bundle.messages, rule) ?? lookup(bundle.messages, 'other');
    if (localized !== undefined) {
      return interpolate(localized, mergedVars);
    }

    const enRule = getPluralRules('en').select(num);
    const fallbackTemplate = lookup(EN_MESSAGES, enRule) ?? lookup(EN_MESSAGES, 'other') ?? '';
    return interpolate(fallbackTemplate, mergedVars);
  };

  return {
    activeLocales: () => Array.from(active.keys()),
    resolveLocale,
    resolveLocaleFromUrl,
    getBundle,
    t,
    tp
  };
}

/** Production catalog — strictly reviewed locales only (`'en'`). */
export const catalog = createCatalog([en]);

export const activeLocales = catalog.activeLocales;
export const resolveLocale = catalog.resolveLocale;
export const resolveLocaleFromUrl = catalog.resolveLocaleFromUrl;
export const getLocaleBundle = catalog.getBundle;
export const t = catalog.t;
export const tp = catalog.tp;
