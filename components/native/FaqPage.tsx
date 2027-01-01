import type { Route, SiteConfig } from "@/lib/site-config";
import type { PageContent } from "@/lib/content";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import { faqEntries } from "@/lib/faq-content";
import { faqJsonLd } from "@/lib/json-ld-graph";

type PageProps = { route: Route; content: PageContent; config: SiteConfig };

function inlineLinks(text: string) {
  return text.split(/(\[[^\]]+\]\([^)]+\))/g).map((part, index) => {
    const match = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!match) return part;
    const href = match[2];
    const external = /^https?:/i.test(href);
    return (
      <a key={index} href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {match[1]}
      </a>
    );
  });
}

export default function FaqPage({ route, content, config }: PageProps) {
  const strings = uiStringsFor(config.language ?? "en");
  const entries = content.faq?.length ? content.faq : faqEntries;
  const canonicalUrl = "https://coatofarmsmaker.online/faq/";
  const faqSchema = faqJsonLd(entries, canonicalUrl);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    <div className="page-body">
      <SiteHeader config={config} strings={strings} current={route.path} />
      <main id="main" className="page-main">
        <section className="doc-band faq-page-band">
          <div className="doc-inner faq-page-inner">
            <header className="faq-page-hero">
              <h1>{content.h1}</h1>
              <p className="doc-lede">{content.heroText}</p>
              <div className="hero-ctas">
                <a className="btn btn-primary" href="/">coat of arms maker</a>
              </div>
            </header>

            <section className="doc-section faq-page-questions" aria-labelledby="faq-page-title">
              <h2 id="faq-page-title">Frequently asked questions</h2>
              <div className="faq-list">
                {entries.map((faq) => (
                  <details className="faq-item" key={faq.question}>
                    <summary>{faq.question}</summary>
                    <div className="faq-a">
                      <p>{inlineLinks(faq.answer)}</p>
                    </div>
                  </details>
                ))}
              </div>
            </section>

            <div className="faq-page-closing">
              <p>Ready to turn your own shield, field and charge into a finished design?</p>
              <a className="btn btn-primary" href="/">coat of arms maker</a>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter config={config} strings={strings} />
    </div>
  );
}
