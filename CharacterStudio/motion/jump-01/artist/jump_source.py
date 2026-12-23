"""Vertical jump, directed version. Run inside this folder:  python -I jump_source.py
Reads guard.png and key0..key3.png, writes jump.png, jump.json and preview.html.

Edit the CELLS table to change acting, height or timing. Everything stays on the native grid and in the supplied palette:
each cell bends a supplied drawing along named joints, then votes one palette colour per pixel. No blending, no alpha.
"""
import json
import math
import sys
import numpy as np
from PIL import Image

CW, CH, FLOOR, COLS = 192, 256, 231, 8

# ------------------------------------------------------------------ drawings
FILES = dict(G='guard.png', K0='key0.png', K1='key1.png', K2='key2.png', K3='key3.png')
SCALE = dict(G=1.0, K0=1.09, K1=1.14, K2=1.09, K3=1.07)      # brings the smaller keys to the guard's head size
NAMES = 'crown neck pelvis nsh nel nwr nfi fsh fel fwr ffi nhip nkn nan ntoe fhip fkn fan ftoe t0 t1 t2 t3 p0 p1 p2 lin'.split()
JOINTS = dict(
    G=[(72, 6), (72, 29), (66, 66), (56, 29), (42, 41), (56, 41), (67, 41), (80, 34), (82, 48), (91, 57), (96, 65), (55, 66), (53, 87), (41, 106), (37, 121),
       (75, 68), (88, 85), (87, 106), (96, 120), (54, 58), (40, 63), (27, 68), (19, 82), (77, 45), (79, 55), (80, 65), (41, 79)],
    K0=[(54, 2), (51, 21), (40, 48), (35, 20), (20, 24), (9, 32), (5, 38), (58, 25), (59, 33), (64, 38), (69, 43), (30, 48), (34, 60), (22, 75), (20, 84),
        (45, 49), (61, 57), (53, 74), (60, 81), (30, 43), (18, 46), (7, 51), (3, 64), (55, 27), (53, 36), (51, 45), (20, 60)],
    K1=[(38, 11), (38, 30), (39, 62), (28, 34), (13, 42), (17, 32), (21, 24), (49, 32), (58, 24), (55, 11), (50, 2), (30, 63), (25, 86), (16, 108), (15, 118),
        (43, 63), (41, 86), (33, 108), (38, 117), (30, 58), (16, 64), (6, 72), (3, 86), (49, 45), (53, 66), (55, 88), (18, 81)],
    K2=[(48, 1), (47, 22), (42, 51), (33, 21), (18, 27), (8, 36), (5, 44), (57, 25), (62, 33), (71, 38), (81, 42), (35, 51), (36, 68), (33, 86), (33, 96),
        (48, 52), (66, 63), (50, 79), (51, 90), (29, 48), (16, 53), (6, 60), (6, 75), (54, 38), (65, 49), (78, 66), (24, 68)],
    K3=[(57, 1), (56, 22), (46, 47), (40, 21), (44, 37), (58, 38), (71, 38), (66, 23), (73, 29), (84, 34), (96, 36), (36, 47), (38, 62), (27, 78), (25, 88),
        (54, 49), (69, 58), (66, 76), (74, 86), (30, 43), (18, 43), (8, 47), (1, 59), (61, 42), (70, 46), (81, 58), (22, 59)])
