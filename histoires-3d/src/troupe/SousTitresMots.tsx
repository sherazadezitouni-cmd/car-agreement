import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { SERRE } from "../theme";
import { policeAnton } from "./Kit";

// Sous-titres calés mot à mot sur la voix (minutage ElevenLabs) : on affiche le mot prononcé
// (et le suivant s'il est très court), au centre, en grand. Les mots mis en valeur dans les
// légendes (*entre étoiles*) passent en jaune. Remplace SousTitresCentre (décalé, 17 nov 2026).

type Mot = { readonly w: string; readonly s: number; readonly e: number };
type Legende = { readonly text: string };

const normal = (x: string) =>
  x
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]/g, "");

export const SousTitresMots: React.FC<{ readonly mots: readonly Mot[]; readonly legendes?: readonly Legende[]; readonly y?: number; readonly taille?: number }> = ({ mots: motsBruts, legendes = [], y = 1300, taille = 128 }) => {
  // Un jeton de ponctuation seule (« », ?, …) ne fait jamais un sous-titre à lui seul.
  const mots = motsBruts.filter((m) => !/^[«»?!.,…:;()\s]+$/.test(m.w));
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;
  // Mots à mettre en jaune : ceux entre *étoiles* dans les légendes.
  const jaunes = new Set<string>();
  legendes.forEach((l) =>
    l.text
      .split("*")
      .filter((_, i) => i % 2 === 1)
      .join(" ")
      .split(/\s+/)
      .map(normal)
      .filter(Boolean)
      .forEach((w) => jaunes.add(w)),
  );
  // Mot en cours (on le garde affiché jusqu'au mot suivant, sans dépasser 600 ms de silence).
  let i = -1;
  for (let k = 0; k < mots.length; k++) {
    if (mots[k].s <= ms) {
      i = k;
    } else {
      break;
    }
  }
  // Dernier mot de la scène : il disparaît vite (pas de mot qui traîne sur le plan suivant).
  if (i < 0 || ms > mots[i].e + (i === mots.length - 1 ? 150 : 600)) {
    return null;
  }
  // Groupes de 2 mots courts : on affiche le groupe qui contient le mot en cours.
  let debut = i;
  if (i > 0 && mots[i - 1].w.length + mots[i].w.length <= 9 && mots[i].s - mots[i - 1].e < 120 && (i - 1 === 0 || !(mots[i - 2].w.length + mots[i - 1].w.length <= 9))) {
    debut = i - 1;
  }
  // Le groupe contient toujours le mot en cours (jamais de retour au seul mot précédent).
  const groupe = debut < i ? [mots[debut], mots[i]] : [mots[debut]];
  if (debut === i && i + 1 < mots.length && mots[i].w.length + mots[i + 1].w.length <= 9 && mots[i + 1].s - mots[i].e < 120) {
    groupe.push(mots[i + 1]);
  }
  const depuis = ((ms - mots[debut].s) / 1000) * fps;
  const s = interpolate(depuis, [0, 2.5, 5], [0.6, 1.12, 1], SERRE);
  return (
    <div style={{ position: "absolute", left: 30, right: 30, top: y, transform: "translateY(-50%)", textAlign: "center", scale: String(s) }}>
      {groupe.map((m, k) => {
        const jaune = jaunes.has(normal(m.w));
        return (
          <span
            key={k}
            style={{
              fontFamily: policeAnton,
              fontSize: taille,
              lineHeight: 1.02,
              color: jaune ? "#ffd23f" : "#ffffff",
              WebkitTextStroke: `${Math.round(taille * 0.14)}px #2a2433`,
              paintOrder: "stroke fill",
              textShadow: `0 ${Math.round(taille / 16)}px 0 rgba(0,0,0,0.4)`,
              textTransform: "uppercase",
              letterSpacing: 2,
              marginRight: k === 0 && groupe.length > 1 ? Math.round(taille * 0.19) : 0,
            }}
          >
            {m.w.replace(/[«»"]/g, "")}
          </span>
        );
      })}
    </div>
  );
};
