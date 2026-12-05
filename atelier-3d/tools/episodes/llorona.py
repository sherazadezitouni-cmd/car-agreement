"""« L'Heure des Légendes » en 3D : la Llorona (Mexique). Écrit public/episodes/llorona/episode.json.

Faits (vérifiés ; « on raconte » pour le reste) :
- La Llorona (« la pleureuse ») : légende mexicaine d'une femme en blanc qui erre au bord de l'eau en pleurant ses
  enfants (« ¡Ay, mis hijos! »). Version la plus répandue : abandonnée par son mari, elle a noyé ses enfants dans la
  rivière, puis s'est noyée ; on dit qu'elle emporte les enfants seuls près de l'eau la nuit.
- Bernardino de Sahagún (moine franciscain espagnol, Codex de Florence, XVIe siècle), sixième présage avant
  l'arrivée des Espagnols : on entendait la nuit une femme pleurer et crier « Ô mes enfants, nous allons partir ! » et
  « Ô mes enfants, où vais-je vous emmener ? » (historytoday.com « The Origin of La Llorona » ; historians.org
  « Omens predicting catastrophe » ; blogs.loc.gov/folklife 2021 « La Llorona: roots, branches »). Le lien avec la
  Llorona est une interprétation répandue, d'où « déjà ».
- Mise en scène (inventée) : le pont, le retour de nuit, « Mon fils… te voilà ».

    python3 -I tools/episodes/llorona.py
"""
import json
import math
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
SLUG = 'llorona'
OUT = ROOT / 'public' / 'episodes' / SLUG / 'episode.json'
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from shotkit import aim, cam, facing, tete  # noqa: E402

shots = []


def C(pos, head, fov=42, y=0.46, to=None, **kw):
    """Caméra explicite qui place `head` à la hauteur `y` de l'image ; `to` = position d'arrivée."""
    c = cam(pos, aim(pos, head, y, fov), fov, **kw)
    if to:
        c['to'] = {'pos': to, 'look': aim(to, head, y, fov)}
    return c


def S(set, vo, actors=None, camera=None, **kw):
    s = {'set': set, 'vo': vo}
    if actors:
        s['actors'] = actors
    if camera:
        s['camera'] = camera
    s.update(kw)
    s.setdefault('fx', {})
    if set:
        s['fx'].setdefault('grade', 'horreur')
    shots.append(s)
    return s


def A(id, pos, rot=0, **kw):
    a = {'id': id, 'pos': pos, 'rot': rot}
    a.update(kw)
    return a


def L(pos, rot=0, **kw):
    w = {'type': 'llorona', 'pos': pos, 'rot': rot}
    w.update(kw)
    return w


# Repères (décor « riviere » : rivière le long de x entre z -4 et +4, pont en x = 0, tablier y = 1.4)
BERGE = [-5.0, 0, -4.7]          # rive nord, là où elle pleure
TETE_L = [-5.0, 2.0, -4.7]       # sa tête debout
TETE_ASSISE = [-5.0, 1.45, -4.7]
RIVE_SUD = [-5.0, 0, 4.7]         # toi, en face
MARIA = [-8.0, 0, 4.6]
GOSSE = [4.2, 0, 4.5]            # l'enfant seul au bord de l'eau
HERO_PONT = [-0.55, 1.4, -2.9]
ROT_VERS_ELLE = facing(HERO_PONT, BERGE)

# 1. L'accroche.
S('riviere', "Au Mexique, si tu entends une femme pleurer près d'une rivière, la nuit…",
  camera=cam([-1.7, 1.1, 2.9], [-5, 1.4, -4.7], 48, to={'pos': [-2.2, 1.0, 1.6], 'look': [-5, 1.5, -4.7]}),
  props=[L(BERGE, 20, cry=1)],
  overlays=[{'type': 'label', 'text': 'MEXIQUE', 'at': '@mexique'}],
  sfx=[{'t': 0, 'name': 'wind', 'dur': 4}, {'t': '@pleurer', 'name': 'swell'}])

