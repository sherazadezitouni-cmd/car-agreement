"""« L'Heure des Légendes » en 3D : la Pontianak (Malaisie). Écrit public/episodes/pontianak/episode.json.

Nouveau format (test demandé par l'élève le 05/12) : question posée au spectateur dès la 1re seconde, deux phrases
qui retiennent, puis l'HISTOIRE dès la 6e seconde (heure, prénom, lieu), une héroïne qui réfléchit, la règle de la
légende glissée dans l'histoire, une dernière phrase qui retourne tout. Mécanique reprise d'un format qui marche ;
histoire, phrases, personnages et décors originaux.

Faits (légende ; plusieurs versions, d'où « sa grand-mère lui parlait ») :
- Pontianak (Malaisie, Indonésie, Singapour ; Kuntilanak en Indonésie) : esprit d'une femme morte en couches, robe
  blanche, longs cheveux noirs. On la reconnaît à une odeur de frangipanier, puis à des pleurs de nourrisson : forts
  quand elle est loin, faibles quand elle est tout près. Les chiens hurlent quand elle est loin et gémissent quand elle
  est proche. (Wikipédia « Kuntilanak » et « Ghosts in Malay culture » ; folklore.usc.edu « Legend – South East Asia » ;
  daily.jstor.org « The Indonesian frontier town named for a jungle vampire ».) Certaines versions inversent la règle
  des pleurs : c'est une variante, pas un fait.
- Mise en scène (inventée) : Sari, la maison de la grand-mère, les heures, « juste derrière toi ».

    python3 -I tools/episodes/pontianak.py
"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
SLUG = 'pontianak'
OUT = ROOT / 'public' / 'episodes' / SLUG / 'episode.json'
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from shotkit import aim, cam, local, tete  # noqa: E402

shots = []


def C(pos, head, fov=42, y=0.46, to=None, **kw):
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


def P(pos, rot=0, **kw):
    w = {'type': 'pontianak', 'pos': pos, 'rot': rot}
    w.update(kw)
    return w


NUIT = {'time': 'rumahNuit', 'variant': 1}   # la maison, lampe éteinte

# Repères
FENETRE = [-1.6, 2.5, -3.5]       # kampung : la fenêtre de la maison, vue de la cour
BANANIERS = [-4.0, 0, 2.2]        # kampung : là où « ça » pleure
NATTE = [-1.5, 0.06, -1.2]        # rumah : sur la natte
CENTRE = [0.3, 0, 0.5]            # rumah : debout au milieu de la pièce
PORTE_IN = [2.35, 0, 0.0]         # rumah : devant la porte (face à elle = rot 90)
POIGNEE = [2.9, 1.05, -0.4]
VERROU = [2.92, 1.35, -0.38]
LAMPE = [0.6, 0.6, -1.9]
COIN = [-2.2, 0, 0.4]             # rumah : assise par terre contre le mur
FIN = [-0.35, 0, 0.7]
TETE_COIN = [COIN[0], tete(COIN, assis=True, taille=0.75)[1] - 0.14, COIN[2]]             # rumah : debout, face à nous, à la fin

# 1. La question (0-6 s).
S('kampung', "Si tu entends un bébé pleurer dehors, en pleine nuit, tu sors le chercher ?",
  camera=cam([-4.9, 1.7, 6.6], [-2.6, 2.0, -3.5], 46, to={'pos': [-4.7, 1.75, 5.4], 'look': [-2.6, 2.0, -3.5]}),
  props=[P(BANANIERS, 165, cry=1)],
  sfx=[{'t': 0, 'name': 'wind', 'dur': 4}, {'t': '@bebe', 'name': 'swell'}])

S('rumah', "Sari n'est pas sortie.",
  [A('hero', CENTRE, 45, pose='relaxed', face='scared', look=[2.2, 1.5, 2.4])],
  C([1.9, 1.5, 2.5], tete(CENTRE), 40, y=0.45, to=[1.8, 1.5, 2.2]))

S('rumah', "Mais elle a écouté trop longtemps.",
  [A('hero', COIN, 60, pose='sitFloor', face='worried', look=[0.6, 0.9, 2.4])],
  C([-0.6, 0.9, 2.6], TETE_COIN, 46, y=0.45, to=[-0.9, 0.9, 2.2]),
  sfx=[{'t': '@longtemps', 'name': 'subdrop'}], **NUIT)

# 2. L'histoire commence : l'heure, le prénom, le lieu.
S('kampung', "Malaisie. Deux heures dix.",
  camera=cam([6.5, 6.5, 13.5], [0, 2.4, -5], 44, to={'pos': [5.6, 5.6, 11.5], 'look': [0, 2.4, -5]}),
  overlays=[{'type': 'label', 'text': 'MALAISIE · 02:10', 'at': '@malaisie'}],
  sfx=[{'t': 0, 'name': 'wind', 'dur': 2.5}])

S('rumah', "Sari dort seule dans la maison de sa grand-mère, au bord de la forêt.",
  [A('hero', [-1.5, 0.08, -1.95], 0, pose='lie', face={'eyes': 0.05, 'mouth': 0.1})],
  cam([-0.4, 2.3, 0.9], [-1.5, 0.2, -1.4], 46, to={'pos': [-0.6, 2.15, 0.6], 'look': [-1.5, 0.2, -1.4]}))

S('rumah', "Dehors, un bébé pleure. Fort. Tout près, on dirait.",
  [A('hero', NATTE, 70, pose='sitFloor', face='surprised', look=[1.5, 0.9, 0.2],
     faces=[{'t': '@fort', 'face': 'scared'}])],
  C([0.5, 0.85, -0.2], tete(NATTE, assis=True, taille=0.75), 42, y=0.45, to=[0.2, 0.85, -0.4]),
  sfx=[{'t': '@bebe', 'name': 'swell'}, {'t': '@fort', 'name': 'swell'}])

S('rumah', "Sortir ? Un nourrisson, seul dans le noir…",
  [A('hero', CENTRE, 80, pose='relaxed', face='worried', look=POIGNEE)],
  C([2.2, 1.55, 1.9], tete(CENTRE), 40, to=[2.0, 1.55, 1.7]))

S('rumah', "Sari pose la main sur la porte.",
  [A('hero', PORTE_IN, 90, pose={'reachR': {'to': local(PORTE_IN, 90, POIGNEE)}}, face='worried', look=POIGNEE)],
  cam([1.9, 1.25, 1.3], [2.9, 1.1, -0.35], 38, to={'pos': [2.05, 1.2, 1.0], 'look': [2.9, 1.08, -0.38]}),
  sfx=[{'t': '@porte', 'name': 'click'}])

# 3. L'indice : le parfum.
S('rumah', "Puis une odeur passe sous la porte.",
  camera=cam([0.9, 0.6, 1.3], [2.7, 0.25, 0], 46, to={'pos': [1.2, 0.5, 1.1], 'look': [2.7, 0.22, 0]}),
  props=[{'type': 'parfum', 'pos': [2.9, 0, 0], 'at': 0}],
  sfx=[{'t': '@odeur', 'name': 'whoosh'}])

S('kampung', "Des fleurs de frangipanier. Très sucrée.",
  camera=cam([2.6, 1.3, 7.2], [5.0, 2.7, 1.5], 46, to={'pos': [2.9, 1.4, 6.4], 'look': [5.0, 2.8, 1.5]}),
  sfx=[{'t': '@sucree', 'name': 'chime'}])

S('rumah', "Et Sari se souvient.",
  [A('hero', PORTE_IN, 90, pose={'reachR': {'to': local(PORTE_IN, 90, POIGNEE)}}, face='surprised', look=[0, 1.4, 3])],
  C([2.3, 1.55, 1.55], tete(PORTE_IN), 34, to=[2.32, 1.55, 1.3]),
  sfx=[{'t': '@souvient', 'name': 'riser'}])

# 4. La légende, en un souvenir.
MAMIE = [0.2, 0, -0.9]
PETITE = [-0.9, 0, -0.5]
S('rumah', "Sa grand-mère lui parlait de la Pontianak.",
  [A('mamie', MAMIE, 20, pose='sitFloor', face='neutral', look=tete(PETITE, assis=True, taille=0.5), talk=[['@parlait', '@pontianak+0.4']]),
   A('petite', PETITE, 110, pose='sitFloor', face='surprised', look=tete(MAMIE, assis=True, taille=0.75))],
  cam([-0.4, 1.3, 2.9], [-0.35, 0.55, -0.7], 50, to={'pos': [-0.4, 1.2, 2.5], 'look': [-0.35, 0.55, -0.7]}),
  overlays=[{'type': 'stamp', 'text': 'LA PONTIANAK', 'at': '@pontianak'}],
  fx={'grade': 'flashback'}, sfx=[{'t': '@pontianak', 'name': 'boom'}])

S('kampung', "Une femme morte en donnant la vie,",
  camera=cam([-3.5, 0.5, 4.6], [-4.0, 1.9, 2.2], 46, to={'pos': [-3.4, 0.45, 4.2], 'look': [-4.0, 2.0, 2.2]}),
  props=[P(BANANIERS, 20, cry=1)],
  sfx=[{'t': '@morte', 'name': 'subdrop'}])

S('kampung', "qui pleure comme un bébé pour faire sortir les vivants.",
  camera=cam([-7.2, 2.4, 6.2], [0.5, 2.0, -3.5], 48, to={'pos': [-6.6, 2.2, 5.2], 'look': [0.5, 2.0, -3.5]}),
  props=[P([-2.4, 0, 0.6], 150, cry=1, float=True)],
  sfx=[{'t': '@bebe', 'name': 'swell'}])

# 5. Elle fait ce qu'il faut.
S('rumah', "Sari lâche la poignée. Elle tire le verrou.",
  [A('hero', PORTE_IN, 90, pose={'reachR': {'to': local(PORTE_IN, 90, POIGNEE)}}, face='scared', look=VERROU,
     poses=[{'t': '@tire', 'pose': {'reachR': {'to': local(PORTE_IN, 90, VERROU)}}}])],
  cam([2.0, 1.45, 1.1], [2.9, 1.25, -0.38], 34, to={'pos': [2.1, 1.45, 0.9], 'look': [2.9, 1.3, -0.38]}),
  sfx=[{'t': '@verrou', 'name': 'click'}])

S('rumah', "Elle éteint la lampe.",
  [A('hero', [-0.3, 0, -1.85], 90, pose='kneel', face='scared', look=[1.8, 0.9, -0.6])],
  cam([1.8, 0.9, -0.6], [-0.3, 0.72, -1.85], 44, to={'pos': [1.6, 0.9, -0.8], 'look': [-0.3, 0.72, -1.85]}),
  overlays=[{'type': 'flash', 'at': '@lampe'}], sfx=[{'t': '@lampe', 'name': 'pop'}])

S('kampung', "Dehors, les pleurs continuent.",
  camera=cam([3.4, 1.2, 3.8], [1.5, 1.6, -1.0], 46, to={'pos': [3.2, 1.2, 3.2], 'look': [1.5, 1.6, -1.0]}),
  props=[P([1.5, 0, -1.0], 180, cry=1)],
  variant=1, sfx=[{'t': '@pleurs', 'name': 'swell'}])

S('rumah', "Puis ils baissent. Plus faibles. Encore plus faibles.",
  [A('hero', COIN, 60, pose='sitFloor', face='scared', look=[0.6, 0.9, 2.4],
     faces=[{'t': '@encore', 'face': 'worried'}])],
  C([0.3, 0.85, 2.3], TETE_COIN, 44, y=0.45, to=[-0.5, 0.85, 1.6]), **NUIT)

S('rumah', "Deux heures vingt. Presque plus rien.",
  [A('hero', COIN, 60, pose='sitFloor', face='worried', look=[0.6, 0.9, 2.4])],
  camera=cam([2.0, 2.1, 2.9], [-1.9, 0.7, 0.0], 50, to={'pos': [1.7, 2.0, 2.7], 'look': [-1.9, 0.7, 0.0]}),
  overlays=[{'type': 'label', 'text': '02:20', 'at': '@vingt'}], **NUIT)

S('rumah', "Sari respire. Elle est partie.",
  [A('hero', COIN, 60, pose='sitFloor', face='worried', look=[0.6, 0.9, 2.4],
     faces=[{'t': '@partie', 'face': 'smile'}])],
  C([-0.9, 0.85, 1.5], TETE_COIN, 36, y=0.45, to=[-1.0, 0.85, 1.35]), **NUIT)

# 6. Le détail qui cloche.
S('kampung', "Mais dans la cour, les chiens ne hurlent plus.",
  camera=cam([-1.2, 0.5, 5.6], [-2.4, 0.3, 3.4], 44, to={'pos': [-1.3, 0.45, 5.2], 'look': [-2.4, 0.3, 3.4]}),
  props=[{'type': 'chien', 'pos': [-2.4, 0, 3.4], 'rot': 20, 'mood': 'whine'}],
  variant=1)

S('kampung', "Ils gémissent.",
  camera=cam([2.5, 0.3, 6.5], [1.6, 0.3, 5.0], 40, to={'pos': [2.4, 0.3, 6.3], 'look': [1.6, 0.28, 5.0]}),
  props=[{'type': 'chien', 'pos': [1.6, 0, 5.0], 'rot': 30, 'mood': 'whine', 'color': '#8a6a4a'}],
  variant=1, sfx=[{'t': '@gemissent', 'name': 'heartbeat'}])

# 7. La fin de la phrase.
S('rumah', "Alors Sari se rappelle la fin de la phrase.",
  [A('hero', COIN, 60, pose='sitFloor', face='smile', look=[0.6, 0.9, 2.4],
     faces=[{'t': '@rappelle', 'face': 'surprised'}, {'t': '@phrase', 'face': 'scared'}])],
  C([-0.7, 0.9, 1.3], TETE_COIN, 32, y=0.42, to=[-0.8, 0.9, 1.15]), **NUIT)

S('rumah', "« Quand elle pleure fort, elle est loin. »",
  [A('mamie', MAMIE, 20, pose='pointUp', face='neutral', look='camera', talk=[['@quand', '@loin+0.4']])],
  cam([0.95, 1.35, 1.3], [0.2, 1.22, -0.9], 42, to={'pos': [0.9, 1.35, 1.1], 'look': [0.2, 1.22, -0.9]}),
  fx={'grade': 'flashback'})

S('rumah', "« Quand tu ne l'entends presque plus… »",
  [A('hero', FIN, 0, pose='scared', face='scared', look='camera')],
  C([-0.35, 1.5, 2.3], tete(FIN), 36, to=[-0.2, 1.5, 2.9]), **NUIT)

S('rumah', "« c'est qu'elle est juste derrière toi. »",
  [A('hero', FIN, 0, pose='scared', face={'eyes': 1.4, 'pupils': 0.4, 'mouth': -0.3, 'open': 0.2, 'brow': 0.9}, look='camera')],
  cam([-0.1, 1.55, 3.6], [-0.05, 1.5, 0], 40, to={'pos': [-0.1, 1.55, 3.2], 'look': [-0.05, 1.52, 0]}),
  props=[P([0.42, 0, -0.9], 0, up='@derriere', lookUp=0.15, smileAt='@toi')],
  hold=1.5, sfx=[{'t': '@derriere', 'name': 'subdrop'}, {'t': '@toi', 'name': 'heartbeat'}], **NUIT)

for s in shots:
    if s['set'] is None:
        del s['set']
        del s['fx']

episode = {
    'slug': SLUG,
    'title': 'La Pontianak',
    'format': 'short',
    'lang': 'fr',
    'banner': {'top': "L'HEURE DES LÉGENDES", 'bottom': 'LA PONTIANAK'},
    'cast': {
        'hero': {'name': 'Sari', 'top': 'tee', 'topColor': '#d98b2b', 'accent': '#f6e7c6', 'bottom': 'pants', 'bottomColor': '#3a4468',
                 'shoes': '#e9e4da', 'hair': 'long'},
        'petite': {'name': 'Sari enfant', 'top': 'tee', 'topColor': '#d98b2b', 'bottom': 'shorts', 'bottomColor': '#3a4468', 'shoes': '#e9e4da',
                   'hair': 'ponytail', 'height': 0.55},
        'mamie': {'name': 'La grand-mère', 'top': 'dress', 'topColor': '#5c5a8e', 'accent': '#d9b45a', 'bottom': 'none', 'bottomColor': '#5c5a8e',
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
