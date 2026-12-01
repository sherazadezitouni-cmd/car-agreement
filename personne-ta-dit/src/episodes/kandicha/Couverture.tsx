import { AbsoluteFill } from "remotion";
import { Etoiles, NUIT, policeLegende } from "../../legendes/Kandicha";
import { AichaFace, HerosFace } from "../../legendes/Persos";

// Couverture de la vidéo (1080×1920), même construction que les autres épisodes : le nom en haut, la règle dessous,
// elle en très grand qui nous regarde, le héros tout petit en bas, l'étiquette du pays.
export const CouvertureKandicha: React.FC = () => (
  <AbsoluteFill style={{ background: "#060a1c" }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
      <defs>
        <linearGradient id="couv-ciel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={NUIT.cielHaut} />
          <stop offset="0.75" stopColor="#24357a" />
        </linearGradient>
        <radialGradient id="couv-halo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#f1e9cf" stopOpacity="0.5" />
          <stop offset="1" stopColor="#f1e9cf" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="couv-voile" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#04060f" stopOpacity="0.95" />
          <stop offset="1" stopColor="#04060f" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#couv-ciel)" />
      <Etoiles />
      <circle cx={560} cy={900} r={560} fill="url(#couv-halo)" />
      <circle cx={560} cy={900} r={330} fill={NUIT.lune} opacity={0.95} />
      {/* l'eau et la berge */}
      <rect x={0} y={1380} width={1080} height={240} fill={NUIT.eau} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={120 - i * 20} y={1420 + i * 56} width={200 + i * 40} height={12} rx={6} fill={NUIT.reflet} opacity={0.45 - i * 0.1} />
      ))}
      <rect x={0} y={1600} width={1080} height={320} fill="#0a0e1f" />
      {/* elle, immense */}
      <AichaFace x={560} y={3020} echelle={2.35} sourire={1} tete={7} yeux={1} bras={0.6} />
      {/* lui, tout petit, en bas */}
      <HerosFace x={230} y={1700} echelle={0.62} peur={1} regard={[8, -10]} />
      <rect x={0} y={0} width={1080} height={640} fill="url(#couv-voile)" />
      <text x={540} y={380} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={124} letterSpacing={4} fill="#fffdf4" stroke="#04060f" strokeWidth={16} paintOrder="stroke fill">
        AÏCHA KANDICHA
      </text>
      <text x={540} y={500} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={98} letterSpacing={6} fill="#fffdf4" stroke="#04060f" strokeWidth={14} paintOrder="stroke fill">
        REGARDE SES <tspan fill={NUIT.rouge}>PIEDS</tspan>
      </text>
      <g transform="translate(830 1590) rotate(-5)">
        <rect x={-130} y={-52} width={260} height={104} rx={14} fill={NUIT.rouge} stroke="#04060f" strokeWidth={8} />
        <text x={0} y={22} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={64} letterSpacing={5} fill="#fffdf4">
          MAROC
        </text>
      </g>
    </svg>
  </AbsoluteFill>
);
