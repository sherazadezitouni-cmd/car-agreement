"""« L'Heure des Légendes » en 3D : le Wendigo (Canada). Écrit public/episodes/wendigo/episode.json.

Faits (vérifiés sur plusieurs sources ; « on raconte / certains disent » pour le reste) :
- Le Wendigo appartient aux récits des peuples algonquiens (Cris, Ojibwés, Innus…) : esprit de l'hiver et de la faim,
  lié au cannibalisme ; décrit (B. Johnston, tradition ojibwée) comme un géant décharné, peau grise tendue sur les os,
  lèvres déchirées, jamais rassasié : plus il mange, plus il grandit, plus il a faim.
- Swift Runner (Ka-Ki-Si-Kutchin), trappeur cri : a tué sa famille pendant l'hiver 1878-1879 au nord de Fort
  Saskatchewan ; il a dit avoir été poussé par un Wendigo ; pendu à Fort Saskatchewan le 20 décembre 1879.
  (executedtoday.com, mysteriesofcanada.com, rcmpveteransvancouver.com)
- Mise en scène (non sourcé, dit comme « certains disent ») : l'imitation des voix, le feu qui le tient à distance,
  les bois de cerf (image moderne), toute l'histoire de la cabane.

    python3 -I tools/episodes/wendigo.py
"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
SLUG = 'wendigo'
OUT = ROOT / 'public' / 'episodes' / SLUG / 'episode.json'
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from shotkit import aim, cadre, cam, facing, local, tete  # noqa: E402


def C(pos, head, fov=42, y=0.46, to=None):
    """Caméra explicite qui place la tête `head` à la hauteur `y` de l'image ; `to` = position d'arrivée."""
    c = cam(pos, aim(pos, head, y, fov), fov)
    if to:
        c['to'] = {'pos': to, 'look': aim(to, head, y, fov)}
    return c

shots = []


def S(set, vo, actors=None, camera=None, **kw):
    s = {'set': set, 'vo': vo}
    if actors:
        s['actors'] = actors
    if camera:
        s['camera'] = camera
    s.update(kw)
    s.setdefault('fx', {})
    if set == 'foret':
        s['fx'].setdefault('particles', 'snow')
    if set:
        s['fx'].setdefault('grade', 'horreur')
    shots.append(s)
    return s


def A(id, pos, rot=0, **kw):
    a = {'id': id, 'pos': pos, 'rot': rot}
    a.update(kw)
    return a


def W(pos, rot=0, **kw):
    w = {'type': 'wendigo', 'pos': pos, 'rot': rot}
    w.update(kw)
    return w


# Repères
BOIS = [-4.0, 0, 17.0]            # forêt : le héros perdu entre les arbres morts
CAMP = [33.0, 0, 7.0]             # forêt : le vieux camp du trappeur
LISIERE = [-0.6, 0, 13.0]         # forêt : là où « l'ami » attend, face à la fenêtre
FENETRE_DEHORS = [-1.3, 1.5, -3.55]   # la fenêtre de la cabane, côté dehors
ASSIS = [0.9, 0, -0.5]            # cabane : assis par terre près du feu
PORTE_IN = [2.35, 0, 0.0]         # cabane : devant la porte, face à elle
VITRE_IN = [-2.35, 0, 0.0]        # cabane : devant la fenêtre
POIGNEE = [2.88, 1.1, -0.42]      # cabane : la poignée de la porte

# 1. L'accroche : seul, la nuit, entre les arbres.
S('foret', "Au Canada, si quelqu'un t'appelle par ton prénom au fond des bois…",
  [A('hero', BOIS, 160, pose='relaxed', face='worried', gait='walk',
     path=[{'t': 0, 'pos': BOIS}, {'t': 3.2, 'pos': [-3.4, 0, 15.2]}],
     faces=[{'t': '@prenom', 'face': 'scared'}], poses=[{'t': '@prenom', 'pose': 'scared'}])],
  cam([-1.0, 2.2, 21.5], [-3.8, 1.3, 15.5], 40, to={'pos': [-1.6, 1.9, 20.0], 'look': [-3.6, 1.3, 15.2]}),
  overlays=[{'type': 'label', 'text': 'CANADA', 'at': '@canada'}],
  sfx=[{'t': 0, 'name': 'wind', 'dur': 3}, {'t': '@prenom', 'name': 'swell'}])

S('foret', "ne réponds surtout pas.",
  [A('hero', [-3.4, 0, 15.2], 160, pose='scared', face='scared', look=[-8, 1.8, 4])],
  cadre(tete([-3.4, 0, 15.2]), 'gros', angle=20, rot=160, move='pushIn'),
  sfx=[{'t': '@pas', 'name': 'heartbeat'}])

S('foret', "Même si c'est la voix de ta mère.",
  camera=cam([-3.0, 1.6, 14.0], [-10, 2.2, -2], 34, to={'pos': [-3.4, 1.6, 13.0], 'look': [-10, 2.4, -2]}),
  props=[W([-10.5, 0, -1.5], 25, size=5.5, eyesAt='@mere', tilt=18)],
  sfx=[{'t': '@mere', 'name': 'subdrop'}])

# 2. Le nom et le portrait.
S('foret', "Les peuples algonquiens l'appellent le Wendigo.",
  camera=cam([0.5, 0.6, 9.5], [0, 4.2, 1.5], 46, to={'pos': [0.4, 0.5, 8.2], 'look': [0, 4.4, 1.5]}),
  props=[W([0, 0, 1.0], 0, size=6.5, eyesAt=0.4, tilt=-10, lean=0.25)],
  overlays=[{'type': 'stamp', 'text': 'LE WENDIGO', 'at': '@wendigo'}],
  sfx=[{'t': '@wendigo', 'name': 'boom'}], fx={'shake': 0.3})

S('foret', "Un géant maigre, plus grand que les arbres.",
  camera=cam([2, 2.0, 30], [0, 9, 6], 50, to={'pos': [2, 1.6, 36], 'look': [0, 10, 6]}),
  props=[W([0, 0, 6], 0, size=19, eyesAt=0, walk=0.35, path=[{'t': 0, 'pos': [-2, 0, 4]}, {'t': 4, 'pos': [1, 0, 7]}])],
  sfx=[{'t': 0.3, 'name': 'thud'}, {'t': 1.6, 'name': 'thud'}, {'t': 2.9, 'name': 'thud'}], fx={'shake': 0.35})

S('foret', "La peau grise, collée sur les os.",
  camera=cam([0.9, 4.6, 4.2], [0, 4.6, 1.0], 38, to={'pos': [0.5, 5.4, 3.4], 'look': [0, 5.6, 1.0]}),
  props=[W([0, 0, 1.0], 0, size=7, eyesAt=0, tilt=14, lean=0.1)],
  sfx=[{'t': 0.2, 'name': 'rustle'}])

S('foret', "Et une faim qui ne s'arrête jamais.",
  camera=cam([0, 6.4, 3.0], [0, 6.35, 1.0], 36, to={'pos': [0, 6.4, 2.35], 'look': [0, 6.35, 1.0]}, moveAt=['@faim', '@faim+0.3']),
  props=[W([0, 0, 1.0], 0, size=7, eyesAt=0, mouth=1.0, tilt=-6, lean=0.1)],
  sfx=[{'t': '@faim', 'name': 'subdrop'}], fx={'shake': 0.5})

# 3. La légende : la faim de l'hiver.
S('foret', "On raconte qu'il naît en hiver, quand un homme affamé mange un autre homme.",
  [A('trappeur', CAMP, 200, pose='sitFloor', face='tired', look=[33, 0.3, 9])],
  cam([30.0, 2.4, 13.0], [33.3, 0.9, 7.0], 42, to={'pos': [31.0, 2.0, 11.0], 'look': [33.2, 0.9, 7.0]}),
  fx={'grade': 'desat', 'particles': 'snow'}, sfx=[{'t': 0, 'name': 'wind', 'dur': 4}])

S('foret', "Plus il mange, plus il grandit.",
  camera=cam([0, 1.2, 16], [0, 3.2, 2], 44, to={'pos': [0, 0.9, 14], 'look': [0, 4.2, 2]}),
  props=[W([0, 0, 2], 0, size=5, walk=0.5, eyesAt=0, path=[{'t': 0, 'pos': [0, 0, -2]}, {'t': 3, 'pos': [0, 0, 4]}])],
  sfx=[{'t': 0.4, 'name': 'thud'}, {'t': 1.3, 'name': 'thud'}, {'t': 2.2, 'name': 'thud'}])

S('foret', "Et plus il grandit… plus il a faim.",
  camera=cam([0, 0.6, 11], [0, 7.5, 2], 52, to={'pos': [0, 0.5, 9.5], 'look': [0, 8.5, 2]}),
  props=[W([0, 0, 2], 0, size=11, eyesAt=0, reach='@faim', mouth=0.9, lean=0.35)],
  sfx=[{'t': '@faim', 'name': 'subdrop'}], fx={'shake': 0.45})

# 4. « Mais voici le pire » : l'affaire Swift Runner.
S(None, "Mais voici le pire.", kind='card', card='punch',
  lines=[{'text': 'MAIS VOICI'}, {'text': 'LE PIRE', 'color': '#e23b3b'}])

S('foret', "En 1879, au Canada, un trappeur cri, Swift Runner, a tué toute sa famille en plein hiver.",
  [A('trappeur', [30, 0, 12], 160, gait='walk', face='blank' if False else 'tired',
     path=[{'t': 0, 'pos': [30, 0, 12]}, {'t': 5.5, 'pos': [32.4, 0, 8.6]}])],
  cam([26.5, 3.0, 17.5], [31, 1.0, 9], 40, to={'pos': [27.5, 2.6, 15.5], 'look': [32, 1.0, 8.6]}),
  overlays=[{'type': 'label', 'text': 'CANADA · 1879', 'at': '@1879'}],
  fx={'grade': 'flashback', 'particles': 'snow'}, sfx=[{'t': 0, 'name': 'footsteps', 'dur': 5}])

S('foret', "Au juge, il a juré : « Ce n'était pas moi. C'était le Wendigo. »",
  [A('trappeur', [32.4, 0, 8.6], 160, pose='relaxed', face={'eyes': 1.3, 'pupils': 0.5, 'mouth': -0.2, 'brow': 0.6}, look='camera',
     talk=[['@moi', '@wendigo+0.5']])],
  cadre(tete([32.4, 0, 8.6]), 'gros', angle=12, rot=160, move='pushIn'),
  props=[W([35.5, 0, 0.5], 200, size=7, eyesAt='@wendigo', tilt=15)],
  fx={'grade': 'flashback', 'particles': 'snow'}, sfx=[{'t': '@wendigo', 'name': 'subdrop'}])

S(None, "Il a été pendu le 20 décembre.", kind='card', card='title',
  small='PENDU LE', big='20 DÉCEMBRE 1879')

# 5. La règle : les voix, et le feu.
S('foret', "Certains disent que le Wendigo imite les voix, pour te faire sortir.",
  camera=cam([2.6, 6.2, 20.5], [-0.4, 2.0, -5], 42, to={'pos': [2.0, 5.6, 18.5], 'look': [-0.6, 1.8, -5]}),
  props=[W([0.6, 0, 14.0], 200, size=6, eyesAt=0, tilt=-22, lean=0.4)],
  sfx=[{'t': '@voix', 'name': 'swell'}])

S('cabane', "Et qu'une seule chose le tient à distance : le feu.",
  camera=cam([0.4, 0.9, 1.8], [0, 0.6, -2.2], 40, to={'pos': [0.2, 0.75, 0.6], 'look': [0, 0.55, -2.2]}),
  sfx=[{'t': 0, 'name': 'crackle', 'dur': 3.5}, {'t': '@feu', 'name': 'whooshUp'}])

# 6. L'histoire : ce soir, la cabane.
S('foret', "Ce soir, tu es dans une cabane, perdue dans la forêt.",
  camera=cam([6, 9, 20], [0, 1.5, -6], 46, to={'pos': [9, 14, 28], 'look': [0, 1.5, -6]}),
  sfx=[{'t': 0, 'name': 'wind', 'dur': 3.5}])

S('cabane', "Ton ami est sorti chercher du bois. Il y a une heure.",
  [A('hero', [0.6, 0, -0.4], 40, pose='sitFloor', face='worried', look=[3, 1.1, 0],
     faces=[{'t': '@heure', 'face': 'scared'}])],
  C([1.5, 1.2, 1.9], tete([0.6, 0, -0.4], assis=True, taille=0.75), 44, y=0.44, to=[1.3, 1.1, 1.4]),
  sfx=[{'t': 0, 'name': 'crackle', 'dur': 3.5}])

S('cabane', "Puis on frappe.",
  camera=cam([1.2, 1.3, 1.5], [3.0, 1.1, 0], 42, to={'pos': [1.5, 1.25, 1.2], 'look': [3.0, 1.1, 0]}, moveAt=['@frappe', '@frappe+0.3']),
  sfx=[{'t': '@frappe', 'name': 'thud'}, {'t': '@frappe+0.35', 'name': 'thud'}, {'t': '@frappe+0.7', 'name': 'thud'}],
  fx={'shake': 0.6}, hold=0.6)

S('cabane', "« Ouvre-moi… j'ai froid. »",
  [A('hero', [1.0, 0, 0.6], 90, pose='scared', face='scared', look=[3, 1.4, 0])],
  C([2.6, 1.5, 1.9], tete([1.0, 0, 0.6]), 44, to=[2.5, 1.5, 1.6]),
  sfx=[{'t': 0, 'name': 'swell'}])

S('cabane', "C'est sa voix.",
  [A('hero', [1.0, 0, 0.6], 90, pose='relaxed', face='surprised', look=[3, 1.4, 0])],
  C([2.3, 1.55, 1.25], tete([1.0, 0, 0.6]), 40, to=[2.15, 1.55, 1.1]))

S('cabane', "Ta main est déjà sur la poignée…",
  [A('hero', PORTE_IN, 90, pose={'reachR': {'to': local(PORTE_IN, 90, POIGNEE)}}, face='worried', look=POIGNEE)],
  C([2.75, 1.45, 1.5], tete(PORTE_IN), 44, y=0.42, to=[2.7, 1.4, 1.25]),
  sfx=[{'t': '@poignee', 'name': 'click'}])

S('cabane', "quand tu regardes par la fenêtre.",
  [A('hero', PORTE_IN, 90, pose={'reachR': {'to': local(PORTE_IN, 90, POIGNEE)}}, face='worried', look=[-3, 1.5, 0])],
  C([0.9, 1.6, 0.9], tete(PORTE_IN), 40, to=[1.1, 1.6, 0.75]))

# Vue par la fenêtre : « l'ami » à la lisière, puis la révélation.
S('foret', "Ton ami est là-bas, sous les arbres. Il te sourit.",
  [A('ami', LISIERE, 180, pose='relaxed', face='grin', look=FENETRE_DEHORS)],
  cam(FENETRE_DEHORS, tete(LISIERE), 24, to={'pos': [-1.25, 1.5, -3.2], 'look': tete(LISIERE)}),
  variant=0)

S('foret', "Mais il est beaucoup trop grand.",
  [A('ami', LISIERE, 180, pose='relaxed', face={'mouth': 1, 'open': 0.25, 'eyes': 1.35, 'pupils': 0.35}, look=FENETRE_DEHORS, scale=2.6)],
  cam([-1.25, 0.6, -2.4], [-0.6, 3.4, 13], 46, to={'pos': [-1.3, 0.6, -3.6], 'look': [-0.6, 3.6, 13]}),
  sfx=[{'t': '@grand', 'name': 'subdrop'}], fx={'shake': 0.35})

S('cabane', "Tu jettes tout le bois dans le feu.",
  [A('hero', [0.5, 0, -0.6], 200, pose='kneel', face='determined')],
  C([-0.8, 0.8, -1.75], tete([0.5, 0, -0.6], taille=0.7), 48, y=0.44, to=[-0.7, 0.85, -1.6]),
  variant=2, sfx=[{'t': '@feu', 'name': 'whooshUp'}, {'t': '@feu+0.2', 'name': 'crackle', 'dur': 2}])

S('foret', "Toute la nuit, la voix supplie derrière la porte.",
  camera=cam([7.5, 2.2, 3.5], [1.0, 2.4, -3.6], 40, to={'pos': [6.2, 2.0, 2.4], 'look': [1.0, 2.4, -3.6]}),
  props=[W([1.4, 0, -2.9], 180, size=4.2, eyesAt=0, lean=0.55, tilt=25, reach=0.4, mouth=0.6)],
  variant=2, sfx=[{'t': 0.6, 'name': 'debris'}, {'t': '@supplie', 'name': 'swell'}])

# 7. Le matin.
S('foret', "Au matin, on frappe encore.",
  [A('ami', [1.4, 0, -2.6], 180, pose='relaxed', face='tired')],
  cam([4.5, 1.8, 4.5], [1.2, 1.3, -3.4], 40, to={'pos': [3.8, 1.7, 3.6], 'look': [1.2, 1.3, -3.4]}),
  time='day', fx={'grade': 'desat', 'particles': 'snow'},
  sfx=[{'t': '@frappe', 'name': 'thud'}, {'t': '@frappe+0.35', 'name': 'thud'}])

S('cabane', "C'est ton ami. Le vrai. Il s'est perdu dans la tempête.",
  [A('ami', [2.2, 0, 0.2], -90, pose='relaxed', face='tired', look=[0.3, 1.5, 1.6], talk=[['@perdu', '@tempete+0.4']])],
  C([0.3, 1.5, 1.6], tete([2.2, 0, 0.2]), 44, to=[0.5, 1.5, 1.4]),
  time='interior', variant=1)

S('cabane', "Il s'assoit près du feu, il te regarde…",
  [A('ami', [-0.6, 0, -0.8], 30, pose='sitFloor', face='neutral', look='camera')],
  C([0.4, 1.0, 1.0], tete([-0.6, 0, -0.8], assis=True, taille=0.75), 42, y=0.44, to=[0.25, 0.95, 0.7]),
  time='interior', variant=1, sfx=[{'t': 0, 'name': 'crackle', 'dur': 3}])

S('cabane', "et il murmure : « J'ai tellement faim. »",
  [A('ami', [-0.6, 0, -0.8], 30, pose='sitFloor', face='neutral', look='camera',
     faces=[{'t': '@faim', 'face': {'mouth': 1, 'open': 0.3, 'eyes': 1.4, 'pupils': 0.3, 'brow': -0.6}}],
     talk=[['@tellement', '@faim+0.3']])],
  C([0.05, 0.9, 0.2], tete([-0.6, 0, -0.8], assis=True, taille=0.75), 38, y=0.44, to=[-0.15, 0.85, -0.1]),
  time='interior', variant=1, hold=1.6, sfx=[{'t': '@faim', 'name': 'subdrop'}, {'t': '@faim+0.4', 'name': 'heartbeat'}])

for s in shots:
    if s['set'] is None:
        del s['set']
        del s['fx']
    for a in s.get('actors', []):
        if a.get('hold') is None:
            a.pop('hold', None)

episode = {
    'slug': SLUG,
    'title': 'Le Wendigo',
    'format': 'short',
    'lang': 'fr',
    'banner': {'top': "L'HEURE DES LÉGENDES", 'bottom': 'LE WENDIGO'},
    'cast': {
        'hero': {'name': 'Toi', 'top': 'jacket', 'topColor': '#d98b2b', 'accent': '#f6e7c6', 'bottom': 'pants', 'bottomColor': '#2a3350',
                 'shoes': '#e9e4da', 'hat': 'beanie', 'hatColor': '#3b3f4a'},
        'ami': {'name': 'Ton ami', 'top': 'jacket', 'topColor': '#3f6b8a', 'accent': '#d9e2f2', 'bottom': 'pants', 'bottomColor': '#2b2f3a',
                'shoes': '#5a3e33', 'hat': 'beanie', 'hatColor': '#7a2f2a'},
        'trappeur': {'name': 'Le trappeur', 'top': 'coat', 'topColor': '#5b4636', 'accent': '#c8b58f', 'bottom': 'pants', 'bottomColor': '#3a3430',
                     'shoes': '#2b2622', 'hair': 'long'},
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
