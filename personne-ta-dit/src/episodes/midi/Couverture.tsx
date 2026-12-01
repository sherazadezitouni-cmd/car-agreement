import { AbsoluteFill } from "remotion";
import { BLE, Champ, DameMidi } from "../../legendes/Champs";
import { GARCON, PersoFace } from "../../legendes/Gens";
import { NUIT, policeLegende } from "../../legendes/Kandicha";

// Couverture de la vidéo (1080×1920) : le nom de la créature en haut, la règle dessous, elle en très grand qui nous regarde,
// le héros tout petit en bas, et l'étiquette du pays. Tout l'important reste dans la zone centrale (la grille TikTok rogne
// le haut et le bas).
export const CouvertureMidi: React.FC = () => (
  <AbsoluteFill style={{ background: BLE.fonce }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
      <Champ id="couv" vent={0} chaleur={0.55} horizon={1180} />
      {/* elle, immense */}
      <DameMidi x={500} y={2840} echelle={2.15} sourire={1} tete={6} leve={0.62} glisse={false} />
      {/* lui, tout petit, en bas */}
      <PersoFace look={GARCON} x={230} y={1700} echelle={0.62} peur={1} regard={[8, -10]} chapeau="#e2c36a" sueur={1} />
      {/* un voile sombre en haut pour le titre */}
      <defs>
        <linearGradient id="voile" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a1a10" stopOpacity="0.92" />
          <stop offset="1" stopColor="#2a1a10" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1080} height={640} fill="url(#voile)" />
      <text x={540} y={380} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={124} letterSpacing={4} fill="#fffdf4" stroke="#1a0f08" strokeWidth={16} paintOrder="stroke fill">
        LA DAME DE MIDI
      </text>
      <text x={540} y={500} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={98} letterSpacing={6} fill="#fffdf4" stroke="#1a0f08" strokeWidth={14} paintOrder="stroke fill">
        NE TE <tspan fill={NUIT.rouge}>TAIS</tspan> PAS
      </text>
      {/* l'étiquette du pays */}
      <g transform="translate(820 1590) rotate(-5)">
        <rect x={-150} y={-52} width={300} height={104} rx={14} fill={NUIT.rouge} stroke="#1a0f08" strokeWidth={8} />
        <text x={0} y={22} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={64} letterSpacing={5} fill="#fffdf4">
          POLOGNE
        </text>
      </g>
    </svg>
  </AbsoluteFill>
);
