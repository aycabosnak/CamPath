"use client";

import { useEffect } from "react";
import Link from "next/link";
import { SkillBadge } from "@/components/ui/Badge";
import { MasteryBarList } from "@/components/ui/MasteryBar";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { trackEvent } from "@/services/analyticsService";
import { masteryTone } from "@/components/teacher/TeacherGate";
import { RouteMap } from "@/components/brand/RouteMap";
import { SkillIcon } from "@/components/brand/SkillIcon";
import { SKILL_COLOR, SKILL_LABEL } from "@/constants/skillTheme";
import { TEST_LEVELS } from "@/constants/testLevels";
import { CAMBRIDGE_EXAMS } from "@/constants/cambridgeExams";
import { ArrowRight, BookMarked, Compass, Gift, LayoutGrid, LockOpen, MessageSquareText, Sparkles, Users } from "lucide-react";
import type { Skill } from "@/components/types";

const PLACEMENT_SKILLS: Skill[] = ["grammar", "vocabulary", "listening", "reading", "useOfEnglish", "writing"];
const LESSON_SKILLS: Skill[] = ["grammar", "vocabulary", "reading", "listening", "writing", "speaking"];
const SKILL_BLURB: Partial<Record<Skill, string>> = {
  grammar: "Sentence patterns, from 'to be' to inversion.",
  vocabulary: "Useful words and natural combinations.",
  reading: "Detail, inference, attitude and argument.",
  listening: "Messages, conversations and short talks.",
  writing: "Forms, emails, opinions and essays.",
  speaking: "Listen, repeat, and see which words came through.",
};

/* Illustrative data for the two product previews. Shown with an
 * "Example" label — never presented as real learners or results. */
const EXAMPLE_MASTERY = [
  { skill: "grammar" as Skill, percentage: 78 },
  { skill: "vocabulary" as Skill, percentage: 64 },
  { skill: "reading" as Skill, percentage: 71 },
  { skill: "listening" as Skill, percentage: 52 },
];
const EXAMPLE_CLASS: Array<{ name: string; done: string; mastery: number[] }> = [
  { name: "Elif", done: "3/3", mastery: [82, 74, 68] },
  { name: "Mert", done: "2/3", mastery: [61, 45, 72] },
  { name: "Zeynep", done: "1/3", mastery: [38, 57, 49] },
];
const HEATMAP_LABELS = ["Grammar", "Reading", "Listening"];

function JourneyPreview() {
  return (
    <div className="home-preview" aria-label="Example of the My Journey dashboard">
      <div className="flex items-center justify-between mb-4">
        <p className="card-eyebrow">My Journey</p>
        <span className="home-preview-tag">Example</span>
      </div>
      <p className="text-h3 mb-1">B1 Intermediate</p>
      <p className="text-small text-ink-soft mb-4">5 of 8 learning steps complete</p>
      <ProgressBar value={63} label="B1 completion" />
      <div className="mt-6 mb-6">
        <MasteryBarList items={EXAMPLE_MASTERY} />
      </div>
      <div className="home-preview-next">
        <p className="card-eyebrow mb-1">Next step</p>
        <p className="text-body">Listening — Understanding Plans in a Voice Message</p>
      </div>
    </div>
  );
}

