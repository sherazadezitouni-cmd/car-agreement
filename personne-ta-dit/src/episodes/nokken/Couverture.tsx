import { AbsoluteFill } from "remotion";
import { PersoProfil } from "../../legendes/Gens";
import { FILLETTE, FRERE, Lac, SOL } from "../../legendes/Norvege";
import { NUIT, policeLegende } from "../../legendes/Kandicha";

// Couverture (1080×1920). RÈGLE : aucune créature, aucun indice de la fin. Seulement la situation de départ
// (deux enfants au bord d'un lac dans le brouillard), l'étiquette « LÉGENDE », le nom et le pays.
export const CouvertureNokken: React.FC = () => (
  <AbsoluteFill style={{ background: "#a0b4c4" }}>
    <svg width={1080} height={1920} viewBox="0 340 760 1351" style={{ position: "absolute" }}>
      <Lac id="couv" brume={0.6} />
      <PersoProfil look={FILLETTE} x={260} y={SOL - 30} echelle={0.62} />
      <PersoProfil look={FRERE} x={400} y={SOL - 25} echelle={0.48} />
    </svg>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
      <defs>
        <linearGradient id="voile" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#05070f" stopOpacity="0.95" />
          <stop offset="1" stopColor="#05070f" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1080} height={760} fill="url(#voile)" />
      <g transform="translate(540 330) rotate(-3)">
        <rect x={-190} y={-56} width={380} height={108} rx={14} fill={NUIT.rouge} stroke="#05070f" strokeWidth={8} />
        <text x={0} y={24} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={70} letterSpacing={8} fill="#fffdf4">
          LÉGENDE
        </text>
      </g>
      <text x={540} y={520} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={124} letterSpacing={3} fill="#fffdf4" stroke="#05070f" strokeWidth={16} paintOrder="stroke fill">
        LE NØKKEN
      </text>
      <text x={540} y={626} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={76} letterSpacing={6} fill="#fffdf4" stroke="#05070f" strokeWidth={12} paintOrder="stroke fill">
        NORVÈGE
      </text>
    </svg>
  </AbsoluteFill>
);
