import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useVideoConfig } from "remotion";
import { policeSousTitre } from "../../legendes/Style2";
import { debutsBlocs } from "../../theme";
import { voix } from "../../voix/soupe";
import { Accroche, Gardien, Minuit, Oubli, PAUSE_FIN, Rituel, coupsMinuit, coupsOubli, coupsRituel, pasMinuit } from "./Scenes";

const IDS = ["accroche", "rituel", "oubli", "gardien", "minuit"] as const;
const PAUSES = [0.25, 0.3, 0.4, 0.4, PAUSE_FIN];
const duree = (k: number, fps: number) => Math.ceil((voix[IDS[k]].durationInSeconds + PAUSES[k]) * fps);
export const dureeSoupe = (fps: number) => IDS.reduce((t, _, k) => t + duree(k, fps), 0);

export const ShortSoupe: React.FC = () => {
  const { fps } = useVideoConfig();
  const debuts = IDS.map((_, k) => IDS.slice(0, k).reduce((t, __, j) => t + duree(j, fps), 0));
  const bl = (k: number) => debutsBlocs(voix[IDS[k]].captions, fps);
  const sons: [number, string, number][] = [
    ...coupsRituel(bl(1)).map((f): [number, string, number] => [debuts[1] + f, "coup", 0.8]),
    ...coupsOubli(bl(2)).map((f): [number, string, number] => [debuts[2] + f, "coup", 1]),
    ...coupsMinuit(bl(4)).map((f): [number, string, number] => [debuts[4] + f, "coup", 1]),
    ...pasMinuit(bl(4)).map((f): [number, string, number] => [debuts[4] + f, "pas", 1]),
    [debuts[0] + bl(0)[1] + 12, "grave", 0.9],
    [debuts[3] + bl(3)[3] + 34, "grave", 0.9],
    [debuts[4] + bl(4)[3], "grave", 0.8],
  ];
  const Scenes = [Accroche, Rituel, Oubli, Gardien];
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {Scenes.map((C, k) => (
        <Sequence key={IDS[k]} name={IDS[k]} from={debuts[k]} durationInFrames={duree(k, fps)}>
          <C />
        </Sequence>
      ))}
      <Sequence name="minuit" from={debuts[4]} durationInFrames={duree(4, fps)}>
        <Minuit fin={duree(4, fps)} />
      </Sequence>
      {sons.map(([f, nom, vol], k) => (
        <Sequence key={k} from={f} durationInFrames={90} name={nom}>
          <Audio src={staticFile(`sfx/horreur/${nom}.wav`)} volume={vol} />
        </Sequence>
      ))}
      {/* l'étiquette du format, en haut */}
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: policeSousTitre, fontWeight: 900, fontSize: 38, letterSpacing: 4, color: "#fff", background: "#b3261e", border: "5px solid #07080c", borderRadius: 14, padding: "8px 26px" }}>THREAD HORREUR</div>
      </div>
    </AbsoluteFill>
  );
};
