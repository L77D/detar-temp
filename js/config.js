/* =============================================================================
   DETAR — zentrale Konfiguration. EINE Quelle: die Werte hier sind die
   Live-Werte. Ein aus dem Dev-Panel exportiertes Preset kann als tuning.json
   ins Repo-Root gelegt werden und überschreibt sie beim Laden (loadTuning, nur
   mit ?dev/?tuning) — nur für Tuning-Sessions, nie einchecken (.gitignore):
   sonst wirken Änderungen hier nicht, solange der Block in tuning.json steht.
   Geänderte Werte tragen Datum und Begründung im Kommentar.
   ============================================================================= */

/* EXPORT-SCHALTER (2026-12-14): true = Export-Version. Dann werten main.js
   und loadTuning() die URL-Flags ?dev und ?tuning nicht aus: kein Dev-Panel
   (devPanel.js wird nie geladen), keine tuning.json. Im Arbeits-Repo false.
   Bewusst außerhalb der Wert-Blöcke: Presets können ihn nicht umschalten. */
export const EXPORT_VERSION = false;

import { tagName } from "./ausdruck.js";

// SpeechBubble → TYPO
export const TYPO = {
  fontFamily: '"Jersey 10", monospace',
  fontWeight: "normal",
  fontSize: 52,
  lineSpacing: 0.8,
  textColor: "#f6f6f6", // UI-Update 2026-09-03 (Figma)
  strokeColor: "#000000",
  strokeWidth: 8,
  paddingPx: 28,
  maxLines: 5,
  maxWidth: 1.2,
  unitsPerPx: 0.002,
  offsetX: 0,
  offsetY: -0.17,
  msPerChar: 28,
  // Dialogsystem (2026-09-03): Baseline-Lage im Zeilenraster (Anteil fontSize,
  // alphabetic) + Highlight-Effekte im Sprechtext (Auszeichnung in der Karte:
  // <marker> <gross> <leise> <knall>; welle/zittern werden nicht bewegt).
  baselineRatio: 0.8,
  fxMarkerColor: "#fced62", // <marker>: gelbe Schrift + Unterstrich; auch Seitenzähler (Figma-Gelb)
  fxGrossScale: 1.16,       // <gross>: Schriftgröße × Faktor
  fxLeiseAlpha: 0.62,       // <leise>: Deckkraft der Füllung
  fxKnallMs: 260,           // <knall>: Dauer des Aufploppens je Zeichen
  fxKnallScale: 1.7,        // <knall>: Start-Vergrößerung
  pageLabel: false,         // Seitenzähler „1/3" in der Blase (2026-09-07: aus; Seiten + Weiter bleiben)
};

// Dialog-Tag → Ersatzkörper für Figuren mit nur drei Körpern (Demo-Karte:
// neutral/affirm/think). Schlüssel sind die zehn kurzen Tags; alte Tag-Namen
// aus dialog.json übersetzt tagName() (js/ausdruck.js: erklaeren/zweihaendig →
// reden, bestaetigen → ja, schulterzucken → zucken, erschoepft → muede).
export const POSES = {
  neutral: "idle", reden: "idle", halten: "idle",
  winken: "affirm", ja: "affirm", stolz: "affirm", zeigen: "affirm",
  denken: "think", zucken: "think", muede: "think",
};
// `posen` = Körper der Figur. Ersatzkette: Pose mit genau dem Tag-Namen →
// kurzer Tag (eigener Körper je Tag) → Ersatz aus POSES → neutral (`muede`
// hat keinen eigenen Körper; "idle" gibt es nicht und fällt auf neutral).
export const poseFor = (tag, posen = {}) => {
  if (tag in posen) return tag;
  const t = tagName(tag);
  if (t in posen) return t;
  if (POSES[t] in posen) return POSES[t];
  return "neutral";
};

