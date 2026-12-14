# DETAR — interne Notizen zum Arbeits-Repo

Nicht Teil des Exports für Studio2B (dessen Doku steht in `README.md`).

**Seit 2026-12-11 ist dieses Repo die Production:** `main` wird über
GitHub Pages ausgeliefert und trägt die echten Karten. `L77D/v2tracker` ist seit
2026-12-14 nur noch Archiv (Tests, Werkzeuge, Doku); gearbeitet wird nur hier.

Engine ursprünglich kopiert aus `L77D/v2tracker` (`main`, Build 111, Stand
2026-10-15), seitdem bis Build 121 nachgezogen; Stand hier: Build 130.

**Karten** (`karten/katalog.json`, seit Build 127 heißen die Ordner wie der
Code im gedruckten Kurzlink, alte Nummer im Feld `nr`): `2F` (alt `001`)
Elektroniker*in für Betriebstechnik (SIEMENS) · `2C` (alt `002`) Elektro- und
Informationstechnik – duales Studium (SIEMENS) · `4` (alt `004`)
Gleisbauer*in (STRABAG Rail) · `25` (alt `005`) Elektroniker*in für
Betriebstechnik (E.DIS) · `11` (alt `demo`; „Musterbetrieb", neutrale
Beispielfassung mit Platzhalter-Logo) · Testkarte `rig` (`?k=rig`, gleiche
gedruckte DEMO-Karte scannen; nicht im Export).

**MasterCard (Build 130, 2026-12-14, internes Werkzeug):** `?k=MC` —
gedruckte Karte mit dem Testdruck **P05**, auf der jede Karte laufen kann.
Auswahl-Bildschirm: Nummer oder Code (`004`, `2C`, `demo`), Fassung
Schule/Business/Public oder ein eingefügter Link (`detar.io/2C/B`,
`…?k=2C&f=B`, alte Links wie `?k=004P`); „Starten" nur bei einem Treffer
unter den aktiven Karten mit Ziffer-Id (ohne `rig`). Figur, Dialog und Fassung
kommen von der gewählten Karte aus diesem Repo, das Erkennungsbild aus
`karten/MC/`. Katalog-Feld `"master": true`. **Nicht im Export:** Mit
`EXPORT_VERSION` ist `?k=MC` eine unbekannte Karte; der Export lässt
`karten/MC/` und den Katalog-Eintrag weg. Code: `js/masterCard.js`,
`findeKarte()` in `js/kartenLader.js`, Boot in `js/main.js`.

**Links (Build 127):** `?k=2C` = Schule, `?k=2C&f=B` = Business, `?k=2C&f=P`
= Public; mit Rewrite auf dem Server auch `/2C`, `/2C/S`, `/2C/B`, `/2C/P`
(Skript im Kopf von `index.html`, Regel im README). **Alte Links laufen hier
weiter** über `nr`: `?k=001` (Schule), `?k=002B` (Business), `?k=004P`
(Public), `?k=demo` (Business) und die Testdrucke `?karte=<design>`. Die
heutige detar.io-Weiterleitung zeigt noch auf diese alten Links. Im Export
für Studio2B entfallen `nr` und damit die alten Links.

- Erkennungsbild der Karte 11 = Kartenbild **DEMO** (63 × 88 mm, Stand
  2026-10-28). Zum Testen die gedruckte DEMO-Karte scannen.
- **Drei Fassungen (Build 117, 2026-12-04), je mit eigenem Kartenbild:**
  Schule (Druckvariante S; Texte nennen den Betrieb, aber kein Logo im
  Startbild und keine Link-Frage), Business (Variante B; Logo und Link-Frage),
  Public (Variante P, neutral). Karten, deren Id nicht mit einer Ziffer
  beginnt (`rig`), laufen ohne `f` als Business; `?k=11` ohne `f` läuft als
  Schule (bis Build 126 lief `?k=demo` als Business, der alte Link tut das
  weiter).
- **Skill „detar-karte“ (2026-12-04 auf drei Fassungen umgestellt):** Die
  Quelle des Skills liegt nicht in diesem Repo. Meldet `scripts/check-card.mjs`
  bei `"fassung": "schule"` (Design `2f-s` der Karte 2F) einen Fehler, ist
  noch die ältere Fassung installiert — den Skill aktualisieren, nicht die
  Karte ändern. Vorschau je Fassung: viertes Argument `B` oder `P` an
  `preview-card.mjs`. Details: `L77D/v2tracker` → `docs/karte-einbauen.md`,
  letzter Abschnitt.
- QR-Code zum Link: `karten.html` im Browser öffnen.
- Anderes Kartenbild per `&d=<design>` (die Langform `&design=` ist seit
  Build 124 raus), z. B. Karte 2F auf dem Testdruck P05: `?k=2F&d=p05`
  (Schule) oder `?k=2F&f=B&d=p05` (Business).
- Export-Schalter (Build 124): `js/config.js` → `export const EXPORT_VERSION = false;`. Auf `true` gesetzt (nur im Export für Studio2B) zählen `?dev` und `?tuning` nicht, devPanel.js und tuning.json werden nie geholt.
- Seit Build 125 laufen alle Karten im Rig V2 (Format 3, `figur/figur.json`); die Demo-Karte nutzt dafür ihre bisherigen sieben Bilder unverändert. Der alte Figurenweg (Format 2, `faceAnimator.js`) ist raus.
- Seit Build 124 raus: `?tracker=`, `?gyrofrage`, `?timeline` (Theatre.js) und `&design=`.
- Alles Weitere (Aufbau, URL-Parameter, Konventionen) steht in
  `L77D/v2tracker` → `CLAUDE.md` und `docs/`.

## Abgleich mit dem Test-Repo `L77D/v2tracker` (Stand 2026-12-11)

Die Build-Zähler beider Repos laufen getrennt — dieselbe Nummer heißt nicht
derselbe Inhalt (z. B. drei Fassungen: hier Build 117, in v2tracker Build 116).

- **Laufzeit-Code** (`index.html`, `js/`, `css/`, `assets/`, `vendor/`): alles
  aus v2tracker bis Build 121 ist hier enthalten (Stencil-Fix, drei Fassungen,
  Splash `new_landing`, Startknopf, Firmenlogo 60 %).
- **Nur hier, fehlt in v2tracker:** Pop beim Posenwechsel (`js/posenPop.js`,
  `CHOREO.posenPop*`), Figur 15 % größer (`SCENE.figurGroesse` 1,15),
  Sprechblase höher (`SCENE.blaseHoeher`), Kürzel `?d=<design>` (auch in
  `karten.html`). Die Tests in v2tracker decken diese Teile nicht ab.
- **Nur in v2tracker** (bewusst nicht hier, liegt dort): `tests/` (Tests und
  Snapshots), `tools/` (Prüfseite `kartenpruefung.html`, `dialogpruefung.mjs`,
  `browser-check.mjs`, Lokal-Prototyp, Font- und three-Build, Dev-Server,
  Quelle des Dialog-Skills), `docs/`, `CLAUDE.md`, `archiv/`.
