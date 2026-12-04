"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SkillBadge } from "@/components/ui/Badge";
import { MasteryBarList } from "@/components/ui/MasteryBar";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { trackEvent } from "@/services/analyticsService";
import { masteryTone } from "@/components/teacher/TeacherGate";
import { RouteMap } from "@/components/brand/RouteMap";
import { SkillIcon } from "@/components/brand/SkillIcon";
import { SKILL_COLOR, SKILL_LABEL } from "@/constants/skillTheme";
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

const PRODUCT_PILLARS = [
  {
    eyebrow: "Find my level",
    title: "Start from evidence.",
    body: "A short six-skill Placement Test estimates your CEFR level and gives you a practical starting point.",
    href: "/level-test",
    action: "Take the Placement Test",
  },
  {
    eyebrow: "Learn by level",
    title: "Follow a clear curriculum.",
    body: "Lessons with examples and guided practice from A1 to C1 — including listening and speaking.",
    href: "/learn",
    action: "Browse levels",
  },
  {
    eyebrow: "Practise & test",
    title: "Check what has stuck.",
    body: "Focused skill practice, a Mixed Test per level, and a Progress Check with reviewed answers.",
    href: "/tests",
    action: "View tests",
  },
];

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

export default function HomePage() {
  useEffect(() => {
    trackEvent("home_viewed");
  }, []);

  return (
    <main>
      {/* ---------------------------------------------------------- Hero */}
      <section className="home-hero">
        <div className="max-w-5xl mx-auto px-6">
          <div className="max-w-3xl">
            <h1 className="text-display-xl mb-5">
              A clearer path from your current English to your next level.
            </h1>
            <p className="text-body-l text-ink-soft mb-8">
              Six stops from A1 to C1. Lessons in six skills at every stop, honest tests
              between them, and a record of how far you have come — without points or streaks.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/level-test">
                <Button variant="primary" size="lg">Find my level</Button>
              </Link>
              <Link href="/learn">
                <Button variant="secondary" size="lg">Browse levels</Button>
              </Link>
            </div>
          </div>
          <div className="home-route">
            <RouteMap />
          </div>
          <p className="text-small text-ink-soft">
            Free without an account. <Link href="/login" className="underline">Sign in</Link> to keep your progress on every device.
          </p>
        </div>
      </section>

      {/* ------------------------------------------------------- Pillars */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <div className="grid gap-4 product-pillar-grid">
          {PRODUCT_PILLARS.map((pillar) => (
            <Card key={pillar.eyebrow} className="flex flex-col">
              <p className="card-eyebrow mb-3">{pillar.eyebrow}</p>
              <h2 className="text-h3 mb-3">{pillar.title}</h2>
              <p className="text-small text-ink-soft mb-6">{pillar.body}</p>
              <Link href={pillar.href} className="mt-auto">
                <Button variant="tertiary">{pillar.action}</Button>
              </Link>
            </Card>
          ))}
        </div>
      </section>

      {/* -------------------------------------------------------- Skills */}
      <section className="home-levels">
        <div className="max-w-5xl mx-auto px-6 py-16">
          <div className="flex flex-wrap items-end justify-between gap-5 mb-8">
            <div>
              <h2 className="text-h1 mb-2">Six skills at every level.</h2>
              <p className="text-small text-ink-soft max-w-xl">
                Each level has a lesson for every skill, then a Mixed Test and a Progress Check.
              </p>
            </div>
            <Link href="/learn">
              <Button variant="secondary">Explore the curriculum</Button>
            </Link>
          </div>
          <div className="home-skill-grid">
            {LESSON_SKILLS.map((skill) => (
              <div key={skill} className="home-skill" style={{ ["--skill" as string]: SKILL_COLOR[skill] }}>
                <span className="skill-icon-wrap"><SkillIcon skill={skill} size={20} /></span>
                <div>
                  <p className="text-h3" style={{ color: SKILL_COLOR[skill] }}>{SKILL_LABEL[skill]}</p>
                  <p className="text-small text-ink-soft">{SKILL_BLURB[skill]}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------- Placement */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <div className="grid gap-8 placement-summary">
          <div>
            <h2 className="text-h1 mb-3">One starting point, six measured skills.</h2>
            <p className="text-body text-ink-soft mb-6">
              About 15 minutes, no account required. Your result shapes My Journey and
              Practice straight away — and follows you to other devices once you sign in.
            </p>
            <Link href="/level-test">
              <Button variant="primary">Find my level</Button>
            </Link>
          </div>
          <Card>
            <p className="text-h3 mb-4">What the Placement Test measures</p>
            <div className="flex flex-wrap gap-2 mb-5">
              {PLACEMENT_SKILLS.map((skill) => <SkillBadge key={skill} skill={skill} />)}
            </div>
            <p className="text-small text-ink-soft">
              Listening uses recorded audio with a two-play limit. Results show mastery by
              skill, correct answers, explanations and review transcripts.
            </p>
          </Card>
        </div>
      </section>

      {/* ------------------------------------------------------ Progress */}
      <section className="max-w-5xl mx-auto px-6 py-16 home-teacher-grid">
        <JourneyPreview />
        <div>
          <h2 className="text-h1 mb-3">Know what comes next.</h2>
          <p className="text-body text-ink-soft mb-6">
            My Journey brings your lessons, test results and skill mastery together and
            points to the next step. Nothing is locked: open any lesson, any time.
          </p>
          <Link href="/my-journey">
            <Button variant="secondary">Open My Journey</Button>
          </Link>
        </div>
      </section>

      {/* ------------------------------------------------------ Teachers */}
      <section className="home-levels">
        <div className="max-w-5xl mx-auto px-6 py-16 home-teacher-grid">
          <div>
            <h2 className="text-h1 mb-3">For teachers: your whole class at a glance.</h2>
            <p className="text-body text-ink-soft mb-4">
              Create a class and share its join code. Students keep learning in CamPath;
              you see each one&apos;s level, completed lessons and skill mastery, set
              lessons or tests as assignments, and watch them get done.
            </p>
            <p className="text-small text-ink-soft mb-6">
              Students choose to join with the code, and can leave at any time.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/login">
                <Button variant="primary">Create a teacher account</Button>
              </Link>
              <Link href="/my-classes">
                <Button variant="secondary">I have a class code</Button>
              </Link>
            </div>
          </div>
          <ClassPreview />
        </div>
      </section>

      {/* --------------------------------------------------------- Close */}
      <section className="max-w-3xl mx-auto px-6 py-16 text-center">
        <h2 className="text-h1 mb-4">Study with direction, not pressure.</h2>
        <p className="text-body text-ink-soft mb-8">
          Learn a concept, practise one skill, test your understanding, and use
          your progress to choose the next step.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/learn"><Button variant="primary">Start learning</Button></Link>
          <Link href="/tests"><Button variant="secondary">View tests</Button></Link>
        </div>
      </section>
    </main>
  );
}
