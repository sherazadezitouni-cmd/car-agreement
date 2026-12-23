import { AbsoluteFill, Sequence, Track, useVideoConfig } from "remotion";
import { voix } from "../../voix/aswang";
import { Epilogue, Lola, Matin, NuitScene, Regle, Village } from "./Scenes";

// Un souffle court entre les scènes, un silence un peu plus long avant les moments forts.
const SCENES = [
  ["regle", Regle, 0.35],
  ["village", Village, 0.35],
  ["lola", Lola, 0.4],
  ["nuit", NuitScene, 0.5],
  ["matin", Matin, 0.6],
  ["epilogue", Epilogue, 1.6],
] as const;

const duree = (id: keyof typeof voix, pause: number, fps: number) => Math.ceil((voix[id].durationInSeconds + pause) * fps);

export const dureeAswang = (fps: number) => SCENES.reduce((t, [id, , pause]) => t + duree(id, pause, fps), 0);

export const ShortAswang: React.FC = () => {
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
