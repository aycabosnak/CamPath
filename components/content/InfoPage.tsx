import Link from "next/link";

/**
 * InfoPage
 *
 * Shared shell for CamPath's reading pages (About, FAQ, Privacy,
 * Terms). A narrow measure keeps line length comfortable, and an
 * optional "on this page" list helps on the long legal pages.
 */
export interface InfoSectionLink {
  id: string;
  label: string;
}

export function InfoPage({
  title,
  intro,
  updated,
  sections,
  children,
}: {
  title: string;
  intro: string;
  updated?: string;
  sections?: InfoSectionLink[];
  children: React.ReactNode;
}) {
  return (
    <main className="info-page max-w-4xl mx-auto px-6 py-16">
      <header className="info-head">
        <h1 className="text-display-l mb-4">{title}</h1>
        <p className="text-body-l text-ink-soft">{intro}</p>
        {updated ? <p className="text-small text-ink-soft mt-4">Last updated {updated}</p> : null}
      </header>

      <div className={sections ? "info-layout" : undefined}>
        {sections ? (
          <nav aria-label="On this page" className="info-toc">
            <p className="text-small font-semibold mb-2">On this page</p>
            <ul>
              {sections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`}>{section.label}</a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
        <div className="prose-page">{children}</div>
      </div>
    </main>
  );
}

export function InfoSection({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="info-section">
      <h2 className="text-h2">{title}</h2>
      {children}
    </section>
  );
}

export function ContactLine({ showFaq = true }: { showFaq?: boolean }) {
  return (
    <p>
      Questions or requests: open an issue on{" "}
      <a href={CONTACT_URL} target="_blank" rel="noreferrer">CamPath&rsquo;s GitHub page</a>.
      {showFaq ? (
        <>
          {" "}You can also read the <Link href="/faq">FAQ</Link>.
        </>
      ) : null}
    </p>
  );
}

export const CONTACT_URL = "https://github.com/aycabosnak/CamPath/issues";
