"use client";

/**
 * app/(public)/tests/[level]/progress-check/page.tsx
 *
 * Progress Check (or Bridge Check for B1+). The screen is the shared
 * TestRunner. On finishing, progressService.recordProgressCheck()
 * stores the result and the level's milestone in one write, with the
 * per-skill breakdown measured from this check's own questions.
 * A milestone only ever comes from a Progress Check.
 */
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Map as MapIcon } from "lucide-react";
import { getProgressCheck } from "@/services/curriculumService";
import { getTestLevelBySlug } from "@/constants/testLevels";
import { recordProgressCheck } from "@/services/progressService";
import type { ProgressCheckContent } from "@/lib/mock-data/progressChecks";
import type { Skill } from "@/components/types";
import { trackEvent } from "@/services/analyticsService";
import { PROGRESS_CHECK_EXPLANATIONS } from "@/lib/mock-data/assessmentExplanations";
import { TestRunner } from "@/components/assessment/TestRunner";
import { useI18n } from "@/lib/i18n/client";

export default function ProgressCheckPage() {
  const params = useParams<{ level: string }>();
  const { t } = useI18n();
  const T = t.test;
  const [content, setContent] = useState<ProgressCheckContent | null | undefined>(undefined);
  const meta = getTestLevelBySlug(params.level);

  useEffect(() => {
    getProgressCheck(params.level).then((data) => {
      setContent(data);
      if (data) trackEvent("test_started", { level: params.level, testId: "progress-check" });
    });
  }, [params.level]);

  if (content === undefined) {
    return (
      <main className="max-w-2xl mx-auto px-6 py-16">
        <p className="text-small text-ink-soft">{T.loading}</p>
      </main>
    );
  }

  if (content === null) {
    return (
      <main className="max-w-2xl mx-auto px-6 py-16">
        <p className="text-h2 mb-4">{T.notReady}</p>
        <Link href={`/tests/${params.level}`} className="btn btn-primary">
          {T.backToLevel}
        </Link>
      </main>
    );
  }

  return (
    <TestRunner
      levelSlug={params.level}
      kind={meta?.isBridge ? "bridge" : "check"}
      questions={content.questions}
      explanations={PROGRESS_CHECK_EXPLANATIONS}
      onComplete={(_answers, r) => {
        // Stored milestone labels stay in English: they are data, not interface text.
        const milestoneLabel = meta?.isBridge ? "Bridge to B2 completed" : `Completed ${meta?.title ?? content.title}`;
        const skillBreakdown: Partial<Record<Skill, number>> = {};
        for (const s of r.bySkill) skillBreakdown[s.skill] = Math.round((s.correct / s.total) * 100);
        recordProgressCheck(params.level, r.correct, r.total, milestoneLabel, Boolean(meta?.isBridge), skillBreakdown);
        trackEvent("test_completed", { level: params.level, testId: "progress-check", correctCount: r.correct, total: r.total });
      }}
      actions={() => (
        <>
          <Link href="/my-journey" className="btn btn-primary btn-lg">
            <MapIcon size={18} className="mr-2" aria-hidden="true" /> {T.toJourney}
          </Link>
          <Link href={`/tests/${params.level}`} className="btn btn-secondary btn-lg">
            {T.backToLevel} <ArrowRight size={16} className="ml-2" aria-hidden="true" />
          </Link>
        </>
      )}
    />
  );
}
