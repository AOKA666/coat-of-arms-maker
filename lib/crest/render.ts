// The crest renderer: builds the whole heraldic achievement from a Design as
// a small node tree. Everything is drawn in code from the model's data —
// shield shapes, partitions, constructive charges, ornaments, helm and
// mantling, supporters, and the motto scroll. The page renders the tree as
// real JSX children (no raw HTML anywhere), and the exporters serialize the
// same tree to an SVG string, so what a visitor sees and what they download
// are one drawing. No images are involved, so exports keep crisp lines at
// any size.

import { CHARGES, SIZE_SCALE, TINCTURES, crestAriaLabel, tinctureCheck, type Design } from "./model";

const INK = "#1e2340";
const LINE_W = 3;

export interface SvgNode {
  tag: string;
  attrs?: Record<string, string>;
  children?: SvgNode[];
  text?: string;
}

export interface CrestTree {
  attrs: Record<string, string>;
  children: SvgNode[];
}

function el(tag: string, attrs: Record<string, string>, children?: SvgNode[]): SvgNode {
  return children ? { tag, attrs, children } : { tag, attrs };
}

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Serializes nodes to SVG markup — the exporters' path. Escapes every text
 * and attribute value; the JSX path needs no escaping (React owns it). */
export function serializeNodes(nodes: SvgNode[]): string {
  let out = "";
  for (const nd of nodes) {
    const attrs = Object.entries(nd.attrs ?? {})
      .map(([k, v]) => ` ${k}="${esc(v)}"`)
      .join("");
    const inner = nd.text !== undefined ? esc(nd.text) : nd.children ? serializeNodes(nd.children) : "";
    out += `<${nd.tag}${attrs}>${inner}</${nd.tag}>`;
  }
  return out;
}

const n = (v: number): string => (Math.round(v * 100) / 100).toString();

/* ---------------- Shield shapes (x 60..240, y 30..310) ---------------- */

interface ShieldGeo { path: string; bottom: number; top: number }

const SHIELD: Record<Design["shape"], ShieldGeo> = {
  heater: { path: "M60,40 H240 V140 C240,225 205,272 150,300 C95,272 60,225 60,140 Z", bottom: 300, top: 40 },
  french: { path: "M60,40 H240 V210 C240,262 210,288 150,288 C90,288 60,262 60,210 Z", bottom: 288, top: 40 },
  round: { path: "M50,170 a100,100 0 1,0 200,0 a100,100 0 1,0 -200,0 Z", bottom: 270, top: 70 },
  lozenge: { path: "M150,30 L245,170 L150,310 L55,170 Z", bottom: 310, top: 30 },
};

/** Field rectangles for each partition, generous enough to fill any shape. */
function sectionRects(d: Design): { fill: string; x: number; y: number; w: number; h: number }[] {
  const f = TINCTURES[d.field].css;
  const c = TINCTURES[d.counter].css;
  switch (d.partition) {
    case "plain":
      return [{ fill: f, x: 40, y: 20, w: 220, h: 300 }];
    case "perPale":
      return [
        { fill: f, x: 40, y: 20, w: 110, h: 300 },
        { fill: c, x: 150, y: 20, w: 110, h: 300 },
      ];
    case "perFess":
      return [
        { fill: f, x: 40, y: 20, w: 220, h: 145 },
        { fill: c, x: 40, y: 165, w: 220, h: 155 },
      ];
    case "quarterly":
      return [
        { fill: f, x: 40, y: 20, w: 110, h: 145 },
        { fill: c, x: 150, y: 20, w: 110, h: 145 },
        { fill: c, x: 40, y: 165, w: 110, h: 155 },
        { fill: f, x: 150, y: 165, w: 110, h: 155 },
      ];
  }
}

/* ---------------- Charges (drawn in a local box around 0,0) ---------------- */

/** A stylised lion rampant, built from constructive shapes so it stays crisp
 * at every export size. Local box is roughly x -60..60, y -62..64. */
