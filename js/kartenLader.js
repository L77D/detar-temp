/* =============================================================================
   DETAR — Kartenlader: Engine und Karten sind getrennt.

   Die Engine (js/, css/, assets/, vendor/) liegt einmal zentral; jede Karte ist
   ein reiner Daten-Ordner karten/<id>/ mit daten.json (Beruf, Firma, Logo,
   Figur, Designs, Vorschau), dialog.json (Dialog), Figur (figur/figur.json +
   Ebenen), Kartenbildern fürs Tracking (targets/) und Desktop-Vorschau.
   Welche Karte läuft, steht im QR-Code: Der Ordner heißt wie der Code im
   gedruckten Kurzlink (detar.io/2C → karten/2C/). Link: ?k=<code>&f=<S|B|P>
   (S = Schule, B = Business "firma", P = Public; fehlt f = Schule; groß oder
   klein egal) oder als Pfad …/2C/B — den schreibt das Skript im Kopf von
   index.html vorher zu ?k=2C&f=B um. Gleicher Ordner, je Fassung ein eigenes
   Erkennungsbild (Design mit "fassung": "schule" | "firma" | "public", sonst
   das erste Design). Karten, deren Id nicht mit einer Ziffer beginnt
   (Testkarte rig), laufen ohne f als Firmenfassung.
   Alte Links laufen weiter über das Feld "nr" im Katalog (alte Nummer bzw.
   alter Name): ?k=001 = Schule, ?k=001B = Business, ?k=001P = Public,
   ?k=demo = Business. Ohne ?k startet keine Karte — main.js zeigt dann die
   Auffang-Seite (Ausnahme window.__LOKAL: erste aktive Karte). Das Kartenbild
   per ?d=<id> (ohne = erstes Design der Fassung). Pro Sitzung genau eine
   Karte und ein Target.
   MasterCard ?k=MC (Katalog "master": true, internes Werkzeug, nicht in der
   Export-Version): eigenes Erkennungsbild, Karte und Fassung wählt man auf
   dem Auswahl-Bildschirm (js/masterCard.js).
   Zweite Grammatik nur für die Testdrucke: ?karte=<design> (z. B. ?karte=p01)
   — Karte und Fassung ergeben sich aus dem Design.
   FORMAT: daten.json trägt "format" (3 = Figur im Rig V2: "figur" ist der Pfad
   einer figur.json mit Rig-Daten und Ebenen). Ändert sich der Aufbau, Nummer
   hochzählen und ältere Formate hier übersetzen — gedruckte Karten bleiben so
   lesbar.

   Pfade in daten.json (figur, vorschau, companyLogo, designs[].target) gelten
   relativ zum Kartenordner und werden hier zu absoluten URLs aufgelöst.
   ============================================================================= */
import { prepareCard, FASSUNGEN } from "./edition.js";
import { EXPORT_VERSION } from "./config.js";

export const KARTEN_DIR = "./karten/";
const KATALOG_URL = KARTEN_DIR + "katalog.json";
// Höchstes Kartenformat, das diese Engine liest (fehlt "format" → 1).
export const KARTEN_FORMAT = 3;
const BREITE_MM_STANDARD = 63; // Druckspezifikation 63 × 88 mm
// Fassung im Link (?f= bzw. Pfad …/<code>/<buchstabe>)
const FASSUNG_BUCHSTABE = { S: "schule", B: "firma", P: "public" };

/* JSON frisch holen (no-store: Safari
   cached jede Datei einzeln, eine alte Karte soll nie an neuer Engine hängen). */
async function holeJson(url) {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error("HTTP " + res.status + ": " + url);
  return res.json();
}

/* Figur im Rig V2 (Format 3): figur.json → { leinwand?, rig?,
   ebenen: { <name>: { bild, rect: [x, y, w, h] } } } — rect in Pixeln der
   Leinwand, bild relativ zur figur.json. Liefert die Figur für rig.js
   ({ v2, rig, ebenen: {name: {url, rect}}, posen: {pose: url} }) oder einen
   Fehlertext. Pflicht: koerper_neutral und kopf. */
export function figurV2(json, basisUrl) {
  const ebenen = {};
  const posen = {};
  for (const [name, e] of Object.entries(json?.ebenen ?? {})) {
    const r = e?.rect;
    if (typeof e?.bild !== "string" || !Array.isArray(r) || r.length !== 4 || !r.every((n) => Number.isFinite(n)) || r[2] <= 0 || r[3] <= 0) {
      return { fehler: "Ebene „" + name + "“ braucht bild und rect [x, y, w, h]" };
    }
    const url = new URL(e.bild, basisUrl).href;
    ebenen[name] = { url, rect: r.slice() };
    if (name.indexOf("koerper_") === 0) posen[name.slice(8)] = url;
  }
  for (const pflicht of ["koerper_neutral", "kopf"]) if (!ebenen[pflicht]) return { fehler: "Ebene „" + pflicht + "“ fehlt" };
  const rig = { ...(json.rig ?? {}) };
  if (Array.isArray(json.leinwand)) rig.leinwand = json.leinwand;
  return { figur: { v2: true, rig, ebenen, posen } };
}

