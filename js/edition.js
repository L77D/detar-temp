/* =============================================================================
   DETAR — Fassung (Edition) der Karte: Schule, Business oder Public.

   Entscheidung 2026-12-04: drei Fassungen für drei Zielgruppen, jede
   mit eigenem Kartenbild. Der Unterschied steckt im QR-Code, ein Kartenordner
   (Link-Grammatik und alte Links: js/kartenLader.js):
     ?k=2C     Schule    ("schule") — Firmentexte, aber OHNE Link-Frage und
                         ohne Logo/Firmenname im Splash
     ?k=2C&f=B Business  ("firma")  — Logo/Firmenname im Splash, Link zur
                         Ausbildungsseite im Dialog
     ?k=2C&f=P Public    ("public") — neutral, ohne Firmenbezug

   prepareCard() liefert eine KOPIE der Karte für die gewählte Fassung:
   • Fragen mit `branded: true` (heute: die Link-Frage) gibt es nur in der
     Business-Fassung. Sonst fliegen sie raus — samt ihrer Ids in `initial`
     und in allen `unlocks`, damit kein NEU-Punkt auf einer Frage hängt, die es
     nicht gibt.
   • Public-Texte (Entscheidung 2026-10-08: „ganzer Text doppelt"): Jedes Textfeld
     darf eine zweite, neutrale Fassung tragen — Feldname + `Public`:
       greeting.textPublic · questions[].labelPublic / textPublic ·
       asks[].promptPublic · asks[].options[].labelPublic / replyPublic ·
       reentry.rules[].textPublic
     Im Public-Modus gilt die Public-Fassung, sonst (Schule, Business) das
     Original. Pflicht ist sie für jeden Text, der `{firma}` enthält — in der
     Public-Fassung wird der Betrieb nie genannt (Dialog-Regelwerk).
   • `{firma}` wird in Schul- und Business-Fassung durch `card.company`
     ersetzt. Steht es im Public-Modus trotzdem noch in einem Text
     (Public-Fassung vergessen), greift als Notnagel `card.companyNeutral`
     („der Betrieb").
   • Schule und Public: `company`, `companyLogo` sind null (kein Firmenblock
     im Splash, main.js → body.ohne-firma); `edition` = Fassung.
   Aufruf: prepareCard(card, { fassung }) — `{ publicMode: true }` wird weiter
   als Public verstanden; ohne Angabe gilt "firma" (Prüfwerkzeuge, Tests).
   ============================================================================= */

export const FASSUNGEN = ["schule", "firma", "public"];

export function prepareCard(card, { fassung, publicMode = false } = {}) {
  const edition = FASSUNGEN.indexOf(fassung) >= 0 ? fassung : (publicMode ? "public" : "firma");
  publicMode = edition === "public";
  const mitFirma = edition === "firma";   // Link-Frage + Firmenblock im Splash
  const firma = publicMode ? (card.companyNeutral ?? "der Betrieb") : (card.company ?? "");
  const sub = (s) => (typeof s === "string" ? s.replace(/\{firma\}/g, firma) : s);
  // Textfeld `key` von `obj` in der passenden Fassung, {firma} ersetzt
  const pick = (obj, key) => sub(publicMode && obj[key + "Public"] != null ? obj[key + "Public"] : obj[key]);

  // Fragen filtern; Ids der entfernten Fragen überall streichen
  const dropped = new Set();
  const kept = (card.questions ?? []).filter((q) => {
    if (!mitFirma && q.branded) { dropped.add(q.id); return false; }
    return true;
  });
  const clean = (ids) => ids?.filter((id) => !dropped.has(id));
  const questions = kept.map((q) => ({ ...q, label: pick(q, "label"), text: pick(q, "text"),
    unlocks: clean(q.unlocks) }));

  const asks = (card.asks ?? []).map((a) => ({ ...a, prompt: pick(a, "prompt"),
    options: (a.options ?? []).map((o) => ({ ...o, label: pick(o, "label"), reply: pick(o, "reply"), unlocks: clean(o.unlocks) })) }));

  return {
    ...card,
    edition,
    company: mitFirma ? card.company : null,
    companyLogo: mitFirma ? card.companyLogo : null,
    initial: clean(card.initial),
    greeting: card.greeting ? { ...card.greeting, text: pick(card.greeting, "text") } : card.greeting,
    asks,
    questions,
    reentry: card.reentry ? { ...card.reentry, rules: (card.reentry.rules ?? []).map((r) => ({ ...r, text: pick(r, "text") })) } : card.reentry,
  };
}
