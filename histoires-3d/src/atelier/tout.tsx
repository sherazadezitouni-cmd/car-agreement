import React from "react";
import { registerRoot, Still } from "remotion";
import { AtelierScene, type ProprietesAtelier } from "./AtelierScene";
import { ImmeublesPlace } from "../blocs/ville/Immeubles";
import { SolVille } from "../blocs/ville/Sol";
import { SecuritePlace } from "../blocs/ville/Securite";
import { MobilierVille } from "../blocs/ville/Mobilier";
import { HorizonVille } from "../blocs/ville/Horizon";

// Atelier du module : node out/atelier.mjs src/atelier/tout.tsx <dossier> <vues> ['{"extinction":0.5}']
const Atelier: React.FC<ProprietesAtelier> = (p) => (
  <AtelierScene {...p}>
    {({ extinction, mouille }) => (
      <>
        <SolVille extinction={extinction} mouille={mouille} />
        <ImmeublesPlace extinction={extinction} mouille={mouille} />
        <SecuritePlace extinction={extinction} />
        <MobilierVille extinction={extinction} mouille={mouille} />
        <HorizonVille extinction={extinction} />
      </>
    )}
  </AtelierScene>
);
const Racine: React.FC = () => <Still id="Atelier" component={Atelier} width={1080} height={1920} defaultProps={{ vue: 0, sol: false }} />;
registerRoot(Racine);
