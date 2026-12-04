import Link from "next/link";
import { Card } from "@/components/ui/Card";

/** Not built yet — said plainly instead of an empty placeholder. */
export default function Page() {
  return (
    <main className="max-w-xl mx-auto px-6 py-24">
      <p className="text-caption mb-3">Teacher area</p>
      <h1 className="text-h1 mb-6">Writing Submissions</h1>
      <Card className="mb-6">
        <p className="text-body">Reviewing students' writing isn't built yet — CamPath doesn't collect free writing submissions so far.</p>
      </Card>
      <Link href="/teacher/classes" className="text-small underline">Back to your classes</Link>
    </main>
  );
}
