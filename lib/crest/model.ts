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
  sable: { id: "sable", name: "Sable", css: "#26262b", kind: "colour", note: "black" },
  vert: { id: "vert", name: "Vert", css: "#2f6b46", kind: "colour", note: "green" },
  purpure: { id: "purpure", name: "Purpure", css: "#6a3b7c", kind: "colour", note: "purple" },
};

export const TINCTURE_IDS: TinctureId[] = ["or", "argent", "gules", "azure", "sable", "vert", "purpure"];

/* ---------------- Shield shapes ---------------- */

export type ShieldShape = "heater" | "french" | "round" | "lozenge" | "spanish" | "banner";

export interface ShapeOption { id: ShieldShape; label: string }

export const SHAPES: ShapeOption[] = [
  { id: "heater", label: "Heater shield" },
  { id: "french", label: "French (square) shield" },
  { id: "round", label: "Round shield" },
  { id: "lozenge", label: "Lozenge shield" },
  { id: "spanish", label: "Spanish shield" },
  { id: "banner", label: "Banner (flag) shield" },
];

/* ---------------- Partitions ---------------- */

export type Partition = "plain" | "perPale" | "perFess" | "quarterly" | "perBend" | "perChevron" | "perSaltire" | "gyronny";

export interface PartitionOption { id: Partition; label: string }

export const PARTITIONS: PartitionOption[] = [
  { id: "plain", label: "Plain" },
  { id: "perPale", label: "Per pale" },
  { id: "perFess", label: "Per fess" },
  { id: "quarterly", label: "Quarterly" },
  { id: "perBend", label: "Per bend" },
  { id: "perChevron", label: "Per chevron" },
  { id: "perSaltire", label: "Per saltire" },
  { id: "gyronny", label: "Gyronny" },
];

/* ---------------- Charges ---------------- */

export type ChargeId = "none" | "lion" | "cross" | "mullet" | "crescent" | "tower" | "eagle" | "stag" | "dragon" | "anchor" | "sword";

export interface ChargeOption { id: ChargeId; label: string; blazon: string }

export const CHARGES: Record<ChargeId, ChargeOption> = {
  none: { id: "none", label: "None", blazon: "" },
  lion: { id: "lion", label: "Lion rampant", blazon: "a lion rampant" },
  cross: { id: "cross", label: "Cross", blazon: "a cross" },
  mullet: { id: "mullet", label: "Star (mullet)", blazon: "a mullet" },
  crescent: { id: "crescent", label: "Crescent", blazon: "a crescent" },
  tower: { id: "tower", label: "Tower", blazon: "a tower" },
  eagle: { id: "eagle", label: "Eagle displayed", blazon: "an eagle displayed" },
  stag: { id: "stag", label: "Stag rampant", blazon: "a stag rampant" },
  dragon: { id: "dragon", label: "Dragon rampant", blazon: "a dragon rampant" },
  anchor: { id: "anchor", label: "Anchor", blazon: "an anchor" },
  sword: { id: "sword", label: "Sword palewise", blazon: "a sword palewise" },
};

export const CHARGE_IDS: ChargeId[] = ["none", "lion", "cross", "mullet", "crescent", "tower", "eagle", "stag", "dragon", "anchor", "sword"];

/* ---------------- Ornaments, helm, top area ---------------- */

export type Ornament = "none" | "crown" | "laurel" | "mural" | "torse";

export type Helm = "none" | "steel" | "gold" | "crowned";

/** The crest that may stand above the helm. */
export type CrestId = "none" | "lion" | "eagle" | "mullet" | "cross" | "crescent";

export interface CrestOption { id: CrestId; label: string }

export const CRESTS: CrestOption[] = [
  { id: "none", label: "None" },
  { id: "lion", label: "Lion rampant" },
  { id: "eagle", label: "Eagle displayed" },
  { id: "mullet", label: "Star (mullet)" },
  { id: "cross", label: "Cross" },
  { id: "crescent", label: "Crescent" },
];

export const CREST_IDS: CrestId[] = ["none", "lion", "eagle", "mullet", "cross", "crescent"];

/** The mantling's colour: either of the shield's own tinctures, or one of its own. */
export type MantlingId = "field" | "counter" | TinctureId;

export const MANTLING_IDS: MantlingId[] = ["field", "counter", ...TINCTURE_IDS];

/* ---------------- The design ---------------- */

