import * as THREE from "three";
import type { DefPerso } from "./troupe";

// Textures dessinées au canvas (visages, torses, écran du front, façades), mises en cache par clé.

const cache = new Map<string, THREE.CanvasTexture>();

export const toile = (cle: string, l: number, h: number, dessine: (c: CanvasRenderingContext2D) => void, repete?: [number, number]) => {
  let t = cache.get(cle);
  if (!t) {
    const cv = document.createElement("canvas");
    cv.width = l;
    cv.height = h;
    const c = cv.getContext("2d");
    if (!c) {
      throw new Error("canvas 2D indisponible");
    }
    dessine(c);
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    if (repete) {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repete[0], repete[1]);
    }
    cache.set(cle, t);
  }
  return t;
};

const rrect = (c: CanvasRenderingContext2D, x: number, y: number, l: number, h: number, r: number) => {
  c.beginPath();
  c.roundRect(x, y, l, h, r);
};

const ovale = (c: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number) => {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
};

// Teinte plus sombre / plus claire d'une couleur hex.
export const nuance = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
  const r = f((n >> 16) & 255);
  const g = f((n >> 8) & 255);
  const b = f(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
};

// ---------------------------------------------------------------- Visage

export type Expr =
  | "neutre"
  | "joie"
  | "rire"
  | "choc"
  | "colere"
  | "triste"
  | "malin"
  | "gene"
  | "panique"
  | "froid"
  | "tendre"
  | "fier"
  | "poisson";

const SOURCILS: Record<Expr, { dy: number; a: number; dy2?: number; a2?: number }> = {
  neutre: { dy: 0, a: 0 },
  joie: { dy: -10, a: -0.1 },
  rire: { dy: -14, a: -0.12 },
  choc: { dy: -22, a: -0.12 },
  colere: { dy: 10, a: 0.4 },
  triste: { dy: -6, a: -0.34 },
  malin: { dy: -20, a: -0.22, dy2: 6, a2: 0.14 },
  gene: { dy: -10, a: -0.26 },
  panique: { dy: -20, a: -0.3 },
  froid: { dy: 8, a: 0.04 },
  tendre: { dy: -8, a: -0.22 },
  fier: { dy: -6, a: 0.08 },
  poisson: { dy: -24, a: -0.2 },
};

const BOUCHE_SOMBRE = "#4a1a22";
const LANGUE = "#e0636e";

const dents = (c: CanvasRenderingContext2D, cx: number, y: number, l: number, h: number, ecart: boolean) => {
  c.fillStyle = "#fff";
  c.fillRect(cx - l / 2, y, l, h);
  if (ecart) {
    c.fillStyle = BOUCHE_SOMBRE;
    c.fillRect(cx - 5, y, 10, h);
  }
};

// Bouche en « D » ouverte (sourire, rire, parole).
const boucheD = (c: CanvasRenderingContext2D, cx: number, cy: number, l: number, h: number, d: DefPerso, dentsHaut = true) => {
  const g = cx - l / 2;
  const dr = cx + l / 2;
  c.beginPath();
  c.moveTo(g, cy);
  c.quadraticCurveTo(cx, cy - h * 0.12, dr, cy);
  c.bezierCurveTo(dr - l * 0.05, cy + h * 1.25, g + l * 0.05, cy + h * 1.25, g, cy);
  c.closePath();
  c.fillStyle = BOUCHE_SOMBRE;
  c.fill();
  c.save();
  c.clip();
  if (dentsHaut) {
    dents(c, cx, cy - h * 0.2, l, h * 0.42, !!d.dentsBonheur);
  }
  ovale(c, cx, cy + h * 1.05, l * 0.32, h * 0.38);
  c.fillStyle = LANGUE;
  c.fill();
  c.restore();
  c.lineWidth = 9;
  c.strokeStyle = d.levres ?? BOUCHE_SOMBRE;
  c.lineJoin = "round";
  c.beginPath();
  c.moveTo(g, cy);
  c.quadraticCurveTo(cx, cy - h * 0.12, dr, cy);
  c.bezierCurveTo(dr - l * 0.05, cy + h * 1.25, g + l * 0.05, cy + h * 1.25, g, cy);
  c.closePath();
  c.stroke();
};

