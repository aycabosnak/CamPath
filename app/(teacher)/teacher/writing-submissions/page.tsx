import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { getT } from "@/lib/i18n/server";

/** Not built yet — said plainly instead of an empty placeholder. */
export default function Page() {
  const T = getT().teacher;
  return (
    <main className="max-w-xl mx-auto px-6 py-24">
      <p className="text-caption mb-3">{T.area}</p>
      <h1 className="text-h1 mb-6">{T.soonWriting}</h1>
      <Card className="mb-6">
        <p className="text-body">{T.soonWritingText}</p>
      </Card>
      <Link href="/teacher/classes" className="text-small underline">{T.back}</Link>
    </main>
  );
}
