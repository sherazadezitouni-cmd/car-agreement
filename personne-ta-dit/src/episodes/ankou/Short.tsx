import { AbsoluteFill, Sequence, Track, useVideoConfig } from "remotion";
import { voix } from "../../voix/ankou";
import { Bruit, Fin, GrandMere, Hiver, Livre, Matin, Minuit, Morte, Regle, Volets, Vu } from "./Scenes";

// Un souffle court entre les scènes, un silence un peu plus long avant les moments forts.
const SCENES = [
  ["regle", Regle, 0.35],
  ["hiver", Hiver, 0.25],
  ["grincement", Bruit, 0.3],
  ["vu", Vu, 0.5],
  ["grandmere", GrandMere, 0.4],
  ["livre", Livre, 0.45],
  ["volets", Volets, 0.4],
  ["minuit", Minuit, 0.7],
  ["matin", Matin, 0.55],
  ["morte", Morte, 0.5],
  ["fin", Fin, 1.6],
] as const;

const duree = (id: keyof typeof voix, pause: number, fps: number) => Math.ceil((voix[id].durationInSeconds + pause) * fps);

export const dureeAnkou = (fps: number) => SCENES.reduce((t, [id, , pause]) => t + duree(id, pause, fps), 0);

export const ShortAnkou: React.FC = () => {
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