LIMBS = dict(
    G=dict(narm=[(49, 24), (60, 23), (63, 30), (60, 36), (68, 36), (69, 46), (57, 47), (40, 47), (36, 45), (36, 38), (43, 31)],
           farm=[(80, 44), (85, 44), (94, 54), (101, 60), (101, 68), (92, 67), (88, 62), (80, 55)],
           nleg=[(46, 71), (54, 65), (62, 63), (67, 68), (61, 82), (60, 92), (50, 105), (44, 125), (31, 125), (32, 114), (38, 97), (46, 88)],
           fleg=[(67, 66), (82, 65), (95, 82), (94, 102), (102, 118), (102, 125), (81, 125), (80, 90), (75, 80), (69, 72)]),
    K0=dict(narm=[(36, 12), (41, 14), (38, 25), (29, 27), (20, 32), (13, 41), (0, 41), (0, 31), (8, 26), (18, 16), (30, 13)],
            farm=[(56, 30), (61, 28), (66, 35), (72, 38), (72, 46), (66, 46), (60, 40), (55, 37)],
            nleg=[(25, 47), (36, 45), (40, 52), (39, 64), (31, 74), (27, 88), (14, 88), (14, 78), (20, 67), (25, 60)],
            fleg=[(40, 46), (52, 43), (60, 46), (67, 54), (67, 60), (61, 70), (59, 74), (66, 78), (66, 85), (46, 85), (46, 76), (50, 66), (50, 60), (44, 55)]),
    K1=dict(narm=[(28, 29), (31, 34), (28, 40), (25, 45), (8, 46), (8, 36), (14, 30), (14, 22), (26, 22), (26, 28)],
            farm=[(47, 0), (57, 0), (62, 14), (62, 27), (51, 38), (48, 33), (49, 26), (53, 20), (51, 12), (47, 9)],
            nleg=[(24, 64), (37, 61), (37, 77), (30, 90), (25, 101), (20, 121), (9, 121), (9, 108), (14, 93), (20, 84), (23, 76)],
            fleg=[(37, 61), (47, 61), (47, 78), (44, 93), (40, 103), (42, 121), (31, 121), (27, 111), (27, 106), (31, 98), (33, 86), (37, 77)]),
    K2=dict(narm=[(30, 15), (36, 17), (34, 28), (27, 31), (20, 33), (13, 41), (13, 47), (0, 48), (0, 34), (8, 28), (18, 20)],
            farm=[(58, 21), (61, 23), (65, 29), (74, 34), (84, 38), (84, 45), (72, 44), (62, 39), (56, 34), (56, 28)],
            nleg=[(30, 50), (43, 49), (44, 62), (42, 74), (38, 84), (38, 99), (27, 99), (27, 74), (30, 62)],
            fleg=[(44, 49), (52, 47), (62, 53), (70, 61), (70, 69), (59, 77), (54, 82), (55, 92), (45, 92), (42, 78), (50, 70), (52, 64), (46, 58)]),
    K3=dict(narm=[(37, 17), (48, 20), (50, 31), (60, 33), (74, 32), (74, 45), (60, 44), (57, 40), (44, 40), (38, 36), (35, 26)],
            farm=[(66, 19), (72, 22), (84, 28), (98, 29), (98, 41), (86, 39), (72, 33), (63, 30)],
            nleg=[(30, 47), (44, 46), (46, 56), (42, 68), (34, 78), (31, 92), (19, 92), (20, 80), (25, 68), (30, 58)],
            fleg=[(46, 47), (58, 45), (68, 50), (76, 58), (74, 72), (72, 80), (80, 84), (80, 91), (60, 91), (60, 66), (56, 60), (48, 56)]))
CHAINS = dict(torso=[('pelvis', 'neck'), ('neck', 'crown'), ('t0', 't1'), ('t1', 't2'), ('t2', 't3'), ('p0', 'p1'), ('p1', 'p2'), ('t0', 'lin')],
              narm=[('nsh', 'nel'), ('nel', 'nwr'), ('nwr', 'nfi')], farm=[('fsh', 'fel'), ('fel', 'fwr'), ('fwr', 'ffi')],
              nleg=[('nhip', 'nkn'), ('nkn', 'nan'), ('nan', 'ntoe')], fleg=[('fhip', 'fkn'), ('fkn', 'fan'), ('fan', 'ftoe')])
ORDER = ['farm', 'torso', 'fleg', 'nleg', 'narm']

PAL, D = [], {}
for d, f in FILES.items():
    a = np.array(Image.open(f).convert('RGBA'))
    for q in map(tuple, a[a[..., 3] > 0][:, :3].tolist()):
        if q not in PAL:
            PAL.append(q)
