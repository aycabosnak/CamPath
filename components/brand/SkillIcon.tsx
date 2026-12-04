import { BookOpen, Headphones, Mic, PenLine, Puzzle, Shuffle, Type, type LucideProps } from "lucide-react";
import type { Skill } from "@/components/types";
import { SKILL_COLOR } from "@/constants/skillTheme";

const ICONS: Record<Skill, React.ComponentType<LucideProps>> = {
  grammar: Puzzle,
  vocabulary: Type,
  reading: BookOpen,
  listening: Headphones,
  writing: PenLine,
  speaking: Mic,
  useOfEnglish: Shuffle,
};

/** Decorative skill icon in the skill's line colour. Always shown next
 *  to the skill's name, so it is hidden from screen readers. */
export function SkillIcon({ skill, size = 18, className }: { skill: Skill; size?: number; className?: string }) {
  const Icon = ICONS[skill];
  return <Icon aria-hidden="true" size={size} strokeWidth={1.75} color={SKILL_COLOR[skill]} className={className} />;
}
