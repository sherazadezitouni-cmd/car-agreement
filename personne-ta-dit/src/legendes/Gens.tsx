import { useCurrentFrame } from "remotion";

// Personnages articulés génériques (un « look » par personnage) : de face en buste, et de profil en pied.
// À placer dans un <svg>, origine aux pieds (profil) ou au bas du buste (face).

export type Look = {
  readonly peau: string;
  readonly peauOmbre: string;
  readonly cheveux: string;
  readonly coiffure: "court" | "chignon" | "bataille";
  readonly haut: string;
  readonly hautOmbre: string;
  readonly rayures?: string;
  readonly pantalon: string;
  readonly lunettes?: boolean;
  readonly chale?: string;
  readonly rides?: boolean;
};

// L'enfant (le narrateur à douze ans) : cheveux en bataille, marinière.
export const ENFANT: Look = {
  peau: "#e6bd98",
  peauOmbre: "#cf9f79",
  cheveux: "#7a4a25",
  coiffure: "bataille",
  haut: "#f1ede2",
  hautOmbre: "#d8d2c2",
  rayures: "#27386e",
  pantalon: "#2a3350",
};

// Le garçon de la moisson (quatorze ans) : chemise de lin, cheveux blonds en bataille.
export const GARCON: Look = {
  peau: "#e9c29b",
  peauOmbre: "#d2a37b",
  cheveux: "#c99a4a",
  coiffure: "bataille",
  haut: "#e8dfc8",
  hautOmbre: "#cfc4a8",
  pantalon: "#5b4a38",
};

// L'oncle : cheveux gris courts, chemise brique.
export const ONCLE: Look = {
  peau: "#d9a983",
  peauOmbre: "#bf8c66",
  cheveux: "#8f8f96",
  coiffure: "court",
  haut: "#a8513a",
  hautOmbre: "#8a3f2c",
  pantalon: "#3f3a35",
  rides: true,
};

// Le médecin : blouse claire, lunettes.
export const MEDECIN: Look = {
  peau: "#e3c1a2",
  peauOmbre: "#c9a283",
  cheveux: "#3a2a22",
  coiffure: "court",
  haut: "#eef0f2",
  hautOmbre: "#cfd4da",
  pantalon: "#2a3350",
  lunettes: true,
};

// La grand-mère : chignon gris, lunettes rondes, châle.
export const GRAND_MERE: Look = {
  peau: "#e3c1a2",
  peauOmbre: "#c9a283",
  cheveux: "#c9c9cf",
  coiffure: "chignon",
  haut: "#2b2533",
  hautOmbre: "#1f1a26",
  pantalon: "#1f1a26",
  lunettes: true,
  chale: "#6d3f6b",
  rides: true,
};

const rad = (deg: number) => (deg * Math.PI) / 180;
const bout = (x: number, y: number, l: number, deg: number) => [x + Math.sin(rad(deg)) * l, y + Math.cos(rad(deg)) * l] as const;

const Membre: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly haut: number;
  readonly bas: number;
  readonly l1: number;
  readonly l2: number;
  readonly couleur: string;
  readonly epaisseur: number;
  readonly bout?: string;
  readonly pied?: boolean;
}> = ({ x, y, haut, bas, l1, l2, couleur, epaisseur, bout: couleurBout, pied }) => {
  const [x1, y1] = bout(x, y, l1, haut);
  const [x2, y2] = bout(x1, y1, l2, bas);
  return (
    <g>
      <path d={`M${x} ${y} L${x1} ${y1} L${x2} ${y2}`} stroke={couleur} strokeWidth={epaisseur} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {pied ? <ellipse cx={x2 + 14} cy={y2 + 4} rx={30} ry={14} fill="#1b1512" /> : null}
      {couleurBout && !pied ? <circle cx={x2} cy={y2} r={epaisseur * 0.55} fill={couleurBout} /> : null}
    </g>
  );
};

