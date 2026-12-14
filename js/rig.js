/* =============================================================================
   DETAR — Figuren-Rig V2 (Kartenformat 3, figur.json, seit Build 114,
   2026-12-02): zugeschnittene Ebenen mit Rechteck auf der Leinwand der Figur,
   Gesicht in Kanälen (Augen, Brauen, Mund), Gesichtsmaske per Stencil,
   Rig-Daten je Figur. Der Legacy-Aufbau (Format 2: ganze Ebenen 1024 × 1536,
   drei Gesichtsbilder) ist seit Build 125 raus — die Demo-Karte ist auf Rig V2
   umgezogen. Painter's Algorithm: depthTest AUS auf allen flachen Layern,
   feste renderOrder (figurVorlage.js → ORDNUNG).
   ============================================================================= */
import * as THREE from "../vendor/three/three.module.js";
import { SCENE } from "./config.js";
import { rigDaten, TIEFE, ORDNUNG, MUENDER } from "./figurVorlage.js";

const texLoader = new THREE.TextureLoader();

function loadTex(url) {
  const t = texLoader.load(url); // (Patch-Anker build-lokal-prototyp.py — Wortlaut halten)
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/* =============================================================================
   RIG V2 (aus dem Rig-Viewer Fassung 13, Plan Abschnitt 5; E8, E21, E27, E28,
   E32, E33). Jede Ebene ist eine Plane in Ausschnittsgröße (w/H × h/H, H =
   Leinwandhöhe = 1 Figur-Einheit), platziert über ihr Rechteck [x, y, w, h]
   auf der Leinwand. Gelenke stehen in Leinwand-Pixeln, Zuschnitt und Gelenke
   passen deshalb immer zusammen.

   FigureRoot (Füße = Standpunkt, y 0) → BodyPivot → Körper je Pose
   + HeadPivot (Hals, Drehen) → HeadNod (Nick-Achse) → kopf, Maske, FaceRoot
   (EyesRoot mit augen_*, brauen_l/r, mund_*), kopf_hinten, kopf_vorne;
   BubbleRoot unter FigureRoot.

   `figur` kommt vom Kartenlader: { v2, rig, ebenen: {name: {url, rect}}, posen }.
   Pflicht sind koerper_neutral und kopf, alles andere ist optional — leere
   Plätze kosten nichts. `opts.posen` (Liste) begrenzt die Körper auf die, die
   der Dialog der Karte braucht (Grafikspeicher).
   ============================================================================= */
function makeLayer(ebene, H, renderOrder) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(ebene.rect[2] / H, ebene.rect[3] / H),
    new THREE.MeshBasicMaterial({ map: loadTex(ebene.url), transparent: true, depthTest: false, side: THREE.DoubleSide }));
  m.renderOrder = renderOrder;
  m.userData.rect = ebene.rect;
  return m;
}
/* Ebene über ihr Rechteck platzieren; bezug = Ursprung des Elternknotens in
   Leinwand-Pixeln. gespiegelt: an der Gesichtsmitte (brauen_r aus brauen_l). */
function platziere(mesh, bezug, H, spiegelAchse) {
  const [x, y, w, h] = mesh.userData.rect;
  let cx = x + w / 2;
  const cy = y + h / 2;
  if (spiegelAchse != null) cx = 2 * spiegelAchse - cx;
  mesh.position.set((cx - bezug[0]) / H, (bezug[1] - cy) / H, 0);
  mesh.scale.x = spiegelAchse != null ? -1 : 1;
}

/* Gesichtsmaske per Stencil (E32): Graustufenbild, Weiß = sichtbare Haut von
   kopf. Die Maske schreibt Stencil 1, wo sie weiß ist (alphaMap liest den
   Grauwert, alphaTest 0,5, keine Farbe); augen_*, brauen_* und mund_* zeichnen
   nur, wo Stencil = 1. Davor setzt `leer` (ganze Leinwand) den Stencil auf 0 —
   der Renderer der AR-Sitzung löscht ihn nicht (autoClear aus, arSession.js).
   Beide hängen am Kopf (HeadNod): sie drehen und nicken mit, bewegen sich aber
   NICHT mit Blick, Brauen oder Mund — eine Braue, die unter Pony oder
   Mützenrand gehoben wird, verschwindet dahinter. Ohne Stencil-Puffer besteht
   der Stencil-Test immer: die Gesichtsteile bleiben dann unbeschnitten. */
