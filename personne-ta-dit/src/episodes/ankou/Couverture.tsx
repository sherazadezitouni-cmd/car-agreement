import { AbsoluteFill } from "remotion";
import { Ankou, Lande } from "../../legendes/Bretagne";
import { ENFANT, PersoFace } from "../../legendes/Gens";
import { NUIT, policeLegende } from "../../legendes/Kandicha";

// Couverture de la vidéo (1080×1920), même construction que les autres : le nom en haut, la règle dessous,
// la créature en très grand qui nous regarde, le héros tout petit en bas, l'étiquette du pays.
export const CouvertureAnkou: React.FC = () => (
  <AbsoluteFill style={{ background: "#060a1c" }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
      <defs>
        <radialGradient id="couv-a-halo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#e8a25a" stopOpacity="0.5" />
          <stop offset="1" stopColor="#e8a25a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="couv-a-voile" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#04060f" stopOpacity="0.95" />
          <stop offset="1" stopColor="#04060f" stopOpacity="0" />
        </linearGradient>
      </defs>
      <Lande ambiance="nuit" id="couv" fumee={false} />
      <circle cx={520} cy={930} r={560} fill="url(#couv-a-halo)" />
      {/* on masque la petite lune du décor, et on met une grande lune rousse pour que le crâne se détache */}
      <circle cx={250} cy={330} r={78} fill="#0a1026" />
      <circle cx={520} cy={930} r={310} fill="#d8924a" opacity={0.95} />
      {/* lui, immense */}
      <Ankou x={500} y={2420} echelle={2.5} tourne={1} yeux={1} />
      {/* l'enfant, tout petit, en bas */}
      <PersoFace look={ENFANT} x={230} y={1700} echelle={0.62} peur={1} regard={[8, -10]} />
      <rect x={0} y={0} width={1080} height={640} fill="url(#couv-a-voile)" />
      <text x={540} y={380} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={170} letterSpacing={10} fill="#fffdf4" stroke="#04060f" strokeWidth={16} paintOrder="stroke fill">
        L'ANKOU
      </text>
      <text x={540} y={500} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={98} letterSpacing={6} fill="#fffdf4" stroke="#04060f" strokeWidth={14} paintOrder="stroke fill">
        NE <tspan fill={NUIT.rouge}>REGARDE</tspan> PAS
      </text>
      <g transform="translate(810 1620) rotate(-5)">
        <rect x={-170} y={-52} width={340} height={104} rx={14} fill={NUIT.rouge} stroke="#04060f" strokeWidth={8} />
        <text x={0} y={22} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={64} letterSpacing={5} fill="#fffdf4">
          BRETAGNE
        </text>
      </g>
    </svg>
  </AbsoluteFill>
);
