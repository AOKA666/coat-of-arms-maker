// The site's own visual recipe, written by the design stage and owned by the
// site's engineer from then on. PageRenderer links it in every page's <head>.
// The page's geometry is the platform's layout kit (app/frame.css); the site's
// look is this recipe and the styles its engineer writes. Rules that fetch,
// execute or cover the page are not allowed in it.
//
// The ground is parchment — the reading ground of a book of arms. The deep
// heraldic blue is the site's band colour (header, hero, footer), not the page
// ground, so one ink serves the whole page:
//   --background is the page ground, --surface the raised card,
//   --text the ink on both (the token the platform kit's AccountArea and
//   Paywall read), --ink-on-blue the ink on the blue bands.
export const recipeStyles: string = [
  ":root{",
  "--background:#16305e;",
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
  "body{background:var(--background);color:var(--text-on-dark);font-family:'Public Sans',system-ui,sans-serif;line-height:1.6;}",
  ".page-body{background:var(--background);color:var(--text-on-dark);}",
  ".content-band,.doc-band{background:var(--surface);color:#1e2340;}",
  ".content-band h2,.content-band h3,.content-band p,.doc-band h1,.doc-band h2,.doc-band p,.doc-band li{color:#1e2340;}",
  "h1,h2,h3{font-family:'Cormorant Garamond',Georgia,serif;font-weight:600;letter-spacing:-0.01em;}",
  ".ss-tool{background:var(--surface);color:var(--text);border-radius:var(--radius);}",
  // Ink on the surfaces that paint the parchment ground: the tool's own
  // blocks (the "More options" group and its label) and the blazon card
  // carry the parchment ink themselves, so a label or a heading on a
  // parchment ground never inherits the page's light ink.
  ".ss-tool,.ss-tool-more,.ss-tool-more .more-grid,.ss-tool-more .check-row label,.blazon-card,.blazon-card .blazon-head,.blazon-card .blazon-head strong,.blazon-card .blazon-text{color:#1e2340;}",
  ".ss-primary{background:var(--accent);color:var(--on-accent);}",
  ".ss-primary:hover{background:#c4902f;}",
  ".ss-primary:active{background:#b2812a;}",
  ".ss-primary[aria-disabled=\"true\"]{background:#8a7a4e;color:#241703;}",
  "@media (prefers-reduced-motion: reduce){*{transition:none!important;animation:none!important;}}",
].join("");
