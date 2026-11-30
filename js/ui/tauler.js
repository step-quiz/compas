/**
 * ============================================================================
 * PROJECTE: compas (Step Quiz, vanilla JS)
 * FITXER: js/ui/tauler.js
 * ROL: El tauler SVG: dibuixa la construcció (corbes, punts, etiquetes, la
 *      previsualització i el que fa l'objectiu quan és fet) i passa a
 *      l'aplicació els tocs, els arrossegaments i el teclat.
 *   Coordenades del model en cm, y cap amunt; l'SVG té y cap avall: el grup
 *   del model va girat (matrix(1 0 0 -1 0 alt)). Les etiquetes van fora del
 *   grup girat perquè no surtin de cap per avall.
 *   Cap atribut style (CSP): mides amb atributs SVG, colors amb classes.
 * ARQUITECTURA: Vista sense estat propi de la construcció. La crea app.js:
 *   Tauler.crea(svg, vista, cb) → { dibuixa(dades), aModel(evt), pxPerCm() }
 *   cb: toca(P), passa(P|null), comenca(P) → true si comença a arrossegar,
 *       arrossega(P), deixa(), triaId(id), fletxa(id, dx, dy)
 *   dades: { punts, corbes, seleccionats, ressaltats, previ, corbesFocus, arrossegables, noms }
 * DEPENDÈNCIES: cap (rep les dades ja calculades)
 * ============================================================================
 */
