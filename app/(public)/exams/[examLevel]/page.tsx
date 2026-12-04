import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CAMBRIDGE_EXAMS, EXAMS_LAST_CHECKED, getExamBySlug } from "@/constants/cambridgeExams";
import { getTestLevelBySlug } from "@/constants/testLevels";
import { Button } from "@/components/ui/Button";

export function generateStaticParams() {
  return CAMBRIDGE_EXAMS.map((exam) => ({ examLevel: exam.slug }));
}

export function generateMetadata({ params }: { params: { examLevel: string } }): Metadata {
  const exam = getExamBySlug(params.examLevel);
  if (!exam) return { title: "Exam not found — CamPath" };
  return {
    title: `${exam.name} (${exam.formerName}) — CamPath`,
    description: `${exam.name} at a glance: papers, timings and the CamPath level that prepares you for it.`,
  };
}

export default function ExamDetailPage({ params }: { params: { examLevel: string } }) {
  const exam = getExamBySlug(params.examLevel);
  if (!exam) notFound();

  const levels = exam.campathLevels
    .map((slug) => getTestLevelBySlug(slug))
    .filter((level): level is NonNullable<typeof level> => level !== null);
  const index = CAMBRIDGE_EXAMS.findIndex((e) => e.slug === exam.slug);
  const prev = CAMBRIDGE_EXAMS[index - 1];
  const next = CAMBRIDGE_EXAMS[index + 1];

  return (
    <main className="max-w-4xl mx-auto px-6 py-16">
      <nav aria-label="Breadcrumb" className="text-small text-ink-soft mb-6">
        <Link href="/exams" className="underline underline-offset-2">Cambridge exams</Link>
        <span aria-hidden="true"> / </span>
        <span>{exam.name}</span>
      </nav>

      <header className="info-head">
        <h1 className="text-display-l mb-2">{exam.name}</h1>
        <p className="text-small text-ink-soft mb-4">Formerly {exam.formerName}</p>
        <p className="text-body-l text-ink-soft">{exam.summary}</p>
      </header>

      <dl className="exam-facts">
        <div>
          <dt>CEFR level</dt>
          <dd>{exam.cefr}</dd>
        </div>
        <div>
          <dt>Cambridge English Scale</dt>
          <dd>{exam.scale}</dd>
        </div>
        <div>
          <dt>Length</dt>
          <dd>{exam.length}</dd>
        </div>
      </dl>

      <div className="prose-page">
        <section className="info-section">
          <h2 className="text-h2">What it shows you can do</h2>
          <ul>
            {exam.canDo.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="info-section">
          <h2 className="text-h2">The papers</h2>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Paper</th>
                <th scope="col">Time</th>
                <th scope="col">What is in it</th>
              </tr>
            </thead>
            <tbody>
              {exam.papers.map((paper) => (
                <tr key={paper.name}>
                  <td>{paper.name}</td>
                  <td>{paper.time}</td>
                  <td>{paper.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {exam.notice ? <p className="info-note">{exam.notice}</p> : null}
        </section>

        <section className="info-section">
          <h2 className="text-h2">Preparing on CamPath</h2>
          {levels.length > 0 ? (
            <>
              <p>
                {levels.length === 1
                  ? `${levels[0].title} covers the grammar, vocabulary and skills ${exam.name} expects.`
                  : `${levels[0].title} covers what ${exam.name} expects. ${levels
                      .slice(1)
                      .map((l) => l.title)
                      .join(", ")} ${exam.cefr === "B1" ? "takes you beyond it toward B2" : "fills the gap from the level below"}.`}{" "}
                Finish the lessons, then use the Mixed Test and Progress Check to see whether you are
                ready.
              </p>
              <div className="flex flex-wrap gap-3 mt-2">
                {levels.map((level, i) => (
                  <Link key={level.slug} href={`/tests/${level.slug}`}>
                    <Button variant={i === 0 ? "primary" : "secondary"}>Open {level.title}</Button>
                  </Link>
                ))}
              </div>
            </>
          ) : (
            <p>
              CamPath does not have a C2 level yet. <Link href="/tests/c1-advanced">C1 Advanced</Link>{" "}
              is the closest preparation for now.
            </p>
          )}
        </section>

        <p className="text-small text-ink-soft">
          Summarised from the official{" "}
          <a href={exam.officialUrl} target="_blank" rel="noreferrer">
            {exam.name} exam format page
          </a>
          , last checked in {EXAMS_LAST_CHECKED}. Confirm details with Cambridge or your exam centre
          before booking.
        </p>
      </div>

      <nav aria-label="Other exams" className="flex flex-wrap justify-between gap-4 mt-12 pt-6 border-t border-line text-small">
        {prev ? (
          <Link href={`/exams/${prev.slug}`} className="underline underline-offset-2">
            Easier: {prev.name}
          </Link>
        ) : <span />}
        {next ? (
          <Link href={`/exams/${next.slug}`} className="underline underline-offset-2">
            Harder: {next.name}
          </Link>
        ) : null}
      </nav>
    </main>
  );
}