const boucheO = (c: CanvasRenderingContext2D, cx: number, cy: number, l: number, h: number, d: DefPerso) => {
  ovale(c, cx, cy + h / 2, l / 2, h / 2);
  c.fillStyle = BOUCHE_SOMBRE;
  c.fill();
  c.save();
  c.clip();
  ovale(c, cx, cy + h * 0.95, l * 0.36, h * 0.3);
  c.fillStyle = LANGUE;
  c.fill();
  c.restore();
  ovale(c, cx, cy + h / 2, l / 2, h / 2);
  c.lineWidth = 9;
  c.strokeStyle = d.levres ?? BOUCHE_SOMBRE;
  c.stroke();
};

const trait = (c: CanvasRenderingContext2D, pts: [number, number][], ep: number, couleur: string) => {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  if (pts.length === 3) {
    c.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
  } else {
    pts.slice(1).forEach((p) => c.lineTo(p[0], p[1]));
  }
  c.lineWidth = ep;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.strokeStyle = couleur;
  c.stroke();
};

const goutte = (c: CanvasRenderingContext2D, x: number, y: number, t: number) => {
  c.beginPath();
  c.moveTo(x, y - t * 1.4);
  c.bezierCurveTo(x + t, y - t * 0.2, x + t, y + t, x, y + t);
  c.bezierCurveTo(x - t, y + t, x - t, y - t * 0.2, x, y - t * 1.4);
  c.fillStyle = "#8fdcff";
  c.fill();
  c.lineWidth = 4;
  c.strokeStyle = "#3a8fc0";
  c.stroke();
  ovale(c, x - t * 0.3, y + t * 0.1, t * 0.22, t * 0.3);
  c.fillStyle = "#fff";
  c.fill();
};