export type ChargeSize = "small" | "medium" | "large";
export const SIZE_SCALE: Record<ChargeSize, number> = { small: 0.78, medium: 1, large: 1.2 };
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
  mantling: MantlingId;
  crest: CrestId;
  crestT: TinctureId;
  supporters: Supporters;
  motto: string;
}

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
  mantling: "counter",
  crest: "none",
  crestT: "or",
  supporters: "none",
  motto: "FORTIS ET FIDELIS",
};

/** The two designs are the same when every field matches. */
export function sameDesign(a: Design, b: Design): boolean {
  return (
    a.shape === b.shape &&
    a.partition === b.partition &&
    a.field === b.field &&
    a.counter === b.counter &&
    a.charge === b.charge &&
    a.chargeT === b.chargeT &&
    a.size === b.size &&
    a.ornament === b.ornament &&
    a.helm === b.helm &&
    a.mantling === b.mantling &&
    a.crest === b.crest &&
    a.crestT === b.crestT &&
    a.supporters === b.supporters &&
    a.motto === b.motto
  );
}

/** The tincture the mantling is drawn in. */
export function mantlingTincture(d: Design): TinctureId {
  if (d.mantling === "field") return d.field;
  if (d.mantling === "counter") return d.counter;
  return d.mantling;
}

/* ---------------- Blazon ---------------- */

export interface BlazonSegment { text: string; term?: string }

const PARTITION_TERM: Record<Partition, { head: (f: string, c: string) => string; term: string | null }> = {
  plain: { head: (f) => f, term: null },
  perPale: { head: (f, c) => `Per pale ${f} and ${c}`, term: "Per pale" },
  perFess: { head: (f, c) => `Per fess ${f} and ${c}`, term: "Per fess" },
  quarterly: { head: (f, c) => `Quarterly ${f} and ${c}`, term: "Quarterly" },
  perBend: { head: (f, c) => `Per bend ${f} and ${c}`, term: "Per bend" },
  perChevron: { head: (f, c) => `Per chevron ${f} and ${c}`, term: "Per chevron" },
  perSaltire: { head: (f, c) => `Per saltire ${f} and ${c}`, term: "Per saltire" },
  gyronny: { head: (f, c) => `Gyronny ${f} and ${c}`, term: "Gyronny" },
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
  if (d.ornament === "mural") parts.push("surmounted by a mural crown");
  if (d.ornament === "torse") parts.push("encircled by a wreath of the colours");
  if (d.supporters === "lions") parts.push("supported by two lions Or");
  let s = parts.join(", ") + ".";
  const top = topAreaBlazon(d);
  if (top) s += ` ${top}`;
  return s;
}

/** The sentence that describes what stands above the shield. */
function topAreaBlazon(d: Design): string {
  const bits: string[] = [];
  if (d.helm === "steel") bits.push("Above the shield a steel helm with mantling");
  else if (d.helm === "gold") bits.push("Above the shield a gold helm with mantling");
  else if (d.helm === "crowned") bits.push("Above the shield a gold helm crowned and with mantling");
  if (d.crest !== "none") bits.push(`issuing ${CREST_LABEL[d.crest]} ${TINCTURES[d.crestT].name}`);
  if (!bits.length) return "";
  return bits.join(", ") + ".";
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
  if (d.ornament === "mural") push(", surmounted by a mural crown", "mural crown");
  if (d.ornament === "torse") push(", encircled by a wreath of the colours", "torse");
  if (d.supporters === "lions") push(", supported by two lions Or", "supporters");
  push(".");
  if (d.helm !== "none") {
    push(" Above the shield ");
    if (d.helm === "steel") push("a steel helm with mantling", "mantling");
    else if (d.helm === "gold") push("a gold helm with mantling", "mantling");
    else push("a gold helm crowned and with mantling", "mantling");
  }
  if (d.crest !== "none") {
    push(" issuing ");
    push(CREST_LABEL[d.crest], CREST_LABEL[d.crest]);
    push(" ");
    push(TINCTURES[d.crestT].name, TINCTURES[d.crestT].name);
  }
  if (d.helm !== "none" || d.crest !== "none") push(".");
  return out;
}

/** The label a crest above the helm is written with in the blazon. */
const CREST_LABEL: Record<CrestId, string> = {
  none: "",
  lion: "a lion rampant",
  eagle: "an eagle displayed",
  mullet: "a mullet",
  cross: "a cross",
  crescent: "a crescent",
};

