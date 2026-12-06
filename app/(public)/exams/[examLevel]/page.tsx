import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CAMBRIDGE_EXAMS, getExamBySlug, localizeExam } from "@/constants/cambridgeExams";
import { getLang, getT } from "@/lib/i18n/server";
import { getTestLevelBySlug } from "@/constants/testLevels";
import { Button } from "@/components/ui/Button";

// Rendered per request: the text follows the visitor's language cookie.
export const dynamic = "force-dynamic";

export function generateMetadata({ params }: { params: { examLevel: string } }): Metadata {
  const E = getT().exams;
  const exam = getExamBySlug(params.examLevel);
  if (!exam) return { title: E.notFound };
  return {
    title: `${exam.name} (${exam.formerName}) — CamPath`,
    description: E.detailDesc(exam.name),
  };
}

export default function ExamDetailPage({ params }: { params: { examLevel: string } }) {
  const exam = getExamBySlug(params.examLevel);
  if (!exam) notFound();
  const t = getT();
  const E = t.exams;
  const text = localizeExam(exam, getLang());
  const name = (l: { slug: string; shortLabel: string; title: string }) => `${l.shortLabel} ${t.levelNames[l.slug] ?? l.title}`;

  const levels = exam.campathLevels
    .map((slug) => getTestLevelBySlug(slug))
    .filter((level): level is NonNullable<typeof level> => level !== null);
  const index = CAMBRIDGE_EXAMS.findIndex((e) => e.slug === exam.slug);
  const prev = CAMBRIDGE_EXAMS[index - 1];
  const next = CAMBRIDGE_EXAMS[index + 1];

  return (
    <main className="max-w-4xl mx-auto px-6 py-16">
      <nav aria-label={E.crumb} className="text-small text-ink-soft mb-6">
        <Link href="/exams" className="underline underline-offset-2">{E.crumb}</Link>
        <span aria-hidden="true"> / </span>
        <span>{exam.name}</span>
      </nav>

      <header className="info-head">
        <h1 className="text-display-l mb-2">{exam.name}</h1>
        <p className="text-small text-ink-soft mb-4">{E.formerly(exam.formerName)}</p>
        <p className="text-body-l text-ink-soft">{text.summary}</p>
      </header>

      <dl className="exam-facts">
        <div>
          <dt>{E.cefr}</dt>
          <dd>{exam.cefr}</dd>
        </div>
        <div>
          <dt>{E.scale}</dt>
          <dd>{exam.scale}</dd>
        </div>
        <div>
          <dt>{E.length}</dt>
          <dd>{text.length}</dd>
        </div>
      </dl>

      <div className="prose-page">
        <section className="info-section">
          <h2 className="text-h2">{E.canDo}</h2>
          <ul>
            {text.canDo.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="info-section">
          <h2 className="text-h2">{E.papers}</h2>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">{E.paper}</th>
                <th scope="col">{E.time}</th>
                <th scope="col">{E.inIt}</th>
              </tr>
            </thead>
            <tbody>
              {text.papers.map((paper) => (
                <tr key={paper.name}>
                  <td>{paper.name}</td>
                  <td>{paper.time}</td>
                  <td>{paper.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {text.notice ? <p className="info-note">{text.notice}</p> : null}
        </section>

        <section className="info-section">
          <h2 className="text-h2">{E.preparing}</h2>
          {levels.length > 0 ? (
            <>
              <p>
                {levels.length === 1
                  ? E.oneLevel(name(levels[0]), exam.name)
                  : E.manyLevels(name(levels[0]), exam.name, levels.slice(1).map(name).join(", "), exam.cefr === "B1")}{" "}
                {E.finish}
              </p>
              <div className="flex flex-wrap gap-3 mt-2">
                {levels.map((level, i) => (
                  <Link key={level.slug} href={`/tests/${level.slug}`}>
                    <Button variant={i === 0 ? "primary" : "secondary"}>{E.open(name(level))}</Button>
                  </Link>
                ))}
              </div>
            </>
          ) : (
            <p>
              {E.noC2Text} <Link href="/tests/c1-advanced">C1 {t.levelNames["c1-advanced"]}</Link> {E.closest}
            </p>
          )}
        </section>

        <p className="text-small text-ink-soft">
          {E.summarised}{" "}
          <a href={exam.officialUrl} target="_blank" rel="noreferrer">
            {E.formatPage(exam.name)}
          </a>
          {E.checked(E.lastChecked)}
        </p>
      </div>

      <nav aria-label={E.otherAria} className="flex flex-wrap justify-between gap-4 mt-12 pt-6 border-t border-line text-small">
        {prev ? (
          <Link href={`/exams/${prev.slug}`} className="underline underline-offset-2">
            {E.easier(prev.name)}
          </Link>
        ) : <span />}
        {next ? (
          <Link href={`/exams/${next.slug}`} className="underline underline-offset-2">
            {E.harder(next.name)}
          </Link>
        ) : null}
      </nav>
    </main>
  );
}
