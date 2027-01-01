export type FaqEntry = {
  question: string;
  answer: string;
};

export const faqEntries: FaqEntry[] = [
  {
    question: "What is a coat of arms maker?",
    answer: "This coat of arms maker is a browser-based design studio for creating original heraldic artwork. You choose a shield shape and field division, select heraldic tinctures, place a charge, add a motto and the surrounding helm, crest and mantling, then export the finished achievement. Read more about the [about this coat of arms maker site](/about/).",
  },
  {
    question: "Can I use it as a family crest maker?",
    answer: "Yes. Use this browser-based family crest maker for a family reunion, wedding, genealogy project, gift or club identity. You can choose among shield shapes, divide the field, select colors and metals, and add a central charge and motto. The result is original artwork, not an official grant of arms or a record of ancestral entitlement.",
  },
  {
    question: "What are heraldic tinctures?",
    answer: "Heraldic tinctures are the field and figure colors used on a shield. The traditional set is seven tinctures: two metals, Or (gold) and Argent (silver), and five colors, Gules (red), Azure (blue), Vert (green), Sable (black) and Purpure (purple). You choose the tinctures for the field, divisions and charges in the designer.",
  },
  {
    question: "What does the rule of tincture check mean?",
    answer: "The rule of tincture is a traditional readability rule: put a color on a metal and a metal on a color, while avoiding color on color and metal on metal. The maker's check highlights a clash such as gold on gold or silver on silver and lets you change a tincture before export. It is a design guide, not official heraldic certification.",
  },
  {
    question: "How do I make a coat of arms?",
    answer: "To make a coat of arms, first choose a shield shape such as heater, French, round, lozenge, Spanish or banner. Next select a plain field or a division such as per pale, per fess or quarterly, choose the two tinctures, and add a principal charge. Refine the size and crest, helm and mantling, enter a short motto, review the live preview, resolve any tincture warning, and export the result.",
  },
  {
    question: "Can I use my coat of arms commercially?",
    answer: "You can use the artwork you create commercially, but the tool does not grant licensing rights or guarantee that a design is clear for a particular business, trademark or legal purpose. The maker does not claim ownership of your original artwork. Do not present the design as an official grant from a heraldic authority, and follow the [terms of use](/terms/). If you need help with a specific use, ask through the [contact page](/contact/).",
  },
  {
    question: "Does the maker require registration, and where are my designs stored?",
    answer: "No registration or account is required. The studio renders and exports entirely in your browser, so design files are not uploaded to a server. Your work remains in the current page while you work; export it before leaving, because an unsaved design may be lost. See the [privacy policy](/privacy/) for details.",
  },
  {
    question: "Which image formats and sizes can I export?",
    answer: "You can export PNG, JPG and SVG. PNG export is available at 1200 px or 2400 px, and can use a transparent background; JPG export is rendered at 1200 px for documents and everyday sharing. SVG is vector artwork that stays sharp when scaled for print or further editing. The download needs no account.",
  },
];

export default faqEntries;
