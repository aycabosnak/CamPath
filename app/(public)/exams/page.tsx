import type { Metadata } from "next";
import Link from "next/link";
import { CAMBRIDGE_EXAMS, EXAMS_LAST_CHECKED } from "@/constants/cambridgeExams";
import { getTestLevelBySlug } from "@/constants/testLevels";
import { cn } from "@/components/lib/cn";

export const metadata: Metadata = {
  title: "Cambridge English exams — CamPath",
  description:
    "A2 Key, B1 Preliminary, B2 First, C1 Advanced and C2 Proficiency: what each exam tests and which CamPath level prepares you for it.",
};

export default function ExamsPage() {
  return (
    <main className="max-w-4xl mx-auto px-6 py-16">
      <header className="info-head">
        <h1 className="text-display-l mb-4">Cambridge English exams</h1>
        <p className="text-body-l text-ink-soft">
          Each Cambridge English Qualification is set at one CEFR level. Find your exam, see what is
          in it, and study the CamPath level that leads to it.
        </p>
      </header>

      <ol className="exam-ladder" aria-label="Exams from A2 to C2">
        {CAMBRIDGE_EXAMS.map((exam) => {
          const levels = exam.campathLevels
            .map((slug) => getTestLevelBySlug(slug))
            .filter((level): level is NonNullable<typeof level> => level !== null);
          return (
            <li key={exam.slug} className={cn("exam-row", levels.length === 0 && "exam-row-muted")}>
              <span className="exam-cefr" aria-hidden="true">{exam.cefr}</span>
              <div>
                <h2 className="text-h2 mb-1">
                  <Link href={`/exams/${exam.slug}`} className="hover:underline underline-offset-4">
                    {exam.name}
                  </Link>
                </h2>
                <p className="text-small text-ink-soft mb-2">Formerly {exam.formerName}</p>
                <p className="text-small">{exam.summary}</p>
              </div>
              <dl className="exam-meta">
                <dt>Length</dt>
                <dd>{exam.length}</dd>
                <dt>Prepare on CamPath</dt>
                <dd>
                  {levels.length > 0
                    ? levels.map((level, i) => (
                        <span key={level.slug}>
                          {i > 0 ? " and " : null}
                          <Link href={`/tests/${level.slug}`} className="underline underline-offset-2">
                            {level.title}
                          </Link>
                        </span>
                      ))
                    : "C2 level not built yet"}
                </dd>
              </dl>
            </li>
          );
        })}
      </ol>

      <p className="text-small text-ink-soft mt-8 max-w-2xl">
        Exam details are summarised from cambridgeenglish.org and were last checked in{" "}
        {EXAMS_LAST_CHECKED}. Confirm dates, fees and formats with Cambridge or your exam centre
        before booking. CamPath is not affiliated with Cambridge University Press &amp; Assessment.
      </p>
    </main>
  );
}
