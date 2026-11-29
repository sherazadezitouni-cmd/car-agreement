import { AbsoluteFill } from "remotion";
import { NUIT, policeLegende } from "./Kandicha";

// Photo de profil de la chaîne (800×800, recadrée en rond par TikTok) : trois propositions dans l'univers « légendes ».
export type VarianteLogo = "yeux" | "serrure" | "lune";

const Fond: React.FC<{ readonly id: string }> = ({ id }) => (
  <>
    <defs>
      <radialGradient id={`fond-${id}`} cx="0.5" cy="0.42" r="0.75">
        <stop offset="0" stopColor="#22306a" />
        <stop offset="1" stopColor="#060a1c" />
      </radialGradient>
      <radialGradient id={`halo-${id}`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#f1e9cf" stopOpacity="0.45" />
        <stop offset="1" stopColor="#f1e9cf" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width={800} height={800} fill={`url(#fond-${id})`} />
  </>
);

// A — Deux yeux rouges dans le noir, sous la lune.
const Yeux: React.FC = () => (
  <svg width={800} height={800} viewBox="0 0 800 800">
    <Fond id="a" />
    <circle cx={400} cy={250} r={230} fill="url(#halo-a)" />
    <circle cx={400} cy={250} r={96} fill={NUIT.lune} />
    <circle cx={368} cy={226} r={17} fill="#ddd4b6" />
    <circle cx={432} cy={286} r={11} fill="#ddd4b6" />
    <path d="M0 470 Q200 400 400 450 Q600 400 800 470 L800 800 L0 800 Z" fill="#04060f" />
    <path d="M270 590 Q320 548 372 590 Q320 622 270 590 Z" fill={NUIT.rouge} />
    <path d="M428 590 Q480 548 530 590 Q480 622 428 590 Z" fill={NUIT.rouge} />
    <ellipse cx={321} cy={588} rx={9} ry={20} fill="#04060f" />
    <ellipse cx={479} cy={588} rx={9} ry={20} fill="#04060f" />
  </svg>
);

// B — Le trou de serrure : quelque chose regarde de l'autre côté.
const Serrure: React.FC = () => (
  <svg width={800} height={800} viewBox="0 0 800 800">
    <Fond id="b" />
    <circle cx={400} cy={400} r={300} fill="#04060f" />
    <circle cx={400} cy={400} r={300} fill="none" stroke={NUIT.lune} strokeWidth={14} />
    <path d="M400 190 A112 112 0 0 1 470 388 L506 610 L294 610 L330 388 A112 112 0 0 1 400 190 Z" fill={NUIT.lune} />
    <path d="M330 300 Q400 248 470 300 Q400 344 330 300 Z" fill="#04060f" />
    <circle cx={400} cy={298} r={24} fill={NUIT.rouge} />
    <circle cx={400} cy={298} r={9} fill="#04060f" />
  </svg>
);

// C — La lune et les initiales.
const Lune: React.FC = () => (
  <svg width={800} height={800} viewBox="0 0 800 800">
    <Fond id="c" />
    <circle cx={400} cy={400} r={330} fill="url(#halo-c)" />
    <circle cx={400} cy={400} r={236} fill={NUIT.lune} />
    <circle cx={300} cy={300} r={34} fill="#ddd4b6" />
    <circle cx={520} cy={500} r={22} fill="#ddd4b6" />
    <text x={400} y={470} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={200} letterSpacing={6} fill="#060a1c">
      P<tspan fill={NUIT.rouge}>T</tspan>D
    </text>
  </svg>
);

const VARIANTES = { yeux: Yeux, serrure: Serrure, lune: Lune } as const;

export const Logo: React.FC<{ readonly variante: VarianteLogo }> = ({ variante }) => {
  const V = VARIANTES[variante];
  return (
    <AbsoluteFill>
      <V />
    </AbsoluteFill>
  );
};

// Planche de comparaison : les trois logos, dans un rond comme sur TikTok, en grand et en tout petit.
export const PropositionsLogo: React.FC = () => (
  <AbsoluteFill style={{ background: "#101010", fontFamily: policeLegende }}>
    {(["yeux", "serrure", "lune"] as const).map((v, i) => {
      const V = VARIANTES[v];
      return (
        <div key={v} style={{ position: "absolute", left: 60 + i * 780, top: 60, width: 720, textAlign: "center" }}>
          <div style={{ width: 640, height: 640, margin: "0 auto", borderRadius: "50%", overflow: "hidden" }}>
            <div style={{ scale: "0.8", transformOrigin: "0 0" }}>
              <V />
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 30, marginTop: 36 }}>
            <div style={{ width: 96, height: 96, borderRadius: "50%", overflow: "hidden" }}>
              <div style={{ scale: "0.12", transformOrigin: "0 0" }}>
                <V />
              </div>
            </div>
            <div style={{ color: "#fff", fontSize: 70, fontWeight: 700, letterSpacing: 4 }}>{["A", "B", "C"][i]}</div>
          </div>
        </div>
      );
    })}
  </AbsoluteFill>
);
