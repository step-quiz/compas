# STATE — compas

Agent memory. English. Update on every change.

## 2026-11-30 — v1 (lot 5, P2)
- Repo created by the user (`step-quiz/compas`), Cloudflare Pages at `compas.step-quiz.net`.
- Bootstrapped like geopla: `_headers` CSP, `tools/versio.py`, `tests/run-all.js`, `tests/harness.js`,
  `tests/repo.test.js`, `tests/docs_vs_codi.py`, `.prettierrc.json`, `.prettierignore`, workflows `tests.yml`,
  `unzip-upload.yml`, `comuns.yml` (copies of geopla's). Common files via `step-quiz-commons/comuns.json` entry
  `compas`: `LICENSE`, `LLICENCIA.md`, `js/motor/geo-motor.js`.
- 12 challenges E1–E12 (see `docs/SPEC.md`). Verification = exact match now + same ids after moving the givens
  (4 seeded positions). Intersections are auto-created for every pair of curves, so every construction is reachable
  by keyboard (Tab/Enter).
- Delivery for this lot: branch `claude/brave-gates-auc33p` + PR merged to `main` by the agent (user authorised).
- Browser-checked (Playwright, CSP served from `_headers`): E1 by mouse, E2 by keyboard, Mou drag keeps «Fet!»,
  reload restores, 390 px no horizontal scroll, dark mode, zero console errors. axe audit
  (`step-quiz-commons/eines/auditoria-a11y.mjs`, light + dark): no issues.

## 2026-12-01 — Ggcat
- The user noticed overlap with `step-quiz/ggcat` (GeoGebra course): 7 topics coincide. Decision: keep both and make
  them complementary (Ggcat = ready-made GeoGebra tools; compas = only ruler and compass, built tools earned). Links both
  ways; E2–E5 statements now say «només amb regle i compàs»; `#E<n>` deep links.

## Decisions
- Collapsing compass only (circle centre + through point), like Euclid; no distance-transfer tool.
- Lines match by carrier (a segment lying on the bisector counts).
- A challenge never offers the built tool it teaches (tested).
- Hexagon (E8) is ruler-and-compass only.
- Math to be reviewed by the user (statements, hints, «Fet!» sentences in `js/ui/textos.js`).

## Ideas not done
- Redo («Refés»), naming user points, transfer-compass tool, more challenges (equilateral triangle inscribed,
  pentagon, copying an angle), a “show all challenges done” certificate.
