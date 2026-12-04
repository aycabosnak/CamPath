/**
 * services/assignmentTargets.ts
 *
 * What a teacher can assign, and where a student goes to do it. Keys
 * match exactly what progressService records (and the backend stores),
 * because assignment completion is computed by looking those keys up:
 *   lesson          -> curriculum lesson id     ("b2-grammar-1")
 *   mixed_test      -> "<levelSlug>:<testId>"   ("b2-pre-advanced:test-1")
 *   progress_check  -> "<levelSlug>"
 */
import { TEST_LEVELS } from "@/constants/testLevels";
import { getLessonsForLevel, getProgressCheck } from "@/services/curriculumService";
import { getTest } from "@/services/testsService";
import type { AssignmentTargetType } from "@/lib/api-client/teacher";
import type { Skill } from "@/components/types";

export interface AssignmentTarget {
  type: AssignmentTargetType;
  key: string;
  levelSlug: string;
  title: string;
  skill?: Skill;
}

/** Curriculum levels a class can be assigned work from (A1–C1). */
export const ASSIGNABLE_LEVELS = TEST_LEVELS.filter((l) => l.slug !== "grammar-shorts");

export async function getAssignmentTargets(levelSlug: string): Promise<AssignmentTarget[]> {
  const [lessons, test, check] = await Promise.all([
    getLessonsForLevel(levelSlug),
    getTest(levelSlug, "test-1"),
    getProgressCheck(levelSlug),
  ]);
  const targets: AssignmentTarget[] = lessons.map((l) => ({
    type: "lesson",
    key: l.id,
    levelSlug,
    title: l.title,
    skill: l.skill,
  }));
  if (test && test.status === "available") {
    targets.push({ type: "mixed_test", key: `${levelSlug}:test-1`, levelSlug, title: "Mixed Test" });
  }
  if (check) targets.push({ type: "progress_check", key: levelSlug, levelSlug, title: "Progress Check" });
  return targets;
}

export function hrefForAssignment(a: { targetType: AssignmentTargetType; targetKey: string; levelSlug: string }): string {
  switch (a.targetType) {
    case "lesson":
      return `/tests/${a.levelSlug}/lessons/${a.targetKey}`;
    case "mixed_test":
      return `/tests/${a.levelSlug}/${a.targetKey.split(":")[1] ?? "test-1"}`;
    case "progress_check":
      return `/tests/${a.levelSlug}/progress-check`;
  }
}

export function levelShortLabel(levelSlug: string): string {
  return TEST_LEVELS.find((l) => l.slug === levelSlug)?.shortLabel ?? levelSlug;
}

export const TARGET_TYPE_LABEL: Record<AssignmentTargetType, string> = {
  lesson: "Lesson",
  mixed_test: "Mixed Test",
  progress_check: "Progress Check",
};
