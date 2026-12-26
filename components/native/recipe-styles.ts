// The site's own visual recipe, written by the design stage and owned by the
// site's engineer from then on. PageRenderer links it in every page's <head>.
// The page's geometry is the platform's layout kit (app/frame.css); the site's
// look is this recipe and the styles its engineer writes. Rules that fetch,
// execute or cover the page are not allowed in it.
//
// One ground, one ink at the root: the page ground is the parchment of the
// reading bands and the tool card (--background and --surface are the same
// parchment), and --text / --text-muted are the dark inks that clear it. The
// deep heraldic azure is the field the site's bands paint (--field), and every
// section that paints it carries its own light ink, so no text ever inherits
// an ink tuned for the other ground:
//   --background / --surface are the parchment ground, --field the azure,
//   --text the ink on the ground that paints, --text-muted its muted partner,
//   --text-on-dark the light ink on the azure bands.
//
// The ink tokens are ground-aware: on the parchment scopes --text resolves to
// the dark ink and --text-muted to a muted version of it, mixed with the
// parchment it sits on. On the azure scopes the same tokens resolve to the
// light ink and its muted partner, mixed with the azure. So a label, a hint or
// a heading can never inherit an ink that was tuned for the other ground.
export const recipeStyles: string = [
  ":root{",
  "--background:#f5f1e4;",
  "--field:#16305e;",
  "--surface:#f5f1e4;",
  "--surface-alt:#fffdf6;",
  "--text:#1e2340;",
  "--ink-on-blue:#f3efdd;",
  "--text-on-dark:#f3efdd;",
  "--text-muted:#4a4d68;",
  "--accent:#d9a441;",
  "--on-accent:#241703;",
  "--secondary:#a63d33;",
  "--line:#c9bfa2;",
  "--gold:#d9a441;",
  "--gold-deep:#7d5512;",
  "--on-gold:#241703;",
  "--radius:14px;",
  "}",
  "body{background:var(--background);color:var(--text);font-family:'Public Sans',system-ui,sans-serif;line-height:1.6;}",
  ".page-body{background:var(--field);color:var(--text);}",
  // The reading ground: parchment. Here --text and --text-muted resolve to the
  // dark inks, each mixed with the parchment it is painted on.
  ".content-band,.doc-band,.ss-tool,.ss-tool-more,.blazon-card{--text:color-mix(in srgb,#1e2340 100%,var(--surface));--text-muted:color-mix(in srgb,#1e2340 72%,var(--surface));}",
  ".content-band,.doc-band{background:var(--surface);color:var(--text);}",
  ".content-band h2,.content-band h3,.content-band p,.doc-band h1,.doc-band h2,.doc-band p,.doc-band li{color:var(--text);}",
  "h1,h2,h3{font-family:'Cormorant Garamond',Georgia,serif;font-weight:600;letter-spacing:-0.01em;}",
  ".ss-tool{background:var(--surface);color:var(--text);border-radius:var(--radius);}",
  // Ink on the surfaces that paint the parchment ground: the tool's own
  // blocks (the "More options" group and its label) and the blazon card
  // carry the parchment ink themselves, so a label or a heading on a
  // parchment ground never inherits the page's light ink.
  ".ss-tool,.ss-tool-more,.ss-tool-more .more-grid,.ss-tool-more .check-row label,.blazon-card,.blazon-card .blazon-head,.blazon-card .blazon-head strong,.blazon-card .blazon-text{color:var(--text);}",
  // The azure ground: the page frame and the footer. Here the same ink tokens
  // resolve to the light ink and its muted partner, mixed with the azure they
  // are painted on, so hints, index labels and footer print stay legible on
  // the field.
  ".page-body,.ss-footer{--text:color-mix(in srgb,#f3efdd 100%,var(--field));--text-muted:color-mix(in srgb,#f3efdd 78%,var(--field));}",
  ".ss-footer{background:var(--field);}",
  ".ss-primary{background:var(--accent);color:var(--on-accent);}",
  ".ss-primary:hover{background:#c4902f;}",
  ".ss-primary:active{background:#b2812a;}",
  ".ss-primary[aria-disabled=\"true\"]{background:#8a7a4e;color:#241703;}",
  "@media (prefers-reduced-motion: reduce){*{transition:none!important;animation:none!important;}}",
].join("");
