import React from "react";
import { registerRoot, Still } from "remotion";
import { AtelierScene, type ProprietesAtelier } from "./AtelierScene";
import { ImmeublesPlace } from "../blocs/ville/Immeubles";

// Atelier du module : node out/atelier.mjs src/atelier/immeubles.tsx <dossier> <vues> ['{"extinction":0.5}']
const Atelier: React.FC<ProprietesAtelier> = (p) => (
  <AtelierScene {...p}>
    {({ extinction, mouille }) => (
      <>
        <ImmeublesPlace extinction={extinction} mouille={mouille} />
      </>
    )}
  </AtelierScene>
);
const Racine: React.FC = () => <Still id="Atelier" component={Atelier} width={1080} height={1920} defaultProps={{ vue: 0 }} />;
registerRoot(Racine);