function makeMaske(ebene, rig) {
  const [W, H] = rig.leinwand;
  const tex = loadTex(ebene.url);
  tex.colorSpace = ""; // Grauwert unverändert lesen (NoColorSpace)
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  const stencil = { transparent: true, colorWrite: false, depthWrite: false, depthTest: false, side: THREE.DoubleSide,
    stencilWrite: true, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp };
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(ebene.rect[2] / H, ebene.rect[3] / H),
    new THREE.MeshBasicMaterial(Object.assign({ alphaMap: tex, alphaTest: 0.5, stencilRef: 1 }, stencil)));
  mesh.renderOrder = ORDNUNG.maske;
  mesh.userData.rect = ebene.rect;
  const leer = new THREE.Mesh(new THREE.PlaneGeometry(W / H, 1), new THREE.MeshBasicMaterial(Object.assign({ stencilRef: 0 }, stencil)));
  leer.renderOrder = ORDNUNG.maskeLeer;
  leer.userData.rect = [0, 0, W, H];
  return { mesh, leer };
}
function schneideMitMaske(mesh) {
  Object.assign(mesh.material, { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc }); // Ops bleiben Keep (Standard)
}

export function buildRig(parent, figur, opts) {
  const rig = rigDaten(figur.rig);
  const E = figur.ebenen;
  const H = rig.leinwand[1];
  const brauchtPose = opts && opts.posen ? new Set(opts.posen) : null;

  const FigureRoot = new THREE.Group();
  parent.add(FigureRoot);
  const BodyPivot = new THREE.Group();
  FigureRoot.add(BodyPivot);

  const bodies = {};
  for (const [name, ebene] of Object.entries(E)) {
    if (name.indexOf("koerper_") !== 0) continue;
    const pose = name.slice(8);
    if (brauchtPose && pose !== "neutral" && !brauchtPose.has(pose)) continue;
    const b = makeLayer(ebene, H, ORDNUNG.koerper);
    b.visible = pose === "neutral";
    BodyPivot.add(b);
    bodies[pose] = b;
  }

  const HeadPivot = new THREE.Group();
  BodyPivot.add(HeadPivot);
  const HeadNod = new THREE.Group();
  HeadPivot.add(HeadNod);
  const Head = makeLayer(E.kopf, H, ORDNUNG.kopf);
  HeadNod.add(Head);

  const FaceRoot = new THREE.Group(); // eine Tiefenstufe für Augen, Brauen, Mund
  HeadNod.add(FaceRoot);
  const EyesRoot = new THREE.Group(); // verschiebt sich mit dem Blick (E18)
  FaceRoot.add(EyesRoot);
  const eyes = {};
  for (const z of ["neutral", "zu"]) {
    if (!E["augen_" + z]) continue;
    eyes[z] = makeLayer(E["augen_" + z], H, ORDNUNG.augen);
    EyesRoot.add(eyes[z]);
  }
  // Brauen: je Seite ein Bild in Ruhelage (E28). Fehlt brauen_r, wird brauen_l
  // an der Gesichtsmitte gespiegelt gezeichnet (E33: genau das schreibt der Export).
  const brows = {};
  if (E.brauen_l) brows.l = makeLayer(E.brauen_l, H, ORDNUNG.brauen);
  if (E.brauen_r) brows.r = makeLayer(E.brauen_r, H, ORDNUNG.brauen);
  else if (E.brauen_l) { brows.r = makeLayer(E.brauen_l, H, ORDNUNG.brauen); brows.r.userData.gespiegelt = true; }
  for (const b of Object.values(brows)) FaceRoot.add(b);
  const mouths = {};
  for (const z of MUENDER) {
    if (!E["mund_" + z]) continue;
    mouths[z] = makeLayer(E["mund_" + z], H, ORDNUNG.mund);
    mouths[z].visible = z === "neutral";
    FaceRoot.add(mouths[z]);
  }
  if (eyes.zu) eyes.zu.visible = false;

  const gesichtsteile = [...Object.values(eyes), ...Object.values(brows), ...Object.values(mouths)];
  let maske = null;
  if (E.maske) {
    maske = makeMaske(E.maske, rig);
    HeadNod.add(maske.leer, maske.mesh);
    for (const m of gesichtsteile) schneideMitMaske(m);
  }

  // Optionale Plätze (E27, E32): hängen am Kopf. kopf_hinten wird trotzdem VOR
  // dem Körper gezeichnet und liegt in z hinter dem Kopf; kopf_vorne ist reserviert.
  const KopfHinten = E.kopf_hinten ? makeLayer(E.kopf_hinten, H, ORDNUNG.kopfHinten) : null;
  const KopfVorne = E.kopf_vorne ? makeLayer(E.kopf_vorne, H, ORDNUNG.vorne) : null;
  if (KopfHinten) HeadNod.add(KopfHinten);
  if (KopfVorne) HeadNod.add(KopfVorne);

  const BubbleRoot = new THREE.Group();
  FigureRoot.add(BubbleRoot);

  const nodes = {
    rig,
    FigureRoot, BodyPivot, HeadPivot, HeadNod, Head, FaceRoot, EyesRoot, BubbleRoot,
    bodies, eyes, brows, mouths, maske, KopfHinten, KopfVorne,
    tapMeshes: [...Object.values(bodies), Head],
  };
  applyRigDaten(nodes);
  return nodes;
}