const Cheveux: React.FC<{ readonly look: Look; readonly vue: "face" | "profil" }> = ({ look, vue }) => {
  if (vue === "face") {
    if (look.coiffure === "chignon") {
      return (
        <>
          <circle cx={0} cy={-640} r={62} fill={look.cheveux} />
          <path d="M-150 -470 Q-166 -620 0 -624 Q166 -620 150 -470 Q120 -560 0 -566 Q-120 -560 -150 -470 Z" fill={look.cheveux} />
        </>
      );
    }
    if (look.coiffure === "bataille") {
      return (
        <path
          d="M-152 -470 Q-180 -600 -110 -610 L-120 -660 L-70 -624 L-50 -676 L-10 -630 L30 -680 L50 -630 L104 -662 L104 -612 Q180 -600 152 -470 Q130 -548 70 -560 Q0 -540 -60 -566 Q-130 -552 -152 -470 Z"
          fill={look.cheveux}
        />
      );
    }
    return <path d="M-150 -470 Q-170 -640 0 -640 Q170 -640 150 -470 Q130 -560 60 -566 Q-20 -548 -70 -570 Q-130 -560 -150 -470 Z" fill={look.cheveux} />;
  }
  if (look.coiffure === "chignon") {
    return (
      <>
        <circle cx={-52} cy={-452} r={26} fill={look.cheveux} />
        <path d="M-50 -404 Q-60 -476 8 -474 Q58 -472 64 -430 Q30 -448 -4 -440 Q-30 -432 -34 -396 Q-44 -386 -50 -404 Z" fill={look.cheveux} />
      </>
    );
  }
  if (look.coiffure === "bataille") {
    return <path d="M-54 -404 Q-66 -470 -30 -470 L-36 -496 L-8 -476 L4 -502 L22 -476 L46 -494 L44 -466 Q66 -456 66 -428 Q30 -452 -6 -440 Q-30 -432 -34 -396 Q-44 -384 -54 -404 Z" fill={look.cheveux} />;
  }
  return <path d="M-54 -404 Q-62 -482 8 -476 Q60 -474 66 -428 Q30 -452 -6 -440 Q-30 -432 -34 -396 Q-44 -384 -54 -404 Z" fill={look.cheveux} />;
};

