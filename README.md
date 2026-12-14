# DETAR — AR-Avatar von DEIN ERSTER TAG

Mobile WebAR-App: Karte scannen, eine Comic-Figur steht auf der Karte und
beantwortet Fragen zu ihrem Beruf (Dialog mit Themen, Rückfragen,
Sprechblase, Posen und Mimik). Statische Website: kein Server-Code, kein
Build-Schritt, keine API, kein API-Key. Bildtracking mit der
Open-Source-Engine von 8th Wall (MIT), 3D mit three.js — beides liegt in
`vendor/` und wird selbst ausgeliefert, es gibt keine CDN-Aufrufe.

## Hosting

Den Ordner unverändert auf einen Webserver legen; `index.html` ist der
Einstieg. Voraussetzungen:

- **HTTPS** (sonst gibt der Browser die Kamera nicht frei).
- Normales Caching genügt; die JSON-Dateien der Karten holt die App selbst
  mit `no-store`.

## Links

Welche Karte läuft, steht im Link (QR-Code auf der Karte):

| Link | Fassung | Firmenlogo im Startbild | Link-Frage | Texte |
|---|---|---|---|---|
| `?k=001` | Schule | nein | nein | nennen den Betrieb |
| `?k=001B` | Business | ja | ja | nennen den Betrieb |
| `?k=001P` | Public | nein | nein | neutral |

- Der Buchstabe darf auch klein sein. Er funktioniert nur hinter einer
  Nummer; Karten mit Namen (z. B. `?k=demo`) laufen immer als Business.
- Jede Fassung hat ein eigenes Kartenbild (Erkennungsbild): das erste Design
  in `daten.json` mit passender `fassung`, sonst das erste Design.
- `&d=<design>` wählt ein anderes Kartenbild derselben Karte.
- Ohne `?k` startet keine Karte, die App zeigt eine Auffang-Seite.
- Kurzlinks (z. B. `detar.io/<code>`) sind Sache des Hostings: sie leiten auf
  `index.html?k=<id>[B|P]` weiter oder schreiben die Adresse dorthin um.

Weitere Schalter, nur zum Prüfen:

| Schalter | Wirkung |
|---|---|
| `?desktop` | ohne Kamera, Kartenbild als Vorschau am Bildschirm |
| `?stats` | Messwerte (Tracking, Build, geladene Karte) |
| `?debug` | Diagnose-Ausgaben |
| `?preflight=inapp\|nocam\|insecure\|nowasm\|nowebp` | Hinweis-Bildschirme erzwingen; `?preflight=aus` überspringt die Vorabprüfung |
| `?nosimd` | Engine-Variante ohne SIMD erzwingen |
| `?nogyro` | Lage-Sensor nicht nutzen |

`karten.html` zeigt alle Karten und Designs mit QR-Code.

## Aufbau

```
index.html, karten.html
js/          App (ES-Module, ohne Framework)
css/         Styles
assets/      geteilte Grafiken und Schriften
vendor/      three.js, 8th-Wall-Engine (SIMD und ohne SIMD), QR-Erzeugung
karten/      eine Karte = ein Daten-Ordner, kein Code
```

Engine und Karten sind getrennt: ein Update in `js/`/`css/` gilt für alle
Karten, eine neue Karte braucht keinen Code.

## Eine Karte einbauen

Neuer Ordner `karten/<id>/`:

```
karten/<id>/daten.json         Kartendaten
karten/<id>/dialog.json        Dialog
karten/<id>/figur/figur.json   Figur: Rig-Daten und Ebenen
karten/<id>/figur/*.webp       Ebenen der Figur (WebP mit Alpha)
karten/<id>/targets/<design>.json + <design>_luminance.png   Erkennungsbild
karten/<id>/vorschau.jpg       Kartenbild für ?desktop
karten/<id>/logo.webp          Firmenlogo (optional)
```

Dann in `karten/katalog.json` eintragen:
`{ "id": "<id>", "name": "…", "aktiv": true }`.

**daten.json** (Vorlage: `karten/001/daten.json`):

