#!/usr/bin/env python3
"""
PROJECTE: compas (Step Quiz, vanilla JS)
FITXER: tests/docs_vs_codi.py
ROL: Que el README diu el mateix que el codi:
  - les rutes entre `cometes` del README existeixen;
  - la taula de reptes té E1–E12 amb els noms de js/ui/textos.js, en l'ordre
    de js/motor/reptes.js, i les eines que obre cada repte;
  - les claus de localStorage són les de js/ui/app.js;
  - els nombres que cita (4 posicions de prova, 100 posicions als tests)
    són els del codi.
ÚS: python3 tests/docs_vs_codi.py   (només biblioteca estàndard)
"""
import pathlib
import re
import sys

ARREL = pathlib.Path(__file__).resolve().parent.parent
llegeix = lambda rel: (ARREL / rel).read_text(encoding='utf-8')
errors = []


def comprova(cond, msg):
    if not cond:
        errors.append(msg)


readme = llegeix('README.md')

# 1. Rutes citades
for ruta in re.findall(r'`([^`\s]+\.(?:js|css|html|py|yml|md))(?:\?[^`]*)?`', readme):
    rel = ruta.split('?')[0]
    if rel.startswith('.github/'):
        continue
    comprova((ARREL / rel).exists(), f'README.md cita `{rel}`, que no existeix')

# 2. Reptes
textos = llegeix('js/ui/textos.js')
reptes = llegeix('js/motor/reptes.js')
ordre = re.findall(r"^\s{12}id: '(E\d+)',", reptes, re.M)
comprova(len(ordre) == 12, f'js/motor/reptes.js hauria de tenir 12 reptes, en té {len(ordre)}')
noms = dict(re.findall(r"^\s{12}(E\d+): \{\n\s+nom: '([^']+)'", textos, re.M))
files = re.findall(r'^\| (E\d+) · ([^|]+?) \|', readme, re.M)
comprova([f for f, _ in files] == ordre, f'README.md: la taula de reptes no va en l’ordre {ordre}')
for f, nom in files:
    nom_codi = noms.get(f, '').replace('’', "'")
    comprova(nom.replace('’', "'") == nom_codi, f'README.md: {f} es diu «{nom_codi}» a js/ui/textos.js, no «{nom}»')
NOM_EINA = {'mediatriu': 'Mediatriu', 'mig': 'Punt mig', 'perpendicular': 'Perpendicular',
            'bisectriu': 'Bisectriu', 'parallela': 'Paral·lela'}
for bloc in re.split(r"\n\s{8}\{\n", reptes)[1:]:
    m = re.search(r"id: '(E\d+)'", bloc)
    o = re.search(r"obre: \[([^\]]*)\]", bloc)
    if not (m and o):
        continue
    eines = re.findall(r"'([a-z]+)'", o.group(1))
    fila = re.search(rf'^\| {m.group(1)} · [^\n]*', readme, re.M)
    for e in eines:
        comprova(fila and NOM_EINA[e] in fila.group(0).split('|')[-2],
                 f'README.md: la fila de {m.group(1)} ha de dir que obre «{NOM_EINA[e]}»')

# 3. Claus de localStorage
app = llegeix('js/ui/app.js')
for clau in re.findall(r"'(compas:v1:[a-z]+)'", app):
    comprova(f'`{clau}`' in readme, f'README.md no cita la clau `{clau}` de js/ui/app.js')

# 4. Nombres
proves = re.search(r'var PROVES = (\d+);', llegeix('js/motor/verifica.js')).group(1)
comprova(f'{proves} posicions' in readme, f'README.md: Verifica prova {proves} posicions (js/motor/verifica.js)')
comprova('k < 100' in llegeix('tests/reptes.test.js') and '100 posicions' in readme,
         'README.md i tests/reptes.test.js: 100 posicions a l’atzar')

if errors:
    print(f'✗ compas: {len(errors)} discrepàncies entre la documentació i el codi:')
    for e in errors:
        print('  - ' + e)
    sys.exit(1)
print('✓ compas: la documentació quadra amb el codi.')
