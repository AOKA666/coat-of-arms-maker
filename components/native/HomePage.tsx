// The home page: the crest studio is the first screen, exactly as the
// approved design draws it — one compact headline, the working tool, then the
// page's sections in the approved copy's order below the fold.

import { Fragment, createElement, type ReactNode } from "react";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import CrestStudio from "@/components/native/CrestStudio";
import { TINCTURE_IDS, TINCTURES, PARTITIONS, DEFAULT_DESIGN } from "@/lib/crest/model";
import { crestNodes, type CrestTree, type SvgNode } from "@/lib/crest/render";
import { uiStringsFor, type UiStrings } from "@/lib/ui-strings";
import { faqEntries } from "@/lib/faq-content";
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

// Renders the tool's own crest tree as JSX children: React owns every
// element, so nothing is injected as raw HTML.
function SvgBranch({ nodes }: { nodes: SvgNode[] }) {
  return (
    <>
      {nodes.map((node, i) => (
        <SvgNodeView key={i} node={node} />
      ))}
    </>
  );
}

function SvgNodeView({ node }: { node: SvgNode }) {
  return createElement(
    node.tag,
    node.attrs ?? {},
    node.text !== undefined ? node.text : node.children ? <SvgBranch nodes={node.children} /> : null,
  );
}

function CrestSvgView({ tree }: { tree: CrestTree }) {
  return createElement("svg", tree.attrs, <SvgBranch nodes={tree.children} />);
}

// The achievement diagram: the parts a full coat of arms is built from,
// drawn in code and labelled, so the section that explains them has
// something the eye can land on.
const ACHIEVEMENT_PARTS: { label: string; note: string }[] = [
  { label: "Shield", note: "the arms themselves" },
  { label: "Helm and mantling", note: "the crest above the shield" },
  { label: "Charge", note: "the figure on the field" },
  { label: "Supporters", note: "the figures holding the shield" },
  { label: "Motto", note: "the words below" },
];

// The four-step journey, drawn in code: a visitor scanning the section sees
// the shape of the process before reading a word of it.
const JOURNEY_STEPS = [
  { label: "Pick the bearer", note: "who the arms represent" },
  { label: "Choose the field", note: "shape, division and tinctures" },
  { label: "Add the charge", note: "the figure on the field" },
  { label: "Finish and export", note: "motto, then PNG, JPG or SVG" },
];

function JourneyFigure() {
  return (
    <figure className="journey-figure">
      <ol className="journey-steps">
        {JOURNEY_STEPS.map((step, i) => (
          <li key={step.label}>
            <span className="journey-num" aria-hidden="true">{i + 1}</span>
            <span className="journey-text">
              <strong>{step.label}</strong>
              <small>{step.note}</small>
            </span>
          </li>
        ))}
      </ol>
      <figcaption>Four steps from a blank field to a finished crest you can download.</figcaption>
    </figure>
  );
}

function AchievementFigure() {
  const tree = crestNodes(DEFAULT_DESIGN);
  return (
    <figure className="achievement-figure">
      <div className="achievement-drawing">
        <CrestSvgView tree={tree} />
      </div>
      <ol className="achievement-legend">
        {ACHIEVEMENT_PARTS.map((part) => (
          <li key={part.label}>
            <strong>{part.label}</strong>
            <span>{part.note}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

// The division diagram: the four ways the field can be split, each drawn
// from the tool's own tinctures, so the section that asks the visitor to
// "divide the field" shows them the choices. Each division lists the
// rectangles that make it, drawn from the top-left corner of the field.
type Rect = { x: number; y: number; w: number; h: number; fill: string };
const PARTITION_SHAPES: Record<string, Rect[]> = {
  plain: [{ x: 0, y: 0, w: 120, h: 140, fill: TINCTURES.azure.css }],
  perPale: [
    { x: 0, y: 0, w: 60, h: 140, fill: TINCTURES.azure.css },
    { x: 60, y: 0, w: 60, h: 140, fill: TINCTURES.or.css },
  ],
  perFess: [
    { x: 0, y: 0, w: 120, h: 70, fill: TINCTURES.azure.css },
    { x: 0, y: 70, w: 120, h: 70, fill: TINCTURES.or.css },
  ],
  quarterly: [
    { x: 0, y: 0, w: 60, h: 70, fill: TINCTURES.azure.css },
    { x: 60, y: 0, w: 60, h: 70, fill: TINCTURES.gules.css },
    { x: 0, y: 70, w: 60, h: 70, fill: TINCTURES.or.css },
    { x: 60, y: 70, w: 60, h: 70, fill: TINCTURES.argent.css },
  ],
};

const SHIELD_OUTLINE = "M60 4 L114 22 V70 C114 106 90 128 60 136 C30 128 6 106 6 70 V22 Z";

function PartitionFigure() {
  return (
    <figure className="partition-figure">
      <ul className="partition-row">
        {PARTITIONS.map((p) => {
          const rects = PARTITION_SHAPES[p.id] ?? PARTITION_SHAPES.plain;
          return (
            <li key={p.id}>
              <svg viewBox="0 0 120 140" role="img" aria-label={`${p.label} division`} className="partition-shield">
                <defs>
                  <clipPath id={`clip-${p.id}`}>
                    <path d={SHIELD_OUTLINE} />
                  </clipPath>
                </defs>
                <g clipPath={`url(#clip-${p.id})`}>
                  {rects.map((r, i) => (
                    <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} fill={r.fill} />
                  ))}
                </g>
                <path d={SHIELD_OUTLINE} fill="none" stroke="currentColor" strokeWidth="3" />
              </svg>
              <span>{p.label}</span>
            </li>
          );
        })}
      </ul>
    </figure>
  );
}

function ContentSection({ section, content }: { section: PageSection; content: PageContent }) {
  return (
    <section className="content-section" id={section.id}>
      <h2>{section.title}</h2>
      {section.body ? (
        <p className="lede">{section.id === "faq" ? contactLinked(section.body) : inlineLinks(section.body)}</p>
      ) : null}
      {section.id === "how-it-works" ? <JourneyFigure /> : null}
      {section.id === "shield-shapes" ? <PartitionFigure /> : null}
      {section.id === "charges-and-supporters" ? <AchievementFigure /> : null}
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
      {section.id === "faq" && faqEntries.length ? (
        <section className="faq-list home-faq-list" id="faq" aria-labelledby="faq-heading" data-faq-section="home">
          <h2 id="faq-heading" className="sr-only">Frequently asked questions</h2>
          {faqEntries.map((f) => (
            <details className="faq-item" key={f.question}>
              <summary>{f.question}</summary>
              <div className="faq-a">
                <p>{inlineLinks(f.answer)}</p>
              </div>
            </details>
          ))}
          <div className="faq-tool-links">
            <a href="/">coat of arms maker</a>
            <a href="/about/">about this coat of arms maker site</a>
          </div>
        </section>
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
      <nav className="home-about-link" aria-label="About this site">
        <a href="/about/">About this coat of arms maker site</a>
      </nav>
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
