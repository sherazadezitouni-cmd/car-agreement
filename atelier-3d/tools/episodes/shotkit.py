"""Shared shot helpers for the episode builders: explicit cameras, reach targets that land exactly on objects,
ballistic prop paths, focus rings, LED-board rotations, and where a world point falls on screen.

Builders run with `python -I`, so they import this with the script folder put back on sys.path.
"""
import math

ASPECT_LONG = 1920 / 1080
ASPECT_SHORT = 1080 / 1920


def cam(pos, look, fov=45, **kw):
    c = {'pos': pos, 'look': look, 'fov': fov}
    c.update(kw)
    return c


def facing(a, b):
    """Yaw (degrees) that turns an actor standing at a toward b (facing = (sin, 0, cos))."""
    return round(math.degrees(math.atan2(b[0] - a[0], b[2] - a[2])))


HEIGHT = {'granny': 0.88, 'kid': 0.7, 'prof': 0.92, 'p1': 0.95}


def local(actor_pos, rot, world, who='hero', scale=1.0):
    """World point -> the actor's root frame (+x his left, +y up from his feet, +z his front), in unscaled skeleton
    units (the IK solves at height 1, then the body is scaled by height × the actor's `scale`): reach targets that
    land exactly on the object."""
    th = math.radians(rot)
    h = HEIGHT.get(who, 1.0) * scale
    dx, dy, dz = (world[i] - actor_pos[i] for i in range(3))
    return [round((math.cos(th) * dx - math.sin(th) * dz) / h, 3), round(dy / h, 3), round((math.sin(th) * dx + math.cos(th) * dz) / h, 3)]


def euler_xyz(M):
    """Rotation matrix -> three.js 'XYZ' Euler angles in degrees (prop `rot`)."""
    y = math.asin(max(-1.0, min(1.0, M[0][2])))
    if abs(M[0][2]) < 0.9999999:
        x, z = math.atan2(-M[1][2], M[2][2]), math.atan2(-M[0][1], M[0][0])
    else:
        x, z = math.atan2(M[2][1], M[1][1]), 0.0
    return [round(math.degrees(v), 1) for v in (x, y, z)]


def _mm(a, b):
    return [[sum(a[i][k] * b[k][j] for k in range(3)) for j in range(3)] for i in range(3)]


def _r(axis, deg):
    c, s_ = math.cos(math.radians(deg)), math.sin(math.radians(deg))
    return {'x': [[1, 0, 0], [0, c, -s_], [0, s_, c]], 'y': [[c, 0, s_], [0, 1, 0], [-s_, 0, c]], 'z': [[c, -s_, 0], [s_, c, 0], [0, 0, 1]]}[axis]


def board_rot(swing=0.0, tip=0.0):
    """LED board facing the pitch (-x), long side along z; `swing`: one cable gone, it pivots in its own plane
    (about world x); `tip`: it topples about its long side (about world z) until it lies flat."""
    return euler_xyz(_mm(_r('z', tip), _mm(_r('x', swing), _r('y', -90))))


def screen(c, p, aspect=ASPECT_LONG):
    """Where world point p lands in the frame for camera c: (x, y) as fractions (for focus rings)."""
    pos, look = c['pos'], c['look']
    f = [look[i] - pos[i] for i in range(3)]
    n = math.sqrt(sum(v * v for v in f))
    f = [v / n for v in f]
    r = [-f[2], 0, f[0]]  # right = f × up
    rn = math.sqrt(r[0] ** 2 + r[2] ** 2)
    r = [r[0] / rn, 0, r[2] / rn]
    u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]]
    d = [p[i] - pos[i] for i in range(3)]
    x, y, z = sum(d[i] * r[i] for i in range(3)), sum(d[i] * u[i] for i in range(3)), sum(d[i] * f[i] for i in range(3))
    th = math.tan(math.radians(c['fov']) / 2)
    return round(0.5 + x / (z * th * aspect) / 2, 3), round(0.5 - y / (z * th) / 2, 3)


def fall(word, p0, v0, dur, slow=1.0, n=8, spin=(0, 0, 0), rot0=(0, 0, 0), start=0.0, g=9.8):
    """Ballistic path keyed on a word cue; `slow` stretches real time (10 = the world at a tenth of its speed)."""
    pts = []
    for i in range(n + 1):
        tt = start + dur * i / n
        tau = (tt - start) / slow
        pos = [p0[0] + v0[0] * tau, p0[1] + v0[1] * tau - 0.5 * g * tau * tau, p0[2] + v0[2] * tau]
        rot = [rot0[j] + spin[j] * tau for j in range(3)]
        pts.append({'t': f'@{word}+{tt:.2f}' if word else round(tt, 3), 'pos': [round(v, 3) for v in pos], 'rot': [round(v, 1) for v in rot]})
    return pts


