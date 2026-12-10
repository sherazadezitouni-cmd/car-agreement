import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Scene3D, usePoliceBlocs } from "../blocs/Scene3D";
import { Arbre, Cam, Lumieres, Nuages } from "../blocs/Decors";
import { PostRendu, RenduForce, RenduPhase } from "../blocs/Rendu";
import { Bloc } from "../blocs/Perso";
import { A } from "../blocs/Montage3D";
import type { V3 } from "../blocs/poses";
import type { Expr } from "../blocs/dessins";
import type { DefPerso } from "../blocs/troupe";
import { policeAnton } from "./Kit";
import { MA_TROUPE, membre } from "./ma-troupe";

// ═══════════════════════════════════════════════════════════════════════════════════════════
// LES IMAGES DE CASTING (1080 × 1920), rendues par out/casting.mjs :
//   « Casting »      : toute MA_TROUPE en pied, prénom et rôle sous chacun   → node out/casting.mjs troupe out/casting
//   « Propositions » : 2 à 6 looks côte à côte, A, B, C… pour faire choisir → node out/casting.mjs propositions <fichier.json> out/casting
//   « Portrait »     : gros plan visage + buste d'un perso, avec son prénom   → node out/casting.mjs portrait <id> out/casting
// Fond de jour léger (herbe, haie, arbres, ciel), même échelle pour tous : on voit qui est grand et qui est petit.
// ═══════════════════════════════════════════════════════════════════════════════════════════

// Complète un perso partiel (JSON des propositions) avec des valeurs par défaut.
export const completerPerso = (p: Partial<DefPerso>, id = "perso"): DefPerso => {
  const haut = p.haut ?? "#2d6fd1";
  const manche = p.manche ?? haut;
  const cheveux = p.cheveux ?? "#3a2418";
  return {
    nom: "",
    echelle: 1,
    largeurTorse: 1,
    peau: "#f0c4a4",
    iris: "#4a3a2a",
    sourcils: cheveux === "#eeeeee" ? "#cfcfcf" : cheveux,
    coiffure: "plat",
    pantalon: "#3a3f4a",
    chaussure: "#f4f4f2",
    torse: "sweat",
    ...p,
    id: p.id ?? id,
    cheveux,
    haut,
    manche,
    avantBras: p.avantBras ?? manche,
  };
};

// Petit hachage (les textures sont rangées par id : deux looks différents ne doivent jamais partager un id).
const hache = (s: string) => {
  let h = 5381;
  for (let i = 0; i < s.length; i++) {
    h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  }
  return h.toString(36);
};

// Taille de police pour qu'un texte tienne dans une largeur (mesuré avec la vraie police).
const mesureur = typeof document !== "undefined" ? document.createElement("canvas").getContext("2d") : null;
const tailleQuiTient = (texte: string, largeur: number, max: number, min = 22) => {
  if (!mesureur) {
    return max;
  }
  let t = max;
  while (t > min) {
    mesureur.font = `${t}px ${policeAnton}`;
    if (mesureur.measureText(texte).width <= largeur) {
      break;
    }
    t -= 2;
  }
  return t;
};

const CONTOUR: React.CSSProperties = { fontFamily: policeAnton, color: "#fff", paintOrder: "stroke fill", textAlign: "center", lineHeight: 1.05, whiteSpace: "nowrap" };

// Le décor léger de jour : herbe, dalle claire sous le perso, haie, petite barrière blanche, deux arbres, ciel.
const FondJour: React.FC = () => (
  <>
    <Lumieres a="jour" soleil={[6, 14, 10]} zone={8} />
    <Nuages a="jour" />
    <Bloc t={[80, 0.2, 80]} c="#8fd16a" p={[0, -0.1, 0]} arrondi={0.02} ombre={false} />
    <Bloc t={[2.6, 0.06, 2.4]} c="#ece6d8" p={[0, -0.0, 0.1]} arrondi={0.03} ombre={false} />
    <Bloc t={[2.7, 0.03, 2.5]} c="#d8d0bf" p={[0, -0.03, 0.1]} arrondi={0.01} ombre={false} />
    {/* barrière blanche et haie derrière */}
    <Bloc t={[30, 0.14, 0.12]} c="#f7f4ec" p={[0, 0.85, -3.4]} arrondi={0.03} />
    <Bloc t={[30, 0.14, 0.12]} c="#f7f4ec" p={[0, 0.45, -3.4]} arrondi={0.03} />
    {Array.from({ length: 21 }, (_, i) => (
      <Bloc key={i} t={[0.16, 1.2, 0.14]} c="#fbfaf5" p={[-10 + i, 0.6, -3.4]} arrondi={0.04} />
    ))}
    <Bloc t={[30, 1.5, 1.2]} c="#4fa64a" p={[0, 0.75, -4.6]} arrondi={0.35} />
    <Bloc t={[30, 0.5, 1.0]} c="#5cbc55" p={[0, 1.55, -4.6]} arrondi={0.22} />
    <Arbre p={[-2.6, 0, -9]} />
    <Arbre p={[2.9, 0, -11]} t={1.15} />
  </>
);