function lionNodes(): SvgNode[] {
  const cap = (x1: number, y1: number, x2: number, y2: number, w: number): SvgNode =>
    el("line", { x1: `${x1}`, y1: `${y1}`, x2: `${x2}`, y2: `${y2}`, "stroke-width": `${w}`, "stroke-linecap": "round" });
  const paws = (x: number, y: number): SvgNode[] => [
    el("circle", { cx: `${x}`, cy: `${y}`, r: "7" }),
    el("path", { d: `M${x - 8},${y - 6} l-6,-9 M${x - 2},${y - 8} l-3,-10 M${x + 4},${y - 7} l0,-10`, fill: "none", "stroke-width": "2.6" }),
  ];
  const head: SvgNode[] = [
    // mane
    el("circle", { cx: "-46", cy: "-40", r: "7" }),
    el("circle", { cx: "-45", cy: "-52", r: "7" }),
    el("circle", { cx: "-37", cy: "-60", r: "7" }),
    el("circle", { cx: "-26", cy: "-60", r: "7" }),
    el("circle", { cx: "-17", cy: "-53", r: "7" }),
    // head, ear, muzzle with open jaw
    el("circle", { cx: "-33", cy: "-45", r: "11.5" }),
    el("path", { d: "M-27,-55 l4,-8 l5,6 Z" }),
    el("path", { d: "M-43,-49 L-57,-52 L-43,-45 Z" }),
    el("path", { d: "M-43,-43 L-56,-37 L-42,-39 Z" }),
    el("path", { d: "M-45,-45 L-52,-45", fill: "none", "stroke-width": "2.2" }),
    el("circle", { cx: "-31", cy: "-49", r: "1.9", fill: INK, stroke: "none" }),
  ];
  const body: SvgNode[] = [
    // tail sweeping up over the back
    el("path", { d: "M30,40 C52,36 58,20 50,4 C45,-8 50,-20 62,-26", fill: "none", "stroke-width": "6.5" }),
    el("circle", { cx: "64", cy: "-28", r: "6" }),
    // hind legs and haunch
    cap(18, 28, -2, 56, 14), el("ellipse", { cx: "-4", cy: "58", rx: "10", ry: "5.5" }),
    el("ellipse", { cx: "26", cy: "26", rx: "20", ry: "16" }),
    cap(30, 34, 8, 58, 13), el("ellipse", { cx: "6", cy: "60", rx: "10", ry: "5.5" }),
    // body and chest
    el("ellipse", { cx: "2", cy: "4", rx: "30", ry: "16", transform: "rotate(-38 2 4)" }),
    el("circle", { cx: "-24", cy: "-14", r: "13" }),
    // forelegs raised, one above the other
    cap(-22, -10, -38, -30, 11), ...paws(-40, -33),
    cap(-14, -2, -28, -20, 12), ...paws(-30, -23),
    // neck
    cap(-26, -16, -32, -32, 13),
  ];
  return [...body, ...head];
}

function chargeNode(d: Design): SvgNode | null {
  if (d.charge === "none") return null;
  const fill = TINCTURES[d.chargeT].css;
  const s = SIZE_SCALE[d.size];
  const inner: SvgNode[] = (() => {
    switch (d.charge) {
      case "cross": {
        const t = 12, half = 55;
        return [el("path", { d: `M${-t},${-half} H${t} V${-t} H${half} V${t} H${t} V${half} H${-t} V${t} H${-half} V${-t} H${-t} Z` })];
      }
      case "mullet": {
        const pts: string[] = [];
        for (let i = 0; i < 5; i++) {
          const a = (-90 + i * 72) * (Math.PI / 180);
          const b = (-90 + i * 72 + 36) * (Math.PI / 180);
          pts.push(`${n(Math.cos(a) * 56)},${n(Math.sin(a) * 56)}`);
          pts.push(`${n(Math.cos(b) * 22)},${n(Math.sin(b) * 22)}`);
        }
        return [el("polygon", { points: pts.join(" ") })];
      }
      case "crescent": {
        const p1 = { x: -24.1, y: -30.4 }, p2 = { x: 24.1, y: -30.4 };
        const q1 = { x: -19.5, y: -33.9 }, q2 = { x: 19.5, y: -33.9 };
        return [el("path", { d: `M${n(p1.x)},${n(p1.y)} A42,42 0 1,0 ${n(p2.x)},${n(p2.y)} L${n(q2.x)},${n(q2.y)} A34,34 0 1,1 ${n(q1.x)},${n(q1.y)} Z` })];
      }
      case "tower": {
        const shade = "rgba(30,35,64,0.28)";
        return [
          el("path", { d: "M-24,62 V54 H-20 V-8 H-13 V-22 H-4 V-14 H4 V-22 H13 V-8 H20 V54 H24 V62 Z" }),
          el("path", { d: "M-8,62 V46 A8,8 0 0 1 8,46 V62 Z", fill: shade, stroke: "none" }),
          el("rect", { x: "-13", y: "6", width: "5", height: "16", fill: shade, stroke: "none" }),
          el("rect", { x: "8", y: "6", width: "5", height: "16", fill: shade, stroke: "none" }),
        ];
      }
      case "lion":
        return lionNodes();
      default:
        return [];
    }
  })();
  const strokeW = n(2.4 / s);
  return el(
    "g",
    {
      transform: `translate(149,172) scale(${n(s)})`,
      fill,
      stroke: INK,
      "stroke-width": strokeW,
      "stroke-linejoin": "round",
      "data-charge": CHARGES[d.charge].label,
    },
    inner,
  );
}

