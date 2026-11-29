import { AbsoluteFill } from "remotion";
import { NUIT, policeLegende } from "./Kandicha";

// Photo de profil de la chaîne « L'Heure des Légendes » (800×800, recadrée en rond) : trois propositions autour de l'heure.
export type VarianteLogo = "horloge" | "livre" | "sablier";

const CREME = NUIT.lune;
const ENCRE = "#04060f";

const Fond: React.FC<{ readonly id: string }> = ({ id }) => (
  <>
    <defs>
      <radialGradient id={`fond-${id}`} cx="0.5" cy="0.42" r="0.75">
        <stop offset="0" stopColor="#22306a" />
        <stop offset="1" stopColor="#060a1c" />
      </radialGradient>
    </defs>
    <rect width={800} height={800} fill={`url(#fond-${id})`} />
  </>
);

const Graduations: React.FC<{ readonly r: number; readonly couleur: string }> = ({ r, couleur }) => (
  <>
    {Array.from({ length: 12 }, (_, i) => (
      <path key={i} d={`M0 ${-r} v${i % 3 === 0 ? 46 : 24}`} stroke={couleur} strokeWidth={i % 3 === 0 ? 16 : 9} strokeLinecap="round" transform={`rotate(${i * 30})`} />
    ))}
  </>
);

// A — L'horloge qui regarde : un cadran, deux aiguilles, et un œil rouge au centre.
const Horloge: React.FC = () => (
  <svg width={800} height={800} viewBox="0 0 800 800">
    <Fond id="a" />
    <g transform="translate(400 400)">
      <circle r={292} fill={CREME} />
      <circle r={292} fill="none" stroke={ENCRE} strokeWidth={18} />
      <Graduations r={258} couleur={ENCRE} />
      <path d="M0 0 L0 -196" stroke={ENCRE} strokeWidth={20} strokeLinecap="round" transform="rotate(-52)" />
      <path d="M0 0 L0 -138" stroke={ENCRE} strokeWidth={26} strokeLinecap="round" transform="rotate(62)" />
      <path d="M-88 0 Q0 -66 88 0 Q0 66 -88 0 Z" fill={ENCRE} />
      <circle r={34} fill={NUIT.rouge} />
      <circle r={13} fill={ENCRE} />
    </g>
  </svg>
);

// B — Le livre de légendes : un livre ouvert, et l'horloge qui se lève au-dessus comme un astre.
const Livre: React.FC = () => (
  <svg width={800} height={800} viewBox="0 0 800 800">
    <Fond id="b" />
    <g transform="translate(400 330)">
      <circle r={178} fill={CREME} />
      <Graduations r={156} couleur={ENCRE} />
      <path d="M0 0 L0 -112" stroke={ENCRE} strokeWidth={16} strokeLinecap="round" transform="rotate(-52)" />
      <path d="M0 0 L0 -80" stroke={NUIT.rouge} strokeWidth={20} strokeLinecap="round" transform="rotate(62)" />
      <circle r={16} fill={ENCRE} />
    </g>
    {/* le livre ouvert */}
    <path d="M400 500 Q280 440 130 470 L130 650 Q280 620 400 680 Z" fill="#f4ecd6" stroke={ENCRE} strokeWidth={14} strokeLinejoin="round" />
    <path d="M400 500 Q520 440 670 470 L670 650 Q520 620 400 680 Z" fill="#e3d6b6" stroke={ENCRE} strokeWidth={14} strokeLinejoin="round" />
    <path d="M190 520 Q290 500 360 540 M190 570 Q290 550 360 590 M440 540 Q510 500 610 520 M440 590 Q510 550 610 570" stroke={ENCRE} strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.6} />
    <path d="M400 500 V680" stroke={ENCRE} strokeWidth={10} />
  </svg>
);

// C — Le sablier : le temps d'une légende, le sable est rouge.
const Sablier: React.FC = () => (
  <svg width={800} height={800} viewBox="0 0 800 800">
    <Fond id="c" />
    <circle cx={400} cy={400} r={300} fill={ENCRE} />
    <circle cx={400} cy={400} r={300} fill="none" stroke={CREME} strokeWidth={14} />
    <rect x={250} y={170} width={300} height={36} rx={14} fill={CREME} />
    <rect x={250} y={594} width={300} height={36} rx={14} fill={CREME} />
    <path d="M282 206 H518 Q518 330 420 400 Q518 470 518 594 H282 Q282 470 380 400 Q282 330 282 206 Z" fill="#12183a" stroke={CREME} strokeWidth={14} strokeLinejoin="round" />
    <path d="M318 290 H482 Q470 350 406 392 H394 Q330 350 318 290 Z" fill={NUIT.rouge} />
    <path d="M400 396 V540" stroke={NUIT.rouge} strokeWidth={10} />
    <path d="M316 588 Q330 500 400 486 Q470 500 484 588 Z" fill={NUIT.rouge} />
  </svg>
);

const VARIANTES = { horloge: Horloge, livre: Livre, sablier: Sablier } as const;

export const Logo: React.FC<{ readonly variante: VarianteLogo }> = ({ variante }) => {
  const V = VARIANTES[variante];
  return (
    <AbsoluteFill>
      <V />
    </AbsoluteFill>
  );
};

// Planche de comparaison : les trois logos, dans un rond comme sur TikTok et YouTube, en grand et en tout petit.
export const PropositionsLogo: React.FC = () => (
  <AbsoluteFill style={{ background: "#101010", fontFamily: policeLegende }}>
    {(["horloge", "livre", "sablier"] as const).map((v, i) => {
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
