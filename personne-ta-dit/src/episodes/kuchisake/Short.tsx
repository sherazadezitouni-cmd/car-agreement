import { AbsoluteFill, Sequence, Track, useVideoConfig } from "remotion";
import { voix } from "../../voix/kuchisake";
import { Epilogue, Mamie, Question, Regle, Rentree, Retour } from "./Scenes";

// Un souffle court entre les scènes, un silence un peu plus long avant les moments forts.
const SCENES = [
  ["regle", Regle, 0.35],
  ["retour", Retour, 0.35],
  ["mamie", Mamie, 0.4],
  ["question", Question, 0.5],
  ["maison", Rentree, 0.6],
  ["epilogue", Epilogue, 1.6],
] as const;

const duree = (id: keyof typeof voix, pause: number, fps: number) => Math.ceil((voix[id].durationInSeconds + pause) * fps);

export const dureeKuchisake = (fps: number) => SCENES.reduce((t, [id, , pause]) => t + duree(id, pause, fps), 0);

export const ShortKuchisake: React.FC = () => {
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
