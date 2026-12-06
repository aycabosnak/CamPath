"use client";

/**
 * components/journey/JourneyRoute.tsx
 *
 * The learner's own route from A1 to C1: levels finished, where they
 * started, and where they are now. Same idea as the home page route
 * map, but personal.
 */
import Link from "next/link";
import { Check, Flag } from "lucide-react";
import { TEST_LEVELS } from "@/constants/testLevels";
import { cn } from "@/components/lib/cn";
import { useI18n } from "@/lib/i18n/client";

const LEVELS = TEST_LEVELS.filter((level) => level.cefr !== null);
// Written out in full so Tailwind keeps these styles.
const STATE_CLASS = { done: "jr-done", current: "jr-current", skipped: "jr-skipped", future: "jr-future" } as const;

export function JourneyRoute({
  currentSlug,
  startSlug,
  completedSlugs,
}: {
  currentSlug: string;
  startSlug: string;
  completedSlugs: string[];
}) {
  const { t } = useI18n();
  const J = t.journey;
  const done = new Set(completedSlugs);
  const currentIndex = LEVELS.findIndex((l) => l.slug === currentSlug);

  return (
    <ol className="jr" aria-label={J.routeAria}>
      {LEVELS.map((level, i) => {
        const isDone = done.has(level.slug);
        const isCurrent = level.slug === currentSlug;
        const isStart = level.slug === startSlug;
        const state = isDone ? "done" : isCurrent ? "current" : i < currentIndex ? "skipped" : "future";
        return (
          <li key={level.slug} className={cn("jr-stop", STATE_CLASS[state])}>
            <Link
              href={`/tests/${level.slug}`}
              className="jr-link"
              aria-label={`${level.shortLabel} ${t.levelNames[level.slug] ?? level.title}${isDone ? J.routeAriaDone : isCurrent ? J.routeAriaHere : ""}${isStart ? J.routeAriaStart : ""}`}
            >
              <span className="jr-dot" aria-hidden="true">
                {isDone ? <Check size={16} strokeWidth={3} /> : null}
              </span>
              <span className="jr-code">{level.shortLabel}</span>
              <span className="jr-note">
                {isCurrent ? J.routeHere : isDone ? J.routeDone : ""}
              </span>
              {isStart ? (
                <span className="jr-start">
                  <Flag size={12} aria-hidden="true" /> <span className="jr-start-text">{J.routeStart}</span>
                </span>
              ) : null}
            </Link>
          </li>
        );
      })}
      <li className="jr-stop jr-future jr-unbuilt" aria-label={`C2, ${J.routeSoon}`}>
        <span className="jr-link">
          <span className="jr-dot" aria-hidden="true" />
          <span className="jr-code">C2</span>
          <span className="jr-note">{J.routeSoon}</span>
        </span>
      </li>
    </ol>
  );
}