/* Katalog-Eintrag und Fassung zu Code und Fassungsbuchstabe (Werte von ?k und
   ?f, auch leer). Liefert { eintrag, fassung } — eintrag null, wenn k leer
   ist — oder { error, hinweis? }. Ohne Netz und ohne DOM; genutzt von
   ladeKarte() und der Auswahl der MasterCard (js/masterCard.js).
   Karte zum Code: zuerst die Id (= Ordner, Code im Kurzlink), sonst die alte
   Nummer bzw. der alte Name aus "nr" — dort trägt die Nummer die Fassung als
   Buchstaben (001 · 001B · 001P), ein alter Name (demo) war Firmenfassung.
   Die MasterCard (Eintrag mit "master": true) gibt es in der Export-Version nicht. */
export function findeKarte(liste, kRoh, fRoh) {
  const k = String(kRoh || "").trim().toUpperCase();
  const fParam = String(fRoh || "").trim().toUpperCase();
  if (fParam && !FASSUNG_BUCHSTABE[fParam]) {
    return { error: "Unbekannte Fassung „" + fParam + "“", hinweis: " (Parameter ?f: S, B oder P)" };
  }
  const sichtbar = liste.filter((e) => !(EXPORT_VERSION && e.master));
  let eintrag = k ? sichtbar.find((e) => String(e.id).toUpperCase() === k) : null;
  let fassung = "schule";
  if (eintrag) {
    if (!/^\d/.test(eintrag.id)) fassung = "firma";
  } else if (k) {
    const alt = /^(\d+)([PB])?$/.exec(k);
    eintrag = sichtbar.find((e) => typeof e.nr === "string" && e.nr.toUpperCase() === (alt ? alt[1] : k)) || null;
    fassung = !alt ? "firma" : !alt[2] ? "schule" : alt[2] === "P" ? "public" : "firma";
    if (!eintrag) return { error: "Unbekannte Karte „" + k + "“" };
  }
  if (fParam) fassung = FASSUNG_BUCHSTABE[fParam];
  return { eintrag, fassung };
}

/* Karte laden und für die Edition vorbereiten. Liefert
   { card, design } oder { error, ids, hinweis?, beruf? } (boot() zeigt dann den Hinweis im
   Splash, Start-Button bleibt aus — wie bisher bei unbekanntem Design) oder
   { keineKarte: true } ohne ?k (Auffang-Seite). */
