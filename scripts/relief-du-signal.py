"""Dessine les monts du Lyonnais vus de la plaine, côté Taluyers, en regardant vers l'ouest.
Usage : python3 scripts/relief-du-signal.py grille.json villages.json
Altitudes : IGN, RGE ALTI (Géoplateforme). Villages : geo.api.gouv.fr."""
import json, sys
g, V = json.load(open(sys.argv[1])), json.load(open(sys.argv[2]))
lats, lons, z = g['lats'], g['lons'], g['z']
N = len(lons)
X = lambda lat: (lat - lats[0]) / (lats[-1] - lats[0]) * 1200
Y = lambda lon, alt: 606 + (lon - 4.59) * 375 - 0.155 * alt  # plus c'est près, plus c'est bas
alt = lambda i, j: z[i * N + j]
couches = []
for a, b in [(4.58, 4.606), (4.606, 4.634), (4.634, 4.664), (4.664, 4.698), (4.698, 4.76)]:
    js = [j for j, l in enumerate(lons) if a <= l < b]
    ys = [min(Y(lons[j], alt(i, j)) for j in js) for i in range(len(lats))]
    couches.append([[round(X(l)), round(y, 1)] for l, y in zip(lats, ys)])
def sol(lat, lon):
    i = min(range(len(lats)), key=lambda k: abs(lats[k] - lat)); j = min(range(N), key=lambda k: abs(lons[k] - lon))
    return [round(X(lat)), round(Y(lon, alt(i, j)), 1)]
villages = [{'nom': n, 'x': sol(*v[:2])[0], 'y': sol(*v[:2])[1], 'pop': v[2]} for n, v in V.items() if v and v[1] > 4.585]
sx = round(X(45.6382)); sy = min(p[1] for p in couches[0] if abs(p[0] - sx) < 12)
json.dump({'couches': couches, 'villages': villages, 'signal': [sx, sy]}, open('src/edition2027/relief.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('Signal', sx, sy, '; plus haut du dessin', min(p[1] for c in couches for p in c)); print([(v['nom'], v['x'], v['y']) for v in villages])