PAL.sort(key=lambda q: (sum(q), q))
IX = {q: i + 1 for i, q in enumerate(PAL)}
hexi = lambda h: IX[tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))]
LINE, DARK, FOLD, MID, TRIM, SKLINE, SKMID = (hexi(h) for h in ('12111f', '1a1d2f', '21263a', '363c4f', '5a6880', '824541', '9f5a51'))
SKLIGHT = hexi('d48971')
SHIRT, SHIRTSH = hexi('c3c8ce'), hexi('959fb4')
RGB = np.array([(0, 0, 0)] + PAL, np.uint8)
WARM = np.array([False] + [q[0] > q[2] + 12 and sum(q) < 700 for q in PAL])       # skin colours
PALE = np.array([False] + [min(q) > 140 and not (q[0] > q[2] + 30) for q in PAL])  # shirt colours


def poly(pts, w, h):
    y, x = np.mgrid[0:h, 0:w] + .5
    m = np.zeros((h, w), bool)
    for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]):
        if y0 != y1:
            m ^= ((y0 > y) != (y1 > y)) & (x < (x1 - x0) * (y - y0) / (y1 - y0) + x0)
    return m


for d, f in FILES.items():
    a = np.array(Image.open(f).convert('RGBA'))
    h, w = a.shape[:2]
    ix = np.zeros((h, w), int)
    for y, x in np.argwhere(a[..., 3] > 0):
        ix[y, x] = IX[tuple(a[y, x, :3].tolist())]
    J = {n: np.array(p, float) for n, p in zip(NAMES, JOINTS[d])}
    parts, used = {}, np.zeros((h, w), bool)
    for n in ('narm', 'nleg', 'fleg', 'farm'):
        m = poly(LIMBS[d][n], w, h) & (ix > 0) & ~used
        used |= m
        parts[n] = np.where(m, ix, 0)
    body = np.where(used, 0, ix)
    # cloth painted under the limb roots, so a swinging limb never opens a gap in the coat
    yy, xx = np.mgrid[0:h, 0:w]
    for root, r in (('nsh', 9), ('fsh', 6), ('nhip', 9), ('fhip', 8)):
        near = (np.hypot(xx - J[root][0], yy - J[root][1]) < r) & used & (body == 0)
        body[near] = FOLD if 'sh' in root else DARK
    if d in ('K3', 'G'):
        hid = (parts['narm'] > 0) & (body == 0)
        body[hid & poly([(37, 14), (62, 18), (62, 46), (36, 46)] if d == 'K3' else [(50, 24), (70, 24), (70, 48), (50, 48)], w, h)] = MID
        s = poly([(50, 30), (60, 30), (56, 41), (41, 41)] if d == 'K3' else [(66, 34), (70, 34), (70, 48), (62, 48)], w, h)
        body[hid & s] = SHIRT
        body[hid & s & (xx + yy < (86 if d == 'K3' else 106))] = SHIRTSH
    parts['torso'] = body
    D[d] = dict(J=J, parts=parts, S=SCALE[d])


# ------------------------------------------------------------------ poses
VEC = dict(spine=('pelvis', 'neck'), head=('neck', 'crown'), nu=('nsh', 'nel'), nf=('nel', 'nwr'), nh=('nwr', 'nfi'), fu=('fsh', 'fel'), ff=('fel', 'fwr'), fh=('fwr', 'ffi'),
           nt=('nhip', 'nkn'), ns=('nkn', 'nan'), nb=('nan', 'ntoe'), ft=('fhip', 'fkn'), fs=('fkn', 'fan'), fb=('fan', 'ftoe'),
           t1=('t0', 't1'), t2=('t1', 't2'), t3=('t2', 't3'), p1=('p0', 'p1'), p2=('p1', 'p2'), li=('t0', 'lin'))
VECS = {d: {k: (o['J'][b] - o['J'][a]) * o['S'] for k, (a, b) in VEC.items()} for d, o in D.items()}
GROUP = dict(body=('spine', 'head'), arms=('nu', 'nf', 'nh', 'fu', 'ff', 'fh'), legs=('nt', 'ns', 'nb', 'ft', 'fs', 'fb'), coat=('t1', 't2', 't3', 'p1', 'p2', 'li'))