// Hauteur totale d'un perso debout, chapeau compris (pour cadrer tout le monde à la même échelle).
const EN_PLUS: Record<string, number> = { casquette: 0.36, bonnet: 0.62, "haut-de-forme": 0.98, noeud: 0.3, "serre-tete": 0.08 };
const DESSUS: Record<string, number> = { plat: 0.43, plaque: 0.17, chignon: 0.19, queue: 0.22, chauve: 0, longs: 0.13, afro: 0.54, crete: 0.6, couettes: 0.11 };
export const hauteurPerso = (d: DefPerso) => d.echelle * (3.13 + (d.chapeau && d.chapeau !== "serre-tete" && d.chapeau !== "noeud" ? EN_PLUS[d.chapeau] : (DESSUS[d.coiffure] ?? 0.3) + (d.chapeau ? EN_PLUS[d.chapeau] : 0)));

// Une petite scène 3D (une carte) : le décor, un perso de face (un peu tourné), la caméra.
const Carte3D: React.FC<{ readonly d: DefPerso; readonly l: number; readonly h: number; readonly expr?: Expr; readonly r?: number; readonly hMax: number }> = ({ d, l, h, expr = "joie", r = 0.28, hMax }) => {
  // Même échelle pour tous : le plus grand tient en entier (chapeau compris), et on voit au moins 2,2 m de large.
  const fov = 30;
  const haut = Math.max(hMax + 0.75, 2.2 / (l / h));
  const dist = haut / (2 * Math.tan((fov * Math.PI) / 360));
  const cible: V3 = [0, haut / 2 - 0.25, 0];
  return (
    <ThreeCanvas width={l} height={h} shadows gl={{ antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" }} camera={{ fov, position: [0, 2, 8] }}>
      <Cam pos={[0, cible[1] + 0.1, dist]} cible={cible} fov={fov} />
      <FondJour />
      <A a={{ d, p: [0, 0, 0], r, expr, pose: "repos" }} />
      <PostRendu phase={4} centre={[0, 1.4, 0]} force={1} />
    </ThreeCanvas>
  );
};

const FOND: React.CSSProperties = { background: "linear-gradient(180deg, #2b7fe0 0%, #8fc8ff 45%, #e9f5ff 100%)" };

const Titre: React.FC<{ readonly texte: string; readonly sous?: string }> = ({ texte, sous }) => {
  const t = tailleQuiTient(texte.toUpperCase(), 1000, 120, 50);
  return (
    <>
      <div style={{ ...CONTOUR, position: "absolute", left: 0, right: 0, top: 56, fontSize: t, WebkitTextStroke: "14px #0a0a14", textShadow: "0 8px 0 rgba(0,0,0,0.35)", textTransform: "uppercase" }}>{texte}</div>
      {sous ? <div style={{ ...CONTOUR, position: "absolute", left: 0, right: 0, top: 70 + t * 1.08, fontSize: 40, color: "#ffe066", WebkitTextStroke: "8px #0a0a14" }}>{sous}</div> : null}
    </>
  );
};

// Grille de cartes : une scène 3D par carte, et une étiquette dessous.
type Carte = { readonly d: DefPerso; readonly expr?: Expr; readonly etiquette: React.ReactNode };
const Grille: React.FC<{ readonly cartes: readonly Carte[]; readonly hautEtiquette: number; readonly haut: number }> = ({ cartes, hautEtiquette, haut }) => {
  const n = cartes.length;
  const cols = n <= 2 ? n : n === 4 ? 2 : 3;
  const rangs = Math.ceil(n / cols);
  const ecart = 20;
  const l = Math.floor((1020 - (cols - 1) * ecart) / cols);
  const h = Math.floor(Math.min(l / 0.52, rangs === 1 ? 1150 : 640, (1920 - haut - 40 - (rangs - 1) * ecart) / rangs - hautEtiquette));
  const total = rangs * (h + hautEtiquette) + (rangs - 1) * ecart;
  const hMax = Math.max(3.4, ...cartes.map((c) => hauteurPerso(c.d)));
  const y0 = haut + Math.max(0, (1920 - haut - 30 - total) / 2);
  return (
    <>
      {cartes.map((c, k) => {
        const rang = Math.floor(k / cols);
        const dansRang = Math.min(cols, n - rang * cols);
        const x0 = (1080 - (dansRang * l + (dansRang - 1) * ecart)) / 2;
        const x = x0 + (k - rang * cols) * (l + ecart);
        const y = y0 + rang * (h + hautEtiquette + ecart);
        return (
          <div key={k} style={{ position: "absolute", left: x, top: y, width: l, height: h + hautEtiquette }}>
            <div style={{ position: "absolute", left: 0, top: 0, width: l, height: h, borderRadius: 28, overflow: "hidden", border: "6px solid #ffffff", boxSizing: "border-box", boxShadow: "0 10px 0 rgba(10,10,20,0.35)" }}>
              <div style={{ position: "absolute", left: -6, top: -6 }}>
                <Carte3D d={c.d} l={l} h={h} expr={c.expr} hMax={hMax} />
              </div>
            </div>
            <div style={{ position: "absolute", left: 0, top: h, width: l, height: hautEtiquette }}>{c.etiquette}</div>
          </div>
        );
      })}
    </>
  );
};

const Studio: React.FC<{ readonly children: React.ReactNode }> = ({ children }) => (
  <RenduPhase.Provider value={4}>
    <RenduForce.Provider value={1}>{children}</RenduForce.Provider>
  </RenduPhase.Provider>
);

// ───────────── « Casting » : toute la troupe ─────────────
export const Casting: React.FC<{ readonly titre?: string }> = ({ titre = "Ta troupe" }) => {
  const pret = usePoliceBlocs();
  if (!pret) {
    return <AbsoluteFill style={FOND} />;
  }
  const troupe = MA_TROUPE.slice(0, 6);
  const cols = troupe.length <= 2 ? troupe.length : troupe.length === 4 ? 2 : 3;
  const l = Math.floor((1020 - (cols - 1) * 20) / cols) - 10;
  return (
    <AbsoluteFill style={FOND}>
      <Studio>
        <Titre texte={titre} sous={`${troupe.length} personnages pour toutes tes histoires`} />
        <Grille
          haut={250}
          hautEtiquette={150}
          cartes={troupe.map((m) => ({
            d: m.def,
            expr: /méchant/i.test(m.role) ? "malin" : "joie",
            etiquette: (
              <>
                <div style={{ ...CONTOUR, marginTop: 8, fontSize: tailleQuiTient(m.def.nom.toUpperCase(), l, 70, 30), WebkitTextStroke: "10px #0a0a14", textTransform: "uppercase" }}>{m.def.nom}</div>
                <div style={{ ...CONTOUR, marginTop: 4, fontSize: tailleQuiTient(m.role, l, 40, 22), color: "#ffe066", WebkitTextStroke: "7px #0a0a14" }}>{m.role}</div>
              </>
            ),
          }))}
        />
      </Studio>
    </AbsoluteFill>
  );
};

// ───────────── « Propositions » : 2 à 6 looks, A, B, C… ─────────────
export type PropsPropositions = { readonly titre?: string; readonly persos: readonly Partial<DefPerso>[] };
const LETTRES = "ABCDEF";
export const Propositions: React.FC<PropsPropositions> = ({ titre = "Quel look ?", persos }) => {
  const pret = usePoliceBlocs();
  if (!pret) {
    return <AbsoluteFill style={FOND} />;
  }
  const cols = persos.length <= 2 ? persos.length : persos.length === 4 ? 2 : 3;
  const l = Math.floor((1020 - (cols - 1) * 20) / cols) - 12;
  const liste = persos.slice(0, 6).map((p, k) => {
    const d = completerPerso(p);
    // id unique par look (sinon deux looks partagent les mêmes textures de visage et de torse)
    return { ...d, id: `${d.id}-${LETTRES[k]}-${hache(JSON.stringify(p))}` };
  });
  return (
    <AbsoluteFill style={FOND}>
      <Studio>
        <Titre texte={titre} sous="Réponds avec la lettre de ton choix" />
        <Grille
          haut={250}
          hautEtiquette={liste.some((d) => d.nom) ? 190 : 150}
          cartes={liste.map((d, k) => ({
            d,
            etiquette: (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div style={{ marginTop: 10, width: 120, height: 120, borderRadius: 60, backgroundColor: "#ffd23a", border: "7px solid #0a0a14", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: policeAnton, fontSize: 92, color: "#0a0a14", lineHeight: 1 }}>{LETTRES[k]}</div>
                {d.nom ? <div style={{ ...CONTOUR, marginTop: 6, fontSize: tailleQuiTient(d.nom, l, 38, 20), WebkitTextStroke: "7px #0a0a14" }}>{d.nom}</div> : null}
              </div>
            ),
          }))}
        />
      </Studio>
    </AbsoluteFill>
  );
};

// ───────────── « Portrait » : gros plan visage + buste ─────────────
export type PropsPortrait = {
  readonly id?: string; // id d'un membre de MA_TROUPE (sinon le héros)
  readonly perso?: Partial<DefPerso>; // ou un perso donné en entier (JSON)
  readonly expr?: Expr;
  readonly role?: string; // texte sous le prénom (par défaut : le rôle dans MA_TROUPE)
  readonly texte?: boolean; // false = sans prénom (image propre)
  readonly angle?: number; // rotation du perso en radians (0,22 = presque de face, 1,57 = profil, 3,14 = de dos)
};
export const Portrait: React.FC<PropsPortrait> = ({ id, perso, expr = "joie", role, texte = true, angle = 0.22 }) => {
  const pret = usePoliceBlocs();
  if (!pret) {
    return <AbsoluteFill style={FOND} />;
  }
  const m = id ? membre(id) : perso ? undefined : MA_TROUPE[0];
  const d0 = perso ? completerPerso(perso, `portrait-${hache(JSON.stringify(perso))}`) : m?.def;
  if (!d0) {
    throw new Error(`Portrait : aucun perso « ${id} » dans MA_TROUPE (ids : ${MA_TROUPE.map((x) => x.def.id).join(", ")})`);
  }
  const d = d0;
  const e = d.echelle;
  const r = angle;
  const yTete = 2.53 * e; // centre de la tête (voir tete() dans Montage3D.tsx)
  const fov = 30;
  const haut = 4.0 * e;
  const dist = haut / (2 * Math.tan((fov * Math.PI) / 360));
  const cible: V3 = [0, yTete - 0.2 * e, 0];
  const nom = d.nom || "";
  const leRole = role ?? m?.role;
  return (
    <AbsoluteFill style={FOND}>
      <Studio>
        <Scene3D cible={[0, yTete, 0]}>
          <Cam pos={[0.35 * e, cible[1] + 0.2 * e, dist]} cible={cible} fov={fov} />
          <FondJour />
          <A a={{ d, p: [0, 0, 0], r, expr, pose: "repos" }} />
        </Scene3D>
      </Studio>
      {texte && nom ? (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 520, background: "linear-gradient(180deg, rgba(10,10,20,0) 0%, rgba(10,10,20,0.55) 60%, rgba(10,10,20,0.75) 100%)" }} />
          <div style={{ ...CONTOUR, position: "absolute", left: 0, right: 0, bottom: leRole ? 190 : 120, fontSize: tailleQuiTient(nom.toUpperCase(), 980, 200, 60), WebkitTextStroke: "18px #0a0a14", textShadow: "0 10px 0 rgba(0,0,0,0.4)", textTransform: "uppercase" }}>{nom}</div>
          {leRole ? <div style={{ ...CONTOUR, position: "absolute", left: 0, right: 0, bottom: 100, fontSize: tailleQuiTient(leRole, 980, 70, 30), color: "#ffe066", WebkitTextStroke: "10px #0a0a14" }}>{leRole}</div> : null}
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// Exemple de propositions (affiché dans le studio Remotion, et si casting.mjs ne reçoit pas de fichier).
export const EXEMPLE_PROPOSITIONS: PropsPropositions = {
  titre: "Quel look pour ton héros ?",
  persos: [
    { echelle: 0.74, coiffure: "crete", cheveux: "#1e1a18", peau: "#c68a5e", haut: "#4cc94a", sacADos: "#ff8a1f" },
    { echelle: 0.74, coiffure: "couettes", cheveux: "#c0632a", rousseur: true, haut: "#ff6fa8", torse: "gilet-court", chapeau: "noeud", couleurChapeau: "#ffd23a" },
    { echelle: 0.74, coiffure: "plat", cheveux: "#e0b860", haut: "#2d6fd1", chapeau: "bonnet", couleurChapeau: "#e2453c", echarpe: "#f2c230" },
  ],
};
