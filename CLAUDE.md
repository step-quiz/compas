# CLAUDE.md — compas

<!-- regles-comunes:inici -->
## Regles comunes de Step Quiz

*Aquest bloc és igual a tots els repositoris de `step-quiz`. Les regles específiques d'aquest
repositori, si n'hi ha més avall, manen sobre aquestes quan diuen una altra cosa.*

- **Llengua.** Parla amb l'usuari en català. Tot el que veu l'alumnat, també en català.
- **L'usuari.** David, llicenciat en Matemàtiques i professor d'ESO i Batxillerat a Catalunya.
  Programa en C i dissenya algorismes; d'HTML, CSS, JS, Git, GitHub, Codespaces i LaTeX en sap
  el que cal per fer-los servir, no més. Quan hagi de fer alguna cosa (pull, push, commit, pujar
  un ZIP, compilar…), dona-li els passos numerats, amb les ordres o els textos per copiar i
  enganxar, i explica què fa cada pas.
- **ZIP.** Els ZIP que lliuris, l'usuari els puja a `_uploads/` (GitHub → `_uploads/` →
  *Add file* → *Upload files*), i el workflow `unzip-upload.yml` els descomprimeix a l'arrel i en
  fa commit. Per tant, les rutes de dins del ZIP comencen a l'arrel del repositori (`js/app.js`,
  no `projecte/js/app.js`): cap carpeta que ho contingui tot. El que hi hagi a `.github/` s'ignora;
  els workflows es canvien des del web de GitHub.
- **Publicació.** Els webs es publiquen amb Cloudflare Pages a cada commit de `main`. Cap missatge
  de commit pot portar `[skip ci]`, `[ci skip]` ni `[cf-pages-skip]`, tampoc els dels workflows
  que desen fitxers generats: Cloudflare no publicaria aquell commit.
- **Webs estàtiques.** HTML, CSS i JavaScript sense compilació ni servidor, si aquest repositori
  no diu el contrari. Cap dada personal de l'alumnat en un repositori públic.
- **Documentació.** Si canvies el comportament, posa al dia el README i els documents que el
  descriuen en el mateix commit. Si el codi i un document no coincideixen, el que s'ha
  d'arreglar és el document.
- **Proves.** Abans de lliurar res, passa les proves del repositori i digues-ne el resultat.
<!-- regles-comunes:fi -->

## Aquest repositori

**Regle i compàs** (`compas.step-quiz.net`): 12 reptes de construccions amb regle i compàs (punt P2 de
`step-quiz-commons/docs/PECES.md`). Llegeix primer:

- [`README.md`](README.md)
- [`docs/SPEC.md`](docs/SPEC.md) (l'especificació, en anglès)
- [`docs/STATE.md`](docs/STATE.md) (l'estat i les decisions preses, en anglès; posa'l al dia a cada canvi)

Ha de funcionar **obrint `index.html` amb doble clic** (`file://`): scripts clàssics, cap mòdul ES, cap `fetch`,
cap petició a internet, cap atribut `style` (CSP). Cap `Math.random`: les proves de `js/motor/verifica.js` van amb llavor.

**Fitxers comuns** (de `step-quiz-commons`, no es toquen aquí): `js/motor/geo-motor.js`, `LICENSE`, `LLICENCIA.md`.
Un canvi a GeoMotor es fa a `step-quiz-commons/fitxers/geo-motor.js` i n'han de passar els tests allà.

**Decisions D1–D3** de `step-quiz-commons/docs/PECES.md`: no s'incrusta Polypad ni cap altra eina; no es copia cap
text de Mathigon (ni d'Euclidea); el veredicte és «Fet!» i una frase, mai punts, comptes de passos ni toleràncies.
**La matemàtica la valida l'usuari**: un repte nou o canviat porta la seva solució a `tests/reptes.test.js`.

Proves (des de l'arrel del repositori; només cal Node i Python 3):

```
node tests/run-all.js
```

Si canvies un CSS o un JS, abans de lliurar: `python3 tools/versio.py` (posa al dia els `?v=` dels HTML).