function ClassPreview() {
  return (
    <div className="home-preview" aria-label="Example of a teacher's class page">
      <div className="flex items-center justify-between mb-4">
        <p className="card-eyebrow">B1 — Tuesday evening</p>
        <span className="home-preview-tag">Example</span>
      </div>
      <div className="home-preview-scroll">
      <table className="w-full text-small" style={{ borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ textAlign: "left", borderBottom: "1px solid var(--color-line)" }}>
            <th className="py-2 pr-2">Student</th>
            <th className="py-2 pr-2">Tasks</th>
            {HEATMAP_LABELS.map((l) => (
              <th key={l} className="py-2 px-1 text-center">{l}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {EXAMPLE_CLASS.map((s) => (
            <tr key={s.name} style={{ borderBottom: "1px solid var(--color-line)" }}>
              <td className="py-2 pr-2">{s.name}</td>
              <td className="py-2 pr-2">{s.done}</td>
              {s.mastery.map((v, i) => {
                const tone = masteryTone(v);
                return (
                  <td key={i} className="py-1 px-1 text-center">
                    <span className="home-heat" style={{ background: tone.background, color: tone.color }}>{v}%</span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      <p className="text-caption mt-4">Join code <span className="text-data">K7Q2MX</span> · 3 students</p>
    </div>
  );
}

const WHY = [
  { icon: Gift, title: "Free, all of it", body: "Every level, lesson and test. No paid upgrades." },
  { icon: LockOpen, title: "Nothing is locked", body: "Open any lesson or test, in any order you like." },
  { icon: MessageSquareText, title: "Every answer explained", body: "Each test question comes with a written explanation." },
  { icon: Compass, title: "Progress, not points", body: "See lessons, results and skill mastery. No streaks to keep." },
];

function SectionHead({ icon: Icon, title, sub }: { icon: typeof Gift; title: string; sub?: string }) {
  return (
    <div className="hp-section-head">
      <span className="hp-badge" aria-hidden="true"><Icon size={22} strokeWidth={2} /></span>
      <h2 className="hp-h2">{title}</h2>
      {sub ? <p className="hp-sub">{sub}</p> : null}
    </div>
  );
}

export default function HomePage() {
  useEffect(() => {
    trackEvent("home_viewed");
  }, []);

  const examsWithLevel = CAMBRIDGE_EXAMS.filter((exam) => exam.campathLevels.length > 0);

  return (
    <main className="hp-home">
      {/* ---------------------------------------------------------- Hero */}
      <section className="hp-hero">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <h1 className="hp-hero-title">
            English, one level <span className="whitespace-nowrap">at a time.</span>
          </h1>
          <p className="hp-hero-lead">
            Find your level, learn six skills at every stop from A1 to C1, and see honestly how far
            you have come.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/level-test" className="btn btn-primary btn-lg">
              Find my level <ArrowRight size={18} className="ml-2" aria-hidden="true" />
            </Link>
            <Link href="/learn" className="btn btn-secondary btn-lg">Browse levels</Link>
          </div>
        </div>
        <div className="hp-route-band">
          <div className="max-w-5xl mx-auto px-6">
            <RouteMap />
            <p className="text-small text-ink-soft text-center mt-6">
              Free without an account. <Link href="/login" className="underline underline-offset-2">Sign in</Link> to keep
              your progress on every device.
            </p>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------- Choose a path */}
      <section className="max-w-6xl mx-auto px-6 hp-section">
        <SectionHead icon={Sparkles} title="Where do you want to start?" />
        <div className="hp-path-grid">
          <div className="hp-path hp-path-pink">
            <h3 className="hp-path-title">I&apos;m learning English</h3>
            <p className="hp-path-body">Pick your level, or take the Placement Test if you are not sure.</p>
            <div className="hp-pill-grid">
              {TEST_LEVELS.filter((level) => level.cefr !== null).map((level) => (
                <Link key={level.slug} href={`/tests/${level.slug}`} className="hp-pill">
                  {level.shortLabel}
                </Link>
              ))}
            </div>
          </div>
          <div className="hp-path hp-path-blue">
            <h3 className="hp-path-title">I&apos;m preparing for an exam</h3>
            <p className="hp-path-body">See what each Cambridge exam tests and which level gets you there.</p>
            <div className="hp-pill-stack">
              {examsWithLevel.map((exam) => (
                <Link key={exam.slug} href={`/exams/${exam.slug}`} className="hp-pill">
                  {exam.name}
                </Link>
              ))}
            </div>
          </div>
          <div className="hp-path hp-path-peach">
            <h3 className="hp-path-title">I teach English</h3>
            <p className="hp-path-body">Create a class, share a code and follow every student&apos;s progress.</p>
            <div className="hp-pill-stack mt-auto">
              <Link href="/login" className="hp-pill">Create a teacher account</Link>
              <Link href="/my-classes" className="hp-pill">I have a class code</Link>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- Skills */}
      <section className="max-w-6xl mx-auto px-6 hp-section">
        <SectionHead
          icon={LayoutGrid}
          title="Six skills at every level"
          sub="Each level has lessons for every skill, then a Mixed Test and a Progress Check."
        />
        <div className="hp-skill-grid">
          {LESSON_SKILLS.map((skill) => (
            <Link
              key={skill}
              href="/learn"
              className="hp-skill-card"
              style={{ ["--skill" as string]: SKILL_COLOR[skill] }}
            >
              <span className="skill-icon-wrap"><SkillIcon skill={skill} size={20} /></span>
              <h3 className="hp-card-title">{SKILL_LABEL[skill]}</h3>
              <p className="text-small text-ink-soft">{SKILL_BLURB[skill]}</p>
              <ArrowRight size={18} className="hp-card-arrow" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>

      {/* ----------------------------------------------------- Placement */}
      <section className="hp-band hp-band-mint">
        <div className="max-w-5xl mx-auto px-6 home-teacher-grid">
          <div>
            <h2 className="hp-h2 hp-left mb-4">Not sure of your level?</h2>
            <p className="text-body-l text-ink-soft mb-6">
              The Placement Test takes about 15 minutes and needs no account. It measures six
              skills and recommends where to start.
            </p>
            <Link href="/level-test" className="btn btn-primary btn-lg">Take the Placement Test</Link>
          </div>
          <div className="home-preview">
            <p className="hp-card-title mb-4">What it measures</p>
            <div className="flex flex-wrap gap-2 mb-5">
              {PLACEMENT_SKILLS.map((skill) => <SkillBadge key={skill} skill={skill} />)}
            </div>
            <p className="text-small text-ink-soft">
              Listening uses recorded audio you can play twice. Your result shows mastery by skill,
              the correct answers and an explanation for each.
            </p>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------ Progress */}
      <section className="max-w-5xl mx-auto px-6 hp-section home-teacher-grid">
        <JourneyPreview />
        <div>
          <h2 className="hp-h2 hp-left mb-4">Know what comes next.</h2>
          <p className="text-body-l text-ink-soft mb-6">
            My Journey brings your lessons, test results and skill mastery together and points to the
            next step.
          </p>
          <Link href="/my-journey" className="btn btn-secondary btn-lg">Open My Journey</Link>
        </div>
      </section>

      {/* ----------------------------------------------------------- Why */}
      <section className="hp-band hp-band-lilac">
        <div className="max-w-6xl mx-auto px-6">
          <SectionHead icon={BookMarked} title="Why learn with CamPath?" />
          <ul className="hp-why-grid">
            {WHY.map(({ icon: Icon, title, body: text }) => (
              <li key={title} className="hp-why">
                <span className="hp-badge hp-badge-sm" aria-hidden="true"><Icon size={20} /></span>
                <h3 className="hp-card-title">{title}</h3>
                <p className="text-small text-ink-soft">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ------------------------------------------------------ Teachers */}
      <section className="max-w-5xl mx-auto px-6 hp-section home-teacher-grid">
        <div>
          <span className="hp-badge mb-5" aria-hidden="true"><Users size={22} /></span>
          <h2 className="hp-h2 hp-left mb-4">Your whole class at a glance.</h2>
          <p className="text-body-l text-ink-soft mb-4">
            Share a join code. Students keep learning in CamPath while you see each one&apos;s level,
            lessons and skill mastery, set assignments and watch them get done.
          </p>
          <p className="text-small text-ink-soft mb-6">Students join with the code and can leave at any time.</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/login" className="btn btn-primary btn-lg">Create a teacher account</Link>
            <Link href="/my-classes" className="btn btn-secondary btn-lg">I have a class code</Link>
          </div>
        </div>
        <ClassPreview />
      </section>

      {/* --------------------------------------------------------- Close */}
      <section className="hp-close">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="hp-close-title">Ready to find your level?</h2>
          <p className="hp-hero-lead">It takes about 15 minutes, and it&apos;s free.</p>
          <Link href="/level-test" className="btn btn-primary btn-lg">
            Find my level <ArrowRight size={18} className="ml-2" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  );
}