export const visage = (d: DefPerso, e: Expr, bouche: number, cligne: boolean, regard: readonly [number, number], larmes = false, rouges = false) => {
  const rx = Math.round(regard[0] * 4) / 4;
  const ry = Math.round(regard[1] * 4) / 4;
  const cle = `v|${d.id}|${e}|${bouche}|${cligne ? 1 : 0}|${rx}|${ry}|${larmes ? 1 : 0}|${rouges ? 1 : 0}`;
  return toile(cle, 512, 512, (c) => {
    const S = 512;
    const sombre = "#2a1c18";
    c.fillStyle = d.peau;
    c.fillRect(0, 0, S, S);

    // Joues
    const joues = e === "colere" || e === "gene" || e === "tendre" ? "#ff6b6b" : d.joues;
    if (joues) {
      c.globalAlpha = e === "colere" || e === "gene" ? 0.5 : 0.32;
      ovale(c, 112, 392, 46, 28);
      c.fillStyle = joues;
      c.fill();
      ovale(c, 400, 392, 46, 28);
      c.fill();
      c.globalAlpha = 1;
    }

    // Les traits sont dessinés un peu plus grands que nature (lisibles sur téléphone).
    c.save();
    c.translate(256, 330);
    c.scale(1.15, 1.15);
    c.translate(-256, -330);

    // Taches de rousseur
    if (d.rousseur) {
      c.fillStyle = nuance(d.peau, -0.28);
      const pts = [
        [200, 352], [222, 366], [244, 356], [268, 356], [290, 366], [312, 352],
        [128, 352], [150, 366], [112, 372], [384, 352], [362, 366], [400, 372],
      ];
      pts.forEach(([x, y]) => {
        ovale(c, x, y, 5, 4);
        c.fill();
      });
    }

    // Grosse barbe (Greg) : sous la bouche et le long des joues.
    if (d.barbe) {
      c.fillStyle = d.barbe;
      c.beginPath();
      c.moveTo(0, 250);
      c.lineTo(46, 250);
      c.lineTo(58, 360);
      c.quadraticCurveTo(256, 330, 454, 360);
      c.lineTo(466, 250);
      c.lineTo(S, 250);
      c.lineTo(S, S);
      c.lineTo(0, S);
      c.closePath();
      c.fill();
      // Moustache
      c.fillStyle = nuance(d.barbe, -0.12);
      rrect(c, 166, 372, 180, 34, 17);
      c.fill();
    }

    // Petite barbe de trois jours au menton
    if (d.barbeCourte) {
      c.fillStyle = nuance(d.cheveux, 0.15);
      c.globalAlpha = 0.16;
      for (let i = 0; i < 30; i++) {
        const x = 196 + ((i * 37) % 120);
        const y = 470 + ((i * 53) % 34);
        ovale(c, x, y, 3, 3);
        c.fill();
      }
      c.globalAlpha = 1;
    }

    // Nez
    ovale(c, 256, 350, 16, 11);
    c.fillStyle = nuance(d.peau, d.joues ? -0.05 : -0.12);
    c.fill();
    if (d.joues && d.barbe) {
      ovale(c, 256, 348, 18, 13);
      c.fillStyle = "#ff9a8a";
      c.fill();
    }

    // Yeux rougis (elle a pleuré) : cernes rouges autour des yeux.
    if (rouges) {
      c.globalAlpha = 0.45;
      c.fillStyle = "#e0505a";
      ovale(c, 164, 300, 62, 70);
      c.fill();
      ovale(c, 348, 300, 62, 70);
      c.fill();
      c.globalAlpha = 1;
    }

    // Yeux
    const yeux: [number, number][] = [
      [164, 290],
      [348, 290],
    ];
    const grand = e === "choc" || e === "panique";
    const ferme = cligne || e === "rire";
    const paupiere = e === "froid" ? 0.42 : e === "malin" ? 0.36 : e === "fier" ? 0.22 : e === "triste" ? 0.18 : 0;
    yeux.forEach(([x, y], i) => {
      const l = grand ? 96 : 80;
      const h = grand ? 118 : 98;
      if (ferme) {
        if (e === "rire" || e === "joie") {
          trait(c, [[x - 34, y + 12], [x, y - 26], [x + 34, y + 12]], 13, sombre);
        } else {
          trait(c, [[x - 34, y + 4], [x, y + 14], [x + 34, y + 4]], 12, sombre);
        }
        return;
      }
      if (e === "tendre") {
        trait(c, [[x - 34, y + 8], [x, y - 18], [x + 34, y + 8]], 13, sombre);
        return;
      }
      rrect(c, x - l / 2, y - h / 2, l, h, l / 2);
      c.fillStyle = "#fff";
      c.fill();
      c.save();
      c.clip();
      const ir = grand ? 21 : 29;
      const px = x + (e === "poisson" ? (i === 0 ? 16 : -16) : rx * 14);
      const py = y + 6 + ry * 12;
      ovale(c, px, py, ir, ir);
      c.fillStyle = d.iris;
      c.fill();
      ovale(c, px, py, ir * 0.55, ir * 0.55);
      c.fillStyle = "#14100e";
      c.fill();
      ovale(c, px - ir * 0.32, py - ir * 0.38, ir * 0.28, ir * 0.28);
      c.fillStyle = "#fff";
      c.fill();
      if (paupiere > 0) {
        c.fillStyle = d.peau;
        c.fillRect(x - l / 2 - 2, y - h / 2 - 2, l + 4, h * paupiere + 2);
        trait(c, [[x - l / 2, y - h / 2 + h * paupiere], [x + l / 2, y - h / 2 + h * paupiere]], 9, sombre);
      }
      c.restore();
      rrect(c, x - l / 2, y - h / 2, l, h, l / 2);
      c.lineWidth = 7;
      c.strokeStyle = sombre;
      c.stroke();
      if (d.cils) {
        const s = i === 0 ? -1 : 1;
        trait(c, [[x + s * (l / 2 - 8), y - h / 2 + 14], [x + s * (l / 2 + 12), y - h / 2 - 2]], 8, sombre);
        trait(c, [[x + s * (l / 2 - 22), y - h / 2 + 4], [x + s * (l / 2 - 6), y - h / 2 - 14]], 8, sombre);
      }
    });

    // Lunettes (Sylvie) : monture rouge et chaînette dorée qui descend.
    if (d.lunettes) {
      yeux.forEach(([x, y]) => {
        rrect(c, x - 62, y - 62, 124, 118, 34);
        c.lineWidth = 11;
        c.strokeStyle = d.lunettes!;
        c.stroke();
      });
      trait(c, [[226, 280], [256, 270], [286, 280]], 10, d.lunettes);
      c.setLineDash([8, 9]);
      trait(c, [[102, 300], [86, 420], [70, S]], 6, "#e8b93a");
      trait(c, [[410, 300], [426, 420], [442, S]], 6, "#e8b93a");
      c.setLineDash([]);
    }

    // Sourcils
    const sc = SOURCILS[e];
    yeux.forEach(([x, y], i) => {
      const dy = i === 0 ? sc.dy : (sc.dy2 ?? sc.dy);
      const a = i === 0 ? sc.a : (sc.a2 ?? sc.a);
      c.save();
      c.translate(x, y - 82 + dy);
      c.rotate(i === 0 ? a : -a);
      rrect(c, -52, -12, 104, 24, 12);
      c.fillStyle = d.sourcils;
      c.fill();
      c.restore();
    });

    // Larmes / sueur
    if (e === "triste" || larmes) {
      c.fillStyle = "#8fdcff";
      c.globalAlpha = 0.95;
      rrect(c, 138, 330, 22, 182, 11);
      c.fill();
      rrect(c, 352, 330, 22, 182, 11);
      c.fill();
      c.globalAlpha = 1;
    }
    if (e === "choc" || e === "panique" || e === "gene") {
      goutte(c, 44, 236, 20);
      goutte(c, 470, 262, 16);
    }

    // Bouche
    const cx = 256;
    const cy = 412;
    const contour = d.levres ?? BOUCHE_SOMBRE;
    if (bouche > 0) {
      if (e === "colere") {
        // cri de colère : bouche rectangulaire ouverte, dents du haut et du bas (jamais un sourire)
        const h = 30 + bouche * 16;
        rrect(c, cx - 76, cy - 16, 152, h, 14);
        c.fillStyle = BOUCHE_SOMBRE;
        c.fill();
        c.fillStyle = "#fff";
        c.fillRect(cx - 66, cy - 12, 132, 12);
        c.fillRect(cx - 62, cy - 16 + h - 14, 124, 10);
        rrect(c, cx - 76, cy - 16, 152, h, 14);
        c.lineWidth = 8;
        c.strokeStyle = contour;
        c.stroke();
      } else if (e === "joie" || e === "rire" || e === "fier") {
        boucheD(c, cx, cy - 6, 150, 34 + bouche * 16, d);
      } else if (e === "choc" || e === "panique") {
        boucheO(c, cx, cy - 18, 74, 60 + bouche * 22, d);
      } else if (e === "froid") {
        // parole ferme et grave : bouche droite qui s'ouvre à peine
        rrect(c, cx - 56, cy - 8, 112, 10 + bouche * 12, 8);
        c.fillStyle = BOUCHE_SOMBRE;
        c.fill();
        c.lineWidth = 7;
        c.strokeStyle = contour;
        c.stroke();
      } else {
        boucheD(c, cx, cy - 4, 96 + bouche * 10, 18 + bouche * 22, d, bouche > 1);
      }
      c.restore();
      return;
    }
    switch (e) {
      case "joie":
        boucheD(c, cx, cy - 6, 150, 44, d);
        break;
      case "rire":
        boucheD(c, cx, cy - 12, 176, 70, d);
        break;
      case "fier":
        boucheD(c, cx, cy - 4, 140, 30, d);
        break;
      case "choc":
        boucheO(c, cx, cy - 22, 78, 96, d);
        break;
      case "panique": {
        rrect(c, cx - 82, cy - 22, 164, 50, 14);
        c.fillStyle = "#fff";
        c.fill();
        c.lineWidth = 8;
        c.strokeStyle = BOUCHE_SOMBRE;
        c.stroke();
        trait(c, [[cx - 82, cy + 3], [cx + 82, cy + 3]], 5, BOUCHE_SOMBRE);
        break;
      }
      case "colere": {
        rrect(c, cx - 78, cy - 18, 156, 46, 12);
        c.fillStyle = "#fff";
        c.fill();
        c.lineWidth = 8;
        c.strokeStyle = BOUCHE_SOMBRE;
        c.stroke();
        trait(c, [[cx - 78, cy + 5], [cx + 78, cy + 5]], 5, BOUCHE_SOMBRE);
        [-39, 0, 39].forEach((dx) => trait(c, [[cx + dx, cy - 18], [cx + dx, cy + 28]], 5, BOUCHE_SOMBRE));
        break;
      }
      case "triste":
        trait(c, [[cx - 56, cy + 22], [cx, cy - 18], [cx + 56, cy + 22]], 12, contour);
        break;
      case "malin":
        trait(c, [[cx - 62, cy + 8], [cx + 14, cy + 22], [cx + 70, cy - 18]], 12, contour);
        break;
      case "gene":
        trait(c, [[cx - 60, cy + 6], [cx - 30, cy - 6], [cx, cy + 6], [cx + 30, cy - 6], [cx + 60, cy + 6]], 11, contour);
        break;
      case "froid":
        trait(c, [[cx - 46, cy + 4], [cx + 46, cy + 4]], 12, contour);
        break;
      case "tendre":
        trait(c, [[cx - 50, cy - 2], [cx, cy + 22], [cx + 50, cy - 2]], 11, contour);
        break;
      case "poisson": {
        // Joues gonflées et lèvres de poisson.
        [[150, 400], [362, 400]].forEach(([x, y]) => {
          ovale(c, x, y, 70, 56);
          c.fillStyle = nuance(d.peau, 0.12);
          c.fill();
          c.lineWidth = 6;
          c.strokeStyle = nuance(d.peau, -0.2);
          c.stroke();
        });
        ovale(c, cx, cy + 4, 30, 18);
        c.fillStyle = "#ff7a8a";
        c.fill();
        ovale(c, cx, cy + 30, 30, 18);
        c.fill();
        c.lineWidth = 6;
        c.strokeStyle = BOUCHE_SOMBRE;
        ovale(c, cx, cy + 4, 30, 18);
        c.stroke();
        ovale(c, cx, cy + 30, 30, 18);
        c.stroke();
        break;
      }
      default:
        trait(c, [[cx - 56, cy], [cx, cy + 22], [cx + 56, cy]], 12, contour);
    }
    c.restore();
  });
};

