# DETAR — Demo-Karte (temporär)

Kopie der Engine aus `L77D/v2tracker` (`main`, Build 114, Stand 2026-12-02)
mit der Karte **`demo`** (Elektroniker*in für Betriebstechnik bei
„Musterbetrieb", neutrale Beispielfassung mit Platzhalter-Logo) und der
Testkarte **`rig`** (`?k=rig`, gleiche gedruckte DEMO-Karte scannen).

**Link:** https://l77d.github.io/detar-temp/?karte=demo (auch `?k=demo`)

- Erkennungsbild = Kartenbild **DEMO** (Elektroniker*in für Betriebstechnik,
  63 × 88 mm, Stand 2026-10-28; ersetzt das frühere P04-Motiv). Zum Testen die
  gedruckte DEMO-Karte scannen.
- Public-Fassung: `?k=demoP` gibt es nicht (der Alias gilt nur hinter Ziffern);
  bei Bedarf ein zweites Design mit `"fassung": "public"` anlegen.
- QR-Code zum Link: `karten.html` im Browser öffnen.
- Anderes Kartenbild per `&d=<design>` (kurz für `&design=`, das weiter gilt;
  2026-12-04), z. B. Karte 001 auf dem Testdruck P05: `?k=001&d=p05`.
- Alles Weitere (Aufbau, URL-Parameter, Konventionen) steht in
  `L77D/v2tracker` → `CLAUDE.md` und `docs/`. Dieses Repo ist nur die
  Auslieferung einer Demo; Engine-Änderungen gehören ins Haupt-Repo.
