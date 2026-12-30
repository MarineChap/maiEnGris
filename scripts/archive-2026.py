"""Prépare les messages de 2026 pour l'aperçu, à partir de la sauvegarde locale.

Usage : python3 scripts/archive-2026.py <dossier de sauvegarde>
Le résultat va dans src/edition2027/archive-2026.local/, ignoré par Git : il ne part jamais sur GitHub.
Les photos sont réduites et perdent leurs données cachées (position GPS, date, appareil).
"""
import json, pathlib, subprocess, sys

source = pathlib.Path(sys.argv[1])
out = pathlib.Path(__file__).resolve().parent.parent / 'src/edition2027/archive-2026.local'
out.mkdir(exist_ok=True)
rows = []
for c in sorted(json.loads((source / 'contributions.json').read_text()), key=lambda c: c['created_at']):
    photo = None
    if c['photo_url']:
        original = source / 'photos' / c['photo_url'].rsplit('/', 1)[-1]
        photo = original.stem + '.jpg'
        subprocess.run(['magick', str(original), '-auto-orient', '-strip', '-resize', '1000x1000>', '-quality', '80', str(out / photo)], check=True)
    rows.append({'id': c['id'], 'date': c['created_at'][:10], 'prenom': (c['prenom'] or '').strip() or 'Anonyme',
                 'km': float(c['km']), 'message': (c['message'] or '').strip(), 'photo': photo})
(out / 'messages.json').write_text(json.dumps(rows, ensure_ascii=False, indent=1))
print(len(rows), 'participations,', sum(1 for r in rows if r['photo']), 'photos')