```json
{
  "format": 3,
  "id": "001",
  "profession": "Elektroniker*in für Betriebstechnik",
  "company": "Firmenname",
  "companyLogo": "logo.webp",
  "companyNeutral": "der Betrieb",
  "idleReturnMs": 16000,
  "vorschau": "vorschau.jpg",
  "figur": "figur/figur.json",
  "designs": [
    { "id": "s", "fassung": "schule", "name": "…", "target": "targets/s.json", "breiteMm": 63 },
    { "id": "b", "fassung": "firma",  "name": "…", "target": "targets/b.json", "breiteMm": 63 },
    { "id": "p", "fassung": "public", "name": "…", "target": "targets/p.json", "breiteMm": 63 }
  ]
}
```

Pfade gelten relativ zum Kartenordner. `breiteMm` ist die gedruckte
Kartenbreite (Standard 63 mm bei 63 × 88 mm); sie bestimmt die Größe im
Tracking.

**dialog.json** (Vorlage: `karten/001/dialog.json`): Themen, Fragen,
Freischaltungen, Rückfragen, Begrüßung und Wiedereinstieg. Jedes Textfeld kann
eine Public-Fassung `<feld>Public` haben; `{firma}` wird durch `company`
ersetzt. Fragen mit `"branded": true` (z. B. die Link-Frage) gibt es nur in
der Business-Fassung. Texte dürfen `<marker> <gross> <leise> <knall>` tragen.
Der Tag einer Antwort (`tag`) wählt Pose und Mimik der Figur.

**figur/figur.json** (Vorlage: `karten/001/figur/figur.json`):
`leinwand` (Pixelmaß der Figur), `rig` (nur Abweichungen von der Vorlage in
`js/figurVorlage.js`, z. B. Fußpunkt, Hals, Augenmitte) und `ebenen`: je Ebene
`{ "bild": "<datei>.webp", "rect": [x, y, breite, höhe] }` auf der Leinwand.
Pflicht sind `koerper_neutral` und `kopf`; optional sind weitere Körper
(`koerper_winken`, `_reden`, `_reden2`, `_denken`, `_ja`, `_halten`,
`_zucken`, `_stolz`, `_zeigen`), `augen_neutral`/`augen_zu`,
`brauen_l`/`brauen_r`, `mund_neutral`/`_froh`/`_offen`/`_rund`/`_unten` und
`maske` (Gesichtsmaske). Fehlt ein Körper, nimmt die Figur den neutralen.

**Erkennungsbild:** Kartenbild (Druckdatei) mit `@8thwall/image-target-cli`
umwandeln; das ergibt `<design>.json` und `<design>_luminance.png` für
`targets/`. Das Kartenbild sollte kontrastreich und detailreich sein.

**Prüfen:** `index.html?k=<id>&desktop` im Browser (ohne Kamera), dann am
Handy mit gedruckter Karte, je Fassung einmal.

## Nicht anfassen

- **Karten-Ids nie umbenennen oder neu vergeben** — sie stehen in gedruckten
  QR-Codes.
- **`vendor/`** nicht von Hand ändern (Engine, three.js als schlankes Bundle).
  Wer three.js-Klassen ergänzt, muss das Bundle neu bauen.
- **Kompatibilität:** keine Import-Map, keine Syntax jenseits von `?.`/`??`
  im Code (Grenze iOS 13.4 / Chrome 80), Bilder als WebP.
- **`EXPORT_VERSION`** in `js/config.js` bleibt `true` (schaltet die
  Entwickler-Werkzeuge ab).
- **`js/version.js` → `BUILD`** bei jedem Update um 1 erhöhen: `?stats`
  vergleicht die Nummer mit dem Server und zeigt „neu laden!", wenn das
  Handy einen alten Stand im Cache hat.
- Einstellwerte (Tracking, Choreografie, Größen) stehen gesammelt in
  `js/config.js`; Änderungen dort mit Datum und Grund kommentieren.

## Lizenzen

8th-Wall-Engine, three.js und qrcode-generator: MIT (`vendor/`). Schriften Jersey 10 und
Silkscreen: SIL Open Font License (`assets/fonts/`).