def ring(at=None, until=None, x=0.5, y=0.5, size=0.09, label=None):
    o = {'type': 'focus', 'x': x, 'y': y, 'size': size}
    if at is not None:
        o['at'] = at
    if until is not None:
        o['until'] = until
    if label:
        o['label'] = label
    return o


SLOW = {'grade': 'cool', 'vignette': 0.45}             # "the world in slow motion" look
INSERT = lambda range_=0.18, **kw: dict({'dof': {'range': range_, 'bokeh': 6}, 'vignette': 0.35}, **kw)
SIT = {'hipY': -0.46, 'spine': [-2, 0, 0], 'legL': [88, 6, 92], 'legR': [88, 6, 92], 'armL': [30, 10, 0, 60], 'armR': [30, 10, 0, 60]}


def sit_reach(seat, rot, world, hand='open', **extra):
    p = dict(SIT, reachR={'to': local(seat, rot, world)}, handR=hand)
    p.update(extra)
    return p


# ---------------------------------------------------------------------------------------------------------------
# Cadrage simple pour les Shorts (9:16) : on donne la tête à filmer, la valeur de plan et l'angle, la fonction
# renvoie la caméra qui met la tête à la bonne hauteur (au-dessus des sous-titres, sous le bandeau du haut).

HEAD_STAND = 1.53  # hauteur de la tête d'un adulte debout (taille 1)
HEAD_SIT = 1.0     # hauteur de la tête d'un adulte assis

PLANS = {          # distance caméra → tête (unités ≈ mètres), objectif (fov)
    'tres_gros': (2.6, 40),   # visage seul : réaction, choc
    'gros': (3.6, 42),        # visage + épaules : la plupart des répliques
    'moyen': (5.0, 45),       # taille : un geste, un objet en main
    'pied': (7.2, 42),        # en pied : une marche, un perso dans son décor
    'large': (11.0, 45),      # le décor d'abord : plan d'ouverture d'un lieu
}


def tete(pos, assis=False, taille=1.0):
    """Position de la tête d'un personnage dont les pieds sont en `pos` [x, y, z]."""
    return [pos[0], round(pos[1] + (HEAD_SIT if assis else HEAD_STAND) * taille, 3), pos[2]]


def aim(pos, head, y=0.46, fov=45, x_shift=0.0):
    """Point visé qui place `head` à la fraction `y` de la hauteur de l'image verticale (les sous-titres sont vers
    0,62–0,76 : garder les visages entre 0,42 et 0,55)."""
    dx, dy, dz = (head[i] - pos[i] for i in range(3))
    h = math.hypot(dx, dz)
    e = math.atan2(dy, h) - math.atan((0.5 - y) * 2 * math.tan(math.radians(fov) / 2))
    ux, uz = dx / h, dz / h
    return [round(pos[0] + ux * h - uz * x_shift, 3), round(pos[1] + h * math.tan(e), 3), round(pos[2] + uz * h + ux * x_shift, 3)]


def cadre(head, plan='gros', angle=0, rot=0, haut=None, y=0.46, move='pushIn', amount=1.0, **kw):
    """Caméra verticale sur une tête, avec un léger mouvement pendant le plan (le style maison bouge tout le temps).
    plan   : 'tres_gros' | 'gros' | 'moyen' | 'pied' | 'large' (voir PLANS)
    angle  : degrés autour du perso (0 = pile en face, 30 = trois-quarts d'un côté, -30 de l'autre)
    rot    : orientation du perso (son `rot`), pour que « en face » suive le perso
    haut   : hauteur de la caméra par rapport à la tête (négatif = contre-plongée : il paraît plus grand, plus fort)
    move   : 'pushIn' (on s'approche : tension), 'pullOut' (on recule : révélation), 'drift' (on glisse sur le côté),
             'crashIn' (zoom brutal : choc), None (fixe) ; amount = amplitude (1 = normal)."""
    dist, fov = PLANS[plan]
    hy = (-0.1 if plan in ('tres_gros', 'gros') else 0.1) if haut is None else haut

    def place(d, a_deg):
        a = math.radians(rot + a_deg)
        pos = [round(head[0] + d * math.sin(a), 3), round(head[1] + hy, 3), round(head[2] + d * math.cos(a), 3)]
        return pos, aim(pos, head, y, fov)

    pos, look = place(dist, angle)
    c = cam(pos, look, fov, **kw)
    if move == 'pushIn':
        p2, l2 = place(dist * (1 - 0.16 * amount), angle)
    elif move == 'crashIn':
        p2, l2 = place(dist * (1 - 0.45 * amount), angle)
        c['moveAt'] = [0, 0.35]
    elif move == 'pullOut':
        p2, l2 = place(dist * (1 + 0.22 * amount), angle)
    elif move == 'drift':
        p2, l2 = place(dist, angle + 7 * amount)
    else:
        return c
    c['to'] = {'pos': p2, 'look': l2}
    return c
