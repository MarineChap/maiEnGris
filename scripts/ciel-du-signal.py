"""Calcule le ciel vu du côté Taluyers vers le Signal de Saint-André (ouest), dans la nuit du 23 mai 2027.
Usage : python3 scripts/ciel-du-signal.py stars.6.json constellations.lines.json starnames.json [heure] [fichier]
Planètes : NASA JPL Horizons, vues de Taluyers.
Données : d3-celestial (Olaf Frohn, licence BSD)."""
import json, math, sys, datetime as dt
LAT, LON = math.radians(45.6382), 4.5932
W, H = 1200, 640
HEURE = float(sys.argv[4]) if len(sys.argv) > 4 else 23.5  # 25.5 = 1 h 30 du matin ; heure d'été française
t = dt.datetime(2027, 5, 23) + dt.timedelta(hours=HEURE - 2)  # UTC
jours = (t - dt.datetime(2000, 1, 1, 12)).total_seconds() / 86400
LST = math.radians((280.46061837 + 360.98564736629 * jours + LON) % 360)
ALT0, K = math.radians(33), 372  # centre de la vue et échelle

def horizon(ra, dec):
    ha, dec = LST - math.radians(ra), math.radians(dec)
    alt = math.asin(math.sin(dec) * math.sin(LAT) + math.cos(dec) * math.cos(LAT) * math.cos(ha))
    az = math.atan2(-math.cos(dec) * math.sin(ha), math.sin(dec) * math.cos(LAT) - math.cos(dec) * math.sin(LAT) * math.cos(ha))
    return alt, az

def ecran(ra, dec): return place(*horizon(ra, dec))

def place(alt, az):
    if alt < 0: return None
    a = az - 1.5 * math.pi  # 0 = ouest ; positif = nord, à droite
    c = math.sin(ALT0) * math.sin(alt) + math.cos(ALT0) * math.cos(alt) * math.cos(a)
    if c < -0.3: return None
    k = 2 * K / (1 + c)
    x = W / 2 + k * math.cos(alt) * math.sin(a) * 0.98
    y = 322 - k * (math.cos(ALT0) * math.sin(alt) - math.sin(ALT0) * math.cos(alt) * math.cos(a))
    return (round(x, 1), round(y, 1))

# Azimut et hauteur en degrés, le 23 mai 2027 à 23 h 30 puis à 1 h 30 (JPL Horizons)
PLANETES = {23.5: {'Jupiter': (264.53, 27.77), 'Mars': (249.66, 34.13)}, 25.5: {'Jupiter': (285.68, 6.94), 'Mars': (272.79, 13.47)}}
planetes = [[*place(math.radians(h), math.radians(az)), n] for n, (az, h) in PLANETES[HEURE].items()]

stars, lines, names = (json.load(open(p)) for p in sys.argv[1:4])
S = []
for f in stars['features']:
    p = ecran(*f['geometry']['coordinates'])
    if p and 0 < p[0] < W and 0 < p[1] < 560: S.append((f['properties']['mag'], p, names.get(str(f['id']), {}).get('name', '')))
S.sort()
grandes = []
for m, (x, y), n in S:
    if not (28 < x < W - 28 and 30 < y < 442) or (abs(x - 596) < 125 and y > 390): continue
    if any(math.hypot(x - p[0], y - p[1]) < 40 for p in planetes): continue
    if all(math.hypot(x - g[0], y - g[1]) > 44 for g in grandes): grandes.append([x, y, m, n])
    if len(grandes) == 49: break
pris = {(g[0], g[1]) for g in grandes}
fond = [[x, y, m] for m, (x, y), n in S if m < 5.4 and (x, y) not in pris]
L = []
for f in lines['features']:
    for seg in f['geometry']['coordinates']:
        for a, b in zip(seg, seg[1:]):
            p, q = ecran(*a), ecran(*b)
            if p and q and math.dist(p, q) < 260 and any(0 < r[0] < W and 0 < r[1] < 560 for r in (p, q)): L.append([*p, *q])
json.dump({'grandes': grandes, 'fond': fond, 'lignes': L, 'planetes': planetes}, open(sys.argv[5] if len(sys.argv) > 5 else 'src/edition2027/ciel.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(grandes), 'étoiles principales,', len(fond), 'en fond,', len(L), 'traits ;', [(g[3], g[2]) for g in grandes[:14]], 'dernière mag', grandes[-1][2])
