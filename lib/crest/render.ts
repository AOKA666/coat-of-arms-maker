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

/** A lion rampant, drawn with an explicit mane outline, an open jaw with
 * teeth, four clawed paws and a tufted tail. Everything sits in the local box
 * x -70..70, y -70..70 so the charge keeps its share of the shield. */
function lionNodes(): SvgNode[] {
  const shadow = "rgba(30,35,64,0.18)";
  const light = "rgba(255,255,255,0.22)";
  const detail = (d: string, w = 2.2): SvgNode =>
    el("path", { d, fill: "none", "stroke-width": `${w}`, "stroke-linecap": "round", "stroke-linejoin": "round" });
  const fill = (d: string): SvgNode => el("path", { d });

  /* The tail: a tapering ribbon that leaves the rump, sweeps up behind the
   * hindquarters and curls forward over the back, ending in a tuft. */
  const tail: SvgNode[] = [
    fill(
      "M30,20 C44,16 54,2 52,-12 C51,-22 56,-30 64,-35 C56,-30 50,-23 49,-13 " +
        "C47,1 39,12 28,14 Z",
    ),
    fill("M63,-35 C70,-40 78,-38 80,-31 C74,-34 68,-33 64,-30 Z"),
    fill("M65,-36 C67,-45 74,-49 81,-48 C75,-43 72,-39 70,-32 Z"),
    el("path", {
      d: "M31,18 C43,13 51,1 49,-12 C48,-20 51,-27 56,-31 C52,-22 54,-8 51,2 C48,13 39,20 30,22 Z",
      fill: shadow,
      stroke: "none",
    }),
  ];

  /* The mane: a serrated outline of locks radiating from the head. */
  const mane =
    "M-26,-34 C-33,-37 -37,-45 -33,-51 C-37,-56 -33,-64 -26,-65 C-27,-72 -18,-76 -12,-72 " +
    "C-9,-79 1,-80 6,-75 C11,-80 20,-78 23,-72 C30,-74 36,-68 34,-61 C41,-58 41,-49 35,-45 " +
    "C39,-38 35,-30 28,-28 C30,-21 24,-14 17,-14 C14,-7 5,-6 0,-11 C-6,-5 -15,-8 -17,-14 " +
    "C-24,-12 -30,-19 -28,-25 C-33,-27 -32,-32 -26,-34 Z";
  const head: SvgNode[] = [
    fill(mane),
    // the locks, read as three overlapping tiers
    detail(
      "M-22,-36 C-27,-43 -25,-50 -19,-53 C-14,-58 -6,-59 0,-56 C7,-57 14,-53 16,-47 " +
        "C22,-46 26,-39 22,-33 C26,-27 23,-19 17,-17 C19,-11 13,-5 6,-6 C3,-2 -4,-2 -8,-7 " +
        "C-13,-5 -19,-9 -18,-14 C-24,-15 -28,-21 -25,-26 C-29,-29 -27,-33 -22,-36 Z",
      1.8,
    ),
    // the ear, pricked
    fill("M-18,-52 C-22,-62 -14,-67 -8,-60 C-13,-58 -16,-55 -18,-52 Z"),
    // the face
    fill("M-19,-44 C-12,-50 -2,-50 4,-45 C10,-40 10,-31 4,-27 C-2,-23 -11,-25 -16,-31 C-20,-36 -22,-40 -19,-44 Z"),
    // the muzzle
    fill("M-20,-34 C-27,-33 -30,-27 -25,-23 C-21,-19 -14,-21 -11,-25 L-12,-34 Z"),
    // the open jaw, dropped
    fill("M-22,-24 C-29,-20 -27,-12 -20,-10 C-14,-9 -9,-14 -9,-20 L-11,-26 Z"),
    // the eye and the brow
    el("circle", { cx: "-8", cy: "-39", r: "2.2", fill: INK, stroke: "none" }),
    detail("M-13,-43 C-9,-47 -3,-47 1,-44", 2),
    // the teeth
    detail("M-21,-24 L-19,-18 M-15,-25 L-13,-19 M-10,-25 L-9,-20", 2),
    // the nostril
    el("circle", { cx: "-23", cy: "-30", r: "1.5", fill: INK, stroke: "none" }),
    el("path", { d: "M-18,-26 C-11,-22 -3,-23 3,-28 C0,-22 -7,-18 -15,-20 Z", fill: shadow, stroke: "none" }),
  ];

  /* The body: an S from the shoulders (upper left) through the waist to the
   * haunch (lower right), so the lion twists as it rears. */
  const body: SvgNode[] = [
    // the torso
    fill(
      "M-18,-14 C-26,-6 -27,8 -21,19 C-15,31 0,37 15,35 C30,33 41,22 41,8 " +
        "C41,-4 34,-13 23,-17 C12,-21 -2,-23 -11,-20 C-15,-19 -17,-17 -18,-14 Z",
    ),
    // the shoulder and the neck, rising into the mane
    fill("M-14,-10 C-22,-16 -28,-26 -27,-38 L-12,-40 C-10,-29 -7,-19 -2,-13 Z"),
    // the raised forelegs, two tapering limbs reaching up and to the dexter
    fill("M-22,-4 C-30,-9 -37,-17 -42,-27 C-44,-32 -40,-37 -35,-34 C-29,-30 -24,-21 -18,-13 Z"),
    fill("M-11,0 C-19,-6 -26,-14 -31,-24 C-33,-29 -29,-33 -24,-30 C-19,-26 -14,-18 -8,-10 Z"),
    // the haunch: the great thigh muscle
    fill("M16,8 C28,2 41,7 45,19 C49,30 43,41 32,43 C20,45 9,37 7,26 C6,18 10,11 16,8 Z"),
    // the hind legs, planted
    fill("M24,36 C20,43 17,50 15,57 C14,61 18,63 21,61 C23,53 27,46 31,41 Z"),
    fill("M36,34 C35,42 34,50 34,57 C34,61 38,62 40,59 C41,51 41,43 40,36 Z"),
    // the belly line, separating the near leg from the far one
    detail("M6,26 C10,30 14,33 18,34", 1.8),
  ];

  /* A paw: the pad and the separated claws. */
  const paw = (x: number, y: number, rot: number, s = 1): SvgNode[] => {
    const a = (rot * Math.PI) / 180;
    const out: SvgNode[] = [
      el("ellipse", { cx: `${n(x)}`, cy: `${n(y)}`, rx: `${n(7 * s)}`, ry: `${n(5.6 * s)}`, transform: `rotate(${rot} ${n(x)} ${n(y)})` }),
    ];
    const toes = [-8, -2.6, 2.8, 7.6];
    const d = toes
      .map((t, i) => {
        const len = (9.4 - Math.abs(i - 1.3) * 1.4) * s;
        const tx = x + t * Math.cos(a);
        const ty = y + t * Math.sin(a);
        const nx = tx - Math.sin(a) * len;
        const ny = ty + Math.cos(a) * len;
        return `M${n(tx)},${n(ty)} L${n(nx)},${n(ny)}`;
      })
      .join(" ");
    out.push(el("path", { d, fill: "none", "stroke-width": `${n(2.4 * s)}`, "stroke-linecap": "round" }));
    return out;
  };

  return [
    ...tail,
    ...body,
    ...head,
    ...paw(-42, -31, -38),
    ...paw(-31, -26, -38),
    ...paw(16, 60, 0),
    ...paw(35, 59, 0),
    // the light on the chest
    el("path", { d: "M-20,-2 C-24,8 -21,20 -13,27 C-16,17 -17,7 -16,-3 Z", fill: light, stroke: "none" }),
    // the light on the thigh
    el("path", { d: "M20,12 C28,9 37,12 40,21 C34,15 26,14 20,17 Z", fill: light, stroke: "none" }),
    // the muscle of the thigh
    detail("M17,14 C23,23 23,33 18,39", 1.8),
  ];
}

