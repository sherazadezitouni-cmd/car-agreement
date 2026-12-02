import { AbsoluteFill, Sequence, Track, useVideoConfig } from "remotion";
import { voix } from "../../voix/ankou2";
import { Bruit, Fin, GrandMere, Hiver, Livre, Matin, Minuit, Morte, Regle, Volets, Vu } from "./Scenes";

// Style 2 : une coupe par scène de voix (plus les pages du livre). Le reste du temps, la caméra glisse.
export const PAUSES = [0.4, 0.3, 0.3, 0.5, 0.4, 0.45, 0.4, 0.7, 0.55, 0.5, 1.7];
const SCENES = [
  ["regle", Regle],
  ["hiver", Hiver],
  ["grincement", Bruit],
  ["vu", Vu],
  ["grandmere", GrandMere],
  ["livre", Livre],
  ["volets", Volets],
  ["minuit", Minuit],
  ["matin", Matin],
  ["morte", Morte],
  ["fin", Fin],
] as const;

const duree = (id: keyof typeof voix, pause: number, fps: number) => Math.ceil((voix[id].durationInSeconds + pause) * fps);

export const dureeAnkou2 = (fps: number) => SCENES.reduce((t, [id], k) => t + duree(id, PAUSES[k], fps), 0);

export const ShortAnkou2: React.FC = () => {
  const { fps } = useVideoConfig();
  let debut = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Track name="Scènes">
        {SCENES.map(([id, Composant], k) => {
          const d = duree(id, PAUSES[k], fps);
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
