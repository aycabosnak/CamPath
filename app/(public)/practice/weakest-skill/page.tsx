"use client";

/**
 * app/(public)/practice/weakest-skill/page.tsx
 *
 * Skill practice: pick a skill (the two weakest are suggested), answer
 * 5 questions from the curriculum through QuestionInput, then see the
 * score, the change in the skill and the answer review. Scoring and
 * the mastery update stay in services/practiceService.
 */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, Map as MapIcon, RotateCcw } from "lucide-react";
import { getMyJourneySummary, type MyJourneySummary } from "@/services/myJourneyService";
import {
  completePracticeSession,
  getPracticeSession,
  isPracticeUnavailable,
  type PracticeCompletion,
  type PracticeSession,
  type PracticeUnavailable,
} from "@/services/practiceService";
import { type PlacementAnswerMap } from "@/services/placementTestService";
import { QuestionInput, isQuestionAnswered } from "@/components/practice/QuestionInput";
import { AssessmentReview } from "@/components/assessment/AssessmentReview";
import { SkillIcon } from "@/components/brand/SkillIcon";
import { SKILL_COLOR } from "@/constants/skillTheme";
import { trackEvent } from "@/services/analyticsService";
import { useI18n } from "@/lib/i18n/client";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Skill } from "@/components/types";
import { cn } from "@/components/lib/cn";

const ALL_SKILLS: Skill[] = ["grammar", "vocabulary", "listening", "reading", "useOfEnglish", "writing", "speaking"];

type Step = "pick" | "questions" | "results";
type SkillAvailability = PracticeSession | PracticeUnavailable | undefined;

function splitPrompt(prompt: string): { passage: string | null; questionText: string } {
  const idx = prompt.indexOf("\n\n");
  if (idx === -1) return { passage: null, questionText: prompt };
  return { passage: prompt.slice(0, idx), questionText: prompt.slice(idx + 2) };
}

/** Why a skill has no session yet, in the interface language. */
function unavailableText(u: PracticeUnavailable, P: Dictionary["practice"]) {
  if (u.skill === "listening" && u.availableCount === 0) return P.unavailableAudio;
  if (u.availableCount === 0) return P.unavailableNone;
  return P.unavailableFew(u.availableCount, u.requiredCount);
}

function SkillPracticeCard({
  skill,
  percentage,
  prepared,
  onStart,
  focus = false,
}: {
  skill: Skill;
  percentage: number;
  prepared: SkillAvailability;
  onStart: (skill: Skill) => void;
  focus?: boolean;
}) {
  const { t } = useI18n();
  const P = t.practice;
  return (
    <li className={cn("ws-card", focus && "is-focus")} style={{ "--skill": SKILL_COLOR[skill] } as CSSProperties}>
      <div className="ws-card-head">
        <span className="ws-card-name">
          <span className="tq-skill-icon" aria-hidden="true">
            <SkillIcon skill={skill} size={20} />
          </span>
          <span>
            {t.skills[skill]} <span className="lh-skill-en" lang="en">{t.skillsEn[skill]}</span>
          </span>
        </span>
        <span className="ws-card-pct">{t.placement.pct(percentage)}</span>
      </div>
      <p className="ws-card-text">
        {prepared && isPracticeUnavailable(prepared) ? unavailableText(prepared, P) : P.desc[skill]}
      </p>
      {!prepared ? (
        <p className="ws-note">{P.checking}</p>
      ) : isPracticeUnavailable(prepared) ? (
        <p className="ws-note">{P.notReady}</p>
      ) : (
        <button type="button" className={cn("btn", focus ? "btn-primary" : "btn-secondary")} onClick={() => onStart(skill)}>
          {P.start} <ArrowRight size={16} className="ml-2" aria-hidden="true" />
        </button>
      )}
    </li>
  );
}

