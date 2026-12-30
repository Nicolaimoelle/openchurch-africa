import { da, DA_MESSAGES } from './da';
import { de, DE_MESSAGES } from './de';
import { en, EN_MESSAGES } from './en';
import { es, ES_MESSAGES } from './es';
import { fr, FR_MESSAGES } from './fr';
import { id, ID_MESSAGES } from './id';
import { it, IT_MESSAGES } from './it';
import { pt, PT_MESSAGES } from './pt';
import { ro, RO_MESSAGES } from './ro';
import { sw, SW_MESSAGES } from './sw';
import { tl, TL_MESSAGES } from './tl';
import {
  PREVIEW_NOTICE_TEXT,
  type Catalog,
  type DraftLocaleBundle,
  type LocaleBundle,
  type MessageCatalog,
  type MessageKey,
  type PluralBaseKey,
  type ResolveLocaleOptions,
  type ReviewStatus,
  type TextDirection,
  type TranslationVars
} from './types';
import { uk, UK_MESSAGES } from './uk';

export {
  da,
  DA_MESSAGES,
  de,
  DE_MESSAGES,
  en,
  EN_MESSAGES,
  es,
  ES_MESSAGES,
  fr,
  FR_MESSAGES,
  id,
  ID_MESSAGES,
  it,
  IT_MESSAGES,
  PREVIEW_NOTICE_TEXT,
  pt,
  PT_MESSAGES,
  ro,
  RO_MESSAGES,
  sw,
  SW_MESSAGES,
  tl,
  TL_MESSAGES,
  uk,
  UK_MESSAGES
};
export type {
  Catalog,
  DraftLocaleBundle,
  LocaleBundle,
  MessageCatalog,
  MessageKey,
  PluralBaseKey,
  ResolveLocaleOptions,
  ReviewStatus,
  TextDirection,
  TranslationVars
};

export const WAVE1_BUNDLES: readonly LocaleBundle[] = [en, fr, pt, es, sw];
export const WAVE2_BUNDLES: readonly LocaleBundle[] = [da, tl, de, it, ro, uk, id];
export const ALL_BUNDLES: readonly LocaleBundle[] = [...WAVE1_BUNDLES, ...WAVE2_BUNDLES];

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

export function isPreviewUrl(url: URL): boolean {
  const p = url.searchParams.get('preview');
  return p === '1' || p === 'true';
}

export interface PreviewOptions {
  allowPreview?: boolean;
}

export interface WordCatalog {
  /** Active reviewed locale codes enabled for normal public traffic. */
  activeLocales(): string[];
  /** All registered locale codes (including `'needs-review'` preview drafts). */
  availableLocales(): string[];
  /**
   * Normalizes a locale tag (or `?lang=`) to an active reviewed locale code
   * (or `'needs-review'` draft when `{ allowPreview: true }` is passed), falling back to `'en'`.
   */
  resolveLocale(
    raw?: string | null,
    fallbackOrOptions?: string | null | ResolveLocaleOptions
  ): string;
  /**
   * Reads `?lang=` (and `?preview=1` opt-in) from a request URL (or optional church locale),
   * falling back cleanly to `'en'`.
   */
  resolveLocaleFromUrl(url: URL, churchLocale?: string | null): string;
  /** Returns metadata (`code`, `dir`, `endonym`, `review`) for the resolved locale. */
  getBundle(locale?: string | null, options?: PreviewOptions): DraftLocaleBundle;
  /** Looks up a message key with `{var}` interpolation and automatic English fallback. */
  t(
    locale: string | null | undefined,
    key: MessageKey,
    vars?: TranslationVars,
    options?: PreviewOptions
  ): string;
  /** Formats a count-dependent phrase via `Intl.PluralRules` with `{n}` and English fallback. */
  tp(
    locale: string | null | undefined,
    baseKey: PluralBaseKey,
    count: number,
    vars?: TranslationVars,
    options?: PreviewOptions
  ): string;
}

