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
import { SKILL_COLOR } from "@/constants/skillTheme";
import { useI18n } from "@/lib/i18n/client";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { SkillIcon } from "@/components/brand/SkillIcon";
import { JourneyRoute } from "@/components/journey/JourneyRoute";
import { StudyCalendar } from "@/components/journey/StudyCalendar";
import { readSession } from "@/lib/authSession";
import { trackEvent } from "@/services/analyticsService";
import { formatDate } from "@/lib/formatDate";
import { cn } from "@/components/lib/cn";
import { CAMBRIDGE_EXAMS } from "@/constants/cambridgeExams";

function masteryWord(p: number, J: Dictionary["journey"]) {
  if (p >= 75) return J.strong;
  if (p >= 50) return J.developing;
  return J.focus;
}

export default function MyJourneyPage() {
  const { t, lang } = useI18n();
  const J = t.journey;
  const levelName = (slug: string) => {
    const m = getTestLevelBySlug(slug);
    return `${m?.shortLabel ?? ""} ${t.levelNames[slug] ?? m?.title ?? slug}`.trim();
  };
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
        <p className="text-small text-ink-soft">{J.loading}</p>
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
  const step = summary.recommendedNextStep;
  const next =
    step.kind === "lesson"
      ? { title: step.ref ?? step.label, text: J.nextLessonText }
      : step.kind === "test"
        ? { title: J.nextTest, text: J.nextTestText }
        : step.kind === "progressCheck"
          ? { title: J.nextCheck, text: J.nextCheckText }
          : step.kind === "nextLevel"
            ? { title: J.nextLevel(levelName(step.ref ?? "")), text: J.nextLevelText(levelName(summary.currentLevelSlug)) }
            : step.kind === "allDone"
              ? { title: J.allDone, text: J.allDoneText }
              : { title: J.soon(levelName(step.ref ?? summary.currentLevelSlug)), text: J.soonText };

  return (
    <main className="journey">
      {/* ------------------------------------------------------- Hero */}
      <section className="journey-hero">
        <div className="max-w-5xl mx-auto px-6">
          <h1 className="journey-title">{name ? J.titleNamed(name) : J.title}</h1>
          <p className="journey-lead">
            {start && start.slug !== summary.currentLevelSlug
              ? J.startedMoved(start.shortLabel, levelName(summary.currentLevelSlug))
              : J.startedHere(levelName(summary.currentLevelSlug))}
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
        <section className="journey-now" aria-label={J.nowLabel}>
          <div className="journey-next">
            <p className="journey-next-label">{J.nextLabel}</p>
            <h2 className="journey-next-title" lang={step.kind === "lesson" ? "en" : undefined}>{next.title}</h2>
            <p className="journey-next-text">{next.text}</p>
            {summary.recommendedNextStep.href ? (
              <Link href={summary.recommendedNextStep.href} className="btn btn-lg journey-next-btn">
                {J.continue} <ArrowRight size={18} className="ml-2" aria-hidden="true" />
              </Link>
            ) : null}
          </div>

          <div className="journey-card journey-checklist">
            <div className="journey-card-head">
              <div>
                <h2 className="journey-h2">{levelName(summary.currentLevelSlug)}</h2>
                <p className="text-small text-ink-soft">
                  {J.stepsDone(levelDone, summary.levelItems.length)}
                </p>
              </div>
              <Link href={`/tests/${summary.currentLevelSlug}`} className="journey-link">
                {J.openLevel}
              </Link>
            </div>
            <div className="journey-bar" role="progressbar" aria-valuenow={summary.overallProgress.percentage} aria-valuemin={0} aria-valuemax={100} aria-label={J.stepsDone(levelDone, summary.levelItems.length)}>
              <span style={{ width: `${summary.overallProgress.percentage}%` }} />
            </div>
            <ol className="journey-steps">
              {summary.levelItems.map((item) => (
                <li key={`${item.type}-${item.id}`} className={cn(item.completed && "is-done")}>
                  <span className="journey-step-mark" aria-hidden="true">
                    {item.completed ? <Check size={13} strokeWidth={3} /> : null}
                  </span>
                  <Link href={item.href} lang={item.type === "lesson" ? "en" : undefined}>
                    {item.type === "test" ? t.test.mixedName : item.type === "progressCheck" ? t.test.checkName : item.title}
                  </Link>
                  <span className="sr-only">{item.completed ? J.done : J.notDone}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* -------------------------------------------------- Skills */}
        <section className="journey-section" aria-labelledby="skills-heading">
          <div className="journey-section-head">
            <div>
              <h2 id="skills-heading" className="journey-h2">{J.skillsTitle}</h2>
              <p className="text-small text-ink-soft">
                {J.skillsSub}
              </p>
            </div>
            <Link href="/practice/weakest-skill" className="btn btn-secondary">
              {J.practise(t.skills[summary.weakestSkill])}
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
                      <SkillIcon skill={skill} size={16} /> {t.skills[skill]}
                      <span className="lh-skill-en" lang="en">{t.skillsEn[skill]}</span>
                    </span>
                    <span className="journey-skill-pct">{t.placement.pct(percentage)}</span>
                  </div>
                  <div className="journey-skill-track" role="progressbar" aria-valuenow={percentage} aria-valuemin={0} aria-valuemax={100} aria-label={t.skills[skill]}>
                    {base !== undefined && delta !== 0 ? (
                      <span className="journey-skill-base" style={{ left: `${Math.min(100, Math.max(0, base))}%` }} aria-hidden="true" />
                    ) : null}
                    <span className="journey-skill-fill" style={{ width: `${percentage}%` }} />
                  </div>
                  <div className="journey-skill-bottom">
                    <span className="text-small text-ink-soft">{weakest ? J.focusSkill : masteryWord(percentage, J)}</span>
                    <span className={cn("journey-delta", delta > 0 && "is-up", delta < 0 && "is-down")}>
                      {delta > 0 ? <ArrowUpRight size={14} aria-hidden="true" /> : delta < 0 ? <ArrowDownRight size={14} aria-hidden="true" /> : <Minus size={14} aria-hidden="true" />}
                      {delta === 0 ? J.noChange : J.change(delta)}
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
            <h2 id="rhythm-heading" className="journey-h2 mb-4">{J.rhythmTitle}</h2>
            <StudyCalendar dates={summary.studyDates} />
          </div>
          <dl className="journey-totals">
            <div>
              <dt>{J.time}</dt>
              <dd>{J.minutes(summary.totals.minutes)}</dd>
            </div>
            <div>
              <dt>{J.days}</dt>
              <dd>{summary.totals.days}</dd>
            </div>
            <div>
              <dt>{J.lessons}</dt>
              <dd>{summary.totals.lessons}</dd>
            </div>
            <div>
              <dt>{J.tests}</dt>
              <dd>{summary.totals.tests}</dd>
            </div>
          </dl>
        </section>

        {/* ------------------------------------ Activity + milestones */}
        <section className="journey-section journey-two" aria-label={J.history}>
          <div className="journey-card">
            <h2 className="journey-h2 mb-4">{J.recent}</h2>
            {summary.recentActivity.length ? (
              <ol className="journey-feed">
                {summary.recentActivity.map((a) => (
                  <li key={`${a.kind}-${a.href}-${a.at}`}>
                    <span className={cn("journey-feed-icon", `is-${a.kind}`)} aria-hidden="true">
                      {a.kind === "lesson" ? <BookOpen size={15} /> : <ClipboardCheck size={15} />}
                    </span>
                    <div className="min-w-0">
                      <Link href={a.href} className="journey-feed-title">
                        <span lang={a.kind === "lesson" ? "en" : undefined}>
                          {a.kind === "test" ? t.test.mixedName : a.kind === "progressCheck" ? t.test.checkName : a.title}
                        </span>{" "}
                        <span className="text-ink-soft">· {a.levelLabel}</span>
                      </Link>
                      <p className="text-small text-ink-soft">
                        {a.kind === "lesson"
                          ? J.actLesson(Boolean(a.correctFirstTry))
                          : a.correct !== undefined && a.total !== undefined
                            ? J.actScore(a.correct, a.total)
                            : a.detail}{" "}
                        · {formatDate(a.at, lang)}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-small text-ink-soft">
                {J.recentEmpty}
              </p>
            )}
          </div>

          <div className="journey-card">
            <h2 className="journey-h2 mb-4">{J.milestones}</h2>
            {summary.milestones.length ? (
              <ol className="journey-feed">
                {summary.milestones.map((m) => (
                  <li key={m.id}>
                    <span className="journey-feed-icon is-milestone" aria-hidden="true"><Trophy size={15} /></span>
                    <div>
                      <p className="journey-feed-title">{m.isBridge ? J.bridgeLabel : J.milestoneLabel(levelName(m.id))}</p>
                      <p className="text-small text-ink-soft">{formatDate(m.achievedAt, lang)}</p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-small text-ink-soft mb-4">
                {J.milestoneEmpty}
              </p>
            )}
            {summary.placementCompletedAt ? (
              <p className="journey-origin">
                <Flag size={14} aria-hidden="true" /> {J.placement(start?.shortLabel ?? summary.cefr, formatDate(summary.placementCompletedAt, lang))}{" "}
                <Link href="/level-test" className="underline underline-offset-2">{J.retake}</Link>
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
                <h2 className="journey-h2">{J.examTitle(exam.name)}</h2>
                <p className="text-small text-ink-soft">{J.examText}</p>
              </div>
              <Link href={`/exams/${exam.slug}`} className="btn btn-secondary">{J.examMore(exam.name)}</Link>
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}

function EmptyJourney() {
  const { t } = useI18n();
  const J = t.journey;
  return (
    <main className="max-w-3xl mx-auto px-6 py-20">
      <h1 className="journey-title text-center">{J.emptyTitle}</h1>
      <p className="journey-lead text-center mx-auto">{J.emptyLead}</p>
      <ul className="journey-empty">
        <li><Flag size={18} aria-hidden="true" /> {J.empty1}</li>
        <li><ArrowRight size={18} aria-hidden="true" /> {J.empty2}</li>
        <li><ArrowUpRight size={18} aria-hidden="true" /> {J.empty3}</li>
        <li><Trophy size={18} aria-hidden="true" /> {J.empty4}</li>
      </ul>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/level-test" className="btn btn-primary btn-lg">{J.emptyCta}</Link>
        <Link href="/learn" className="btn btn-secondary btn-lg">{J.emptyBrowse}</Link>
      </div>
    </main>
  );
}
