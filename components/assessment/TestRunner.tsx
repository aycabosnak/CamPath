"use client";

/**
 * components/assessment/TestRunner.tsx
 *
 * One test screen for both level tests (Mixed Test and Progress /
 * Bridge Check): a short intro, one question at a time, then the
 * result with a per-skill breakdown and the answer review.
 *
 * The runner only owns the flow and the display. Scoring uses the
 * shared isAnswerCorrect rule, and recording stays with the page via
 * onComplete, so Mixed Tests and Progress Checks keep writing to
 * progress exactly as before.
 */
import { useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, ClipboardCheck, Flag, Layers, Lightbulb, Trophy } from "lucide-react";
import type { Skill } from "@/components/types";
import type { PlacementQuestion } from "@/lib/mock-data/placementQuestions";
import { isAnswerCorrect, type PlacementAnswerMap } from "@/services/placementTestService";
import { buildAssessmentReview } from "@/services/assessmentReviewService";
import { QuestionInput, isQuestionAnswered } from "@/components/practice/QuestionInput";
import { AssessmentReview } from "@/components/assessment/AssessmentReview";
import { SkillIcon } from "@/components/brand/SkillIcon";
import { SKILL_COLOR } from "@/constants/skillTheme";
import { levelColor } from "@/constants/levelTheme";
import { getTestLevelBySlug } from "@/constants/testLevels";
import { useI18n } from "@/lib/i18n/client";
import { cn } from "@/components/lib/cn";

export type TestKind = "mixed" | "check" | "bridge";

type Stage = "intro" | "questions" | "listening" | "done";

export interface TestResult {
  correct: number;
  total: number;
  bySkill: { skill: Skill; correct: number; total: number }[];
}

/** Splits "passage\n\nquestion" prompts so the passage can be shown as a reading card. */
function splitPrompt(prompt: string): { passage: string | null; question: string } {
  const at = prompt.indexOf("\n\n");
  if (at === -1) return { passage: null, question: prompt };
  return { passage: prompt.slice(0, at), question: prompt.slice(at + 2) };
}

