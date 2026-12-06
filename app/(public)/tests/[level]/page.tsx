"use client";

/**
 * Level page: everything for one level in one place, for young learners.
 * Order: header with progress and the next step → 1. lessons and
 * practice by skill → 2. tests → the whole level as a checklist.
 * (The /tests/[level] URL is historical.)
 */
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, ClipboardCheck, Flag } from "lucide-react";
import { SkillIcon } from "@/components/brand/SkillIcon";
import { SKILL_COLOR } from "@/constants/skillTheme";
import { levelColor } from "@/constants/levelTheme";
import { cn } from "@/components/lib/cn";
import { getLevelSequence, type LevelSequenceNode } from "@/services/curriculumService";
import {
  getLearningLevelDetail,
  type LearningLevelOverview,
} from "@/services/learningDiscoveryService";
import { useI18n } from "@/lib/i18n/client";
import { en } from "@/lib/i18n/dictionaries/en";

interface LevelData {
  overview: LearningLevelOverview;
  sequence: LevelSequenceNode[];
}

export default function TestLevelPage() {
  const params = useParams<{ level: string }>();
  const { t, lang } = useI18n();
  const T = t.level;
  const [data, setData] = useState<LevelData | null | undefined>(undefined);

  useEffect(() => {
    Promise.all([getLearningLevelDetail(params.level), getLevelSequence(params.level)]).then(
      ([overview, sequence]) => {
        if (!overview) {
          setData(null);
          return;
        }
        setData({ overview, sequence });
      }
    );
  }, [params.level]);

  if (data === undefined) {
    return (
      <main className="max-w-5xl mx-auto px-6 py-16">
        <p className="text-small text-ink-soft">…</p>
      </main>
    );
  }

  if (data === null) {
    return (
      <main className="max-w-5xl mx-auto px-6 py-16">
        <h1 className="kid-page-title mb-6">{T.notFound}</h1>
        <Link href="/learn" className="btn btn-primary">{T.backToLevels}</Link>
      </main>
    );
  }

  const { overview, sequence } = data;
  const { meta, progress, progressPercentage, areas, tests, hasProgressCheck } = overview;
  const availableTests = tests.filter((test) => test.status === "available");
  const comingTests = tests.filter((test) => test.status === "coming_soon");
  const checkDone = progress.items.find((item) => item.type === "progressCheck")?.completed;
  const next = progress.nextItem;
  const nextKind = next ? (next.type === "lesson" ? T.nextLesson : next.type === "test" ? T.nextTest : T.nextCheck) : null;

  return (
    <main className="kid-page" style={{ ["--lv" as string]: levelColor(meta.slug) }}>
      {/* ------------------------------------------------------ Header */}
      <header className="lh-head">
        <div className="max-w-5xl mx-auto px-6">
          <Link href="/learn" className="lh-back">
            <ArrowLeft size={16} aria-hidden="true" /> {T.crumb}
          </Link>
          <div className="lh-title-row">
            <span className="lv-badge lv-badge-xl" aria-hidden="true">{meta.shortLabel}</span>
            <div>
              <div className="flex flex-wrap gap-2 mb-1">
                {overview.isRecommended ? <span className="lv-mine-chip">{T.yourLevelBadge}</span> : null}
                {meta.isBridge ? <span className="lv-mine-chip lv-chip-soft">{T.bridge}</span> : null}
              </div>
              <h1 className="lh-title">
                <span className="sr-only">{meta.shortLabel} </span>
                {t.levelNames[meta.slug] ?? meta.title}
              </h1>
            </div>
          </div>
          <p className="lh-lead">{t.levelDescriptions[meta.slug] ?? meta.description}</p>

          <div className="lh-now">
            <div className="lh-progress">
              <p className="lh-label">{T.progressTitle}</p>
              <p className="lh-big">{T.stepsDone(progress.completedCount, progress.totalCount)}</p>
              <div className="lv-bar lv-bar-lg" role="progressbar" aria-valuenow={progressPercentage} aria-valuemin={0} aria-valuemax={100} aria-label={T.progressTitle}>
                <span style={{ width: `${progressPercentage}%` }} />
              </div>
            </div>
            <div className="lh-next">
              {next ? (
                <>
                  <p className="lh-label">{T.nextTitle} · {nextKind}</p>
                  <p className="lh-big" lang={next.type === "lesson" ? "en" : undefined}>
                    {next.type === "lesson" ? next.title : next.type === "test" ? T.mixedName : T.checkName}
                  </p>
                  <Link href={next.href} className="btn btn-primary btn-lg kid-cta">
                    {T.continue} <ArrowRight size={18} className="ml-2" aria-hidden="true" />
                  </Link>
                </>
              ) : (
                <p className="lh-big">{T.allDone}</p>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6">
        {/* --------------------------------------- 1. Lessons + practice */}
        <section className="lh-section">
          <h2 className="lh-h2"><span className="lh-num" aria-hidden="true">1</span>{T.lessonsTitle}</h2>
          <p className="lh-sub">{T.lessonsText}</p>
          <ul className="lh-skills">
            {areas.map((area) => {
              const available = Boolean(area.lessonHref || area.practiceHref);
              return (
                <li
                  key={area.skill}
                  className={cn("lh-skill", !available && "is-off")}
                  style={{ ["--skill" as string]: SKILL_COLOR[area.skill] }}
                >
                  <div className="lh-skill-head">
                    <span className="lh-skill-icon" aria-hidden="true"><SkillIcon skill={area.skill} size={24} /></span>
                    <div>
                      <h3 className="lh-skill-name">{t.skills[area.skill]}</h3>
                      {lang !== "en" ? <p className="lh-skill-en" lang="en">{en.skills[area.skill]}</p> : null}
                    </div>
                  </div>
                  <p className="lh-skill-text">{t.skillLong[area.skill]}</p>
                  <p className="lh-skill-count">
                    {area.lessonCount ? T.lessonCount(area.lessonCount) : area.practiceHref ? T.practiceOnly : T.comingSoon}
                  </p>
                  {available ? (
                    <div className="lh-skill-actions">
                      {area.lessonHref ? (
                        <Link href={area.lessonHref} className="btn btn-primary btn-sm">{T.startLesson}</Link>
                      ) : null}
                      {area.practiceHref ? (
                        <Link href={area.practiceHref} className="btn btn-secondary btn-sm">{T.extraPractice}</Link>
                      ) : null}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>

        {/* ---------------------------------------------------- 2. Tests */}
        <section id="test-yourself" className="lh-section scroll-mt-8">
          <h2 className="lh-h2"><span className="lh-num" aria-hidden="true">2</span>{T.testsTitle}</h2>
          <p className="lh-sub">{T.testsText}</p>
          <div className="lh-tests">
            {availableTests.map((test) => {
              const item = progress.items.find((candidate) => candidate.type === "test" && candidate.id === test.id);
              return (
                <div key={test.id} className="lh-test kid-tone-2">
                  <span className="lh-test-icon" aria-hidden="true"><ClipboardCheck size={24} /></span>
                  <h3 className="lh-test-name">{T.mixedName}</h3>
                  {lang !== "en" ? <p className="lh-skill-en" lang="en">{T.mixedEn}</p> : null}
                  <p className="lh-skill-text">{item?.completed ? T.mixedTaken : T.mixedText}</p>
                  <Link href={`/tests/${meta.slug}/${test.id}`} className="btn btn-secondary">
                    {item?.completed ? T.retake : T.start}
                  </Link>
                </div>
              );
            })}
            {hasProgressCheck ? (
              <div className="lh-test kid-tone-3">
                <span className="lh-test-icon" aria-hidden="true"><Flag size={24} /></span>
                <h3 className="lh-test-name">{T.checkName}</h3>
                {lang !== "en" ? <p className="lh-skill-en" lang="en">{T.checkEn}</p> : null}
                <p className="lh-skill-text">{checkDone ? T.checkDone : T.checkText}</p>
                <Link href={`/tests/${meta.slug}/progress-check`} className="btn btn-secondary">
                  {checkDone ? T.retake : T.start}
                </Link>
              </div>
            ) : null}
            {comingTests.map((test) => (
              <div key={test.id} className="lh-test is-off">
                <h3 className="lh-test-name">{T.moreTest}</h3>
                <p className="lh-skill-text">{T.comingSoon}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ------------------------------------------- Whole level path */}
        {sequence.length > 0 ? (
          <section className="lh-section">
            <h2 className="lh-h2">{T.pathTitle}</h2>
            <p className="lh-sub">{T.pathText}</p>
            <ol className="lh-path">
              {sequence.map((node) => (
                <li key={node.id} className={cn("lh-path-step", node.state === "completed" && "is-done", node.state === "recommended" && "is-next")}>
                  <span className="lh-path-dot" aria-hidden="true">
                    {node.state === "completed" ? <Check size={14} strokeWidth={3} /> : node.order}
                  </span>
                  {node.href.includes("/lessons/") ? (
                    <Link href={node.href} className="lh-path-title" lang="en">{node.title}</Link>
                  ) : (
                    <Link href={node.href} className="lh-path-title">
                      {node.href.endsWith("/progress-check") ? T.checkName : T.mixedName}
                    </Link>
                  )}
                  <span className="lh-path-state">
                    {node.state === "completed" ? T.stateDone : node.state === "recommended" ? T.stateNext : T.stateLater}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        ) : null}
      </div>
    </main>
  );
}
