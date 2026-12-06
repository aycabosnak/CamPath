"use client";

/**
 * app/(public)/level-test/results/page.tsx
 *
 * Placement Test result. Reads the saved PlacementResult and shows,
 * in order: the level to start from, the way in (My Journey or the
 * level page), skills, what to practise first, the exam this level
 * leads to, and the answer review. Every value comes from the stored
 * result; nothing new is computed here except display wording.
 */
import { useEffect, useState, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, Map as MapIcon, RotateCcw, Sparkles, Target } from "lucide-react";
import type { PlacementResult } from "@/services/placementTestService";
import type { Skill } from "@/components/types";
import { trackEvent } from "@/services/analyticsService";
import { PLACEMENT_RESULT_STORAGE_KEY } from "@/constants/storageKeys";
import { getTestLevelBySlug, getTestLevelSlugForStage } from "@/constants/testLevels";
import { levelColor } from "@/constants/levelTheme";
import { SKILL_COLOR } from "@/constants/skillTheme";
import { CAMBRIDGE_EXAMS } from "@/constants/cambridgeExams";
import { SkillIcon } from "@/components/brand/SkillIcon";
import { AssessmentReview } from "@/components/assessment/AssessmentReview";
import { useI18n } from "@/lib/i18n/client";

const SKILL_ORDER: Skill[] = ["grammar", "vocabulary", "listening", "reading", "useOfEnglish", "writing"];
const PLAN_THRESHOLD = 70;

type ReviewFilter = "all" | "wrong";