/* ---------------- Ornaments ---------------- */

function crownNode(cx: number, baseY: number): SvgNode {
  return el(
    "g",
    { transform: `translate(${cx},${baseY})`, fill: "#d9a441", stroke: INK, "stroke-width": "2" },
    [
      el("path", { d: "M-30,0 H30 V10 H-30 Z" }),
      el("path", { d: "M-30,0 L-22,-18 L-14,0 M-12,0 L0,-24 L12,0 M14,0 L22,-18 L30,0" }),
      el("circle", { cx: "-22", cy: "-21", r: "3.4" }),
      el("circle", { cx: "0", cy: "-27", r: "3.4" }),
      el("circle", { cx: "22", cy: "-21", r: "3.4" }),
    ],
  );
}

function laurelNode(shieldBottom: number): SvgNode {
  const leaves: SvgNode[] = [];
  for (const side of [-1, 1]) {
    const x0 = 150 + side * 122, y0 = shieldBottom - 46;
    const x1 = 150 + side * 104, y1 = shieldBottom - 46 - (shieldBottom - 100) * 0.72;
    const xm = 150 + side * 128, ym = shieldBottom - (shieldBottom - 100) * 0.4;
    leaves.push(el("path", { d: `M${n(x0)},${n(y0)} Q${n(xm)},${n(ym)} ${n(x1)},${n(y1)}`, fill: "none", "stroke-width": "3" }));
    const steps = 7;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const bx = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * xm + t * t * x1;
      const by = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * ym + t * t * y1;
      const tx = 2 * (1 - t) * (xm - x0) + 2 * t * (x1 - xm);
      const ty = 2 * (1 - t) * (ym - y0) + 2 * t * (y1 - ym);
      const ang = (Math.atan2(ty, tx) * 180) / Math.PI;
      const off = side * 9;
      leaves.push(el("ellipse", {
        cx: n(bx + off), cy: n(by), rx: "12", ry: "5",
        fill: "#2f7d4f",
        transform: `rotate(${n(ang)} ${n(bx + off)} ${n(by)})`,
      }));
    }
  }
  return el("g", { stroke: INK, "stroke-width": "1.6" }, leaves);
}

function helmParts(fieldCss: string): { mantling: SvgNode; helm: SvgNode } {
  return {
    // mantling, in the field's own tincture, flowing down both sides
    mantling: el("g", { fill: fieldCss, stroke: INK, "stroke-width": "2.2" }, [
      el("path", { d: "M148,16 C118,2 92,10 82,36 C74,58 82,74 70,94 C62,106 52,112 46,124 C58,126 72,120 80,106 C90,90 86,72 94,54 C100,38 122,26 148,32 Z" }),
      el("path", { d: "M152,16 C182,2 208,10 218,36 C226,58 218,74 230,94 C238,106 248,112 254,124 C242,126 228,120 220,106 C210,90 214,72 206,54 C200,38 178,26 152,32 Z" }),
    ]),
    // steel helm
    helm: el("g", { fill: "#9aa3ad", stroke: INK, "stroke-width": "2.2" }, [
      el("path", { d: "M120,48 C120,14 180,14 180,48 L180,54 H120 Z" }),
      el("path", { d: "M120,54 C132,60 168,60 180,54", fill: "none" }),
      el("line", { x1: "128", y1: "38", x2: "172", y2: "38", "stroke-width": "2.4" }),
      el("circle", { cx: "136", cy: "46", r: "1.8", stroke: "none", fill: INK }),
      el("circle", { cx: "150", cy: "46", r: "1.8", stroke: "none", fill: INK }),
      el("circle", { cx: "164", cy: "46", r: "1.8", stroke: "none", fill: INK }),
    ]),
  };
}

function supportersParts(shieldBottom: number): SvgNode[] {
  const ground = shieldBottom + 12;
  const scale = 0.66;
  const one = (x: number, flip: boolean): SvgNode =>
    el(
      "g",
      {
        transform: `translate(${x},${ground - 40}) scale(${flip ? -scale : scale},${scale})`,
        fill: TINCTURES.or.css,
        stroke: INK,
        "stroke-width": n(3 / scale),
        "stroke-linejoin": "round",
      },
      lionNodes(),
    );
  return [
    el("line", { x1: "0", y1: `${ground}`, x2: "440", y2: `${ground}`, stroke: INK, "stroke-width": "2.5" }),
    one(40, false),
    one(260, true),
  ];
}

