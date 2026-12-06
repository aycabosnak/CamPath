"use client";

/**
 * Home — written for learners aged 10–17 who are still building their
 * English, so it leans on short sentences, icons and colour, and the
 * interface speaks Turkish by default (English via the TR/EN switch).
 *
 * Order: what CamPath is → how it works (3 steps) → the A1–C1 road →
 * "what do you want to do?" → six skills → why CamPath → start.
 */
import { useEffect } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  GraduationCap,
  Heart,
  LockOpen,
  MessageCircleQuestion,
  School,
  Smile,
  Target,
} from "lucide-react";
import { trackEvent } from "@/services/analyticsService";
import { RouteMap } from "@/components/brand/RouteMap";
import { SkillIcon } from "@/components/brand/SkillIcon";
import { SKILL_COLOR } from "@/constants/skillTheme";
import { TEST_LEVELS } from "@/constants/testLevels";
import { CAMBRIDGE_EXAMS } from "@/constants/cambridgeExams";
import { useI18n } from "@/lib/i18n/client";
import { en } from "@/lib/i18n/dictionaries/en";
import type { Skill } from "@/components/types";

const LESSON_SKILLS: Skill[] = ["grammar", "vocabulary", "reading", "listening", "writing", "speaking"];
const HOW_ICONS = [Target, BookOpen, BarChart3];
const WHY_ICONS = [Heart, LockOpen, MessageCircleQuestion, Smile];
/** Decorative English phrases floating round the headline. */
// Class names are written out in full so Tailwind keeps their styles.
const BUBBLES = [
  { text: "Hello!", className: "kid-bubble kid-bubble-1" },
  { text: "I can do it.", className: "kid-bubble kid-bubble-2" },
  { text: "Let's go!", className: "kid-bubble kid-bubble-3" },
  { text: "Nice to meet you.", className: "kid-bubble kid-bubble-4" },
];
const TONES = ["kid-tone-1", "kid-tone-2", "kid-tone-3", "kid-tone-4"];

export default function HomePage() {
  const { t, lang } = useI18n();
  const h = t.home;

  useEffect(() => {
    trackEvent("home_viewed");
  }, []);

  const levels = TEST_LEVELS.filter((level) => level.cefr !== null);
  const exams = CAMBRIDGE_EXAMS.filter((exam) => exam.campathLevels.length > 0);

  return (
    <main className="kid-home">
      {/* ------------------------------------------------------ Hero */}
      <section className="kid-hero">
        <div className="kid-bubbles" aria-hidden="true">
          {BUBBLES.map((bubble) => (
            <span key={bubble.text} className={bubble.className} lang="en">
              {bubble.text}
            </span>
          ))}
        </div>
        <div className="max-w-4xl mx-auto px-6 text-center relative">
          <h1 className="kid-title">{h.heroTitle}</h1>
          <p className="kid-lead">{h.heroLead}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/level-test" className="btn btn-primary btn-lg kid-cta">
              {h.heroPrimary} <ArrowRight size={18} className="ml-2" aria-hidden="true" />
            </Link>
            <Link href="/learn" className="btn btn-secondary btn-lg">
              {h.heroSecondary}
            </Link>
          </div>
          <p className="kid-note">{h.heroNote}</p>
        </div>
      </section>

      {/* ------------------------------------------------ How it works */}
      <section className="max-w-5xl mx-auto px-6 kid-section">
        <h2 className="kid-h2">{h.howTitle}</h2>
        <ol className="kid-how">
          {h.how.map((step, i) => {
            const Icon = HOW_ICONS[i];
            return (
              <li key={step.title} className={`kid-how-step ${TONES[i]}`}>
                <span className="kid-how-num" aria-hidden="true">{i + 1}</span>
                <span className="kid-how-icon" aria-hidden="true"><Icon size={28} /></span>
                <h3 className="kid-h3">{step.title}</h3>
                <p className="kid-text">{step.text}</p>
              </li>
            );
          })}
        </ol>
      </section>

      {/* --------------------------------------------------- The road */}
      <section className="kid-road">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="kid-h2">{h.routeTitle}</h2>
          <p className="kid-sub">{h.routeHint}</p>
          <RouteMap />
        </div>
      </section>

      {/* ------------------------------------------ What do you want? */}
      <section className="max-w-6xl mx-auto px-6 kid-section">
        <h2 className="kid-h2">{h.pathTitle}</h2>
        <div className="kid-paths">
          <div className="kid-path kid-tone-1">
            <span className="kid-path-icon" aria-hidden="true"><BookOpen size={26} /></span>
            <h3 className="kid-h3">{h.pathLearner}</h3>
            <p className="kid-text">{h.pathLearnerText}</p>
            <div className="kid-pills kid-pills-grid">
              {levels.map((level) => (
                <Link key={level.slug} href={`/tests/${level.slug}`} className="kid-pill" title={t.levelNames[level.slug]}>
                  {level.shortLabel}
                </Link>
              ))}
            </div>
          </div>
          <div className="kid-path kid-tone-2">
            <span className="kid-path-icon" aria-hidden="true"><GraduationCap size={26} /></span>
            <h3 className="kid-h3">{h.pathExam}</h3>
            <p className="kid-text">{h.pathExamText}</p>
            <div className="kid-pills">
              {exams.map((exam) => (
                <Link key={exam.slug} href={`/exams/${exam.slug}`} className="kid-pill" lang="en">
                  {exam.name}
                </Link>
              ))}
            </div>
          </div>
          <div className="kid-path kid-tone-3">
            <span className="kid-path-icon" aria-hidden="true"><School size={26} /></span>
            <h3 className="kid-h3">{h.pathTeacher}</h3>
            <p className="kid-text">{h.pathTeacherText}</p>
            <div className="kid-pills">
              <Link href="/login" className="kid-pill">{h.teacherCreate}</Link>
              <Link href="/my-classes" className="kid-pill">{h.teacherCode}</Link>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------ Skills */}
      <section className="max-w-6xl mx-auto px-6 kid-section kid-section-tight">
        <h2 className="kid-h2">{h.skillsTitle}</h2>
        <p className="kid-sub">{h.skillsText}</p>
        <ul className="kid-skills">
          {LESSON_SKILLS.map((skill) => (
            <li key={skill}>
              <Link href="/learn" className="kid-skill" style={{ ["--skill" as string]: SKILL_COLOR[skill] }}>
                <span className="kid-skill-icon" aria-hidden="true"><SkillIcon skill={skill} size={26} /></span>
                <span className="kid-skill-name">{t.skills[skill]}</span>
                {lang !== "en" ? (
                  <span className="kid-skill-en" lang="en">{en.skills[skill]}</span>
                ) : null}
                <span className="kid-skill-text">{h.skillBlurb[skill]}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* --------------------------------------------------------- Why */}
      <section className="kid-why-band">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="kid-h2">{h.whyTitle}</h2>
          <ul className="kid-why">
            {h.why.map((item, i) => {
              const Icon = WHY_ICONS[i];
              return (
                <li key={item.title} className={`kid-why-item ${TONES[i % 4]}`}>
                  <span className="kid-why-icon" aria-hidden="true"><Icon size={24} /></span>
                  <h3 className="kid-h3">{item.title}</h3>
                  <p className="kid-text">{item.text}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ------------------------------------------------------- Start */}
      <section className="kid-close">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="kid-close-title">{h.closeTitle}</h2>
          <p className="kid-lead">{h.closeText}</p>
          <Link href="/level-test" className="btn btn-primary btn-lg kid-cta">
            {h.closeButton} <ArrowRight size={18} className="ml-2" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  );
}