export async function ladeKarte(params) {
  let katalog;
  try { katalog = await holeJson(KATALOG_URL); }
  catch (e) { return { error: "Kartenkatalog nicht ladbar: " + KATALOG_URL, ids: [] }; }
  const liste = Array.isArray(katalog?.karten) ? katalog.karten : [];
  const ids = liste.filter((k) => k.aktiv !== false).map((k) => k.id);
  const kartenHinweis = " (Parameter ?k, Katalog: " + KATALOG_URL.slice(2) + ")";

  const gefunden = findeKarte(liste, params.get("k"), params.get("f"));
  if (gefunden.error) return { ...gefunden, ids, hinweis: gefunden.hinweis ?? kartenHinweis };
  let { eintrag, fassung } = gefunden;
  let id = eintrag ? eintrag.id : null;
  let roh = null, druckDesign = null;

  // Testdrucke: deren QR-Codes tragen
  // ?karte=<design> (z. B. ?karte=p01) statt ?k — gedruckt, also nicht änderbar.
  // Gesucht wird das Design in den aktiven Karten; Fassung = "fassung" des Designs.
  // Export-Version (config.js → EXPORT_VERSION): keine Testdruck-Links.
  const druck = !id && !EXPORT_VERSION && (params.get("karte") || "").trim().toLowerCase();
  if (druck) {
    for (const kid of liste.filter((e) => e.aktiv !== false && !e.master).map((e) => e.id)) {
      let daten;
      try { daten = await holeJson(KARTEN_DIR + kid + "/daten.json"); } catch (e) { continue; }
      const d = (Array.isArray(daten.designs) ? daten.designs : []).find((x) => String(x.id).toLowerCase() === druck);
      if (d) { id = kid; roh = daten; druckDesign = d.id; fassung = FASSUNGEN.indexOf(d.fassung) >= 0 ? d.fassung : "firma"; break; }
    }
    if (!id) return { error: "Unbekannte Testkarte „" + druck + "“", ids, hinweis: " (Parameter ?karte = Design-Id eines Testdrucks in daten.json)" };
  }

  if (!id && window.__LOKAL) { id = ids[0]; fassung = "firma"; }
  if (!id) return { keineKarte: true, ids };
  eintrag = liste.find((e) => e.id === id);
  if (!eintrag) return { error: "Unbekannte Karte „" + id + "“", ids, hinweis: kartenHinweis };
  if (eintrag.aktiv === false) return { error: "Karte „" + id + "“ ist nicht mehr verfügbar", ids, hinweis: kartenHinweis };

  const ordner = KARTEN_DIR + id + "/";
  let dialog;
  if (!roh) {
    try { roh = await holeJson(ordner + "daten.json"); }
    catch (e) { return { error: "Kartendaten nicht ladbar: " + ordner + "daten.json", ids: [] }; }
  }
  // MasterCard: nur das Erkennungsbild (erstes Design) kommt aus ihrem Ordner,
  // Figur, Dialog und Fassung wählt man danach auf dem Auswahl-Bildschirm
  // (js/masterCard.js, main.js). Wählbar sind die aktiven Karten, deren Id mit
  // einer Ziffer beginnt (also ohne Testkarte rig und ohne die MasterCard selbst).
  if (eintrag.master) {
    const d = Array.isArray(roh.designs) ? roh.designs[0] : null;
    if (!d) return { error: "MasterCard „" + id + "“ hat kein Design", ids: [] };
    const breite = Number(d.breiteMm);
    const design = {
      id: d.id, name: d.name || d.id, fassung: "firma", target: d.target, targetUrl: new URL(d.target, new URL(ordner, document.baseURI)).href,
      breiteMm: Number.isFinite(breite) && breite > 0 ? breite : BREITE_MM_STANDARD, notiz: d.notiz || "",
    };
    const auswahl = liste.filter((e) => e.aktiv !== false && !e.master && /^\d/.test(e.id));
    return { master: true, id, design, auswahl, ids };
  }
  try { dialog = await holeJson(ordner + "dialog.json"); }
  catch (e) { return { error: "Dialog nicht ladbar: " + ordner + "dialog.json", ids: [] }; }

  const format = roh.format ?? 1;
  // Nur Format 3 (Figur im Rig V2); ältere Formate werden nicht mehr gelesen.
  if (typeof format !== "number" || format < 3 || format > KARTEN_FORMAT) {
    return { error: "Karte „" + id + "“ hat Format " + format + ", diese Engine liest bis Format " +
      KARTEN_FORMAT + " — Seite neu laden", ids: [] };
  }
  // Relative Pfade gegen den Kartenordner auflösen
  const basis = new URL(ordner, document.baseURI);
  const abs = (p) => (typeof p === "string" && p ? new URL(p, basis).href : p);
  // Rig V2: "figur" = Pfad der figur.json im Kartenordner
  if (typeof roh.figur !== "string") return { error: "Karte „" + id + "“: \"figur\" muss der Pfad einer figur.json sein", ids: [] };
  let fj;
  try { fj = await holeJson(ordner + roh.figur); }
  catch (e) { return { error: "Figur nicht ladbar: " + ordner + roh.figur, ids: [] }; }
  const f = figurV2(fj, abs(roh.figur));
  if (f.fehler) return { error: "Karte „" + id + "“: Figur unvollständig (" + f.fehler + ")", ids: [] };
  const figur = f.figur;

  // Design (Kartenbild fürs Tracking) wählen: ?d=<id> oder das
  // erste Design der Fassung ("fassung": "schule" | "firma" | "public", fehlt =
  // "firma"); hat die Karte kein Design dieser Fassung, gilt das erste Design.
  const designs = Array.isArray(roh.designs) ? roh.designs : [];
  const designIds = designs.map((d) => d.id);
  const passend = designs.find((x) => (x.fassung || "firma") === fassung) || designs[0];
  const designId = params.get("d") || druckDesign || passend?.id;
  const d = designs.find((x) => x.id === designId);
  if (!d) {
    return { error: "Unbekanntes Design „" + designId + "“ der Karte „" + id + "“", ids: designIds,
      hinweis: " (Parameter ?d, Liste: " + ordner.slice(2) + "daten.json)", beruf: roh.profession };
  }
  const breite = Number(d.breiteMm);
  const design = {
    id: d.id, name: d.name || d.id, fassung: d.fassung || "firma", target: d.target, targetUrl: abs(d.target),
    breiteMm: Number.isFinite(breite) && breite > 0 ? breite : BREITE_MM_STANDARD, notiz: d.notiz || "",
  };

  // Dialog und Kartendaten zu EINEM Kartenobjekt (wie bisher karte.json) — der Rest der Engine bleibt gleich
  const karte = { ...dialog, ...roh, format, figur, vorschau: abs(roh.vorschau), companyLogo: abs(roh.companyLogo) };
  return { card: prepareCard(karte, { fassung }), design, fassung, publicMode: fassung === "public" };
}
