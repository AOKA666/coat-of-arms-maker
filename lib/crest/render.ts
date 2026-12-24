// The crest renderer: builds the whole heraldic achievement from a Design as
// a small node tree. Everything is drawn in code from the model's data —
// shield shapes, partitions, constructive charges, ornaments, helm and
// mantling, the crest above the helm, supporters, and the motto scroll. The
// page renders the tree as real JSX children (no raw HTML anywhere), and the
// exporters serialize the same tree to an SVG string, so what a visitor sees
// and what they download are one drawing. No images are involved, so exports
// keep crisp lines at any size.

import {
  CHARGES,
  CRESTS,
  SIZE_SCALE,
  TINCTURES,
  crestAriaLabel,
  mantlingTincture,
  tinctureCheck,
  type CrestId,
  type Design,
} from "./model";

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
  spanish: { path: "M60,40 H240 V110 C240,215 195,268 150,300 C105,268 60,215 60,110 Z", bottom: 300, top: 40 },
  banner: { path: "M62,30 H238 V250 C238,292 200,312 150,312 C100,312 62,292 62,250 Z", bottom: 312, top: 30 },
};

/** One filled piece of the divided field. Either a rectangle (the old,
 * simple partitions) or a polygon (the divisions that need a diagonal). */
interface FieldPiece { fill: string; shape: "rect" | "poly"; x?: number; y?: number; w?: number; h?: number; points?: string }

/** Field pieces for each partition, generous enough to fill any shape.
 * The diagonal partitions are drawn as polygons and clipped to the shield
 * outline by the caller, so they follow the shape's edge. */
