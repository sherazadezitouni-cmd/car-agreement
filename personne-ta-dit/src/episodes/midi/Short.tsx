import { AbsoluteFill, Sequence, Track, useVideoConfig } from "remotion";
import { voix } from "../../voix/midi";
import { Apparition, Epilogue, Epreuve, Moisson, Oncle, Regle, UneHeure } from "./Scenes";

// Un souffle court entre les scènes, un silence un peu plus long avant les moments forts.
const SCENES = [
  ["regle", Regle, 0.35],
  ["moisson", Moisson, 0.3],
  ["apparition", Apparition, 0.45],
  ["oncle", Oncle, 0.4],
  ["epreuve", Epreuve, 0.5],
  ["cloche", UneHeure, 0.6],
  ["epilogue", Epilogue, 1.6],
] as const;

const duree = (id: keyof typeof voix, pause: number, fps: number) => Math.ceil((voix[id].durationInSeconds + pause) * fps);

export const dureeMidi = (fps: number) => SCENES.reduce((t, [id, , pause]) => t + duree(id, pause, fps), 0);

export const ShortMidi: React.FC = () => {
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