/** Plain-English meanings for every heraldic term the blazon can use. */
export const GLOSSARY: Record<string, string> = {
  "Per pale": "split down the middle into a left half and a right half",
  "Per fess": "split across the middle into a top half and a bottom half",
  Quarterly: "split into four quarters, alternating the two tinctures",
  "Per bend": "split on a diagonal from the top left corner to the bottom right",
  "Per chevron": "split by a chevron, a pointed band like an upside-down V",
  "Per saltire": "split by a saltire, the diagonal cross of St Andrew",
  Gyronny: "split into eight wedge-shaped sections around a central point",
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
  "eagle displayed": "an eagle with both wings spread out flat",
  "stag rampant": "a stag rearing up on its hind legs, antlers raised",
  "dragon rampant": "a dragon rearing up on its hind legs, wings open",
  anchor: "an anchor with its flukes and cable, a mark of hope at sea",
  sword: "a sword standing on its point, blade upright",
  crown: "an ancient crown set above the shield",
  laurel: "two green laurel branches, an honour worn for achievement",
  "mural crown": "a crown of tower battlements, worn by a city",
  torse: "a twisted wreath of the two colours, worn on a helm",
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
    else if (d.charge === "eagle") terms.push("eagle displayed");
    else if (d.charge === "stag") terms.push("stag rampant");
    else if (d.charge === "dragon") terms.push("dragon rampant");
    else terms.push(CHARGES[d.charge].label.toLowerCase());
    terms.push(TINCTURES[d.chargeT].name);
  }
  if (d.ornament === "crown") terms.push("crown");
  if (d.ornament === "laurel") terms.push("laurel");
  if (d.ornament === "mural") terms.push("mural crown");
  if (d.ornament === "torse") terms.push("torse");
  if (d.supporters === "lions") terms.push("supporters");
  if (d.helm !== "none") terms.push("mantling");
  if (d.crest !== "none") {
    terms.push(CREST_LABEL[d.crest]);
    terms.push(TINCTURES[d.crestT].name);
  }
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
  if (d.partition === "perBend") {
    // The dividing line runs from the top left to the bottom right corner.
    return cx < 150 - (cy - 60) * 0.7 ? d.field : d.counter;
  }
  if (d.partition === "perChevron") {
    // The chevron's apex is at the top; the point of the field is the upper wedge.
    return cy < 165 - Math.abs(cx - 150) * 0.8 ? d.field : d.counter;
  }
  if (d.partition === "perSaltire") {
    // Two diagonal bands cross; the charge sits on the left arm of the saltire.
    return Math.abs(cx - 150) < Math.abs(cy - 165) * 0.9 ? d.field : d.counter;
  }
  if (d.partition === "gyronny") {
    // Eight wedges meet at the centre; the charge sits on the upper-left wedge.
    return cy < 165 ? d.field : d.counter;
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
    : d.partition === "perBend" ? d.counter
    : d.partition === "perChevron" ? d.counter
    : d.partition === "perSaltire" ? d.counter
    : d.partition === "gyronny" ? d.counter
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
  const partition: Partition =
    pr < 0.34 ? "plain"
    : pr < 0.48 ? "perPale"
    : pr < 0.60 ? "perFess"
    : pr < 0.70 ? "quarterly"
    : pr < 0.79 ? "perBend"
    : pr < 0.87 ? "perChevron"
    : pr < 0.94 ? "perSaltire"
    : "gyronny";
  const field = pick(TINCTURE_IDS);
  let counter = pick(TINCTURE_IDS);
  if (counter === field) counter = TINCTURE_IDS[(TINCTURE_IDS.indexOf(field) + 2) % TINCTURE_IDS.length];
  const charge = rng() < 0.12 ? "none" : pick(["lion", "cross", "mullet", "crescent", "tower", "eagle", "stag", "dragon", "anchor", "sword"] as ChargeId[]);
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
  const ornament: Ornament = rng() < 0.34 ? pick(["crown", "laurel", "mural", "torse"] as Ornament[]) : "none";
  const helm: Helm = rng() < 0.24 ? "none" : rng() < 0.55 ? "steel" : rng() < 0.85 ? "gold" : "crowned";
  const mantling: MantlingId = rng() < 0.4 ? "field" : rng() < 0.7 ? "counter" : pick(TINCTURE_IDS);
  const crest: CrestId = rng() < 0.55 ? "none" : pick(["lion", "eagle", "mullet", "cross", "crescent"] as CrestId[]);
  const crestT: TinctureId = pick(TINCTURE_IDS);
  const supporters: Supporters = rng() < 0.18 ? "lions" : "none";
  const motto = rng() < 0.6 ? pick(MOTTOS) : "";
  return {
    shape: pick(SHAPES).id,
    partition,
    field,
    counter,
    charge,
    chargeT,
    size,
    ornament,
    helm,
    mantling,
    crest,
    crestT,
    supporters,
    motto,
  };
}

