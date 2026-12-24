import type { Route, SiteConfig } from "@/lib/site-config";
import type { PageContent } from "@/lib/content";
import { inline } from "@/components/Layout";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";

type PageProps = { route: Route; content: PageContent; config: SiteConfig };

const paragraphs = (body: string) =>
  body
    .split(/\n{2,}/)
    .filter((part) => part.trim())
    .map((part, index) => <p key={index}>{inline(part)}</p>);

/** One legal document: the policy on the parchment, each section anchored, the tool's way back at the end. */
export default function LegalPage({ route, content, config }: PageProps) {
  const strings = uiStringsFor(config.language ?? "en");
  const cta = content.ctas.find((entry) => entry.primary) ?? content.ctas[0];
  const schema = content.schema as { dateModified?: unknown } | undefined;
  const updated = typeof schema?.dateModified === "string" ? schema.dateModified : undefined;
  return (
    <div className="page-body">
      <SiteHeader config={config} strings={strings} current={route.path} />
      <main id="main" className="page-main">
        <section className="doc-band">
          <div className="doc-inner">
            <header>
              <h1>{content.h1}</h1>
              <p className="doc-lede">{renderCopy(content.heroText)}</p>
              {updated ? (
                <p className="doc-updated">
                  Last updated: <time dateTime={updated}>{updated}</time>
                </p>
              ) : null}
            </header>
            {content.sections.map((section) => (
              <section key={section.id} className="doc-section" aria-labelledby={`${section.id}-title`}>
                <h2 id={`${section.id}-title`}>{section.title}</h2>
                {paragraphs(section.body)}
                {section.items?.length ? (
                  <ul>
                    {section.items.map((item, index) => (
                      <li key={index}>
                        <strong>{item.title}</strong> — {inline(item.body)}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
            <div className="doc-aside-link">
              {cta ? (
                <a className="btn btn-primary" href={cta.href}>
                  {cta.label}
                </a>
              ) : (
                <p>
                  {strings.docAsideLead}{" "}
                  <a href="/">{strings.backToTool}</a>
                  {strings.docAsideTail}
                </p>
              )}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter config={config} strings={strings} />
    </div>
  );
}


function renderCopy(value: string) {
  const text = String(value ?? "");
  const chunks = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g);
  return chunks.map((chunk, index) => {
    const bold = /^\*\*([^*]+)\*\*$/.exec(chunk);
    if (bold) return <strong key={index}>{bold[1]}</strong>;
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(chunk);
    if (!link) return chunk;
    const label = link[1];
    const href = link[2];
    if (href.startsWith("https://")) {
      return <a key={index} href={href} data-prose-link="" rel="nofollow noopener" target="_blank">{label}</a>;
    }
    return <a key={index} href={href} data-prose-link="">{label}</a>;
  });
}