// De face, en buste. `peur` 0 → 1 (yeux agrandis, sourcils levés, bouche ouverte), `regard` = décalage des pupilles,
// `tete` = inclinaison (degrés), `mains` 0 → 1 (mains levées), `yeuxFermes` 0 → 1 (paupières serrées).
export const PersoFace: React.FC<{
  readonly look: Look;
  readonly x: number;
  readonly y: number;
  readonly echelle?: number;
  readonly peur?: number;
  readonly regard?: readonly [number, number];
  readonly tete?: number;
  readonly mains?: number;
  readonly yeuxFermes?: number;
  readonly sourire?: number;
  // `parle` : la bouche s'ouvre et se ferme vite. `sueur` 0 → 1 : gouttes sur le front. `ligneCou` 0 → 1 : une fine ligne rouge autour du cou.
  readonly parle?: boolean;
  readonly sueur?: number;
  readonly ligneCou?: number;
  readonly chapeau?: string;
}> = ({ look, x, y, echelle = 1, peur = 0, regard = [0, 0], tete = 0, mains = 0, yeuxFermes = 0, sourire = 0, parle = false, sueur = 0, ligneCou = 0, chapeau }) => {
  const frame = useCurrentFrame();
  const respire = Math.sin(frame / (14 - peur * 8)) * (3 + peur * 5);
  const cligne = yeuxFermes > 0.5 ? 0.06 : peur > 0.6 ? 1 : frame % 88 < 4 ? 0.12 : 1;
  const tremble = peur * Math.sin(frame * 2.1) * 2;
  const oeil = (cx: number) => (
    <g transform={`translate(${cx} -470)`}>
      <ellipse cx={0} cy={0} rx={24 + peur * 6} ry={(26 + peur * 12) * cligne} fill="#f4efe2" />
      <circle cx={regard[0]} cy={regard[1]} r={11 - peur * 3} fill="#0b0d16" opacity={cligne < 1 ? 0 : 1} />
      <circle cx={regard[0] + 4} cy={regard[1] - 4} r={3} fill="#fff" opacity={cligne < 1 ? 0 : 0.9} />
      {cligne < 0.1 ? <path d="M-26 0 Q0 10 26 0" stroke="#3a2a22" strokeWidth={7} fill="none" strokeLinecap="round" /> : null}
    </g>
  );
  return (
    <g transform={`translate(${x + tremble} ${y}) scale(${echelle})`}>
      <g transform={`translate(0 ${respire})`}>
        <path d="M-230 0 Q-240 -230 -150 -270 L150 -270 Q240 -230 230 0 Z" fill={look.haut} />
        {look.rayures
          ? [-225, -180, -135, -90, -45].map((yy) => <path key={yy} d={`M${-236 - yy * 0.1} ${yy} L${236 + yy * 0.1} ${yy}`} stroke={look.rayures} strokeWidth={16} />)
          : null}
        {look.chale ? <path d="M-236 -60 Q-240 -230 -150 -270 L0 -120 L150 -270 Q240 -230 236 -60 L120 0 L0 -60 L-120 0 Z" fill={look.chale} /> : null}
        <path d="M-90 -270 Q0 -214 90 -270 Q80 -306 0 -306 Q-80 -306 -90 -270 Z" fill={look.hautOmbre} />
        <rect x={-38} y={-330} width={76} height={70} fill={look.peauOmbre} />
        {ligneCou > 0 ? <path d={`M-38 -296 Q0 -284 ${-38 + 76 * ligneCou} -296`} stroke="#e23b3b" strokeWidth={6} fill="none" strokeLinecap="round" /> : null}
        <g transform={`rotate(${tete} 0 -330)`}>
          <ellipse cx={-150} cy={-460} rx={22} ry={32} fill={look.peauOmbre} />
          <ellipse cx={150} cy={-460} rx={22} ry={32} fill={look.peauOmbre} />
          <ellipse cx={0} cy={-460} rx={146} ry={156} fill={look.peau} />
          <Cheveux look={look} vue="face" />
          {oeil(-58)}
          {oeil(58)}
          <path d={`M-90 ${-516 - peur * 20} Q-58 ${-530 - peur * 26} -26 ${-512 - peur * 6}`} stroke={look.cheveux === "#c9c9cf" ? "#8a8a92" : look.cheveux} strokeWidth={10} fill="none" strokeLinecap="round" />
          <path d={`M26 ${-512 - peur * 6} Q58 ${-530 - peur * 26} 90 ${-516 - peur * 20}`} stroke={look.cheveux === "#c9c9cf" ? "#8a8a92" : look.cheveux} strokeWidth={10} fill="none" strokeLinecap="round" />
          {look.lunettes ? (
            <g stroke="#2a2a33" strokeWidth={7} fill="none">
              <circle cx={-58} cy={-470} r={44} />
              <circle cx={58} cy={-470} r={44} />
              <path d="M-14 -470 L14 -470 M-102 -474 L-146 -486 M102 -474 L146 -486" />
            </g>
          ) : null}
          {look.rides ? <path d="M-104 -410 q14 10 26 0 M78 -410 q14 10 26 0 M-40 -560 q40 -10 80 0" stroke={look.peauOmbre} strokeWidth={5} fill="none" strokeLinecap="round" /> : null}
          <path d="M-6 -430 Q0 -410 10 -424" stroke={look.peauOmbre} strokeWidth={6} fill="none" strokeLinecap="round" />
          {parle ? (
            <ellipse cx={0} cy={-366} rx={22} ry={6 + Math.abs(Math.sin(frame / 1.7)) * 20} fill="#3a1c1c" />
          ) : peur > 0.45 ? (
            <ellipse cx={0} cy={-366} rx={16 + peur * 8} ry={8 + peur * 18} fill="#3a1c1c" />
          ) : (
            <path d={`M-26 ${-370 - sourire * 6} Q0 ${-362 + sourire * 20} 26 ${-370 - sourire * 6}`} stroke="#6b3d2e" strokeWidth={7} fill="none" strokeLinecap="round" />
          )}
          {peur > 0.75 || sueur > 0 ? <path d="M118 -560 q14 22 0 34 q-14 -12 0 -34" fill="#9fd0e8" opacity={0.85} /> : null}
          {sueur > 0.5 ? <path d={`M-112 ${-540 + ((frame * 2) % 60)} q12 20 0 30 q-12 -10 0 -30`} fill="#9fd0e8" opacity={0.85} /> : null}
          {chapeau ? (
            <>
              <ellipse cx={0} cy={-574} rx={230} ry={34} fill={chapeau} />
              <path d="M-128 -580 Q-120 -700 0 -700 Q120 -700 128 -580 Z" fill={chapeau} />
              <path d="M-128 -590 Q0 -566 128 -590" stroke="#8a5a3a" strokeWidth={16} fill="none" />
            </>
          ) : null}
        </g>
        {mains > 0 ? (
          <>
            <path d={`M-200 -40 Q-250 ${-120 - mains * 160} -170 ${-150 - mains * 190}`} stroke={look.haut} strokeWidth={62} strokeLinecap="round" fill="none" />
            <circle cx={-170} cy={-150 - mains * 190} r={40} fill={look.peau} />
            <path d={`M200 -40 Q250 ${-120 - mains * 160} 170 ${-150 - mains * 190}`} stroke={look.haut} strokeWidth={62} strokeLinecap="round" fill="none" />
            <circle cx={170} cy={-150 - mains * 190} r={40} fill={look.peau} />
          </>
        ) : null}
      </g>
    </g>
  );
};

