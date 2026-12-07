"""« L'Heure des Légendes » en 3D : Teke Teke (Japon). Écrit public/episodes/teke-teke/episode.json.

Format « question + histoire » (validé par l'élève après la Pontianak) : question au spectateur dès la 1re seconde,
deux phrases qui retiennent, l'histoire dès la 6e seconde (heure, prénom, lieu), un héros qui réfléchit, la légende
glissée dans l'histoire, une dernière phrase qui retourne tout. Demande de l'élève : image plus dynamique
(caméras qui suivent, train qui passe, pluie, feux qui clignotent, coupes franches).

Faits (légende urbaine japonaise ; plusieurs versions, d'où « on racontait », « on dit ») :
- Teke Teke : le fantôme d'une écolière tombée sur une voie ferrée et coupée en deux par un train. Elle se déplace
  sur les mains ou les coudes, et son buste qui traîne fait un bruit « teke teke ». Elle apparaît la nuit et se
  déplace très vite. (Wikipédia « Teke Teke » ; mythlok.com/urban-legends/teke-teke ; tbsnews.net « The legend of
  Teke Teke ».) Aucun accident réel n'est établi à l'origine de la légende.
- « Plus vite qu'une voiture » : une version parmi d'autres (certaines donnent 100 à 150 km/h), d'où « on dit ».
- Mise en scène (inventée) : Kenji, le dernier train raté, les heures, le passage à niveau, la chute.

    python3 -I tools/episodes/teke_teke.py
"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
SLUG = 'teke-teke'
OUT = ROOT / 'public' / 'episodes' / SLUG / 'episode.json'
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from shotkit import aim, cadre, cam, tete  # noqa: E402

shots = []
H = 0.92  # taille de Kenji


def S(vo, actors=None, camera=None, **kw):
    s = {'set': 'voie', 'vo': vo}
    if actors:
        s['actors'] = actors
    if camera:
        s['camera'] = camera
    fx = {'grade': 'horreur', 'particles': 'rain'}
    fx.update(kw.pop('fx', {}))
    s.update(kw)
    s['fx'] = fx
    shots.append(s)
    return s


def A(id, pos, rot=0, **kw):
    a = {'id': id, 'pos': pos, 'rot': rot}
    a.update(kw)
    return a


def T(pos, rot=90, **kw):
    w = {'type': 'teketeke', 'pos': pos, 'rot': rot}
    w.update(kw)
    return w


def TRAIN(z=-4.2, **kw):
    w = {'type': 'densha', 'pos': [0, 0, z], 'rot': 0}
    w.update(kw)
    return w


def K(pos):
    return tete(pos, taille=H)


TEKE3 = [{'t': '@teke', 'name': 'click'}, {'t': '@teke+0.55', 'name': 'click'}, {'t': '@teke+1.1', 'name': 'click'}]

# 1. La question (0-6 s).
S("Si tu entends « teke, teke, teke » derrière toi, la nuit, tu te retournes ?",
  camera={'path': [{'t': 0, 'pos': [-4.6, 0.3, 0.55], 'look': [-9, 0.5, 0.0], 'fov': 40},
                   {'t': 6.1, 'pos': [-1.5, 0.36, 0.75], 'look': [-9, 0.55, 0.0], 'fov': 40, 'ease': 'linear'}]},
  props=[T([-12, 0, 0.0], 90, crawl=1.5, path=[{'t': 0, 'pos': [-9.6, 0, 0.0]}, {'t': 6.1, 'pos': [-4.9, 0, 0.1]}])],
  sfx=[{'t': 0, 'name': 'wind', 'dur': 4}] + TEKE3, variant=1)

P1 = [1.0, 0, 0.2]
S("Kenji s'est retourné.",
  [A('hero', P1, -90, pose='relaxed', face='scared', look=[-8, 1.3, 0.2])],
  cadre(K(P1), 'tres_gros', angle=26, rot=-90, move='crashIn', amount=0.8), variant=1,
  sfx=[{'t': 0, 'name': 'whoosh'}], cut='whip')

S("Et il n'a vu personne.",
  camera=cam([0.6, 1.5, 0.2], [-14, 1.35, 0.1], 46, to={'pos': [-1.4, 1.5, 0.2], 'look': [-14, 1.35, 0.1]}),
  variant=1, sfx=[{'t': '@personne', 'name': 'subdrop'}])

# 2. L'histoire : l'heure, le prénom, le lieu.
S("Japon. Vingt-trois heures quarante.",
  camera=cam([-9.5, 5.2, 9.5], [0, 2.0, -3.5], 46, to={'pos': [-7.0, 4.2, 8.0], 'look': [1.5, 2.0, -3.5]}),
  props=[TRAIN(**{'from': -14, 'speed': 26, 'at': 0, 'cars': 8})],
  hold=0.5,
  overlays=[{'type': 'label', 'text': 'JAPON · 23:40', 'at': '@japon'}],
  sfx=[{'t': 0.2, 'name': 'whoosh', 'dur': 1.8}, {'t': 0.3, 'name': 'wind', 'dur': 2.5}], fx={'shake': 0.35})

S("Kenji a raté le dernier train. Il rentre à pied, le long des rails.",
  [A('hero', [-9.5, 0, 0.3], 90, gait='walk', face='neutral',
     path=[{'t': 0, 'pos': [-9.5, 0, 0.3]}, {'t': 4.9, 'pos': [-3.5, 0, 0.3]}])],
  {'path': [{'t': 0, 'pos': [-7.8, 1.25, 4.6], 'look': [-9.3, 1.25, 0.3], 'fov': 44},
            {'t': 4.9, 'pos': [-1.6, 1.25, 4.4], 'look': [-3.3, 1.25, 0.3], 'fov': 44, 'ease': 'cruise'}]},
  sfx=[{'t': 0.2, 'name': 'footsteps', 'dur': 4.2}])

S("Derrière lui, un petit bruit. Teke. Teke. Teke.",
  [A('hero', [-2.0, 0, 0.3], 90, gait='walk', face='neutral',
     path=[{'t': 0, 'pos': [-2.0, 0, 0.3]}, {'t': 2.2, 'pos': [0.4, 0, 0.3]}, {'t': 4.2, 'pos': [0.9, 0, 0.3]}],
     faces=[{'t': '@teke', 'face': 'surprised'}, {'t': '@teke+1.1', 'face': 'worried'}])],
  {'path': [{'t': 0, 'pos': [1.6, 1.3, 0.75], 'look': [-2.0, 1.33, 0.3], 'fov': 40},
            {'t': 2.2, 'pos': [3.6, 1.3, 0.75], 'look': [0.4, 1.33, 0.3], 'fov': 40, 'ease': 'cruise'},
            {'t': 4.2, 'pos': [3.3, 1.3, 0.7], 'look': [0.9, 1.33, 0.3], 'fov': 40}]},
  sfx=TEKE3, fx={'dof': True})

P2 = [0.9, 0, 0.3]
S("Un chat ? Une valise qu'on traîne ?",
  [A('hero', P2, 90, pose='thinking', face='worried', look=[6, 1.3, 4.0],
     faces=[{'t': '@valise', 'face': 'neutral'}])],
  cadre(K(P2), 'tres_gros', angle=-30, rot=90, move='drift', amount=1.6))

S("Il se retourne. La rue est vide.",
  [A('hero', P2, -90, pose='relaxed', face='worried', look=[-10, 1.2, 0.3])],
  cam([3.3, 1.75, 1.15], [-9, 1.0, -0.2], 44, to={'pos': [2.9, 1.7, 1.0], 'look': [-9, 1.0, -0.2]}),
  sfx=[{'t': 0, 'name': 'cloth'}, {'t': '@vide', 'name': 'subdrop'}], cut='whip')

S("Il repart. Le bruit aussi. Plus vite.",
  [A('hero', [1.2, 0, 0.3], 90, gait='jog', face='scared',
     path=[{'t': 0, 'pos': [1.2, 0, 0.3]}, {'t': 2.7, 'pos': [7.4, 0, 0.3]}])],
  {'path': [{'t': 0, 'pos': [4.3, 0.45, 1.5], 'look': [1.2, 1.05, 0.3], 'fov': 46},
            {'t': 2.7, 'pos': [10.5, 0.45, 1.5], 'look': [7.4, 1.05, 0.3], 'fov': 46, 'ease': 'cruise'}]},
  sfx=[{'t': 0.1, 'name': 'footsteps', 'dur': 2.4}, {'t': '@bruit', 'name': 'click'}, {'t': '@bruit+0.35', 'name': 'click'},
       {'t': '@vite', 'name': 'click'}, {'t': '@vite+0.25', 'name': 'click'}, {'t': '@vite+0.5', 'name': 'click'}],
  fx={'shake': 0.3})

P3 = [7.4, 0, 0.3]
S("Et Kenji se souvient.",
  [A('hero', P3, 90, pose='relaxed', face='surprised', look=[12, 1.5, 3])],
  cadre(K(P3), 'tres_gros', angle=-20, rot=90, move='pushIn', amount=1.2),
  sfx=[{'t': '@souvient', 'name': 'riser'}], cut='flash')

# 3. La légende.
PETIT = [-3.3, 0, 0.1]
COPAIN = [-4.4, 0, 0.5]
S("Petit, on lui racontait l'histoire de Teke Teke.",
  [A('copain', COPAIN, 80, pose='crouch', face='smile', look=tete(PETIT, taille=0.4), talk=[['@on', '@teke+0.8']]),
   A('petit', PETIT, -100, pose='crouch', face='scared', look=tete(COPAIN, taille=0.4))],
  cam([-3.2, 1.0, 4.6], [-3.85, 0.55, 0.3], 38, to={'pos': [-3.4, 0.95, 4.0], 'look': [-3.85, 0.55, 0.3]}),
  overlays=[{'type': 'stamp', 'text': 'TEKE TEKE', 'at': '@teke'}],
  fx={'grade': 'flashback', 'particles': 'dust'}, sfx=[{'t': '@teke', 'name': 'boom'}])

S("Une lycéenne tombée sur les rails, coupée en deux par un train.",
  camera=cam([5.5, 0.55, -2.75], [-10, 1.5, -4.0], 50, to={'pos': [6.3, 0.5, -2.7], 'look': [-10, 1.6, -4.0]}),
  props=[TRAIN(**{'from': -78, 'speed': 30, 'at': 0})],
  overlays=[{'type': 'flash', 'at': '@deux'}],
  sfx=[{'t': 0.3, 'name': 'riser', 'dur': 2.4}, {'t': '@deux', 'name': 'boom'}, {'t': '@deux', 'name': 'whoosh', 'dur': 1.6}],
  fx={'shake': 0.7})

S("Depuis, elle avance sur les mains. Et ses coudes font : teke, teke, teke.",
  camera={'path': [{'t': 0, 'pos': [-3.4, 0.32, 1.25], 'look': [-6.4, 0.42, 0.5], 'fov': 40},
                   {'t': 4.9, 'pos': [-1.0, 0.32, 1.35], 'look': [-3.9, 0.42, 0.5], 'fov': 40, 'ease': 'linear'}]},
  props=[T([-6.6, 0, 0.5], 90, crawl=1.4, path=[{'t': 0, 'pos': [-6.6, 0, 0.5]}, {'t': 4.9, 'pos': [-3.9, 0, 0.5]}])],
  sfx=TEKE3, variant=1)

S("On dit qu'elle va plus vite qu'une voiture.",
  camera={'path': [{'t': 0, 'pos': [-11.0, 0.5, 3.4], 'look': [-13.5, 0.4, 0.2], 'fov': 50},
                   {'t': 2.0, 'pos': [5.5, 0.5, 3.4], 'look': [4.5, 0.4, 0.2], 'fov': 50, 'ease': 'cruise'}]},
  props=[T([-14, 0, 0.2], 90, crawl=4.5, path=[{'t': 0, 'pos': [-14, 0, 0.2]}, {'t': 2.0, 'pos': [5.0, 0, 0.2]}])],
  sfx=[{'t': 0, 'name': 'whoosh', 'dur': 1.4}, {'t': 0.2, 'name': 'ticks', 'dur': 2.4}], fx={'shake': 0.6}, variant=1, cut='whip')

# 4. La fuite.
S("Kenji court. Le passage à niveau. Les feux rouges.",
  [A('hero', [2.5, 0, 0.3], 90, gait='sprint', face='scared',
     path=[{'t': 0, 'pos': [2.5, 0, 0.3]}, {'t': 2.9, 'pos': [9.4, 0, 0.2]}])],
  {'path': [{'t': 0, 'pos': [5.6, 1.2, 0.95], 'look': [2.5, 1.3, 0.3], 'fov': 44},
            {'t': 2.9, 'pos': [12.4, 1.2, 0.9], 'look': [9.4, 1.3, 0.2], 'fov': 44, 'ease': 'cruise'}]},
  sfx=[{'t': 0, 'name': 'footsteps', 'dur': 2.7}, {'t': '@feux', 'name': 'bell'}],
  fx={'shake': 0.45, 'speedLines': 'hero'})

P4 = [9.4, 0, 0.2]
S("Il se retourne encore. Personne.",
  [A('hero', P4, -90, pose='relaxed', face='scared', look=[-5, 1.2, 2.0],
     faces=[{'t': '@personne', 'face': 'worried'}])],
  cadre(K(P4), 'gros', angle=24, rot=-90, haut=-0.2, move='pushIn', amount=1.0),
  sfx=[{'t': '@personne', 'name': 'subdrop'}], cut='whip')

S("Vingt-trois heures cinquante. Plus un bruit.",
  [A('hero', P4, -90, pose='relaxed', face='worried', look=[-5, 1.2, 0.2])],
  cam([6.2, 3.6, 5.6], [9.4, 1.5, 0.0], 44, to={'pos': [6.8, 3.2, 5.0], 'look': [9.4, 1.5, 0.0]}),
  overlays=[{'type': 'label', 'text': '23:50', 'at': '@cinquante'}])

S("Kenji rit. Il s'est fait peur tout seul.",
  [A('hero', P4, -70, pose='relaxed', face='happy', look='camera',
     faces=[{'t': '@peur', 'face': 'smile'}])],
  cadre(K(P4), 'tres_gros', angle=-8, rot=-70, move='drift', amount=1.2))

# 5. Le détail.
S("Mais il a oublié un détail.",
  [A('hero', P4, -70, pose='relaxed', face='smile', look='camera',
     faces=[{'t': '@detail', 'face': 'neutral'}])],
  cadre(K(P4), 'tres_gros', angle=6, rot=-70, move='pushIn', amount=1.4),
  sfx=[{'t': '@detail', 'name': 'subdrop'}])

S("Teke Teke n'a plus de jambes.",
  camera=cam([-4.0, 0.5, 5.3], [-4.5, 0.75, 0.65], 44, to={'pos': [-4.2, 0.45, 4.7], 'look': [-4.5, 0.72, 0.65]}),
  props=[T([-4.8, 0, 0.6], 90, crawl=0.9, path=[{'t': 0, 'pos': [-4.9, 0, 0.6]}, {'t': 2.0, 'pos': [-4.2, 0, 0.75]}])],
  sfx=[{'t': '@jambes', 'name': 'heartbeat'}], variant=1, cut='flash')

EYE = [9.3, 1.5, 0.2]
S("Depuis le début, il regardait à sa hauteur.",
  camera=cam(EYE, [-8, 1.35, 0.2], 46, to={'pos': EYE, 'look': [-8, 1.3, 0.35]}))

S("Elle, elle était en bas.",
  camera={'path': [{'t': 0, 'pos': EYE, 'look': [-8, 1.3, 0.35], 'fov': 46},
                   {'t': '@etait', 'pos': EYE, 'look': [-8, 1.2, 0.35], 'fov': 46},
                   {'t': '@bas+0.35', 'pos': [9.3, 1.6, 0.2], 'look': [7.95, 0.55, 0.2], 'fov': 46, 'ease': 'inOut'}]},
  props=[T([7.75, 0, 0.2], 90, up='@bas', smileAt='@bas+0.6', size=1.0)],
  hold=1.6, sfx=[{'t': '@etait', 'name': 'riser', 'dur': 0.9}, {'t': '@bas', 'name': 'boom'}, {'t': '@bas+0.5', 'name': 'heartbeat'}],
  fx={'shake': 0.25})

episode = {
    'slug': SLUG,
    'title': 'Teke Teke',
    'format': 'short',
    'lang': 'fr',
    'banner': {'top': "L'HEURE DES LÉGENDES", 'bottom': 'TEKE TEKE'},
    'cast': {
        'hero': {'name': 'Kenji', 'top': 'hoodie', 'topColor': '#f2c21a', 'accent': '#fff6d8', 'bottom': 'pants', 'bottomColor': '#252b40',
                 'shoes': '#f2f2f2', 'hair': 'short', 'backpack': '#34406a', 'height': H},
        'petit': {'name': 'Kenji enfant', 'top': 'tee', 'topColor': '#f2c21a', 'bottom': 'shorts', 'bottomColor': '#252b40', 'shoes': '#f2f2f2',
                  'hair': 'short', 'height': 0.55},
        'copain': {'name': 'Le copain', 'top': 'tee', 'topColor': '#3aa27a', 'bottom': 'shorts', 'bottomColor': '#3a3f52', 'shoes': '#d84a3a',
                   'hair': 'spiky', 'hat': 'cap', 'hatColor': '#d84a3a', 'height': 0.58},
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
