"use client";

/**
 * app/(public)/tests/[level]/[testId]/page.tsx
 *
 * Mixed Test. The screen itself is the shared TestRunner; this page
 * loads the test and records the attempt with the same scoring rule
 * (placementTestService.isAnswerCorrect) as before.
 */
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Flag, RotateCcw } from "lucide-react";
import { getTest } from "@/services/testsService";
import { getProgressCheck } from "@/services/curriculumService";
import { recordTestAttempt } from "@/services/progressService";
import type { TestContent } from "@/lib/mock-data/tests";
import { trackEvent } from "@/services/analyticsService";
import { MIXED_TEST_EXPLANATIONS } from "@/lib/mock-data/assessmentExplanations";
import { TestRunner } from "@/components/assessment/TestRunner";
import { useI18n } from "@/lib/i18n/client";

export default function TestTakingPage() {
  const params = useParams<{ level: string; testId: string }>();
  const { t } = useI18n();
  const T = t.test;
  const [test, setTest] = useState<TestContent | null | undefined>(undefined);
  const [hasProgressCheck, setHasProgressCheck] = useState(false);
  const [run, setRun] = useState(0);

  useEffect(() => {
    getTest(params.level, params.testId).then((data) => {
      setTest(data);
      if (data) trackEvent("test_started", { level: params.level, testId: params.testId });
    });
    getProgressCheck(params.level).then((pc) => setHasProgressCheck(Boolean(pc)));
  }, [params.level, params.testId]);

  if (test === undefined) {
    return (
      <main className="max-w-2xl mx-auto px-6 py-16">
        <p className="text-small text-ink-soft">{T.loading}</p>
      </main>
    );
  }

  if (test === null) {
    return (
      <main className="max-w-2xl mx-auto px-6 py-16">
        <p className="text-h2 mb-4">{T.notReady}</p>
        <Link href={`/tests/${params.level}`} className="btn btn-primary">
          {T.backToLevel}
        </Link>
      </main>
    );
  }

  const questions = test.sections.flatMap((s) => s.questions);

  return (
    <TestRunner
      key={run}
      levelSlug={params.level}
      kind="mixed"
      questions={questions}
      explanations={MIXED_TEST_EXPLANATIONS}
      listeningPlaceholder={test.hasListeningPlaceholder}
      onComplete={(_answers, r) => {
        recordTestAttempt(params.level, params.testId, r.correct, r.total);
        trackEvent("test_completed", { level: params.level, testId: params.testId, correctCount: r.correct, total: r.total });
      }}
      actions={() => (
        <>
          {hasProgressCheck ? (
            <Link href={`/tests/${params.level}/progress-check`} className="btn btn-primary btn-lg">
              <Flag size={18} className="mr-2" aria-hidden="true" /> {T.toCheck}
            </Link>
          ) : null}
          <button type="button" className="btn btn-secondary btn-lg" onClick={() => setRun((n) => n + 1)}>
            <RotateCcw size={16} className="mr-2" aria-hidden="true" /> {T.tryAgain}
          </button>
          <Link href={`/tests/${params.level}`} className="btn btn-secondary btn-lg">
            {T.backToLevel} <ArrowRight size={16} className="ml-2" aria-hidden="true" />
          </Link>
        </>
      )}
    />
  );
}