/**
 * Builds an immutable word catalog. Only bundles marked `review: 'reviewed'` become active
 * in normal public traffic; `'needs-review'` drafts remain gated off unless `{ allowPreview: true }`
 * (e.g. `?lang=es&preview=1`) is explicitly passed.
 */
export function createCatalog(bundles: readonly (LocaleBundle | DraftLocaleBundle)[]): WordCatalog {
  const active = new Map<string, DraftLocaleBundle>();
  const all = new Map<string, DraftLocaleBundle>();
  active.set('en', en);
  all.set('en', en);

  for (const b of bundles) {
    const code = normalizeTag(b.code);
    if (!code) continue;
    all.set(code, b);
    if (b.review === 'reviewed') {
      active.set(code, b);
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

  const resolveSingle = (
    raw: string | null | undefined,
    pool: Map<string, DraftLocaleBundle>
  ): string | undefined => {
    const tag = normalizeTag(raw);
    if (!tag) return undefined;
    if (pool.has(tag)) return tag;
    const primary = tag.split('-')[0];
    if (primary && pool.has(primary)) return primary;
    return undefined;
  };

  const resolveLocale = (
    raw?: string | null,
    fallbackOrOptions?: string | null | ResolveLocaleOptions
  ): string => {
    const isObj = typeof fallbackOrOptions === 'object' && fallbackOrOptions !== null;
    const fallback = isObj ? fallbackOrOptions.fallback : fallbackOrOptions;
    const allowPreview = isObj ? Boolean(fallbackOrOptions.allowPreview) : false;
    const pool = allowPreview ? all : active;
    return resolveSingle(raw, pool) || resolveSingle(fallback, pool) || 'en';
  };

  const resolveLocaleFromUrl = (url: URL, churchLocale?: string | null): string =>
    resolveLocale(url.searchParams.get('lang'), {
      fallback: churchLocale,
      allowPreview: isPreviewUrl(url)
    });

  const getBundle = (locale?: string | null, options?: PreviewOptions): DraftLocaleBundle => {
    const allowPreview = Boolean(options?.allowPreview);
    const pool = allowPreview ? all : active;
    return pool.get(resolveLocale(locale, { allowPreview })) || en;
  };

  const t = (
    locale: string | null | undefined,
    key: MessageKey,
    vars?: TranslationVars,
    options?: PreviewOptions
  ): string => {
    const bundle = getBundle(locale, options);
    const raw = bundle.messages[key];
    const template = typeof raw === 'string' && raw.length > 0 ? raw : EN_MESSAGES[key];
    return interpolate(template, vars);
  };

  const tp = (
    locale: string | null | undefined,
    baseKey: PluralBaseKey,
    count: number,
    vars?: TranslationVars,
    options?: PreviewOptions
  ): string => {
    const allowPreview = Boolean(options?.allowPreview);
    const code = resolveLocale(locale, { allowPreview });
    const pool = allowPreview ? all : active;
    const bundle = pool.get(code) || en;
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
    availableLocales: () => Array.from(all.keys()),
    resolveLocale,
    resolveLocaleFromUrl,
    getBundle,
    t,
    tp
  };
}

/**
 * Production catalog: registers all 12 Wave-1 + Wave-2 bundles
 * (`en`, `fr`, `pt`, `es`, `sw`, `da`, `tl`, `de`, `it`, `ro`, `uk`, `id`).
 * Only `'reviewed'` locales (`'en'`) are active in normal traffic; `'needs-review'` drafts
 * unlock exclusively with `{ allowPreview: true }` (`?lang=<code>&preview=1`).
 */
export const catalog = createCatalog(ALL_BUNDLES);

export const activeLocales = catalog.activeLocales;
export const availableLocales = catalog.availableLocales;
export const resolveLocale = catalog.resolveLocale;
export const resolveLocaleFromUrl = catalog.resolveLocaleFromUrl;
export const getLocaleBundle = catalog.getBundle;
export const t = catalog.t;
export const tp = catalog.tp;
