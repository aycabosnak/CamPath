"use client";

/**
 * Levels — the list of A1–C1 levels. Written for young learners: one
 * colour per level, a short Turkish description, and the three parts
 * every level has.
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, ClipboardCheck, Dumbbell, Target } from "lucide-react";
import {
  getLearningLevels,
  type LearningLevelOverview,
} from "@/services/learningDiscoveryService";
import { useI18n } from "@/lib/i18n/client";
import { levelColor } from "@/constants/levelTheme";

const PART_ICONS = [BookOpen, Dumbbell, ClipboardCheck];
const PART_TONES = ["kid-tone-1", "kid-tone-2", "kid-tone-3"];

function counts(level: LearningLevelOverview) {
  return {
    lessons: level.areas.reduce((sum, area) => sum + area.lessonCount, 0),
    practice: level.areas.filter((area) => area.practiceHref).length,
  };
}

export default function LearnPage() {
  const { t } = useI18n();
  const L = t.levels;
  const [levels, setLevels] = useState<LearningLevelOverview[] | null>(null);

  useEffect(() => {
    getLearningLevels().then(setLevels);
  }, []);

  if (!levels) {
    return (
      <main className="max-w-5xl mx-auto px-6 py-16">
        <p className="text-small text-ink-soft">{L.loading}</p>
      </main>
    );
  }

  const recommended = levels.find((level) => level.isRecommended);

  return (
    <main className="kid-page">
      <header className="kid-page-head">
        <div className="max-w-5xl mx-auto px-6">
          <h1 className="kid-page-title">{L.title}</h1>
          <p className="kid-page-lead">{L.lead}</p>
          <ol className="lv-parts" aria-label={L.partsLabel}>
            {L.parts.map((part, i) => {
              const Icon = PART_ICONS[i];
              return (
                <li key={part.title} className={PART_TONES[i]}>
                  <span className="lv-parts-icon" aria-hidden="true"><Icon size={22} /></span>
                  <div>
                    <p className="lv-parts-title">{i + 1}. {part.title}</p>
                    <p className="lv-parts-text">{part.text}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6">
        {recommended ? (
          <section className="lv-mine" style={{ ["--lv" as string]: levelColor(recommended.meta.slug) }}>
            <span className="lv-badge lv-badge-lg" aria-hidden="true">{recommended.meta.shortLabel}</span>
            <div className="lv-mine-body">
              <p className="lv-mine-label">{L.yourLevel}</p>
              <h2 className="lv-mine-title">
                {recommended.meta.shortLabel} {t.levelNames[recommended.meta.slug]}
              </h2>
              <div className="lv-bar" role="progressbar" aria-valuenow={recommended.progressPercentage} aria-valuemin={0} aria-valuemax={100} aria-label={L.progress}>
                <span style={{ width: `${recommended.progressPercentage}%` }} />
              </div>
            </div>
            <Link href={`/tests/${recommended.meta.slug}`} className="btn btn-primary btn-lg kid-cta">
              {L.continueLevel} <ArrowRight size={18} className="ml-2" aria-hidden="true" />
            </Link>
          </section>
        ) : (
          <section className="lv-mine lv-mine-plain">
            <span className="lv-mine-icon" aria-hidden="true"><Target size={28} /></span>
            <div className="lv-mine-body">
              <h2 className="lv-mine-title">{L.notSureTitle}</h2>
              <p className="text-ink-soft">{L.notSureText}</p>
            </div>
            <Link href="/level-test" className="btn btn-primary btn-lg kid-cta">
              {L.notSureButton} <ArrowRight size={18} className="ml-2" aria-hidden="true" />
            </Link>
          </section>
        )}

        <section className="lv-all">
          <h2 className="kid-h2-left">{L.allLevels}</h2>
          <p className="text-ink-soft mb-6">{L.allLevelsText}</p>
          <ul className="lv-grid">
            {levels.map((level) => {
              const c = counts(level);
              return (
                <li key={level.meta.slug}>
                  <Link
                    href={`/tests/${level.meta.slug}`}
                    className="lv-card"
                    style={{ ["--lv" as string]: levelColor(level.meta.slug) }}
                  >
                    <div className="lv-card-top">
                      <span className="lv-badge" aria-hidden="true">{level.meta.shortLabel}</span>
                      <div>
                        <h3 className="lv-card-title">
                          <span className="sr-only">{level.meta.shortLabel} </span>
                          {t.levelNames[level.meta.slug] ?? level.meta.title}
                        </h3>
                        {level.isRecommended ? <span className="lv-mine-chip">{L.yourLevel}</span> : null}
                      </div>
                    </div>
                    <p className="lv-card-text">{t.levelDescriptions[level.meta.slug] ?? level.meta.description}</p>
                    <p className="lv-card-count">{L.counts(c.lessons, c.practice)}</p>
                    <div className="lv-bar" role="progressbar" aria-valuenow={level.progressPercentage} aria-valuemin={0} aria-valuemax={100} aria-label={L.progress}>
                      <span style={{ width: `${level.progressPercentage}%` }} />
                    </div>
                    <span className="lv-card-open">
                      {L.open} <ArrowRight size={16} aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </main>
  );
}
