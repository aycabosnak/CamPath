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
import { ASSIGNABLE_LEVELS, TARGET_TYPE_LABEL, levelShortLabel } from "@/services/assignmentTargets";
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
              title: l.title,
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
        setError(e instanceof ApiError && e.status === 404 ? "This student isn't in this class." : "Couldn't load this student.")
      );
  }, [classId, studentId]);

  const back = (
    <Link href={`/teacher/classes/${classId}`} className="text-small underline">← Back to class</Link>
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
        <p className="text-small text-ink-soft">Loading…</p>
      </main>
    );
  }

  const { student, progress, assignments } = data;
  const placement = progress.placement?.result;
  const measured = SKILLS.filter((s) => progress.progress.masteryOverrides[s] !== undefined);

  return (
    <main className="max-w-4xl mx-auto px-6 py-16">
      {back}
      <p className="text-caption mt-4 mb-2">Student</p>
      <h1 className="text-h1 mb-1">{student.displayName}</h1>
      <p className="text-small text-ink-soft mb-10">
        {student.email} · joined {formatDate(student.joinedAt)}
      </p>

      <div className="grid gap-4 mb-10" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
        <Card>
          <p className="card-eyebrow mb-1">Placement</p>
          <p className="text-h3">{placement ? `${placement.cefr} · ${placement.stage}` : "Not taken"}</p>
        </Card>
        <Card>
          <p className="card-eyebrow mb-1">Lessons completed</p>
          <p className="text-h3">{student.lessonsCompleted}</p>
        </Card>
        <Card>
          <p className="card-eyebrow mb-1">Study time</p>
          <p className="text-h3">{progress.progress.studyTimeMinutes} min</p>
        </Card>
        <Card>
          <p className="card-eyebrow mb-1">Last active</p>
          <p className="text-h3">{student.lastStudyDay ? formatDay(student.lastStudyDay) : "—"}</p>
        </Card>
      </div>

      <h2 className="text-h2 mb-4">Mastery by skill</h2>
      {measured.length === 0 ? (
        <p className="text-body text-ink-soft mb-10">Not measured yet — appears after a Placement Test, Progress Check or practice.</p>
      ) : (
        <Card className="mb-10">
          <MasteryBarList
            items={measured.map((s) => ({ skill: s, percentage: progress.progress.masteryOverrides[s]! }))}
          />
        </Card>
      )}

      <h2 className="text-h2 mb-4">Assignments</h2>
      {assignments.length === 0 ? (
        <p className="text-body text-ink-soft mb-10">This class has no assignments yet.</p>
      ) : (
        <Card className="mb-10">
          <ul style={{ listStyle: "none", margin: 0, padding: 0 }} className="grid gap-3">
            {assignments.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-4">
                <span className="text-body">
                  {a.completedCount > 0 ? "✅" : "⬜"} {a.title}
                  <span className="text-caption"> · {levelShortLabel(a.levelSlug)} {TARGET_TYPE_LABEL[a.targetType]}</span>
                </span>
                {a.dueDate && <span className="text-caption">Due {formatDay(a.dueDate)}</span>}
              </li>
            ))}
          </ul>
        </Card>
      )}

      <h2 className="text-h2 mb-4">Curriculum progress</h2>
      <div style={{ overflowX: "auto" }} className="mb-12">
        <table className="w-full text-small" style={{ borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--color-line)", textAlign: "left" }}>
              <th className="py-2 pr-4">Level</th>
              <th className="py-2 pr-4">Lessons</th>
              <th className="py-2 pr-4">Mixed Test</th>
              <th className="py-2 pr-4">Progress Check</th>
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
          if (!window.confirm(`Remove ${student.displayName} from this class? You'll stop seeing their progress. They can rejoin with the code.`)) return;
          await removeStudent(classId, studentId).catch(() => undefined);
          router.push(`/teacher/classes/${classId}`);
        }}
      >
        Remove from class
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
