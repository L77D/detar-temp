/* =============================================================================
   DETAR — Tabellen Tag → Ausdruck des Rig V2 (2026-12-02). Reine Daten,
   kein DOM, kein 3D.

   Der Dialog-Tag steuert Pose UND Ausdruck — dialog.json, Regelwerk und
   Dialog-Skill bleiben unverändert und nutzen weiter die alten Tag-Namen; die
   Engine übersetzt sie über ALT_TAGS.
   ============================================================================= */

/* Zehn kurze Tags. */
export const TAGS = ["neutral", "winken", "reden", "denken", "ja", "halten", "zucken", "stolz", "muede", "zeigen"];
export const ALT_TAGS = { erklaeren: "reden", bestaetigen: "ja", schulterzucken: "zucken", erschoepft: "muede", zweihaendig: "reden" };
export const tagName = (tag) => ALT_TAGS[tag] || tag;

/* Brauen: zwei Bilder in Ruhelage, alle Zustände sind Bewegungen davon —
   dy = Verschiebung nach unten in Leinwand-Pixeln, rot = Drehung in Grad (im
   Uhrzeigersinn positiv), sy = Streckung der Höhe, jeweils um die Brauenmitte.
   „l" ist die Braue links im Bild. „schief" ist links gehoben definiert und
   wird nach dem Blick gespiegelt: die Seiten tauschen ihre Werte, die
   Drehung kehrt sich um; die Bilder bleiben auf ihrer Seite. */
export const BRAUEN_FORM = {
  neutral: { l: { dy: 0,   rot: 0,  sy: 1 },    r: { dy: 0,   rot: 0,   sy: 1 } },
  hoch:    { l: { dy: -14, rot: 0,  sy: 1.3 },  r: { dy: -14, rot: 0,   sy: 1.3 } },
  schief:  { l: { dy: -18, rot: -4, sy: 1.25 }, r: { dy: 5,   rot: -10, sy: 1 } },
  tief:    { l: { dy: 7,   rot: 13, sy: 1 },    r: { dy: 7,   rot: -13, sy: 1 } },
};

/* Je Tag: Brauen (Zustand oder "gruss" = hoch → neutral), Ruhemund, Blick-
   Programm (js/blick.js), Kopfgeste (js/kopfGesten.js), Faktor aufs Blinzel-
   Intervall. Beim Reden wechselt der Mund zwischen Ruhemund und „offen". */
export const TAG_TABELLE = {
  neutral: { brauen: "neutral", mund: "neutral", blick: "kamera",             geste: "",       blinzeln: 1 },
  winken:  { brauen: "gruss",   mund: "froh",    blick: "kamera",             geste: "",       blinzeln: 1 },
  reden:   { brauen: "neutral", mund: "neutral", blick: "seite_kurz",         geste: "",       blinzeln: 1 },
  denken:  { brauen: "schief",  mund: "neutral", blick: "seitlich_oben",      geste: "",       blinzeln: 1 },
  ja:      { brauen: "neutral", mund: "froh",    blick: "kamera",             geste: "nicken", blinzeln: 1 },
  halten:  { brauen: "neutral", mund: "neutral", blick: "unten_dann_kamera",  geste: "",       blinzeln: 1 },
  zucken:  { brauen: "hoch",    mund: "unten",   blick: "kamera",             geste: "",       blinzeln: 1 },
  stolz:   { brauen: "neutral", mund: "froh",    blick: "kamera",             geste: "heben",  blinzeln: 1 },
  muede:   { brauen: "tief",    mund: "unten",   blick: "unten",              geste: "",       blinzeln: 1.6 },
  zeigen:  { brauen: "neutral", mund: "neutral", blick: "zeigen_dann_kamera", geste: "",       blinzeln: 1 },
};
/* Ausdrücke ohne Tag: heute von keinem Dialog erreichbar, über
   `window.__detar` (?dev) ansteuerbar. */
export const FREIE_AUSDRUECKE = {
  ueberrascht: { brauen: "hoch", mund: "rund", blick: "kamera", geste: "", blinzeln: 1 },
};

/* Zeile für einen Tag (alt oder neu) oder freien Ausdruck; Unbekanntes → neutral. */
export const ausdruckZeile = (name) => TAG_TABELLE[tagName(name)] || FREIE_AUSDRUECKE[name] || TAG_TABELLE.neutral;
