import type { Route, SiteConfig } from "@/lib/site-config";
import type { PageContent } from "@/lib/content";
import { inline } from "@/components/Layout";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import { ContactForm } from "./ContactForm";

type PageProps = { route: Route; content: PageContent; config: SiteConfig };

const paragraphs = (body: string) =>
  body
    .split(/\n{2,}/)
    .filter((part) => part.trim())
    .map((part, index) => <p key={index}>{inline(part)}</p>);

/** The contact page: the form where the eye lands, what to write about beside it, the tool's way back at the end. */
export default function ContactPage({ route, content, config }: PageProps) {
  const strings = uiStringsFor(config.language ?? "en");
  const cta = content.ctas.find((entry) => entry.primary) ?? content.ctas[0];
  const first = content.sections[0];
  const rest = content.sections.slice(1);
  return (
    <div className="page-body">
      <SiteHeader config={config} strings={strings} current={route.path} />
      <main id="main" className="page-main">
        <section className="doc-band">
          <div className="doc-inner">
            <header>
              <h1>{content.h1}</h1>
              <p className="doc-lede">{renderCopy(content.heroText)}</p>
            </header>
            <div className="contact-grid">
              <ContactForm strings={strings} />
              {first ? (
                <aside className="contact-aside" aria-labelledby={`${first.id}-title`}>
                  <h2 id={`${first.id}-title`}>{first.title}</h2>
                  <p>{inline(first.body)}</p>
                  {first.items?.length ? (
                    <ul>
                      {first.items.map((item, index) => (
                        <li key={index}>
                          <strong>{item.title}</strong> — {inline(item.body)}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </aside>
              ) : null}
            </div>
            {rest.map((section) => (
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
              ) : null}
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