function sectionPieces(d: Design): FieldPiece[] {
  const f = TINCTURES[d.field].css;
  const c = TINCTURES[d.counter].css;
  const rect = (fill: string, x: number, y: number, w: number, h: number): FieldPiece => ({
    fill, shape: "rect", x, y, w, h,
  });
  const poly = (fill: string, points: string): FieldPiece => ({ fill, shape: "poly", points });
  // A generous box around the shield, used as the canvas for the diagonal cuts.
  const L = 20, R = 280, T = 10, B = 330;
  switch (d.partition) {
    case "plain":
      return [rect(f, 40, 20, 220, 300)];
    case "perPale":
      return [rect(f, 40, 20, 110, 300), rect(c, 150, 20, 110, 300)];
    case "perFess":
      return [rect(f, 40, 20, 220, 145), rect(c, 40, 165, 220, 155)];
    case "quarterly":
      return [
        rect(f, 40, 20, 110, 145),
        rect(c, 150, 20, 110, 145),
        rect(c, 40, 165, 110, 155),
        rect(f, 150, 165, 110, 155),
      ];
    case "perBend":
      // A diagonal from the dexter chief to the sinister base.
      return [
        poly(f, `${L},${T} ${R},${T} ${R},${B} ${L},${B}`),
        poly(c, `${R},${T} ${R},${B} ${L},${B}`),
      ];
    case "perChevron":
      // A chevron: chief and base of the field, chevron in the middle.
      return [
        poly(f, `${L},${T} ${R},${T} ${R},${120} ${L},${120}`),
        poly(c, `${L},${120} ${R},${120} ${R},${230} ${L},${230}`),
        poly(f, `${L},${230} ${R},${230} ${R},${B} ${L},${B}`),
      ];
    case "perSaltire":
      // A saltire: chief and base in one tincture, flanks in the other.
      return [
        poly(f, `${L},${T} ${R},${T} ${R},${B} ${L},${B}`),
        poly(c, `${L},${T} ${R},${T} ${L},${B} ${R},${B}`),
      ];
    case "gyronny":
      // Eight wedges radiating from the centre.
      const cx = 150, cy = 170, W = 130, H = 160;
      const pts: string[] = [];
      for (let i = 0; i < 8; i++) {
        const a0 = (-90 + i * 45) * (Math.PI / 180);
        const a1 = (-90 + (i + 1) * 45) * (Math.PI / 180);
        const x0 = cx + Math.cos(a0) * W, y0 = cy + Math.sin(a0) * H;
        const x1 = cx + Math.cos(a1) * W, y1 = cy + Math.sin(a1) * H;
        pts.push(`${n(x0)},${n(y0)} ${n(x1)},${n(y1)}`);
      }
      return pts.map((p, i) => poly(i % 2 === 0 ? f : c, p));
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

/** A stylised eagle displayed, wings spread, built from constructive shapes. */
function eagleNodes(): SvgNode[] {
  const cap = (x1: number, y1: number, x2: number, y2: number, w: number): SvgNode =>
    el("line", { x1: `${x1}`, y1: `${y1}`, x2: `${x2}`, y2: `${y2}`, "stroke-width": `${w}`, "stroke-linecap": "round" });
  const feather = (x: number, y: number, a: number): SvgNode =>
    el("ellipse", { cx: `${x}`, cy: `${y}`, rx: "11", ry: "4.6", transform: `rotate(${a} ${x} ${y})` });
  const wing = (side: number): SvgNode[] => {
    const out: SvgNode[] = [
      // upper edge of the wing
      el("path", {
        d: side < 0
          ? "M-8,-14 C-26,-34 -46,-44 -60,-40 C-54,-28 -44,-16 -30,-6 Z"
          : "M8,-14 C26,-34 46,-44 60,-40 C54,-28 44,-16 30,-6 Z",
      }),
      // flight feathers along the lower edge
      feather(side * 46, -32, side * -34),
      feather(side * 38, -26, side * -40),
      feather(side * 30, -20, side * -46),
      feather(side * 22, -14, side * -52),
      feather(side * 15, -8, side * -58),
    ];
    return out;
  };
  return [
    ...wing(-1),
    ...wing(1),
    // body
    el("ellipse", { cx: "0", cy: "8", rx: "13", ry: "24" }),
    // tail
    el("path", { d: "M-12,28 L-9,46 L0,40 L9,46 L12,28 Z" }),
    // head and beak
    el("circle", { cx: "0", cy: "-20", r: "9" }),
    el("path", { d: "M-4,-22 L-14,-17 L-4,-14 Z" }),
    el("circle", { cx: "-3", cy: "-23", r: "1.6", fill: INK, stroke: "none" }),
    // legs with talons
    cap(-5, 30, -8, 44, 4), cap(5, 30, 8, 44, 4),
    el("path", { d: "M-8,44 l-6,7 M-8,44 l0,8 M-8,44 l6,7", fill: "none", "stroke-width": "2.4" }),
    el("path", { d: "M8,44 l-6,7 M8,44 l0,8 M8,44 l6,7", fill: "none", "stroke-width": "2.4" }),
  ];
}

/** A stag rampant, built from constructive shapes. */
function stagNodes(): SvgNode[] {
  const cap = (x1: number, y1: number, x2: number, y2: number, w: number): SvgNode =>
    el("line", { x1: `${x1}`, y1: `${y1}`, x2: `${x2}`, y2: `${y2}`, "stroke-width": `${w}`, "stroke-linecap": "round" });
  const antler = (side: number): SvgNode[] => {
    const s = side;
    return [
      // main beam
      el("path", { d: `M${s * 5},-44 C${s * 12},-58 ${s * 22},-66 ${s * 30},-72`, fill: "none", "stroke-width": "4.6", "stroke-linecap": "round" }),
      // tines
      el("path", { d: `M${s * 14},-56 l${s * 8},-6`, fill: "none", "stroke-width": "3.4", "stroke-linecap": "round" }),
      el("path", { d: `M${s * 23},-65 l${s * 9},-3`, fill: "none", "stroke-width": "3.4", "stroke-linecap": "round" }),
      el("path", { d: `M${s * 20},-63 l${s * 2},-10`, fill: "none", "stroke-width": "3", "stroke-linecap": "round" }),
    ];
  };
  return [
    ...antler(-1),
    ...antler(1),
    // head and muzzle
    el("circle", { cx: "0", cy: "-34", r: "9" }),
    el("path", { d: "M-4,-30 L-10,-25 L-4,-22 Z" }),
    el("circle", { cx: "-3", cy: "-37", r: "1.6", fill: INK, stroke: "none" }),
    // neck
    cap(-4, -26, -10, -8, 12),
    // body and haunch
    el("ellipse", { cx: "6", cy: "4", rx: "24", ry: "16", transform: "rotate(-20 6 4)" }),
    el("ellipse", { cx: "22", cy: "18", rx: "16", ry: "13" }),
    // raised forelegs
    cap(-6, -8, -24, -24, 9),
    cap(-2, -4, -16, -22, 9),
    // hind legs
    cap(20, 26, 6, 52, 11), cap(26, 24, 22, 52, 10),
    // tail
    el("path", { d: "M28,0 C42,-2 46,-10 42,-18", fill: "none", "stroke-width": "5" }),
  ];
}

/** A dragon rampant, built from constructive shapes. */
function dragonNodes(): SvgNode[] {
  const cap = (x1: number, y1: number, x2: number, y2: number, w: number): SvgNode =>
    el("line", { x1: `${x1}`, y1: `${y1}`, x2: `${x2}`, y2: `${y2}`, "stroke-width": `${w}`, "stroke-linecap": "round" });
  const wing = (side: number): SvgNode => {
    const s = side;
    return el("path", {
      d: `M${s * 10},-16 C${s * 24},-40 ${s * 40},-46 ${s * 50},-38 C${s * 44},-26 ${s * 34},-16 ${s * 22},-6 Z`,
      fill: "none",
      "stroke-width": "3.4",
    });
  };
  return [
    wing(-1), wing(1),
    // body
    el("ellipse", { cx: "4", cy: "6", rx: "24", ry: "17", transform: "rotate(-24 4 6)" }),
    // neck and head
    cap(-8, -6, -20, -26, 12),
    el("ellipse", { cx: "-24", cy: "-30", rx: "10", ry: "7", transform: "rotate(-24 -24 -30)" }),
    el("path", { d: "M-32,-32 L-42,-27 L-31,-24 Z" }),
    el("circle", { cx: "-26", cy: "-32", r: "1.5", fill: INK, stroke: "none" }),
    // horns
    el("path", { d: "M-22,-36 l-4,-9 M-17,-35 l-1,-9", fill: "none", "stroke-width": "2.4" }),
    // raised forelegs with claws
    cap(-10, -2, -30, -18, 8),
    el("path", { d: "M-30,-18 l-6,-4 M-30,-18 l-4,-7", fill: "none", "stroke-width": "2.2" }),
    cap(-6, 0, -22, -14, 8),
    el("path", { d: "M-22,-14 l-6,-4 M-22,-14 l-4,-7", fill: "none", "stroke-width": "2.2" }),
    // hind legs and a spined tail
    cap(20, 20, 8, 46, 10), cap(26, 18, 24, 46, 9),
    el("path", { d: "M28,4 C46,10 52,26 46,40 C42,50 30,52 24,46", fill: "none", "stroke-width": "5" }),
    el("path", { d: "M36,14 l5,-4 M42,26 l6,-1 M44,38 l5,3", fill: "none", "stroke-width": "2.4" }),
  ];
}

/** An anchor, built from constructive shapes. */
function anchorNodes(): SvgNode[] {
  const cap = (x1: number, y1: number, x2: number, y2: number, w: number): SvgNode =>
    el("line", { x1: `${x1}`, y1: `${y1}`, x2: `${x2}`, y2: `${y2}`, "stroke-width": `${w}`, "stroke-linecap": "round" });
  return [
    // shank
    cap(0, -48, 0, 46, 8),
    // stock
    cap(-18, -34, 18, -34, 6),
    // ring
    el("circle", { cx: "0", cy: "-52", r: "8", fill: "none", "stroke-width": "5" }),
    // arms and flukes
    el("path", { d: "M-30,26 C-30,46 -14,56 0,56 C14,56 30,46 30,26", fill: "none", "stroke-width": "7" }),
    el("path", { d: "M-30,26 l-12,-12 l14,4 Z" }),
    el("path", { d: "M30,26 l12,-12 l-14,4 Z" }),
  ];
}

/** A sword palewise, point downward, built from constructive shapes. */
function swordNodes(): SvgNode[] {
  return [
    // blade
    el("path", { d: "M-9,-46 H9 V26 L0,50 L-9,26 Z" }),
    // fuller line
    el("path", { d: "M0,-40 V22", fill: "none", "stroke-width": "2.2", "stroke-opacity": "0.45" }),
    // crossguard
    el("rect", { x: "-30", y: "26", width: "60", height: "9", rx: "3" }),
    // grip
    el("rect", { x: "-6", y: "35", width: "12", height: "22", rx: "3" }),
    // pommel
    el("circle", { cx: "0", cy: "60", r: "7" }),
  ];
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
      case "eagle":
        return eagleNodes();
      case "stag":
        return stagNodes();
      case "dragon":
        return dragonNodes();
      case "anchor":
        return anchorNodes();
      case "sword":
        return swordNodes();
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

/** A mural crown: a walled crown with towers and open gates. */
function muralCrownNode(cx: number, baseY: number): SvgNode {
  const towers: SvgNode[] = [
    el("path", { d: "M-32,0 V-22 H-22 V-30 H-14 V-22 H-4 V-30 H4 V-22 H14 V-30 H22 V-22 H32 V0 Z" }),
  ];
  // The crenellated wall, drawn as the body of the crown.
  towers.push(el("path", { d: "M-34,0 H34 V12 H-34 Z" }));
  // Merlons (the square teeth along the top of the wall).
  for (let i = -3; i <= 3; i++) {
    towers.push(el("rect", { x: `${i * 9 - 3.5}`, y: "-9", width: "7", height: "9" }));
  }
  // Towers with conical roofs.
  towers.push(el("path", { d: "M-24,-22 L-24,-34 L-18,-40 L-12,-34 L-12,-22 Z" }));
  towers.push(el("path", { d: "M12,-22 L12,-34 L18,-40 L24,-34 L24,-22 Z" }));
  // The open gate in the middle.
  towers.push(el("path", { d: "M-9,12 V-2 A9,9 0 0 1 9,-2 V12 Z", fill: "#efe9d6" }));
  return el(
    "g",
    { transform: `translate(${cx},${baseY})`, fill: "#d9a441", stroke: INK, "stroke-width": "2" },
    towers,
  );
}

/** A torse: the twisted roll of cloth worn under a crest. */
function torseNode(cx: number, baseY: number, fill: string): SvgNode {
  const bands: SvgNode[] = [
    el("path", { d: "M-30,0 C-30,-16 -14,-22 0,-22 C14,-22 30,-16 30,0 C30,14 14,20 0,20 C-14,20 -30,14 -30,0 Z" }),
  ];
  for (let i = 0; i < 4; i++) {
    const y = -14 + i * 9;
    bands.push(el("path", { d: `M-28,${y} C-16,${y - 6} 16,${y - 6} 28,${y}`, fill: "none", "stroke-width": "2" }));
  }
  return el("g", { transform: `translate(${cx},${baseY})`, fill, stroke: INK, "stroke-width": "2" }, bands);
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

/* ---------------- The top area: helm, mantling, crest ---------------- */

/** The helm: none, steel, gold, or gold crowned with a small crown. */
function helmNode(kind: Design["helm"], cx: number): SvgNode | null {
  if (kind === "none") return null;
  const metal = kind === "gold" || kind === "crowned" ? "#d9a441" : "#9aa3ad";
  const helm = el("g", { fill: metal, stroke: INK, "stroke-width": "2.2" }, [
    el("path", { d: `M${cx - 30},48 C${cx - 30},14 ${cx + 30},14 ${cx + 30},48 L${cx + 30},54 H${cx - 30} Z` }),
    el("path", { d: `M${cx - 30},54 C${cx - 18},60 ${cx + 18},60 ${cx + 30},54`, fill: "none" }),
    el("line", { x1: `${cx - 22}`, y1: "38", x2: `${cx + 22}`, y2: "38", "stroke-width": "2.4" }),
    el("circle", { cx: `${cx - 14}`, cy: "46", r: "1.8", stroke: "none", fill: INK }),
    el("circle", { cx: `${cx}`, cy: "46", r: "1.8", stroke: "none", fill: INK }),
    el("circle", { cx: `${cx + 14}`, cy: "46", r: "1.8", stroke: "none", fill: INK }),
  ]);
  if (kind !== "crowned") return helm;
  // A crowned helm also wears a small crown above it.
  const crown = el("g", { fill: "#d9a441", stroke: INK, "stroke-width": "1.8" }, [
    el("path", { d: `M${cx - 20},14 H${cx + 20} V21 H${cx - 20} Z` }),
    el("path", { d: `M${cx - 20},14 L${cx - 14},2 L${cx - 8},14 M${cx - 6},14 L${cx},0 L${cx + 6},14 M${cx + 8},14 L${cx + 14},2 L${cx + 20},14` }),
  ]);
  return el("g", {}, [helm, crown]);
}

/** The mantling: cloth flowing down both sides of the helm. */
function mantlingNode(fill: string): SvgNode {
  return el("g", { fill, stroke: INK, "stroke-width": "2.2" }, [
    el("path", { d: "M148,16 C118,2 92,10 82,36 C74,58 82,74 70,94 C62,106 52,112 46,124 C58,126 72,120 80,106 C90,90 86,72 94,54 C100,38 122,26 148,32 Z" }),
    el("path", { d: "M152,16 C182,2 208,10 218,36 C226,58 218,74 230,94 C238,106 248,112 254,124 C242,126 228,120 220,106 C210,90 214,72 206,54 C200,38 178,26 152,32 Z" }),
  ]);
}

/** The crest standing above the helm: a small charge of its own. */
function crestNode(kind: CrestId, cx: number, baseY: number, fill: string): SvgNode | null {
  if (kind === "none") return null;
  const s = 0.44;
  const inner: SvgNode[] = (() => {
    switch (kind) {
      case "lion":
        return lionNodes();
      case "eagle":
        return eagleNodes();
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
      case "cross": {
        const t = 12, half = 55;
        return [el("path", { d: `M${-t},${-half} H${t} V${-t} H${half} V${t} H${t} V${half} H${-t} V${t} H${-half} V${-t} H${-t} Z` })];
      }
      case "crescent": {
        const p1 = { x: -24.1, y: -30.4 }, p2 = { x: 24.1, y: -30.4 };
        const q1 = { x: -19.5, y: -33.9 }, q2 = { x: 19.5, y: -33.9 };
        return [el("path", { d: `M${n(p1.x)},${n(p1.y)} A42,42 0 1,0 ${n(p2.x)},${n(p2.y)} L${n(q2.x)},${n(q2.y)} A34,34 0 1,1 ${n(q1.x)},${n(q1.y)} Z` })];
      }
      default:
        return [];
    }
  })();
  return el(
    "g",
    {
      transform: `translate(${cx},${baseY}) scale(${n(s)})`,
      fill,
      stroke: INK,
      "stroke-width": n(2.4 / s),
      "stroke-linejoin": "round",
      "data-crest": CRESTS.find((c) => c.id === kind)?.label ?? kind,
    },
    inner,
  );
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

  // The top area: mantling behind, then the helm, then the crest above it.
  const hasHelm = d.helm !== "none";
  const mantlingFill = TINCTURES[mantlingTincture(d)].css;
  if (hasHelm) children.push(mantlingNode(mantlingFill));
  if (wide) children.push(...supportersParts(shield.bottom));

  // The field
  const pieces = sectionPieces(d);
  children.push(el(
    "g",
    { "clip-path": `url(#${p}-shield)` },
    pieces.map((pc) =>
      pc.shape === "rect"
        ? el("rect", { x: `${pc.x}`, y: `${pc.y}`, width: `${pc.w}`, height: `${pc.h}`, fill: pc.fill })
        : el("polygon", { points: `${pc.points}`, fill: pc.fill }),
    ),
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
  if (d.ornament === "crown") children.push(crownNode(150, hasHelm ? 12 : crownY));
  if (d.ornament === "mural") children.push(muralCrownNode(150, hasHelm ? 12 : crownY));

  // the helm and the crest above it
  const helm = helmNode(d.helm, 150);
  if (helm) children.push(helm);
  if (d.ornament === "torse") {
    // The torse sits between the helm and the crest.
    children.push(torseNode(150, hasHelm ? 10 : crownY, mantlingFill));
  }
  const crest = crestNode(d.crest, 150, hasHelm ? -34 : crownY - 30, TINCTURES[d.crestT].css);
  if (crest) children.push(crest);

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