/** An eagle displayed: two spread wings of layered flight feathers, a fan of
 * tail feathers, a hooked beak with a crest and grasping talons. */
function eagleNodes(): SvgNode[] {
  const shadow = "rgba(30,35,64,0.18)";
  const light = "rgba(255,255,255,0.22)";
  const detail = (d: string, w = 2.2): SvgNode =>
    el("path", { d, fill: "none", "stroke-width": `${w}`, "stroke-linecap": "round", "stroke-linejoin": "round" });

  /** One wing: a closed arm-and-feather silhouette with primaries and coverts. */
  const wing = (side: number): SvgNode[] => {
    const s = side;
    const out: SvgNode[] = [];
    // the upper edge of the wing, shoulder to wrist
    const shoulder = `M${s * 6},-14 C${s * 20},-32 ${s * 40},-46 ${s * 58},-46`;
    // the primaries, each a tapering feather with a notched tip
    const primaries: Array<[number, number, number, number]> = [
      [56, -44, 70, -22],
      [48, -40, 64, -6],
      [40, -34, 56, 8],
      [31, -26, 45, 20],
      [22, -17, 32, 29],
    ];
    // the lower edge of the wing, built back from the shortest primary
    let lower = "";
    for (let i = primaries.length - 1; i >= 0; i--) {
      const [bx, by, tx, ty] = primaries[i];
      const notch = `L${s * (tx - 6)},${ty - 3} L${s * tx},${ty}`;
      lower += ` ${notch} C${s * (tx - 5)},${ty - 12} ${s * (bx + 3)},${by - 2} ${s * bx},${by}`;
    }
    out.push(
      el("path", {
        d: `${shoulder} ${lower} C${s * 14},-24 ${s * 8},-18 ${s * 6},-14 Z`,
      }),
    );
    // the shafts of the primaries
    for (const [bx, by, tx, ty] of primaries) {
      out.push(
        el("path", {
          d: `M${s * bx},${by - 1} C${s * (bx + 3)},${by + 1} ${s * (tx - 4)},${ty - 7} ${s * (tx - 1)},${ty - 3}`,
          fill: "none",
          "stroke-width": "1.8",
        }),
      );
    }
    // the coverts: a row of overlapping scales along the arm
    for (let i = 0; i < 5; i++) {
      const x = s * (13 + i * 8);
      const y = -16 - i * 2.6;
      out.push(
        el("path", {
          d: `M${n(x)},${n(y)} C${n(x + s * 5)},${n(y - 4)} ${n(x + s * 9)},${n(y + 1)} ${n(x + s * 4)},${n(y + 5)} C${n(x + s * 1)},${n(y + 6)} ${n(x - s * 1)},${n(y + 2)} ${n(x)},${n(y)} Z`,
        }),
      );
    }
    // a shadow under the arm, so the wing has depth
    out.push(
      el("path", {
        d: `M${s * 8},-12 C${s * 20},-28 ${s * 38},-40 ${s * 54},-42 C${s * 38},-34 ${s * 22},-22 ${s * 12},-10 Z`,
        fill: shadow,
        stroke: "none",
      }),
    );
    return out;
  };

  return [
    ...wing(-1),
    ...wing(1),
    // the body: a vertical pear shape, narrow at the shoulders
    el("path", { d: "M0,-18 C10,-16 16,-4 16,10 C16,24 9,34 0,38 C-9,34 -16,24 -16,10 C-16,-4 -10,-16 0,-18 Z" }),
    // the tail: a fan of five separate feathers, each notched at its tip
    el("path", { d: "M-12,30 C-16,42 -17,52 -15,58 C-13,54 -12,50 -11,47 C-10,52 -9,55 -8,58 C-6,52 -5,47 -3,44 C-1,51 1,56 2,60 C4,55 5,49 6,44 C8,49 10,54 11,58 C13,53 14,48 14,45 C15,49 16,54 16,58 C18,52 17,41 13,30 Z" }),
    // the shafts of the tail feathers
    detail("M-6,32 C-7,42 -8,50 -9,56", 1.7),
    detail("M-2,32 C-2,42 -1,50 1,56", 1.7),
    detail("M2,32 C3,42 5,50 7,56", 1.7),
    detail("M7,32 C9,41 11,49 12,55", 1.7),
    // the notches between the feathers
    detail("M-11,47 L-8,44 M-3,44 L0,41 M6,44 L9,41", 1.5),
    // the legs, scaly shanks
    detail("M-6,30 L-9,42", 4.4),
    detail("M6,30 L9,42", 4.4),
    detail("M-11,36 L-7,36 M-11,40 L-7,40", 1.8),
    detail("M7,36 L11,36 M7,40 L11,40", 1.8),
    // the talons: three toes of each foot curling round
    detail("M-9,42 C-14,44 -17,48 -16,52 M-9,42 C-10,47 -9,51 -6,53 M-9,42 C-4,44 -3,48 -4,52", 2.4),
    detail("M9,42 C4,44 1,48 2,52 M9,42 C8,47 9,51 12,53 M9,42 C14,44 15,48 14,52", 2.4),
    // the head: small and round, with a crest of three feathers
    el("path", { d: "M-8,-26 C-8,-34 -4,-40 2,-40 C8,-40 11,-34 11,-27 C11,-20 7,-16 1,-16 C-5,-16 -8,-20 -8,-26 Z" }),
    // the crest
    el("path", { d: "M-4,-38 C-7,-48 -1,-52 3,-49 C0,-45 -1,-42 0,-38 Z" }),
    el("path", { d: "M3,-38 C6,-47 13,-49 15,-44 C11,-42 8,-39 7,-36 Z" }),
    // the hooked beak
    el("path", { d: "M9,-27 C18,-28 25,-25 24,-20 C23,-15 16,-13 10,-15 Z" }),
    el("path", { d: "M24,-20 C24,-15 19,-11 13,-12 L12,-18 Z" }),
    // the eye and its brow
    el("circle", { cx: "3", cy: "-28", r: "2.1", fill: INK, stroke: "none" }),
    detail("M0,-32 C4,-33 7,-32 9,-30", 2),
    // a highlight down the breast
    el("path", { d: "M-5,-8 C-8,4 -6,18 0,28 C-4,18 -11,4 -9,-8 Z", fill: light, stroke: "none" }),
    // a shadow under the tail
    el("path", { d: "M-12,30 C-8,38 8,38 12,30 C8,34 -8,34 -12,30 Z", fill: shadow, stroke: "none" }),
  ];
}

