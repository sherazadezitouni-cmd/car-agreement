// L'Heure des Légendes — le Tokoloshe (Afrique du Sud). Format fixe « Dame de midi » : récit à la 1re personne.
// `dit` = ce qui est prononcé, `affiche` = sous-titre (mot entre *étoiles* = en rouge). Un bloc = un plan ou une action.
// Vérifié : petit esprit malveillant du folklore zoulou / xhosa / sotho, lié à l'eau, peut se rendre invisible ;
// on surélève les lits sur des briques parce qu'il est petit et ne sait pas grimper ; il laisse de longues griffures,
// surtout aux enfants (Wikipédia « Tokoloshe », archives de folklore USC, PBS, The Citizen, The Collector).
// Nuance (The Collector) : l'explication par les briques est discutée, elles servaient peut-être juste à gagner de la place.
// Mise en scène (inventé) : la narratrice, la grand-mère, la voix imitée, la brique retirée.
export const vitesse = 1.1;

export const scenes = [
  {
    id: "regle",
    blocs: [
      { dit: "[serious] En Afrique du Sud,", affiche: "EN *AFRIQUE DU SUD*," },
      { dit: "il existe une légende", affiche: "IL EXISTE UNE *LÉGENDE*" },
      { dit: "qui interdit de dormir près du sol.", affiche: "QUI INTERDIT DE DORMIR *PRÈS DU SOL*." },
      { dit: "Alors on pose les lits sur des briques.", affiche: "ON POSE LES LITS SUR DES *BRIQUES*." },
      { dit: "À cause de lui.", affiche: "À CAUSE *DE LUI*." },
      { dit: "Le Tokoloshe.", affiche: "LE *TOKOLOSHE*." },
      { dit: "Il est tout petit. Et il vient la nuit.", affiche: "TOUT PETIT. IL VIENT *LA NUIT*." },
    ],
  },
  {
    id: "arrivee",
    blocs: [
      { dit: "J'avais quatorze ans.", affiche: "J'AVAIS *14 ANS*." },
      { dit: "Je dormais chez ma grand-mère.", affiche: "CHEZ MA *GRAND-MÈRE*." },
      { dit: "Mon lit était si haut", affiche: "MON LIT ÉTAIT *SI HAUT*" },
      { dit: "qu'il fallait une chaise pour monter.", affiche: "QU'IL FALLAIT UNE *CHAISE*." },
      { dit: "Quatre briques sous chaque pied.", affiche: "*QUATRE* BRIQUES SOUS CHAQUE PIED." },
      { dit: "Moi, je trouvais ça ridicule.", affiche: "JE TROUVAIS ÇA *RIDICULE*." },
    ],
  },
  {
    id: "nuit",
    blocs: [
      { dit: "Cette nuit-là, je me suis réveillée.", affiche: "JE ME SUIS *RÉVEILLÉE*." },
      { dit: "Quelque chose grattait.", affiche: "QUELQUE CHOSE *GRATTAIT*." },
      { dit: "Sous mon lit.", affiche: "*SOUS* MON LIT." },
      { dit: "Puis ma couverture a glissé.", affiche: "MA COUVERTURE A *GLISSÉ*." },
      { dit: "Lentement. Vers le sol.", affiche: "LENTEMENT. VERS *LE SOL*." },
    ],
  },
  {
    id: "mamie",
    blocs: [
      { dit: "Ma grand-mère me l'avait dit.", affiche: "MA GRAND-MÈRE ME *L'AVAIT DIT*." },
      { dit: "Il est trop petit pour grimper.", affiche: "TROP *PETIT* POUR GRIMPER." },
      { dit: "Alors il fait tout pour que tu descendes.", affiche: "IL VEUT QUE TU *DESCENDES*." },
      { dit: "Une seule chose le retient :", affiche: "UNE *SEULE* CHOSE LE RETIENT :" },
      { dit: "tant que tes pieds ne touchent pas le sol,", affiche: "TANT QUE TES *PIEDS* NE TOUCHENT PAS LE SOL," },
      { dit: "il ne peut rien te faire.", affiche: "IL NE PEUT *RIEN* TE FAIRE." },
    ],
  },
  {
    id: "epreuve",
    blocs: [
      { dit: "Je n'ai pas ramassé la couverture.", affiche: "JE N'AI PAS *RAMASSÉ* LA COUVERTURE." },
      { dit: "Alors le lit a bougé.", affiche: "ALORS LE LIT A *BOUGÉ*." },
      { dit: "Un petit coup.", affiche: "UN PETIT *COUP*." },
      { dit: "Puis un autre.", affiche: "PUIS *UN AUTRE*." },
      { dit: "Et d'en dessous, une voix.", affiche: "D'EN DESSOUS, UNE *VOIX*." },
      { dit: "La voix de ma grand-mère.", affiche: "LA VOIX DE *MA GRAND-MÈRE*." },
      { dit: "« Descends, ma fille. Viens m'aider. »", affiche: "« *DESCENDS*, MA FILLE. »" },
      { dit: "Mais ma grand-mère ronflait.", affiche: "MAIS MA GRAND-MÈRE *RONFLAIT*." },
      { dit: "Dans la chambre d'à côté.", affiche: "DANS LA CHAMBRE *D'À CÔTÉ*." },
      { dit: "Je n'ai pas bougé. Jusqu'au matin.", affiche: "PAS BOUGÉ. JUSQU'AU *MATIN*." },
    ],
  },
  {
    id: "matin",
    blocs: [
      { dit: "Puis le coq a chanté.", affiche: "PUIS LE *COQ* A CHANTÉ." },
      { dit: "Le grattement s'est arrêté.", affiche: "LE GRATTEMENT S'EST *ARRÊTÉ*." },
      { dit: "Il n'y avait plus rien sous le lit.", affiche: "PLUS *RIEN* SOUS LE LIT." },
    ],
  },
  {
    id: "epilogue",
    blocs: [
      { dit: "Ma grand-mère a regardé le sol.", affiche: "ELLE A REGARDÉ *LE SOL*." },
      { dit: "Longtemps.", affiche: "*LONGTEMPS*." },
      { dit: "Elle n'a rien dit.", affiche: "ELLE N'A *RIEN DIT*." },
      { dit: "Elle est revenue avec quatre briques.", affiche: "ELLE EST REVENUE AVEC *QUATRE BRIQUES*." },
      { dit: "Parce que cette nuit,", affiche: "PARCE QUE *CETTE NUIT*," },
      { dit: "sous chaque pied,", affiche: "SOUS *CHAQUE* PIED," },
      { dit: "[whispers] il en avait retiré une.", affiche: "IL EN AVAIT *RETIRÉ UNE*." },
    ],
  },
];