def rot(v, deg):
    c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg))
    return np.array([v[0] * c - v[1] * s, v[0] * s + v[1] * c])


def polar(a, b, t):
    """Swing from a to b on an arc; t may go past 0..1 to push the pose."""
    la, lb = np.hypot(*a), np.hypot(*b)
    d = (math.degrees(math.atan2(b[1], b[0]) - math.atan2(a[1], a[0])) + 180) % 360 - 180
    return rot(a / la, d * t) * max(4, la + (lb - la) * min(max(t, 0), 1))


def mix(group, spec):
    a, b, t = spec
    out = {}
    for k in GROUP[group]:
        if k in ('nh', 'fh'):                       # hands follow their forearm
            p = 'nf' if k == 'nh' else 'ff'
            ang = lambda v: math.degrees(math.atan2(v[1], v[0]))
            ra, rb = ((ang(VECS[q][k]) - ang(VECS[q][p]) + 180) % 360 - 180 for q in (a, b))
            u = min(max(t, 0), 1)
            n = np.hypot(*VECS[a][k]) * (1 - u) + np.hypot(*VECS[b][k]) * u
            out[k] = rot(np.array([n, 0]), ang(out[p]) + ra + (rb - ra) * u)
        else:
            out[k] = polar(VECS[a][k], VECS[b][k], t)
    return out


TOE = dict(n=np.array([69., 229.]), f=np.array([128., 228.]))       # guard footprints in the cell


def knee(h, a, l1, l2):
    v = a - h
    d = np.hypot(*v)
    u = v / d
    perp = np.array([u[1], -u[0]])                  # knees always travel forward, screen right
    if d >= (l1 + l2) * .99:
        return h + v * l1 / (l1 + l2) + perp * 1.5
    x = min(max((l1 * l1 - l2 * l2 + d * d) / (2 * d), -l1), l1)
    return h + u * x + perp * math.sqrt(max(l1 * l1 - x * x, 0))


def pose(c):
    v = {}
    for g in GROUP:
        v.update(mix(g, c[g]))
    v['spine'] = rot(v['spine'], c.get('lean', 0)) * c.get('spine', 1)
    v['head'] = rot(v['head'], c.get('nod', 0))
    for k, s in (('nu', 1), ('nf', 1), ('nh', 1)):
        v[k] = rot(v[k], c.get('near', (0, 0))[0 if k == 'nu' else 1])
    for k in ('fu', 'ff', 'fh'):
        v[k] = rot(v[k], -c.get('far', (0, 0))[0 if k == 'fu' else 1])
    a = c.get('tail', (0, 0, 0))                    # degrees of lift, root to tip; negative drags down
    for k, q in zip(('t1', 't2', 't3'), a):
        v[k] = rot(v[k], q)
    v['li'] = rot(v['li'], a[0] * .8 + a[1] * .2) * c.get('lin', 1)
    b = c.get('panel', (0, 0))
    v['p1'], v['p2'] = rot(v['p1'], -b[0]), rot(v['p2'], -b[1])
    P = dict(pelvis=np.array([c['x'], c['y']], float))
    P['neck'] = P['pelvis'] + v['spine']
    P['crown'] = P['neck'] + v['head']
    o = D[c['up']]
    root = lambda j: bone(o['J'][j][None], o['J']['pelvis'], o['J']['neck'], P['pelvis'], P['neck'], o['S'])[0]
    for j in ('nsh', 'fsh', 't0', 'p0'):
        P[j] = root(j)
    for s in 'nf':
        P[s + 'el'] = P[s + 'sh'] + v[s + 'u']
        P[s + 'wr'] = P[s + 'el'] + v[s + 'f']
        P[s + 'fi'] = P[s + 'wr'] + v[s + 'h']
        q = D[c['leg']]
        P[s + 'hip'] = P['pelvis'] + (q['J'][s + 'hip'] - q['J']['pelvis']) * q['S']
        if c.get('plant'):
            lift = c['plant'] if isinstance(c['plant'], dict) else {}
            dx, dy, turn = lift.get(s, (0, 0, 0))
            P[s + 'toe'] = TOE[s] + (dx, dy)
            P[s + 'an'] = P[s + 'toe'] - rot(q['J'][s + 'toe'] - q['J'][s + 'an'], turn)
            P[s + 'kn'] = knee(P[s + 'hip'], P[s + 'an'], np.hypot(*v[s + 't']), np.hypot(*v[s + 's']))
        else:
            P[s + 'kn'] = P[s + 'hip'] + v[s + 't']
            P[s + 'an'] = P[s + 'kn'] + v[s + 's']
            P[s + 'toe'] = P[s + 'an'] + v[s + 'b']
    P['t1'] = P['t0'] + v['t1']
    P['t2'] = P['t1'] + v['t2']
    P['t3'] = P['t2'] + v['t3']
    P['p1'] = P['p0'] + v['p1']
    P['p2'] = P['p1'] + v['p2']
    P['lin'] = P['t0'] + v['li']
    return P


