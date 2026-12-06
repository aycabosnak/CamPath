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
import { useI18n } from "@/lib/i18n/client";
import { apiErrorText } from "@/lib/i18n/apiErrors";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import {
  createAssignment,
  deleteAssignment,
  deleteClass,
  getClass,
  type ClassDetail,
} from "@/lib/api-client/teacher";
import {
  ASSIGNABLE_LEVELS,
  getAssignmentTargets,
  levelShortLabel,
  type AssignmentTarget,
} from "@/services/assignmentTargets";
import { formatDay } from "@/lib/formatDate";

const HEATMAP_SKILLS = ["grammar", "vocabulary", "reading", "listening", "writing"] as const;

function daysAgo(isoDate: string | null, T: Dictionary["teacher"]): string {
  if (!isoDate) return T.notYet;
  const days = Math.floor((Date.now() - new Date(isoDate + "T00:00:00Z").getTime()) / 86_400_000);
  if (days <= 0) return T.today;
  if (days === 1) return T.yesterday;
  return T.daysAgo(days);
}

function AssignmentForm({ classId, onCreated }: { classId: string; onCreated: () => void }) {
  const { t, lang } = useI18n();
  const T = t.teacher;
  const [level, setLevel] = useState(ASSIGNABLE_LEVELS[0].slug);
  const [targets, setTargets] = useState<AssignmentTarget[]>([]);
  const [targetKey, setTargetKey] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getAssignmentTargets(level).then((list) => {
      setTargets(list);
      setTargetKey(list[0] ? `${list[0].type}|${list[0].key}` : "");
    });
  }, [level]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const target = targets.find((x) => `${x.type}|${x.key}` === targetKey);
    if (!target) return;
    setBusy(true);
    setError(null);
    try {
      // Stored titles stay in English (data); the UI words tests itself.
      const title =
        target.type === "lesson" ? target.title : `${levelShortLabel(level)} ${target.type === "mixed_test" ? "Mixed Test" : "Progress Check"}`;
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
      setError(apiErrorText(err, lang, t.common.serverDown, T.assignFail));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="mb-6">
      <p className="card-eyebrow mb-4">{T.newAssignment}</p>
      <form onSubmit={submit} className="grid gap-x-4" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
        <SelectField
          label={T.level}
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          options={ASSIGNABLE_LEVELS.map((l) => ({ value: l.slug, label: `${l.shortLabel} ${t.levelNames[l.slug] ?? l.title}` }))}
        />
        <SelectField
          label={T.activity}
          value={targetKey}
          onChange={(e) => setTargetKey(e.target.value)}
          options={targets.map((x) => ({
            value: `${x.type}|${x.key}`,
            label: x.type === "lesson" ? T.lessonOpt(x.title) : T.types[x.type],
          }))}
        />
        <TextField label={T.dueDate} type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        <div className="mb-4 flex items-end">
          <Button type="submit" variant="primary" disabled={busy || !targetKey}>
            {busy ? T.assigning : T.assign}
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
  const { t, lang } = useI18n();
  const T = t.teacher;
  const router = useRouter();
  const [data, setData] = useState<ClassDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(() => {
    getClass(classId)
      .then(setData)
      .catch((e) =>
        setError(e instanceof ApiError && e.status === 404 ? T.notFound : apiErrorText(e, lang, t.common.serverDown, T.loadFail))
      );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classId]);

  useEffect(load, [load]);

  if (error) {
    return (
      <main className="max-w-5xl mx-auto px-6 py-16">
        <p className="text-body mb-4">{error}</p>
        <Link href="/teacher/classes" className="text-small underline">{T.back}</Link>
      </main>
    );
  }
  if (!data) {
    return (
      <main className="max-w-5xl mx-auto px-6 py-16">
        <p className="text-small text-ink-soft">{T.loadingClass}</p>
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
      <Link href="/teacher/classes" className="text-small underline">← {T.back}</Link>
      <div className="flex flex-wrap items-end justify-between gap-6 mt-4 mb-10">
        <div>
          <p className="text-caption mb-2">{T.classLabel}</p>
          <h1 className="text-h1">{data.name}</h1>
        </div>
        <Card>
          <p className="card-eyebrow mb-1">{T.shareCode}</p>
          <div className="flex items-center gap-3">
            <span className="text-h2" style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.15em" }}>
              {data.inviteCode}
            </span>
            <Button variant="secondary" size="sm" onClick={copyCode}>{copied ? T.copied : T.copy}</Button>
          </div>
          <p className="text-caption mt-2">{T.codeWhere}</p>
        </Card>
      </div>

      {/* ---------------------------------------------------- Students */}
      <h2 className="text-h2 mb-4">{T.students(data.students.length)}</h2>
      {data.students.length === 0 ? (
        <Card className="mb-12">
          <p className="text-body">{T.noStudents(data.inviteCode)}</p>
        </Card>
      ) : (
        <div className="mb-12" style={{ overflowX: "auto" }}>
          <table className="w-full text-small" style={{ borderCollapse: "collapse", minWidth: 760 }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--color-line)", textAlign: "left" }}>
                <th className="py-2 pr-4">{T.colStudent}</th>
                <th className="py-2 pr-4">{T.colPlacement}</th>
                <th className="py-2 pr-4">{T.colLessons}</th>
                <th className="py-2 pr-4">{T.colAssignments}</th>
                <th className="py-2 pr-4">{T.colLast}</th>
                {HEATMAP_SKILLS.map((skill) => (
                  <th key={skill} className="py-2 px-1 text-center">
                    <abbr title={t.skills[skill]} style={{ textDecoration: "none" }}>{T.short[skill]}</abbr>
                  </th>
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
                  <td className="py-3 pr-4">{daysAgo(s.lastStudyDay, T)}</td>
                  {HEATMAP_SKILLS.map((skill) => {
                    const v = s.mastery[skill];
                    const tone = masteryTone(v);
                    return (
                      <td key={skill} className="py-1 px-1 text-center">
                        <span
                          title={v === undefined ? T.notMeasured : t.placement.pct(v)}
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
                          {v === undefined ? "—" : t.placement.pct(v)}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-caption mt-3">
            {T.masteryNote}
          </p>
        </div>
      )}

      {/* ------------------------------------------------- Assignments */}
      <h2 className="text-h2 mb-4">{T.assignments(data.assignments.length)}</h2>
      <AssignmentForm classId={classId} onCreated={load} />
      {data.assignments.length === 0 ? (
        <p className="text-body text-ink-soft mb-12">{T.noAssignments}</p>
      ) : (
        <div className="grid gap-3 mb-12">
          {data.assignments.map((a) => {
            const pct = a.studentCount === 0 ? 0 : Math.round((a.completedCount / a.studentCount) * 100);
            return (
              <Card key={a.id}>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div style={{ flex: "1 1 260px" }}>
                    <p className="card-eyebrow mb-1">
                      {levelShortLabel(a.levelSlug)} · {T.types[a.targetType]}
                      {a.dueDate ? ` · ${t.common.due(formatDay(a.dueDate, lang))}` : ""}
                    </p>
                    <p className="text-body mb-2">
                      {a.targetType === "lesson" ? <span lang="en">{a.title}</span> : `${levelShortLabel(a.levelSlug)} ${T.types[a.targetType]}`}
                    </p>
                    <ProgressBar value={pct} label={T.completed(a.completedCount, a.studentCount)} />
                  </div>
                  <Button
                    variant="tertiary"
                    size="sm"
                    onClick={async () => {
                      if (!window.confirm(T.deleteAssignConfirm(a.title))) return;
                      await deleteAssignment(classId, a.id).catch(() => undefined);
                      load();
                    }}
                  >
                    {T.delete}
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
          <p className="text-caption w-full">{T.removeHint}</p>
        )}
        <Button
          variant="tertiary"
          size="sm"
          onClick={async () => {
            if (!window.confirm(T.deleteClassConfirm(data.name))) return;
            await deleteClass(classId).catch(() => undefined);
            router.push("/teacher/classes");
          }}
        >
          {T.deleteClass}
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

