/**
 * app/(public)/level-test/page.tsx
 *
 * Placement Test intro. No account is needed to start; the result is
 * kept on this device and synced if the learner signs in.
 */
import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Compass, Layers, Lightbulb } from "lucide-react";
import type { Skill } from "@/components/types";
import { PLACEMENT_QUESTIONS } from "@/lib/mock-data/placementQuestions";
import { SKILL_COLOR } from "@/constants/skillTheme";
import { SkillIcon } from "@/components/brand/SkillIcon";
import { getT } from "@/lib/i18n/server";

const SKILLS_MEASURED: Skill[] = ["grammar", "vocabulary", "listening", "reading", "useOfEnglish", "writing"];

export default function LevelTestIntroPage() {
  const t = getT();
  const P = t.placement;
  return (
    <main className="kid-page tq" style={{ "--lv": "var(--tone-1)" } as CSSProperties}>
      <div className="max-w-2xl mx-auto px-6 pt-12">
        <section className="tq-intro">
          <span className="tq-intro-icon" aria-hidden="true">
            <Compass size={34} />
          </span>
          <p className="tq-en" lang="en">{P.en}</p>
          <h1 className="tq-title">{P.title}</h1>
          <p className="tq-lead">{P.lead}</p>

          <ul className="tq-facts">
            <li>
              <Layers size={20} aria-hidden="true" /> {P.facts(PLACEMENT_QUESTIONS.length)}
            </li>
            <li>
              <Clock size={20} aria-hidden="true" /> {P.factTime}
            </li>
            <li>
              <span className="tq-fact-skills" aria-hidden="true">
                {SKILLS_MEASURED.slice(0, 4).map((s) => (
                  <span key={s} style={{ color: SKILL_COLOR[s] }}>
                    <SkillIcon skill={s} size={18} />
                  </span>
                ))}
              </span>
              {P.factSkills}
            </li>
          </ul>

          <p className="tq-measured-title">{P.measured}</p>
          <ul className="tq-measured">
            {SKILLS_MEASURED.map((s) => (
              <li key={s} className="tq-skill-chip" style={{ "--skill": SKILL_COLOR[s] } as CSSProperties}>
                <SkillIcon skill={s} size={16} /> {t.skills[s]}
                <span className="tq-skill-chip-en" lang="en">{t.skillsEn[s]}</span>
              </li>
            ))}
          </ul>

          <div className="tq-tips">
            <p className="tq-tips-title">
              <Lightbulb size={18} aria-hidden="true" /> {P.tips}
            </p>
            <ul>
              <li>{P.tip1}</li>
              <li>{P.tip2}</li>
              <li>{P.tip3}</li>
            </ul>
          </div>

          <Link href="/level-test/take" className="btn btn-primary btn-lg tq-start">
            {P.start} <ArrowRight size={18} className="ml-2" aria-hidden="true" />
          </Link>
        </section>
      </div>
    </main>
  );
}