# ------------------------------------------------------------------ drawing on the native grid
def bone(q, a, b, A, B, wide):
    u, U = b - a, B - A
    l, L = np.hypot(*u), max(np.hypot(*U), 1e-3)
    u, U = u / l, U / L
    r = q - a
    s, t = r @ u, r @ np.array([-u[1], u[0]])
    over = np.where(s > l, s - l, np.where(s < 0, s, 0))               # past the ends keep natural size
    s = np.clip(s, 0, l) * L / l + over * wide
    return A + s[:, None] * U + (t * wide)[:, None] * np.array([-U[1], U[0]])


def segd(q, a, b):
    v = b - a
    t = np.clip((q - a) @ v / (v @ v), 0, 1)
    return np.hypot(*(q - a - t[:, None] * v).T)


SS = 6


def splat(part, d, P, wide=1., sx=1., sy=1., planted=False, only=None):
    o = D[d]
    src = o['parts'][part]
    ys, xs = np.nonzero(src)
    g = (np.arange(SS) + .5) / SS
    q = np.stack([(xs[:, None, None] + g[None, None, :] + 0 * g[None, :, None]).ravel(), (ys[:, None, None] + g[None, :, None] + 0 * g[None, None, :]).ravel()], 1) - .5
    col = np.repeat(src[ys, xs], SS * SS)
    segs, J = CHAINS[part], o['J']
    W = np.stack([1 / (segd(q, J[a], J[b]) + 1) ** 4 for a, b in segs])
    if 'leg' in part:                               # boots stay rigid below the ankle
        k = np.clip((q[:, 1] - J[segs[2][0]][1] + 5) / 6, 0, 1)
        W[:2] *= (1 - k) / W[:2].sum(0)
        W[2] = k
    W /= W.sum(0)
    if only is not None:                            # just the forearm (1) or hand (2), for sweeps
        keep = W.argmax(0) == only
        q, col, W = q[keep], col[keep], W[:, keep]
    to = np.zeros_like(q)
    for w, (a, b) in zip(W, segs):
        wd = o['S'] * wide
        if 'leg' in part and b.endswith('toe') and planted:
            wd = 1.
        to += w[:, None] * bone(q, J[a], J[b], P[a], P[b], wd)
    if sx != 1 or sy != 1:
        to = P['pelvis'] + (to - P['pelvis']) * (sx, sy)
    to += .5
    out = np.zeros((CH, CW), int)
    X, Y = np.floor(to[:, 0] * 3).astype(int), np.floor(to[:, 1] * 3).astype(int)
    ok = (X >= 0) & (X < CW * 3) & (Y >= 0) & (Y < CH * 3)
    global CLIPPED
    CLIPPED += int((~ok).sum())
    X, Y, col = X[ok], Y[ok], col[ok]
    occ = np.zeros((CH * 3, CW * 3), bool)
    occ[Y, X] = True
    cover = occ.reshape(CH, 3, CW, 3).sum((1, 3))
    n = len(PAL) + 1
    vote = np.bincount((Y // 3 * CW + X // 3) * n + col, weights=np.where((col == LINE) | (col == TRIM), 1.35, 1.), minlength=CH * CW * n).reshape(CH, CW, n)
    m = cover >= 5
    out[m] = vote[m].argmax(-1)
    return out


def sweep(o, c, sx, sy):
    """Tapered smear of forearm and hand along the arc they really travelled since the previous cell."""
    a, b, t1 = c['arms']
    for part, t0 in c['sweep'].items():
        n = 9
        for only, near, far in ((1, FOLD, DARK), (2, SKLIGHT, SKMID)):
            for i in range(n):
                u = (i + .5) / n
                q = pose({**c, 'arms': (a, b, t0 + (t1 - t0) * u)})
                m = splat(part, c['up'], q, .2 + .75 * u, sx, sy, only=only) > 0
                o[m] = near if u > .5 else far


def blobs(m):
    s, out = m.copy(), []
    for y, x in np.argwhere(m):
        if s[y, x]:
            st, got = [(y, x)], []
            s[y, x] = False
            while st:
                v, u = st.pop()
                got.append((v, u))
                for a, b in ((v + 1, u), (v - 1, u), (v, u + 1), (v, u - 1)):
                    if 0 <= a < m.shape[0] and 0 <= b < m.shape[1] and s[a, b]:
                        s[a, b] = False
                        st.append((a, b))
            out.append(got)
    return sorted(out, key=len, reverse=True)


def clean(o):
    for b in blobs(o == 0)[1:]:                     # close small cracks inside the figure
        if len(b) < 40:
            for y, x in b:
                o[y, x] = LINE
    for b in blobs(o > 0)[1:]:
        for y, x in b:
            o[y, x] = 0
    for _ in range(2):                              # trim one-pixel hairs, fill one-pixel nicks
        p = np.pad(o > 0, 1).astype(int)
        n = p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]
        o[(o > 0) & (n <= 1)] = 0
        o[(o == 0) & (n >= 3)] = LINE
    lone = (o == LINE) | (o == DARK)                # dark specks inside a skin smear
    w = np.pad(WARM[o], 1).astype(int)
    o[lone & (w[:-2, 1:-1] + w[2:, 1:-1] + w[1:-1, :-2] + w[1:-1, 2:] == 4)] = SKMID
    p = np.pad(o > 0, 1)
    edge = (o > 0) & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:])
    o[edge & ~WARM[o] & ~PALE[o]] = LINE
    return o