// Côté de la tête : peau, oreille, cheveux selon la coiffure. Le devant est à gauche du canvas.
export const coteTete = (d: DefPerso) =>
  toile(`cote|${d.id}`, 256, 256, (c) => {
    c.fillStyle = d.peau;
    c.fillRect(0, 0, 256, 256);
    const h = d.cheveux;
    if (d.coiffure === "plat") {
      c.fillStyle = h;
      c.fillRect(0, 0, 256, 34);
      c.globalAlpha = 0.5;
      c.fillRect(130, 34, 126, 60);
      c.globalAlpha = 1;
    } else if (d.coiffure === "crete") {
      // côtés rasés : une ombre de cheveux très courts
      c.fillStyle = h;
      c.globalAlpha = 0.4;
      c.fillRect(0, 0, 256, 110);
      c.globalAlpha = 1;
      c.fillRect(0, 0, 256, 22);
    } else if (d.coiffure === "queue" || d.coiffure === "chignon" || d.coiffure === "longs" || d.coiffure === "afro" || d.coiffure === "couettes") {
      c.fillStyle = h;
      c.fillRect(0, 0, 256, 38);
      c.beginPath();
      c.moveTo(70, 38);
      c.quadraticCurveTo(110, 120, 150, 200);
      c.lineTo(256, 200);
      c.lineTo(256, 0);
      c.closePath();
      c.fill();
    } else if (d.coiffure === "plaque") {
      c.fillStyle = h;
      c.fillRect(0, 0, 256, 40);
      c.beginPath();
      c.moveTo(80, 40);
      c.quadraticCurveTo(140, 110, 170, 150);
      c.lineTo(256, 150);
      c.lineTo(256, 0);
      c.closePath();
      c.fill();
    }
    if (d.barbe) {
      c.fillStyle = d.barbe;
      c.beginPath();
      c.moveTo(0, 130);
      c.lineTo(90, 120);
      c.quadraticCurveTo(110, 200, 80, 256);
      c.lineTo(0, 256);
      c.closePath();
      c.fill();
    }
    // Oreille
    rrect(c, 120, 118, 34, 52, 14);
    c.fillStyle = nuance(d.peau, -0.08);
    c.fill();
    if (d.bouclesOreilles) {
      ovale(c, 136, 172, 7, 7);
      c.fillStyle = "#f2c230";
      c.fill();
    }
  });

