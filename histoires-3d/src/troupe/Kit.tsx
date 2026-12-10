import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SERRE } from "../theme";
import { Bruit, Voix } from "../front/Fx";
import type { VoixScene } from "../front/Scene";
import { NEON, policeChiffres, policeTitre, SOMBRE } from "../front/style";

// Kit « troupe » : Shorts faits d'images cartoon générées (ChatGPT) avec la troupe récurrente.
// Une image toutes les 1 à 2 s, animée au montage (zoom lent, coup de zoom à chaque coupe, secousses),
// le chiffre posé sur le front vide, un bandeau de compteurs en haut et de gros sous-titres au centre.

export const { fontFamily: policeAnton } = loadAnton("normal", { weights: ["400"], subsets: ["latin", "latin-ext"] });

// Chiffre lumineux posé sur un front (coordonnées en pixels de l'image source).
export type Front = {
  readonly x: number;
  readonly y: number;
  readonly texte: string;
  readonly couleur?: string;
  readonly taille?: number; // hauteur du texte en pixels de l'image (défaut 44)
  readonly eclat?: number; // 0 à 1 : halo plus fort
  readonly des?: number; // image (dans le plan) où le chiffre apparaît
};

export type Plan = {
  readonly a: number; // image de début, dans la scène
  readonly src: string; // chemin dans public/
  readonly l?: number; // largeur de l'image source (défaut 1024)
  readonly h?: number; // hauteur de l'image source (défaut 1536)
  readonly de?: readonly [number, number, number]; // centre x, y (pixels source) et zoom au début du plan
  readonly vers?: readonly [number, number, number]; // à la fin du plan
  readonly fronts?: readonly Front[];
  readonly secousse?: boolean;
  readonly flou?: boolean; // fond flouté (pour poser un téléphone, une carte…)
  readonly calque?: React.ReactNode; // au-dessus de l'image, en coordonnées écran (bulle, téléphone…)
};

const EtiquetteFront: React.FC<{ readonly f: Front; readonly t: number }> = ({ f, t }) => {
  const couleur = f.couleur ?? NEON.rouge;
  const taille = f.taille ?? 44;
  const debut = f.des ?? 0;
  if (t < debut) {
    return null;
  }
  const pop = interpolate(t - debut, [0, 4, 8], [0.3, 1.15, 1], SERRE);
  const eclat = f.eclat ?? 0;
  const pulse = eclat > 0 ? 1 + Math.sin(t / 4) * 0.04 * eclat : 1;
  return (
    <div
      style={{
        position: "absolute",
        left: f.x,
        top: f.y,
        transform: "translate(-50%, -50%)",
        scale: String(pop * pulse),
        padding: `${taille * 0.12}px ${taille * 0.42}px`,
        borderRadius: taille * 0.38,
        backgroundColor: "rgba(17,18,27,0.93)",
        border: `${Math.max(2, taille * 0.07)}px solid ${couleur}`,
        boxShadow: `0 0 ${taille * (0.5 + eclat)}px ${couleur}${eclat > 0 ? "cc" : "77"}`,
        fontFamily: policeChiffres,
        fontWeight: 800,
        fontSize: taille,
        lineHeight: 1.15,
        color: couleur,
        textShadow: `0 0 ${taille * 0.25}px ${couleur}`,
        whiteSpace: "nowrap",
      }}
    >
      {f.texte}
    </div>
  );
};

// Une image plein écran (recadrée en « cover » 9:16), qui glisse de `de` à `vers` pendant `duree` images.
export const Cadre: React.FC<{ readonly p: Plan; readonly t: number; readonly duree: number }> = ({ p, t, duree }) => {
  const { width: W, height: Hc } = useVideoConfig();
  const l = p.l ?? 1024;
  const h = p.h ?? 1536;
  const de = p.de ?? [l / 2, h / 2, 1];
  const vers = p.vers ?? [de[0], de[1], de[2] * 1.06];
  const k = interpolate(t, [0, Math.max(1, duree)], [0, 1], { ...SERRE, easing: Easing.inOut(Easing.quad) });
  const cx = de[0] + (vers[0] - de[0]) * k;
  const cy = de[1] + (vers[1] - de[1]) * k;
  // Coup de zoom à la coupe : l'image arrive un peu trop grande et se pose.
  const coup = interpolate(t, [0, 7], [1.08, 1], { ...SERRE, easing: Easing.out(Easing.cubic) });
  const z = (de[2] + (vers[2] - de[2]) * k) * coup;
  const S = Math.max(W / l, Hc / h) * z;
  let gauche = W / 2 - cx * S;
  let haut = Hc / 2 - cy * S;
  gauche = Math.min(0, Math.max(W - l * S, gauche));
  haut = Math.min(0, Math.max(Hc - h * S, haut));
  let dx = 0;
  let dy = 0;
  if (p.secousse && t < 14) {
    const amorti = 1 - t / 14;
    dx = Math.sin(t * 2.7) * 26 * amorti;
    dy = Math.cos(t * 3.3) * 16 * amorti;
  }
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#111" }}>
      <div style={{ position: "absolute", left: gauche + dx, top: haut + dy, width: l, height: h, transformOrigin: "0 0", scale: String(S), filter: p.flou ? "blur(10px) brightness(0.7)" : undefined }}>
        <Img src={staticFile(p.src)} style={{ width: l, height: h, display: "block" }} />
        {(p.fronts ?? []).map((f, i) => (
          <EtiquetteFront key={i} f={f} t={t} />
        ))}
      </div>
      {p.calque}
    </AbsoluteFill>
  );
};

