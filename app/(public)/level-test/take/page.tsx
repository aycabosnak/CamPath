"use client";

/**
 * app/(public)/level-test/take/page.tsx
 *
 * Experience Blueprint 1.1 — Placement Test in progress.
 *
 * Timed Test sprint: session (deadline + index + answers) now
 * persists via services/testTimerService.ts so a refresh resumes
 * exactly where the learner left off, with the countdown continuing
 * from real elapsed wall-clock time — not reset, not paused.
 *
 * The question-rendering engine (QuestionInput/isQuestionAnswered)
 * still lives in components/practice/QuestionInput.tsx, unchanged by
 * this sprint — reused exactly as before.
 */
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { getPlacementQuestions, computeResults, type PlacementAnswerMap } from "@/services/placementTestService";
import type { PlacementQuestion } from "@/lib/mock-data/placementQuestions";
import {
  readSession,
  writeSession,
  clearSession,
  createNewSession,
  getRemainingMs,
  formatMmSs,
  type TimedTestSession,
} from "@/services/testTimerService";
import type { CSSProperties } from "react";
import { ArrowRight, CheckCircle2, Hourglass, Timer } from "lucide-react";
import { SKILL_COLOR } from "@/constants/skillTheme";
import { SkillIcon } from "@/components/brand/SkillIcon";
import { useI18n } from "@/lib/i18n/client";
import { cn } from "@/components/lib/cn";
import { QuestionInput, isQuestionAnswered } from "@/components/practice/QuestionInput";
import { PLACEMENT_RESULT_STORAGE_KEY } from "@/constants/storageKeys";
import { PROGRESS_CHANGED_EVENT } from "@/services/progressService";
import { trackEvent } from "@/services/analyticsService";

const FIVE_MIN_MS = 5 * 60 * 1000;
const ONE_MIN_MS = 60 * 1000;
const PLACEMENT_LISTENING_MAX_PLAYS = 2;

