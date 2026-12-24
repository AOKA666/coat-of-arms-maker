// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.
// A new language is then a data change: add its entry below and its pages
// under /{code}/, and no component changes.

/** Every string the site's code uses, in the primary language. */
const primary = {
  skipToContent: "Skip to content",

  // Chrome
  navContact: "Contact",
  footerRights: "© {year} Coat of Arms Maker. All rights reserved.",
  footerCredit: "Made with ShipSite",

  // The crest studio — section and fields
  toolSectionLabel: "Coat of arms designer",
  crestPreviewLabel: "Preview of your coat of arms",
  defaultBadge: "Default design",
  yourDesignBadge: "Your design",
  fieldBearer: "Shield shape",
  fieldPartition: "Divide the field",
  fieldTincture: "Field tincture",
  fieldCounter: "Second tincture",
  fieldCharge: "Main charge",
  fieldMotto: "Motto",
  mottoPlaceholder: "e.g. FORTIS ET FIDELIS",
  moreOptions: "More options",
  optChargeSize: "Charge size",
  optOrnament: "Ornament",
  optHelm: "Helmet & mantling",
  optSupporters: "Supporters",
  topAreaTitle: "The top of the arms",
  topAreaLead: "Choose the helmet, the crest above it and the mantling behind it.",
  fieldHelm: "Helmet",
  fieldCrest: "Crest above the helmet",
  fieldCrestTincture: "Crest tincture",
  fieldMantling: "Mantling colour",
  mantlingField: "Same as the field",
  mantlingCounter: "Same as the second tincture",
  optPngSize: "PNG size",
  optTransparent: "Transparent PNG background",

  // Choice labels
  shapeHeater: "Heater shield",
  shapeFrench: "French (square) shield",
  shapeRound: "Round shield",
  shapeLozenge: "Lozenge shield",
  shapeSpanish: "Spanish shield",
  shapeBanner: "Banner (flag) shield",
  partitionNone: "Plain",
  partitionPerPale: "Per pale",
  partitionPerFess: "Per fess",
  partitionQuarterly: "Quarterly",
  partitionPerBend: "Per bend",
  partitionPerChevron: "Per chevron",
  partitionPerSaltire: "Per saltire",
  partitionGyronny: "Gyronny",
  chargeNone: "None",
  chargeLion: "Lion rampant",
  chargeCross: "Cross",
  chargeMullet: "Star (mullet)",
  chargeCrescent: "Crescent",
  chargeTower: "Tower",
  chargeEagle: "Eagle displayed",
  chargeStag: "Stag rampant",
  chargeDragon: "Dragon rampant",
  chargeAnchor: "Anchor",
  chargeSword: "Sword palewise",
  sizeSmall: "Small",
  sizeMedium: "Medium",
  sizeLarge: "Large",
  ornamentNone: "None",
  ornamentCrown: "Crown",
  ornamentLaurel: "Laurel wreath",
  ornamentMural: "Mural crown",
  ornamentTorse: "Torse (wreath of the colours)",
  helmNone: "None",
  helmSteel: "Steel helm with mantling",
  helmGold: "Gold helm with mantling",
  helmCrowned: "Gold helm with a small crown",
  crestNone: "None",
  crestLion: "Lion rampant",
  crestEagle: "Eagle displayed",
  crestMullet: "Star (mullet)",
  crestCross: "Cross",
  crestCrescent: "Crescent",
  suppNone: "None",
  suppLions: "Two lion supporters",

  // Actions
  randomize: "Randomize design",
  seedLabel: "Seed",
  copySeed: "Copy seed",
  replaySeed: "Replay",
  copied: "Copied",
  copyBlazon: "Copy blazon",
  glossaryTitle: "What the words mean",
  presetsTitle: "Start from a preset",
  presetLoad: "Load preset: {name}",
  presetMotto: "Scroll",
  guidedSetup: "Guided setup",
  guidedExit: "Edit all fields",
  guidedNext: "Next question",
  guidedBack: "Back",
  guidedFinish: "Finish",
  guidedStep: "Question {n} of {total}",

  // Result states
  blazonLabel: "Blazon",
  statusPass: "Passes the rule of tincture — drawn in your browser, nothing uploaded.",
  statusFail: "Breaks the rule of tincture: {reason}",
  fixIt: "Fix it",
  dlPng: "Download PNG",
  dlJpg: "Download JPG",
  dlSvg: "Download SVG",
  share: "Copy share link",
  shareCopied: "Share link copied",
  exportError: "The download failed. Your design is kept — please try again.",

  fieldChargeTincture: "Charge tincture",
  pngSize1200: "1200 px",
  pngSize2400: "2400 px",
  navLabel: "Site navigation",
  fileMeta: "Original design created with Coat of Arms Maker, the free in-browser heraldry tool.",

  // Contact form
  formEmail: "Your email",
  formEmailPlaceholder: "you@example.com",
  formMessage: "Your message",
  formMessagePlaceholder: "What can we help you with?",
  formSend: "Send message",
  formSending: "Sending…",
  formStored: "Your message was stored. We reply to your email.",
  formError: "That did not go through ({reason}). Your message is still in the form — please try again.",
  formRateLimited: "You have sent several messages recently. Please try again in ten minutes.",
  formInvalidEmail: "Please enter a valid email address so we can reply.",
  formEmptyMessage: "Please write a short message first.",

  // Way back to the tool (legal pages' closing aside)
  backToTool: "Open the coat of arms maker",
  docAsideLead: "Ready to design yours?",
  docAsideTail: " — it is free, needs no sign-up, and everything runs in your browser.",

  // Errors
  genericError: "Something went wrong. Please try again.",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {
};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