/** A stag rampant: slender legs, a forked antler on each side, a long neck and
 * a short tail, with both forelegs raised. */
function stagNodes(): SvgNode[] {
  const shadow = "rgba(30,35,64,0.18)";
  const light = "rgba(255,255,255,0.22)";
  const detail = (d: string, w = 2.2): SvgNode =>
    el("path", { d, fill: "none", "stroke-width": `${w}`, "stroke-linecap": "round", "stroke-linejoin": "round" });

  /** One antler: a main beam with three tines, each forking. */
  const antler = (side: number): SvgNode[] => {
    const s = side;
    const out: SvgNode[] = [];
    const tines: Array<[number, number, number, number]> = [
      [10, -50, 21, -59],
      [18, -60, 30, -65],
      [26, -69, 37, -72],
    ];
    // the beam, rising and curving outward
    out.push(
      el("path", {
        d: `M${s * 3},-40 C${s * 9},-53 ${s * 16},-62 ${s * 23},-68 C${s * 28},-72 ${s * 34},-73 ${s * 38},-70`,
        fill: "none",
        "stroke-width": "4.6",
        "stroke-linecap": "round",
      }),
    );
    for (const [bx, by, tx, ty] of tines) {
      out.push(
        el("path", {
          d: `M${s * bx},${by} C${s * (bx + 4)},${by - 2} ${s * (tx - 4)},${ty + 2} ${s * tx},${ty}`,
          fill: "none",
          "stroke-width": "3.2",
          "stroke-linecap": "round",
        }),
      );
      // the fork at the tine's tip
      out.push(
        el("path", {
          d: `M${s * (tx - 2)},${ty + 1} C${s * (tx + 1)},${ty - 1} ${s * (tx + 3)},${ty - 4} ${s * (tx + 5)},${ty - 8}`,
          fill: "none",
          "stroke-width": "2.2",
          "stroke-linecap": "round",
        }),
      );
    }
    return out;
  };

  return [
    ...antler(-1),
    ...antler(1),
    // the head: a long, narrow muzzle with a rounded skull
    el("path", { d: "M-6,-40 C-11,-36 -15,-29 -14,-22 C-13,-15 -7,-11 0,-11 C7,-11 12,-15 12,-22 C12,-30 6,-38 0,-40 C-2,-41 -4,-41 -6,-40 Z" }),
    // the muzzle's darker nose
    el("path", { d: "M-13,-25 C-18,-22 -19,-16 -15,-13 C-12,-11 -9,-12 -8,-13 L-10,-24 Z" }),
    // the eye and the brow
    el("circle", { cx: "-4", cy: "-32", r: "2", fill: INK, stroke: "none" }),
    detail("M-8,-35 C-5,-38 0,-38 3,-35", 2),
    // the ears, laid back
    el("path", { d: "M-7,-36 C-17,-41 -24,-36 -23,-29 C-19,-28 -12,-31 -7,-32 Z" }),
    el("path", { d: "M7,-36 C17,-41 24,-36 23,-29 C19,-28 12,-31 7,-32 Z" }),
    // the long neck
    el("path", { d: "M-8,-14 C-15,-8 -18,2 -14,11 C-11,19 -2,21 5,16 C11,11 12,1 9,-7 C7,-12 1,-16 -2,-16 C-4,-16 -6,-15 -8,-14 Z" }),
    // the body
    el("path", { d: "M-6,2 C4,-8 26,-10 36,2 C43,10 42,23 35,29 C24,37 5,33 -3,22 C-7,16 -9,8 -6,2 Z" }),
    // the raised forelegs, slender, with a split hoof
    el("path", { d: "M-2,4 C-8,-2 -16,-9 -24,-17 C-27,-20 -24,-25 -21,-23 C-14,-17 -7,-9 1,-2 Z" }),
    detail("M-24,-18 L-30,-22 M-24,-18 L-24,-24", 2.2),
    el("path", { d: "M4,8 C-2,2 -9,-5 -16,-12 C-19,-15 -16,-20 -13,-18 C-7,-12 -1,-5 6,2 Z" }),
    detail("M-16,-13 L-22,-17 M-16,-13 L-16,-19", 2.2),
    // the slender hind legs
    el("path", { d: "M24,24 C20,34 14,44 11,52 C10,56 13,57 15,55 C18,47 24,37 28,30 Z" }),
    detail("M12,53 L7,57 M12,53 L16,57", 2.2),
    el("path", { d: "M33,20 C34,31 34,42 34,52 C34,56 38,57 39,54 C40,43 40,32 38,23 Z" }),
    detail("M35,54 L31,58 M35,54 L38,58", 2.2),
    // the short tail
    el("path", { d: "M37,2 C45,0 49,-6 47,-13 C42,-8 39,-4 35,-2 Z" }),
    // a highlight along the neck and shoulder
    el("path", { d: "M-9,-8 C-13,0 -12,10 -5,15 C-8,6 -8,-2 -6,-9 Z", fill: light, stroke: "none" }),
    // a shadow under the belly
    el("path", { d: "M0,20 C10,28 28,30 38,22 C30,26 12,24 0,17 Z", fill: shadow, stroke: "none" }),
  ];
}

