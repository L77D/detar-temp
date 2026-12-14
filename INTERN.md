# DETAR — interne Notizen zum Arbeits-Repo

Nicht Teil des Exports für Studio2B (dessen Doku steht in `README.md`).

**Seit 2026-12-11 ist dieses Repo die Production:** `main` wird über
GitHub Pages ausgeliefert und trägt die echten Karten. `L77D/v2tracker` ist seit
2026-12-14 nur noch Archiv (Tests, Werkzeuge, Doku); gearbeitet wird nur hier.

Engine ursprünglich kopiert aus `L77D/v2tracker` (`main`, Build 111, Stand
2026-10-15), seitdem bis Build 121 nachgezogen; Stand hier: Build 123.

**Karten** (`karten/katalog.json`): `001` Elektroniker*in für Betriebstechnik
(SIEMENS) · `002` Elektro- und Informationstechnik – duales Studium (SIEMENS) ·
`004` Gleisbauer*in (STRABAG Rail) · `005` Elektroniker*in für Betriebstechnik
(E.DIS) · `demo` (Elektroniker*in für Betriebstechnik bei „Musterbetrieb",
neutrale Beispielfassung mit Platzhalter-Logo) · Testkarte `rig` (`?k=rig`,
gleiche gedruckte DEMO-Karte scannen).

**Link:** https://l77d.github.io/detar-temp/?karte=demo (auch `?k=demo`)

- Erkennungsbild = Kartenbild **DEMO** (Elektroniker*in für Betriebstechnik,
  63 × 88 mm, Stand 2026-10-28; ersetzt das frühere P04-Motiv). Zum Testen die
  gedruckte DEMO-Karte scannen.
- **Karte 001, drei Fassungen (Build 117, 2026-12-04), je mit eigenem
  Kartenbild:** `?k=001` = Schule (Druckvariante S; Texte nennen den Betrieb,
  aber kein Logo im Startbild und keine Link-Frage), `?k=001B` = Business
  (Variante B; Logo und Link-Frage „Zeig mir das Praktikum" — bis Build 116
  das Verhalten von `?k=001`), `?k=001P` = Public (Variante P, neutral).
  Karten mit Namen (`demo`, `rig`) und `?karte=demo` bleiben Firmenfassung.
- **Skill „detar-karte“ (2026-12-04 auf drei Fassungen umgestellt):** Die
  Quelle des Skills liegt nicht in diesem Repo. Meldet `scripts/check-card.mjs`
  bei `"fassung": "schule"` (Design `2f-s` der Karte 001) einen Fehler, ist
  noch die ältere Fassung installiert — den Skill aktualisieren, nicht die
  Karte ändern. Vorschau je Fassung: viertes Argument `B` oder `P` an
  `preview-card.mjs`. Details: `L77D/v2tracker` → `docs/karte-einbauen.md`,
  letzter Abschnitt.
- Public-Fassung: `?k=demoP` gibt es nicht (der Alias gilt nur hinter Ziffern);
  bei Bedarf ein zweites Design mit `"fassung": "public"` anlegen.
- QR-Code zum Link: `karten.html` im Browser öffnen.
- Anderes Kartenbild per `&d=<design>` (die Langform `&design=` ist seit
  Build 124 raus), z. B. Karte 001 auf dem Testdruck P05: `?k=001&d=p05` (Schule) oder
  `?k=001B&d=p05` (Business).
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
