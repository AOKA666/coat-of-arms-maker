// Client-side export of the crest: PNG / JPG rasterized in a canvas, SVG as
// text, all in the browser. Share links carry the whole design in the URL so
// any visitor can open a design exactly as it was made. Files carry metadata
// naming the site (PNG tEXt chunks, SVG <metadata>), so a downloaded design
// says where it was made.

import {
  CHARGE_IDS,
  CREST_IDS,
  MANTLING_IDS,
  PARTITIONS,
  SHAPES,
  TINCTURE_IDS,
  type Design,
} from "./model";

const SHIELD_IDS = SHAPES.map((s) => s.id);
const PARTITION_IDS = PARTITIONS.map((x) => x.id);
const SIZE_IDS = ["small", "medium", "large"] as const;
const ORNAMENT_IDS = ["none", "crown", "laurel", "mural", "torse"] as const;
const HELM_IDS = ["none", "steel", "gold", "crowned"] as const;

/** Keep a query-string value only when it names a real option of this model —
 * a tampered share link must never put an invalid design into the studio. */
function oneOf<T extends string>(list: readonly T[], value: string | null): T | null {
  return value !== null && (list as readonly string[]).includes(value) ? (value as T) : null;
}

/** The whole design, encoded in a share link's query string. */
export function buildShareUrl(origin: string, design: Design, seed: string | null): string {
  const p = new URLSearchParams();
  p.set("shape", design.shape);
  p.set("partition", design.partition);
  p.set("field", design.field);
  if (design.partition !== "plain") p.set("counter", design.counter);
  if (design.charge !== "none") {
    p.set("charge", design.charge);
    p.set("chargeTincture", design.chargeT);
    p.set("size", design.size);
  }
  if (design.ornament !== "none") p.set("ornament", design.ornament);
  if (design.helm === "steel") p.set("helm", "1");
  else if (design.helm !== "none") p.set("helm", design.helm);
  if (design.mantling !== "field") p.set("mantling", design.mantling);
  if (design.crest !== "none") {
    p.set("crest", design.crest);
    p.set("crestTincture", design.crestT);
  }
  if (design.supporters === "lions") p.set("supporters", "1");
  if (design.motto.trim()) p.set("motto", design.motto.trim());
  if (seed) p.set("seed", seed);
  return `${origin.replace(/\/+$/, "")}/?${p.toString()}`;
}

/** Restore a design from a share link's query string (ignores unknown keys). */
export function designFromParams(search: string): Partial<Design> {
  const p = new URLSearchParams(search);
  const out: Partial<Design> = {};
  const shape = oneOf(SHIELD_IDS, p.get("shape"));
  if (shape) out.shape = shape;
  const partition = oneOf(PARTITION_IDS, p.get("partition"));
  if (partition) out.partition = partition;
  const field = oneOf(TINCTURE_IDS, p.get("field"));
  if (field) out.field = field;
  const counter = oneOf(TINCTURE_IDS, p.get("counter"));
  if (counter) out.counter = counter;
  const charge = oneOf(CHARGE_IDS, p.get("charge"));
  if (charge) out.charge = charge;
  const chargeT = oneOf(TINCTURE_IDS, p.get("chargeTincture"));
  if (chargeT) out.chargeT = chargeT;
  const size = oneOf(SIZE_IDS, p.get("size"));
  if (size) out.size = size;
  const ornament = oneOf(ORNAMENT_IDS, p.get("ornament"));
  if (ornament) out.ornament = ornament;
  if (p.get("helm") === "1") out.helm = "steel";
  else {
    const helm = oneOf(HELM_IDS, p.get("helm"));
    if (helm) out.helm = helm;
  }
  const mantling = oneOf(MANTLING_IDS, p.get("mantling"));
  if (mantling) out.mantling = mantling;
  const crest = oneOf(CREST_IDS, p.get("crest"));
  if (crest) out.crest = crest;
  const crestT = oneOf(TINCTURE_IDS, p.get("crestTincture"));
  if (crestT) out.crestT = crestT;
  if (p.get("supporters") === "1") out.supporters = "lions";
  const motto = p.get("motto");
  if (motto !== null) out.motto = motto.slice(0, 40);
  return out;
}

