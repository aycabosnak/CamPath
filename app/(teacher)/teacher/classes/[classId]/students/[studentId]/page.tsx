"use client";

/**
 * Teacher — one student's progress within a class.
 * Visible only while the student is a member of this teacher's class
 * (enforced by the API).
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { MasteryBarList } from "@/components/ui/MasteryBar";
import { TeacherGate } from "@/components/teacher/TeacherGate";
import { ApiError } from "@/lib/api-client";
import { getStudent, removeStudent, type StudentDetail } from "@/lib/api-client/teacher";
import { getLessonsForLevel } from "@/services/curriculumService";
import { ASSIGNABLE_LEVELS, levelShortLabel } from "@/services/assignmentTargets";
import { useI18n } from "@/lib/i18n/client";
import { formatDate, formatDay } from "@/lib/formatDate";
import type { Skill } from "@/components/types";

const SKILLS: Skill[] = ["grammar", "vocabulary", "reading", "listening", "writing"];

interface LevelRow {
  slug: string;
  title: string;
  done: number;
  total: number;
  test?: { correct: number; total: number };
  check?: { correct: number; total: number };
}

function StudentView({ classId, studentId }: { classId: string; studentId: string }) {
  const router = useRouter();
  const { t, lang } = useI18n();
  const T = t.teacher;
  const [data, setData] = useState<StudentDetail | null>(null);
  const [levels, setLevels] = useState<LevelRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getStudent(classId, studentId)
      .then(async (d) => {
        setData(d);
        const p = d.progress.progress;
        const rows = await Promise.all(
          ASSIGNABLE_LEVELS.map(async (l) => {
            const lessons = await getLessonsForLevel(l.slug);
            const test = p.testAttempts[`${l.slug}:test-1`];
            const check = p.progressChecks[l.slug];
            return {
              slug: l.slug,
              title: `${l.shortLabel} ${t.levelNames[l.slug] ?? l.title}`,
              done: lessons.filter((x) => p.curriculumCompletions[x.id]).length,
              total: lessons.length,
              test: test && { correct: test.correctCount, total: test.totalCount },
              check: check && { correct: check.correctCount, total: check.totalCount },
            };
          })
        );
        setLevels(rows);
      })
      .catch((e) =>
        setError(e instanceof ApiError && e.status === 404 ? T.notInClass : T.loadStudentFail)
      );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classId, studentId]);

  const back = (
    <Link href={`/teacher/classes/${classId}`} className="text-small underline">← {T.backToClass}</Link>
  );

  if (error) {
    return (
      <main className="max-w-4xl mx-auto px-6 py-16">
        <p className="text-body mb-4">{error}</p>
        {back}
      </main>
    );
  }
  if (!data) {
    return (
      <main className="max-w-4xl mx-auto px-6 py-16">
        <p className="text-small text-ink-soft">{t.common.loading}</p>
      </main>
    );
  }

  const { student, progress, assignments } = data;
  const placement = progress.placement?.result;
  const measured = SKILLS.filter((s) => progress.progress.masteryOverrides[s] !== undefined);

  return (
    <main className="max-w-4xl mx-auto px-6 py-16">
      {back}
      <p className="text-caption mt-4 mb-2">{T.studentLabel}</p>
      <h1 className="text-h1 mb-1">{student.displayName}</h1>
      <p className="text-small text-ink-soft mb-10">
        {student.email} · {T.joinedOn(formatDate(student.joinedAt, lang))}
      </p>

      <div className="grid gap-4 mb-10" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
        <Card>
          <p className="card-eyebrow mb-1">{T.placement}</p>
          <p className="text-h3">{placement ? placement.cefr : T.notTaken}</p>
        </Card>
        <Card>
          <p className="card-eyebrow mb-1">{T.lessonsDone}</p>
          <p className="text-h3">{student.lessonsCompleted}</p>
        </Card>
        <Card>
          <p className="card-eyebrow mb-1">{T.studyTime}</p>
          <p className="text-h3">{t.journey.minutes(progress.progress.studyTimeMinutes)}</p>
        </Card>
        <Card>
          <p className="card-eyebrow mb-1">{T.lastActive}</p>
          <p className="text-h3">{student.lastStudyDay ? formatDay(student.lastStudyDay, lang) : "—"}</p>
        </Card>
      </div>

      <h2 className="text-h2 mb-4">{T.mastery}</h2>
      {measured.length === 0 ? (
        <p className="text-body text-ink-soft mb-10">{T.masteryNone}</p>
      ) : (
        <Card className="mb-10">
          <MasteryBarList
            items={measured.map((s) => ({ skill: s, label: t.skills[s], percentage: progress.progress.masteryOverrides[s]! }))}
          />
        </Card>
      )}

      <h2 className="text-h2 mb-4">{T.studentAssignments}</h2>
      {assignments.length === 0 ? (
        <p className="text-body text-ink-soft mb-10">{T.noClassAssignments}</p>
      ) : (
        <Card className="mb-10">
          <ul style={{ listStyle: "none", margin: 0, padding: 0 }} className="grid gap-3">
            {assignments.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-4">
                <span className="text-body">
                  {a.completedCount > 0 ? "✅" : "⬜"}{" "}
                  {a.targetType === "lesson" ? <span lang="en">{a.title}</span> : `${levelShortLabel(a.levelSlug)} ${T.types[a.targetType]}`}
                  <span className="text-caption"> · {levelShortLabel(a.levelSlug)} {T.types[a.targetType]}</span>
                </span>
                {a.dueDate && <span className="text-caption">{t.common.due(formatDay(a.dueDate, lang))}</span>}
              </li>
            ))}
          </ul>
        </Card>
      )}

      <h2 className="text-h2 mb-4">{T.curriculum}</h2>
      <div style={{ overflowX: "auto" }} className="mb-12">
        <table className="w-full text-small" style={{ borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--color-line)", textAlign: "left" }}>
              <th className="py-2 pr-4">{T.colLevel}</th>
              <th className="py-2 pr-4">{T.colLessons}</th>
              <th className="py-2 pr-4">{t.test.mixedName}</th>
              <th className="py-2 pr-4">{t.test.checkName}</th>
            </tr>
          </thead>
          <tbody>
            {levels.map((l) => (
              <tr key={l.slug} style={{ borderBottom: "1px solid var(--color-line)" }}>
                <td className="py-3 pr-4">{l.title}</td>
                <td className="py-3 pr-4">{l.done}/{l.total}</td>
                <td className="py-3 pr-4">{l.test ? `${l.test.correct}/${l.test.total}` : "—"}</td>
                <td className="py-3 pr-4">{l.check ? `${l.check.correct}/${l.check.total}` : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Button
        variant="tertiary"
        size="sm"
        onClick={async () => {
          if (!window.confirm(T.removeConfirm(student.displayName))) return;
          await removeStudent(classId, studentId).catch(() => undefined);
          router.push(`/teacher/classes/${classId}`);
        }}
      >
        {T.remove}
      </Button>
    </main>
  );
}

export default function Page() {
  const { classId, studentId } = useParams<{ classId: string; studentId: string }>();
  return (
    <TeacherGate>
      <StudentView classId={classId} studentId={studentId} />
    </TeacherGate>
  );
}
