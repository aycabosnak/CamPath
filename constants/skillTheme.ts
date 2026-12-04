/**
 * constants/skillTheme.ts
 *
 * Each skill is a "line" on the CamPath route map, with its own colour
 * and icon. Colours sit in the existing palette family (pine, gold,
 * brick, sage) and are dark enough to pass WCAG AA as text on paper.
 * Colour is always paired with the skill's name or icon — never the
 * only cue.
 */
import type { Skill } from "@/components/types";

export const SKILL_COLOR: Record<Skill, string> = {
  grammar: "#2F5D53", // pine — the main line
  vocabulary: "#946524", // gold, darkened for text contrast
  reading: "#365F7E", // river blue
  listening: "#8C4A3B", // brick
  writing: "#63507D", // heather
  speaking: "#4F6E2E", // moss
  useOfEnglish: "#55636B", // slate
};

export const SKILL_LABEL: Record<Skill, string> = {
  grammar: "Grammar",
  vocabulary: "Vocabulary",
  listening: "Listening",
  reading: "Reading",
  useOfEnglish: "Use of English",
  writing: "Writing",
  speaking: "Speaking",
};
