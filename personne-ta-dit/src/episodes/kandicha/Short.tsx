import { AbsoluteFill, Sequence, Track, useVideoConfig } from "remotion";
import { voix } from "../../voix/kandicha";
import { Accroche, Cours, Devant, Fin, Nom, Retourne, Revele, Sabots, Soir, Soldats, Souviens, Sourit, Suivre } from "./Scenes";

// Rythme soutenu : un souffle très court entre les scènes, un silence un peu plus long avant les révélations.
const SCENES = [
  ["accroche", Accroche, 0.3],
  ["nom", Nom, 0.35],
  ["soldats", Soldats, 0.3],
  ["suivre", Suivre, 0.4],
  ["sabots", Sabots, 0.55],
  ["soir", Soir, 0.2],
  ["devant", Devant, 0.25],
  ["retourne", Retourne, 0.35],
  ["sourit", Sourit, 0.3],
  ["souviens", Souviens, 0.45],
  ["revele", Revele, 0.6],
  ["cours", Cours, 0.4],
  ["fin", Fin, 1.3],
] as const;

const duree = (id: keyof typeof voix, pause: number, fps: number) => Math.ceil((voix[id].durationInSeconds + pause) * fps);

export const dureeKandicha = (fps: number) => SCENES.reduce((t, [id, , pause]) => t + duree(id, pause, fps), 0);

export const ShortKandicha: React.FC = () => {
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
