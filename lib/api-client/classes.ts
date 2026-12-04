/**
 * lib/api-client/classes.ts — student side of classes (backend ClassesController).
 */
import { apiRequest } from "./index";
import type { AssignmentTargetType } from "./teacher";

export interface StudentAssignment {
  id: string;
  targetType: AssignmentTargetType;
  targetKey: string;
  levelSlug: string;
  title: string;
  dueDate: string | null;
  completed: boolean;
}

export interface StudentClass {
  id: string;
  name: string;
  teacherName: string;
  joinedAt: string;
  assignments: StudentAssignment[];
}

export const getMyClasses = () => apiRequest<StudentClass[]>("/classes/mine");

export const joinClass = (inviteCode: string) =>
  apiRequest<StudentClass>("/classes/join", { method: "POST", body: { inviteCode } });

export const leaveClass = (classId: string) =>
  apiRequest<void>(`/classes/${classId}/membership`, { method: "DELETE" });
