import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useVideoConfig } from "remotion";
import { policeSousTitre } from "../../legendes/Style2";
import { debutsBlocs } from "../../theme";
import { voix } from "../../voix/dameblanche";
import { Legende, Question, RouteNuit, Vide, Voiture } from "./Scenes";

const IDS = ["question", "route", "voiture", "vide", "legende"] as const;
const PAUSES = [0.3, 0.35, 0.3, 0.45, 1.5];
const duree = (k: number, fps: number) => Math.ceil((voix[IDS[k]].durationInSeconds + PAUSES[k]) * fps);
export const dureeDameBlanche = (fps: number) => IDS.reduce((t, _, k) => t + duree(k, fps), 0);

export const ShortDameBlanche: React.FC = () => {
  const { fps } = useVideoConfig();
  const debuts = IDS.map((_, k) => IDS.slice(0, k).reduce((t, __, j) => t + duree(j, fps), 0));
  const bl = (k: number) => debutsBlocs(voix[IDS[k]].captions, fps);
  const sons: [number, string, number][] = [
    [debuts[2] + bl(2)[3] + 2, "grave", 1],
    [debuts[3] + bl(3)[1], "grave", 1],
    [debuts[3] + bl(3)[1] + 2, "coup", 0.9],
    [debuts[4] + bl(4)[5], "grave", 0.8],
  ];
  const Scenes = [Question, RouteNuit, Voiture, Vide];
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {Scenes.map((C, k) => (
        <Sequence key={IDS[k]} name={IDS[k]} from={debuts[k]} durationInFrames={duree(k, fps)}>
          <C />
        </Sequence>
      ))}
      <Sequence name="legende" from={debuts[4]} durationInFrames={duree(4, fps)}>
        <Legende fin={duree(4, fps)} />
      </Sequence>
      {sons.map(([f, nom, vol], k) => (
        <Sequence key={k} from={f} durationInFrames={90} name={nom}>
          <Audio src={staticFile(`sfx/horreur/${nom}.wav`)} volume={vol} />
        </Sequence>
      ))}
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: policeSousTitre, fontWeight: 900, fontSize: 38, letterSpacing: 4, color: "#fff", background: "#b3261e", border: "5px solid #07080c", borderRadius: 14, padding: "8px 26px" }}>LÉGENDE · FRANCE</div>
      </div>
    </AbsoluteFill>
  );
};
