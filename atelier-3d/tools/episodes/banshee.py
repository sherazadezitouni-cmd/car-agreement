"""« L'Heure des Légendes » en 3D : la Banshee (Irlande). Écrit public/episodes/banshee/episode.json.

Format « question + histoire » (format par défaut de la chaîne) : question au spectateur dès la 1re seconde, deux
phrases qui retiennent, l'histoire dès la 6e seconde (heure, prénom, lieu), un héros qui réfléchit, la règle de la
légende glissée dans l'histoire, une dernière phrase qui retourne tout. Demande de l'élève : un personnage de légende
plus beau (grande dame pâle aux très longs cheveux d'argent, robe verte, larmes).

Faits (folklore irlandais ; plusieurs versions, d'où « sa grand-mère parlait ») :
- La banshee (bean sí) : une femme aux longs cheveux qu'elle peigne, et dont le cri annonce une mort dans la maison.
- Le peigne : on dit aux enfants de ne jamais ramasser un vieux peigne trouvé par terre, ce pourrait être celui de la
  banshee. Dans le récit le plus répandu, celui qui l'a pris l'entend crier à sa fenêtre la nuit ; il doit le rendre
  avec la pince du feu (le fer protège), jamais avec la main, sinon il perd l'usage de sa main ; la pince revient
  tordue ou cassée. (askaboutireland.ie « The Banshee » ; duchas.ie, Schools' Collection, école de Cushenstown ;
  folklife.si.edu/magazine/irish-banshee ; rte.ie/brainstorm 27/02/2025.)
- Mise en scène (inventée) : Liam, les heures, le chemin, la chaumière.

    python3 -I tools/episodes/banshee.py
"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
SLUG = 'banshee'
OUT = ROOT / 'public' / 'episodes' / SLUG / 'episode.json'
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from shotkit import aim, cadre, cam, tete  # noqa: E402

shots = []
H = 0.92


def S(set, vo, actors=None, camera=None, **kw):
    s = {'set': set, 'vo': vo}
    if actors:
        s['actors'] = actors
    if camera:
        s['camera'] = camera
    fx = {'grade': 'cine'}
    fx.update(kw.pop('fx', {}))
    s.update(kw)
    s['fx'] = fx
    shots.append(s)
    return s


def A(id, pos, rot=0, **kw):
    a = {'id': id, 'pos': pos, 'rot': rot}
    a.update(kw)
    return a


def B(pos, rot=0, **kw):
    w = {'type': 'banshee', 'pos': pos, 'rot': rot}
    w.update(kw)
    return w


def K(pos, assis=False):
    return tete(pos, assis=assis, taille=H)


NUIT = {'time': 'chaumiereNuit', 'variant': 1}
OUVERT = {'time': 'chaumiereNuit', 'variant': 2}
PEIGNE_SOL = [1.0, 0.03, 0.35]
TABLE = [0.42, 0.635, -2.2]
FEN = [-0.6, 0, -1.75]           # Liam debout devant la fenêtre (rot 180 = face à la fenêtre)
DEHORS = [-0.6, 0, -3.7]         # la banshee derrière la fenêtre
LIT = [2.45, 0.57, -1.9]         # couché, tête sur l'oreiller (rot -90 : les pieds vers -x)
ASSIS = [1.5, 0.57, -1.85]       # assis dans le lit

# 1. La question (0-6 s).
S('chemin', "Si tu trouves un peigne par terre, la nuit, tu le ramasses ?",
  camera={'path': [{'t': 0, 'pos': [2.7, 0.7, 1.55], 'look': [1.0, 0.1, 0.35], 'fov': 40},
                   {'t': 4.2, 'pos': [1.75, 0.42, 1.3], 'look': [1.0, 0.08, 0.35], 'fov': 40, 'ease': 'inOut'}]},
  props=[{'type': 'peigne', 'pos': PEIGNE_SOL, 'rot': 25, 'scale': 1.4}],
  sfx=[{'t': 0, 'name': 'wind', 'dur': 3.5}, {'t': '@peigne', 'name': 'glint'}], fx={'dof': True})

P0 = [0.45, 0, 0.35]
S('chemin', "Liam l'a ramassé.",
  [A('hero', P0, 90, pose='crouch', face='smile', look=PEIGNE_SOL, hold={'R': 'comb'})],
  cam([2.9, 1.0, 1.25], [0.5, 0.66, 0.35], 40, to={'pos': [2.6, 0.95, 1.15], 'look': [0.5, 0.66, 0.35]}),
  sfx=[{'t': '@ramasse', 'name': 'chime'}], cut='whip')

S('chaumiere', "Et à minuit, on a frappé à sa fenêtre.",
  camera=cam([0.9, 1.5, 1.6], [-0.6, 1.5, -2.6], 44, to={'pos': [0.1, 1.5, -0.3], 'look': [-0.6, 1.5, -2.6]}),
  props=[B(DEHORS, 0, knock=True, wind=0.3)],
  sfx=[{'t': '@frappe', 'name': 'thud'}, {'t': '@frappe+0.3', 'name': 'thud'}, {'t': '@fenetre', 'name': 'subdrop'}], **NUIT)

# 2. L'histoire : l'heure, le prénom, le lieu.
S('chemin', "Irlande. Vingt-deux heures.",
  camera=cam([-9, 4.6, 10], [2, 1.2, -3], 46, to={'pos': [-6.5, 3.8, 8.6], 'look': [3, 1.2, -3]}),
  overlays=[{'type': 'label', 'text': 'IRLANDE · 22:00', 'at': '@irlande'}],
  sfx=[{'t': 0, 'name': 'wind', 'dur': 2.5}], hold=0.5)

S('chemin', "Liam rentre par le chemin, entre les murets de pierre.",
  [A('hero', [-7, 0, 0.2], 90, gait='walk', face='neutral',
     path=[{'t': 0, 'pos': [-7, 0, 0.2]}, {'t': 3.75, 'pos': [-2.4, 0, 0.2]}])],
  {'path': [{'t': 0, 'pos': [-3.2, 1.3, 0.95], 'look': [-7, 1.28, 0.2], 'fov': 42},
            {'t': 3.75, 'pos': [1.4, 1.3, 0.95], 'look': [-2.4, 1.28, 0.2], 'fov': 42, 'ease': 'cruise'}]},
  sfx=[{'t': 0.2, 'name': 'footsteps', 'dur': 3.3}])

P1 = [0.3, 0, 0.3]
S('chemin', "Par terre, quelque chose brille. Un peigne. En argent.",
  [A('hero', P1, 90, pose='relaxed', face='surprised', look=PEIGNE_SOL)],
  {'path': [{'t': 0, 'pos': [3.1, 1.2, 1.5], 'look': [0.5, 1.0, 0.3], 'fov': 42},
            {'t': '@peigne', 'pos': [2.6, 0.75, 1.3], 'look': [0.9, 0.25, 0.35], 'fov': 42, 'ease': 'inOut'},
            {'t': '@argent+0.5', 'pos': [2.0, 0.42, 1.1], 'look': [1.0, 0.08, 0.35], 'fov': 40, 'ease': 'inOut'}]},
  props=[{'type': 'peigne', 'pos': PEIGNE_SOL, 'rot': 25, 'scale': 1.4}],
  sfx=[{'t': '@brille', 'name': 'glint'}, {'t': '@argent', 'name': 'chime'}])

P2 = [0.6, 0, 0.3]
S('chemin', "Joli. Ça doit valoir cher. Il le met dans sa poche.",
  [A('hero', P2, 60, pose='holdOut', face='happy', look=[1.2, 1.1, 1.0], hold={'R': 'comb'},
     poses=[{'t': '@met', 'pose': 'relaxed'}], faces=[{'t': '@poche', 'face': 'smile'}])],
  {'path': [{'t': 0, 'pos': [2.5, 1.3, 1.25], 'look': [0.7, 1.2, 0.3], 'fov': 40},
            {'t': 4.2, 'pos': [3.6, 1.4, 1.35], 'look': [0.2, 1.25, -0.5], 'fov': 40, 'ease': 'inOut'}]},
  props=[B([-2.2, 0, -2.4], 40, wind=0.35, look=0.2)],
  sfx=[{'t': '@poche', 'name': 'cloth'}, {'t': '@poche+0.3', 'name': 'subdrop'}])

# 3. Minuit.
S('chaumiere', "Minuit. Liam dort.",
  [A('hero', [1.75, 0, -1.9], 90, pose='sleep', face={'eyes': 0.05, 'mouth': 0.1})],
  cam([0.2, 2.05, 1.2], [1.3, 0.55, -1.9], 46, to={'pos': [0.5, 1.9, 0.7], 'look': [1.3, 0.55, -1.9]}),
  props=[{'type': 'peigne', 'pos': TABLE, 'rot': 20, 'scale': 1.6}],
  overlays=[{'type': 'label', 'text': 'MINUIT', 'at': '@minuit'}], **NUIT)

S('chaumiere', "Toc. Toc. Toc. À la fenêtre.",
  camera=cam([-0.15, 1.5, -0.7], [-0.6, 1.5, -2.6], 40, to={'pos': [-0.3, 1.5, -1.2], 'look': [-0.6, 1.5, -2.6]}),
  props=[B(DEHORS, 0, knock=True, wind=0.3)],
  sfx=[{'t': '@toc', 'name': 'thud'}, {'t': '@toc+0.5', 'name': 'thud'}, {'t': '@toc+1.0', 'name': 'thud'}],
  fx={'shake': 0.25}, **NUIT)

S('chemin', "Puis un cri. Long. Aigu. Un cri de femme.",
  camera={'path': [{'t': 0, 'pos': [0.9, 1.35, 4.4], 'look': [0, 1.5, 0], 'fov': 42},
                   {'t': 0.9, 'pos': [0.5, 1.5, 2.5], 'look': [0, 1.62, 0], 'fov': 42, 'ease': 'out'},
                   {'t': 3.6, 'pos': [0.3, 1.55, 2.0], 'look': [0, 1.66, 0], 'fov': 42}]},
  props=[B([0, 0, 0], 8, scream=0.35, wind=0.3)],
  sfx=[{'t': 0.3, 'name': 'riser', 'dur': 1.4}, {'t': '@cri', 'name': 'swell'}, {'t': '@aigu', 'name': 'wind', 'dur': 2.2}],
  fx={'shake': 0.6}, variant=1, cut='flash')

S('chaumiere', "Et Liam se souvient.",
  [A('hero', ASSIS, -40, pose='sitFloor', face='scared', look=[0.5, 1.2, 2.5])],
  cadre([ASSIS[0], K(ASSIS, True)[1] - 0.14, ASSIS[2]], 'tres_gros', angle=35, rot=-40, move='pushIn', amount=1.2),
  sfx=[{'t': '@souvient', 'name': 'riser'}], cut='whip', **NUIT)

# 4. La légende.
MAMIE = [-1.5, 0, 0.9]
PETIT = [-0.5, 0, 0.6]
S('chaumiere', "Sa grand-mère parlait de la banshee.",
  [A('mamie', MAMIE, 60, pose='sitFloor', face='neutral', look=tete(PETIT, assis=True, taille=0.5), talk=[['@parlait', '@banshee+0.4']]),
   A('petit', PETIT, -80, pose='sitFloor', face='surprised', look=tete(MAMIE, assis=True, taille=0.75))],
  cam([-0.7, 1.3, 5.0], [-1.0, 0.6, 0.75], 38, to={'pos': [-0.8, 1.2, 4.4], 'look': [-1.0, 0.6, 0.75]}),
  overlays=[{'type': 'stamp', 'text': 'LA BANSHEE', 'at': '@banshee'}],
  fx={'grade': 'cineChaud'}, sfx=[{'t': '@banshee', 'name': 'boom'}])

MURET = [-1.0, 0, -2.25]
S('chemin', "Une femme aux longs cheveux blancs, qui se coiffe en pleurant,",
  camera={'path': [{'t': 0, 'pos': [1.4, 1.5, 1.6], 'look': [-1.0, 1.55, -2.25], 'fov': 40},
                   {'t': 2.9, 'pos': [-0.3, 1.6, 0.2], 'look': [-1.0, 1.62, -2.25], 'fov': 40, 'ease': 'inOut'}]},
  props=[B(MURET, 12, comb=True, wind=0.3)],
  sfx=[{'t': '@cheveux', 'name': 'chime'}])

S('chemin', "et qui crie devant la maison où quelqu'un va mourir.",
  camera=cam([3.4, 1.7, 3.2], [8.6, 1.9, -4.4], 46, to={'pos': [4.0, 1.75, 2.4], 'look': [8.6, 1.9, -4.4]}),
  props=[B([6.6, 0, -1.9], 145, wind=0.5, scream='@crie')],
  sfx=[{'t': '@crie', 'name': 'swell'}, {'t': '@mourir', 'name': 'subdrop'}], fx={'shake': 0.3})

S('chaumiere', "Et son peigne, personne ne doit y toucher.",
  camera=cam([1.1, 1.05, -1.25], [0.42, 0.66, -2.2], 38, to={'pos': [0.9, 0.95, -1.5], 'look': [0.42, 0.66, -2.2]}),
  props=[{'type': 'peigne', 'pos': TABLE, 'rot': 20, 'scale': 1.6}],
  sfx=[{'t': '@peigne', 'name': 'glint'}, {'t': '@toucher', 'name': 'boom'}], **NUIT)

# 5. Il le rend.
S('chaumiere', "Liam ouvre la fenêtre. Il va lui rendre.",
  [A('hero', FEN, 180, pose='relaxed', face='scared', look=[-0.6, 1.6, -3.7], hold={'R': 'comb'})],
  cam([0.75, 1.6, 0.55], [-0.6, 1.45, -2.6], 44, to={'pos': [0.55, 1.6, 0.1], 'look': [-0.6, 1.45, -2.6]}),
  props=[B(DEHORS, 0, wind=0.4)],
  sfx=[{'t': '@ouvre', 'name': 'click'}, {'t': '@fenetre', 'name': 'wind', 'dur': 2}], **OUVERT)

S('chaumiere', "Il tend la main. Puis il s'arrête.",
  [A('hero', [-0.2, 0, -1.6], 180, pose='reach', face='scared', look=[-0.6, 1.6, -3.7], hold={'R': 'comb'})],
  cam([1.0, 1.5, 0.0], [-0.5, 1.35, -2.6], 42, to={'pos': [0.8, 1.48, -0.35], 'look': [-0.5, 1.35, -2.6]}),
  props=[B([-0.85, 0, -3.4], 0, wind=0.4, reach=0.45)],
  sfx=[{'t': '@puis+0.6', 'name': 'subdrop'}], **OUVERT)

S('chaumiere', "Pas la main. Jamais la main.",
  [A('hero', FEN, 150, pose='relaxed', face='scared', look='camera',
     faces=[{'t': '@jamais', 'face': 'determined'}])],
  cadre(K(FEN), 'tres_gros', angle=-25, rot=150, move='pushIn', amount=1.3),
  sfx=[{'t': '@jamais', 'name': 'boom'}], cut='whip', **OUVERT)

S('chaumiere', "Il pose le peigne sur la pince du feu, et il la passe dehors.",
  [A('hero', [0.05, 0, -1.25], 180, pose='reach', face='determined', look=[-0.6, 1.6, -3.7])],
  cam([1.5, 1.4, -0.35], [-0.75, 1.25, -2.6], 40, to={'pos': [1.3, 1.38, -0.6], 'look': [-0.75, 1.25, -2.6]}),
  props=[B([-1.0, 0, -3.45], 0, wind=0.45, reach='@dehors'),
         {'type': 'pince', 'pos': [-0.32, 1.1, -1.72], 'rot': 12, 'comb': True, 'scale': 1.25}],
  sfx=[{'t': '@pince', 'name': 'clink'}, {'t': '@dehors', 'name': 'whoosh'}], **OUVERT)

S('chemin', "Le cri s'arrête. Le peigne a disparu.",
  camera=cam([-2.5, 1.5, 0.9], [6, 1.2, 0.0], 44, to={'pos': [-1.5, 1.45, 0.8], 'look': [6, 1.2, 0.0]}),
  props=[B([4.5, 0, 0.1], 90, wind=0.6, path=[{'t': 0, 'pos': [4.5, 0, 0.1]}, {'t': 2.9, 'pos': [6.6, 0, 0.1]}])],
  variant=1, sfx=[{'t': 0, 'name': 'wind', 'dur': 3}])

S('chaumiere', "Liam rentre la pince.",
  [A('hero', FEN, 130, pose='holdOut', face='worried', look=[-0.2, 0.9, -1.2], hold={'R': 'tongsBent'})],
  cadre(K(FEN), 'moyen', angle=-30, rot=130, haut=-0.1, move='pushIn', amount=0.8), **OUVERT)

S('chaumiere', "Elle est tordue. Écrasée. Comme du papier.",
  camera=cam([0.15, 1.5, 0.35], [-0.7, 0.05, -0.95], 40, to={'pos': [0.0, 1.25, 0.1], 'look': [-0.7, 0.05, -0.95]}),
  props=[{'type': 'pince', 'pos': [-0.7, 0.04, -0.95], 'rot': 35, 'twisted': True, 'scale': 1.4}],
  sfx=[{'t': '@tordue', 'name': 'clink'}, {'t': '@ecrasee', 'name': 'subdrop'}], cut='flash', **OUVERT)

S('chaumiere', "Là où il aurait mis sa main.",
  [A('hero', FEN, 150, pose='holdOut', face={'eyes': 1.4, 'pupils': 0.4, 'mouth': -0.3, 'open': 0.2, 'brow': 0.9}, look='camera')],
  cadre(K(FEN), 'tres_gros', angle=-20, rot=150, move='pushIn', amount=1.5),
  hold=1.4, sfx=[{'t': '@main', 'name': 'boom'}, {'t': '@main+0.5', 'name': 'heartbeat'}], **OUVERT)

episode = {
    'slug': SLUG,
    'title': 'La Banshee',
    'format': 'short',
    'lang': 'fr',
    'banner': {'top': "L'HEURE DES LÉGENDES", 'bottom': 'LA BANSHEE'},
    'cast': {
        'hero': {'name': 'Liam', 'top': 'jacket', 'topColor': '#d0432e', 'accent': '#f6e7c6', 'bottom': 'pants', 'bottomColor': '#2a3148',
                 'shoes': '#e9e4da', 'hair': 'curly', 'height': H},
        'petit': {'name': 'Liam enfant', 'top': 'tee', 'topColor': '#d0432e', 'bottom': 'shorts', 'bottomColor': '#2a3148', 'shoes': '#e9e4da',
                  'hair': 'curly', 'height': 0.55},
        'mamie': {'name': 'La grand-mère', 'top': 'dress', 'topColor': '#6a5a8e', 'accent': '#d9b45a', 'bottom': 'none', 'bottomColor': '#6a5a8e',
                  'shoes': '#5a4030', 'hair': 'bun', 'glasses': True, 'glassesColor': '#cfd8e6', 'height': 0.86},
    },
    'voice': {'id': 'RINb2PsSYGXD07PG6mx3', 'provider': 'elevenlabs', 'model': 'eleven_v4',
              'direction': '[français de France, conteur grave, voix basse et inquiétante, lent]',
              'targetWpm': 165, 'tempoRange': [1.0, 1.06], 'maxPause': 0.45},
    'music': [{'shot': 0, 'mood': 'none'}],
    'shots': shots,
}
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps(episode, ensure_ascii=False, indent=1) + '\n')
print(f'{OUT.relative_to(ROOT)} : {len(shots)} plans')