export default function WeakestSkillPracticePage() {
  const { t } = useI18n();
  const P = t.practice;
  const [summary, setSummary] = useState<MyJourneySummary | null | undefined>(undefined);
  const [directRequest, setDirectRequest] = useState<
    { skill: Skill; level: string } | null | undefined
  >(undefined);
  const [availability, setAvailability] = useState<Partial<Record<Skill, PracticeSession | PracticeUnavailable>>>({});
  const [step, setStep] = useState<Step>("pick");
  const [session, setSession] = useState<PracticeSession | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<PlacementAnswerMap>({});
  const [completion, setCompletion] = useState<PracticeCompletion | null>(null);
  const [masteryTracked, setMasteryTracked] = useState(false);
  const [directUnavailable, setDirectUnavailable] = useState<PracticeUnavailable | null>(null);
  const [isFinishing, setIsFinishing] = useState(false);
  const startTimeRef = useRef<number>(Date.now());
  const directRequestStartedRef = useRef(false);
  // Refs update synchronously — needed so a double-click on Finish
  // cannot call completePracticeSession twice before React re-renders.
  const finishingRef = useRef(false);
  const requestedSkill = directRequest?.skill ?? null;
  const requestedLevel = directRequest?.level ?? null;
  const hasDirectRequest = Boolean(requestedSkill && requestedLevel);

  useEffect(() => {
    getMyJourneySummary().then(setSummary);
    const params = new URLSearchParams(window.location.search);
    const skillValue = params.get("skill");
    const level = params.get("level");
    const skill = ALL_SKILLS.includes(skillValue as Skill)
      ? (skillValue as Skill)
      : null;
    setDirectRequest(skill && level ? { skill, level } : null);
  }, []);

  useEffect(() => {
    if (!requestedSkill || !requestedLevel || directRequestStartedRef.current) return;
    directRequestStartedRef.current = true;
    let cancelled = false;

    getPracticeSession(requestedSkill, requestedLevel).then((prepared) => {
      if (cancelled) return;
      if (isPracticeUnavailable(prepared)) {
        setDirectUnavailable(prepared);
        return;
      }

      finishingRef.current = false;
      startTimeRef.current = Date.now();
      setIsFinishing(false);
      setSession(prepared);
      setIndex(0);
      setAnswers({});
      setCompletion(null);
      setStep("questions");
      trackEvent("practice_started", {
        skill: requestedSkill,
        level: requestedLevel,
        questionCount: prepared.questions.length,
      });
    });

    return () => {
      cancelled = true;
    };
  }, [requestedLevel, requestedSkill]);

  useEffect(() => {
    if (!summary) return;
    let cancelled = false;

    Promise.all(
      summary.masteryBySkill.map(async (item) => {
        const result = await getPracticeSession(item.skill, summary.currentLevelSlug);
        return [item.skill, result] as const;
      })
    ).then((entries) => {
      if (cancelled) return;
      const next: Partial<Record<Skill, PracticeSession | PracticeUnavailable>> = {};
      for (const [skill, result] of entries) next[skill] = result;
      setAvailability(next);
    });
    return () => {
      cancelled = true;
    };
  }, [summary]);

  function beginPractice(skill: Skill, prepared: PracticeSession) {
    finishingRef.current = false;
    startTimeRef.current = Date.now();
    setIsFinishing(false);
    setSession(prepared);
    setIndex(0);
    setAnswers({});
    setCompletion(null);
    setMasteryTracked(false);
    setStep("questions");
    trackEvent("practice_started", { skill, questionCount: prepared.questions.length });
  }

  function startPractice(skill: Skill) {
    const prepared = availability[skill];
    if (!prepared || isPracticeUnavailable(prepared)) return;
    beginPractice(skill, prepared);
  }

  function finishSession() {
    if (finishingRef.current || !session) return;
    finishingRef.current = true;
    setIsFinishing(true);
    const shouldTrackMastery = Boolean(summary);
    const current =
      summary?.masteryBySkill.find((item) => item.skill === session.skill)?.percentage ?? 0;
    const minutesSpent = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 60000));
    const result = completePracticeSession(
      session,
      answers,
      current,
      minutesSpent,
      shouldTrackMastery
    );
    trackEvent("practice_completed", {
      skill: session.skill,
      correctCount: result.correctCount,
      total: result.totalCount,
    });
    setMasteryTracked(shouldTrackMastery);
    setCompletion(result);
    setStep("results");
    if (shouldTrackMastery) getMyJourneySummary().then(setSummary);
  }

  function returnToPick() {
    finishingRef.current = false;
    setIsFinishing(false);
    setStep("pick");
    setSession(null);
    setCompletion(null);
    setMasteryTracked(false);
    setAnswers({});
    setIndex(0);
  }

  const skillStyle = (skill: Skill) => ({ "--skill": SKILL_COLOR[skill], "--lv": SKILL_COLOR[skill] }) as CSSProperties;

  // ---------------------------------------------------------- Questions
  if (step === "questions" && session) {
    const question = session.questions[index];
    const total = session.questions.length;
    const hasAnswer = isQuestionAnswered(question, answers[question.id]);
    const { passage, questionText } = splitPrompt(question.prompt);
    const last = index === total - 1;

    function setAnswer(value: unknown) {
      setAnswers((prev) => ({ ...prev, [question.id]: value }));
    }

    function goNext() {
      if (index < total - 1) {
        setIndex((i) => i + 1);
        window.scrollTo({ top: 0 });
      } else {
        finishSession();
      }
    }

    return (
      <main className="kid-page tq" style={skillStyle(session.skill)}>
        <div className="max-w-2xl mx-auto px-6 pt-10">
          <div className="tq-qhead">
            <p className="tq-en">{P.sessionOf(t.skills[session.skill])}</p>
            <p className="tq-count">{t.test.questionOf(index + 1, total)}</p>
          </div>
          <div
            className="lesson-progress tq-progress"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={index}
            aria-label={t.test.questionOf(index + 1, total)}
          >
            {session.questions.map((q, i) => (
              <span
                key={q.id}
                className={cn(
                  "lesson-progress-seg",
                  i === index && "is-current",
                  i !== index && isQuestionAnswered(q, answers[q.id]) && "is-answered"
                )}
              />
            ))}
          </div>

          <div className="tq-card">
            {passage ? <div className="tq-passage" lang="en">{passage}</div> : null}
            <h2 className="lesson-prompt tq-prompt" lang="en">{questionText}</h2>
            <QuestionInput key={question.id} question={question} value={answers[question.id]} onChange={setAnswer} />
          </div>

          <div className="tq-nav">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={index === 0}
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
            >
              <ArrowLeft size={16} className="mr-2" aria-hidden="true" /> {t.test.back}
            </button>
            <button type="button" className="btn btn-primary btn-lg" disabled={!hasAnswer || isFinishing} onClick={goNext}>
              {last ? (
                <>
                  <CheckCircle2 size={18} className="mr-2" aria-hidden="true" /> {t.test.finish}
                </>
              ) : (
                <>
                  {t.test.next} <ArrowRight size={18} className="ml-2" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </div>
      </main>
    );
  }

  // ------------------------------------------------------------ Results
  if (step === "results" && completion) {
    const wrong = completion.review.filter((item) => !item.isCorrect).length;
    const pct = completion.sessionPercentage;
    return (
      <main className="kid-page tq" style={skillStyle(completion.skill)}>
        <div className="max-w-3xl mx-auto px-6 pt-10">
          <section className="tq-result" aria-labelledby="ws-done">
            <div className="tq-score" style={{ "--pct": `${pct}%` } as CSSProperties}>
              <span className="tq-score-num">{completion.correctCount}</span>
              <span className="tq-score-of">/ {completion.totalCount}</span>
            </div>
            <div className="tq-result-body">
              <p className="tq-en">{P.sessionOf(t.skills[completion.skill])}</p>
              <h1 id="ws-done" className="tq-result-title">{P.doneTitle}</h1>
              {masteryTracked ? (
                <>
                  <p className="ws-move">
                    <SkillIcon skill={completion.skill} size={20} /> {t.placement.pct(completion.previousMastery)}
                    <ArrowRight size={18} aria-hidden="true" /> {t.placement.pct(completion.newMastery)}
                  </p>
                  <p className="tq-honest">{P.skillMove}</p>
                </>
              ) : (
                <p className="tq-honest">{P.noBaseResult}</p>
              )}
            </div>
          </section>

          <div className="tq-actions">
            {summary ? (
              <>
                <button type="button" className="btn btn-primary btn-lg" onClick={returnToPick}>
                  <RotateCcw size={16} className="mr-2" aria-hidden="true" /> {P.another}
                </button>
                <Link href="/my-journey" className="btn btn-secondary btn-lg">
                  <MapIcon size={16} className="mr-2" aria-hidden="true" /> {P.toJourney}
                </Link>
              </>
            ) : (
              <>
                <Link href="/practice" className="btn btn-primary btn-lg">{P.browseMore}</Link>
                <Link href="/level-test" className="btn btn-secondary btn-lg">{t.nav.placement}</Link>
              </>
            )}
          </div>

          {wrong > 0 ? <p className="ws-note mb-4">{P.reviewSome(wrong)}</p> : null}
          <AssessmentReview items={completion.review} />
        </div>
      </main>
    );
  }

  if (
    summary === undefined ||
    directRequest === undefined ||
    (summary === null && hasDirectRequest && !directUnavailable)
  ) {
    return (
      <main className="max-w-2xl mx-auto px-6 py-16">
        <p className="text-small text-ink-soft">{P.loading}</p>
      </main>
    );
  }

  // ------------------------------------------- No level test result yet
  if (summary === null) {
    return (
      <main className="kid-page tq">
        <div className="max-w-md mx-auto px-6 tq-end">
          <h1 className="tq-title">{directUnavailable ? P.unavailableTitle : P.browseTitle}</h1>
          <p className="tq-lead">{directUnavailable ? unavailableText(directUnavailable, P) : P.browseText}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/practice" className="btn btn-primary btn-lg">{P.browseMore}</Link>
            <Link href="/level-test" className="btn btn-secondary btn-lg">{t.nav.placement}</Link>
          </div>
        </div>
      </main>
    );
  }

  // --------------------------------------------------------------- Pick
  const weakestTwo = [...summary.masteryBySkill].sort((a, b) => a.percentage - b.percentage).slice(0, 2);
  const weakestSet = new Set(weakestTwo.map((w) => w.skill));
  const availabilityReady = summary.masteryBySkill.every((item) => Boolean(availability[item.skill]));
  const availableSkills = summary.masteryBySkill.filter((item) => {
    const prepared = availability[item.skill];
    return prepared && !isPracticeUnavailable(prepared) && !weakestSet.has(item.skill);
  });

  return (
    <main className="kid-page">
      <header className="kid-page-head">
        <div className="max-w-4xl mx-auto px-6">
          <p className="tq-en" lang="en">{P.en}</p>
          <h1 className="kid-page-title">{P.pickTitle}</h1>
          <p className="kid-page-lead">{P.pickLead}</p>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6">
        <h2 className="kid-h2-left">{P.weakest}</h2>
        <p className="text-small text-ink-soft">{P.weakestSub}</p>
        <ul className="ws-grid">
          {weakestTwo.map((item) => (
            <SkillPracticeCard
              key={item.skill}
              skill={item.skill}
              percentage={item.percentage}
              prepared={availability[item.skill]}
              onStart={startPractice}
              focus
            />
          ))}
        </ul>

        <h2 className="kid-h2-left">{P.all}</h2>
        <p className="text-small text-ink-soft">{P.allSub}</p>
        {!availabilityReady ? (
          <p className="ws-note my-6">{P.checking}</p>
        ) : availableSkills.length === 0 ? (
          <p className="ws-note my-6">{P.noneAtLevel}</p>
        ) : (
          <ul className="ws-grid">
            {availableSkills.map((item) => (
              <SkillPracticeCard
                key={item.skill}
                skill={item.skill}
                percentage={item.percentage}
                prepared={availability[item.skill]}
                onStart={startPractice}
              />
            ))}
          </ul>
        )}

        <Link href="/my-journey" className="lh-back">
          <ArrowLeft size={16} aria-hidden="true" /> {P.toJourney}
        </Link>
      </div>
    </main>
  );
}