// De profil, en pied, tourné vers la droite. `marche` 0 → 1, `tete` (négatif = lève les yeux), `miroir` = vers la gauche,
// `brasLeve` 0 → 1 : le bras de devant se tend vers l'avant (ouvrir un volet, tenir un bol…).
export const PersoProfil: React.FC<{
  readonly look: Look;
  readonly x: number;
  readonly y: number;
  readonly echelle?: number;
  readonly marche?: number;
  readonly tete?: number;
  readonly peur?: number;
  readonly vitesse?: number;
  readonly miroir?: boolean;
  readonly brasLeve?: number;
  readonly jupe?: boolean;
  readonly chapeau?: string;
  readonly faucille?: boolean;
}> = ({ look, x, y, echelle = 1, marche = 0, tete = 0, peur = 0, vitesse = 5.2, miroir = false, brasLeve = 0, jupe = false, chapeau, faucille = false }) => {
  const frame = useCurrentFrame();
  const ph = frame / vitesse;
  const s = Math.sin(ph) * marche;
  const c = Math.cos(ph) * marche;
  const rebond = -Math.abs(Math.sin(ph)) * 7 * marche + Math.sin(frame / 16) * 2 * (1 - marche);
  const cligne = frame % 96 < 4 ? 0.15 : 1;
  const tremble = peur * Math.sin(frame * 1.9) * 1.6;
  const brasDevant = s * 34 * (1 - brasLeve) + brasLeve * 78;
  return (
    <g transform={`translate(${x + tremble} ${y}) scale(${miroir ? -echelle : echelle} ${echelle})`}>
      <ellipse cx={0} cy={6} rx={78} ry={11} fill="#000" opacity={0.4} />
      <g transform={`translate(0 ${rebond})`}>
        <Membre x={-4} y={-312} haut={-s * 34} bas={-s * 34 + 12} l1={72} l2={66} couleur={look.hautOmbre} epaisseur={28} bout={look.peau} />
        <Membre x={0} y={-176} haut={-s * 30} bas={-s * 30 - Math.max(0, c) * 44} l1={88} l2={88} couleur={look.pantalon} epaisseur={32} pied />
        <Membre x={0} y={-176} haut={s * 30} bas={s * 30 - Math.max(0, -c) * 44} l1={88} l2={88} couleur={look.pantalon} epaisseur={32} pied />
        {jupe ? <path d="M-50 -200 Q-70 -60 -74 -18 L74 -18 Q70 -60 50 -200 Z" fill={look.haut} /> : null}
        <g transform={`rotate(${3 * marche} 0 -176)`}>
          <path d="M-46 -176 L-50 -300 Q-48 -338 0 -340 Q48 -338 50 -300 L46 -176 Q0 -164 -46 -176 Z" fill={look.haut} />
          {look.rayures ? [-310, -280, -250, -220, -190].map((yy) => <path key={yy} d={`M-48 ${yy} L48 ${yy}`} stroke={look.rayures} strokeWidth={10} />) : null}
          {look.chale ? <path d="M-52 -230 L-50 -300 Q-48 -338 0 -340 Q48 -338 50 -300 L56 -230 L0 -200 Z" fill={look.chale} /> : null}
          <g transform={`rotate(${tete} 4 -350)`}>
            <rect x={-10} y={-366} width={26} height={30} fill={look.peauOmbre} />
            <circle cx={6} cy={-410} r={60} fill={look.peau} />
            <Cheveux look={look} vue="profil" />
            <ellipse cx={-22} cy={-402} rx={10} ry={14} fill={look.peauOmbre} />
            <path d="M64 -412 Q76 -402 64 -394" stroke={look.peauOmbre} strokeWidth={5} fill="none" strokeLinecap="round" />
            <g transform="translate(38 -414)">
              <ellipse cx={0} cy={0} rx={10 + peur * 3} ry={(12 + peur * 5) * cligne} fill="#f4efe2" />
              <circle cx={3} cy={0} r={5} fill="#0b0d16" opacity={cligne < 1 ? 0 : 1} />
              <path d={`M-12 ${-20 - peur * 8} Q2 ${-26 - peur * 10} 14 ${-18 - peur * 2}`} stroke="#3a2a22" strokeWidth={5} fill="none" strokeLinecap="round" />
              {look.lunettes ? <circle cx={0} cy={0} r={18} stroke="#2a2a33" strokeWidth={5} fill="none" /> : null}
            </g>
            {peur > 0.5 ? <ellipse cx={50} cy={-380} rx={7} ry={9} fill="#3a1c1c" /> : <path d="M40 -380 Q50 -376 58 -380" stroke="#6b3d2e" strokeWidth={4} fill="none" strokeLinecap="round" />}
            {chapeau ? (
              <>
                <ellipse cx={8} cy={-454} rx={104} ry={15} fill={chapeau} />
                <path d="M-46 -456 Q-42 -510 8 -510 Q58 -510 62 -456 Z" fill={chapeau} />
              </>
            ) : null}
          </g>
          <Membre x={4} y={-312} haut={brasDevant} bas={brasDevant + 12 + brasLeve * 10} l1={72} l2={66} couleur={look.haut} epaisseur={28} bout={look.peau} />
          {faucille ? (
            <g transform={`translate(${4 + Math.sin((brasDevant * Math.PI) / 180) * 72 + Math.sin(((brasDevant + 12) * Math.PI) / 180) * 66} ${-312 + Math.cos((brasDevant * Math.PI) / 180) * 72 + Math.cos(((brasDevant + 12) * Math.PI) / 180) * 66})`}>
              <path d="M0 0 L20 -26" stroke="#5b3b25" strokeWidth={10} strokeLinecap="round" />
              <path d="M20 -26 Q84 -70 96 4 Q70 -40 24 -18 Z" fill="#cfd6e4" />
            </g>
          ) : null}
        </g>
      </g>
    </g>
  );
};
