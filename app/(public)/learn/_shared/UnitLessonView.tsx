"use client";

/**
 * app/(public)/learn/_shared/UnitLessonView.tsx
 *
 * Shared view for the three legacy unit routes (/learn/unit-1,
 * /learn/unit-2, /learn/unit-3). Underscore-prefixed folder so
 * Next.js never treats it as a route on its own.
 *
 * Uses the same three steps and styles as the level lessons
 * (CurriculumLessonView): Learn → Practise (one question) → Results.
 *
 * Progress rules are unchanged: completion is stored in the legacy
 * `completions` namespace through services/progressService.ts, once,
 * and a second attempt never overwrites the first record.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, RotateCcw, X } from "lucide-react";
import { getUnitLesson } from "@/services/unitLessonService";
import type { UnitLessonContent } from "@/lib/mock-data/unitLessons";
import { completeLesson, getLessonCompletion, isLessonCompleted, type LessonCompletionRecord } from "@/services/progressService";
import type { Skill } from "@/components/types";
import { SKILL_COLOR } from "@/constants/skillTheme";
import { SkillIcon } from "@/components/brand/SkillIcon";
import { ChoiceQuestion } from "@/components/curriculum/ChoiceQuestion";
import { cn } from "@/components/lib/cn";
import { trackEvent } from "@/services/analyticsService";
import { formatDate } from "@/lib/formatDate";
import { useI18n } from "@/lib/i18n/client";

type Stage = "learn" | "practise" | "done";
const STAGE_IDS: Stage[] = ["learn", "practise", "done"];

/** Unit titles look like "Grammar · First Conditional". */
function splitTitle(title: string): { skill: Skill; name: string } {
  const [prefix, ...rest] = title.split(" · ");
  const name = rest.join(" · ") || title;
  const p = prefix.toLowerCase();
  const skill: Skill = p.startsWith("grammar")
    ? "grammar"
    : p.startsWith("vocabulary")
      ? "vocabulary"
      : p.includes("writing")
        ? "writing"
        : p.startsWith("speaking")
          ? "speaking"
          : "grammar";
  return { skill, name };
}

