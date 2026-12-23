// The heraldry model: tinctures, charges, partitions, presets, the blazon
// grammar, the rule of tincture, and the seeded generator. Pure data and pure
// functions — no DOM — so the server can use it (aria labels, swatch tiles)
// and the client renderer builds on it.

export type TinctureId = "or" | "argent" | "gules" | "azure" | "sable" | "vert" | "purpure";
export type TinctureKind = "metal" | "colour";
export interface Tincture { id: TinctureId; name: string; css: string; kind: TinctureKind; note: string }

export const TINCTURES: Record<TinctureId, Tincture> = {
  or: { id: "or", name: "Or", css: "#d9a441", kind: "metal", note: "gold" },
  argent: { id: "argent", name: "Argent", css: "#f2efe6", kind: "metal", note: "silver or white" },
  gules: { id: "gules", name: "Gules", css: "#b6342c", kind: "colour", note: "red" },
  azure: { id: "azure", name: "Azure", css: "#2c56a4", kind: "colour", note: "blue" },
  sable: { id: "sable", name: "Sable", css: "#23212a", kind: "colour", note: "black" },
  vert: { id: "vert", name: "Vert", css: "#2f7d4f", kind: "colour", note: "green" },
  purpure: { id: "purpure", name: "Purpure", css: "#7d4a9e", kind: "colour", note: "purple" },
};

/** Select order follows the approved comp: Or, Argent, Gules, Azure, Sable, Vert. */
export const TINCTURE_IDS: TinctureId[] = ["or", "argent", "gules", "azure", "sable", "vert", "purpure"];

export type Partition = "plain" | "perPale" | "perFess" | "quarterly";
export const PARTITIONS: { id: Partition; label: string }[] = [
  { id: "plain", label: "Plain" },
  { id: "perPale", label: "Per pale" },
  { id: "perFess", label: "Per fess" },
  { id: "quarterly", label: "Quarterly" },
];

export type ShieldShape = "heater" | "french" | "round" | "lozenge";
export const SHAPES: { id: ShieldShape; label: string }[] = [
  { id: "heater", label: "Heater shield" },
  { id: "french", label: "French (square) shield" },
  { id: "round", label: "Round shield" },
  { id: "lozenge", label: "Lozenge shield" },
];

export type ChargeId = "none" | "lion" | "cross" | "mullet" | "crescent" | "tower";
export type ChargeSize = "small" | "medium" | "large";
export type Ornament = "none" | "crown" | "laurel";
export type Helm = "none" | "steel";
export type Supporters = "none" | "lions";

export interface Design {
  shape: ShieldShape;
  partition: Partition;
  field: TinctureId;
  counter: TinctureId;
  charge: ChargeId;
  chargeT: TinctureId;
  size: ChargeSize;
  ornament: Ornament;
  helm: Helm;
  supporters: Supporters;
  motto: string;
}

export interface Charge { id: ChargeId; label: string; blazon: string }

export const CHARGES: Record<ChargeId, Charge> = {
  none: { id: "none", label: "None", blazon: "" },
  lion: { id: "lion", label: "Lion rampant", blazon: "a lion rampant" },
  cross: { id: "cross", label: "Cross", blazon: "a cross" },
  mullet: { id: "mullet", label: "Star (mullet)", blazon: "a mullet" },
  crescent: { id: "crescent", label: "Crescent", blazon: "a crescent" },
  tower: { id: "tower", label: "Tower", blazon: "a tower" },
};

export const CHARGE_IDS: ChargeId[] = ["none", "lion", "cross", "mullet", "crescent", "tower"];
export const SIZE_SCALE: Record<ChargeSize, number> = { small: 0.78, medium: 1, large: 1.2 };

/** The arms every visitor meets first: the studio's own founder's example —
 * a complete achievement (helm, mantling, motto) that passes the rule of
 * tincture, so the opening state is already a finished, downloadable design. */
