import { AbsoluteFill, staticFile } from "remotion";
import { Charrette } from "../../legendes/Bretagne";
import { ENFANT2, LandeLarge } from "../../legendes/Bretagne2";
import { NUIT, policeLegende } from "../../legendes/Kandicha";
import { Petit } from "../../legendes/Style2";

// Couverture de la vidéo (1080×1920) dans le style 2, même construction que les autres : le nom en haut, la règle dessous,
// la créature en grand, le héros tout petit en bas, l'étiquette du pays.
export const CouvertureAnkou2: React.FC = () => (
  <AbsoluteFill style={{ background: "#172440" }}>
    <svg width={1080} height={1920} viewBox="760 470 720 1280" style={{ position: "absolute" }}>
      <LandeLarge id="couv" heure="nuit" />
      <circle cx={1090} cy={1010} r={250} fill="#d8924a" opacity={0.95} />
      <Charrette x={1090} y={1470} echelle={0.78} couleur="#46528e" roule={0} tourne={1} yeux={1} />
      <Petit tenue={ENFANT2} x={880} y={1610} echelle={0.62} bras="leve" peur={1} />
    </svg>
    <AbsoluteFill style={{ backgroundImage: `url(${staticFile("grain.png")})`, backgroundSize: "512px 512px", mixBlendMode: "overlay", opacity: 0.16 }} />
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
      <defs>
        <linearGradient id="couv-a2-voile" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#04060f" stopOpacity="0.95" />
          <stop offset="1" stopColor="#04060f" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1080} height={640} fill="url(#couv-a2-voile)" />
      <text x={540} y={380} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={170} letterSpacing={10} fill="#fffdf4" stroke="#04060f" strokeWidth={16} paintOrder="stroke fill">
        L'ANKOU
      </text>
      <text x={540} y={500} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={98} letterSpacing={6} fill="#fffdf4" stroke="#04060f" strokeWidth={14} paintOrder="stroke fill">
        NE <tspan fill={NUIT.rouge}>REGARDE</tspan> PAS
      </text>
      <g transform="translate(810 1660) rotate(-5)">
        <rect x={-170} y={-52} width={340} height={104} rx={14} fill={NUIT.rouge} stroke="#04060f" strokeWidth={8} />
        <text x={0} y={22} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={64} letterSpacing={5} fill="#fffdf4">
          BRETAGNE
        </text>
      </g>
    </svg>
  </AbsoluteFill>
);
