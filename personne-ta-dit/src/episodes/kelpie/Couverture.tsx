import { AbsoluteFill, staticFile } from "remotion";
import { Kelpie, Loch, NARRATEUR } from "../../legendes/Ecosse";
import { NUIT, policeLegende } from "../../legendes/Kandicha";
import { Petit } from "../../legendes/Style2";

// Couverture de la vidéo (1080×1920), même construction que les autres : le nom en haut, la règle dessous,
// la créature en très grand, le héros tout petit en bas, l'étiquette du pays.
export const CouvertureKelpie: React.FC = () => (
  <AbsoluteFill style={{ background: "#2c3558" }}>
    {/* le décor du loch, cadré sur le rivage */}
    <svg width={1080} height={1920} viewBox="1500 380 900 1600" style={{ position: "absolute" }}>
      <Loch id="couv" heure="soir" barque={false} />
      <Kelpie x={2110} y={1600} echelle={1.6} tete={-16} yeux={1} miroir />
      <Petit tenue={NARRATEUR} x={1650} y={1720} echelle={1.15} bras="tendu" peur={1} tete={-10} />
    </svg>
    <AbsoluteFill style={{ backgroundImage: `url(${staticFile("grain.png")})`, backgroundSize: "512px 512px", mixBlendMode: "overlay", opacity: 0.16 }} />
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
      <defs>
        <linearGradient id="couv-k-voile" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a0c18" stopOpacity="0.92" />
          <stop offset="1" stopColor="#0a0c18" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1080} height={640} fill="url(#couv-k-voile)" />
      <text x={540} y={380} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={150} letterSpacing={8} fill="#fffdf4" stroke="#0a0c18" strokeWidth={16} paintOrder="stroke fill">
        LE KELPIE
      </text>
      <text x={540} y={500} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={98} letterSpacing={6} fill="#fffdf4" stroke="#0a0c18" strokeWidth={14} paintOrder="stroke fill">
        NE LE <tspan fill={NUIT.rouge}>TOUCHE</tspan> PAS
      </text>
      <g transform="translate(830 1640) rotate(-5)">
        <rect x={-140} y={-52} width={280} height={104} rx={14} fill={NUIT.rouge} stroke="#0a0c18" strokeWidth={8} />
        <text x={0} y={22} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={64} letterSpacing={5} fill="#fffdf4">
          ÉCOSSE
        </text>
      </g>
    </svg>
  </AbsoluteFill>
);
