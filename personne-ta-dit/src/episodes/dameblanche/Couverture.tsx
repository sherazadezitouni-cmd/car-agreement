import { AbsoluteFill, staticFile } from "remotion";
import { NUIT, policeLegende } from "../../legendes/Kandicha";
import { R5, Route } from "../../legendes/Route";

// Couverture de « La Dame blanche ». RÈGLE DE L'ÉLÈVE : la miniature ne dévoile rien.
// On montre seulement le départ : une voiture, la nuit, sur la route. Ni la femme, ni le virage, ni la fin.
export const CouvertureDameBlanche: React.FC = () => (
  <AbsoluteFill style={{ background: "#050818" }}>
    <svg width={1080} height={1920} viewBox="90 190 900 1600" style={{ position: "absolute" }}>
      <Route id="cdb" />
      <R5 id="cdba" x={470} e={1.2} roule={0} />
    </svg>
    <AbsoluteFill style={{ backgroundImage: `url(${staticFile("grain.png")})`, backgroundSize: "512px 512px", mixBlendMode: "overlay", opacity: 0.18 }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 50%, rgba(0,0,0,0.65) 100%)" }} />
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
      <g transform="translate(540 270)">
        <rect x={-210} y={-56} width={420} height={112} rx={16} fill={NUIT.rouge} stroke="#04060f" strokeWidth={8} />
        <text x={0} y={22} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={64} letterSpacing={5} fill="#fffdf4">
          LÉGENDE
        </text>
      </g>
      <text x={540} y={480} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={124} letterSpacing={5} fill="#fffdf4" stroke="#04060f" strokeWidth={16} paintOrder="stroke fill">
        LA DAME BLANCHE
      </text>
      <text x={540} y={606} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={84} letterSpacing={5} fill="#fffdf4" stroke="#04060f" strokeWidth={13} paintOrder="stroke fill">
        FRANCE, <tspan fill={NUIT.rouge}>1981</tspan>
      </text>
    </svg>
  </AbsoluteFill>
);
