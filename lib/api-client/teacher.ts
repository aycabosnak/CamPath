/**
 * lib/api-client/teacher.ts
 *
 * Typed calls to the teacher API (backend TeacherController). The API
 * enforces the teacher role and class ownership on every call — the
 * client-side role check in TeacherGate only decides what to render.
 */
import { apiRequest } from "./index";
import type { SyncResult } from "./progress";

export type AssignmentTargetType = "lesson" | "mixed_test" | "progress_check";

export interface ClassSummary {
  id: string;
  name: string;
  inviteCode: string;
  studentCount: number;
  assignmentCount: number;
  createdAt: string;
}

export interface TeacherAssignment {
  id: string;
  targetType: AssignmentTargetType;
  targetKey: string;
  levelSlug: string;
  title: string;
  dueDate: string | null;
  createdAt: string;
  completedCount: number;
  studentCount: number;
}

export interface StudentSummary {
  id: string;
  displayName: string;
  email: string;
  joinedAt: string;
  placementCefr: string | null;
  lessonsCompleted: number;
  lastStudyDay: string | null;
  mastery: Record<string, number>;
  assignmentsCompleted: number;
}

export interface ClassDetail {
  id: string;
  name: string;
  inviteCode: string;
  createdAt: string;
  students: StudentSummary[];
  assignments: TeacherAssignment[];
}

export interface StudentDetail {
  student: StudentSummary;
  progress: SyncResult;
  assignments: TeacherAssignment[];
}

export interface NewAssignment {
  targetType: AssignmentTargetType;
  targetKey: string;
  levelSlug: string;
  title: string;
  dueDate: string | null;
}

export const getMyClasses = () => apiRequest<ClassSummary[]>("/teacher/classes");

export const createClass = (name: string) =>
  apiRequest<ClassSummary>("/teacher/classes", { method: "POST", body: { name } });

export const getClass = (classId: string) => apiRequest<ClassDetail>(`/teacher/classes/${classId}`);

export const renameClass = (classId: string, name: string) =>
  apiRequest<void>(`/teacher/classes/${classId}`, { method: "PATCH", body: { name } });

export const deleteClass = (classId: string) =>
  apiRequest<void>(`/teacher/classes/${classId}`, { method: "DELETE" });

export const getStudent = (classId: string, studentId: string) =>
  apiRequest<StudentDetail>(`/teacher/classes/${classId}/students/${studentId}`);

export const removeStudent = (classId: string, studentId: string) =>
  apiRequest<void>(`/teacher/classes/${classId}/students/${studentId}`, { method: "DELETE" });

export const createAssignment = (classId: string, a: NewAssignment) =>
  apiRequest<TeacherAssignment>(`/teacher/classes/${classId}/assignments`, { method: "POST", body: a });

export const deleteAssignment = (classId: string, assignmentId: string) =>
  apiRequest<void>(`/teacher/classes/${classId}/assignments/${assignmentId}`, { method: "DELETE" });