// Gesicht (js/gesicht.js) → FACE
export const FACE = {
  blinkIntervalMin: 2.0,
  blinkIntervalMax: 5.0,
  blinkDuration: 0.12,
  talkFrameMs: 150,
  // Blick, Brauen, Kopfgesten (js/gesicht.js, blick.js, kopfGesten.js)
  gazeTauMs: 90,       // Augen gleiten mit dieser Zeitkonstante zum Blickziel
  gestureSec: 0.5,     // Dauer eines Nickens; Kopfschütteln × 2,4
  browGreetSec: 0.4,   // Brauen-Gruß: so lange „hoch", dann neutral
  nodAmp: 0.24,        // Nicken (rad)
  liftAmp: 0.16,       // Kopf gehoben bei „stolz" (rad)
  shakeAmp: 0.32,      // Kopfschütteln (rad), ohne Tag
};

// IdleWander → IDLE
export const IDLE = {
  // Lauffeld (Füße der Figur, Karten-Frame, Einheit SCENE.cardWidth = 0.059):
  // markerWidth/-Height = Kartenformat 63 × 88 mm. Die ganze Figur bleibt auf
  // der Karte (2026-10-14): der Fuß-Mittelpunkt hält eine Fußhalbbreite Abstand
  // zum Rand, in beiden Achsen, weil die Figur sich dreht (IdleWander.roamHalf;
  // Fußbreite aus figur.json → rig.fussbreite).
  markerWidth: 0.059, markerHeight: 0.0824,
  bopAmplitude: 0.015, bopFrequency: 0.5,
  walkSpeed: 0.04, walkFrequency: 2.2, walkRollMax: 0.18, stepSquash: 0.05,
  bopHoldMin: 1.5, bopHoldMax: 3.5, actionMin: 1.2, actionMax: 2.4,
  cameraFacingThreshold: 45, faceCamLerp: 0.12,
  lookChance: 0.6, walkChance: 0.4,
  // Umschauen und Umorientieren zur Kamera:
  eyeLeadSec: 0.25,        // Umschauen: Augen zuerst, der Kopf folgt nach dieser Zeit
  // Umorientieren zur Kamera ist organisch — jedes Mal neu gewürfelt:
  camFollowChance: 0.65,   // Wahrscheinlichkeit, dass der Kopf der Kamera folgt (Kopf führt, Körper holt nach)
  camHoldMin: 1.0, camHoldMax: 3.0,   // so lange bleibt der Kopf danach bei der Kamera (s)
  camGlanceChance: 0.35,   // danach kurzer Blick zur Seite, bevor der Kopf sich löst
  headReleaseRate: 1.4,    // Kopf löst sich mit dieser Rate (1/s; sonst 6)
  headReleaseSec: 2.5,     // so lange gilt die langsame Rate nach dem Lösen
};

// ActivationAnim → ACT
export const ACT = {
  durationSec: 1.55,
  spins: 2,
  overshoot: 1.75,
};