function readViewBox(svg: string): { w: number; h: number } {
  const m = svg.match(/viewBox="(-?[\d.]+) (-?[\d.]+) ([\d.]+) ([\d.]+)"/);
  return { w: m ? parseFloat(m[3]) : 300, h: m ? parseFloat(m[4]) : 350 };
}

function loadImage(svg: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("rasterize-failed"));
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("encode-failed"))),
      type,
      quality,
    );
  });
}

/** Rasterize the SVG at `width` px. `transparent` keeps the background clear (PNG only). */
export async function rasterize(svg: string, width: number, mime: "image/png" | "image/jpeg", transparent: boolean, background: string): Promise<Blob> {
  const { w, h } = readViewBox(svg);
  const height = Math.round((h * width) / w);
  const img = await loadImage(svg);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas-unavailable");
  // JPEG has no alpha channel: it always takes the background, transparent or not.
  if (!transparent || mime === "image/jpeg") {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.drawImage(img, 0, 0, width, height);
  return canvasToBlob(canvas, mime, mime === "image/jpeg" ? 0.92 : undefined);
}

let crcTable: Uint32Array | null = null;
function crc32(data: Uint8Array): number {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      crcTable[n] = c >>> 0;
    }
  }
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i++) crc = crcTable[(crc ^ data[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

/** Insert tEXt chunks into a PNG so the file itself names where it was made. */
export function addPngMetadata(png: ArrayBuffer, entries: Array<[string, string]>): ArrayBuffer {
  const src = new Uint8Array(png);
  // Locate the IEND chunk (always last: 4-byte length 00000000 + "IEND" + CRC).
  const iendAt = src.length - 12;
  const latin1 = (s: string): Uint8Array => {
    const out = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i) & 0xff;
    return out;
  };
  const chunks: Uint8Array[] = [];
  for (const [keyword, text] of entries) {
    const body = new Uint8Array(keyword.length + 1 + text.length);
    body.set(latin1(keyword), 0);
    body[keyword.length] = 0;
    body.set(latin1(text), keyword.length + 1);
    const chunk = new Uint8Array(12 + body.length);
    const dv = new DataView(chunk.buffer);
    dv.setUint32(0, body.length);
    chunk.set(new Uint8Array([116, 69, 88, 116]), 4); // "tEXt"
    chunk.set(body, 8);
    dv.setUint32(8 + body.length, crc32(chunk.subarray(4, 8 + body.length)));
    chunks.push(chunk);
  }
  const head = src.subarray(0, iendAt);
  const iend = src.subarray(iendAt);
  const out = new Uint8Array(head.length + chunks.reduce((n, c) => n + c.length, 0) + iend.length);
  let at = 0;
  out.set(head, at); at += head.length;
  for (const c of chunks) { out.set(c, at); at += c.length; }
  out.set(iend, at);
  return out.buffer;
}

/** Trigger a browser download of a finished file. */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function downloadText(text: string, filename: string, mime = "image/svg+xml"): void {
  downloadBlob(new Blob([text], { type: mime }), filename);
}

/** Insert a COM comment segment into a JPEG so the file itself names where it was made. */
export function addJpegMetadata(jpeg: ArrayBuffer, comment: string): ArrayBuffer {
  const src = new Uint8Array(jpeg);
  const text = comment.slice(0, 400) + "\0";
  const seg = new Uint8Array(4 + text.length);
  seg[0] = 0xff;
  seg[1] = 0xfe; // "COM"
  seg[2] = (seg.length >> 8) & 0xff;
  seg[3] = seg.length & 0xff;
  for (let i = 0; i < text.length; i++) seg[4 + i] = text.charCodeAt(i) & 0x7f;
  const out = new Uint8Array(src.length + seg.length);
  out.set(src.subarray(0, 2), 0); // keep the SOI marker
  out.set(seg, 2); // COM sits first, before every other segment
  out.set(src.subarray(2), 2 + seg.length);
  return out.buffer;
}
