import React from "react";
import { Composition, Still } from "remotion";
// Chaque histoire = un dossier src/episodes/<id>/ qui exporte sa composition, sa durée et sa couverture.
// Pour ajouter une histoire : une ligne d'import + une <Composition> + une <Still> (voir l'exemple du géant).
import { CouvertureGeant, dureeGeantNoir, GeantNoir } from "./episodes/geant/Geant";
import { CouvertureTortueHoquet, dureeTortueHoquet, TortueHoquet } from "./episodes/hoquet/TortueHoquet";
// Galerie des lieux (une image fixe par lieu) : node out/galerie.mjs out/galerie
import { COMPOSANTS_GALERIE } from "./atelier/Galerie";
// Images de casting de MA troupe (src/troupe/ma-troupe.ts) : node out/casting.mjs troupe|propositions|portrait …
import { Casting, EXEMPLE_PROPOSITIONS, Portrait, Propositions } from "./troupe/Casting";
// Carte d'abonnement (nom et @ de TA chaîne : src/chaine.ts) : npx remotion still src/index.ts CarteAbonnement … --frame=20
import { ApercuCarteAbonnement } from "./front/Fx";

export const RemotionRoot: React.FC = () => (
  <>
    {/* Exemple de référence : « Dans ma ville, il y a un géant qui ne bouge que dans le noir » */}
    <Composition id="GeantNoir" component={GeantNoir} durationInFrames={dureeGeantNoir(30)} fps={30} width={1080} height={1920} />
    <Still id="CouvertureGeant" component={CouvertureGeant} width={1080} height={1920} />
    <Composition id="TortueHoquet" component={TortueHoquet} durationInFrames={dureeTortueHoquet(30)} fps={30} width={1080} height={1920} />
    <Still id="CouvertureTortueHoquet" component={CouvertureTortueHoquet} width={1080} height={1920} />
    {/* NOUVELLES HISTOIRES ICI */}
    {/* Casting : la planche de la troupe, des propositions de looks (A, B, C…), le portrait d'un perso */}
    <Still id="Casting" component={Casting} width={1080} height={1920} defaultProps={{ titre: "Ta troupe" }} />
    <Still id="Propositions" component={Propositions} width={1080} height={1920} defaultProps={EXEMPLE_PROPOSITIONS} />
    <Still id="Portrait" component={Portrait} width={1080} height={1920} defaultProps={{ expr: "joie" as const, texte: true }} />
    {/* Carte d'abonnement : image 20 = avant le clic, image 45 = « ABONNÉ ✓ » */}
    <Composition id="CarteAbonnement" component={ApercuCarteAbonnement} durationInFrames={60} fps={30} width={1080} height={1920} />
    {/* Galerie des lieux : « Galerie-<lieu> », prop plan = 0 ou 1 (les deux cadrages conseillés) */}
    {COMPOSANTS_GALERIE.map(({ id, C }) => (
      <Still key={id} id={id} component={C} width={1080} height={1920} defaultProps={{ plan: 0 }} />
    ))}
  </>
);
