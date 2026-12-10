import React from "react";
import { registerRoot, Still } from "remotion";
import { AtelierScene, type ProprietesAtelier } from "./AtelierScene";
import { HorizonVille } from "../blocs/ville/Horizon";

// Atelier du module : node out/atelier.mjs src/atelier/horizon.tsx <dossier> <vues> ['{"extinction":0.5}']
const Atelier: React.FC<ProprietesAtelier> = (p) => (
  <AtelierScene {...p}>
    {({ extinction, mouille }) => (
      <>
        <HorizonVille extinction={extinction} />
      </>
    )}
  </AtelierScene>
);
const Racine: React.FC = () => <Still id="Atelier" component={Atelier} width={1080} height={1920} defaultProps={{ vue: 0 }} />;
registerRoot(Racine);