/** A dragon rampant: a long serpentine body, membranous wings on bony frames,
 * clawed limbs, a horned and maned head, a spined back and an arrow tail. */
function dragonNodes(): SvgNode[] {
  const shadow = "rgba(30,35,64,0.18)";
  const light = "rgba(255,255,255,0.22)";
  const detail = (d: string, w = 2.2): SvgNode =>
    el("path", { d, fill: "none", "stroke-width": `${w}`, "stroke-linecap": "round", "stroke-linejoin": "round" });

  /** One wing: a membrane on three bony fingers. */
  const wing = (side: number): SvgNode[] => {
    const s = side;
    return [
      // the membrane
      el("path", {
        d: `M${s * 8},-16 C${s * 20},-42 ${s * 36},-52 ${s * 52},-48 C${s * 50},-40 ${s * 46},-34 ${s * 41},-29 ` +
          `C${s * 45},-22 ${s * 45},-14 ${s * 42},-6 C${s * 33},-14 ${s * 24},-19 ${s * 17},-16 ` +
          `C${s * 15},-10 ${s * 11},-10 ${s * 8},-16 Z`,
      }),
      // the wing bones
      el("path", { d: `M${s * 9},-15 C${s * 22},-38 ${s * 36},-49 ${s * 51},-47`, fill: "none", "stroke-width": "3" }),
      el("path", { d: `M${s * 9},-15 C${s * 24},-24 ${s * 33},-31 ${s * 40},-28`, fill: "none", "stroke-width": "2.4" }),
      el("path", { d: `M${s * 9},-15 C${s * 17},-17 ${s * 25},-19 ${s * 31},-16`, fill: "none", "stroke-width": "2.4" }),
      // the claw at the wrist
      el("path", { d: `M${s * 51},-47 L${s * 59},-52 M${s * 51},-47 L${s * 56},-57`, fill: "none", "stroke-width": "2.2", "stroke-linecap": "round" }),
      // a shadow across the membrane
      el("path", {
        d: `M${s * 9},-15 C${s * 22},-36 ${s * 35},-47 ${s * 49},-46 C${s * 36},-40 ${s * 24},-26 ${s * 13},-12 Z`,
        fill: shadow,
        stroke: "none",
      }),
    ];
  };

  return [
    ...wing(-1),
    ...wing(1),
    // the body: a long curve from the neck down through the haunch to the tail
    el("path", {
      d: "M-14,-16 C-3,-22 13,-20 24,-9 C34,2 36,18 27,28 C18,38 3,40 -7,34 C-16,28 -20,18 -19,7 C-18,-2 -17,-12 -14,-16 Z",
    }),
    // the spined ridge along the back
    el("path", { d: "M-13,-17 l5,-8 l5,7 l6,-9 l5,8 l6,-8 l5,7", fill: "none", "stroke-width": "2.6", "stroke-linecap": "round", "stroke-linejoin": "round" }),
    // the long neck curving up to the head
    el("path", { d: "M-11,-14 C-22,-19 -31,-28 -33,-40 C-34,-49 -28,-55 -21,-55 C-14,-55 -10,-48 -12,-41 C-14,-30 -8,-21 1,-18 Z" }),
    // the head: a horned, maned dragon's head
    el("path", { d: "M-14,-50 C-16,-59 -11,-65 -3,-65 C5,-65 10,-60 11,-53 C12,-46 7,-42 0,-42 C-8,-42 -13,-45 -14,-50 Z" }),
    // the mane along the neck
    el("path", { d: "M-17,-44 l-7,-3 l5,-6 l-8,-2 l6,-6 l-7,-3", fill: "none", "stroke-width": "2.6", "stroke-linecap": "round", "stroke-linejoin": "round" }),
    // the horns
    el("path", { d: "M-9,-62 C-16,-69 -23,-69 -26,-64 C-19,-66 -13,-62 -11,-58 Z" }),
    el("path", { d: "M-3,-63 C-5,-71 0,-76 6,-75 C1,-71 -2,-66 -2,-61 Z" }),
    // the open jaw with teeth
    el("path", { d: "M-14,-50 C-23,-51 -29,-48 -29,-43 C-29,-38 -22,-36 -16,-38 Z" }),
    el("path", { d: "M-17,-38 C-24,-38 -29,-42 -29,-46 L-16,-43 Z" }),
    detail("M-25,-41 L-25,-46 M-19,-39 L-19,-44", 1.9),
    // the eye
    el("circle", { cx: "-8", cy: "-54", r: "2", fill: INK, stroke: "none" }),
    // the raised forelegs with clawed feet
    el("path", { d: "M-10,-10 C-18,-13 -26,-19 -32,-26 C-35,-29 -32,-34 -28,-32 C-21,-26 -15,-20 -8,-15 Z" }),
    detail("M-31,-27 L-40,-30 M-31,-27 L-36,-36 M-31,-27 L-29,-35", 2.3),
    el("path", { d: "M-2,-4 C-10,-8 -18,-14 -24,-21 C-27,-24 -24,-29 -20,-27 C-13,-21 -7,-15 0,-9 Z" }),
    detail("M-23,-22 L-32,-25 M-23,-22 L-28,-31 M-23,-22 L-21,-30", 2.3),
    // the hind legs
    el("path", { d: "M18,28 C15,36 11,44 8,50 C7,54 11,55 13,52 C16,45 20,38 23,33 Z" }),
    detail("M8,51 L1,55 M8,51 L13,56 M8,51 L7,58", 2.3),
    el("path", { d: "M27,22 C28,33 27,44 26,51 C26,55 30,56 31,53 C33,44 33,33 31,25 Z" }),
    detail("M26,52 L20,56 M26,52 L31,57 M26,52 L25,59", 2.3),
    // the tail: a long curl ending in an arrow head
    el("path", { d: "M30,16 C48,18 57,33 52,49 C49,60 39,64 32,59 C39,55 41,46 36,37 C31,28 24,26 17,28", fill: "none", "stroke-width": "5", "stroke-linecap": "round" }),
    el("path", { d: "M31,59 L45,66 L36,51 Z" }),
    // a barb on the tail
    el("path", { d: "M48,27 L57,23 L52,34 Z" }),
    // a highlight along the neck and belly
    el("path", { d: "M-16,-20 C-26,-30 -30,-40 -29,-48 C-33,-38 -28,-26 -20,-18 Z", fill: light, stroke: "none" }),
    el("path", { d: "M-14,4 C-8,14 0,20 10,22 C0,18 -8,10 -13,1 Z", fill: shadow, stroke: "none" }),
  ];
}

