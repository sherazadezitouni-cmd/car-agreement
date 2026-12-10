import React from "react";
import { registerRoot, Still } from "remotion";
import { AtelierScene, type ProprietesAtelier } from "./AtelierScene";
import { SolVille } from "../blocs/ville/Sol";

// Atelier du module : node out/atelier.mjs src/atelier/sol.tsx <dossier> <vues> ['{"extinction":0.5}']
const Atelier: React.FC<ProprietesAtelier> = (p) => (
  <AtelierScene {...p}>
    {({ extinction, mouille }) => (
      <>
        <SolVille extinction={extinction} mouille={mouille} />
      </>
    )}
  </AtelierScene>
);
const Racine: React.FC = () => <Still id="Atelier" component={Atelier} width={1080} height={1920} defaultProps={{ vue: 0, sol: false }} />;
registerRoot(Racine);
