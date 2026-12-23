# The acting. Loaded by jump_source.py. One line of intent per cell; 120 ticks per second.
# Guard pelvis is (98,174). Smaller y is higher.
G, K0, K1, K2, K3 = 'G', 'K0', 'K1', 'K2', 'K3'
CELLS = [
    dict(name='guard', ticks=10, raw=1),

    # --- gather: weight drops first, hands and coat arrive late, then a short loaded hold
    C('sink', 2, 98, 181, G, G, (G, K0, .35), arms=(G, K0, .12), coat=(G, G, 0), plant=1, tail=(8, 14, 20), panel=(6, 10)),
    C('drop', 2, 97, 189, K0, K0, (G, K0, .8), arms=(G, K0, .62), coat=(K0, K0, 0), plant=1, tail=(14, 24, 34), panel=(10, 20), sweep=dict(narm=.44)),
    C('crouch', 3, 96, 195, K0, K0, (K0, K0, 0), arms=(G, K0, 1.0), plant=1, tail=(12, 22, 34), panel=(6, 14), nod=3),
    C('coil', 5, 95, 199, K0, K0, (K0, K0, 0), arms=(G, K0, 1.12), plant=1, tail=(2, 6, 12), lean=5, nod=6, spine=.94, near=(10, 8)),
    C('loaded', 4, 95, 200, K0, K0, (K0, K0, 0), arms=(G, K0, 1.16), plant=1, tail=(-4, -4, -4), lean=7, nod=8, spine=.92, near=(15, 12)),

    # --- explosion: hips fire, arms whip through, legs become one long line
    C('fire', 2, 97, 180, K0, G, (K0, K1, .45), arms=(K0, K1, .4), legs=(G, G, 0), coat=(K0, K0, 0), plant=1, spine=1.14, tail=(-10, -16, -24), panel=(-6, -10), sweep=dict(narm=-.1, farm=-.05)),
    C('push', 2, 98, 162, K1, K1, (K1, K1, 0), arms=(K0, K1, .84), plant=dict(n=(3, 1, 0), f=(-19, 1, 0)), spine=1.2, wide=.94, tail=(-16, -20, -16), panel=(-4, -6), sweep=dict(narm=.42, farm=.42)),
    C('launch', 2, 98, 144, K1, K1, (K1, K1, 0), arms=(K0, K1, 1.02), sx=.86, sy=1.28, tail=(-22, -24, -14), panel=(-7, -4)),
    C('rise a', 2, 98, 136, K1, K1, (K1, K1, 0), arms=(K0, K1, 1.07), sx=.9, sy=1.2, tail=(-21, -21, -10), panel=(-5, -2)),
    C('rise b', 2, 98, 127, K1, K1, (K1, K1, 0), arms=(K0, K1, 1.04), sx=.95, sy=1.10, tail=(-17, -16, -6), panel=(-3, 0)),
    C('rise c', 2, 98, 118, K1, K1, (K1, K2, .08), arms=(K1, K2, .1), legs=(K1, K2, .12), coat=(K1, K1, 0), sx=.98, sy=1.05, tail=(-12, -10, 0), panel=(0, 4)),
    C('ease', 3, 98, 110, K1, K1, (K1, K2, .25), arms=(K1, K2, .32), legs=(K1, K2, .34), coat=(K1, K1, 0), tail=(-4, 0, 8), panel=(8, 12)),

    # --- apex: weight disappears, knee tucks, hem and hands float past the body
    C('open', 3, 98, 103, K2, K2, (K1, K2, .6), arms=(K1, K2, .62), legs=(K1, K2, .68), coat=(K2, K2, 0), tail=(-6, -4, -6), panel=(-26, -20)),
    C('tuck', 4, 98, 98, K2, K2, (K1, K2, .9), arms=(K1, K2, .86), legs=(K1, K2, .95), coat=(K2, K2, 0), tail=(2, 4, 4), panel=(-10, -8)),
    C('float a', 4, 98, 95, K2, K2, (K2, K2, 0), arms=(K1, K2, 1.0), legs=(K1, K2, 1.08), tail=(10, 14, 18), panel=(2, 8)),
    C('float b', 5, 98, 94, K2, K2, (K2, K2, 0), arms=(K1, K2, .97), legs=(K1, K2, 1.13), tail=(18, 26, 36), panel=(10, 22), near=(4, 6), far=(4, 6)),
    C('float c', 4, 98, 95, K2, K2, (K2, K2, 0), arms=(K1, K2, .9), legs=(K1, K2, 1.08), tail=(25, 38, 54), panel=(18, 36), near=(10, 12), far=(10, 10)),

    # --- fall: legs reach, everything loose is left above
    C('tip', 3, 98, 99, K2, K2, (K2, K2, 0), arms=(K1, K2, .82), legs=(K1, K2, .95), tail=(31, 48, 70), panel=(25, 50), near=(16, 16), far=(16, 14)),
    C('fall a', 2, 98, 106, K2, K2, (K2, K2, 0), arms=(K1, K2, .78), legs=(K1, K2, .8), tail=(42, 64, 90), panel=(34, 58), near=(24, 16), far=(20, 16)),
    C('fall b', 2, 98, 115, K2, G, (K2, K2, 0), arms=(K1, K2, .74), legs=(K2, G, .5), sx=.97, sy=1.06, lean=-2, tail=(50, 76, 104), panel=(37, 58), near=(31, 17), far=(23, 20)),
    C('fall c', 2, 98, 126, K2, G, (K2, K2, 0), arms=(K1, K2, .7), legs=(K2, G, .78), sx=.93, sy=1.13, lean=-3, tail=(57, 86, 116), panel=(38, 58), near=(37, 18), far=(25, 22)),
    C('reach', 2, 98, 138, K2, G, (K2, K2, 0), arms=(K1, K2, 0.66), legs=(K2, G, .95), sx=.89, sy=1.2, lean=-3, tail=(62, 94, 126), panel=(39, 58), near=(42, 18), far=(27, 24)),
    C('reach low', 2, 98, 152, K2, G, (K2, K2, 0), arms=(K1, K2, 0.64), legs=(K2, G, 1.0), sx=.88, sy=1.2, lean=-2, tail=(65, 98, 130), panel=(40, 58), near=(45, 19), far=(28, 25)),

    # --- hit: soles stop dead, body keeps going, coat and arms slam through late
    C('contact', 2, 98, 170, K2, G, (K2, K2, 0), arms=(K1, K2, 0.7), legs=(G, G, 0), plant=1, spine=1.08, tail=(64, 97, 130), panel=(38, 56), near=(40, 20), far=(28, 24)),
    C('crash', 2, 97, 189, K3, K3, (K3, K3, 0), arms=(K2, K3, .5), plant=1, tail=(52, 78, 106), panel=(44, 74), spine=1.02, nod=4, sweep=dict(narm=.27)),
    C('impact', 5, 96, 203, K3, K3, (K3, K3, 0), arms=(K2, K3, 1.0), plant=1, lean=11, nod=10, spine=.9, wide=1.05, tail=(34, 50, 66), panel=(28, 42), near=(4, 22), far=(-4, -10)),
    C('absorb', 4, 95, 204, K3, K3, (K3, K3, 0), arms=(K2, K3, 1.0), plant=1, lean=13, nod=12, spine=.88, wide=1.05, tail=(10, 12, 12), panel=(8, 8), near=(8, 30), far=(-10, -18)),
    C('coat slam', 4, 95, 201, K3, K3, (K3, K3, 0), arms=(K2, K3, 1.0), plant=1, lean=10, nod=9, spine=.92, tail=(-10, -18, -28), panel=(-10, -16), near=(6, 24), far=(-8, -14)),

    # --- recover: legs push back up, hands find the guard, hem swings through and dies out
    C('gather up', 4, 96, 193, K3, K3, (K3, K3, 0), arms=(K3, G, .1), plant=1, lean=4, nod=4, tail=(-12, -20, -26), panel=(-8, -12), near=(3, 12), far=(-3, -5)),
    C('press up', 4, 97, 185, K3, K3, (K3, G, .35), arms=(K3, G, .42), coat=(K3, K3, 0), plant=1, tail=(-6, -10, -12), panel=(-10, -22)),
    C('return', 4, 98, 177, G, G, (K3, G, .75), arms=(K3, G, .76), coat=(G, G, 0), plant=1, tail=(-6, -4, 4), panel=(-2, -2)),
    C('overshoot', 5, 98, 172, G, G, (G, G, 0), arms=(K3, G, 1.06), plant=1, lean=-1.5, tail=(6, 10, 16), panel=(3, 5)),
    C('settle a', 5, 98, 173, G, G, (G, G, 0), arms=(K3, G, 1.02), plant=1, tail=(5, 9, 12), panel=(2, 3)),
    C('settle b', 6, 98, 174, G, G, (G, G, 0), plant=1, tail=(-2, -3, -5)),
    dict(name='guard end', ticks=12, raw=1),
]
