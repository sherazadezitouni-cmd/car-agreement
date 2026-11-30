// L'Heure des Légendes — épisode 3 : la Dame de midi (Pologne). Récit à la 1re personne. Une légende de plein jour.
// `dit` = ce qui est prononcé, `affiche` = sous-titre (mot entre *étoiles* = en rouge). Un bloc = un plan ou une action.
// Vérifié : femme en blanc dans les champs à midi, tourbillon de poussière, faux ou faucille, pose des questions et frappe
// ceux dont la réponse lui déplaît ; on lui attribuait insolations, douleurs à la nuque, folie (Britannica, Wikipédia…).
// Non confirmé (dit par l'oncle) : lui parler sans s'arrêter jusqu'à une heure. Mise en scène : le garçon, l'oncle, la ligne rouge.
export const vitesse = 1.1;

export const scenes = [
  {
    id: "regle",
    blocs: [
      { dit: "[serious] En Pologne,", affiche: "EN *POLOGNE*," },
      { dit: "les anciens ont une règle.", affiche: "LES ANCIENS ONT *UNE RÈGLE*." },
      { dit: "À midi, en plein été,", affiche: "À *MIDI*, EN PLEIN ÉTÉ," },
      { dit: "personne ne reste seul dans les champs.", affiche: "PERSONNE NE RESTE *SEUL*." },
      { dit: "À cause d'elle.", affiche: "À CAUSE *D'ELLE*." },
      { dit: "La Dame de midi.", affiche: "LA *DAME DE MIDI*." },
      { dit: "La seule créature qui chasse en plein soleil.", affiche: "ELLE CHASSE EN *PLEIN SOLEIL*." },
    ],
  },
  {
    id: "moisson",
    blocs: [
      { dit: "J'avais quatorze ans.", affiche: "J'AVAIS *14 ANS*." },
      { dit: "Je faisais la moisson chez mon oncle.", affiche: "LA MOISSON CHEZ *MON ONCLE*." },
      { dit: "À midi, les cloches ont sonné.", affiche: "LES *CLOCHES* ONT SONNÉ." },
      { dit: "Tout le monde est rentré.", affiche: "TOUT LE MONDE EST *RENTRÉ*." },
      { dit: "Moi, je voulais finir ma rangée.", affiche: "MOI, JE VOULAIS *FINIR*." },
    ],
  },
  {
    id: "apparition",
    blocs: [
      { dit: "L'air s'est arrêté.", affiche: "L'AIR S'EST *ARRÊTÉ*." },
      { dit: "Plus un oiseau.", affiche: "PLUS UN *OISEAU*." },
      { dit: "Au bout du champ, un tourbillon de poussière.", affiche: "UN *TOURBILLON* DE POUSSIÈRE." },
      { dit: "Et dedans, une femme en blanc.", affiche: "UNE *FEMME* EN BLANC." },
      { dit: "Une faucille à la main.", affiche: "UNE *FAUCILLE* À LA MAIN." },
      { dit: "Elle marchait vers moi.", affiche: "ELLE MARCHAIT *VERS MOI*." },
      { dit: "Sans faire bouger un seul épi.", affiche: "SANS BOUGER *UN SEUL ÉPI*." },
    ],
  },
  {
    id: "oncle",
    blocs: [
      { dit: "Mon oncle me l'avait dit.", affiche: "MON ONCLE ME *L'AVAIT DIT*." },
      { dit: "Elle s'approche.", affiche: "ELLE *S'APPROCHE*." },
      { dit: "Elle te pose des questions.", affiche: "ELLE POSE DES *QUESTIONS*." },
      { dit: "Et si ta réponse ne lui plaît pas…", affiche: "SI TA RÉPONSE NE LUI *PLAÎT PAS*…" },
      { dit: "tu ne te relèves pas.", affiche: "TU NE TE *RELÈVES* PAS." },
      { dit: "Une seule chose la retient :", affiche: "UNE *SEULE* CHOSE LA RETIENT :" },
      { dit: "tant que tu lui parles, elle écoute.", affiche: "TANT QUE TU *PARLES*, ELLE ÉCOUTE." },
      { dit: "Jusqu'à ce que sonne une heure.", affiche: "JUSQU'À *UNE HEURE*." },
    ],
  },
  {
    id: "epreuve",
    blocs: [
      { dit: "Elle s'est penchée sur moi.", affiche: "ELLE S'EST *PENCHÉE* SUR MOI." },
      { dit: "« Qu'est-ce que tu fais dans mon champ ? »", affiche: "« QUE FAIS-TU DANS *MON CHAMP* ? »" },
      { dit: "Alors j'ai parlé.", affiche: "ALORS J'AI *PARLÉ*." },
      { dit: "Du blé.", affiche: "DU *BLÉ*." },
      { dit: "De la pluie.", affiche: "DE LA *PLUIE*." },
      { dit: "De ma mère.", affiche: "DE *MA MÈRE*." },
      { dit: "De tout.", affiche: "DE *TOUT*." },
      { dit: "Ma gorge brûlait.", affiche: "MA GORGE *BRÛLAIT*." },
      { dit: "Ma nuque brûlait.", affiche: "MA NUQUE *BRÛLAIT*." },
      { dit: "Elle souriait.", affiche: "ELLE *SOURIAIT*." },
      { dit: "Elle attendait que je m'arrête.", affiche: "ELLE ATTENDAIT QUE JE *M'ARRÊTE*." },
    ],
  },
  {
    id: "cloche",
    blocs: [
      { dit: "Puis la cloche a sonné.", affiche: "PUIS LA *CLOCHE* A SONNÉ." },
      { dit: "Une heure.", affiche: "*UNE HEURE*." },
      { dit: "Il n'y avait plus personne.", affiche: "IL N'Y AVAIT PLUS *PERSONNE*." },
    ],
  },
  {
    id: "epilogue",
    blocs: [
      { dit: "On m'a retrouvé couché dans le blé.", affiche: "COUCHÉ DANS *LE BLÉ*." },
      { dit: "Le médecin a dit : insolation.", affiche: "LE MÉDECIN A DIT : *INSOLATION*." },
      { dit: "C'est ce qu'ils disent toujours.", affiche: "C'EST CE QU'ILS DISENT *TOUJOURS*." },
      { dit: "Mais ce soir-là, dans le miroir,", affiche: "CE SOIR-LÀ, DANS *LE MIROIR*," },
      { dit: "j'avais une ligne rouge.", affiche: "J'AVAIS UNE LIGNE *ROUGE*." },
      { dit: "Tout autour du cou.", affiche: "TOUT AUTOUR *DU COU*." },
      { dit: "[whispers] Fine comme une lame.", affiche: "FINE COMME *UNE LAME*." },
    ],
  },
];