export function UnitLessonView({ unitSlug }: { unitSlug: string }) {
  const { t, lang } = useI18n();
  const T = t.lesson;
  const STAGES = STAGE_IDS.map((id) => ({
    id,
    label: id === "learn" ? T.stepLearn : id === "practise" ? T.stepPractise : T.stepResults,
  }));
  const [content, setContent] = useState<UnitLessonContent | null | undefined>(undefined);
  const [stage, setStage] = useState<Stage>("learn");
  const [started, setStarted] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [record, setRecord] = useState<LessonCompletionRecord | null>(null);
  const [firstTimeDone, setFirstTimeDone] = useState(false);
  const startTimeRef = useRef<number>(Date.now());
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startTimeRef.current = Date.now();
    getUnitLesson(unitSlug).then((data) => {
      setContent(data);
      if (!data) return;
      if (isLessonCompleted(unitSlug)) setRecord(getLessonCompletion(unitSlug));
      else trackEvent("lesson_started", { unit: unitSlug, title: data.title });
    });
  }, [unitSlug]);

  const goTo = useCallback((next: Stage) => {
    setStarted(true);
    setStage(next);
    topRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, []);

  const finish = useCallback(() => {
    if (!content) return;
    const isCorrect = selected === content.question.correctAnswer;
    const minutesSpent = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 60000));
    const result = completeLesson(unitSlug, minutesSpent, isCorrect);
    trackEvent("lesson_completed", {
      unit: unitSlug,
      title: content.title,
      gotItRightFirstTry: isCorrect,
      alreadyCompleted: result.alreadyCompleted,
      minutesSpent,
    });
    setFirstTimeDone(!result.alreadyCompleted);
    setRecord(result.record);
    goTo("done");
  }, [content, selected, unitSlug, goTo]);

  function restart(to: Stage) {
    startTimeRef.current = Date.now();
    setSelected(null);
    setChecked(false);
    goTo(to);
  }

  if (content === undefined) {
    return (
      <main className="max-w-3xl mx-auto px-6 py-16">
        <p className="text-small text-ink-soft">{T.loading}</p>
      </main>
    );
  }
  if (content === null) {
    return (
      <main className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="text-h1 mb-4">{T.notFound}</h1>
        <Link href="/learn" className="btn btn-secondary">{T.unitBack}</Link>
      </main>
    );
  }

  const { skill, name } = splitTitle(content.title);
  const q = content.question;
  const answered = checked && selected !== null;
  const isCorrect = selected === q.correctAnswer;
  const currentStage: Stage = record && !started ? "done" : stage;

  return (
    <main className="lesson-page" style={{ ["--skill" as string]: SKILL_COLOR[skill] }}>
      <div ref={topRef} className="lesson-head">
        <div className="max-w-3xl mx-auto px-6">
          <nav aria-label="Breadcrumb" className="lesson-crumbs">
            <Link href="/learn">
              <ArrowLeft size={16} aria-hidden="true" /> {T.unitBack}
            </Link>
          </nav>
          <div className="lesson-meta">
            <span className="lesson-skill">
              <SkillIcon skill={skill} size={16} /> {t.skills[skill]}
            </span>
            <span className="text-small text-ink-soft">{T.unitExtra}</span>
            {record ? (
              <span className="lesson-done-chip">
                <Check size={14} strokeWidth={3} aria-hidden="true" /> {T.completed}
              </span>
            ) : null}
          </div>
          <h1 className="lesson-title" lang="en">{name}</h1>

          <ol className="lesson-steps" aria-label={T.steps}>
            {STAGES.map((s, i) => {
              const active = s.id === currentStage;
              const passed = STAGES.findIndex((x) => x.id === currentStage) > i;
              return (
                <li
                  key={s.id}
                  className={cn("lesson-step", active && "lesson-step-active", passed && "lesson-step-passed")}
                  aria-current={active ? "step" : undefined}
                >
                  <span className="lesson-step-dot" aria-hidden="true">
                    {passed ? <Check size={14} strokeWidth={3} /> : i + 1}
                  </span>
                  {s.label}
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 pb-20">
        {currentStage === "learn" ? (
          <section aria-label={T.stepLearn} className="lesson-stage">
            {content.introText || content.introList ? (
              <div className="lesson-concept">
                <p className="lesson-concept-label">{T.introLabel}</p>
                {content.introText ? <p className="lesson-concept-text" lang="en">{content.introText}</p> : null}
                {content.introList ? (
                  <ul className="lesson-concept-list" lang="en">
                    {content.introList.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                ) : null}
              </div>
            ) : null}
            <div className="lesson-examples">
              <p className="lesson-concept-label">{T.examples}</p>
              <ul lang="en">
                {content.examples.map((ex) => <li key={ex}>{ex}</li>)}
              </ul>
            </div>
            <button type="button" className="btn btn-primary btn-lg" onClick={() => goTo("practise")}>
              {T.startPractice(1)}
              <ArrowRight size={18} className="ml-2" aria-hidden="true" />
            </button>
          </section>
        ) : null}

        {currentStage === "practise" ? (
          <section aria-label={T.stepPractise} className="lesson-stage">
            <details className="lesson-recap">
              <summary>{T.seeExamples}</summary>
              <ul lang="en">
                {content.examples.map((ex) => <li key={ex}>{ex}</li>)}
              </ul>
            </details>
            <ChoiceQuestion
              question={q}
              selected={selected}
              checked={checked}
              onSelect={setSelected}
              onCheck={() => selected && setChecked(true)}
              onNext={finish}
              isLast
            />
          </section>
        ) : null}

        {currentStage === "done" && record ? (
          <section aria-label={T.stepResults} className="lesson-stage">
            <div className={cn("lesson-result", firstTimeDone && "lesson-result-fresh")} role="status">
              <span className="lesson-result-mark" aria-hidden="true">
                <Check size={34} strokeWidth={3} />
              </span>
              <div>
                <p className="lesson-result-title">
                  {answered && isCorrect ? T.allRight : T.lessonDone}
                </p>
                <p className="text-body text-ink-soft" lang="en">{content.completionMessage}</p>
              </div>
            </div>

            {answered ? (
              <ol className="lesson-review" aria-label={T.yourAnswers}>
                <li className={cn("lesson-review-item", isCorrect ? "is-right" : "is-wrong")}>
                  <span className="lesson-review-icon" aria-hidden="true">
                    {isCorrect ? <Check size={16} strokeWidth={3} /> : <X size={16} strokeWidth={3} />}
                  </span>
                  <div>
                    <p className="lesson-review-prompt" lang="en">{q.prompt}</p>
                    <p className="text-small">
                      {isCorrect ? (
                        <>{T.yourAnswer} <strong lang="en">{selected}</strong></>
                      ) : (
                        <>
                          {T.youChose} <span className="lesson-strike" lang="en">{selected}</span>. {T.answer}{" "}
                          <strong lang="en">{q.correctAnswer}</strong>
                        </>
                      )}
                    </p>
                    {!isCorrect ? <p className="text-small text-ink-soft mt-1" lang="en">{q.reviewFeedback}</p> : null}
                  </div>
                </li>
              </ol>
            ) : null}

            <dl className="lesson-record">
              <div>
                <dt>{T.firstDone}</dt>
                <dd>{formatDate(record.completedAt, lang)}</dd>
              </div>
              <div>
                <dt>{T.firstTry}</dt>
                <dd>{record.correctFirstTry ? T.firstAllRight : T.firstReviewed}</dd>
              </div>
            </dl>

            <div className="flex flex-wrap gap-3">
              <Link href="/learn" className="btn btn-primary btn-lg">
                {T.unitBack} <ArrowRight size={18} className="ml-2" aria-hidden="true" />
              </Link>
              <button type="button" className="btn btn-secondary btn-lg" onClick={() => restart("practise")}>
                <RotateCcw size={16} className="mr-2" aria-hidden="true" /> {T.practiseAgain}
              </button>
              <button type="button" className="btn btn-secondary btn-lg" onClick={() => restart("learn")}>
                {T.readAgain}
              </button>
            </div>
            <p className="text-small text-ink-soft mt-4">{T.againNote}</p>
          </section>
        ) : null}
      </div>
    </main>
  );
}
