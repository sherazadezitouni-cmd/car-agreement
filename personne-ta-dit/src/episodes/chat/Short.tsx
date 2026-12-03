import { AbsoluteFill, Sequence, Track, useVideoConfig } from "remotion";
import { voix } from "../../voix/chat2";
import { Creature, Epilogue, Ferme, Matin, Nuit, Origine, Paquet, Regle, Sommet } from "./Scenes";

export const PAUSES = [0.45, 0.4, 0.4, 0.35, 0.5, 0.5, 0.6, 0.6, 1.8];
const SCENES = [
  ["regle", Regle],
  ["creature", Creature],
  ["origine", Origine],
  ["ferme", Ferme],
  ["paquet", Paquet],
  ["nuit", Nuit],
  ["sommet", Sommet],
  ["matin", Matin],
  ["epilogue", Epilogue],
] as const;

const duree = (id: keyof typeof voix, pause: number, fps: number) => Math.ceil((voix[id].durationInSeconds + pause) * fps);

export const dureeChat = (fps: number) => SCENES.reduce((t, [id], k) => t + duree(id, PAUSES[k], fps), 0);

export const ShortChat: React.FC = () => {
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
