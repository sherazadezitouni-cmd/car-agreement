import { AbsoluteFill, staticFile } from "remotion";
import { ChatNoel, Fjord, GARCON_IS, Neige } from "../../legendes/Islande";
import { NUIT, policeLegende } from "../../legendes/Kandicha";
import { Petit } from "../../legendes/Style2";

// Couverture (1080×1920), même gabarit que les autres : le nom, la règle, la créature en grand, le héros tout petit, le pays.
export const CouvertureChat: React.FC = () => (
  <AbsoluteFill style={{ background: "#c9d4ee" }}>
    <svg width={1080} height={1920} viewBox="1380 230 900 1600" style={{ position: "absolute" }}>
      <Fjord id="couv" heure="nuit" volets={1} chambreAllumee salonAllume={false} />
      <ChatNoel x={1885} y={1335} echelle={0.92} />
      <Petit tenue={GARCON_IS} x={1560} y={1440} echelle={0.85} peur={1} bras="leve" />
      <Neige />
    </svg>
    <AbsoluteFill style={{ backgroundImage: `url(${staticFile("grain.png")})`, backgroundSize: "512px 512px", mixBlendMode: "overlay", opacity: 0.16 }} />
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
      <defs>
        <linearGradient id="couv-c-voile" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#04060f" stopOpacity="0.92" />
          <stop offset="1" stopColor="#04060f" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1080} height={640} fill="url(#couv-c-voile)" />
      <text x={540} y={380} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={118} letterSpacing={6} fill="#fffdf4" stroke="#04060f" strokeWidth={16} paintOrder="stroke fill">
        LE CHAT DE NOËL
      </text>
      <text x={540} y={500} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={84} letterSpacing={5} fill="#fffdf4" stroke="#04060f" strokeWidth={13} paintOrder="stroke fill">
        PORTE DU <tspan fill={NUIT.rouge}>NEUF</tspan> À NOËL
      </text>
      <g transform="translate(820 1640) rotate(-5)">
        <rect x={-150} y={-52} width={300} height={104} rx={14} fill={NUIT.rouge} stroke="#04060f" strokeWidth={8} />
        <text x={0} y={22} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={64} letterSpacing={5} fill="#fffdf4">
          ISLANDE
        </text>
      </g>
    </svg>
  </AbsoluteFill>
);
