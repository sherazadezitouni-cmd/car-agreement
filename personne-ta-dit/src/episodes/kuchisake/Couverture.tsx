import { AbsoluteFill } from "remotion";
import { PersoProfil } from "../../legendes/Gens";
import { ECOLIERE, Nuit, Rue, SOL } from "../../legendes/Japon";
import { NUIT, policeLegende } from "../../legendes/Kandicha";

// Couverture (1080×1920). RÈGLE : aucune créature, aucun indice de la fin. Seulement la situation de départ
// (une écolière seule dans une rue de nuit, sous un lampadaire), l'étiquette « LÉGENDE », le nom et le pays.
export const CouvertureKuchisake: React.FC = () => (
  <AbsoluteFill style={{ background: "#0b1030" }}>
    <svg width={1080} height={1920} viewBox="120 380 760 1351" style={{ position: "absolute" }}>
      <Rue id="couv" lampe={520} distributeur={820} />
      <PersoProfil look={ECOLIERE} x={560} y={SOL + 20} echelle={0.62} />
      <Nuit force={0.55} />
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
      <text x={540} y={520} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={112} letterSpacing={2} fill="#fffdf4" stroke="#05070f" strokeWidth={16} paintOrder="stroke fill">
        KUCHISAKE-ONNA
      </text>
      <text x={540} y={626} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={76} letterSpacing={6} fill="#fffdf4" stroke="#05070f" strokeWidth={12} paintOrder="stroke fill">
        JAPON, 1979
      </text>
    </svg>
  </AbsoluteFill>
);