S('riviere', "ne va surtout pas la consoler.",
  [A('hero', RIVE_SUD, 180, pose='scared', face='scared', look=TETE_L)],
  C([-4.3, 1.45, 2.9], tete(RIVE_SUD), 40, to=[-4.4, 1.45, 3.3]),
  sfx=[{'t': '@consoler', 'name': 'heartbeat'}])

# 2. Le nom et le portrait.
S('riviere', "Là-bas, on l'appelle la Llorona. La pleureuse.",
  camera=cam([-4.3, 0.35, -2.4], [-5, 1.9, -4.7], 46, to={'pos': [-4.4, 0.3, -2.9], 'look': [-5, 2.0, -4.7]}),
  props=[L(BERGE, 20, cry=1)],
  overlays=[{'type': 'stamp', 'text': 'LA LLORONA', 'at': '@llorona'}],
  sfx=[{'t': '@llorona', 'name': 'boom'}, {'t': '@pleureuse', 'name': 'swell'}], fx={'shake': 0.25})

S('riviere', "Une longue robe blanche, trempée.",
  camera={'path': [{'t': 0, 'pos': [-3.7, 0.5, -1.6], 'look': [-5, 0.35, -4.7], 'fov': 42},
                   {'t': 2.6, 'pos': [-3.8, 0.8, -1.9], 'look': [-5, 1.4, -4.7], 'fov': 42}]},
  props=[L(BERGE, 20, cry=0.6)],
  sfx=[{'t': '@trempee', 'name': 'splash'}])

S('riviere', "De longs cheveux noirs qui cachent son visage.",
  camera=cam([-3.4, 1.95, -2.2], [-5, 1.75, -4.7], 32, to={'pos': [-3.55, 1.95, -2.45], 'look': [-5, 1.75, -4.7]}),
  props=[L(BERGE, 20, cry=1)],
  sfx=[{'t': '@visage', 'name': 'subdrop'}])

# 3. La légende (souvenir, au crépuscule).
S('riviere', "On raconte qu'abandonnée par son mari, elle a noyé ses propres enfants dans la rivière.",
  [A('maria', MARIA, 160, pose='sad', face='sad', look=[-14, 1.6, 10.5]),
   A('nino1', [-7.3, 0, 4.7], 180, pose='relaxed', face='neutral'),
   A('nino2', [-8.7, 0, 4.8], 170, pose='relaxed', face='neutral'),
   A('mari', [-6.5, 0, 10.5], -90, gait='walk', face='neutral',
     path=[{'t': 0, 'pos': [-6.5, 0, 10.5]}, {'t': 5.5, 'pos': [-15.5, 0, 10.5]}])],
  cam([-6.2, 1.1, 1.6], [-8.6, 1.3, 7.0], 46, to={'pos': [-6.8, 1.0, 2.0], 'look': [-8.4, 1.2, 6.0]}),
  time='dusk', fx={'grade': 'flashback'}, sfx=[{'t': '@riviere', 'name': 'splash'}])

S('riviere', "Puis elle a compris ce qu'elle avait fait…",
  [A('maria', [-8.0, 0, 4.45], 180, pose='cry', face='cry')],
  C([-6.6, 1.0, 2.7], tete([-8.0, 0, 4.45]), 42, y=0.44, to=[-6.9, 1.0, 3.0]),
  props=[{'type': 'ronds', 'pos': [-8.2, -0.55, 2.4], 'at': 0}],
  time='dusk', fx={'grade': 'flashback'})

S('riviere', "et elle s'est noyée à son tour.",
  camera=cam([-6.0, 0.4, 0.2], [-8.0, -0.5, 2.2], 44, to={'pos': [-6.3, 0.55, 0.0], 'look': [-8.0, -0.5, 2.2]}),
  props=[{'type': 'ronds', 'pos': [-8.0, -0.55, 2.2], 'at': '@noyee'}],
  time='dusk', fx={'grade': 'flashback'}, sfx=[{'t': '@noyee', 'name': 'splash'}, {'t': '@tour', 'name': 'subdrop'}])

