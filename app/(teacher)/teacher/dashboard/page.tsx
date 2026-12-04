import { redirect } from "next/navigation";

/** The class list is the teacher's home page. */
export default function Page() {
  redirect("/teacher/classes");
}