/** An anchor, with a ring at the head, a stock, a shank and curved flukes
 * with clear hooks. */
function anchorNodes(): SvgNode[] {
  const shadow = "rgba(30,35,64,0.18)";
  const light = "rgba(255,255,255,0.22)";
  const detail = (d: string, w = 2.2): SvgNode =>
    el("path", { d, fill: "none", "stroke-width": `${w}`, "stroke-linecap": "round", "stroke-linejoin": "round" });
  return [
    // the ring at the head, with a collar and a shackle
    el("circle", { cx: "0", cy: "-58", r: "7.5" }),
    el("circle", { cx: "0", cy: "-58", r: "3.6", fill: "none", "stroke-width": "2" }),
    detail("M-6,-50 C-5,-46 5,-46 6,-50", 2.6),
    // the shank, tapering down to the arms
    el("path", { d: "M-3.6,-47 L-3.6,26 C-3.6,36 3.6,36 3.6,26 L3.6,-47" }),
    detail("M0,-46 L0,26", 1.8),
    // the stock, a cross bar near the head
    el("path", { d: "M-23,-36 C-13,-43 13,-43 23,-36 C15,-30 -15,-30 -23,-36 Z" }),
    detail("M-23,-36 C-13,-43 13,-43 23,-36", 2.4),
    // the arms, sweeping up into hooks
    el("path", { d: "M-3.6,30 C-21,30 -35,41 -35,53 C-35,62 -27,66 -20,61 C-15,57 -16,49 -23,50" }),
    el("path", { d: "M3.6,30 C21,30 35,41 35,53 C35,62 27,66 20,61 C15,57 16,49 23,50" }),
    // the barbs on the hooks
    detail("M-23,50 L-28,43 M23,50 L28,43", 2.2),
    // the flukes: broad triangular blades
    el("path", { d: "M-20,61 C-29,65 -35,61 -35,53 C-31,50 -24,52 -20,57 Z" }),
    el("path", { d: "M20,61 C29,65 35,61 35,53 C31,50 24,52 20,57 Z" }),
    // a highlight down the shank and along the stock
    el("path", { d: "M-2.6,-45 L-2.6,26 C-2.6,30 -1,32 0,32 C-1,30 -1.4,26 -1.4,-45 Z", fill: light, stroke: "none" }),
    el("path", { d: "M-22,-36 C-12,-42 12,-42 22,-36 C12,-34 -12,-34 -22,-36 Z", fill: light, stroke: "none" }),
    // a shadow along the inner side of the arms
    el("path", { d: "M3.6,31 C18,31 30,40 32,50 C27,42 16,35 3.6,34 Z", fill: shadow, stroke: "none" }),
  ];
}

