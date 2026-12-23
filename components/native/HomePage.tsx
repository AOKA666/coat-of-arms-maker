// The home page: the crest studio is the first screen, exactly as the
// approved design draws it — one compact headline, the working tool, then the
// page's sections in the approved copy's order below the fold.

import { Fragment, type ReactNode } from "react";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import CrestStudio from "@/components/native/CrestStudio";
import { TINCTURE_IDS, TINCTURES } from "@/lib/crest/model";
import { uiStringsFor, type UiStrings } from "@/lib/ui-strings";
import type { PageContent, PageSection, Route, SiteConfig } from "@/lib/content";

// Turn [label](href) in approved body copy into real links.
function inlineLinks(text: string): ReactNode[] {
  return text.split(/(\[[^\]]+\]\([^)]+\))/g).map((part, i) => {
    const match = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!match) return <Fragment key={i}>{part}</Fragment>;
    const href = match[2];
    const external = /^https?:/i.test(href);
    return (
      <a key={i} href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {match[1]}
      </a>
    );
  });
}

// The FAQ's closing line points at the contact page; the link is part of the
// approved copy's promise ("write to us through the contact page").
function contactLinked(text: string): ReactNode[] {
  const marker = "the contact page";
  const at = text.indexOf(marker);
  if (at < 0) return inlineLinks(text);
  return [
    <Fragment key="a">{text.slice(0, at)}</Fragment>,
    <a key="b" href="/contact/">the contact page</a>,
    <Fragment key="c">{text.slice(at + marker.length)}</Fragment>,
  ];
}

// The six heraldic tinctures the studio offers, drawn from the tool's own
// data — the visual proof of the tinctures section.
function TinctureTiles() {
  return (
    <div className="tincture-row">
      {TINCTURE_IDS.map((id) => {
        const t = TINCTURES[id];
        return (
          <figure className="tincture-tile" key={id}>
            <div className="swatch" style={{ background: t.css }} aria-hidden="true" />
            <figcaption>
              {t.name}
              <small>{t.note}</small>
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}

function ContentSection({ section, content }: { section: PageSection; content: PageContent }) {
  return (
    <section className="content-section" id={section.id}>
      <h2>{section.title}</h2>
      {section.body ? (
        <p className="lede">{section.id === "faq" ? contactLinked(section.body) : inlineLinks(section.body)}</p>
      ) : null}
      {section.steps?.length ? (
        <ul className="steps-list">
          {section.steps.map((step) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{renderCopy(step.body)}</p>
            </li>
          ))}
        </ul>
      ) : null}
      {section.items?.length ? (
        <div className="points-grid">
          {section.items.map((item) => (
            <div key={item.title}>
              <h3>{item.title}</h3>
              <p>{renderCopy(item.body)}</p>
            </div>
          ))}
        </div>
      ) : null}
      {section.id === "heraldic-tinctures" ? <TinctureTiles /> : null}
      {section.id === "faq" && content.faq?.length ? (
        <div className="faq-list">
          {content.faq.map((f) => (
            <details className="faq-item" key={f.question}>
              <summary>{f.question}</summary>
              <div className="faq-a">
                <p>{inlineLinks(f.answer)}</p>
              </div>
            </details>
          ))}
        </div>
      ) : null}
    </section>
  );
}

export default function HomePage({ route, content, config }: { route: Route; content: PageContent; config: SiteConfig }) {
  const strings: UiStrings = uiStringsFor(config.language ?? "en");
  const primary = content.ctas.find((c) => c.primary) ?? content.ctas[0];
  return (
    <div className="page-body">
      <SiteHeader config={config} strings={strings} current={route.path} />
      <main id="main" className="page-main">
        <section className="hero-band" id="tool">
          <div className="hero-head">
            <h1>{content.h1}</h1>
          </div>
          <div className="hero-tool">
            <CrestStudio strings={strings} />
          </div>
          <div className="hero-intro">
            <p>{renderCopy(content.heroText)}</p>
            <div className="hero-ctas">
              {content.ctas.map((cta, i) => (
                <a key={`${cta.href}-${i}`} className={"btn " + (cta === primary ? "btn-primary" : "btn-secondary")} href={cta.href}>
                  {cta.label}
                </a>
              ))}
            </div>
          </div>
        </section>
        <div className="content-band">
          <div className="content-inner">
            {content.sections.map((section) => (
              <ContentSection key={section.id} section={section} content={content} />
            ))}
            {primary ? (
              <div className="closing-row">
                <a className="btn btn-primary" href="#tool">{primary.label}</a>
              </div>
            ) : null}
          </div>
        </div>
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
