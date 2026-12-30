import type { EN_MESSAGES } from './en';

/**
 * Honesty rule (shared with the Pater Noster app):
 * Machine-drafted catalogs stay `'needs-review'` and inactive in normal public traffic
 * until checked by Nicolai or a trusted native speaker.
 * Reviewers can preview `'needs-review'` catalogs explicitly with `?lang=<code>&preview=1`.
 */
export type ReviewStatus = 'needs-review' | 'reviewed';

export type TextDirection = 'ltr' | 'rtl';

export type TranslationVars = Record<string, string | number>;

export type MessageKey = keyof typeof EN_MESSAGES;

export type MessageCatalog = Record<MessageKey, string>;

/** Compile-checked complete UI string catalog matching every key in `en.ts`. */
export type Catalog = MessageCatalog;

export interface ResolveLocaleOptions {
  fallback?: string | null;
  allowPreview?: boolean;
}

export const PREVIEW_NOTICE_TEXT = 'Translation preview — awaiting native-speaker review';

/** Base prefix of any message key that defines an `.other` plural form (e.g. `'ourFather.prayed'`). */
export type PluralBaseKey = {
  [K in MessageKey]: K extends `${infer Base}.other` ? Base : never;
}[MessageKey];

export interface LocaleBundle {
  code: string;
  endonym: string;
  englishName: string;
  dir: TextDirection;
  review: ReviewStatus;
  messages: MessageCatalog;
}

/** Partial or complete catalog fixture used for testing fallback & unreviewed locale gating. */
export interface DraftLocaleBundle {
  code: string;
  endonym: string;
  englishName: string;
  dir: TextDirection;
  review: ReviewStatus;
  messages: Partial<MessageCatalog>;
}
