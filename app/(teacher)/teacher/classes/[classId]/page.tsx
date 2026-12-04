"use client";

/**
 * Teacher — Class page
 *
 * - Join code to share
 * - Students: one row each with placement level, lessons done, last
 *   active day, assignments done, and a skill-mastery heatmap
 * - Assignments: set a lesson / Mixed Test / Progress Check for the
 *   whole class and watch completion fill in as students sync
 */
import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SelectField, TextField } from "@/components/ui/Form";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { TeacherGate, masteryTone } from "@/components/teacher/TeacherGate";
import { ApiError } from "@/lib/api-client";
import {
  createAssignment,
  deleteAssignment,
  deleteClass,
  getClass,
  type ClassDetail,
} from "@/lib/api-client/teacher";
import {
  ASSIGNABLE_LEVELS,
  TARGET_TYPE_LABEL,
  getAssignmentTargets,
  levelShortLabel,
  type AssignmentTarget,
} from "@/services/assignmentTargets";
import { formatDay } from "@/lib/formatDate";

const HEATMAP_SKILLS = [
  ["grammar", "Gram."],
  ["vocabulary", "Vocab."],
  ["reading", "Read."],
  ["listening", "Listen."],
  ["writing", "Writ."],
] as const;

function message(err: unknown, fallback: string) {
  return err instanceof ApiError ? err.message : fallback;
}

