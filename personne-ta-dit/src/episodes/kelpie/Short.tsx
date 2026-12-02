import { AbsoluteFill, Sequence, Track, useVideoConfig } from "remotion";
import { voix } from "../../voix/kelpie";
import { Cousins, Couteau, Doigt, Epilogue, Ete, GrandPere, Referme, Regle } from "./Scenes";

// Très peu de coupes : une par scène de voix (8 en tout). Le reste du temps, la caméra glisse.
const SCENES = [
  ["regle", Regle, 0.5],
  ["ete", Ete, 0.45],
  ["cousins", Cousins, 0.45],
  ["grandpere", GrandPere, 0.4],
  ["doigt", Doigt, 0.3],
  ["couteau", Couteau, 0.9],
  ["loch", Referme, 0.8],
  ["epilogue", Epilogue, 1.8],
] as const;

const duree = (id: keyof typeof voix, pause: number, fps: number) => Math.ceil((voix[id].durationInSeconds + pause) * fps);

export const dureeKelpie = (fps: number) => SCENES.reduce((t, [id, , pause]) => t + duree(id, pause, fps), 0);

export const ShortKelpie: React.FC = () => {
  const { fps } = useVideoConfig();
  let debut = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Track name="Scènes">
        {SCENES.map(([id, Composant, pause]) => {
          const d = duree(id, pause, fps);
          const from = debut;
          debut += d;
          return (
            <Sequence key={id} name={id} from={from} durationInFrames={d}>
              <Composant />
            </Sequence>
          );
        })}
      </Track>
    </AbsoluteFill>
  );
};
