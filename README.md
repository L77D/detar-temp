# DETAR — Demo-Karte (temporär)

Kopie der Engine aus `L77D/v2tracker` (Build 114, Stand 2026-12-02, mit dem
Figuren-Rig V2) mit der Karte **`demo`** (Elektroniker*in für Betriebstechnik
bei „Musterbetrieb", neutrale Beispielfassung mit Platzhalter-Logo) und der
Testkarte **`rig`** für das Rig V2.

**Link:** https://l77d.github.io/detar-temp/?karte=demo (auch `?k=demo`)

- Erkennungsbild = Kartenbild **DEMO** (Elektroniker*in für Betriebstechnik,
  63 × 88 mm, Stand 2026-10-28; ersetzt das frühere P04-Motiv). Zum Testen die
  gedruckte DEMO-Karte scannen.
- Public-Fassung: `?k=demoP` gibt es nicht (der Alias gilt nur hinter Ziffern);
  bei Bedarf ein zweites Design mit `"fassung": "public"` anlegen.
- **Rig V2 (Build 114):** `?k=rig` zeigt die Master-Figur des Rig-Viewers als
  Platzhalter im neuen Figurenformat (zugeschnittene Ebenen, Gesicht aus Augen,
  Brauen und Mund, Ausdruck je Dialog-Tag, Gesichtsmaske) — Dialog und
  Erkennungsbild der Demo-Karte, also die gedruckte DEMO-Karte scannen. Am
  Rechner: `?k=rig&desktop`. Die Demo-Karte selbst läuft unverändert mit ihrer
  bisherigen Figur. Beschreibung: `L77D/v2tracker` → `docs/figur-rig.md`.
- QR-Code zum Link: `karten.html` im Browser öffnen.
- Alles Weitere (Aufbau, URL-Parameter, Konventionen) steht in
  `L77D/v2tracker` → `CLAUDE.md` und `docs/`. Dieses Repo ist nur die
  Auslieferung einer Demo; Engine-Änderungen gehören ins Haupt-Repo.