function daysAgo(isoDate: string | null): string {
  if (!isoDate) return "Not yet";
  const days = Math.floor((Date.now() - new Date(isoDate + "T00:00:00Z").getTime()) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
}

function AssignmentForm({ classId, onCreated }: { classId: string; onCreated: () => void }) {
  const [level, setLevel] = useState(ASSIGNABLE_LEVELS[0].slug);
  const [targets, setTargets] = useState<AssignmentTarget[]>([]);
  const [targetKey, setTargetKey] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getAssignmentTargets(level).then((t) => {
      setTargets(t);
      setTargetKey(t[0] ? `${t[0].type}|${t[0].key}` : "");
    });
  }, [level]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const target = targets.find((t) => `${t.type}|${t.key}` === targetKey);
    if (!target) return;
    setBusy(true);
    setError(null);
    try {
      const title =
        target.type === "lesson" ? target.title : `${levelShortLabel(level)} ${TARGET_TYPE_LABEL[target.type]}`;
      await createAssignment(classId, {
        targetType: target.type,
        targetKey: target.key,
        levelSlug: level,
        title,
        dueDate: dueDate || null,
      });
      setDueDate("");
      onCreated();
    } catch (err) {
      setError(message(err, "Couldn't create the assignment."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="mb-6">
      <p className="card-eyebrow mb-4">New assignment</p>
      <form onSubmit={submit} className="grid gap-x-4" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
        <SelectField
          label="Level"
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          options={ASSIGNABLE_LEVELS.map((l) => ({ value: l.slug, label: l.title }))}
        />
        <SelectField
          label="Activity"
          value={targetKey}
          onChange={(e) => setTargetKey(e.target.value)}
          options={targets.map((t) => ({
            value: `${t.type}|${t.key}`,
            label: t.type === "lesson" ? `Lesson — ${t.title}` : TARGET_TYPE_LABEL[t.type],
          }))}
        />
        <TextField label="Due date (optional)" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        <div className="mb-4 flex items-end">
          <Button type="submit" variant="primary" disabled={busy || !targetKey}>
            {busy ? "Assigning…" : "Assign to class"}
          </Button>
        </div>
      </form>
      {error && (
        <p className="text-small" role="alert" style={{ color: "var(--color-brick)" }}>
          {error}
        </p>
      )}
    </Card>
  );
}

function ClassView({ classId }: { classId: string }) {
  const router = useRouter();
  const [data, setData] = useState<ClassDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(() => {
    getClass(classId)
      .then(setData)
      .catch((e) => setError(e instanceof ApiError && e.status === 404 ? "Class not found." : message(e, "Couldn't load this class.")));
  }, [classId]);

  useEffect(load, [load]);

  if (error) {
    return (
      <main className="max-w-5xl mx-auto px-6 py-16">
        <p className="text-body mb-4">{error}</p>
        <Link href="/teacher/classes" className="text-small underline">Back to your classes</Link>
      </main>
    );
  }
  if (!data) {
    return (
      <main className="max-w-5xl mx-auto px-6 py-16">
        <p className="text-small text-ink-soft">Loading class…</p>
      </main>
    );
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(data!.inviteCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked — the code is visible anyway */
    }
  }

  return (
    <main className="max-w-5xl mx-auto px-6 py-16">
      <Link href="/teacher/classes" className="text-small underline">← Your classes</Link>
      <div className="flex flex-wrap items-end justify-between gap-6 mt-4 mb-10">
        <div>
          <p className="text-caption mb-2">Class</p>
          <h1 className="text-h1">{data.name}</h1>
        </div>
        <Card>
          <p className="card-eyebrow mb-1">Join code — share with students</p>
          <div className="flex items-center gap-3">
            <span className="text-h2" style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.15em" }}>
              {data.inviteCode}
            </span>
            <Button variant="secondary" size="sm" onClick={copyCode}>{copied ? "Copied" : "Copy"}</Button>
          </div>
          <p className="text-caption mt-2">Students enter it on the “My Classes” page.</p>
        </Card>
      </div>

      {/* ---------------------------------------------------- Students */}
      <h2 className="text-h2 mb-4">Students ({data.students.length})</h2>
      {data.students.length === 0 ? (
        <Card className="mb-12">
          <p className="text-body">
            No students yet. Share the join code <strong>{data.inviteCode}</strong>; students sign in, open{" "}
            <em>My Classes</em> and enter it. Their progress appears here once they join.
          </p>
        </Card>
      ) : (
        <div className="mb-12" style={{ overflowX: "auto" }}>
          <table className="w-full text-small" style={{ borderCollapse: "collapse", minWidth: 760 }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--color-line)", textAlign: "left" }}>
                <th className="py-2 pr-4">Student</th>
                <th className="py-2 pr-4">Placement</th>
                <th className="py-2 pr-4">Lessons</th>
                <th className="py-2 pr-4">Assignments</th>
                <th className="py-2 pr-4">Last active</th>
                {HEATMAP_SKILLS.map(([, label]) => (
                  <th key={label} className="py-2 px-1 text-center">{label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.students.map((s) => (
                <tr key={s.id} style={{ borderBottom: "1px solid var(--color-line)" }}>
                  <td className="py-3 pr-4">
                    <Link href={`/teacher/classes/${classId}/students/${s.id}`} className="underline">
                      {s.displayName}
                    </Link>
                  </td>
                  <td className="py-3 pr-4">{s.placementCefr ?? "—"}</td>
                  <td className="py-3 pr-4">{s.lessonsCompleted}</td>
                  <td className="py-3 pr-4">
                    {s.assignmentsCompleted}/{data.assignments.length}
                  </td>
                  <td className="py-3 pr-4">{daysAgo(s.lastStudyDay)}</td>
                  {HEATMAP_SKILLS.map(([skill]) => {
                    const v = s.mastery[skill];
                    const tone = masteryTone(v);
                    return (
                      <td key={skill} className="py-1 px-1 text-center">
                        <span
                          title={v === undefined ? "Not measured yet" : `${v}%`}
                          style={{
                            display: "inline-block",
                            minWidth: 44,
                            padding: "4px 6px",
                            borderRadius: 6,
                            background: tone.background,
                            color: tone.color,
                            fontWeight: 600,
                          }}
                        >
                          {v === undefined ? "—" : `${v}%`}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-caption mt-3">
            Mastery comes from each student&apos;s Placement Test, Progress Checks and practice. “—” means not measured yet.
          </p>
        </div>
      )}

      {/* ------------------------------------------------- Assignments */}
      <h2 className="text-h2 mb-4">Assignments ({data.assignments.length})</h2>
      <AssignmentForm classId={classId} onCreated={load} />
      {data.assignments.length === 0 ? (
        <p className="text-body text-ink-soft mb-12">No assignments yet.</p>
      ) : (
        <div className="grid gap-3 mb-12">
          {data.assignments.map((a) => {
            const pct = a.studentCount === 0 ? 0 : Math.round((a.completedCount / a.studentCount) * 100);
            return (
              <Card key={a.id}>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div style={{ flex: "1 1 260px" }}>
                    <p className="card-eyebrow mb-1">
                      {levelShortLabel(a.levelSlug)} · {TARGET_TYPE_LABEL[a.targetType]}
                      {a.dueDate ? ` · Due ${formatDay(a.dueDate)}` : ""}
                    </p>
                    <p className="text-body mb-2">{a.title}</p>
                    <ProgressBar value={pct} label={`${a.completedCount} of ${a.studentCount} completed`} />
                  </div>
                  <Button
                    variant="tertiary"
                    size="sm"
                    onClick={async () => {
                      if (!window.confirm(`Delete the assignment “${a.title}”? Students' progress is not affected.`)) return;
                      await deleteAssignment(classId, a.id).catch(() => undefined);
                      load();
                    }}
                  >
                    Delete
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* ---------------------------------------------------- Danger */}
      <div className="flex flex-wrap gap-3" style={{ borderTop: "1px solid var(--color-line)", paddingTop: 24 }}>
        {data.students.length > 0 && (
          <p className="text-caption w-full">To remove a student, open their page.</p>
        )}
        <Button
          variant="tertiary"
          size="sm"
          onClick={async () => {
            if (!window.confirm(`Delete the class “${data.name}”? Students leave it and its assignments are deleted. Their own progress is kept.`)) return;
            await deleteClass(classId).catch(() => undefined);
            router.push("/teacher/classes");
          }}
        >
          Delete class
        </Button>
      </div>
    </main>
  );
}

export default function Page() {
  const { classId } = useParams<{ classId: string }>();
  return (
    <TeacherGate>
      <ClassView classId={classId} />
    </TeacherGate>
  );
}

