import { Composition, Folder, Still } from "remotion";
import { ApercuSoupe } from "./legendes/Immeuble";
import { ShortSoupe, dureeSoupe } from "./episodes/soupe/Short";
import { ShortDameBlanche, dureeDameBlanche } from "./episodes/dameblanche/Short";
import { CouvertureDameBlanche } from "./episodes/dameblanche/Couverture";
import { CouvertureSoupe } from "./episodes/soupe/Couverture";
import { CouvertureAnkou } from "./episodes/ankou/Couverture";
import { ShortAnkou, dureeAnkou } from "./episodes/ankou/Short";
import { CouvertureAnkou2 } from "./episodes/ankou2/Couverture";
import { ShortAnkou2, dureeAnkou2 } from "./episodes/ankou2/Short";
import { CouvertureKandicha } from "./episodes/kandicha/Couverture";
import { ShortKandicha, dureeKandicha } from "./episodes/kandicha/Short";
import { CouvertureKelpie } from "./episodes/kelpie/Couverture";
import { CouvertureChat } from "./episodes/chat/Couverture";
import { ShortChat, dureeChat } from "./episodes/chat/Short";
import { ShortKelpie, dureeKelpie } from "./episodes/kelpie/Short";
import { ShortKevin } from "./episodes/kevin/Short";
import { CouvertureKuchisake } from "./episodes/kuchisake/Couverture";
import { ShortKuchisake, dureeKuchisake } from "./episodes/kuchisake/Short";
import { CouvertureAswang } from "./episodes/aswang/Couverture";
import { ShortAswang, dureeAswang } from "./episodes/aswang/Short";
import { CouvertureNokken } from "./episodes/nokken/Couverture";
import { ShortNokken, dureeNokken } from "./episodes/nokken/Short";
import { CouvertureTokoloshe } from "./episodes/tokoloshe/Couverture";
import { ShortTokoloshe, dureeTokoloshe } from "./episodes/tokoloshe/Short";
import { CouvertureMidi } from "./episodes/midi/Couverture";
import { ShortMidi, dureeMidi } from "./episodes/midi/Short";
import { ShortTheo } from "./episodes/theo/Short";
import { DemoFaitAvec, DemoFront, DemoSerie, DemoSerieFilm } from "./formats/Demos";
import { Avatar, Banniere, Miniature, MiniatureShort } from "./marque/Marque";
import { ApercuLegende } from "./legendes/Kandicha";
import { BanniereLegendes, Logo, PropositionsLogo } from "./legendes/Logo";
import { DUREE_TEST, TestAnimation } from "./legendes/TestAnimation";
import { PropositionsDA } from "./marque/PropositionsDA";
import { PropositionsSam } from "./marque/PropositionsSam";
import { dureeTotale } from "./timing";
import { voix as voixKevin } from "./voix/kevin";
import { voix as voixTheo } from "./voix/theo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Episodes">
        <Composition
          id="VoiciKevin"
          component={ShortKevin}
          durationInFrames={dureeTotale(voixKevin, 30)}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="VoiciTheo"
          component={ShortTheo}
          durationInFrames={dureeTotale(voixTheo, 30)}
          fps={30}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="Formats">
        <Composition id="DameBlanche" component={ShortDameBlanche} durationInFrames={dureeDameBlanche(30)} fps={30} width={1080} height={1920} />
        <Composition id="Soupe" component={ShortSoupe} durationInFrames={dureeSoupe(30)} fps={30} width={1080} height={1920} />
        <Still id="CouvertureDameBlanche" component={CouvertureDameBlanche} width={1080} height={1920} />
        <Still id="CouvertureSoupe" component={CouvertureSoupe} width={1080} height={1920} />
        <Still id="ApercuSoupe" component={ApercuSoupe} width={1080} height={1920} defaultProps={{ n: 1 }} />
        <Still id="DemoFront" component={DemoFront} width={1080} height={1920} />
        <Still id="DemoSerie" component={DemoSerie} width={1080} height={1920} />
        <Still id="DemoSerieFilm" component={DemoSerieFilm} width={1920} height={1080} />
        <Still id="DemoFaitAvec" component={DemoFaitAvec} width={1080} height={1920} />
      </Folder>
      <Folder name="Legendes">
        <Composition id="CouvertureChat" component={CouvertureChat} durationInFrames={60} fps={30} width={1080} height={1920} />
        <Composition id="ChatDeNoel" component={ShortChat} durationInFrames={dureeChat(30)} fps={30} width={1080} height={1920} />
        <Composition id="CouvertureAnkou2" component={CouvertureAnkou2} durationInFrames={60} fps={30} width={1080} height={1920} />
        <Composition id="Ankou2" component={ShortAnkou2} durationInFrames={dureeAnkou2(30)} fps={30} width={1080} height={1920} />
        <Composition id="CouvertureAnkou" component={CouvertureAnkou} durationInFrames={60} fps={30} width={1080} height={1920} />
        <Composition id="CouvertureKelpie" component={CouvertureKelpie} durationInFrames={60} fps={30} width={1080} height={1920} />
        <Composition id="Kelpie" component={ShortKelpie} durationInFrames={dureeKelpie(30)} fps={30} width={1080} height={1920} />
        <Composition id="CouvertureKandicha" component={CouvertureKandicha} durationInFrames={60} fps={30} width={1080} height={1920} />
        <Still id="CouvertureKuchisake" component={CouvertureKuchisake} width={1080} height={1920} />
        <Composition id="Kuchisake" component={ShortKuchisake} durationInFrames={dureeKuchisake(30)} fps={30} width={1080} height={1920} />
        <Still id="CouvertureAswang" component={CouvertureAswang} width={1080} height={1920} />
        <Composition id="Aswang" component={ShortAswang} durationInFrames={dureeAswang(30)} fps={30} width={1080} height={1920} />
        <Still id="CouvertureNokken" component={CouvertureNokken} width={1080} height={1920} />
        <Composition id="Nokken" component={ShortNokken} durationInFrames={dureeNokken(30)} fps={30} width={1080} height={1920} />
        <Still id="CouvertureTokoloshe" component={CouvertureTokoloshe} width={1080} height={1920} />
        <Composition id="Tokoloshe" component={ShortTokoloshe} durationInFrames={dureeTokoloshe(30)} fps={30} width={1080} height={1920} />
        <Still id="CouvertureMidi" component={CouvertureMidi} width={1080} height={1920} />
        <Composition id="DameDeMidi" component={ShortMidi} durationInFrames={dureeMidi(30)} fps={30} width={1080} height={1920} />
        <Composition id="Ankou" component={ShortAnkou} durationInFrames={dureeAnkou(30)} fps={30} width={1080} height={1920} />
        <Composition id="TestAnimation" component={TestAnimation} durationInFrames={DUREE_TEST} fps={30} width={1080} height={1920} />
        <Composition id="Kandicha" component={ShortKandicha} durationInFrames={dureeKandicha(30)} fps={30} width={1080} height={1920} />
        <Still id="ApercuLegende" component={ApercuLegende} width={2180} height={1920} />
      </Folder>
      <Folder name="Chaine">
        <Still id="Logo" component={Logo} width={800} height={800} defaultProps={{ variante: "horloge" as const }} />
        <Still id="BanniereLegendes" component={BanniereLegendes} width={2560} height={1440} />
        <Still id="PropositionsLogo" component={PropositionsLogo} width={2400} height={920} />
        <Still id="PropositionsSam" component={PropositionsSam} width={2400} height={1500} />
        <Still id="PropositionsDA" component={PropositionsDA} width={3280} height={1920} />
        <Still
          id="Banniere"
          component={Banniere}
          width={2560}
          height={1440}
          defaultProps={{
            nom: "MA *CHAÎNE*",
            slogan: "Un nouveau cliché chaque jour",
            rayonClair: "#6fa8ff",
            rayonFonce: "#2f5fa8",
            perso: "kevin",
            persoBis: "theo",
            expression: "malin",
          }}
        />
        <Still
          id="Avatar"
          component={Avatar}
          width={800}
          height={800}
          defaultProps={{
            nom: "PERSONNE T'A DIT",
            slogan: "",
            rayonClair: "#bfe9e2",
            rayonFonce: "#8fd6cb",
            perso: "sam",
            persoBis: "theo",
            expression: "malin",
          }}
        />
        <Still
          id="Miniature"
          component={Miniature}
          width={1280}
          height={720}
          defaultProps={{
            titre: "IL A *TOUJOURS 1 %*",
            nom: "MA CHAÎNE",
            slogan: "",
            rayonClair: "#ff7a63",
            rayonFonce: "#d63a2f",
            perso: "kevin",
            persoBis: "theo",
            expression: "choc",
          }}
        />
        <Still
          id="MiniatureShort"
          component={MiniatureShort}
          width={1080}
          height={1920}
          defaultProps={{
            titre: "VOICI *KEVIN*",
            nom: "MA CHAÎNE",
            slogan: "",
            rayonClair: "#a98be0",
            rayonFonce: "#6c4bb3",
            perso: "kevin",
            persoBis: "theo",
            expression: "malin",
          }}
        />
      </Folder>
    </>
  );
};