// CardController / CSS
export const CHOREO = {
  requireTap: true,      // true = Aktivier-Phase (Karte leuchtet, Tap startet
                         // die Figur) · false = Figur kommt direkt beim Scan
  uiRevealMs: 1000,      // reine CSS-Einfahr-DAUER (--q-reveal-time), keine Wartezeit
  revealOffset: 60,      // CSS --q-reveal-offset (px)
  idleReturnMs: 11000,   // Haltezeit NACH dem Typewriter — Fallback; eine Karte mit
                         // eigenem idleReturnMs (daten.json) hat Vorrang.
                         // 2026-10-14: verdoppelt (vorher 5500) — Antworten stehen länger.
  livelyAfterMs: 2000,   // so lange nach dem Tippen bleibt die Figur ruhig, dann
                         // Lebendig-Phase (Pose idle, Umschauen nach IDLE.lookChance,
                         // noch ohne Gehen) bis zur Haltezeit (2026-10-14)
  greetingPose: "idle",
  billboardLerp: 0.2,
  bubblePitchMax: 70,    // Sprechblase neigt sich zur Kamera, höchstens so viele Grad
                         // (2026-10-13; Grenze, weil direkt von oben „oben"
                         // entartet). 0 = nur Drehung um die Hochachse.
  // Pop beim Posenwechsel (js/posenPop.js, 2026-12-04): Squash &
  // Stretch, wenn ein anderer Körper erscheint — in Summe höchstens 300 ms.
  posenPopMs: 240,       // Dauer (wird auf 300 begrenzt)
  posenPopAmp: 0.03,     // Stauchen im ersten Frame: 3 % flacher, ~2,4 % breiter
  posenPopRedenFaktor: 0.5, // Wechsel reden ↔ reden2 (jede Rede-Zeile) ploppt schwächer
  jumpDurationSec: 0.45, // Figur-Tap: Parabel-Hüpfer zur Kartenmitte
  jumpHeight: 0.04,
  // Tap-Erkennung (js/tapInput.js): Entprellung pointerup +
  // click-Fallback (Doppel-Auslösung wäre seit dem Dialogsystem nicht mehr
  // harmlos), Tap ≠ Drag über Weg und Dauer.
  tapDebounceMs: 120,
  tapMaxPx: 6,
  tapMaxMs: 400,
  replayRescanMs: 600,   // Dev-Replay: Suchrahmen so lange an, dann „Scan"
  // Dialogsystem (2026-09-03)
  continueDelayMs: 350,   // automatisches Weiter nach einer Antwort (kein Knopf)
  collapseDelayMs: 900,   // Abschiedszeile steht so lange, bevor die Figur einklappt
  collapseSec: 0.5,       // Dauer des Einklappens (Figur → Karte)
  trackingLostMs: 1500,   // ab dieser Verlustdauer friert das Menü ein, Suchrahmen
                          // + „Halte auf die Karte" kommen zurück (2026-10-12)
  // Szene ein-/ausblenden (2026-10-12): bei Verlust kein harter Schnitt — die
  // ganze Szene (Figur, Blase, Eck-Marker) faded aus, beim Wiederfinden ein.
  lostFadeMs: 300,
  foundFadeMs: 300,
};

// Szene (Skalierung). cardWidth koppelt die Szenen-Einheiten an die Anchor-
// Einheit: eine Anchor-Einheit = eine Kartenbreite (arSession.js setzt die
// Anchor-Scale auf die Kartenbreite). worldRoot wird um 1/cardWidth skaliert —
// damit gelten alle getunten Werte (Lauffeld, Blase, Sprünge …) unverändert.
export const SCENE = {
  cardWidth: 0.059,  // SZENEN-Einheit der Kartenbreite. Die PHYSISCHE Breite fürs
                     // Tracking kommt aus daten.json der Karte (designs[].breiteMm).
  cardAspect: 88 / 63,     // Höhe/Breite der Karte in Anchor-Einheiten → Eck-Marker, Tap-Fläche,
                           // Desktop-Plane. 1,40 = gedruckte Karte 63 × 88 mm (2026-10-12).
  figureScale: 0.5,  // 2026-10-09: gesamte AR-Szene — Figur samt Sprechblase (rig.js)
                     // und Hüpf-Icon (activationFX.js); die Eck-Marker bleiben auf
                     // den Kartenecken, die sind Kartengeometrie.
  figurGroesse: 1.15, // 2026-12-04: Figur 15 % größer — nur die Figur;
                      // Sprechblase und Hüpf-Icon behalten ihre Größe (rig.js teilt die Blase
                      // zurück). Lauffeld folgt der größeren Figur (idleWander liest FIGURE_HOME).
  blaseHoeher: 0.10,  // 2026-12-04: Sprechblase um 10 % der Leinwandhöhe
                      // höher (≈ 86 px bei 864), mehr Platz zwischen Blase und Kopf.
  bgColor: "#9a9a9a", // nur Desktop-Testmodus (Debug-Overlays: NUR per ?debug, kein Key hier)
};

