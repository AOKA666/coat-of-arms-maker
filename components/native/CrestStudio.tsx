"use client";

// The crest studio: the site's whole product. Everything renders live in the
// visitor's browser from their own choices — nothing is uploaded anywhere.
// The opening state is the studio's Founders example (a complete achievement
// that passes the rule of tincture); any edit flips it to "Your design".

import { Fragment, createElement, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CHARGE_IDS,
  CREST_IDS,
  DEFAULT_DESIGN,
  GLOSSARY,
  MANTLING_IDS,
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
  type CrestId,
  type Design,
  type Helm,
  type MantlingId,
  type Ornament,
  type Partition,
  type ShieldShape,
  type Supporters,
  type TinctureId,
} from "@/lib/crest/model";
import { crestNodes, crestSvg, type CrestTree, type SvgNode } from "@/lib/crest/render";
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
import { track } from "@/lib/shipsite-events";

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

  // The studio's own measurement: one start and one completion per visitor,
  // reported at the moment they happen. The kit's track() posts to the site's
  // own /api/_site/events record (owner-accounts.md, Events).
  const startReported = useRef(false);
  const completeReported = useRef(false);
  // The plan counts an "effective edit" as one that changes the design. The
  // crest is finished once the visitor's own work has settled: the PRD's
  // completion is the stable render after three or more effective edits.
  const edits = useRef(0);
  const [finished, setFinished] = useState(false);

  const reportStart = useCallback(() => {
    if (startReported.current) return;
    startReported.current = true;
    track("task_start", { entry: "editor" });
  }, []);

  // One effective edit: the visitor changed the design themselves.
  const countEdit = useCallback(() => {
    edits.current += 1;
    if (edits.current >= 3) setFinished(true);
  }, []);

  const reportComplete = useCallback((designSeed: string) => {
    if (completeReported.current) return;
    completeReported.current = true;
    track("task_complete", { bearer_type: null, seed: designSeed });
  }, []);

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

  const patch = useCallback(
    (part: Partial<Design>) => {
      reportStart();
      countEdit();
      setDesign((d) => ({ ...d, ...part }));
      setTouched(true);
    },
    [countEdit, reportStart],
  );

  const verdict = useMemo(() => tinctureCheck(design), [design]);
  const crestTree = useMemo(() => crestNodes(design), [design]);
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
    reportStart();
    countEdit();
    const next = newSeed();
    setSeed(next);
    setDesign(designFromSeed(next));
    setTouched(true);
  }, [countEdit, reportStart]);

  const replay = useCallback(() => {
    if (!seed) return;
    reportStart();
    countEdit();
    setDesign(designFromSeed(seed));
    setTouched(true);
  }, [countEdit, reportStart, seed]);

  const loadPreset = useCallback(
    (preset: (typeof PRESETS)[number]) => {
      // The example the visitor chose is recorded at the click, with the
      // preset's own id (prd.md, preset_press): it measures how many starts
      // came from a first-screen example, whether or not the visitor
      // carries on with the design.
      track("preset_press", { preset_id: preset.id });
      reportStart();
      countEdit();
      setDesign({ ...preset.design });
      setSeed("");
      setTouched(true);
    },
    [countEdit, reportStart],
  );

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
      // The export event is the site's north-star metric (prd.md, export): it
      // fires when the visitor clicks download and the file starts to build,
      // carrying the format and the pixel width that was asked for.
      const exportWidth = format === "svg" ? 1200 : pngSize === "2400" ? 2400 : 1200;
      track("export", { format, width: exportWidth, bearer_type: null });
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
        // A failed run is a funnel step too (owner-accounts.md, Events): the
        // kit cannot infer it here, because this tool reports its own tasks.
        track("task_error", { reason: "export-failed", format });
        setExportError(strings.exportError);
      } finally {
        setExporting(false);
      }
    },
    [design, exporting, pngSize, seed, strings, transparent],
  );

  const copyShare = useCallback(() => {
    // A share link carries the whole design in the URL (prd.md,
    // share_link_created): report it when the visitor copies the link, with
    // the design's seed so a shared design can be told apart from a fresh one.
    track("share_link_created", { seed: seed || null });
    copy(buildShareUrl(window.location.origin, design, seed || null), "share");
  }, [copy, design, seed]);

  const chargeLabels: Record<ChargeId, string> = {
    none: strings.chargeNone,
    lion: strings.chargeLion,
    cross: strings.chargeCross,
    mullet: strings.chargeMullet,
    crescent: strings.chargeCrescent,
    tower: strings.chargeTower,
    eagle: strings.chargeEagle,
    stag: strings.chargeStag,
    dragon: strings.chargeDragon,
    anchor: strings.chargeAnchor,
    sword: strings.chargeSword,
  };

  const crestLabels: Record<CrestId, string> = {
    none: strings.crestNone,
    lion: strings.crestLion,
    eagle: strings.crestEagle,
    mullet: strings.crestMullet,
    cross: strings.crestCross,
    crescent: strings.crestCrescent,
  };

  const mantlingLabels: Record<MantlingId, string> = {
    field: strings.mantlingField,
    counter: strings.mantlingCounter,
    ...Object.fromEntries(TINCTURE_IDS.map((id) => [id, `${TINCTURES[id].name} (${TINCTURES[id].note})`])) as Record<TinctureId, string>,
  };

  const state = exporting ? "working" : "result";

  // The completion moment: the visitor's own crest has settled on screen.
  // The plan counts a completion as the stable render after three or more
  // effective edits (prd.md, task_complete), so it follows the visitor's own
  // work and never counts a restored link or the default design.
  const designSeed = seed || `design-${touched ? "own" : "default"}`;
  useEffect(() => {
    if (!finished) return;
    reportComplete(designSeed);
  }, [designSeed, finished, reportComplete]);

  return (
    <section
      className="ss-tool"
      data-capability="crest-studio"
      data-operation="crest-studio"
      data-state={state}
      data-shipsite-manual-tasks="true"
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
                data-tool-input="first_tincture"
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

          <fieldset className="crest-top-area">
            <legend>{strings.topAreaTitle}</legend>
            <p className="crest-field-note">{strings.topAreaLead}</p>
            <div className="crest-field">
              <label htmlFor="crest">{strings.fieldCrest}</label>
              <select
                id="crest"
                data-tool-input="crest"
                value={design.crest}
                onChange={(e) => patch({ crest: e.target.value as CrestId })}
              >
                {CREST_IDS.map((id) => (
                  <option key={id} value={id}>
                    {crestLabels[id]}
                  </option>
                ))}
              </select>
            </div>
            <div className="crest-field">
              <label htmlFor="crest-tincture">{strings.fieldCrestTincture}</label>
              <select
                id="crest-tincture"
                data-tool-input="crestT"
                value={design.crestT}
                onChange={(e) => patch({ crestT: e.target.value as TinctureId })}
              >
                {TINCTURE_IDS.map((id) => (
                  <option key={id} value={id}>
                    {TINCTURES[id].name} ({TINCTURES[id].note})
                  </option>
                ))}
              </select>
            </div>
            <div className="crest-field">
              <label htmlFor="mantling">{strings.fieldMantling}</label>
              <select
                id="mantling"
                data-tool-input="mantling"
                value={design.mantling}
                onChange={(e) => patch({ mantling: e.target.value as MantlingId })}
              >
                {MANTLING_IDS.map((id) => (
                  <option key={id} value={id}>
                    {mantlingLabels[id]}
                  </option>
                ))}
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
                <option value="gold">{strings.helmGold}</option>
                <option value="crowned">{strings.helmCrowned}</option>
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
                <option value="mural">{strings.ornamentMural}</option>
                <option value="torse">{strings.ornamentTorse}</option>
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
          </fieldset>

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
          <div className={"crest-stage" + (verdict.ok ? "" : " violation")}>
            <span className="crest-badge">{touched ? strings.yourDesignBadge : strings.defaultBadge}</span>
            <div className="crest-appear">
              <CrestSvgView tree={crestTree} />
            </div>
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
          {/* Starter examples: the site's own renderer draws each one, so what
              the visitor sees is exactly what the tool produces. Pressing one
              loads that whole design into the fields above. */}
          {/* The 16 starter designs sit in a collapsed block: the page stays
              short, and the visitor opens the list when they want one. */}
          <details className="crest-presets-wrap">
            <summary>{strings.presetsTitle}</summary>
            <section className="crest-presets" aria-label={strings.presetsTitle}>
            <div className="preset-grid">
              {PRESETS.map((preset) => (
                <button
                  type="button"
                  key={preset.id}
                  className={"preset-card" + (sameDesign(design, preset.design) ? " active" : "")}
                  aria-label={formatMessage(strings.presetLoad, { name: preset.name })}
                  onClick={() => loadPreset(preset)}
                >
                  <CrestSvgView tree={crestNodes(preset.design, { idPrefix: `preset-${preset.id}`, decorative: true })} />
                  <span className="preset-name">{preset.name}</span>
                  <p className="preset-blazon">{blazon(preset.design)}</p>
                  {preset.design.motto ? (
                    <p className="preset-motto">&#8220;{preset.design.motto.toUpperCase()}&#8221;</p>
                  ) : null}
                </button>
              ))}
            </div>
            </section>
          </details>
          <div className="crest-downloads capability-actions">
            <button
              type="button"
              className="btn btn-primary primary"
              data-jtbd-action="download-png"
              data-tool-download="png"
              aria-busy={exporting}
              aria-disabled={exporting}
              onClick={() => doExport("png")}
            >
              {strings.dlPng}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              data-tool-download="jpg"
              aria-busy={exporting}
              aria-disabled={exporting}
              onClick={() => doExport("jpg")}
            >
              {strings.dlJpg}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              data-tool-download="svg"
              aria-busy={exporting}
              aria-disabled={exporting}
              onClick={() => doExport("svg")}
            >
              {strings.dlSvg}
            </button>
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

// Renders a crest node tree as real JSX children: React owns every element,
// so the crest is never injected as raw HTML.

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
