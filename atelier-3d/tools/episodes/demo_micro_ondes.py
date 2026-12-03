"""Écrit public/episodes/demo-micro-ondes/episode.json : le Short de démonstration de l'atelier.

Niche d'exemple : « les inventions nées par accident ». Il sert à vérifier que l'atelier marche (aperçu sans voix,
rendu, audit) et de modèle pour écrire ses propres épisodes : un plan par phrase de narration, des caméras
automatiques (`shot`, `target`, `angle`, `move`), des chiffres et des étiquettes calés sur un mot (« @mot »).

Faits (sources grand public, à revérifier avant toute vraie publication) :
- 1945 : Percy Spencer, ingénieur chez Raytheon, travaille près d'un magnétron (le tube des radars) ;
- une barre chocolatée fond dans sa poche ; il teste ensuite des grains de maïs, qui éclatent ;
- brevet déposé en 1945 ; premier four, le « Radarange » (1947) : environ 1,80 m et plus de 300 kg.

    python3 -I tools/episodes/demo_micro_ondes.py     (Windows : py -I tools\\episodes\\demo_micro_ondes.py)
"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
SLUG = 'demo-micro-ondes'
OUT = ROOT / 'public' / 'episodes' / SLUG / 'episode.json'

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from shotkit import cadre, tete  # noqa: E402  (cadrage vertical : voir tools/episodes/shotkit.py)

shots = []


def S(set, vo, actors=None, camera=None, **kw):
    s = {'set': set, 'vo': vo}
    if actors:
        s['actors'] = actors
    if camera:
        s['camera'] = camera
    s.update(kw)
    shots.append(s)
    return s


def A(id, pos, rot=0, **kw):
    a = {'id': id, 'pos': pos, 'rot': rot}
    a.update(kw)
    return a


# Où sont les personnages (pieds au sol, en unités ≈ mètres ; la description de chaque décor donne ses repères)
VIDE = [0, 0, 0]               # décor « void » : la scène bleue des explications
TROTTOIR = [0, 0.15, -8.5]     # décor « city » : trottoir d'en face, les magasins derrière
CUISINE = [-2.4, 0, 0.5]       # décor « home » : la cuisine
SALON = [1.0, 0, 1.0]          # décor « home » : le salon

# 1. L'accroche : le héros face caméra, la promesse en une phrase.
S('void', "Ton micro-ondes a été inventé… à cause d'une barre de chocolat.",
  [A('hero', VIDE, 0, pose='explain', face='smirk', look='camera', faces=[{'t': '@chocolat', 'face': 'grin'}])],
  cadre(tete(VIDE), 'moyen', angle=15),
  overlays=[{'type': 'stamp', 'text': 'PAR ACCIDENT', 'at': '@chocolat'}],
  sfx=[{'t': '@chocolat', 'name': 'pop'}])

# 2. Le contexte : qui, quand, où.
S('city', "En 1945, Percy Spencer travaille sur des radars.",
  [A('scientist', TROTTOIR, 0, pose='explain', face='focused', look='camera')],
  cadre(tete(TROTTOIR), 'pied', angle=-20, move='drift'),
  overlays=[{'type': 'label', 'text': 'ÉTATS-UNIS · 1945', 'at': '@1945'}])

# 3. L'indice : quelque chose cloche.
S('void', "Un jour, il sent quelque chose couler dans sa poche.",
  [A('scientist', VIDE, 10, pose={'reachR': {'to': 'pocket'}, 'head': [25, 0, 0]}, face='confused',
     faces=[{'t': '@couler', 'face': 'surprised'}])],
  cadre(tete(VIDE), 'gros', angle=25, rot=10),
  sfx=[{'t': '@couler', 'name': 'gulp'}])

# 4. La révélation : un mot qui claque, un zoom brutal.
S('void', "Sa barre de chocolat a fondu. Sans feu, sans chaleur.",
  [A('scientist', VIDE, 0, pose='shocked', face='shocked', look='camera')],
  cadre(tete(VIDE), 'gros', angle=5, move='crashIn'),
  overlays=[{'type': 'stamp', 'text': 'FONDU !', 'at': '@fondu'}],
  sfx=[{'t': '@fondu', 'name': 'subdrop'}])

# 5. L'escalade : il teste.
S('home', "Alors il teste avec du maïs… et le pop-corn éclate partout.",
  [A('scientist', CUISINE, 0, pose='cheer', face='awe', faces=[{'t': '@eclate', 'face': 'happy'}])],
  cadre(tete(CUISINE), 'moyen', angle=-15, move='pullOut'),
  sfx=[{'t': '@eclate', 'name': 'pop'}])

# 6. Un chiffre surprenant, plein écran.
S(None, "Le premier micro-ondes pesait plus de trois cents kilos.",
  kind='card', card='stat', value=340, unit='KG', label='LE PREMIER MICRO-ONDES (1947)')

# 7. La chute + l'appel à l'abonnement (vers 75 % d'une vraie vidéo).
S('home', "Et toi, tu t'en sers pour réchauffer ta pizza. Abonne-toi pour d'autres inventions par accident.",
  [A('hero', SALON, -20, pose='pointUp', face='grin', look='camera', hold={'L': 'pizza'})],
  cadre(tete(SALON), 'gros', angle=0, rot=-20), hold=1.0)

for s in shots:
    if s['set'] is None:
        del s['set']

episode = {
    'slug': SLUG,
    'title': 'Le micro-ondes a été inventé par accident (Short)',
    'format': 'short',
    'lang': 'fr',
    'banner': {'top': 'INVENTÉ PAR ACCIDENT', 'bottom': 'LE MICRO-ONDES'},
    # La voix se choisit à l'étape « Voix » (node scripts/catalogue-voix.mjs), puis son ID remplace celui-ci.
    'voice': {'id': 'A_CHOISIR', 'provider': 'elevenlabs', 'model': 'eleven_v4',
              'direction': '[français de France, conteur énergique et complice]',
              'targetWpm': 190, 'tempoRange': [1.0, 1.08], 'maxPause': 0.35},
    'music': [{'shot': 0, 'mood': 'curious'}],
    'shots': shots,
}

OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps(episode, ensure_ascii=False, indent=1) + '\n')
print(f'{OUT.relative_to(ROOT)} : {len(shots)} plans')