# 4. Depuis, elle erre.
S('riviere', "Depuis, elle marche le long de l'eau,",
  camera={'path': [{'t': 0, 'pos': [-10.5, 1.3, -0.8], 'look': [-11.5, 1.5, -4.7], 'fov': 44},
                   {'t': 3.0, 'pos': [-7.6, 1.3, -0.8], 'look': [-8.2, 1.5, -4.7], 'fov': 44}], 'ease': 'cruise'},
  props=[L([-12.5, 0, -4.7], 90, float=True, walk=1, cry=0.5,
           path=[{'t': 0, 'pos': [-12.5, 0, -4.7]}, {'t': 3.2, 'pos': [-8.4, 0, -4.7]}])],
  sfx=[{'t': 0, 'name': 'wind', 'dur': 3}])

S('riviere', "et elle crie : « Ay, mis hijos ! » Oh, mes enfants !",
  camera=cam([-7.2, 0.5, -2.2], [-8.4, 2.1, -4.7], 46, to={'pos': [-7.4, 0.45, -2.6], 'look': [-8.4, 2.2, -4.7]}),
  props=[L([-8.4, 0, -4.7], 150, float=True, cry=1, scream='@ay')],
  sfx=[{'t': '@ay', 'name': 'swell'}, {'t': '@enfants', 'name': 'subdrop'}], fx={'shake': 0.45})

# 5. Le pire.
S(None, "Mais voici le pire.", kind='card', card='punch',
  lines=[{'text': 'MAIS VOICI'}, {'text': 'LE PIRE', 'color': '#e23b3b'}])

S('riviere', "Elle cherche toujours ses enfants.",
  camera=cam([-3.5, 0.9, 10.9], [-9, 1.7, 10.4], 42, to={'pos': [-4.2, 0.85, 10.9], 'look': [-9, 1.7, 10.4]}),
  props=[L([-11, 0, 10.4], 90, float=True, walk=1, cry=0.4,
           path=[{'t': 0, 'pos': [-11.5, 0, 10.4]}, {'t': 3, 'pos': [-8.8, 0, 10.4]}])],
  sfx=[{'t': 0, 'name': 'wind', 'dur': 3}])

S('riviere', "Et quand elle trouve un enfant seul près de l'eau…",
  [A('enfant', GOSSE, 180, pose='crouch', face='neutral', look=[4.2, -0.5, 2.5])],
  cam([3.4, 1.3, 0.7], [4.6, 0.75, 5.6], 54, to={'pos': [3.5, 1.3, 1.1], 'look': [4.6, 0.75, 5.6]}),
  props=[L([5.0, 0, 6.6], 200, reach='@seul', cry=0.3)],
  sfx=[{'t': '@seul', 'name': 'heartbeat'}])

S('riviere', "elle le prend à leur place.",
  camera=cam([4.35, 0.75, 4.7], [4.9, 1.9, 6.6], 52, to={'pos': [4.3, 0.7, 4.4], 'look': [4.9, 1.95, 6.6]}, moveAt=['@prend', '@prend+0.25']),
  props=[L([4.9, 0, 6.2], 200, reach=0, lean=0.4)],
  overlays=[{'type': 'flash', 'at': '@place'}],
  sfx=[{'t': '@prend', 'name': 'subdrop'}], fx={'shake': 0.5})

