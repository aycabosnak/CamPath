"use client";

/**
 * app/(auth)/my-journey/page.tsx
 *
 * My Journey: where you started, where you are, what to do next, and
 * how you are changing. Every number comes from services/myJourneyService.
 *
 * Reading order, top to bottom:
 *   1. Your route from A1 to C1 (start, finished levels, you are here)
 *   2. The next step, beside a checklist of the current level
 *   3. Skills, with the change since the Placement Test
 *   4. Study rhythm and totals
 *   5. Recent activity and milestones
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ClipboardCheck,
  Flag,
  Minus,
  Target,
  Trophy,
} from "lucide-react";
import { getMyJourneySummary, type MyJourneySummary } from "@/services/myJourneyService";
import { getTestLevelBySlug } from "@/constants/testLevels";
import { SKILL_COLOR, SKILL_LABEL } from "@/constants/skillTheme";
import { SkillIcon } from "@/components/brand/SkillIcon";
import { JourneyRoute } from "@/components/journey/JourneyRoute";
import { StudyCalendar } from "@/components/journey/StudyCalendar";
import { readSession } from "@/lib/authSession";
import { trackEvent } from "@/services/analyticsService";
import { formatDate } from "@/lib/formatDate";
import { cn } from "@/components/lib/cn";
import { CAMBRIDGE_EXAMS } from "@/constants/cambridgeExams";

function masteryWord(p: number) {
  if (p >= 75) return "Strong";
  if (p >= 50) return "Developing";
  return "Focus here";
}

function formatMinutes(total: number) {
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

export default function MyJourneyPage() {
  const [summary, setSummary] = useState<MyJourneySummary | null | undefined>(undefined);
  const [name, setName] = useState<string | null>(null);

  useEffect(() => {
    setName(readSession()?.user.displayName.split(" ")[0] ?? null);
    getMyJourneySummary().then((data) => {
      setSummary(data);
      trackEvent("my_journey_viewed", { hasPlacementResult: Boolean(data) });
    });
  }, []);

  if (summary === undefined) {
    return (
      <main className="max-w-5xl mx-auto px-6 py-16">
        <p className="text-small text-ink-soft">Loading your journey…</p>
      </main>
    );
  }

  if (summary === null) return <EmptyJourney />;

  const current = getTestLevelBySlug(summary.currentLevelSlug);
  const start = getTestLevelBySlug(summary.startLevelSlug);
  const completedLevels = summary.milestones.map((m) => m.id);
  const exam = CAMBRIDGE_EXAMS.find((e) => e.campathLevels[0] === summary.currentLevelSlug)
    ?? CAMBRIDGE_EXAMS.find((e) => e.campathLevels.includes(summary.currentLevelSlug));
  const levelDone = summary.levelItems.filter((i) => i.completed).length;

  return (
    <main className="journey">
      {/* ------------------------------------------------------- Hero */}
      <section className="journey-hero">
        <div className="max-w-5xl mx-auto px-6">
          <h1 className="journey-title">{name ? `${name}, here is your journey.` : "Your journey"}</h1>
          <p className="journey-lead">
            {start && start.slug !== summary.currentLevelSlug ? (
              <>You started at <strong>{start.shortLabel}</strong>{summary.placementCompletedAt ? ` on ${formatDate(summary.placementCompletedAt)}` : ""}. You are now working on <strong>{current?.title}</strong>.</>
            ) : (
              <>You are working on <strong>{current?.title}</strong>{summary.placementCompletedAt ? `, the level your Placement Test recommended on ${formatDate(summary.placementCompletedAt)}` : ""}.</>
            )}
          </p>
          <JourneyRoute
            currentSlug={summary.currentLevelSlug}
            startSlug={summary.startLevelSlug}
            completedSlugs={completedLevels}
          />
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-6">
        {/* ------------------------------------- Next step + checklist */}
        <section className="journey-now" aria-label="What to do now">
          <div className="journey-next">
            <p className="journey-next-label">Your next step</p>
            <h2 className="journey-next-title">{summary.recommendedNextStep.label}</h2>
            <p className="journey-next-text">{summary.recommendedNextStep.description}</p>
            {summary.recommendedNextStep.href ? (
              <Link href={summary.recommendedNextStep.href} className="btn btn-lg journey-next-btn">
                Continue <ArrowRight size={18} className="ml-2" aria-hidden="true" />
              </Link>
            ) : null}
          </div>

          <div className="journey-card journey-checklist">
            <div className="journey-card-head">
              <div>
                <h2 className="journey-h2">{current?.title}</h2>
                <p className="text-small text-ink-soft">
                  {levelDone} of {summary.levelItems.length} steps done
                </p>
              </div>
              <Link href={`/tests/${summary.currentLevelSlug}`} className="journey-link">
                Open level
              </Link>
            </div>
            <div className="journey-bar" role="progressbar" aria-valuenow={summary.overallProgress.percentage} aria-valuemin={0} aria-valuemax={100} aria-label={`${current?.shortLabel} completion`}>
              <span style={{ width: `${summary.overallProgress.percentage}%` }} />
            </div>
            <ol className="journey-steps">
              {summary.levelItems.map((item) => (
                <li key={`${item.type}-${item.id}`} className={cn(item.completed && "is-done")}>
                  <span className="journey-step-mark" aria-hidden="true">
                    {item.completed ? <Check size={13} strokeWidth={3} /> : null}
                  </span>
                  <Link href={item.href}>
                    {item.type === "test" ? `Mixed Test` : item.type === "progressCheck" ? "Progress Check" : item.title}
                  </Link>
                  <span className="sr-only">{item.completed ? "(done)" : "(not done yet)"}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* -------------------------------------------------- Skills */}
        <section className="journey-section" aria-labelledby="skills-heading">
          <div className="journey-section-head">
            <div>
              <h2 id="skills-heading" className="journey-h2">Your skills</h2>
              <p className="text-small text-ink-soft">
                Arrows show the change since your Placement Test.
              </p>
            </div>
            <Link href="/practice/weakest-skill" className="btn btn-secondary">
              Practise {SKILL_LABEL[summary.weakestSkill].toLowerCase()}
            </Link>
          </div>
          <ul className="journey-skills">
            {summary.masteryBySkill.map(({ skill, percentage }) => {
              const base = summary.baselineBySkill[skill];
              const delta = base === undefined ? 0 : percentage - base;
              const weakest = skill === summary.weakestSkill;
              return (
                <li key={skill} className={cn("journey-skill", weakest && "is-weakest")} style={{ ["--skill" as string]: SKILL_COLOR[skill] }}>
                  <div className="journey-skill-top">
                    <span className="journey-skill-name">
                      <SkillIcon skill={skill} size={16} /> {SKILL_LABEL[skill]}
                    </span>
                    <span className="journey-skill-pct">{percentage}%</span>
                  </div>
                  <div className="journey-skill-track" role="progressbar" aria-valuenow={percentage} aria-valuemin={0} aria-valuemax={100} aria-label={SKILL_LABEL[skill]}>
                    {base !== undefined && delta !== 0 ? (
                      <span className="journey-skill-base" style={{ left: `${Math.min(100, Math.max(0, base))}%` }} aria-hidden="true" />
                    ) : null}
                    <span className="journey-skill-fill" style={{ width: `${percentage}%` }} />
                  </div>
                  <div className="journey-skill-bottom">
                    <span className="text-small text-ink-soft">{weakest ? "Your focus skill" : masteryWord(percentage)}</span>
                    <span className={cn("journey-delta", delta > 0 && "is-up", delta < 0 && "is-down")}>
                      {delta > 0 ? <ArrowUpRight size={14} aria-hidden="true" /> : delta < 0 ? <ArrowDownRight size={14} aria-hidden="true" /> : <Minus size={14} aria-hidden="true" />}
                      {delta === 0 ? "No change yet" : `${delta > 0 ? "+" : ""}${delta} since placement`}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {/* ---------------------------------------------- Study rhythm */}
        <section className="journey-section journey-rhythm" aria-labelledby="rhythm-heading">
          <div>
            <h2 id="rhythm-heading" className="journey-h2 mb-4">Your study rhythm</h2>
            <StudyCalendar dates={summary.studyDates} />
          </div>
          <dl className="journey-totals">
            <div>
              <dt>Time studied</dt>
              <dd>{formatMinutes(summary.totals.minutes)}</dd>
            </div>
            <div>
              <dt>Days studied</dt>
              <dd>{summary.totals.days}</dd>
            </div>
            <div>
              <dt>Lessons finished</dt>
              <dd>{summary.totals.lessons}</dd>
            </div>
            <div>
              <dt>Tests taken</dt>
              <dd>{summary.totals.tests}</dd>
            </div>
          </dl>
        </section>

        {/* ------------------------------------ Activity + milestones */}
        <section className="journey-section journey-two" aria-label="History">
          <div className="journey-card">
            <h2 className="journey-h2 mb-4">Recent activity</h2>
            {summary.recentActivity.length ? (
              <ol className="journey-feed">
                {summary.recentActivity.map((a) => (
                  <li key={`${a.kind}-${a.href}-${a.at}`}>
                    <span className={cn("journey-feed-icon", `is-${a.kind}`)} aria-hidden="true">
                      {a.kind === "lesson" ? <BookOpen size={15} /> : <ClipboardCheck size={15} />}
                    </span>
                    <div className="min-w-0">
                      <Link href={a.href} className="journey-feed-title">
                        {a.title} <span className="text-ink-soft">· {a.levelLabel}</span>
                      </Link>
                      <p className="text-small text-ink-soft">
                        {a.detail} · {formatDate(a.at)}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-small text-ink-soft">
                Lessons and tests you finish will appear here.
              </p>
            )}
          </div>

          <div className="journey-card">
            <h2 className="journey-h2 mb-4">Milestones</h2>
            {summary.milestones.length ? (
              <ol className="journey-feed">
                {summary.milestones.map((m) => (
                  <li key={m.id}>
                    <span className="journey-feed-icon is-milestone" aria-hidden="true"><Trophy size={15} /></span>
                    <div>
                      <p className="journey-feed-title">{m.label}</p>
                      <p className="text-small text-ink-soft">{formatDate(m.achievedAt)}</p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-small text-ink-soft mb-4">
                Finish a level&apos;s Progress Check to record your first milestone.
              </p>
            )}
            {summary.placementCompletedAt ? (
              <p className="journey-origin">
                <Flag size={14} aria-hidden="true" /> Placement Test: {start?.shortLabel ?? summary.cefr} on{" "}
                {formatDate(summary.placementCompletedAt)}.{" "}
                <Link href="/level-test" className="underline underline-offset-2">Retake</Link>
              </p>
            ) : null}
          </div>
        </section>

        {/* ------------------------------------------------ Exam goal */}
        {exam ? (
          <section className="journey-section">
            <div className="journey-exam">
              <span className="journey-exam-icon" aria-hidden="true"><Target size={22} /></span>
              <div>
                <h2 className="journey-h2">Your level leads to {exam.name}</h2>
                <p className="text-small text-ink-soft">
                  {exam.summary} See what the exam tests and how long it takes.
                </p>
              </div>
              <Link href={`/exams/${exam.slug}`} className="btn btn-secondary">About {exam.name}</Link>
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}

function EmptyJourney() {
  return (
    <main className="max-w-3xl mx-auto px-6 py-20">
      <h1 className="journey-title text-center">Your journey starts with one test.</h1>
      <p className="journey-lead text-center mx-auto">
        The Placement Test takes about 15 minutes. After it, this page shows:
      </p>
      <ul className="journey-empty">
        <li><Flag size={18} aria-hidden="true" /> where you start and your route to C1</li>
        <li><ArrowRight size={18} aria-hidden="true" /> the next lesson or test to do</li>
        <li><ArrowUpRight size={18} aria-hidden="true" /> how each of your skills changes over time</li>
        <li><Trophy size={18} aria-hidden="true" /> every level you finish</li>
      </ul>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/level-test" className="btn btn-primary btn-lg">Take the Placement Test</Link>
        <Link href="/learn" className="btn btn-secondary btn-lg">Browse levels</Link>
      </div>
    </main>
  );
}
