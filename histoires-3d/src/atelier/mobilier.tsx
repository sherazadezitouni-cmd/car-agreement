import React from "react";
import { registerRoot, Still } from "remotion";
import { AtelierScene, type ProprietesAtelier } from "./AtelierScene";
import { MobilierVille } from "../blocs/ville/Mobilier";

// Atelier du module : node out/atelier.mjs src/atelier/mobilier.tsx <dossier> <vues> ['{"extinction":0.5}']
const Atelier: React.FC<ProprietesAtelier> = (p) => (
  <AtelierScene {...p}>
    {({ extinction, mouille }) => (
      <>
        <MobilierVille extinction={extinction} mouille={mouille} />
      </>
    )}
  </AtelierScene>
);
const Racine: React.FC = () => <Still id="Atelier" component={Atelier} width={1080} height={1920} defaultProps={{ vue: 0 }} />;
registerRoot(Racine);
