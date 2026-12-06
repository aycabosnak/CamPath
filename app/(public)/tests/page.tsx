import { redirect } from "next/navigation";

/** Tests live inside each level page now; the old list redirects to Levels. */
export default function TestsPage() {
  redirect("/learn");
}
