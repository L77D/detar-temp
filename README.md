# DETAR — Demo-Karte (temporär)

Kopie der Engine aus `L77D/v2tracker` (`main`, Build 114, Stand 2026-12-02)
mit der Karte **`demo`** (Elektroniker*in für Betriebstechnik bei
„Musterbetrieb", neutrale Beispielfassung mit Platzhalter-Logo) und der
Testkarte **`rig`** (`?k=rig`, gleiche gedruckte DEMO-Karte scannen).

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
- **Skill „detar-karte“ noch auf dem alten Stand (2026-12-04):** Er kennt nur
  die Fassungen `firma` und `public`; `scripts/check-card.mjs` meldet
  `"fassung": "schule"` (Design `2f-s` der Karte 001) als Fehler und nimmt an,
  dass `?k=<nr>` die Firmenfassung ist. Auch `SKILL.md` und
  `references/formate.md` beschreiben zwei Fassungen. Die Quelle des Skills
  liegt nicht in diesem Repo; bis er angepasst ist, den Fehler als bekannt
  übergehen. Stellen und Soll: `L77D/v2tracker` → `docs/karte-einbauen.md`,
  letzter Abschnitt.
- Public-Fassung: `?k=demoP` gibt es nicht (der Alias gilt nur hinter Ziffern);
  bei Bedarf ein zweites Design mit `"fassung": "public"` anlegen.
- QR-Code zum Link: `karten.html` im Browser öffnen.
- Anderes Kartenbild per `&d=<design>` (kurz für `&design=`, das weiter gilt;
  2026-12-04), z. B. Karte 001 auf dem Testdruck P05: `?k=001&d=p05` (Schule) oder
  `?k=001B&d=p05` (Business).
- Alles Weitere (Aufbau, URL-Parameter, Konventionen) steht in
  `L77D/v2tracker` → `CLAUDE.md` und `docs/`. Dieses Repo ist nur die
  Auslieferung einer Demo; Engine-Änderungen gehören ins Haupt-Repo.
