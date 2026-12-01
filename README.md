# Regle i compàs

Reptes de construccions amb **regle i compàs** per a l'ESO: l'alumne construeix la mediatriu, la bisectriu, les perpendiculars i les paral·leles, un quadrat, l'hexàgon regular, la circumferència circumscrita, les tangents i la divisió d'un segment en parts iguals. Només hi ha un regle sense marques i un compàs; cada construcció feta es converteix en una eina nova per als reptes següents.

Web: https://compas.step-quiz.net

## Com funciona

Cada repte dona uns punts i unes línies (en negre, amb lletres) i demana una construcció. Les eines bàsiques hi són sempre:

- **Punt**: un punt en un lloc buit o sobre una línia.
- **Segment** i **Recta**: per dos punts.
- **Compàs**: la circumferència de centre un punt que passa per un altre (el compàs «que es tanca», com el d'Euclides: no transporta distàncies).
- **Mou**: arrossegar els punts donats (o triar-los i moure'ls amb les fletxes) per veure si la construcció aguanta.

Quan es dibuixa una recta o una circumferència, **els punts de tall amb totes les línies anteriors surten sols** (punts grisos petits). Així cada pas es pot fer tocant punts que ja hi són, i tot es pot fer amb el teclat: Tab per anar d'un punt a l'altre, Enter per triar-lo, Esc per deixar l'eina a mitges.

**Desfés** treu l'últim pas; **Torna a començar** (dos clics) deixa només els donats; **Pista** dona una frase d'ajuda.

| Repte | Què construeix | Eines fetes que hi pot fer servir | Obre |
|---|---|---|---|
| E1 · Triangle equilàter | El tercer vèrtex del triangle equilàter de costat AB | — | — |
| E2 · Mediatriu i punt mig | La mediatriu de AB (i el punt mig, on talla AB) | — | Mediatriu, Punt mig |
| E3 · Perpendicular per un punt de la recta | La perpendicular a AB per P, que és a la recta | Mediatriu, Punt mig | — |
| E4 · Perpendicular des d'un punt de fora | La perpendicular a AB per P, que és fora de la recta | Mediatriu, Punt mig | Perpendicular |
| E5 · Bisectriu | La bisectriu de l'angle AOB | Mediatriu, Punt mig, Perpendicular | Bisectriu |
| E6 · Paral·lela | La paral·lela a AB per P | Mediatriu, Punt mig, Perpendicular, Bisectriu | Paral·lela |
| E7 · Quadrat | Els dos vèrtexs que falten del quadrat de costat AB | totes | — |
| E8 · Hexàgon regular | Els altres cinc vèrtexs de l'hexàgon inscrit amb un vèrtex a A | cap: només regle i compàs | — |
| E9 · Circumferència circumscrita | La circumferència que passa per A, B i C | totes | — |
| E10 · Tangent en un punt | La tangent a la circumferència en el punt A | totes | — |
| E11 · Tangent des d'un punt de fora | Una tangent a la circumferència que passa per P | totes | — |
| E12 · Tres parts iguals | Els dos punts que divideixen AB en tres parts iguals (Tales) | totes | — |

E1 és obert des del principi i cada repte fet obre el següent. Un repte mai no es resol amb l'eina que ensenya.

**El veredicte.** Quan la construcció fa el que demana el repte, surt «Fet!», la frase que diu per què, i el que fa l'objectiu es marca en verd; mai punts, comptes de passos ni toleràncies. Per decidir-ho, `js/motor/verifica.js` mira la construcció tal com és i també amb els punts donats moguts a 4 posicions més (sempre les mateixes): si només encaixa a la posició d'ara (un punt posat a ull just on toca), diu que es desfà en moure els punts i que cal construir-ho.

**Ggcat.** Set temes coincideixen amb reptes de [Ggcat](https://ggcat.step-quiz.net) (el curs de GeoGebra). Allà es fan amb les eines fetes de GeoGebra (Mediatriu, Bisectriu, Polígon regular…); aquí, només amb regle i compàs, i cada eina feta s'ha de guanyar. Cada repte d'aquests porta un enllaç al de Ggcat, i Ggcat hi enllaça amb `compas.step-quiz.net/#E2` (l'adreça amb `#` i l'id obre aquell repte si ja és obert):

| Regle i compàs | Ggcat |
|---|---|
| E1 | 1A |
| E2 | 5A |
| E3, E4 | 7A |
| E5 | 6A |
| E8 | 4B |
| E9 | 3C |
| E11 | 5C |

**Desar.** Els reptes fets i la construcció de cada repte es desen en aquest navegador (`localStorage`, no surt de l'ordinador): `compas:v1:fets`, `compas:v1:obres` i `compas:v1:actual`.

## Fitxers

| Fitxer | Què fa |
|---|---|
| `index.html` | L'única pàgina |
| `js/motor/geo-motor.js` | GeoMotor, el motor de geometria (fitxer comú de step-quiz-commons: no s'edita aquí) |
| `js/motor/construccio.js` | La construcció de l'alumne: donats, objectes nous amb els seus punts de tall, desfer, desar i llegir |
| `js/motor/verifica.js` | El veredicte: l'objectiu a la posició d'ara i amb els punts donats moguts |
| `js/motor/reptes.js` | Els 12 reptes: donats, objectiu, eines i el que obren |
| `js/ui/textos.js` | Tots els textos que veu l'alumne |
| `js/ui/tauler.js` | El tauler SVG: dibuix, ratolí, dit i teclat |
| `js/ui/app.js` | El controlador: reptes, eines, passos, veredicte, desar |
| `css/tokens.css`, `css/compas.css` | Colors (clar i fosc) i estils |

Funciona **obrint `index.html` amb doble clic** (sense servidor ni connexió). La CSP de `_headers` no deixa connectar enlloc.

## Proves

Des de l'arrel del repositori (només cal Node i Python 3):

```
node tests/run-all.js
```

Inclou una solució de regle i compàs per a cada repte, que s'ha de donar per feta també amb els punts donats a 100 posicions a l'atzar (`tests/reptes.test.js`); les comprovacions del repositori (`tests/repo.test.js`); els `?v=` dels HTML (`tools/versio.py`) i que aquest README quadri amb el codi (`tests/docs_vs_codi.py`).

Si canvies un CSS o un JS: `python3 tools/versio.py`.

## Pujar canvis

Es poden pujar ZIP a `_uploads/` (GitHub → `_uploads/` → *Add file* → *Upload files*): el workflow `.github/workflows/unzip-upload.yml` els descomprimeix a l'arrel i en fa commit. El workflow `.github/workflows/comuns.yml` posa al dia cada dia els fitxers comuns (`js/motor/geo-motor.js`, `LICENSE`, `LLICENCIA.md`).

<!-- atribucio-centre:inici -->

---

Material desenvolupat per **David Arso Civil** per al Departament de Matemàtiques de l'INS Miquel Tarradell.
Contingut sota CC BY-NC-SA 4.0, codi sota llicència MIT. Vegeu [`LLICENCIA.md`](LLICENCIA.md).

<!-- atribucio-centre:final -->