export const arriereTete = (d: DefPerso) =>
  toile(`dos|${d.id}`, 256, 256, (c) => {
    c.fillStyle = d.peau;
    c.fillRect(0, 0, 256, 256);
    if (d.coiffure === "chauve") {
      return;
    }
    c.fillStyle = d.cheveux;
    if (d.coiffure === "plat") {
      c.fillRect(0, 0, 256, 40);
      c.globalAlpha = 0.45;
      c.fillRect(0, 40, 256, 110);
      c.globalAlpha = 1;
    } else if (d.coiffure === "crete") {
      c.fillRect(0, 0, 256, 26);
      c.globalAlpha = 0.4;
      c.fillRect(0, 26, 256, 130);
      c.globalAlpha = 1;
    } else if (d.coiffure === "longs") {
      c.fillRect(0, 0, 256, 256);
    } else {
      c.fillRect(0, 0, 256, d.coiffure === "plaque" ? 170 : 220);
    }
  });

// ---------------------------------------------------------------- Torse (face avant)

export const torseAvant = (d: DefPerso) =>
  toile(`torse|${d.id}`, 256, 256, (c) => {
    const S = 256;
    c.fillStyle = d.haut;
    c.fillRect(0, 0, S, S);
    if (d.torse === "sweat") {
      // Col rond côtelé et bande du bas.
      c.fillStyle = nuance(d.haut, -0.16);
      c.beginPath();
      c.ellipse(128, 0, 62, 34, 0, 0, Math.PI);
      c.fill();
      c.fillStyle = d.peau;
      c.beginPath();
      c.ellipse(128, 0, 46, 22, 0, 0, Math.PI);
      c.fill();
      c.fillStyle = nuance(d.haut, -0.12);
      c.fillRect(0, S - 30, S, 30);
      c.strokeStyle = nuance(d.haut, -0.22);
      c.lineWidth = 3;
      for (let x = 6; x < S; x += 14) {
        c.beginPath();
        c.moveTo(x, S - 28);
        c.lineTo(x, S);
        c.stroke();
      }
    } else if (d.torse === "gilet-court") {
      // T-shirt blanc au centre, gilet violet court ouvert, taille haute du jean.
      c.fillStyle = "#f7f5f2";
      c.fillRect(84, 0, 88, S);
      c.fillStyle = d.pantalon;
      c.fillRect(0, S - 34, S, 34);
      c.fillStyle = "#f7f5f2";
      c.fillRect(0, S - 64, S, 30);
      c.fillStyle = d.haut;
      c.fillRect(0, 0, 84, S - 64);
      c.fillRect(172, 0, 84, S - 64);
      c.fillStyle = nuance(d.haut, -0.2);
      c.fillRect(0, S - 78, 84, 14);
      c.fillRect(172, S - 78, 84, 14);
      [50, 100, 150].forEach((y) => {
        ovale(c, 72, y, 6, 6);
        c.fillStyle = "#f2e6ff";
        c.fill();
      });
      c.fillStyle = d.peau;
      c.beginPath();
      c.ellipse(128, 0, 40, 22, 0, 0, Math.PI);
      c.fill();
    } else if (d.torse === "costume") {
      // Veste marine, gilet, chemise blanche, cravate bordeaux à pince dorée.
      c.fillStyle = "#ffffff";
      c.beginPath();
      c.moveTo(72, 0);
      c.lineTo(184, 0);
      c.lineTo(128, 150);
      c.closePath();
      c.fill();
      c.fillStyle = "#8a1f35";
      c.beginPath();
      c.moveTo(116, 8);
      c.lineTo(140, 8);
      c.lineTo(146, 120);
      c.lineTo(128, 140);
      c.lineTo(110, 120);
      c.closePath();
      c.fill();
      rrect(c, 112, 0, 32, 20, 6);
      c.fillStyle = "#6e1628";
      c.fill();
      c.fillStyle = "#f2c230";
      c.fillRect(104, 70, 48, 8);
      // Revers de la veste
      c.fillStyle = nuance(d.haut, -0.25);
      c.beginPath();
      c.moveTo(60, 0);
      c.lineTo(86, 0);
      c.lineTo(128, 170);
      c.lineTo(110, 180);
      c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(196, 0);
      c.lineTo(170, 0);
      c.lineTo(128, 170);
      c.lineTo(146, 180);
      c.closePath();
      c.fill();
      [190, 228].forEach((y) => {
        ovale(c, 128, y, 7, 7);
        c.fillStyle = "#0e1630";
        c.fill();
      });
      // Pochette
      c.fillStyle = "#ffffff";
      c.fillRect(176, 96, 34, 8);
    } else if (d.torse === "gilet-long") {
      // Tunique crème au centre, long gilet émeraude.
      c.fillStyle = "#f3e7cf";
      c.fillRect(82, 0, 92, S);
      c.fillStyle = d.peau;
      c.beginPath();
      c.ellipse(128, 0, 44, 26, 0, 0, Math.PI);
      c.fill();
      c.fillStyle = nuance(d.haut, -0.18);
      c.fillRect(74, 0, 10, S);
      c.fillRect(172, 0, 10, S);
      // Collier de la chaînette, en or
      c.setLineDash([6, 7]);
      c.strokeStyle = "#e8b93a";
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(70, 0);
      c.quadraticCurveTo(128, 70, 186, 0);
      c.stroke();
      c.setLineDash([]);
    } else if (d.torse === "polo") {
      // Polo rose : col relevé, patte boutonnée, aviateurs accrochés.
      c.fillStyle = d.peau;
      c.beginPath();
      c.moveTo(100, 0);
      c.lineTo(156, 0);
      c.lineTo(128, 52);
      c.closePath();
      c.fill();
      c.fillStyle = nuance(d.haut, 0.25);
      c.beginPath();
      c.moveTo(40, 0);
      c.lineTo(100, 0);
      c.lineTo(122, 44);
      c.lineTo(66, 30);
      c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(216, 0);
      c.lineTo(156, 0);
      c.lineTo(134, 44);
      c.lineTo(190, 30);
      c.closePath();
      c.fill();
      c.fillStyle = nuance(d.haut, -0.12);
      c.fillRect(118, 50, 20, 70);
      [66, 96].forEach((y) => {
        ovale(c, 128, y, 5, 5);
        c.fillStyle = "#ffffff";
        c.fill();
      });
      // Aviateurs dorés accrochés à la patte.
      c.strokeStyle = "#e8b93a";
      c.lineWidth = 5;
      [104, 152].forEach((x) => {
        c.beginPath();
        c.moveTo(x - 20, 64);
        c.quadraticCurveTo(x, 58, x + 20, 64);
        c.quadraticCurveTo(x + 18, 100, x, 100);
        c.quadraticCurveTo(x - 18, 100, x - 20, 64);
        c.fillStyle = "#3a3f4a";
        c.fill();
        c.stroke();
      });
      c.beginPath();
      c.moveTo(124, 64);
      c.lineTo(132, 64);
      c.stroke();
    }
  });

// ---------------------------------------------------------------- Écran du front

export const ecranFront = (texte: string, couleur: string, police: string) =>
  toile(`ecran|${texte}|${couleur}|${police}`, 640, 220, (c) => {
    c.clearRect(0, 0, 640, 220);
    rrect(c, 10, 10, 620, 200, 60);
    c.fillStyle = "rgba(14,15,24,0.96)";
    c.fill();
    c.lineWidth = 14;
    c.strokeStyle = couleur;
    c.shadowColor = couleur;
    c.shadowBlur = 24;
    c.stroke();
    c.font = `${texte.length > 8 ? 120 : 140}px ${police}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = couleur;
    c.shadowBlur = 30;
    let taille = texte.length > 8 ? 120 : 140;
    while (c.measureText(texte).width > 560 && taille > 50) {
      taille -= 6;
      c.font = `${taille}px ${police}`;
    }
    c.fillText(texte, 320, 118);
    c.shadowBlur = 0;
    c.fillStyle = "#ffffff";
    c.globalAlpha = 0.35;
    c.fillText(texte, 320, 118);
    c.globalAlpha = 1;
  });
