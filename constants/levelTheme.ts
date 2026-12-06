/** One colour per level, so learners can recognise a level at a glance. */
export const LEVEL_COLOR: Record<string, string> = {
  "a1-elementary": "#23A26D",
  "a2-pre-intermediate": "#0E93A0",
  "b1-intermediate": "#2B7BD8",
  "b1-plus-upper-intermediate": "#7B5BD6",
  "b2-pre-advanced": "#D63F74",
  "c1-advanced": "#DB7412",
};

export function levelColor(slug: string): string {
  return LEVEL_COLOR[slug] ?? "#2F5D53";
}