(function (arrel) {
    'use strict';
    var NS = null; // l'espai de noms de l'SVG: el de l'element <svg> de la pàgina

    function el(nom, attrs, pare) {
        var e = document.createElementNS(NS, nom);
        Object.keys(attrs || {}).forEach(function (k) {
            e.setAttribute(k, attrs[k]);
        });
        if (pare) pare.appendChild(e);
        return e;
    }
    function f(n) {
        return Math.round(n * 1000) / 1000;
    }

    /** Retalla la recta per p amb direcció d a la caixa; t entre tmin i tmax (Liang-Barsky). */
    function retallaCaixa(p, d, caixa, tmin, tmax) {
        var t0 = tmin,
            t1 = tmax;
        var proves = [
            [-d.x, p.x - caixa.x0],
            [d.x, caixa.x1 - p.x],
            [-d.y, p.y - caixa.y0],
            [d.y, caixa.y1 - p.y],
        ];
        for (var i = 0; i < 4; i++) {
            var q = proves[i][0],
                r = proves[i][1];
            if (q === 0) {
                if (r < 0) return null;
            } else {
                var t = r / q;
                if (q < 0) {
                    if (t > t1) return null;
                    if (t > t0) t0 = t;
                } else {
                    if (t < t0) return null;
                    if (t < t1) t1 = t;
                }
            }
        }
        return [
            { x: p.x + d.x * t0, y: p.y + d.y * t0 },
            { x: p.x + d.x * t1, y: p.y + d.y * t1 },
        ];
    }

    function crea(svg, vista, cb) {
        NS = svg.namespaceURI;
        var amp = vista.x1 - vista.x0,
            alt = vista.y1 - vista.y0;
        var caixa = { x0: vista.x0 - 1, y0: vista.y0 - 1, x1: vista.x1 + 1, y1: vista.y1 + 1 };
        svg.setAttribute('viewBox', vista.x0 + ' 0 ' + amp + ' ' + alt);
        while (svg.firstChild) svg.removeChild(svg.firstChild);
        el('rect', { x: vista.x0, y: 0, width: amp, height: alt, class: 't-fons' }, svg);
        var model = el('g', { transform: 'matrix(1 0 0 -1 0 ' + (vista.y0 + alt) + ')' }, svg);
        var capes = {};
        ['corbes', 'previ', 'ressalt', 'punts'].forEach(function (k) {
            capes[k] = el('g', { class: 'capa-' + k }, model);
        });
        var etiquetes = el('g', { 'class': 'capa-etiquetes', 'aria-hidden': 'true' }, svg);

        function aModel(evt) {
            var m = model.getScreenCTM();
            if (!m) return null;
            var pt = svg.createSVGPoint();
            pt.x = evt.clientX;
            pt.y = evt.clientY;
            var q = pt.matrixTransform(m.inverse());
            return { x: q.x, y: q.y };
        }
        function pxPerCm() {
            var m = model.getScreenCTM();
            return m ? Math.abs(m.a) || 30 : 30;
        }

        // ── Dibuix ─────────────────────────────────────────────────────────
        function corba(valor, attrs, pare) {
            if (valor.c)
                return el('circle', Object.assign({ cx: f(valor.c.x), cy: f(valor.c.y), r: f(valor.r) }, attrs), pare);
            var d = { x: valor.q.x - valor.p.x, y: valor.q.y - valor.p.y };
            var tram =
                valor.tipus === 'segment'
                    ? [valor.p, valor.q]
                    : retallaCaixa(valor.p, d, caixa, valor.tipus === 'semirecta' ? 0 : -1e6, 1e6);
            if (!tram) return null;
            return el(
                'line',
                Object.assign({ x1: f(tram[0].x), y1: f(tram[0].y), x2: f(tram[1].x), y2: f(tram[1].y) }, attrs),
                pare
            );
        }

        var focusAbans = null;
        function dibuixa(d) {
            var actiu = document.activeElement;
            focusAbans = actiu && actiu.getAttribute && svg.contains(actiu) ? actiu.getAttribute('data-id') : null;
            Object.keys(capes).forEach(function (k) {
                while (capes[k].firstChild) capes[k].removeChild(capes[k].firstChild);
            });
            while (etiquetes.firstChild) etiquetes.removeChild(etiquetes.firstChild);

            d.corbes.forEach(function (c) {
                var cls =
                    'corba ' + (c.donat ? 'donada' : 'alumne') + (d.seleccionats.indexOf(c.id) >= 0 ? ' triat' : '');
                var e = corba(
                    c.valor,
                    { 'class': cls, 'vector-effect': 'non-scaling-stroke', 'data-id': c.id },
                    capes.corbes
                );
                if (e && d.corbesFocus) {
                    e.setAttribute('tabindex', '0');
                    e.setAttribute('role', 'button');
                    e.setAttribute('aria-label', d.noms[c.id] || c.id);
                }
            });
            if (d.previ) corba(d.previ, { 'class': 'previ', 'vector-effect': 'non-scaling-stroke' }, capes.previ);
            d.ressaltats.forEach(function (r) {
                if (r.c || r.p) corba(r, { 'class': 'ressalt', 'vector-effect': 'non-scaling-stroke' }, capes.ressalt);
                else el('circle', { cx: f(r.x), cy: f(r.y), r: 0.24, class: 'ressalt-punt' }, capes.ressalt);
            });
            d.punts.forEach(function (p) {
                var cls = 'punt ' + (p.donat ? 'donat' : p.tall ? 'tall' : 'alumne');
                if (d.seleccionats.indexOf(p.id) >= 0) cls += ' triat';
                if (d.arrossegables.indexOf(p.id) >= 0) cls += ' es-mou';
                var g = el(
                    'g',
                    {
                        'class': cls,
                        'tabindex': '0',
                        'role': 'button',
                        'aria-label': d.noms[p.id] || p.id,
                        'data-id': p.id,
                    },
                    capes.punts
                );
                el('circle', { cx: f(p.x), cy: f(p.y), r: 0.3, class: 'focus' }, g);
                el('circle', { cx: f(p.x), cy: f(p.y), r: p.donat ? 0.13 : p.tall ? 0.085 : 0.11, class: 'nucli' }, g);
                if (p.etiqueta) {
                    var t = el(
                        'text',
                        {
                            'x': f(p.x + 0.18),
                            'y': f(vista.y0 + alt - p.y - 0.18),
                            'font-size': '0.46',
                            'class': 'etiqueta',
                        },
                        etiquetes
                    );
                    t.textContent = p.etiqueta;
                }
            });
            if (focusAbans) {
                var e = svg.querySelector('[data-id="' + focusAbans + '"][tabindex]');
                if (e && e !== document.activeElement) e.focus();
            }
        }

        // ── Ratolí i dit ───────────────────────────────────────────────────
        var baixat = null,
            arrossegant = false;
        svg.addEventListener('pointerdown', function (e) {
            if (e.button !== undefined && e.button !== 0) return;
            var P = aModel(e);
            if (!P) return;
            baixat = { x: e.clientX, y: e.clientY, P: P, id: e.pointerId };
            arrossegant = !!cb.comenca(P);
            if (arrossegant) {
                svg.setPointerCapture(e.pointerId);
                e.preventDefault();
            }
        });
        svg.addEventListener('pointermove', function (e) {
            var P = aModel(e);
            if (!P) return;
            if (arrossegant) {
                cb.arrossega(P);
                e.preventDefault();
            } else if (e.pointerType === 'mouse' || !baixat) cb.passa(P);
        });
        function acaba(e, cancel) {
            if (!baixat) return;
            var mogut = Math.hypot(e.clientX - baixat.x, e.clientY - baixat.y);
            if (arrossegant) {
                arrossegant = false;
                cb.deixa();
            } else if (!cancel && mogut < 10) cb.toca(baixat.P);
            baixat = null;
        }
        svg.addEventListener('pointerup', function (e) {
            acaba(e, false);
        });
        svg.addEventListener('pointercancel', function (e) {
            acaba(e, true);
        });
        svg.addEventListener('pointerleave', function (e) {
            if (e.pointerType === 'mouse' && !arrossegant) cb.passa(null);
        });

        // ── Teclat ─────────────────────────────────────────────────────────
        svg.addEventListener('keydown', function (e) {
            var t = e.target;
            var id = t && t.getAttribute && t.getAttribute('data-id');
            if (!id) return;
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                cb.triaId(id);
                return;
            }
            var pas = e.shiftKey ? 0.5 : 0.1;
            var dirs = { ArrowLeft: [-pas, 0], ArrowRight: [pas, 0], ArrowUp: [0, pas], ArrowDown: [0, -pas] };
            if (dirs[e.key] && cb.fletxa(id, dirs[e.key][0], dirs[e.key][1])) e.preventDefault();
        });

        return { dibuixa: dibuixa, aModel: aModel, pxPerCm: pxPerCm };
    }

    arrel.Tauler = { crea: crea, retallaCaixa: retallaCaixa };
})(typeof self !== 'undefined' ? self : this);
