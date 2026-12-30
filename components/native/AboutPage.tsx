import type { Route, SiteConfig } from "@/lib/site-config";
import type { PageContent } from "@/lib/content";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";

type PageProps = { route: Route; content: PageContent; config: SiteConfig };

const paragraphs = (body: string) =>
  body
    .split(/\n{2,}/)
    .filter((part) => part.trim())
    .map((part, index) => <p key={index}>{part}</p>);

/** A readable introduction to the coat of arms maker, with direct routes back to the tool. */
export default function AboutPage({ route, content, config }: PageProps) {
  const strings = uiStringsFor(config.language ?? "en");
  const cta = content.ctas.find((entry) => entry.primary) ?? content.ctas[0];

  return (
    <div className="page-body">
      <SiteHeader config={config} strings={strings} current={route.path} />
      <main id="main" className="page-main">
        <section className="doc-band">
          <div className="doc-inner">
            <header>
              <h1>{content.h1}</h1>
              <p className="doc-lede">{content.heroText}</p>
              <div className="hero-ctas">
                <a className="btn btn-primary" href="/">coat of arms maker</a>
              </div>
            </header>
            {content.sections.map((section) => (
              <section key={section.id} className="doc-section" aria-labelledby={`${section.id}-title`}>
                <h2 id={`${section.id}-title`}>{section.title}</h2>
                {paragraphs(section.body)}
                {section.items?.length ? (
                  <ul>
                    {section.items.map((item, index) => (
                      <li key={index}>
                        <strong>{item.title}</strong> — {item.body}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
            <div className="doc-aside-link">
              <a className="btn btn-primary" href="/">make your coat of arms</a>
              {cta ? <span className="doc-aside-copy"> {cta.label}</span> : null}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter config={config} strings={strings} />
    </div>
  );
}
