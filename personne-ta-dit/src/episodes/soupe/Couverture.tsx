import { AbsoluteFill, staticFile } from "remotion";
import { Bol, MOI, Palier } from "../../legendes/Immeuble";
import { NUIT, policeLegende } from "../../legendes/Kandicha";
import { Petit } from "../../legendes/Style2";

// Couverture du thread horreur n°1 : l'étiquette du format, le nom de l'histoire, la question.
// L'image ne montre que ce qu'on sait dans les 10 premières secondes : le bol, la porte du 4e… et l'œil au judas.
export const CouvertureSoupe: React.FC = () => (
  <AbsoluteFill style={{ background: "#04050a" }}>
    <svg width={1080} height={1920} viewBox="40 330 760 1351" style={{ position: "absolute" }}>
      <Palier
        id="cv"
        etage={4}
        lampe={0.8}
        devant={
          <g>
            <circle cx={310} cy={860} r={30} fill="#bcd2ff" opacity={0.3} />
            <circle cx={310} cy={860} r={11} fill="#f4f8ff" />
            <circle cx={310} cy={860} r={5} fill="#07080c" />
          </g>
        }
      >
        <Bol x={310} y={1392} plein />
        <Petit tenue={MOI} x={600} y={1420} echelle={1.3} miroir bras="tendu" />
      </Palier>
    </svg>
    <AbsoluteFill style={{ backgroundImage: `url(${staticFile("grain.png")})`, backgroundSize: "512px 512px", mixBlendMode: "overlay", opacity: 0.18 }} />
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
      <defs>
        <linearGradient id="cv-voile" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#04060f" stopOpacity="0.95" />
          <stop offset="1" stopColor="#04060f" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1080} height={760} fill="url(#cv-voile)" />
      <g transform="translate(540 250)">
        <rect x={-270} y={-52} width={540} height={104} rx={16} fill={NUIT.rouge} stroke="#04060f" strokeWidth={8} />
        <text x={0} y={22} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={64} letterSpacing={5} fill="#fffdf4">
          THREAD HORREUR
        </text>
      </g>
      <text x={540} y={450} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={124} letterSpacing={5} fill="#fffdf4" stroke="#04060f" strokeWidth={16} paintOrder="stroke fill">
        LA SOUPE DU 4
        <tspan fontSize={70} dy={-44}>
          E
        </tspan>
      </text>
      <text x={540} y={580} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={92} letterSpacing={5} fill="#fffdf4" stroke="#04060f" strokeWidth={14} paintOrder="stroke fill">
        <tspan fill={NUIT.rouge}>QUI</tspan> LAVE LE BOL ?
      </text>
    </svg>
  </AbsoluteFill>
);
