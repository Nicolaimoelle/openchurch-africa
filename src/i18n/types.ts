import type { EN_MESSAGES } from './en';

/**
 * Honesty rule (shared with the Pater Noster app):
 * Machine-drafted catalogs stay `'needs-review'` and inactive in production
 * until checked by Nicolai or a trusted native speaker.
 */
export type ReviewStatus = 'needs-review' | 'reviewed';

export type TextDirection = 'ltr' | 'rtl';

export type TranslationVars = Record<string, string | number>;

export type MessageKey = keyof typeof EN_MESSAGES;

export type MessageCatalog = Record<MessageKey, string>;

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
