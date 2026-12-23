import { AbsoluteFill, Sequence, Track, useVideoConfig } from "remotion";
import { voix } from "../../voix/nokken";
import { ChevalScene, Epilogue, LacScene, Lache, Papi, Regle } from "./Scenes";

// Un souffle court entre les scènes, un silence un peu plus long avant les moments forts.
const SCENES = [
  ["regle", Regle, 0.35],
  ["lac", LacScene, 0.35],
  ["papi", Papi, 0.4],
  ["cheval", ChevalScene, 0.5],
  ["lache", Lache, 0.6],
  ["epilogue", Epilogue, 1.6],
] as const;

const duree = (id: keyof typeof voix, pause: number, fps: number) => Math.ceil((voix[id].durationInSeconds + pause) * fps);

export const dureeNokken = (fps: number) => SCENES.reduce((t, [id, , pause]) => t + duree(id, pause, fps), 0);

export const ShortNokken: React.FC = () => {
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
