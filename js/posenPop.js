/* DETAR — PosenPop: Pop beim Posenwechsel (Rig-Viewer E38, Fassung 20/21; 2026-12-04, Michael).
   Wechselt der sichtbare Körper, ploppt die Figur kurz (Squash & Stretch): im ersten Frame gestaucht,
   dann gestreckt, ein kleiner Rückfederer, Ruhe — in Summe höchstens 300 ms (CHOREO.posenPopMs).
   Skaliert BodyPivot (liegt an den Füßen, die bleiben stehen); Kopf und Gesicht hängen darunter und
   ploppen mit, die Sprechblase (BubbleRoot unter FigureRoot) nicht.
   Reihenfolge im Render-Loop (experience.js): vorher() VOR wander.tick nimmt den Faktor des letzten
   Frames heraus (IdleWander lerpt im Ruhezustand von der aktuellen Skalierung aus — ohne das würde
   sich der Pop aufschaukeln), tick() NACH wander.tick multipliziert den neuen Faktor drauf. */
import { CHOREO } from "./config.js";

// [Anteil der Dauer, Höhe in CHOREO.posenPopAmp]: sofort gestaucht → gestreckt → Rückfederer → Ruhe
const POP_KEYS = [[0, -1], [0.35, 0.66], [0.7, -0.2], [1, 0]];

export function popWert(p) {
  for (let i = 1; i < POP_KEYS.length; i++) {
    const [t1, v1] = POP_KEYS[i];
    if (p <= t1) {
      const [t0, v0] = POP_KEYS[i - 1], u = (p - t0) / (t1 - t0);
      return v0 + ((v1 - v0) * (1 - Math.cos(Math.PI * u))) / 2;
    }
  }
  return 0;
}

export class PosenPop {
  constructor(nodes) {
    this.nodes = nodes;
    this.t = 1;            // 1 = ruht
    this.staerke = 0;
    this.basis = null;          // Skalierung vor dem Pop im letzten Frame und was danach gesetzt war
    this.an = !(typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  start(staerke = 1) {
    if (!this.an || !(CHOREO.posenPopMs > 0) || !(staerke > 0)) return;
    this.t = 0; this.staerke = staerke;
  }
  vorher() {
    // Nur zurücksetzen, wenn seitdem niemand sonst die Skalierung geändert hat (z. B. IdleWander.reset)
    const b = this.basis, sc = this.nodes.BodyPivot.scale;
    if (b && Math.abs(sc.x - b.gx) < 1e-9 && Math.abs(sc.y - b.gy) < 1e-9) { sc.x = b.x; sc.y = b.y; }
    this.basis = null;
  }
  tick(dt) {
    if (this.t >= 1) return;
    if (dt <= 0 || dt > 0.1) dt = 0.016;
    const v = popWert(this.t) * CHOREO.posenPopAmp * this.staerke, sc = this.nodes.BodyPivot.scale;
    const b = { x: sc.x, y: sc.y };
    sc.y *= 1 + v; sc.x *= 1 - v * 0.8;   // grob volumenerhaltend
    b.gx = sc.x; b.gy = sc.y; this.basis = b;
    this.t = Math.min(1, this.t + dt / (Math.min(300, CHOREO.posenPopMs) / 1000));
  }
}
