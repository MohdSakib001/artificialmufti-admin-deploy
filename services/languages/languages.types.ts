/**
 * A supported app locale. `code` is the identity everywhere — it is the RN app's
 * i18n filename (src/i18n/locales/<code>.json) and the key per-language
 * notification copy will be stored under.
 */
export interface AppLanguage {
  code: string;
  english_name: string;
  native_name: string;
  is_rtl: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface CreateLanguagePayload {
  code: string;
  english_name: string;
  native_name: string;
  is_rtl?: boolean;
  is_active?: boolean;
  sort_order?: number;
}

/**
 * `code` is absent on purpose — it is the primary key and the key translations are
 * written against, so the backend rejects renames. Delete and re-add instead.
 */
export interface UpdateLanguagePayload {
  english_name?: string;
  native_name?: string;
  is_rtl?: boolean;
  is_active?: boolean;
  sort_order?: number;
}

export interface DeleteLanguageResult {
  code: string;
}

/**
 * MUST match FALLBACK_LANGUAGE_CODE in the backend's admin-languages.service.ts.
 * Every untranslated string resolves to it, which is why the UI hides its
 * deactivate and delete controls — the API rejects both regardless.
 */
export const FALLBACK_LANGUAGE_CODE = "en";