/* Rig-Daten → Knoten. Gelenke verschieben nur die Drehpunkte, die Grafik bleibt
   stehen (Pivot-Technik). Nach einer Änderung an nodes.rig erneut rufen. */
export function applyRigDaten(nodes) {
  const rig = nodes.rig;
  const H = rig.leinwand[1];
  const kopf = [rig.hals[0], rig.nickAchse];
  const fs = SCENE.figureScale ?? 1, fg = SCENE.figurGroesse ?? 1; // fg: nur die Figur (Build 116)
  nodes.FigureRoot.position.set(0, 0, 0); // Füße = Standpunkt auf der Karte
  nodes.FigureRoot.scale.setScalar(0.12759215518606418 * fs * fg * (rig.groesse || 1)); // Einheit wie Legacy, × Faktor der Figur (E20)
  for (const b of Object.values(nodes.bodies)) platziere(b, rig.fuss, H);
  nodes.HeadPivot.position.set((rig.hals[0] - rig.fuss[0]) / H, (rig.fuss[1] - rig.hals[1]) / H, TIEFE.kopf);
  nodes.HeadNod.position.set(0, (rig.hals[1] - rig.nickAchse) / H, 0);
  platziere(nodes.Head, kopf, H);
  nodes.FaceRoot.position.set(0, 0, TIEFE.gesicht);
  for (const m of [...Object.values(nodes.eyes), ...Object.values(nodes.mouths)]) platziere(m, kopf, H);
  for (const m of Object.values(nodes.brows)) {
    platziere(m, kopf, H, m.userData.gespiegelt ? rig.gesichtsmitte : null);
    m.userData.basis = m.position.clone(); // Ruhelage; die Zustände bewegen die Braue davon weg (gesicht.js)
  }
  if (nodes.maske) {
    platziere(nodes.maske.mesh, kopf, H);
    platziere(nodes.maske.leer, kopf, H);
    nodes.maske.mesh.position.z = nodes.maske.leer.position.z = TIEFE.maske;
  }
  if (nodes.KopfHinten) { platziere(nodes.KopfHinten, kopf, H); nodes.KopfHinten.position.z = -TIEFE.kopfHinten; }
  if (nodes.KopfVorne) { platziere(nodes.KopfVorne, kopf, H); nodes.KopfVorne.position.z = TIEFE.vorne; }
  // Build 116: Blase um SCENE.blaseHoeher (Anteil der Leinwandhöhe) höher; Größe ohne figurGroesse
  nodes.BubbleRoot.position.set((rig.blase.x - rig.fuss[0]) / H, (rig.fuss[1] + rig.blase.ueber) / H + (SCENE.blaseHoeher ?? 0), TIEFE.kopf);
  nodes.BubbleRoot.scale.setScalar(rig.blase.skalierung / fg);
  nodes.FIGURE_HOME = { pos: nodes.FigureRoot.position.clone(), scale: nodes.FigureRoot.scale.clone() };
}
