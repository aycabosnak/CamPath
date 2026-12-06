/**
 * lib/i18n/config.ts
 *
 * CamPath's interface speaks Turkish by default, with English one click
 * away. Only the interface is translated: what learners study (lessons,
 * questions, audio) stays in English on purpose.
 *
 * The choice lives in a cookie so server components (About, Exams,
 * Privacy…) and client components render in the same language without
 * a flash of the wrong one.
 */
export const LANGS = ["tr", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "tr";
export const LANG_COOKIE = "campath_lang";

export function isLang(value: unknown): value is Lang {
  return typeof value === "string" && (LANGS as readonly string[]).includes(value);
}