# 6. Le témoignage du XVIe siècle.
MOINE = [0, 0, -0.15]
S('couvent', "Au XVIe siècle déjà, un moine espagnol a écrit",
  [A('moine', MOINE, 180, pose={'hipY': -0.46, 'spine': [16, 0, 0], 'head': [14, 0, 0], 'legL': [88, 6, 92], 'legR': [88, 6, 92],
                               'armL': [42, 10, 0, 70], 'armR': [50, 8, 0, 85]}, face='neutral', hold={'R': 'pen'})],
  C([1.9, 1.45, -1.3], tete(MOINE, assis=True), 52, y=0.47, to=[1.8, 1.45, -1.15]),
  overlays=[{'type': 'label', 'text': 'XVIe SIÈCLE', 'at': '@siecle'}],
  fx={'grade': 'flashback'}, sfx=[{'t': 0.3, 'name': 'scribble', 'dur': 2}])

S('tenochtitlan', "qu'à Mexico, on entendait la nuit une femme pleurer :",
  [A('habitant1', [-1.6, 0, -3.4], 20, pose='scared', face='scared', look=[1.5, 1.2, -1.2]),
   A('habitant2', [4.6, 0, -3.4], -30, pose='relaxed', face='worried', look=[1.5, 1.2, -1.2])],
  cam([2.2, 0.8, 2.3], [-0.5, 4.5, -40], 60, to={'pos': [2.0, 0.75, 1.9], 'look': [-0.5, 4.6, -40]}),
  props=[L([1.0, -0.3, -1.6], 20, float=True, cry=1)],
  overlays=[{'type': 'label', 'text': 'MEXICO · XVIe SIÈCLE', 'at': '@mexico'}],
  sfx=[{'t': '@pleurer', 'name': 'swell'}])

S('tenochtitlan', "« Ô mes enfants, où vais-je vous emmener ? »",
  camera=cam([1.6, 0.6, 2.0], [-0.5, 2.0, 0], 44, to={'pos': [1.3, 0.55, 1.6], 'look': [-0.5, 2.0, 0]}),
  props=[L([-0.5, -0.3, 0], 120, float=True, cry=1, scream='@enfants')],
  sfx=[{'t': '@enfants', 'name': 'swell'}], fx={'shake': 0.3})

# 7. L'histoire : ce soir, le pont.
S('riviere', "Ce soir, tu rentres seul par le vieux pont, au-dessus de la rivière.",
  [A('hero', [0, 1.4, 4.4], 180, gait='walk', face='neutral',
     path=[{'t': 0, 'pos': [0.0, 1.4, 4.4]}, {'t': 4.2, 'pos': [-0.3, 1.4, 1.2]}])],
  cam([0.35, 2.4, -0.6], [0, 2.1, 4.0], 46, to={'pos': [0.35, 2.4, -2.2], 'look': [-0.2, 2.1, 2.0]}),
  sfx=[{'t': 0, 'name': 'footsteps', 'dur': 4}])

S('riviere', "En bas, quelqu'un pleure.",
  [A('hero', HERO_PONT, ROT_VERS_ELLE, pose='relaxed', face='worried', look=[-5, 0.6, -4.7],
     faces=[{'t': '@pleure', 'face': 'scared'}])],
  C([-1.7, 2.75, -2.0], tete(HERO_PONT), 42, to=[-1.6, 2.75, -2.2]),
  sfx=[{'t': '@pleure', 'name': 'swell'}])

S('riviere', "Une femme en blanc, assise au bord de l'eau.",
  camera=cam([-0.8, 2.95, -3.1], [-5, 0.7, -4.7], 40, to={'pos': [-0.9, 2.9, -3.2], 'look': [-5, 0.8, -4.7]}),
  props=[L(BERGE, 70, sit=True, cry=1)])

S('riviere', "Tu t'arrêtes. Elle se tait.",
  [A('hero', HERO_PONT, ROT_VERS_ELLE, pose='scared', face='scared', look=[-5, 0.6, -4.7])],
  cam([-7.4, 1.7, -7.8], [-2.6, 1.7, -3.6], 46, to={'pos': [-7.2, 1.7, -7.5], 'look': [-2.6, 1.7, -3.6]}),
  props=[L(BERGE, 70, sit=True, cry=0)],
  sfx=[{'t': '@tait', 'name': 'heartbeat'}])

