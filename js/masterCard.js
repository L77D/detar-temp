/* =============================================================================
   DETAR — MasterCard (?k=MC): internes Werkzeug, nicht in der Export-Version.
   Eine gedruckte Karte mit eigenem Erkennungsbild, auf der jede bestehende
   Karte laufen kann. Der Auswahl-Bildschirm (#masterScreen in index.html)
   nimmt die Nummer oder den Code einer Karte (004, 2C, alte Nummern mit
   Buchstaben wie 001B gehen auch) und die Fassung S/B/P — oder einen
   eingefügten Link (detar.io/2C/B, …/?k=2C&f=B, alte Links ?k=004P), der beide
   Felder ausfüllt. „Starten" ist nur aktiv, wenn die Eingabe eine wählbare
   Karte findet (kartenLader.js → findeKarte; wählbar = aktiv, Id beginnt mit
   einer Ziffer, also ohne rig und ohne die MasterCard selbst). Die Karte
   kommt immer aus diesem Repo, aus dem Link zählt nur der Code.
   Ohne Entwurf, schlichter Standard aus den Bausteinen des Startbildschirms
   (Entscheidung 2026-12-14).
   ============================================================================= */
import { findeKarte } from "./kartenLader.js";
import { el } from "./util.js";

const BUCHSTABE = { schule: "S", firma: "B", public: "P" };
const FASSUNG_NAME = { schule: "Schule", firma: "Business", public: "Public" };

/* Code und Fassungsbuchstabe aus einem eingefügten Link: zuerst ?k (und ?f),
   sonst der Pfad …/<code>[/<S|B|P>]. Liefert { k, f } (f "" = nicht im Link)
   oder null. */
export function ausLink(text) {
  const t = String(text || "").trim();
  if (!t) return null;
  if (!/[/.?]/.test(t)) return { k: t, f: "" }; // nur ein Code
  let url;
  try { url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(t) ? t : "https://" + t); } catch (e) { return null; }
  const k = url.searchParams.get("k");
  if (k) return { k: k.trim(), f: (url.searchParams.get("f") || "").trim() };
  const teile = url.pathname.split("/").filter((x) => x && !/\.html?$/i.test(x));
  if (!teile.length) return null;
  const letzter = teile[teile.length - 1];
  if (teile.length >= 2 && /^[SBP]$/i.test(letzter)) return { k: teile[teile.length - 2], f: letzter };
  return { k: letzter, f: "" };
}

/* Auswahl prüfen: { eintrag, fassung } einer wählbaren Karte oder { fehler }. */
export function pruefeWahl(auswahl, code, buchstabe) {
  if (!String(code || "").trim()) return { fehler: "" };
  const r = findeKarte(auswahl, code, buchstabe);
  if (r.error || !r.eintrag) return { fehler: "Keine Karte zu „" + String(code).trim() + "“" };
  return r;
}

/* Bildschirm zeigen; das Promise liefert { k, f } beim Tipp auf „Starten".
   onGeste läuft SYNCHRON im Klick (Sound-Unlock, Gyro-Listener). */
export function masterAuswahl(auswahl, onGeste) {
  const code = el("mcCode"), link = el("mcLink"), treffer = el("mcTreffer"), btn = el("mcStart");
  const knoepfe = Array.from(document.querySelectorAll("#mcFassung button"));
  let buchstabe = "S";
  let wahl = null;

  const setzeFassung = (b) => {
    buchstabe = b;
    for (const k of knoepfe) k.setAttribute("aria-pressed", String(k.dataset.f === b));
  };
  const pruefe = () => {
    const r = pruefeWahl(auswahl, code.value, buchstabe);
    wahl = r.fehler === undefined ? r : null;
    btn.disabled = !wahl;
    treffer.textContent = wahl ? (wahl.eintrag.name || wahl.eintrag.id) + " · " + FASSUNG_NAME[wahl.fassung] : r.fehler;
  };

  for (const k of knoepfe) k.addEventListener("click", () => { setzeFassung(k.dataset.f); pruefe(); });
  code.addEventListener("input", () => { link.value = ""; pruefe(); });
  link.addEventListener("input", () => {
    const l = ausLink(link.value);
    if (!l) { code.value = ""; pruefe(); return; }
    code.value = l.k;
    // Fassung aus dem Link; fehlt sie, wie der Link selbst sie liest (alte Nummer mit Buchstaben, Standard Schule)
    const r = findeKarte(auswahl, l.k, /^[SBP]$/i.test(l.f) ? l.f : "");
    setzeFassung(/^[SBP]$/i.test(l.f) ? l.f.toUpperCase() : r.fassung ? BUCHSTABE[r.fassung] : "S");
    pruefe();
  });
  setzeFassung("S");
  pruefe();

  return new Promise((resolve) => {
    btn.addEventListener("click", () => {
      if (!wahl) return;
      btn.disabled = true;
      onGeste();
      resolve({ k: wahl.eintrag.id, f: buchstabe });
    });
  });
}
