/**
 * lib/formatDate.ts
 *
 * Extracted during the Engineering Cleanup Sprint — the exact same
 * `toLocaleDateString` call was duplicated identically in three
 * places (UnitLessonView, CurriculumLessonView, and My Journey's
 * Milestones list). Trivial individually, but a real, verified
 * duplication worth collapsing since all three need to stay in sync
 * if the display format ever changes.
 */
export function formatDate(iso: string, lang?: string): string {
  return new Date(iso).toLocaleDateString(lang === "tr" ? "tr-TR" : lang === "en" ? "en-GB" : undefined, { year: "numeric", month: "short", day: "numeric" });
}

/**
 * For calendar dates without a time ("2026-12-20", e.g. a due date).
 * Parsed at local noon so no time zone can shift it to the day before.
 */
export function formatDay(isoDate: string, lang?: string): string {
  return new Date(`${isoDate}T12:00:00`).toLocaleDateString(lang === "tr" ? "tr-TR" : lang === "en" ? "en-GB" : undefined, { year: "numeric", month: "short", day: "numeric" });
}
