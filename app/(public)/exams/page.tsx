import type { Metadata } from "next";
import Link from "next/link";
import { CAMBRIDGE_EXAMS, localizeExam } from "@/constants/cambridgeExams";
import { getLang, getT } from "@/lib/i18n/server";
import { getTestLevelBySlug } from "@/constants/testLevels";
import { cn } from "@/components/lib/cn";

export function generateMetadata(): Metadata {
  const E = getT().exams;
  return { title: E.metaTitle, description: E.metaDesc };
}

export default function ExamsPage() {
  const t = getT();
  const E = t.exams;
  const lang = getLang();
  return (
    <main className="max-w-4xl mx-auto px-6 py-16">
      <header className="info-head">
        <h1 className="text-display-l mb-4">{E.title}</h1>
        <p className="text-body-l text-ink-soft">{E.lead}</p>
      </header>

      <ol className="exam-ladder" aria-label={E.ladderAria}>
        {CAMBRIDGE_EXAMS.map((exam) => {
          const levels = exam.campathLevels
            .map((slug) => getTestLevelBySlug(slug))
            .filter((level): level is NonNullable<typeof level> => level !== null);
          const text = localizeExam(exam, lang);
          return (
            <li key={exam.slug} className={cn("exam-row", levels.length === 0 && "exam-row-muted")}>
              <span className="exam-cefr" aria-hidden="true">{exam.cefr}</span>
              <div>
                <h2 className="text-h2 mb-1">
                  <Link href={`/exams/${exam.slug}`} className="hover:underline underline-offset-4">
                    {exam.name}
                  </Link>
                </h2>
                <p className="text-small text-ink-soft mb-2">{E.formerly(exam.formerName)}</p>
                <p className="text-small">{text.summary}</p>
              </div>
              <dl className="exam-meta">
                <dt>{E.length}</dt>
                <dd>{text.length}</dd>
                <dt>{E.prepare}</dt>
                <dd>
                  {levels.length > 0
                    ? levels.map((level, i) => (
                        <span key={level.slug}>
                          {i > 0 ? E.and : null}
                          <Link href={`/tests/${level.slug}`} className="underline underline-offset-2">
                            {level.shortLabel} {t.levelNames[level.slug] ?? level.title}
                          </Link>
                        </span>
                      ))
                    : E.noC2}
                </dd>
              </dl>
            </li>
          );
        })}
      </ol>

      <p className="text-small text-ink-soft mt-8 max-w-2xl">
        {E.sourceNote(E.lastChecked)}
      </p>
    </main>
  );
}