export const DEFAULT_DESIGN: Design = {
  shape: "heater",
  partition: "perPale",
  field: "azure",
  counter: "or",
  charge: "lion",
  chargeT: "or",
  size: "medium",
  ornament: "none",
  helm: "steel",
  supporters: "none",
  motto: "FORTIS ET FIDELIS",
};

export function sameDesign(a: Design, b: Design): boolean {
  return (
    a.shape === b.shape && a.partition === b.partition && a.field === b.field &&
    a.counter === b.counter && a.charge === b.charge && a.chargeT === b.chargeT &&
    a.size === b.size && a.ornament === b.ornament && a.helm === b.helm &&
    a.supporters === b.supporters && a.motto === b.motto
  );
}

/* ---------------- Blazon ---------------- */

export interface BlazonSegment { text: string; term?: string }

const PARTITION_TERM: Record<Partition, { head: (f: string, c: string) => string; term: string | null }> = {
  plain: { head: (f) => f, term: null },
  perPale: { head: (f, c) => `Per pale ${f} and ${c}`, term: "Per pale" },
  perFess: { head: (f, c) => `Per fess ${f} and ${c}`, term: "Per fess" },
  quarterly: { head: (f, c) => `Quarterly ${f} and ${c}`, term: "Quarterly" },
};

/** The formal blazon of the shield, as one line. The motto is not part of the
 * blazon proper — it is written on the scroll — so the text never names it. */
export function blazon(d: Design): string {
  const f = TINCTURES[d.field].name;
  const c = TINCTURES[d.counter].name;
  const parts: string[] = [PARTITION_TERM[d.partition].head(f, c)];
  if (d.charge !== "none") parts.push(`${CHARGES[d.charge].blazon} ${TINCTURES[d.chargeT].name}`);
  if (d.ornament === "crown") parts.push("surmounted by an ancient crown");
  if (d.ornament === "laurel") parts.push("within a wreath of laurel");
  if (d.supporters === "lions") parts.push("supported by two lions Or");
  let s = parts.join(", ") + ".";
  if (d.helm === "steel") s += " Above the shield a steel helm with mantling.";
  return s;
}

/** The blazon split for display: heraldic terms carry their plain meaning. */
export function blazonSegments(d: Design): BlazonSegment[] {
  const out: BlazonSegment[] = [];
  const push = (text: string, term?: string) => out.push({ text, term });
  const pt = PARTITION_TERM[d.partition];
  const f = TINCTURES[d.field].name;
  const c = TINCTURES[d.counter].name;
  if (pt.term) {
    push(pt.term, pt.term);
    push(` ${f} and `, f);
    push(c, c);
  } else {
    push(f, f);
  }
  if (d.charge !== "none") {
    push(", ");
    const phrase = CHARGES[d.charge].blazon;
    if (d.charge === "lion") push("a lion ", phrase.replace("a ", ""));
    else push(phrase, CHARGES[d.charge].label);
    push(" ");
    push(TINCTURES[d.chargeT].name, TINCTURES[d.chargeT].name);
  }
  if (d.ornament === "crown") push(", surmounted by an ancient crown", "crown");
  if (d.ornament === "laurel") push(", within a wreath of laurel", "laurel");
  if (d.supporters === "lions") push(", supported by two lions Or", "supporters");
  push(".");
  if (d.helm === "steel") push(" Above the shield a steel helm with mantling.", "mantling");
  return out;
}

/** Plain-English meanings for every heraldic term the blazon can use. */
export const GLOSSARY: Record<string, string> = {
  "Per pale": "split down the middle into a left half and a right half",
  "Per fess": "split across the middle into a top half and a bottom half",
  Quarterly: "split into four quarters, alternating the two tinctures",
  Or: "gold — one of the two heraldic metals",
  Argent: "silver or white — the other metal",
  Gules: "red",
  Azure: "blue",
  Sable: "black",
  Vert: "green",
  Purpure: "purple — the rarest of the heraldic colours",
  "lion rampant": "a lion rearing up on one hind leg, claws raised",
  cross: "an upright with a crossbar, the simplest of all charges",
  mullet: "a star of five straight points, once a mark of a third son",
  crescent: "a half-moon with the horns upward",
  tower: "a single solid tower with battlements, a mark of watchfulness",
  crown: "an ancient crown set above the shield",
  laurel: "two green laurel branches, an honour worn for achievement",
  supporters: "figures standing on either side of the shield, holding it up",
  mantling: "the flowing cloth that hangs from the helm behind the shield",
};

