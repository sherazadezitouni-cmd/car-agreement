"""Test 3D (15 s) pour « L'Heure des Légendes » : la nuit du Chat de Noël (Islande), sans voix.

    python3 -I tools/episodes/test_chat_3d.py
"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
SLUG = 'test-chat-3d'
OUT = ROOT / 'public' / 'episodes' / SLUG / 'episode.json'
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from shotkit import cadre, cam, tete  # noqa: E402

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


COUR = [0.6, 0, 1.2]
CHAMBRE = [0.45, 0, -2.2]  # décor « bedroom » : devant la fenêtre

# 1. Le village vu d'en haut, puis les lumières s'éteignent.
S('village', "Vers minuit,", camera=cam([-2, 15, 20], [-22, 2, -32], 42, to={'pos': [-4, 13, 17], 'look': [-22, 2, -33]}),
  fx={'particles': 'snow'}, variant=0)
S('village', "les lumières du village se sont éteintes, une par une.", camera=cam([-4, 13, 17], [-22, 2, -33], 42, to={'pos': [-6, 11, 14], 'look': [-22, 2, -34]}),
  fx={'particles': 'snow'}, variant=1, cut='flow')

# 2. La neige crisse : une patte énorme passe, caméra au ras du sol.
S('village', "Puis la neige a crissé dehors.", camera=cam([0, 0.5, 13], [0, 1.6, 6], 60),
  props=[{'type': 'chatgeant', 'walk': 1, 'size': 1.0, 'eyes': False, 'rot': 0, 'path': [{'t': 0, 'pos': [-8, 0, 6]}, {'t': 3, 'pos': [5, 0, 6]}]}],
  fx={'particles': 'snow', 'shake': 0.4}, variant=1)

# 3. Quelque chose de très lourd : le chat passe devant la ferme.
S('village', "Quelque chose de très lourd.", camera=cam([0, 4, 18], [0, 4, -5], 50, to={'pos': [0, 4, 16], 'look': [0, 4.2, -5]}),
  props=[{'type': 'chatgeant', 'walk': 1, 'size': 1.0, 'eyes': True, 'eyesAt': 0, 'path': [{'t': 0, 'pos': [-6, 0, -2]}, {'t': 3, 'pos': [4, 0, -2]}]}],
  fx={'particles': 'snow', 'shake': 0.6}, variant=1)

# 4. Le ronronnement : dans la chambre, le héros recule, les vitres tremblent.
S('bedroom', "Un ronronnement, si grave que les vitres tremblaient.",
  [A('hero', CHAMBRE, 180, pose='shocked', face='scared', look=[0.45, 1.4, -4])],
  cadre(tete(CHAMBRE, taille=0.72), 'moyen', angle=25, rot=180, move='pushIn'),
  time='interiorNight', fx={'shake': 0.5})

# 5. Les yeux : le chat assis contre la ferme, ses yeux s'allument à hauteur de la chambre.
S('village', "Et deux yeux jaunes se sont allumés derrière ma fenêtre.",
  camera=cam([-5, 3.4, 17], [0.2, 4.2, -5], 40, to={'pos': [-3, 4, 12], 'look': [0.6, 4.5, -5]}),
  props=[{'type': 'chatgeant', 'size': 0.85, 'eyesAt': 0.9, 'pos': [1.9, 0, -3.6], 'rot': -10}],
  fx={'particles': 'snow'}, variant=1, hold=1.2)

episode = {
    'slug': SLUG,
    'title': 'Test 3D — le Chat de Noël',
    'format': 'short',
    'lang': 'fr',
    'banner': {'top': "L'HEURE DES LÉGENDES", 'bottom': 'LE CHAT DE NOËL'},
    'cast': {
        # Le héros de la chaîne (enfant narrateur) : manteau moutarde, bonnet absent (il n'a rien de neuf !).
        'hero': {'name': 'Narrateur', 'top': 'jacket', 'topColor': '#d98b2b', 'accent': '#f6e7c6', 'bottom': 'pants', 'bottomColor': '#2a3350', 'shoes': '#e9e4da', 'hair': 'curly', 'height': 0.72},
    },
    'voice': {'id': 'RINb2PsSYGXD07PG6mx3', 'provider': 'elevenlabs', 'model': 'eleven_v4', 'direction': '[français de France, conteur grave et posé]', 'targetWpm': 160, 'tempoRange': [1.0, 1.05], 'maxPause': 0.4},
    'music': [{'shot': 0, 'mood': 'tension'}],
    'shots': shots,
}
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps(episode, ensure_ascii=False, indent=1) + '\n')
print(f'{OUT.relative_to(ROOT)} : {len(shots)} plans')
