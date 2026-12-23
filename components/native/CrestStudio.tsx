"use client";

// The crest studio: the site's whole product. Everything renders live in the
// visitor's browser from their own choices — nothing is uploaded anywhere.
// The opening state is the studio's Founders example (a complete achievement
// that passes the rule of tincture); any edit flips it to "Your design".

import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CHARGE_IDS,
  DEFAULT_DESIGN,
  GLOSSARY,
  PARTITIONS,
  PRESETS,
  SHAPES,
  TINCTURES,
  TINCTURE_IDS,
  blazon,
  blazonSegments,
  designFromSeed,
  newSeed,
  sameDesign,
  tinctureCheck,
  usedTerms,
  type ChargeId,
  type ChargeSize,
  type Design,
  type Helm,
  type Ornament,
  type Partition,
  type ShieldShape,
  type Supporters,
  type TinctureId,
} from "@/lib/crest/model";
import { crestSvg } from "@/lib/crest/render";
import {
  addJpegMetadata,
  addPngMetadata,
  buildShareUrl,
  designFromParams,
  downloadBlob,
  downloadText,
  rasterize,
} from "@/lib/crest/export";
import { formatMessage, type UiStrings } from "@/lib/ui-strings";

const PARCHMENT = "#f5f1e4";

export default function CrestStudio({ strings }: { strings: UiStrings }) {
  const [design, setDesign] = useState<Design>(DEFAULT_DESIGN);
  const [seed, setSeed] = useState("");
  const [touched, setTouched] = useState(false);
  const [pngSize, setPngSize] = useState<"1200" | "2400">("1200");
  const [transparent, setTransparent] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");
  const [copied, setCopied] = useState("");
  const copyTimer = useRef<number | null>(null);

  // A shared link carries the whole design in the URL; restoring it is the
  // visitor's own design, so it counts as touched but is never reported.
  useEffect(() => {
    const restored = designFromParams(window.location.search);
    if (Object.keys(restored).length) {
      setDesign((d) => ({ ...d, ...restored }));
      setSeed(new URLSearchParams(window.location.search).get("seed") ?? "");
      setTouched(true);
    }
  }, []);

  const patch = useCallback((part: Partial<Design>) => {
    setDesign((d) => ({ ...d, ...part }));
    setTouched(true);
  }, []);

  const verdict = useMemo(() => tinctureCheck(design), [design]);
  const svgHtml = useMemo(() => crestSvg(design), [design]);
  const blazonText = useMemo(() => blazon(design), [design]);
  const segments = useMemo(() => blazonSegments(design), [design]);
  const terms = useMemo(() => usedTerms(design), [design]);

  const copy = useCallback(async (text: string, which: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(which);
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(""), 2000);
    } catch {
      // Clipboard unavailable (insecure context): the button stays silent.
    }
  }, []);

  const randomize = useCallback(() => {
    const next = newSeed();
    setSeed(next);
    setDesign(designFromSeed(next));
    setTouched(true);
  }, []);

  const replay = useCallback(() => {
    if (!seed) return;
    setDesign(designFromSeed(seed));
    setTouched(true);
  }, [seed]);

  const loadPreset = useCallback((preset: (typeof PRESETS)[number]) => {
    setDesign({ ...preset.design });
    setSeed("");
    setTouched(true);
  }, []);

  const fixTincture = useCallback(() => {
    if (verdict.fix) patch({ chargeT: verdict.fix.chargeT });
  }, [patch, verdict]);

  const doExport = useCallback(
    async (format: "png" | "jpg" | "svg") => {
      if (exporting) return;
      setTouched(true); // a press answers, even before any edit
      setExporting(true);
      setExportError("");
      const base = (seed || "design").replace(/[^a-z0-9-]/gi, "").slice(0, 24) || "design";
      try {
        if (format === "svg") {
          downloadText(crestSvg(design), `coat-of-arms-${base}.svg`);
        } else {
          const width = format === "png" ? (pngSize === "2400" ? 2400 : 1200) : 1200;
          const mime = format === "png" ? "image/png" : "image/jpeg";
          const drawn = await rasterize(crestSvg(design), width, mime, format === "png" ? transparent : false, PARCHMENT);
          const raw = await drawn.arrayBuffer();
          const withMeta =
            format === "png"
              ? addPngMetadata(raw, [["Software", "Coat of Arms Maker"], ["Description", strings.fileMeta]])
              : addJpegMetadata(raw, strings.fileMeta);
          downloadBlob(new Blob([withMeta], { type: mime }), `coat-of-arms-${base}.${format}`);
        }
      } catch {
        setExportError(strings.exportError);
      } finally {
        setExporting(false);
      }
    },
    [design, exporting, pngSize, seed, strings, transparent],
  );

  const copyShare = useCallback(() => {
    copy(buildShareUrl(window.location.origin, design, seed || null), "share");
  }, [copy, design, seed]);

  const chargeLabels: Record<ChargeId, string> = {
    none: strings.chargeNone,
    lion: strings.chargeLion,
    cross: strings.chargeCross,
    mullet: strings.chargeMullet,
    crescent: strings.chargeCrescent,
    tower: strings.chargeTower,
  };

  const state = exporting ? "working" : "result";

  return (
    <section
      className="ss-tool"
      data-capability="crest-studio"
      data-operation="crest-studio"
      data-state={state}
      data-task-reason={exportError ? "export-failed" : undefined}
      aria-label={strings.toolSectionLabel}
    >
      <div className="crest-layout">
        <div className="crest-fields">
          <div className="crest-grid">
            <div className="crest-field">
              <label htmlFor="bearer">{strings.fieldBearer}</label>
              <select
                id="bearer"
                data-tool-input="bearer"
                value={design.shape}
                onChange={(e) => patch({ shape: e.target.value as ShieldShape })}
              >
                {SHAPES.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
            </div>
            <div className="crest-field">
              <label htmlFor="partition">{strings.fieldPartition}</label>
              <select
                id="partition"
                data-tool-input="partition"
                value={design.partition}
                onChange={(e) => patch({ partition: e.target.value as Partition })}
              >
                {PARTITIONS.map((p) => (
                  <option key={p.id} value={p.id}>{p.label}</option>
                ))}
              </select>
            </div>
            <div className="crest-field">
              <label htmlFor="tincture">{strings.fieldTincture}</label>
              <select
                id="tincture"
                data-tool-input="tincture"
                value={design.field}
                onChange={(e) => patch({ field: e.target.value as TinctureId })}
              >
                {TINCTURE_IDS.map((id) => (
                  <option key={id} value={id}>{`${TINCTURES[id].name} (${TINCTURES[id].note})`}</option>
                ))}
              </select>
            </div>
            {design.partition !== "plain" ? (
              <div className="crest-field crest-counter">
                <label htmlFor="counter">{strings.fieldCounter}</label>
                <select
                  id="counter"
                  data-tool-input="counter"
                  value={design.counter}
                  onChange={(e) => patch({ counter: e.target.value as TinctureId })}
                >
                  {TINCTURE_IDS.map((id) => (
                    <option key={id} value={id}>{`${TINCTURES[id].name} (${TINCTURES[id].note})`}</option>
                  ))}
                </select>
              </div>
            ) : null}
            <div className="crest-field">
              <label htmlFor="charge">{strings.fieldCharge}</label>
              <select
                id="charge"
                data-tool-input="charge"
                value={design.charge}
                onChange={(e) => patch({ charge: e.target.value as ChargeId })}
              >
                {CHARGE_IDS.map((id) => (
                  <option key={id} value={id}>{chargeLabels[id]}</option>
                ))}
              </select>
            </div>
            <div className="crest-field">
              <label htmlFor="chargeTincture">{strings.fieldChargeTincture}</label>
              <select
                id="chargeTincture"
                data-tool-input="chargeTincture"
                value={design.chargeT}
                onChange={(e) => patch({ chargeT: e.target.value as TinctureId })}
              >
                {TINCTURE_IDS.map((id) => (
                  <option key={id} value={id}>{`${TINCTURES[id].name} (${TINCTURES[id].note})`}</option>
                ))}
              </select>
            </div>
            <div className="crest-field wide">
              <label htmlFor="motto">{strings.fieldMotto}</label>
              <input
                id="motto"
                type="text"
                data-tool-input="motto"
                value={design.motto}
                maxLength={40}
                placeholder={strings.mottoPlaceholder}
                onChange={(e) => patch({ motto: e.target.value })}
              />
            </div>
          </div>

          <details className="ss-tool-more">
            <summary>{strings.moreOptions}</summary>
            <div className="more-grid">
              <div className="crest-field">
                <label htmlFor="chargeSize">{strings.optChargeSize}</label>
                <select
                  id="chargeSize"
                  data-tool-input="chargeSize"
                  value={design.size}
                  onChange={(e) => patch({ size: e.target.value as ChargeSize })}
                >
                  <option value="small">{strings.sizeSmall}</option>
                  <option value="medium">{strings.sizeMedium}</option>
                  <option value="large">{strings.sizeLarge}</option>
                </select>
              </div>
              <div className="crest-field">
                <label htmlFor="ornament">{strings.optOrnament}</label>
                <select
                  id="ornament"
                  data-tool-input="ornament"
                  value={design.ornament}
                  onChange={(e) => patch({ ornament: e.target.value as Ornament })}
                >
                  <option value="none">{strings.ornamentNone}</option>
                  <option value="crown">{strings.ornamentCrown}</option>
                  <option value="laurel">{strings.ornamentLaurel}</option>
                </select>
              </div>
              <div className="crest-field">
                <label htmlFor="helm">{strings.optHelm}</label>
                <select
                  id="helm"
                  data-tool-input="helm"
                  value={design.helm}
                  onChange={(e) => patch({ helm: e.target.value as Helm })}
                >
                  <option value="none">{strings.helmNone}</option>
                  <option value="steel">{strings.helmSteel}</option>
                </select>
              </div>
              <div className="crest-field">
                <label htmlFor="supporters">{strings.optSupporters}</label>
                <select
                  id="supporters"
                  data-tool-input="supporters"
                  value={design.supporters}
                  onChange={(e) => patch({ supporters: e.target.value as Supporters })}
                >
                  <option value="none">{strings.suppNone}</option>
                  <option value="lions">{strings.suppLions}</option>
                </select>
              </div>
              <div className="crest-field">
                <label htmlFor="png-size">{strings.optPngSize}</label>
                <select id="png-size" value={pngSize} onChange={(e) => setPngSize(e.target.value === "2400" ? "2400" : "1200")}>
                  <option value="1200">{strings.pngSize1200}</option>
                  <option value="2400">{strings.pngSize2400}</option>
                </select>
              </div>
              <div className="check-row">
                <input id="transparent" type="checkbox" checked={transparent} onChange={(e) => setTransparent(e.target.checked)} />
                <label htmlFor="transparent">{strings.optTransparent}</label>
              </div>
            </div>
          </details>

          <div className="crest-actions">
            <button type="button" className="btn btn-secondary" onClick={randomize}>{strings.randomize}</button>
            {seed ? (
              <div className="seed-row">
                <span>{strings.seedLabel}</span>
                <code className="seed-value">{seed}</code>
                <button type="button" className="btn-link" onClick={() => copy(seed, "seed")}>
                  {copied === "seed" ? strings.copied : strings.copySeed}
                </button>
                <button type="button" className="btn-link" onClick={replay} disabled={!seed}>{strings.replaySeed}</button>
              </div>
            ) : null}
          </div>

        </div>

        <div className="crest-result" data-tool-output data-state="success">
          <div className="crest-presets">
            <h3>{strings.presetsTitle}</h3>
            <div className="preset-grid">
              {PRESETS.map((preset) => {
                const active = sameDesign(design, preset.design);
                return (
                  <button
                    type="button"
                    key={preset.id}
                    className={"preset-card" + (active ? " active" : "")}
                    aria-pressed={active}
                    onClick={() => loadPreset(preset)}
                  >
                    <span
                      className="preset-thumb"
                      aria-hidden="true"
                      dangerouslySetInnerHTML={{ __html: crestSvg(preset.design, { idPrefix: `pv-${preset.id}`, decorative: true }) }}
                    />
                    <span className="preset-name">{preset.name}</span>
                    <span className="preset-blazon">{blazon(preset.design)}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className={"crest-stage" + (verdict.ok ? "" : " violation")}>
            <span className="crest-badge">{touched ? strings.yourDesignBadge : strings.defaultBadge}</span>
            <div className="crest-appear" dangerouslySetInnerHTML={{ __html: svgHtml }} />
          </div>
          <div className="crest-rule" aria-hidden="true" />
          <div className="blazon-card">
            <div className="blazon-head">
              <strong>{strings.blazonLabel}</strong>
              <button type="button" className="btn-link" onClick={() => copy(blazonText, "blazon")}>
                {copied === "blazon" ? strings.copied : strings.copyBlazon}
              </button>
            </div>
            <p className="blazon-text">
              {segments.map((seg, i) =>
                seg.term && GLOSSARY[seg.term] ? (
                  <span key={i} className="term" title={GLOSSARY[seg.term]}>{seg.text}</span>
                ) : (
                  <span key={i}>{seg.text}</span>
                ),
              )}
            </p>
          </div>
          <details className="glossary">
            <summary>{strings.glossaryTitle}</summary>
            <dl>
              {terms.map((term) => (
                <Fragment key={term}>
                  <dt>{term}</dt>
                  <dd>{GLOSSARY[term]}</dd>
                </Fragment>
              ))}
            </dl>
          </details>
          <p className={"crest-status " + (verdict.ok ? "ok" : "fail")} role="status">
            {verdict.ok ? strings.statusPass : formatMessage(strings.statusFail, { reason: verdict.reason })}
            {!verdict.ok && verdict.fix ? (
              <button type="button" className="fix-btn" onClick={fixTincture}>{strings.fixIt}</button>
            ) : null}
          </p>
          <div className="crest-downloads capability-actions">
            <button
              type="button"
              className="btn btn-primary primary"
              data-jtbd-action="download-png"
              data-tool-download="png"
              aria-busy={exporting}
              aria-disabled={!touched || exporting}
              onClick={() => doExport("png")}
            >
              {strings.dlPng}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              data-tool-download="jpg"
              aria-busy={exporting}
              aria-disabled={!touched || exporting}
              onClick={() => doExport("jpg")}
            >
              {strings.dlJpg}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              data-tool-download="svg"
              aria-busy={exporting}
              aria-disabled={!touched || exporting}
              onClick={() => doExport("svg")}
            >
              {strings.dlSvg}
            </button>
            {!touched ? <p className="dl-hint">{strings.dlHint}</p> : null}
          </div>
          {exportError ? (
            <p className="crest-status fail" role="alert">{exportError}</p>
          ) : null}
          <div className="share-row">
            <button type="button" className="btn-link" onClick={copyShare}>
              {copied === "share" ? strings.shareCopied : strings.share}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