/** Which terms appear in this design's blazon, in reading order. */
export function usedTerms(d: Design): string[] {
  const terms: string[] = [];
  const pt = PARTITION_TERM[d.partition];
  if (pt.term) terms.push(pt.term);
  terms.push(TINCTURES[d.field].name);
  if (d.partition !== "plain") terms.push(TINCTURES[d.counter].name);
  if (d.charge !== "none") {
    if (d.charge === "lion") terms.push("lion rampant");
    else terms.push(CHARGES[d.charge].label.toLowerCase());
    terms.push(TINCTURES[d.chargeT].name);
  }
  if (d.ornament === "crown") terms.push("crown");
  if (d.ornament === "laurel") terms.push("laurel");
  if (d.supporters === "lions") terms.push("supporters");
  if (d.helm === "steel") terms.push("mantling");
  return terms.filter((t, i, a) => GLOSSARY[t] && a.indexOf(t) === i);
}

/* ---------------- Rule of tincture ---------------- */

export interface TinctureVerdict { ok: boolean; reason: string; fix: { chargeT: TinctureId } | null }

/** The section of the field that sits behind the charge's centre. */
function sectionBehindCharge(d: Design): TinctureId {
  // The charge is drawn just under the visual centre of the shield.
  const cx = 149; // a hair left of centre, where the charge sits
  const cy = 170;
  if (d.partition === "perPale") return cx < 150 ? d.field : d.counter;
  if (d.partition === "perFess") return cy < 165 ? d.field : d.counter;
  if (d.partition === "quarterly") {
    if (cx < 150 && cy < 165) return d.field;
    if (cx >= 150 && cy < 165) return d.counter;
    if (cx < 150) return d.counter;
    return d.field;
  }
  return d.field;
}

/** The rule of tincture: metal on colour and colour on metal. */
export function tinctureCheck(d: Design): TinctureVerdict {
  if (d.charge === "none") return { ok: true, reason: "", fix: null };
  const behind = sectionBehindCharge(d);
  const ck = TINCTURES[d.chargeT].kind;
  const bk = TINCTURES[behind].kind;
  if (ck !== bk) return { ok: true, reason: "", fix: null };
  const kindName = ck === "metal" ? "a metal charge on a metal field" : "a colour charge on a colour field";
  const opposite = TINCTURE_IDS.filter((id) => TINCTURES[id].kind !== ck);
  const otherSection =
    d.partition === "perPale" ? (150 - 1 < 150 ? d.counter : d.field)
    : d.partition === "perFess" ? d.field
    : d.partition === "quarterly" ? d.counter
    : d.field;
  const bothFine = opposite.find((id) => TINCTURES[id].kind !== TINCTURES[otherSection].kind);
  return { ok: false, reason: kindName, fix: { chargeT: bothFine ?? opposite[0] } };
}

/* ---------------- Seeded generator ---------------- */

function xmur3(str: string): () => number {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  };
}

