# SPEC — compas (Regle i compàs)

Static web (`compas.step-quiz.net`), item **P2** of `step-quiz-commons/docs/PECES.md` (Polypad-style techniques
without embedding Polypad). Ruler-and-compass construction challenges for ESO students. Catalan UI.

## Hard constraints
- Classic scripts, works from `file://`; no ES modules, `fetch`, network, `Math.random`, inline scripts/styles or
  `style` attributes (CSP in `_headers`). Every JS file has a `FITXER: <path>` header; no `http(s)://` literal in JS.
- D1: no embed of Polypad/GeoGebra/etc. D2: no Mathigon/Euclidea text copied; all texts are original (`js/ui/textos.js`).
  D3: verdict = «Fet!» + one sentence; never scores, step counts or tolerances.
- Student texts ≤ 40 words (tested).

## Architecture
| File | Role |
|---|---|
| `js/motor/geo-motor.js` | GeoMotor (common file from `step-quiz-commons/fitxers/`, synced by `comuns.yml`). Pure construction engine: ordered objects, branch rules for intersections, serialisation `versio: 1`. |
| `js/motor/construccio.js` | `Construccio`: student construction on top of GeoMotor. `nova(repte)` puts the givens (point labels = ids) and the intersections among given curves. `afegeix(estat, tipus, args)` appends an object and, for every curve, adds `interseccio` objects with **all** earlier curves (both branches; one for line–line). `retalla(estat, n)` truncates (undo; givens are never removed). `punts()` = defined points without duplicates (tolerance 1e-7·scale), givens first. `mesProper()` hit-test (points first, then curves; optional lines only). `desa()/restaura(repte, text)`: restore only if the first objects match the givens (id + type, and args for non-point givens), nothing discarded, ≤ `MAX_OBJECTES` (900). |
| `js/motor/verifica.js` | `Verifica.comprova(estat, repte)` → `{estat: 'fet'|'nomesAqui'|'res', ids}`. Step 1: some alternative of `repte.objectiu(g, V)` has every piece matched by a non-given object (point: distance; circle: centre + radius, no arcs; line: carrier line only, any of recta/segment/semirecta). Tolerance 1e-6·scale. Step 2: `PROVES` = 4 copies of the figure with free givens moved by ≤ 0.35 cm (point-on-line givens: parameter ±0.05), seeded PRNG (mulberry32, seed = FNV-1a of the challenge id); the **same object ids** must keep matching in all copies. Otherwise `nomesAqui` (placed by eye / coincidence). |
| `js/motor/reptes.js` | `Reptes.LLISTA`: 12 challenges `{id, donats, objectiu, eines, obre}`. Basic tools always: `punt, segment, recta, compas`. Built tools (`FETES`): `mediatriu, mig, perpendicular, bisectriu, parallela`; available in a challenge iff listed in `eines` **and** earned (`obre` of a done challenge). A challenge never allows the tool it teaches. Chain: E1 open; each done challenge opens the next. |
| `js/ui/textos.js` | All student-visible strings. |
| `js/ui/tauler.js` | SVG view, viewBox in cm (12 × 9), model group flipped to y-up; labels outside the flipped group. Pointer: tap (< 10 px movement), drag (only when `cb.comenca` accepts), hover preview (mouse). Keyboard: points always focusable (`role=button`), curves focusable only when the current tool expects a line; Enter/Space selects, arrows move (tool Mou; Shift = 0.5 cm). |
| `js/ui/app.js` | Controller. Tool inputs: `punt ['lloc']`, `segment/recta/compas/mediatriu/mig ['P','P']`, `perpendicular/parallela ['L','P']`, `bisectriu ['P','P','P']` (side point, vertex, side point). A tapped P that is not an existing point creates `punt-sobre` (on a curve) or a free `punt` (rounded to 0.01). Duplicate objects are refused. Undo = stack of object counts (fallback after reload: last non-intersection object). «Torna a començar» needs two clicks. Esc cancels a half-done tool. Storage `compas:v1:fets`, `compas:v1:obres`, `compas:v1:actual` (try/catch, validated). |

## Ggcat links
`ggcat` field in `js/motor/reptes.js` = the Ggcat challenge with the same topic (E1 1a, E2 5a, E3/E4 7a, E5 6a, E8 4b,
E9 3c, E11 5c). The URL base is in `index.html` (`#enllac-ggcat[data-base]`: no URL literal in JS). `#E<n>` in the address
opens that challenge if it is open (Ggcat links here); otherwise the "previous challenge first" message.

## Challenges
| Id | Givens | Target (alternatives) | Built tools allowed | Earns |
|---|---|---|---|---|
| E1 | segment AB | apex of an equilateral triangle (2 alts) | — | — |
| E2 | segment AB | perpendicular bisector + midpoint | — | mediatriu, mig |
| E3 | line AB, P on it | perpendicular at P | mediatriu, mig | — |
| E4 | line AB, P off it | perpendicular through P | mediatriu, mig | perpendicular |
| E5 | rays OA, OB | internal bisector carrier | + perpendicular | bisectriu |
| E6 | line AB, P | parallel through P | + bisectriu | parallela |
| E7 | segment AB | square vertices C, D (2 alts: each side) | all | — |
| E8 | circle (O, A) | the other 5 hexagon vertices | none | — |
| E9 | triangle ABC (3 segments) | circumcircle | all | — |
| E10 | circle (O, A) | tangent at A | all | — |
| E11 | circle (O, A), P outside | one tangent through P (2 alts) | all | — |
| E12 | segment AB, ray AR | the two trisection points | all | — |

## Tests (`node tests/run-all.js`)
- `tests/reptes.test.js`: a scripted ruler-and-compass solution per challenge (only allowed tools) → `fet`; the same
  with the free givens at 100 seeded random positions (±0.8 cm); negatives (`res`, `nomesAqui` for a hand-placed
  exact point, half constructions); construction (intersections, duplicates hidden, undo, hit-test, save/restore and
  rejection of tampered data, object cap); tool/chain rules.
- `tests/repo.test.js`: local files exist, script order, no network/modules/eval/`Math.random`/`style`, headers, ≤ 40
  words, licence, README attribution block, CSP, common rules block in CLAUDE.md, 12 rows in the README table.
- `tools/versio.py --comprova`, `tests/docs_vs_codi.py` (README routes, challenge table names/order/earned tools,
  storage keys, numbers 4 and 100).
