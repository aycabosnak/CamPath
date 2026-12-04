import { redirect } from "next/navigation";

/** Assignments are managed per class, on the class page. */
export default function Page() {
  redirect("/teacher/classes");
}