function mulberry32(a: number): () => number {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newSeed(): string {
  const bytes = new Uint8Array(4);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) crypto.getRandomValues(bytes);
  else for (let i = 0; i < 4; i++) bytes[i] = Math.floor(Math.random() * 256);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

const MOTTOS = [
  "FORTIS ET FIDELIS", "SEMPER FIDELIS", "AUDACES FORTUNA IUVAT",
  "PER ASPERA AD ASTRA", "VIGILANTIA ET COSTANS", "DEO DUCE",
  "FIDE ET AMORE", "NIHIL SINE LABORE",
];

/** Deterministic design from a seed — the same seed always draws the same arms. */
export function designFromSeed(seed: string): Design {
  const rng = mulberry32(xmur3(seed)());
  const pick = <T,>(arr: T[]): T => arr[Math.floor(rng() * arr.length)];
  const pr = rng();
  const partition: Partition = pr < 0.45 ? "plain" : pr < 0.65 ? "perPale" : pr < 0.85 ? "perFess" : "quarterly";
  const field = pick(TINCTURE_IDS);
  let counter = pick(TINCTURE_IDS);
  if (counter === field) counter = TINCTURE_IDS[(TINCTURE_IDS.indexOf(field) + 2) % TINCTURE_IDS.length];
  const charge = rng() < 0.12 ? "none" : pick(["lion", "cross", "mullet", "crescent", "tower"] as ChargeId[]);
  let chargeT: TinctureId;
  if (charge === "none") {
    chargeT = field;
  } else if (rng() < 0.85) {
    const opposite = TINCTURE_IDS.filter((id) => TINCTURES[id].kind !== TINCTURES[field].kind);
    chargeT = pick(opposite);
  } else {
    chargeT = pick(TINCTURE_IDS);
  }
  const size: ChargeSize = rng() < 0.2 ? "small" : rng() < 0.85 ? "medium" : "large";
  const ornament: Ornament = rng() < 0.3 ? pick(["crown", "laurel"] as Ornament[]) : "none";
  const helm: Helm = rng() < 0.4 ? "steel" : "none";
  const supporters: Supporters = rng() < 0.18 ? "lions" : "none";
  const motto = rng() < 0.6 ? pick(MOTTOS) : "";
  return { shape: pick(SHAPES).id, partition, field, counter, charge, chargeT, size, ornament, helm, supporters, motto };
}

/* ---------------- Starter presets ---------------- */

export interface Preset { id: string; name: string; design: Design }

const p = (over: Partial<Design>): Design => ({ ...DEFAULT_DESIGN, ...over });

/** Ten starter arms, all drawn by this site's own renderer. */
export const PRESETS: Preset[] = [
  { id: "founders", name: "The Founder's Arms", design: p({ partition: "perPale", field: "azure", counter: "or", charge: "lion", chargeT: "or", helm: "steel", motto: "FORTIS ET FIDELIS" }) },
  { id: "scholars", name: "The Scholar's Arms", design: p({ partition: "quarterly", field: "vert", counter: "or", charge: "none", ornament: "laurel" }) },
  { id: "pilgrims", name: "The Pilgrim's Mark", design: p({ field: "or", charge: "crescent", chargeT: "sable" }) },
  { id: "watchmans", name: "The Watchman's Arms", design: p({ shape: "french", partition: "perFess", field: "argent", counter: "gules", charge: "tower", chargeT: "or" }) },
  { id: "mariners", name: "The Mariner's Arms", design: p({ shape: "round", field: "azure", charge: "crescent", chargeT: "argent" }) },
  { id: "rangers", name: "The Ranger's Arms", design: p({ field: "vert", charge: "mullet", chargeT: "or" }) },
  { id: "crusaders", name: "The Crusader's Arms", design: p({ shape: "french", field: "gules", charge: "cross", chargeT: "argent" }) },
  { id: "harbors", name: "The Harbour Arms", design: p({ shape: "round", field: "sable", charge: "mullet", chargeT: "argent" }) },
  { id: "twinlions", name: "The Twin Lions", design: p({ partition: "perPale", field: "gules", counter: "vert", charge: "lion", chargeT: "or", helm: "steel", supporters: "lions", motto: "AUDACES FORTUNA IUVAT" }) },
  { id: "harvest", name: "The Harvest Arms", design: p({ shape: "lozenge", partition: "quarterly", field: "azure", counter: "argent", charge: "crescent", chargeT: "or" }) },
];

export function crestAriaLabel(d: Design): string {
  const shape = SHAPES.find((s) => s.id === d.shape)?.label ?? "Shield";
  const motto = d.motto.trim();
  const scroll = motto ? `; on the scroll: "${motto.toUpperCase()}"` : "";
  return `${shape}, ${blazon(d)}${scroll}`;
}
