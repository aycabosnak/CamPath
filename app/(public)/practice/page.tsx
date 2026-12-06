"use client";

/**
 * app/(public)/practice/page.tsx
 *
 * Practice hub: a suggestion based on the learner's skills (or a nudge
 * to take the level test), then every level with the skills that have
 * enough questions for a 5-question session.
 */
import { useEffect, useState, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, Compass, Dumbbell } from "lucide-react";
import { getLearningLevels, type LearningLevelOverview } from "@/services/learningDiscoveryService";
import { SKILL_COLOR } from "@/constants/skillTheme";
import { levelColor } from "@/constants/levelTheme";
import { SkillIcon } from "@/components/brand/SkillIcon";
import { useI18n } from "@/lib/i18n/client";

export default function PracticePage() {
  const { t } = useI18n();
  const P = t.practice;
  const [levels, setLevels] = useState<LearningLevelOverview[] | null>(null);

  useEffect(() => {
    getLearningLevels().then(setLevels);
  }, []);

  if (!levels) {
    return (
      <main className="max-w-4xl mx-auto px-6 py-16">
        <p className="text-small text-ink-soft">{P.loading}</p>
      </main>
    );
  }

  const recommended = levels.find((level) => level.isRecommended);
  const name = (l: LearningLevelOverview) => `${l.meta.shortLabel} ${t.levelNames[l.meta.slug] ?? l.meta.title}`;

  return (
    <main className="kid-page">
      <header className="kid-page-head">
        <div className="max-w-5xl mx-auto px-6">
          <p className="tq-en" lang="en">{P.en}</p>
          <h1 className="kid-page-title">{P.title}</h1>
          <p className="kid-page-lead">{P.lead}</p>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6">
        {recommended ? (
          <div className="lv-mine" style={{ "--lv": levelColor(recommended.meta.slug) } as CSSProperties}>
            <span className="lv-badge lv-badge-lg" aria-hidden="true">{recommended.meta.shortLabel}</span>
            <div className="lv-mine-body">
              <p className="lv-mine-label">{P.mineLabel}</p>
              <p className="lv-mine-title">{P.mineTitle}</p>
              <p className="text-small text-ink-soft">{P.mineText(name(recommended))}</p>
            </div>
            <Link href="/practice/weakest-skill" className="btn btn-primary btn-lg">
              {P.mineCta} <ArrowRight size={18} className="ml-2" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="lv-mine lv-mine-plain">
            <span className="lv-mine-icon" aria-hidden="true">
              <Compass size={28} />
            </span>
            <div className="lv-mine-body">
              <p className="lv-mine-label">{P.noBaseLabel}</p>
              <p className="lv-mine-title">{P.noBaseTitle}</p>
              <p className="text-small text-ink-soft">{P.noBaseText}</p>
            </div>
            <Link href="/level-test" className="btn btn-primary btn-lg">
              {P.noBaseCta} <ArrowRight size={18} className="ml-2" aria-hidden="true" />
            </Link>
          </div>
        )}

        <h2 className="kid-h2-left">{P.browse}</h2>
        <p className="text-small text-ink-soft mb-6">{P.browseSub}</p>

        <ul className="prac-levels">
          {levels.map((level) => {
            const available = level.areas.filter((area) => area.practiceHref);
            return (
              <li
                key={level.meta.slug}
                className="prac-level"
                style={{ "--lv": levelColor(level.meta.slug) } as CSSProperties}
              >
                <div className="prac-level-head">
                  <span className="lv-badge" aria-hidden="true">{level.meta.shortLabel}</span>
                  <div className="min-w-0">
                    <p className="lv-card-title">
                      <span className="sr-only">{level.meta.shortLabel} </span>
                      {t.levelNames[level.meta.slug] ?? level.meta.title}
                    </p>
                    <p className="lv-card-count">
                      {level.isRecommended ? <span className="lv-mine-chip mr-2">{P.yourLevel}</span> : null}
                      {available.length ? P.areas(available.length) : null}
                    </p>
                  </div>
                </div>
                {available.length ? (
                  <div className="prac-level-skills" aria-label={name(level)}>
                    {available.map((area) => (
                      <Link
                        key={area.skill}
                        href={area.practiceHref!}
                        className="tq-skill-chip prac-skill-link"
                        style={{ "--skill": SKILL_COLOR[area.skill] } as CSSProperties}
                      >
                        <SkillIcon skill={area.skill} size={16} /> {t.skills[area.skill]}
                        <span className="tq-skill-chip-en" lang="en">{t.skillsEn[area.skill]}</span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="prac-level-soon">
                    <Dumbbell size={16} aria-hidden="true" /> {P.soon}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
