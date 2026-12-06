"use client";

/**
 * components/curriculum/CurriculumLessonView.tsx
 *
 * A lesson in three steps:
 *   1. Learn    — the explanation and examples, on their own, so the
 *                 concept is read before any question appears.
 *   2. Practise — one question at a time (ChoiceQuestion), or Listen &
 *                 Repeat for speaking lessons. Reading passages and
 *                 listening clips stay on screen while answering, and
 *                 the examples can be reopened.
 *   3. Done     — score, a review of every answer, and the next step.
 *
 * Progress rules are unchanged: the first completion is recorded once
 * (services/progressService), and practising again never overwrites it.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, RotateCcw, X } from "lucide-react";
import { getLesson, getLessonsForLevel, getNextStepAfterLesson, type NextStep } from "@/services/curriculumService";
import type { CurriculumLesson } from "@/lib/mock-data/curriculumLessons";
import {
  completeCurriculumLesson,
  getCurriculumLessonCompletion,
  isCurriculumLessonCompleted,
} from "@/services/progressService";
import { getTestLevelBySlug } from "@/constants/testLevels";
import { SKILL_COLOR } from "@/constants/skillTheme";
import { SkillIcon } from "@/components/brand/SkillIcon";
import { cn } from "@/components/lib/cn";
import { trackEvent } from "@/services/analyticsService";
import { formatDate } from "@/lib/formatDate";
import { ListenPlayer } from "@/components/audio/ListenPlayer";
import { SpeakingPractice } from "@/components/audio/SpeakingPractice";
import { ChoiceQuestion } from "./ChoiceQuestion";
import { useI18n } from "@/lib/i18n/client";

type Stage = "learn" | "practise" | "done";
interface Answer {
  selected: string;
  correct: boolean;
}

const STAGE_IDS: Stage[] = ["learn", "practise", "done"];

export function CurriculumLessonView({ levelSlug, lessonId }: { levelSlug: string; lessonId: string }) {
  const { t } = useI18n();
  const T = t.lesson;
  const STAGES = STAGE_IDS.map((id) => ({
    id,
    label: id === "learn" ? T.stepLearn : id === "practise" ? T.stepPractise : T.stepResults,
  }));
  const [lesson, setLesson] = useState<CurriculumLesson | null | undefined>(undefined);
  const [position, setPosition] = useState<{ index: number; total: number } | null>(null);
  const [stage, setStage] = useState<Stage>("learn");
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [speakingAllGood, setSpeakingAllGood] = useState<boolean | null>(null);
  const [record, setRecord] = useState<ReturnType<typeof getCurriculumLessonCompletion>>(null);
  const [firstTimeDone, setFirstTimeDone] = useState(false);
  const [nextStep, setNextStep] = useState<NextStep | null>(null);
  /** True once the learner starts working in this visit; until then a
   *  completed lesson opens on its saved summary. */
  const [started, setStarted] = useState(false);
  const startTimeRef = useRef<number>(Date.now());
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startTimeRef.current = Date.now();
    getLesson(levelSlug, lessonId).then((data) => {
      setLesson(data);
      if (!data) return;
      const existing = isCurriculumLessonCompleted(lessonId) ? getCurriculumLessonCompletion(lessonId) : null;
      setRecord(existing);
      if (existing) getNextStepAfterLesson(levelSlug, lessonId).then(setNextStep);
      else trackEvent("lesson_started", { unit: lessonId, title: data.title });
    });
    getLessonsForLevel(levelSlug).then((all) => {
      const index = all.findIndex((l) => l.id === lessonId);
      if (index >= 0) setPosition({ index, total: all.length });
    });
  }, [levelSlug, lessonId]);

  const goTo = useCallback((next: Stage) => {
    setStarted(true);
    setStage(next);
    topRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, []);

  const finish = useCallback(
    async (allCorrect: boolean) => {
      if (!lesson) return;
      const minutesSpent = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 60000));
      const result = completeCurriculumLesson(lessonId, minutesSpent, allCorrect);
      trackEvent("lesson_completed", {
        unit: lessonId,
        title: lesson.title,
        allCorrect,
        alreadyCompleted: result.alreadyCompleted,
      });
      setFirstTimeDone(!result.alreadyCompleted);
      setRecord(result.record);
      setNextStep(await getNextStepAfterLesson(levelSlug, lessonId));
      goTo("done");
    },
    [lesson, lessonId, levelSlug, goTo]
  );

  const check = useCallback(() => {
    if (!lesson || !selected) return;
    const correct = selected === lesson.questions[qIndex].correctAnswer;
    setAnswers((prev) => [...prev, { selected, correct }]);
    setChecked(true);
  }, [lesson, selected, qIndex]);

  const next = useCallback(() => {
    if (!lesson) return;
    if (qIndex < lesson.questions.length - 1) {
      setQIndex((i) => i + 1);
      setSelected(null);
      setChecked(false);
    } else {
      void finish(answers.every((a) => a.correct));
    }
  }, [lesson, qIndex, answers, finish]);

  function restartPractice() {
    startTimeRef.current = Date.now();
    setQIndex(0);
    setSelected(null);
    setChecked(false);
    setAnswers([]);
    setSpeakingAllGood(null);
    goTo("practise");
  }

  if (lesson === undefined) {
    return (
      <main className="max-w-3xl mx-auto px-6 py-16">
        <p className="text-small text-ink-soft">{T.loading}</p>
      </main>
    );
  }
  if (lesson === null) {
    return (
      <main className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="text-h1 mb-4">{T.notFound}</h1>
        <Link href={`/tests/${levelSlug}`} className="btn btn-secondary">{T.backToLevel}</Link>
      </main>
    );
  }

  const level = getTestLevelBySlug(levelSlug);
  const isSpeaking = Boolean(lesson.speakingPrompts);
  const total = lesson.questions.length;
  const score = answers.filter((a) => a.correct).length;
  // A return visit opens on the results summary without a fresh attempt.
  const showingSaved = Boolean(record) && !started;
  const currentStage: Stage = showingSaved ? "done" : stage;

  return (
    <main className="lesson-page" style={{ ["--skill" as string]: SKILL_COLOR[lesson.skill] }}>
      <div ref={topRef} className="lesson-head">
        <div className="max-w-3xl mx-auto px-6">
          <nav aria-label="Breadcrumb" className="lesson-crumbs">
            <Link href={`/tests/${levelSlug}`}>
              <ArrowLeft size={16} aria-hidden="true" /> {level ? `${level.shortLabel} ${t.levelNames[level.slug] ?? level.title}` : T.backToLevel}
            </Link>
          </nav>
          <div className="lesson-meta">
            <span className="lesson-skill">
              <SkillIcon skill={lesson.skill} size={16} /> {t.skills[lesson.skill]}
            </span>
            {position ? (
              <span className="text-small text-ink-soft">
                {T.position(position.index + 1, position.total)}
              </span>
            ) : null}
            {record ? (
              <span className="lesson-done-chip">
                <Check size={14} strokeWidth={3} aria-hidden="true" /> {T.completed}
              </span>
            ) : null}
          </div>
          <h1 className="lesson-title" lang="en">{lesson.title}</h1>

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
        {/* ------------------------------------------------------ Learn */}
        {currentStage === "learn" ? (
          <section aria-label={T.stepLearn} className="lesson-stage">
            {lesson.introText || lesson.introList ? (
              <div className="lesson-concept">
                <p className="lesson-concept-label">{T.introLabel}</p>
                {lesson.introText ? <p className="lesson-concept-text" lang="en">{lesson.introText}</p> : null}
                {lesson.introList ? (
                  <ul className="lesson-concept-list" lang="en">
                    {lesson.introList.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                ) : null}
              </div>
            ) : null}

            {lesson.examples ? <Examples items={lesson.examples} label={T.examples} /> : null}

            {lesson.passage || lesson.audioScript ? (
              <p className="text-body text-ink-soft mb-8">
                {lesson.audioScript ? T.listenNote : T.readNote}
              </p>
            ) : null}

            <button type="button" className="btn btn-primary btn-lg" onClick={() => goTo("practise")}>
              {isSpeaking ? T.startSpeaking : T.startPractice(total)}
              <ArrowRight size={18} className="ml-2" aria-hidden="true" />
            </button>
          </section>
        ) : null}

        {/* --------------------------------------------------- Practise */}
        {currentStage === "practise" ? (
          <section aria-label={T.stepPractise} className="lesson-stage">
            {lesson.passage ? (
              <div className="lesson-passage">
                <p className="lesson-concept-label">{T.passage}</p>
                <p lang="en">{lesson.passage}</p>
              </div>
            ) : null}
            {lesson.audioScript ? (
              // Transcript unlocks once the current answer is checked — before
              // that it would turn the listening task into a reading task.
              <ListenPlayer lines={lesson.audioScript} allowTranscript={checked} label={T.listeningClip} />
            ) : null}
            {lesson.examples && !isSpeaking ? (
              <details className="lesson-recap">
                <summary>{T.seeExamples}</summary>
                <ul lang="en">
                  {lesson.examples.map((ex) => <li key={ex}>{ex}</li>)}
                </ul>
              </details>
            ) : null}

            {isSpeaking ? (
              <SpeakingPractice
                prompts={lesson.speakingPrompts!}
                onComplete={(allGood) => {
                  setSpeakingAllGood(allGood);
                  void finish(allGood);
                }}
              />
            ) : (
              <>
                <div className="lesson-progress" aria-label={T.questionOf(qIndex + 1, total)}>
                  {lesson.questions.map((_, i) => (
                    <span
                      key={i}
                      className={cn(
                        "lesson-progress-seg",
                        i < answers.length && (answers[i].correct ? "is-right" : "is-wrong"),
                        i === qIndex && !checked && "is-current"
                      )}
                    />
                  ))}
                </div>
                <p className="text-small text-ink-soft mb-2">
                  {T.questionOf(qIndex + 1, total)}
                </p>
                <ChoiceQuestion
                  key={qIndex}
                  question={lesson.questions[qIndex]}
                  selected={selected}
                  checked={checked}
                  onSelect={setSelected}
                  onCheck={check}
                  onNext={next}
                  isLast={qIndex === total - 1}
                />
              </>
            )}
          </section>
        ) : null}

        {/* ------------------------------------------------------- Done */}
        {currentStage === "done" && record ? (
          <section aria-label={T.stepResults} className="lesson-stage">
            <div className={cn("lesson-result", firstTimeDone && "lesson-result-fresh")} role="status">
              <span className="lesson-result-mark" aria-hidden="true">
                <Check size={34} strokeWidth={3} />
              </span>
              <div>
                <p className="lesson-result-title">
                  {answers.length > 0
                    ? score === total
                      ? T.allRight
                      : T.score(score, total)
                    : speakingAllGood !== null
                      ? speakingAllGood
                        ? T.speakingClear
                        : T.speakingDone
                      : T.lessonDone}
                </p>
                <p className="text-body text-ink-soft" lang="en">{lesson.completionMessage}</p>
              </div>
            </div>

            {answers.length > 0 ? (
              <ol className="lesson-review" aria-label={T.yourAnswers}>
                {lesson.questions.map((q, i) => {
                  const a = answers[i];
                  if (!a) return null;
                  return (
                    <li key={i} className={cn("lesson-review-item", a.correct ? "is-right" : "is-wrong")}>
                      <span className="lesson-review-icon" aria-hidden="true">
                        {a.correct ? <Check size={16} strokeWidth={3} /> : <X size={16} strokeWidth={3} />}
                      </span>
                      <div>
                        <p className="lesson-review-prompt" lang="en">{q.prompt}</p>
                        <p className="text-small">
                          {a.correct ? (
                            <>{T.yourAnswer} <strong lang="en">{a.selected}</strong></>
                          ) : (
                            <>
                              {T.youChose} <span className="lesson-strike" lang="en">{a.selected}</span>. {T.answer}{" "}
                              <strong lang="en">{q.correctAnswer}</strong>
                            </>
                          )}
                        </p>
                        {!a.correct ? <p className="text-small text-ink-soft mt-1" lang="en">{q.reviewFeedback}</p> : null}
                      </div>
                    </li>
                  );
                })}
              </ol>
            ) : null}

            <dl className="lesson-record">
              <div>
                <dt>{T.firstDone}</dt>
                <dd>{formatDate(record.completedAt)}</dd>
              </div>
              <div>
                <dt>{T.firstTry}</dt>
                <dd>
                  {isSpeaking
                    ? record.correctFirstTry ? T.firstClear : T.practised
                    : record.correctFirstTry ? T.firstAllRight : T.firstReviewed}
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap gap-3">
              {nextStep ? (
                <Link href={nextStep.href} className="btn btn-primary btn-lg">
                  {nextStep.kind === "lesson" ? T.nextLesson(nextStep.title ?? "") : nextStep.kind === "test" ? T.nextTest : T.backLevel} <ArrowRight size={18} className="ml-2" aria-hidden="true" />
                </Link>
              ) : null}
              <button type="button" className="btn btn-secondary btn-lg" onClick={restartPractice}>
                <RotateCcw size={16} className="mr-2" aria-hidden="true" /> {T.practiseAgain}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-lg"
                onClick={() => {
                  setAnswers([]);
                  setSpeakingAllGood(null);
                  setQIndex(0);
                  setSelected(null);
                  setChecked(false);
                  goTo("learn");
                }}
              >
                {T.readAgain}
              </button>
            </div>
            <p className="text-small text-ink-soft mt-4">
              {T.againNote}
            </p>
          </section>
        ) : null}
      </div>
    </main>
  );
}

function Examples({ items, label }: { items: string[]; label: string }) {
  return (
    <div className="lesson-examples">
      <p className="lesson-concept-label">{label}</p>
      <ul lang="en">
        {items.map((ex) => (
          <li key={ex}>{ex}</li>
        ))}
      </ul>
    </div>
  );
}