S('riviere', "Puis elle lève la tête vers toi…",
  camera=cam([-4.1, 1.35, -3.6], [-5, 1.4, -4.7], 32, to={'pos': [-4.2, 1.35, -3.75], 'look': [-5, 1.45, -4.7]}),
  props=[L(BERGE, 45, sit=True, up='@tete', lookUp=0.35)],
  sfx=[{'t': '@tete', 'name': 'swell'}])

S('riviere', "et elle murmure : « Mon fils… te voilà. »",
  camera=cam([-3.95, 1.6, -3.3], [-5, 1.5, -4.7], 30, to={'pos': [-4.15, 1.6, -3.55], 'look': [-5, 1.52, -4.7]}),
  props=[L(BERGE, 45, sit=True, up=-5, lookUp=0.35, smileAt='@voila')],
  hold=1.6, sfx=[{'t': '@fils', 'name': 'subdrop'}, {'t': '@voila', 'name': 'heartbeat'}])

for s in shots:
    if s['set'] is None:
        del s['set']
        del s['fx']

episode = {
    'slug': SLUG,
    'title': 'La Llorona',
    'format': 'short',
    'lang': 'fr',
    'banner': {'top': "L'HEURE DES LÉGENDES", 'bottom': 'LA LLORONA'},
    'cast': {
        'hero': {'name': 'Toi', 'top': 'jacket', 'topColor': '#d98b2b', 'accent': '#f6e7c6', 'bottom': 'pants', 'bottomColor': '#2a3350',
                 'shoes': '#e9e4da', 'hat': 'beanie', 'hatColor': '#3b3f4a'},
        'maria': {'name': 'Elle', 'top': 'dress', 'topColor': '#e6e1d6', 'accent': '#b9a98e', 'bottom': 'none', 'bottomColor': '#e6e1d6',
                  'shoes': '#3a2a22', 'hair': 'long'},
        'mari': {'name': 'Le mari', 'top': 'jacket', 'topColor': '#4a3a2e', 'accent': '#c8b58f', 'bottom': 'pants', 'bottomColor': '#2b2622',
                 'shoes': '#1e1a16', 'hair': 'short'},
        'nino1': {'name': 'Enfant', 'top': 'tee', 'topColor': '#6f8fa8', 'bottom': 'shorts', 'bottomColor': '#3a3a4a', 'shoes': '#e9e4da',
                  'hair': 'short', 'height': 0.58},
        'nino2': {'name': 'Enfant', 'top': 'dress', 'topColor': '#b5586a', 'bottom': 'none', 'bottomColor': '#b5586a', 'shoes': '#e9e4da',
                  'hair': 'ponytail', 'height': 0.55},
        'enfant': {'name': 'Un enfant', 'top': 'hoodie', 'topColor': '#5f9a72', 'accent': '#d9eadc', 'bottom': 'shorts', 'bottomColor': '#2c3e63',
                   'shoes': '#ffffff', 'hair': 'spiky', 'height': 0.6},
        'moine': {'name': 'Le moine', 'top': 'coat', 'topColor': '#5a4030', 'accent': '#3a2a20', 'bottom': 'pants', 'bottomColor': '#4a3426',
                  'shoes': '#2a1e16', 'hair': 'bald'},
        'habitant1': {'name': 'Habitant', 'top': 'tee', 'topColor': '#e3dccb', 'bottom': 'pants', 'bottomColor': '#d6ccb6', 'shoes': '#5a4030',
                      'hair': 'short'},
        'habitant2': {'name': 'Habitante', 'top': 'dress', 'topColor': '#d9cfb8', 'bottom': 'none', 'bottomColor': '#d9cfb8', 'shoes': '#5a4030',
                      'hair': 'long'},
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