// Enchaîne les plans d'une scène : le plan actif est le dernier dont `a` est passé.
export const Plans: React.FC<{ readonly plans: readonly Plan[]; readonly fin: number; readonly whoosh?: boolean }> = ({ plans, fin, whoosh = false }) => {
  const frame = useCurrentFrame();
  const i = Math.max(0, plans.reduce((dernier, q, k) => (frame >= q.a ? k : dernier), 0));
  const p = plans[i];
  const suivant = i + 1 < plans.length ? plans[i + 1].a : fin;
  return (
    <>
      <Cadre p={p} t={frame - p.a} duree={suivant - p.a} />
      {whoosh ? plans.map((q, k) => (k > 0 ? <Bruit key={k} nom="whoosh" a={q.a} volume={0.12} /> : null)) : null}
    </>
  );
};

// Bandeau de compteurs en haut (style jeu vidéo), toujours présent.
export type Compteur = {
  readonly icone: string;
  readonly label: string;
  readonly valeur: string;
  readonly couleur: string;
  readonly change?: number; // image (dans la scène) où la valeur vient de changer : petit « pop »
  readonly jauge?: number; // 0 à 1 : jauge sous la valeur
};

export const Hud: React.FC<{ readonly compteurs: readonly Compteur[] }> = ({ compteurs }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 36, right: 36, top: 70, display: "flex", gap: 16, justifyContent: "center" }}>
      {compteurs.map((c) => {
        const t = c.change === undefined ? 99 : frame - c.change;
        const pop = t >= 0 ? interpolate(t, [0, 4, 10], [1, 1.22, 1], SERRE) : 1;
        const flash = t >= 0 && t < 12 ? 1 - t / 12 : 0;
        return (
          <div
            key={c.label}
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: "12px 18px",
              borderRadius: 26,
              backgroundColor: "rgba(17,18,27,0.86)",
              border: `4px solid ${c.couleur}`,
              boxShadow: `0 8px 0 rgba(0,0,0,0.35), 0 0 ${20 + flash * 40}px ${c.couleur}${flash > 0 ? "cc" : "55"}`,
            }}
          >
            <div style={{ fontSize: 50, lineHeight: 1 }}>{c.icone}</div>
            <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
              <div style={{ fontFamily: policeTitre, fontWeight: 900, fontSize: 24, color: "#cfd3de", letterSpacing: 1.5, whiteSpace: "nowrap" }}>{c.label}</div>
              <div style={{ fontFamily: policeAnton, fontSize: 58, lineHeight: 1.05, color: c.couleur, textShadow: `0 0 14px ${c.couleur}`, scale: String(pop), transformOrigin: "0 50%", whiteSpace: "nowrap" }}>{c.valeur}</div>
              {c.jauge === undefined ? null : (
                <div style={{ marginTop: 6, height: 10, width: 170, borderRadius: 5, backgroundColor: "#2a2d3d", overflow: "hidden" }}>
                  <div style={{ height: 10, width: `${Math.round(Math.min(1, Math.max(0, c.jauge)) * 100)}%`, backgroundColor: c.couleur }} />
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

type Caption = { readonly text: string; readonly startMs: number; readonly endMs: number };

// Gros sous-titres au centre, 1 ou 2 mots à la fois (mots *étoilés* en jaune).
export const SousTitresCentre: React.FC<{ readonly blocs: readonly Caption[]; readonly y?: number }> = ({ blocs, y = 1180 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const actif = blocs.find((b) => ms >= b.startMs && ms < b.endMs);
  if (!actif) {
    return null;
  }
  const mots: { texte: string; jaune: boolean }[] = [];
  actif.text
    .replace(/[«»]/g, "")
    .split("*")
    .forEach((m, i) =>
      m
        .split(" ")
        .filter(Boolean)
        .forEach((texte) => {
          if (mots.length > 0 && /^[.,!?;:…)]/.test(texte)) {
            mots[mots.length - 1].texte += texte;
          } else {
            mots.push({ texte, jaune: i % 2 === 1 });
          }
        }),
    );
  // Groupes de 1 ou 2 mots (2 seulement si c'est court).
  const groupes: { texte: string; jaune: boolean }[][] = [];
  for (let i = 0; i < mots.length; i++) {
    const g = [mots[i]];
    if (i + 1 < mots.length && mots[i].texte.length + mots[i + 1].texte.length <= 11 && mots[i].jaune === mots[i + 1].jaune) {
      g.push(mots[i + 1]);
      i++;
    }
    groupes.push(g);
  }
  const duree = Math.max(300, actif.endMs - actif.startMs - 120);
  const avance = Math.min(0.999, Math.max(0, (ms - actif.startMs) / duree));
  const poids = groupes.map((g) => g.reduce((n, m) => n + m.texte.length + 2, 0));
  const total = poids.reduce((a, b) => a + b, 0);
  let cumul = 0;
  let idx = 0;
  let debutGroupe = 0;
  for (let i = 0; i < groupes.length; i++) {
    if ((cumul + poids[i]) / total > avance) {
      idx = i;
      debutGroupe = cumul / total;
      break;
    }
    cumul += poids[i];
  }
  const depuis = ((avance - debutGroupe) * duree) / 1000 * fps;
  const s = interpolate(depuis, [0, 2.5, 5], [0.6, 1.12, 1], SERRE);
  return (
    <div style={{ position: "absolute", left: 30, right: 30, top: y, transform: "translateY(-50%)", textAlign: "center", fontFamily: policeAnton, fontSize: 132, lineHeight: 1.02, color: "#fff", WebkitTextStroke: `18px ${SOMBRE}`, paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.4)", scale: String(s), textTransform: "uppercase", letterSpacing: 2 }}>
      {groupes[idx].map((m, i) => (
        <span key={i} style={{ color: m.jaune ? NEON.jaune : undefined }}>
          {i > 0 ? " " : ""}
          {m.texte}
        </span>
      ))}
    </div>
  );
};

// Bulle de BD (coordonnées écran), avec sa pointe vers le bas à gauche ou à droite.
export const Bulle: React.FC<{ readonly x: number; readonly y: number; readonly des: number; readonly pointe?: "gauche" | "droite"; readonly children: React.ReactNode }> = ({ x, y, des, pointe = "gauche", children }) => {
  const frame = useCurrentFrame();
  if (frame < des) {
    return null;
  }
  const s = interpolate(frame - des, [0, 4, 8], [0.3, 1.1, 1], SERRE);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -100%)", scale: String(s), transformOrigin: pointe === "gauche" ? "20% 100%" : "80% 100%" }}>
      <div style={{ position: "relative", padding: "18px 34px", borderRadius: 40, backgroundColor: "#fff", border: `6px solid ${SOMBRE}`, fontFamily: policeAnton, fontSize: 64, color: SOMBRE, whiteSpace: "nowrap", textTransform: "uppercase" }}>
        {children}
        <svg width={60} height={50} viewBox="0 0 60 50" style={{ position: "absolute", bottom: -44, [pointe === "gauche" ? "left" : "right"]: 50 }}>
          <path d="M6 0 L54 0 L12 46 Z" fill="#fff" stroke={SOMBRE} strokeWidth={6} strokeLinejoin="round" />
          <rect x={4} y={-8} width={52} height={10} fill="#fff" />
        </svg>
      </div>
    </div>
  );
};

// Habillage d'une scène « troupe » : les plans, le bandeau, les sous-titres au centre, la voix.
export const BaseTroupe: React.FC<{
  readonly v: VoixScene;
  readonly plans: readonly Plan[];
  readonly hud?: readonly Compteur[];
  readonly duree: number;
  readonly sousTitresY?: number;
  readonly children?: React.ReactNode;
}> = ({ v, plans, hud, duree, sousTitresY, children }) => (
  <AbsoluteFill>
    <Plans plans={plans} fin={duree} />
    {children}
    {hud ? <Hud compteurs={hud} /> : null}
    <SousTitresCentre blocs={v.captions} y={sousTitresY} />
    <Voix src={v.src} />
  </AbsoluteFill>
);