// Tracking-Glättung (Tracker 8lerp, js/tracker8lerp.js). Alte Presets mit
// weiteren Schlüsseln laden weiter (applyTuning hängt sie an, sie wirken
// nirgends). Toggle-Nummern = Reihenfolge im Dev-Panel (Block
// „Tracking-Features"): 1 · 5 · 7 (GYRO.enabled) · 10; ?stats nennt sie in
// der Flip-Zeile.
export const STAB = {
  // --- Feature-Schalter (Dev-Panel „Tracking-Features an/aus") ---------------
  enabled: true,     // 1 Glättung (false = Messung 1:1, τ ohne Wirkung)
  nanGuard: true,    // 5 kaputte Kamera-Transformationen im Frame überspringen
                     //   (experience.js getCamLocal; false = alter Verschwinde-Bug möglich!)
  gravityArbiter: true, // 10 Schwerkraft-Schiedsrichter gegen den „Pose-Flip" (2026-09-15):
                        //   die ebene Pose-Schätzung hat zwei Lösungen; 8th Wall liefert
                        //   manchmal stabil die gespiegelte (Karte um 2θ gekippt, Figur liegt
                        //   flach zum Betrachter, Kopf unten). Aus der Rohpose wird die
                        //   Spiegel-Kandidatin berechnet und die Lage gewählt, deren Normale
                        //   nach „oben" zeigt (js/poseArbiter.js): Erd-oben aus der Gyro-Lage,
                        //   wo frei vorhanden, sonst Bildschirm-oben.
  // 7 = GYRO.enabled (unten)
  // SCHWERKRAFT-SCHIEDSRICHTER (2026-09-15): Hysterese — die Spiegel-Kandidatin
  // gewinnt erst, wenn ihr Oben-Anteil (Normale im Oben-Frame, 1 = senkrecht
  // nach oben) um mehr als arbiterMargin über dem der Rohpose liegt. Nahe der
  // Frontalsicht sind beide Kandidaten gleich → kein Umschalten, kein Flattern.
  arbiterMargin: 0.15,
  // TRACKER „8lerp" (2026-10-13, js/tracker8lerp.js): Zeitkonstante
  // des Lerp/Slerp auf die letzte Messung, in ms. Die Engine misst alle 33–50 ms
  // (20–30 Hz) — τ in derselben Größe glättet die Treppe, Nachlauf bei
  // gleichmäßiger Bewegung ≈ τ. 0 = Messung 1:1.
  lerpPosMs: 50,
  lerpRotMs: 50,
};

// Aktivier-Phase (ActivationFX, UI-Update 2026-09-03): vier gelbe Eck-Marker
// auf den Kartenecken, wabern leicht auf und ab; beim Tap ploppen sie auf und
// faden (dann kommt die Figur).
export const ACTFX = {
  markerSize: 0.14,    // Kantenlänge der Marker (Anteil Kartenbreite; Figma: 32 px bei ~230 px Karte)
  bobHeight: 0.05,     // Hub des Waberns (Anteil Kartenbreite)
  bobSec: 1.6,         // Periode des Waberns (s)
  burstSec: 0.35,      // Dauer des Aufploppens beim Tap bis zur Figur
  color: "#fced62",    // Marker-Füllung (Figma-Gelb)
  outline: "#000000",  // Marker-Kontur
  outlineWidth: 4.44,  // Konturstärke in viewBox-Einheiten (32,59 = Marker-Kante)
  // Handy-Icon springt beim Erkennen aus dem Panel und hüpft auf der Karten-
  // mitte (2026-09-04).
  hopper: true,
  iconHeight: 0.68,    // Icon-Höhe (Anteil Kartenbreite, × SCENE.figureScale); 2026-10-09
  hopHeight: 0.12,     // Sprunghöhe (Anteil Kartenbreite)
  hopSec: 0.32,        // Dauer eines Sprungs
  squashSec: 0.14,     // Stauchen beim Aufkommen
  hopPauseSec: 0.9,    // Pause zwischen den Sprüngen
  dropHeight: 0.6,     // Landeanflug: Starthöhe (Anteil Kartenbreite)
  dropSec: 0.4,        // Dauer des Landeanflugs
  shadowW: 1.0,        // Schatten-Rechteck: Breite (Anteil Icon-Breite), 50 % Deckkraft, direkt unter dem Icon
  shadowD: 0.35,       // Schatten-Rechteck: Tiefe (Anteil Icon-Breite)
};

