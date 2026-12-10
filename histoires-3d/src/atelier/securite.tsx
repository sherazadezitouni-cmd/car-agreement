import React from "react";
import { registerRoot, Still } from "remotion";
import { AtelierScene, type ProprietesAtelier } from "./AtelierScene";
import { EquipementProjecteur, SecuritePlace, TeteProjecteur } from "../blocs/ville/Securite";
import { CIBLE_GEANT, Faisceau, PROJ_A, projPos, Spot } from "../blocs/Place";

const PI = Math.PI;

// Les 6 projecteurs avec le nouvel équipement (même calcul que Projecteur dans Place.tsx) ; le 0 est cassé.
const Projecteurs: React.FC<{ readonly brise?: boolean }> = () => (
  <>
    {[0, 1, 2, 3, 4, 5].map((k) => {
      const p = projPos(k);
      const vise = Math.atan2(-p[1] + CIBLE_GEANT[1], Math.hypot(p[0], p[2]));
      const casse = k === 0;
      const f = casse ? 0 : 1;
      return (
        <React.Fragment key={k}>
          <group position={[p[0], 0, p[2]]} rotation={[0, PROJ_A[k] + PI, 0]}>
            <EquipementProjecteur k={k} on={f} />
            <group position={[0, 6.2, 0]} rotation={[-vise, 0, 0]}>
              <TeteProjecteur on={f} casse={casse} />
            </group>
          </group>
          <Faisceau de={p} vers={[CIBLE_GEANT[0], 0.5, CIBLE_GEANT[2]]} rayon={2.6} force={f * 0.6} depart={0.5} />
          <Spot de={p} vers={CIBLE_GEANT} force={f} angle={0.36} ombre={k === 1} />
        </React.Fragment>
      );
    })}
  </>
);

// Atelier du module : node out/atelier.mjs src/atelier/securite.tsx <dossier> <vues> ['{"extinction":0.5}']
const Atelier: React.FC<ProprietesAtelier & { readonly brise?: boolean }> = ({ brise, ...p }) => (
  <AtelierScene {...p} projecteurs={false}>
    {({ extinction }) => (
      <>
        <SecuritePlace extinction={extinction} brise={brise} />
        <Projecteurs />
      </>
    )}
  </AtelierScene>
);
const Racine: React.FC = () => <Still id="Atelier" component={Atelier} width={1080} height={1920} defaultProps={{ vue: 0 }} />;
registerRoot(Racine);