/** A sword palewise: a blade with a central fuller and a highlight, a shaped
 * guard, a wrapped grip and a pommel with a stone. */
function swordNodes(): SvgNode[] {
  const shadow = "rgba(30,35,64,0.18)";
  const light = "rgba(255,255,255,0.22)";
  const detail = (d: string, w = 2.2): SvgNode =>
    el("path", { d, fill: "none", "stroke-width": `${w}`, "stroke-linecap": "round", "stroke-linejoin": "round" });
  return [
    // the blade
    el("path", { d: "M-6,-52 L6,-52 L7.5,-8 L0,2 L-7.5,-8 Z" }),
    // the fuller down the middle of the blade
    detail("M-1.8,-48 L-1.8,-9 L0,-2 L1.8,-9 L1.8,-48", 2),
    // a soft highlight along the blade
    el("path", { d: "M-5,-48 L-6,-10 L-2,-3 L-3.2,-48 Z", fill: light, stroke: "none" }),
    // a shadow on the shadowed half of the blade
    el("path", { d: "M5,-48 L6.6,-9 L1,-2 L3.2,-48 Z", fill: shadow, stroke: "none" }),
    // the guard: a shaped cross bar with quillon knobs
    el("path", { d: "M-21,-2 C-15,-9 15,-9 21,-2 C15,3 -15,3 -21,-2 Z" }),
    el("circle", { cx: "-21", cy: "-2", r: "3.6" }),
    el("circle", { cx: "21", cy: "-2", r: "3.6" }),
    // the grip, wound with a spiral binding
    el("path", { d: "M-4.2,2 L-4.2,26 L4.2,26 L4.2,2 Z" }),
    detail("M-4.2,6 L4.2,10 M-4.2,12 L4.2,16 M-4.2,18 L4.2,22 M4.2,6 L-4.2,10 M4.2,12 L-4.2,16 M4.2,18 L-4.2,22", 1.8),
    // the pommel and its stone
    el("path", { d: "M-6.5,26 L6.5,26 L8.5,34 C8.5,38 4,40 0,40 C-4,40 -8.5,38 -8.5,34 Z" }),
    el("circle", { cx: "0", cy: "32", r: "3.8", fill: "rgba(30,35,64,0.18)", stroke: INK, "stroke-width": "2.2" }),
    // a highlight on the pommel
    el("path", { d: "M-6.5,26 L-4,26 L-4.5,36 C-6.5,36 -7.5,34 -7.5,32 Z", fill: light, stroke: "none" }),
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