/* ---------------- Starter presets ---------------- */

export interface Preset { id: string; name: string; design: Design }

const p = (over: Partial<Design>): Design => ({ ...DEFAULT_DESIGN, ...over });

/** Starter arms, all drawn by this site's own renderer. */
export const PRESETS: Preset[] = [
  { id: "founders", name: "The Founder's Arms", design: p({ partition: "perPale", field: "azure", counter: "or", charge: "lion", chargeT: "or", helm: "steel", motto: "FORTIS ET FIDELIS" }) },
  { id: "scholars", name: "The Scholar's Arms", design: p({ partition: "quarterly", field: "vert", counter: "or", charge: "none", ornament: "laurel" }) },
  { id: "pilgrims", name: "The Pilgrim's Mark", design: p({ partition: "plain", field: "or", charge: "crescent", chargeT: "sable" }) },
  { id: "watchmans", name: "The Watchman's Arms", design: p({ shape: "french", partition: "perFess", field: "argent", counter: "gules", charge: "tower", chargeT: "or" }) },
  { id: "mariners", name: "The Mariner's Arms", design: p({ shape: "round", field: "azure", charge: "crescent", chargeT: "argent" }) },
  { id: "rangers", name: "The Ranger's Arms", design: p({ field: "vert", charge: "mullet", chargeT: "or" }) },
  { id: "crusaders", name: "The Crusader's Arms", design: p({ shape: "french", field: "gules", charge: "cross", chargeT: "argent" }) },
  { id: "harbors", name: "The Harbour Arms", design: p({ shape: "round", field: "sable", charge: "mullet", chargeT: "argent" }) },
  { id: "twinlions", name: "The Twin Lions", design: p({ partition: "perPale", field: "gules", counter: "vert", charge: "lion", chargeT: "or", helm: "steel", supporters: "lions", motto: "AUDACES FORTUNA IUVAT" }) },
  { id: "harvest", name: "The Harvest Arms", design: p({ shape: "lozenge", partition: "quarterly", field: "azure", counter: "argent", charge: "crescent", chargeT: "or" }) },
  { id: "imperial", name: "The Imperial Eagle", design: p({ shape: "spanish", partition: "perSaltire", field: "or", counter: "gules", charge: "eagle", chargeT: "gules", ornament: "mural", helm: "crowned", mantling: "gules", crest: "eagle", crestT: "gules", motto: "SEMPER FIDELIS" }) },
  { id: "highland", name: "The Highland Stag", design: p({ shape: "spanish", partition: "perBend", field: "vert", counter: "argent", charge: "stag", chargeT: "or", helm: "gold", mantling: "gules", crest: "eagle", crestT: "or", motto: "PER ASPERA AD ASTRA" }) },
  { id: "seafarer", name: "The Seafarer's Arms", design: p({ shape: "banner", partition: "gyronny", field: "azure", counter: "argent", charge: "anchor", chargeT: "or", helm: "steel", mantling: "counter", crest: "mullet", crestT: "or", motto: "DEO DUCE" }) },
  { id: "dragons", name: "The Dragon Banner", design: p({ shape: "banner", partition: "perChevron", field: "gules", counter: "sable", charge: "dragon", chargeT: "or", ornament: "torse", helm: "gold", mantling: "sable", crest: "cross", crestT: "argent" }) },
  { id: "swordsman", name: "The Sword and Star", design: p({ shape: "heater", partition: "perChevron", field: "sable", counter: "argent", charge: "sword", chargeT: "or", ornament: "crown", helm: "crowned", mantling: "gules", crest: "crescent", crestT: "argent" }) },
  { id: "falconer", name: "The Falconer's Arms", design: p({ shape: "round", partition: "perBend", field: "argent", counter: "azure", charge: "eagle", chargeT: "or", helm: "steel", mantling: "field", crest: "eagle", crestT: "or", motto: "FIDE ET AMORE" }) },
];

export function crestAriaLabel(d: Design): string {
  const shape = SHAPES.find((s) => s.id === d.shape)?.label ?? "Shield";
  const motto = d.motto.trim();
  const scroll = motto ? `; on the scroll: "${motto.toUpperCase()}"` : "";
  return `${shape}, ${blazon(d)}${scroll}`;
}