function scrollNode(motto: string, y: number): SvgNode | null {
  const text = motto.trim();
  if (!text) return null;
  const w = Math.min(264, Math.max(120, text.length * 8.2 + 46));
  const h = 34;
  const fs = w > 210 ? 13.5 : 15.5;
  const tl = text.length * 6.6 * (fs / 15.5);
  const shrink = tl > w - 22;
  const textAttrs: Record<string, string> = {
    x: "150",
    y: `${y + 23}`,
    "text-anchor": "middle",
    "font-family": "Cormorant Garamond, Georgia, serif",
    "font-style": "italic",
    "font-weight": "600",
    "font-size": `${fs}`,
    fill: INK,
  };
  if (shrink) {
    textAttrs.textLength = n(w - 22);
    textAttrs.lengthAdjust = "spacingAndGlyphs";
  }
  return el("g", {}, [
    el("path", { d: `M${n(150 - w / 2)},${y} h${n(w)} a4,4 0 0 1 4,4 v${h - 8} a4,4 0 0 1 -4,4 h${-n(w)} a4,4 0 0 1 -4,-4 v${-(h - 8)} a4,4 0 0 1 4,-4 Z`, fill: "#efe9d6", stroke: INK, "stroke-width": "2.4" }),
    el("path", { d: `M${n(150 - w / 2 + 6)},${y + h} l-8,10 l16,0 Z`, fill: "#d9d2ba", stroke: INK, "stroke-width": "1.8" }),
    el("path", { d: `M${n(150 + w / 2 - 6)},${y + h} l8,10 l-16,0 Z`, fill: "#d9d2ba", stroke: INK, "stroke-width": "1.8" }),
    { tag: "text", attrs: textAttrs, text },
  ]);
}

/* ---------------- The whole crest ---------------- */

export interface CrestSvgOptions { idPrefix?: string; decorative?: boolean }

export function crestNodes(d: Design, opts: CrestSvgOptions = {}): CrestTree {
  const p = opts.idPrefix ?? "crest";
  const shield = SHIELD[d.shape];
  const hasMotto = d.motto.trim().length > 0;
  const height = 352 + (hasMotto ? 48 : 0);
  const wide = d.supporters === "lions";
  const minX = wide ? -70 : 0;
  const width = wide ? 440 : 300;
  const scrollY = shield.bottom + 14;

  const attrs: Record<string, string> = {
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: `${minX} 0 ${width} ${height}`,
    class: "ss-crest",
    role: opts.decorative ? "presentation" : "img",
  };
  if (opts.decorative) attrs["aria-hidden"] = "true";
  else attrs["aria-label"] = crestAriaLabel(d);

  const children: SvgNode[] = [];
  if (!opts.decorative) {
    children.push({ tag: "title", attrs: {}, text: `Coat of arms: ${crestAriaLabel(d)}` });
  }
  children.push(el("defs", {}, [el("clipPath", { id: `${p}-shield` }, [el("path", { d: shield.path })])]));

  // mantling and supporters sit behind the shield
  if (d.helm === "steel") {
    children.push(helmParts(TINCTURES[d.field].css).mantling);
  }
  if (wide) children.push(...supportersParts(shield.bottom));

  // the field
  children.push(el(
    "g",
    { "clip-path": `url(#${p}-shield)` },
    sectionRects(d).map((r) => el("rect", { x: `${r.x}`, y: `${r.y}`, width: `${r.w}`, height: `${r.h}`, fill: r.fill })),
  ));

  // the charge, clipped to the shield
  const charge = chargeNode(d);
  if (charge) {
    children.push(el("g", { "clip-path": `url(#${p}-shield)`, class: tinctureCheck(d).ok ? "" : "violating" }, [charge]));
  }

  // shield outline
  children.push(el("path", { d: shield.path, fill: "none", stroke: INK, "stroke-width": `${LINE_W}` }));

  // ornaments in front
  if (d.ornament === "laurel") children.push(laurelNode(shield.bottom));
  const crownY = shield.top - 6;
  if (d.helm === "steel") children.push(helmParts(TINCTURES[d.field].css).helm);
  if (d.ornament === "crown") children.push(crownNode(150, d.helm === "steel" ? 12 : crownY));

  if (hasMotto) {
    const scroll = scrollNode(d.motto, scrollY);
    if (scroll) children.push(scroll);
  }
  return { attrs, children };
}

export function crestSvg(d: Design, opts: CrestSvgOptions = {}): string {
  const tree = crestNodes(d, opts);
  const attrs = Object.entries(tree.attrs)
    .map(([k, v]) => ` ${k}="${esc(v)}"`)
    .join("");
  return `<svg${attrs}>${serializeNodes(tree.children)}</svg>`;
}