def draw(c):
    P = pose(c)
    sx, sy = c.get('sx', 1), c.get('sy', 1)
    o = np.zeros((CH, CW), int)

    def lay(ix):
        o[ix > 0] = ix[ix > 0]
    for part in ORDER:
        if part in c.get('sweep', {}):
            sweep(o, {**c, 'sweep': {part: c['sweep'][part]}}, sx, sy)
        d = c['leg'] if 'leg' in part else c['up']
        lay(splat(part, d, P, c.get('wide', 1.), sx, sy, bool(c.get('plant'))))
    o = clean(o)
    return o


# ------------------------------------------------------------------ the action
# x,y pelvis in the cell | up/leg which drawing supplies upper body and legs | body/arms/legs/coat (from, to, amount)
# tail/panel degrees of lift | near/far extra arm swing (upper, fore) | plant soles pinned to the guard footprints
def C(name, ticks, x, y, up, leg, body, arms=None, legs=None, coat=None, **k):
    return dict(name=name, ticks=ticks, x=x, y=y, up=up, leg=leg, body=body, arms=arms or body, legs=legs or body, coat=coat or body, **k)


exec(open('jump_cells.py', encoding='utf-8').read())


def main():
    global CLIPPED
    CLIPPED = 0
    guard = np.zeros((CH, CW), int)
    g = np.array(Image.open('guard.png').convert('RGBA'))
    for y, x in np.argwhere(g[..., 3] > 0):
        guard[y + 108, x + 32] = IX[tuple(g[y, x, :3].tolist())]
    cells = [guard if c.get('raw') else draw(c) for c in CELLS]
    rows = -(-len(cells) // COLS)
    atlas = np.zeros((rows * CH, COLS * CW), int)
    for i, o in enumerate(cells):
        atlas[i // COLS * CH:(i // COLS + 1) * CH, i % COLS * CW:(i % COLS + 1) * CW] = o
    rgba = np.dstack([RGB[atlas], np.where(atlas > 0, 255, 0).astype(np.uint8)])
    Image.fromarray(rgba, 'RGBA').save('jump.png')
    meta = dict(cell=[CW, CH], columns=COLS, floor=FLOOR, hz=120, frames=[dict(name=c['name'], ticks=c['ticks']) for c in CELLS])
    open('jump.json', 'w', encoding='ascii').write('{"cell":[%d,%d],"columns":%d,"floor":%d,"hz":120,"frames":[\n' % (CW, CH, COLS, FLOOR) + ',\n'.join(json.dumps(f) for f in meta['frames']) + '\n]}\n')
    html = PREVIEW.replace('__META__', json.dumps(meta))
    open('preview.html', 'w', encoding='ascii').write(html)
    print(len(cells), 'cells', atlas.shape[::-1], 'ticks', sum(c['ticks'] for c in CELLS), 'clipped samples', CLIPPED)
    for i, (c, o) in enumerate(zip(CELLS, cells)):
        ys, xs = np.nonzero(o)
        print('%2d %-14s t%-2d x%3d-%3d y%3d-%3d lift %3d  parts %d' % (i, c['name'], c['ticks'], xs.min(), xs.max(), ys.min(), ys.max(), FLOOR - ys.max(), len(blobs(o > 0))))


PREVIEW = '''<!doctype html><meta charset="utf-8"><title>Jump preview</title>
<style>body{margin:0;background:#6b7380;color:#e9ecf0;font:14px sans-serif;text-align:center}canvas{image-rendering:pixelated;background:linear-gradient(#7b8491 0 90.6%,#59616d 90.6%);display:block;margin:8px auto}button{margin:4px}</style>
<canvas id="c" width="192" height="256" style="width:576px;height:768px"></canvas>
<button id="p">Play / pause (space)</button><button id="s">Speed</button><button id="b">Previous</button><button id="n">Next</button> <span id="i"></span>
<script>
var M=__META__,a=new Image(),c=document.getElementById('c').getContext('2d'),f=0,t=0,run=true,sp=[1,.5,.25],k=0,last=0;
function show(){var w=M.cell[0],h=M.cell[1];c.clearRect(0,0,w,h);c.drawImage(a,(f%M.columns)*w,Math.floor(f/M.columns)*h,w,h,0,0,w,h);document.getElementById('i').textContent=f+' '+M.frames[f].name+' '+M.frames[f].ticks+' ticks, '+sp[k]+'x'}
function step(d){run=false;f=(f+d+M.frames.length)%M.frames.length;t=0;show()}
function loop(n){var d=Math.min(n-last,100);last=n;if(run){t+=d*M.hz/1000*sp[k];while(t>=M.frames[f].ticks){t-=M.frames[f].ticks;f=(f+1)%M.frames.length}show()}requestAnimationFrame(loop)}
document.getElementById('p').onclick=function(){run=!run};document.getElementById('s').onclick=function(){k=(k+1)%3;show()};
document.getElementById('b').onclick=function(){step(-1)};document.getElementById('n').onclick=function(){step(1)};
onkeydown=function(e){if(e.key==' '){run=!run;e.preventDefault()}if(e.key=='ArrowLeft')step(-1);if(e.key=='ArrowRight')step(1)};
a.onload=function(){requestAnimationFrame(loop)};a.src='jump.png';
</script>
'''
if __name__ == '__main__':
    main()