export function TestRunner({
  levelSlug,
  kind,
  questions,
  explanations,
  listeningPlaceholder = false,
  onComplete,
  actions,
}: {
  levelSlug: string;
  kind: TestKind;
  questions: PlacementQuestion[];
  explanations: Parameters<typeof buildAssessmentReview>[2];
  listeningPlaceholder?: boolean;
  /** Called once, when the learner finishes. The page records the result here. */
  onComplete: (answers: PlacementAnswerMap, result: TestResult) => void;
  /** Buttons for the result screen. */
  actions: (result: TestResult) => ReactNode;
}) {
  const { t } = useI18n();
  const T = t.test;
  const meta = getTestLevelBySlug(levelSlug);
  const levelName = t.levelNames[levelSlug] ?? meta?.title ?? levelSlug;
  const [stage, setStage] = useState<Stage>("intro");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<PlacementAnswerMap>({});
  const [result, setResult] = useState<TestResult | null>(null);
  const questionRef = useRef<HTMLHeadingElement>(null);

  const total = questions.length;
  const name = kind === "mixed" ? T.mixedName : kind === "bridge" ? T.bridgeName : T.checkName;
  const nameEn = kind === "mixed" ? T.mixedEn : kind === "bridge" ? T.bridgeEn : T.checkEn;
  const skills = useMemo(() => Array.from(new Set(questions.map((q) => q.skill))), [questions]);
  const minutes = Math.max(3, Math.round(total * 1.2));
  const style = { "--lv": levelColor(levelSlug) } as CSSProperties;

  function focusQuestion() {
    requestAnimationFrame(() => questionRef.current?.focus());
  }

  function finish() {
    const map = new Map<Skill, { correct: number; total: number }>();
    let correct = 0;
    for (const q of questions) {
      const ok = isAnswerCorrect(q, answers[q.id]);
      if (ok) correct += 1;
      const e = map.get(q.skill) ?? { correct: 0, total: 0 };
      e.total += 1;
      if (ok) e.correct += 1;
      map.set(q.skill, e);
    }
    const r: TestResult = {
      correct,
      total,
      bySkill: Array.from(map, ([skill, v]) => ({ skill, ...v })),
    };
    setResult(r);
    onComplete(answers, r);
    setStage("done");
    window.scrollTo({ top: 0 });
  }

  function goNext() {
    if (index < total - 1) {
      setIndex((i) => i + 1);
      focusQuestion();
    } else if (listeningPlaceholder) {
      setStage("listening");
    } else {
      finish();
    }
  }

  function goBack() {
    if (index > 0) {
      setIndex((i) => i - 1);
      focusQuestion();
    }
  }

  const head = (
    <div className="tq-top">
      <Link href={`/tests/${levelSlug}`} className="lh-back">
        <ArrowLeft size={16} aria-hidden="true" /> {meta?.shortLabel} {levelName}
      </Link>
    </div>
  );

  // ---------- Intro
  if (stage === "intro") {
    return (
      <main className="kid-page tq" style={style}>
        <div className="max-w-2xl mx-auto px-6 pt-10">
          {head}
          <section className="tq-intro">
            <span className="tq-intro-icon" aria-hidden="true">
              {kind === "mixed" ? <ClipboardCheck size={34} /> : <Flag size={34} />}
            </span>
            <p className="tq-en" lang="en">{nameEn}</p>
            <h1 className="tq-title">{name}</h1>
            <p className="tq-lead">{kind === "mixed" ? T.introMixed : T.introCheck}</p>

            <ul className="tq-facts">
              <li>
                <Layers size={20} aria-hidden="true" /> {T.introQuestions(total)}
              </li>
              <li>
                <Clock size={20} aria-hidden="true" /> {T.introTime(minutes)}
              </li>
              <li>
                <span className="tq-fact-skills" aria-hidden="true">
                  {skills.slice(0, 4).map((s) => (
                    <span key={s} style={{ color: SKILL_COLOR[s] }}>
                      <SkillIcon skill={s} size={18} />
                    </span>
                  ))}
                </span>
                {T.introSkills}
              </li>
            </ul>

            <div className="tq-tips">
              <p className="tq-tips-title">
                <Lightbulb size={18} aria-hidden="true" /> {T.tips}
              </p>
              <ul>
                <li>{T.tip1}</li>
                <li>{T.tip2}</li>
                <li>{T.tip3}</li>
              </ul>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-lg tq-start"
              onClick={() => {
                setStage("questions");
                focusQuestion();
              }}
            >
              {T.start} <ArrowRight size={18} className="ml-2" aria-hidden="true" />
            </button>
          </section>
        </div>
      </main>
    );
  }

  // ---------- Listening placeholder (honest: no fake audio)
  if (stage === "listening") {
    return (
      <main className="kid-page tq" style={style}>
        <div className="max-w-2xl mx-auto px-6 pt-10">
          {head}
          <div className="tq-card">
            <p className="tq-lead">🎧 {T.listeningSoon}</p>
            <button type="button" className="btn btn-primary btn-lg" onClick={finish}>
              {T.finishTest}
            </button>
          </div>
        </div>
      </main>
    );
  }

  // ---------- Result
  if (stage === "done" && result) {
    const pct = result.total ? Math.round((result.correct / result.total) * 100) : 0;
    const message = pct >= 80 ? T.great : pct >= 50 ? T.good : T.keepGoing;
    const sub = pct >= 80 ? T.greatSub : pct >= 50 ? T.goodSub : T.keepGoingSub;
    const review = buildAssessmentReview(questions, answers, explanations);
    return (
      <main className="kid-page tq" style={style}>
        <div className="max-w-3xl mx-auto px-6 pt-10">
          {head}

          {kind !== "mixed" ? (
            <div className="tq-milestone" role="status">
              <span className="tq-milestone-icon" aria-hidden="true">
                <Trophy size={30} />
              </span>
              <div>
                <p className="tq-milestone-title">{T.milestone}</p>
                <p className="tq-milestone-text">{T.milestoneText(`${meta?.shortLabel ?? ""} ${levelName}`.trim())}</p>
              </div>
            </div>
          ) : null}

          <section className="tq-result" aria-labelledby="tq-result-title">
            <div className="tq-score" style={{ "--pct": `${pct}%` } as CSSProperties}>
              <span className="tq-score-num">{result.correct}</span>
              <span className="tq-score-of">/ {result.total}</span>
            </div>
            <div className="tq-result-body">
              <p className="tq-en">
                {name} · <span lang="en">{nameEn}</span>
              </p>
              <h1 id="tq-result-title" className="tq-result-title">{message}</h1>
              <p className="tq-sub">{sub}</p>
              <p className="tq-honest">{T.honest}</p>
            </div>
          </section>

          <section className="tq-skills" aria-labelledby="tq-skills-title">
            <h2 id="tq-skills-title" className="kid-h2-left">{T.bySkill}</h2>
            <ul>
              {result.bySkill.map((s) => {
                const p = Math.round((s.correct / s.total) * 100);
                return (
                  <li key={s.skill} style={{ "--skill": SKILL_COLOR[s.skill] } as CSSProperties}>
                    <span className="tq-skill-icon" aria-hidden="true">
                      <SkillIcon skill={s.skill} size={20} />
                    </span>
                    <span className="tq-skill-name">
                      {t.skills[s.skill]} <span className="lh-skill-en" lang="en">{t.skillsEn[s.skill]}</span>
                    </span>
                    <span className="tq-skill-bar" aria-hidden="true">
                      <span style={{ width: `${p}%` }} />
                    </span>
                    <span className="tq-skill-num">
                      {s.correct}/{s.total}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>

          <div className="tq-actions">{actions(result)}</div>

          <AssessmentReview items={review} />
        </div>
      </main>
    );
  }

  // ---------- Questions
  const question = questions[index];
  const value = answers[question.id];
  const hasAnswer = isQuestionAnswered(question, value);
  const { passage, question: prompt } = splitPrompt(question.prompt);
  const last = index === total - 1 && !listeningPlaceholder;

  return (
    <main className="kid-page tq" style={style}>
      <div className="max-w-2xl mx-auto px-6 pt-10">
        <div className="tq-qhead">
          <p className="tq-en">
            {name} · <span lang="en">{nameEn}</span>
          </p>
          <p className="tq-count">{T.questionOf(index + 1, total)}</p>
        </div>
        <div
          className="lesson-progress tq-progress"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={index}
          aria-label={T.questionOf(index + 1, total)}
        >
          {questions.map((q, i) => (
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
          <span className="tq-skill-chip" style={{ "--skill": SKILL_COLOR[question.skill] } as CSSProperties}>
            <SkillIcon skill={question.skill} size={16} /> {t.skills[question.skill]}
            <span className="tq-skill-chip-en" lang="en">{t.skillsEn[question.skill]}</span>
          </span>

          {passage ? (
            <div className="tq-passage" lang="en">{passage}</div>
          ) : null}
          <h2 ref={questionRef} tabIndex={-1} className="lesson-prompt tq-prompt" lang="en">
            {prompt}
          </h2>

          <QuestionInput
            key={question.id}
            question={question}
            value={value}
            onChange={(v) => setAnswers((prev) => ({ ...prev, [question.id]: v }))}
          />
        </div>

        <div className="tq-nav">
          <button type="button" className="btn btn-secondary" onClick={goBack} disabled={index === 0}>
            <ArrowLeft size={16} className="mr-2" aria-hidden="true" /> {T.back}
          </button>
          <button type="button" className="btn btn-primary btn-lg" onClick={goNext} disabled={!hasAnswer}>
            {last ? (
              <>
                <CheckCircle2 size={18} className="mr-2" aria-hidden="true" /> {T.finish}
              </>
            ) : (
              <>
                {T.next} <ArrowRight size={18} className="ml-2" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </div>
    </main>
  );
}