export default function LevelTestResultsPage() {
  const { t } = useI18n();
  const P = t.placement;
  const [result, setResult] = useState<PlacementResult | null | undefined>(undefined);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [filter, setFilter] = useState<ReviewFilter>("all");

  useEffect(() => {
    const raw = localStorage.getItem(PLACEMENT_RESULT_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as PlacementResult) : null;
    setResult(parsed);
    if (parsed) trackEvent("results_viewed", { stage: parsed.stage, cefr: parsed.cefr });
  }, []);

  if (result === undefined) {
    return (
      <main className="max-w-3xl mx-auto px-6 py-16">
        <p className="text-small text-ink-soft">{P.resultsLoading}</p>
      </main>
    );
  }

  if (result === null) {
    return (
      <main className="kid-page tq">
        <div className="max-w-md mx-auto px-6 tq-end">
          <h1 className="tq-title">{P.noResult}</h1>
          <p className="tq-lead">{P.noResultText}</p>
          <Link href="/level-test" className="btn btn-primary btn-lg">
            {t.nav.placement}
          </Link>
        </div>
      </main>
    );
  }

  const slug = getTestLevelSlugForStage(result.stage);
  const meta = getTestLevelBySlug(slug);
  const levelName = t.levelNames[slug] ?? meta?.title ?? result.stage;
  const exam =
    CAMBRIDGE_EXAMS.find((e) => e.campathLevels[0] === slug) ?? CAMBRIDGE_EXAMS.find((e) => e.campathLevels.includes(slug));

  const review = result.questionReview ?? [];
  const totalCount = result.totalCount ?? review.length;
  const correctCount = result.correctCount ?? 0;
  const wrongCount = totalCount - correctCount;
  const accuracy = result.accuracyPercentage ?? 0;
  const completedOnTime = result.completedOnTime ?? true;
  const weak = SKILL_ORDER.filter((s) => result.skill_breakdown[s] < PLAN_THRESHOLD);
  const visible = filter === "all" ? review : review.filter((q) => !q.isCorrect);

  return (
    <main className="kid-page tq" style={{ "--lv": levelColor(slug) } as CSSProperties}>
      <div className="max-w-3xl mx-auto px-6 pt-12">
        {/* ---------------------------------------------- Level */}
        <p className="tq-en">
          <Sparkles size={15} className="inline -mt-1 mr-1" aria-hidden="true" />
          {P.ready}
        </p>
        <div className="pr-head">
          <span className="lv-badge lv-badge-xl" aria-hidden="true">{meta?.shortLabel ?? result.cefr}</span>
          <div>
            <p className="lh-label">{P.yourLevel}</p>
            <h1 className="pr-level">
              <span className="sr-only">{meta?.shortLabel} </span>
              {levelName}
            </h1>
          </div>
        </div>
        <p className="tq-lead">{P.startHere}</p>
        {!completedOnTime ? <p className="pr-late">{P.lateNote}</p> : null}

        <div className="pr-ctas">
          <Link href="/my-journey" className="btn btn-primary btn-lg">
            <MapIcon size={18} className="mr-2" aria-hidden="true" /> {P.goJourney}
          </Link>
          <Link href={`/tests/${slug}`} className="btn btn-secondary btn-lg">
            {P.goLevel} <ArrowRight size={16} className="ml-2" aria-hidden="true" />
          </Link>
        </div>

        {/* --------------------------------------------- Skills */}
        <section className="tq-skills pr-section" aria-labelledby="pr-skills">
          <h2 id="pr-skills" className="kid-h2-left">{P.skills}</h2>
          <p className="text-small text-ink-soft">{P.skillsSub}</p>
          <ul>
            {SKILL_ORDER.map((s) => {
              const p = result.skill_breakdown[s];
              return (
                <li key={s} style={{ "--skill": SKILL_COLOR[s] } as CSSProperties}>
                  <span className="tq-skill-icon" aria-hidden="true">
                    <SkillIcon skill={s} size={20} />
                  </span>
                  <span className="tq-skill-name">
                    {t.skills[s]} <span className="lh-skill-en" lang="en">{t.skillsEn[s]}</span>
                  </span>
                  <span
                    className="tq-skill-bar"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={p}
                    aria-label={t.skills[s]}
                  >
                    <span style={{ width: `${p}%` }} />
                  </span>
                  <span className="pr-skill-pct">{P.pct(p)}</span>
                </li>
              );
            })}
          </ul>
        </section>

        {/* ------------------------------------- What to practise */}
        {weak.length ? (
          <section className="pr-section" aria-labelledby="pr-plan">
            <h2 id="pr-plan" className="kid-h2-left">{P.tipsTitle}</h2>
            <ul className="pr-plan">
              {weak.map((s) => (
                <li key={s} style={{ "--skill": SKILL_COLOR[s] } as CSSProperties}>
                  <p className="pr-plan-name">
                    <SkillIcon skill={s} size={18} /> {t.skills[s]}
                  </p>
                  <ul>
                    {(P.plan[s] ?? []).map((tip) => (
                      <li key={tip}>{tip}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {/* ----------------------------------------------- Exam */}
        {exam ? (
          <div className="pr-exam">
            <span className="pr-exam-icon" aria-hidden="true">
              <Target size={22} />
            </span>
            <p className="pr-exam-title">{P.examTitle(exam.name)}</p>
            <Link href={`/exams/${exam.slug}`} className="btn btn-secondary">
              {P.examMore}
            </Link>
          </div>
        ) : null}

        {/* --------------------------------------------- Review */}
        <section className="pr-section" aria-labelledby="pr-review">
          <h2 id="pr-review" className="kid-h2-left">{P.reviewTitle}</h2>
          <dl className="pr-stats">
            <div>
              <dt>{P.correct}</dt>
              <dd>
                {correctCount} / {totalCount}
              </dd>
            </div>
            <div>
              <dt>{P.wrong}</dt>
              <dd>
                {wrongCount} / {totalCount}
              </dd>
            </div>
            <div>
              <dt>{P.accuracy}</dt>
              <dd>{P.pct(accuracy)}</dd>
            </div>
          </dl>
          <button
            type="button"
            className="btn btn-secondary mb-4"
            aria-expanded={reviewOpen}
            onClick={() => setReviewOpen((v) => !v)}
          >
            {reviewOpen ? P.hide : P.show}
          </button>

          {reviewOpen ? (
            <>
              {wrongCount > 0 ? (
                <div className="pr-filter" role="group">
                  <button type="button" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
                    {P.all(totalCount)}
                  </button>
                  <button type="button" aria-pressed={filter === "wrong"} onClick={() => setFilter("wrong")}>
                    {P.onlyWrong(wrongCount)}
                  </button>
                </div>
              ) : null}
              <AssessmentReview items={visible} />
            </>
          ) : null}
        </section>

        <Link href="/level-test" className="lh-back">
          <RotateCcw size={15} aria-hidden="true" /> {P.retake}
        </Link>
      </div>
    </main>
  );
}