export default function LevelTestTakePage() {
  const router = useRouter();
  const { t } = useI18n();
  const P = t.placement;
  const [questions, setQuestions] = useState<PlacementQuestion[] | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<PlacementAnswerMap>({});
  const [listeningPlays, setListeningPlays] = useState<Record<string, number>>({});
  const [remainingMs, setRemainingMs] = useState<number | null>(null);
  const [timeExpired, setTimeExpired] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const announcedRef = useRef<Set<string>>(new Set());
  const sessionRef = useRef<TimedTestSession | null>(null);

  // Load questions + resume or create the timed session.
  useEffect(() => {
    getPlacementQuestions().then(setQuestions);

    let session = readSession();
    if (session) {
      const remaining = getRemainingMs(session);
      if (remaining <= 0) {
        // Time already ran out while the learner was away.
        setTimeExpired(true);
        setAnswers(session.answers);
        setListeningPlays(session.listeningPlays ?? {});
        sessionRef.current = session;
        return;
      }
      setIndex(session.index);
      setAnswers(session.answers);
      setListeningPlays(session.listeningPlays ?? {});
    } else {
      session = createNewSession();
      trackEvent("level_test_started");
    }
    sessionRef.current = session;
    setRemainingMs(getRemainingMs(session));
  }, []);

  // Countdown tick — recomputed from the absolute deadline every
  // second, never decremented directly (see testTimerService.ts).
  useEffect(() => {
    if (!sessionRef.current || timeExpired) return;
    const interval = setInterval(() => {
      const session = sessionRef.current!;
      const remaining = getRemainingMs(session);
      setRemainingMs(remaining);

      if (remaining <= FIVE_MIN_MS && !announcedRef.current.has("five")) {
        announcedRef.current.add("five");
        setAnnouncement(P.say5);
      }
      if (remaining <= ONE_MIN_MS && !announcedRef.current.has("one")) {
        announcedRef.current.add("one");
        setAnnouncement(P.say1);
      }

      if (remaining <= 0) {
        clearInterval(interval);
        setAnnouncement(P.sayUp);
        setTimeExpired(true);
      }
    }, 1000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeExpired]);

  function persist(
    nextIndex: number,
    nextAnswers: PlacementAnswerMap,
    nextPlays: Record<string, number>
  ) {
    if (!sessionRef.current) return;
    const updated: TimedTestSession = {
      ...sessionRef.current,
      index: nextIndex,
      answers: nextAnswers,
      listeningPlays: nextPlays,
    };
    sessionRef.current = updated;
    writeSession(updated);
  }

  const style = { "--lv": "var(--tone-1)" } as CSSProperties;

  if (!questions) {
    return (
      <main className="max-w-2xl mx-auto px-6 py-16">
        <p className="text-small text-ink-soft">{P.loading}</p>
      </main>
    );
  }

  function finishTest(completedOnTime: boolean) {
    const result = { ...computeResults(questions!, answers, completedOnTime), completedAt: new Date().toISOString() };
    trackEvent("level_test_completed", { stage: result.stage, cefr: result.cefr, completedOnTime });
    localStorage.setItem(PLACEMENT_RESULT_STORAGE_KEY, JSON.stringify(result));
    window.dispatchEvent(new Event(PROGRESS_CHANGED_EVENT));
    clearSession();
    router.push("/level-test/results");
  }

  if (timeExpired) {
    return (
      <main className="kid-page tq" style={style}>
        <div className="max-w-md mx-auto px-6 tq-end">
          <span className="tq-intro-icon" aria-hidden="true">
            <Hourglass size={34} />
          </span>
          <h1 className="tq-title">{P.upTitle}</h1>
          <p className="tq-lead">{P.upText}</p>
          <button type="button" className="btn btn-primary btn-lg" onClick={() => finishTest(false)}>
            {P.upCta} <ArrowRight size={18} className="ml-2" aria-hidden="true" />
          </button>
        </div>
      </main>
    );
  }

  const question = questions[index];
  const total = questions.length;
  const hasAnswer = isQuestionAnswered(question, answers[question.id]);
  const at = question.prompt.indexOf("\n\n");
  const passage = at === -1 ? null : question.prompt.slice(0, at);
  const prompt = at === -1 ? question.prompt : question.prompt.slice(at + 2);

  function setAnswer(value: unknown) {
    const nextAnswers = { ...answers, [question.id]: value };
    setAnswers(nextAnswers);
    persist(index, nextAnswers, listeningPlays);
  }

  function goNext() {
    if (index < total - 1) {
      const nextIndex = index + 1;
      setIndex(nextIndex);
      persist(nextIndex, answers, listeningPlays);
      window.scrollTo({ top: 0 });
    } else {
      finishTest(true);
    }
  }

  function handleListeningPlayAttempt() {
    const used = listeningPlays[question.id] ?? 0;
    if (used >= PLACEMENT_LISTENING_MAX_PLAYS) return;
    const nextPlays = { ...listeningPlays, [question.id]: used + 1 };
    setListeningPlays(nextPlays);
    persist(index, answers, nextPlays);
  }

  const warningLevel =
    remainingMs !== null && remainingMs <= ONE_MIN_MS
      ? "critical"
      : remainingMs !== null && remainingMs <= FIVE_MIN_MS
      ? "warning"
      : "normal";
  const last = index === total - 1;

  return (
    <main className="kid-page tq" style={style}>
      <div aria-live="assertive" className="sr-only">{announcement}</div>
      <div className="max-w-2xl mx-auto px-6 pt-10">
        <div className="tq-qhead">
          <p className="tq-en">
            {P.title} · <span lang="en">{P.en}</span>
          </p>
          {remainingMs !== null && (
            <div
              role="timer"
              className={cn("tq-timer", warningLevel === "warning" && "is-warning", warningLevel === "critical" && "is-critical")}
              aria-label={P.timeLeft(formatMmSs(remainingMs))}
            >
              <Timer size={16} aria-hidden="true" />
              <span aria-hidden="true">{formatMmSs(remainingMs)}</span>
            </div>
          )}
        </div>
        {warningLevel !== "normal" ? (
          <p className="tq-timer-note mb-2" style={{ color: warningLevel === "critical" ? "#B3264F" : "#8A5A00" }}>
            {warningLevel === "critical" ? P.lessThan1 : P.lessThan5}
          </p>
        ) : null}
        <p className="tq-count mb-2">{P.questionOf(index + 1, total)}</p>
        <div
          className="lv-bar tq-bar"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={index}
          aria-label={P.questionOf(index + 1, total)}
        >
          <span style={{ width: `${Math.round((index / total) * 100)}%` }} />
        </div>

        <div className="tq-card">
          <span className="tq-skill-chip" style={{ "--skill": SKILL_COLOR[question.skill] } as CSSProperties}>
            <SkillIcon skill={question.skill} size={16} /> {t.skills[question.skill]}
            <span className="tq-skill-chip-en" lang="en">{t.skillsEn[question.skill]}</span>
          </span>
          {passage ? <div className="tq-passage" lang="en">{passage}</div> : null}
          <h2 className="lesson-prompt tq-prompt" lang="en">{prompt}</h2>
          <QuestionInput
            key={question.id}
            question={question}
            value={answers[question.id]}
            onChange={setAnswer}
            audioPlayLimit={
              question.task_type === "audio_multiple_choice"
                ? {
                    maxPlays: PLACEMENT_LISTENING_MAX_PLAYS,
                    playsUsed: listeningPlays[question.id] ?? 0,
                    onPlayAttempt: handleListeningPlayAttempt,
                  }
                : undefined
            }
          />
        </div>

        <div className="tq-nav tq-nav-end">
          <button type="button" className="btn btn-primary btn-lg" disabled={!hasAnswer} onClick={goNext}>
            {last ? (
              <>
                <CheckCircle2 size={18} className="mr-2" aria-hidden="true" /> {P.finish}
              </>
            ) : (
              <>
                {P.next} <ArrowRight size={18} className="ml-2" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </div>
    </main>
  );
}
