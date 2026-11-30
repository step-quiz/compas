/**
 * ============================================================================
 * PROJECTE: compas (Step Quiz, vanilla JS)
 * FITXER: js/motor/verifica.js
 * ROL: Diu si la construcció de l'alumne resol el repte.
 *   1. A la posició d'ara: per a alguna alternativa de l'objectiu, cada peça
 *      (punt, línia o circumferència) coincideix amb algun objecte que ha fet
 *      l'alumne (els donats no compten).
 *   2. Amb els punts donats moguts (PROVES posicions, atzar amb llavor fixa):
 *      els mateixos objectes continuen coincidint. Si no, el resultat és
 *      'nomesAqui': encaixa a ull o per casualitat, però no és una construcció.
 *   Línies: només compta la recta que les porta (un segment sobre la mediatriu
 *   també és la mediatriu). Toleràncies relatives a l'escala de la vista.
 * ARQUITECTURA: Pur, sense DOM. Script clàssic amb exportació dual.
 *   comprova(estat, repte) → { estat: 'fet'|'nomesAqui'|'res', ids: [ids que fan l'objectiu] }
 *   repte.objectiu(g, V) → [alternativa], alternativa = [peça],
 *   peça = { punt: P } | { linia: { p, d } } | { cercle: { c, r } }; g: valors dels donats.
 * DEPENDÈNCIES: GeoMotor (js/motor/geo-motor.js)
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    var GM = typeof module === 'object' && module.exports ? require('./geo-motor.js') : arrel.GeoMotor;
    var api = fabrica(GM);
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Verifica = api;
})(typeof self !== 'undefined' ? self : this, function (GM) {
    'use strict';

    var V = GM.V;
    var PROVES = 4;
    var MOU = 0.35; // cm, com a molt, que es mou cada punt donat a les proves

    // Atzar amb llavor (mulberry32): les proves són sempre les mateixes.
    function atzar(llavor) {
        var s = llavor >>> 0 || 1;
        return function () {
            s = (s + 0x6d2b79f5) >>> 0;
            var t = s;
            t = Math.imul(t ^ (t >>> 15), t | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }
    function hash(txt) {
        var h = 2166136261 >>> 0;
        for (var i = 0; i < txt.length; i++) {
            h ^= txt.charCodeAt(i);
            h = Math.imul(h, 16777619) >>> 0;
        }
        return h;
    }

    function coincideix(peca, ob, valor, tol) {
        if (!valor) return false;
        var c = GM.classe(ob.tipus);
        if (peca.punt) return c === 'punt' && V.dist(valor, peca.punt) <= tol;
        if (peca.cercle)
            return (
                c === 'cercle' &&
                !valor.arc &&
                V.dist(valor.c, peca.cercle.c) <= tol &&
                Math.abs(valor.r - peca.cercle.r) <= tol
            );
        if (peca.linia) {
            if (c !== 'linia') return false;
            var d = V.unit(V.sub(valor.q, valor.p)),
                e = V.unit(peca.linia.d);
            if (!d || !e) return false;
            // mateixa direcció (o oposada) i el punt de l'objectiu és sobre la recta
            return Math.abs(V.cross(d, e)) <= tol / 10 && Math.abs(V.cross(d, V.sub(peca.linia.p, valor.p))) <= tol;
        }
        return false;
    }

    /** Per a cada peça de l'alternativa, els ids de l'alumne que hi coincideixen. */
    function candidats(estat, alternativa, valors, tol, nomes) {
        return alternativa.map(function (peca, i) {
            var llista = nomes ? nomes[i] : estat.fig.objectes;
            var ids = [];
            llista.forEach(function (x) {
                var ob = typeof x === 'string' ? objecte(estat.fig, x) : x;
                if (!ob || estat.donats.indexOf(ob.id) >= 0) return;
                if (coincideix(peca, ob, valors[ob.id], tol)) ids.push(ob.id);
            });
            return ids;
        });
    }
    function objecte(fig, id) {
        for (var i = 0; i < fig.objectes.length; i++) if (fig.objectes[i].id === id) return fig.objectes[i];
        return null;
    }
    function donats(estat, valors) {
        var g = {};
        estat.donats.forEach(function (id) {
            g[id] = valors[id];
        });
        return g;
    }

    /** Una còpia de la figura amb els punts donats lliures moguts una mica. */
    function mou(estat, rnd) {
        var fig = JSON.parse(JSON.stringify(estat.fig));
        fig.objectes.forEach(function (o) {
            if (estat.lliures.indexOf(o.id) < 0) return;
            if (o.tipus === 'punt') {
                o.args[0] += (rnd() * 2 - 1) * MOU;
                o.args[1] += (rnd() * 2 - 1) * MOU;
            } else if (o.tipus === 'punt-sobre') {
                o.args[1] += (rnd() * 2 - 1) * 0.05;
            }
        });
        return fig;
    }

    function comprova(estat, repte) {
        var tol = 1e-6 * GM.escala(estat.fig);
        var valors = GM.avalua(estat.fig).valors;
        var alts = repte.objectiu(donats(estat, valors), V);
        var trobades = [];
        alts.forEach(function (alt, k) {
            var cand = candidats(estat, alt, valors, tol);
            if (
                cand.every(function (c) {
                    return c.length;
                })
            )
                trobades.push({ k: k, cand: cand });
        });
        if (!trobades.length) return { estat: 'res', ids: [] };

        var rnd = atzar(hash(repte.id));
        var figs = [];
        for (var i = 0; i < PROVES; i++) figs.push(mou(estat, rnd));
        for (var t = 0; t < trobades.length; t++) {
            var cand = trobades[t].cand;
            var bona = figs.every(function (fig) {
                var vals = GM.avalua(fig).valors;
                var alt = repte.objectiu(donats(estat, vals), V)[trobades[t].k];
                var c2 = candidats({ fig: fig, donats: estat.donats }, alt, vals, tol, cand);
                // els que continuen coincidint en totes les proves
                cand = cand.map(function (ids, j) {
                    return ids.filter(function (id) {
                        return c2[j].indexOf(id) >= 0;
                    });
                });
                return cand.every(function (ids) {
                    return ids.length;
                });
            });
            if (bona)
                return {
                    estat: 'fet',
                    ids: cand.map(function (ids) {
                        return ids[0];
                    }),
                };
        }
        return { estat: 'nomesAqui', ids: [] };
    }

    return { PROVES: PROVES, comprova: comprova, coincideix: coincideix };
});