// Sound-Design (js/sound.js → tiks, js/vendor/tiks.js): prozedurale UI-Sounds,
// reine Web-Audio-Synthese — keine Audio-Dateien, kein Netzwerk. Das Theme
// färbt ALLE Sounds gemeinsam ("arcade" = 8-bit/Chiptune, passt zum Pixel-Look).
export const SOUND = {
  enabled: true,
  theme: "arcade",   // "soft" | "crisp" | "arcade" | "glass"
  volume: 0.3,       // 0–1 (tiks-Default 0.3 — dezent), Master für UI + Blasen-Ton
  // Anfangston einer Antwort (sound.bubbleOpen, 2026-10-14): zwei
  // steigende Töne (Quinte) wie das Textbox-„Blip" alter RPGs, nur auf Seite 1.
  bubblePitch: 660,    // erster Ton (Hz), der zweite liegt eine Quinte höher
  bubbleToneMs: 45,    // Länge je Ton (ms)
  bubbleGapMs: 40,     // Abstand der Toneinsätze (ms) — zusammen ~85 ms
  bubbleVolume: 0.4,   // Pegel relativ zum Master (volume × bubbleVolume)
};

// Gyro (js/gyroFusion.js): liefert nur noch die Lage der Kamera für den
// Schwerkraft-Schiedsrichter (Referenz „oben"), wo sie ohne Abfrage vorliegt
// (Android); iOS ohne Bewegungsabfrage liefert keine Events → Bildschirm-oben.
// Kill-Switch zusätzlich per ?nogyro.
export const GYRO = {
  enabled: true,         // 7 Lage-Events lesen (false = Schiedsrichter immer Bildschirm-oben)
};

// Kamera: Die 8th-Wall-Engine wählt die Auflösung selbst (geräteabhängige
// Constraint-Leiter mit Retry); gelieferte Auflösung in ?stats ablesen.
export const CAM = {
  maxPixelRatio: 2,      // Canvas-Cap (2026-07-14): arSession.js setzt die
                         // Canvas-Pixelgröße = CSS-Größe × min(devicePixelRatio, Cap)
                         // — Cap 2 statt 3 auf iPhones gibt der Vision-Schleife GPU-Luft.
};

export const ALL = { TYPO, FACE, IDLE, ACT, CHOREO, SCENE, STAB, GYRO, ACTFX, CAM, SOUND };

/* Schalter sind Booleans. Ältere Presets tragen noch die Strings "ja"/"nein"
   (tuning.json, Dev-Panel-Presets, Regler-Stand in localStorage); deshalb
   läuft jedes Einspielen über applyTuning(), das sie in true/false übersetzt.
   Andere Strings (SOUND.theme, Farben, Posen) bleiben unberührt. */
export function uebersetzeSchalter(block) {
  const out = {};
  for (const [k, v] of Object.entries(block)) out[k] = v === "ja" ? true : v === "nein" ? false : v;
  return out;
}
export function applyTuning(s) {
  if (!s || typeof s !== "object") return false;
  for (const [name, obj] of Object.entries(ALL)) {
    if (s[name] && typeof s[name] === "object") Object.assign(obj, uebersetzeSchalter(s[name]));
  }
  return true;
}

/* Optional: tuning.json (Preset-Export aus dem Dev-Panel) im Repo-Root
   überschreibt die Defaults — nur für Tuning-Sessions (Dev-Panel → Export,
   Datei daneben legen, testen). */
export async function loadTuning() {
  if (EXPORT_VERSION) return false; // Export-Version: nie eine tuning.json holen
  try {
    const res = await fetch("./tuning.json", { cache: "no-store" });
    if (!res.ok) return false;
    return applyTuning(await res.json());
  } catch (e) {
    return false; // Datei fehlt oder ungültig → Defaults
  }
}

/* Per-Frame-Lerps (faceCamLerp, billboardLerp) sind fps-abhängig — auf 60-fps-Äquivalent normalisieren (identisch bei 60 fps). */
export function frameLerp60(lerpPerFrame, dt) {
  return 1 - Math.pow(1 - lerpPerFrame, dt * 60);
}
