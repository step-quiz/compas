/**
 * ============================================================================
 * PROJECTE: compas (Step Quiz, vanilla JS)
 * FITXER: js/motor/reptes.js
 * ROL: Els reptes de regle i compàs: què es dona, què s'ha de construir
 *      (objectiu) i quines eines té l'alumne. Els textos (nom, enunciat,
 *      pista, frase final) són a js/ui/textos.js.
 *   donats: [{ id, tipus, args, lliure? }] en ordre (tipus de GeoMotor). Els
 *           punts lliures es poden arrossegar i Verifica els mou.
 *   objectiu(g, V): les alternatives acceptades, calculades amb els valors
 *           dels donats (vegeu js/motor/verifica.js).
 *   eines: les eines fetes que hi pot fer servir, si ja les té (les bàsiques
 *          —punt, segment, recta, compàs— hi són sempre).
 *   obre: les eines que guanya quan fa el repte.
 *   ggcat: el repte de Ggcat (ggcat.step-quiz.net) amb el mateix tema, si n'hi ha
 *          (allà es fa amb les eines fetes de GeoGebra; aquí, només amb regle i compàs).
 *   Cada repte fet obre el següent; el primer és obert des del principi.
 * ARQUITECTURA: Pur, sense DOM. Script clàssic amb exportació dual.
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    var api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Reptes = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var BASIQUES = ['punt', 'segment', 'recta', 'compas'];
    var FETES = ['mediatriu', 'mig', 'perpendicular', 'bisectriu', 'parallela'];

    function P(id, x, y) {
        return { id: id, tipus: 'punt', args: [x, y], lliure: true };
    }
    function mig(V, a, b) {
        return V.mul(V.add(a, b), 0.5);
    }

    var LLISTA = [
        {
            id: 'E1',
            ggcat: '1a',
            donats: [P('A', 4.2, 3.2), P('B', 7.8, 3.4), { id: 's1', tipus: 'segment', args: ['A', 'B'] }],
            objectiu: function (g, V) {
                var M = mig(V, g.A, g.B),
                    n = V.mul(V.perp(V.sub(g.B, g.A)), Math.sqrt(3) / 2);
                return [[{ punt: V.add(M, n) }], [{ punt: V.sub(M, n) }]];
            },
            eines: [],
            obre: [],
        },
        {
            id: 'E2',
            ggcat: '5a',
            donats: [P('A', 3.4, 3.6), P('B', 8.4, 5.0), { id: 's1', tipus: 'segment', args: ['A', 'B'] }],
            objectiu: function (g, V) {
                var M = mig(V, g.A, g.B);
                return [[{ linia: { p: M, d: V.perp(V.sub(g.B, g.A)) } }, { punt: M }]];
            },
            eines: [],
            obre: ['mediatriu', 'mig'],
        },
        {
            id: 'E3',
            ggcat: '7a',
            donats: [
                P('A', 1.5, 3.0),
                P('B', 10.5, 4.0),
                { id: 'r1', tipus: 'recta', args: ['A', 'B'] },
                { id: 'P', tipus: 'punt-sobre', args: ['r1', 0.45], lliure: true },
            ],
            objectiu: function (g, V) {
                return [[{ linia: { p: g.P, d: V.perp(V.sub(g.B, g.A)) } }]];
            },
            eines: ['mediatriu', 'mig'],
            obre: [],
        },
        {
            id: 'E4',
            ggcat: '7a',
            donats: [
                P('A', 1.5, 3.0),
                P('B', 10.5, 3.6),
                { id: 'r1', tipus: 'recta', args: ['A', 'B'] },
                P('P', 5.2, 6.6),
            ],
            objectiu: function (g, V) {
                return [[{ linia: { p: g.P, d: V.perp(V.sub(g.B, g.A)) } }]];
            },
            eines: ['mediatriu', 'mig'],
            obre: ['perpendicular'],
        },
        {
            id: 'E5',
            ggcat: '6a',
            donats: [
                P('O', 2.4, 2.0),
                P('A', 9.6, 2.8),
                P('B', 6.0, 7.8),
                { id: 'r1', tipus: 'semirecta', args: ['O', 'A'] },
                { id: 'r2', tipus: 'semirecta', args: ['O', 'B'] },
            ],
            objectiu: function (g, V) {
                var d = V.add(V.unit(V.sub(g.A, g.O)), V.unit(V.sub(g.B, g.O)));
                return [[{ linia: { p: g.O, d: d } }]];
            },
            eines: ['mediatriu', 'mig', 'perpendicular'],
            obre: ['bisectriu'],
        },
        {
            id: 'E6',
            donats: [
                P('A', 1.5, 2.6),
                P('B', 10.5, 3.4),
                { id: 'r1', tipus: 'recta', args: ['A', 'B'] },
                P('P', 6.4, 6.4),
            ],
            objectiu: function (g, V) {
                return [[{ linia: { p: g.P, d: V.sub(g.B, g.A) } }]];
            },
            eines: ['mediatriu', 'mig', 'perpendicular', 'bisectriu'],
            obre: ['parallela'],
        },
        {
            id: 'E7',
            donats: [P('A', 4.4, 2.6), P('B', 7.6, 2.8), { id: 's1', tipus: 'segment', args: ['A', 'B'] }],
            objectiu: function (g, V) {
                var n = V.perp(V.sub(g.B, g.A));
                return [
                    [{ punt: V.add(g.B, n) }, { punt: V.add(g.A, n) }],
                    [{ punt: V.sub(g.B, n) }, { punt: V.sub(g.A, n) }],
                ];
            },
            eines: FETES,
            obre: [],
        },
        {
            id: 'E8',
            ggcat: '4b',
            donats: [P('O', 6.0, 4.5), P('A', 8.6, 4.6), { id: 'c1', tipus: 'circumferencia', args: ['O', 'A'] }],
            objectiu: function (g, V) {
                var alt = [];
                for (var k = 1; k < 6; k++) alt.push({ punt: V.add(g.O, V.rot(V.sub(g.A, g.O), (k * Math.PI) / 3)) });
                return [alt];
            },
            eines: [],
            obre: [],
        },
        {
            id: 'E9',
            ggcat: '3c',
            donats: [
                P('A', 3.0, 2.2),
                P('B', 9.0, 2.6),
                P('C', 5.0, 7.0),
                { id: 's1', tipus: 'segment', args: ['A', 'B'] },
                { id: 's2', tipus: 'segment', args: ['B', 'C'] },
                { id: 's3', tipus: 'segment', args: ['C', 'A'] },
            ],
            objectiu: function (g, V) {
                var a = g.A,
                    b = g.B,
                    c = g.C;
                var d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
                var a2 = a.x * a.x + a.y * a.y,
                    b2 = b.x * b.x + b.y * b.y,
                    c2 = c.x * c.x + c.y * c.y;
                var O = {
                    x: (a2 * (b.y - c.y) + b2 * (c.y - a.y) + c2 * (a.y - b.y)) / d,
                    y: (a2 * (c.x - b.x) + b2 * (a.x - c.x) + c2 * (b.x - a.x)) / d,
                };
                return [[{ cercle: { c: O, r: V.dist(O, a) } }]];
            },
            eines: FETES,
            obre: [],
        },
        {
            id: 'E10',
            donats: [P('O', 5.0, 4.4), P('A', 7.2, 5.6), { id: 'c1', tipus: 'circumferencia', args: ['O', 'A'] }],
            objectiu: function (g, V) {
                return [[{ linia: { p: g.A, d: V.perp(V.sub(g.A, g.O)) } }]];
            },
            eines: FETES,
            obre: [],
        },
        {
            id: 'E11',
            ggcat: '5c',
            donats: [
                P('O', 3.6, 4.4),
                P('A', 5.8, 4.6),
                { id: 'c1', tipus: 'circumferencia', args: ['O', 'A'] },
                P('P', 10.0, 5.0),
            ],
            objectiu: function (g, V) {
                var r = V.dist(g.O, g.A),
                    d = V.dist(g.O, g.P);
                if (d <= r) return [];
                var u = V.unit(V.sub(g.P, g.O)),
                    a = Math.acos(r / d);
                return [1, -1].map(function (s) {
                    var T = V.add(g.O, V.mul(V.rot(u, s * a), r));
                    return [{ linia: { p: g.P, d: V.sub(T, g.P) } }];
                });
            },
            eines: FETES,
            obre: [],
        },
        {
            id: 'E12',
            donats: [
                P('A', 1.8, 2.4),
                P('B', 10.2, 2.4),
                { id: 's1', tipus: 'segment', args: ['A', 'B'] },
                P('R', 3.4, 4.0),
                { id: 'r1', tipus: 'semirecta', args: ['A', 'R'] },
            ],
            objectiu: function (g, V) {
                var u = V.sub(g.B, g.A);
                return [[{ punt: V.add(g.A, V.mul(u, 1 / 3)) }, { punt: V.add(g.A, V.mul(u, 2 / 3)) }]];
            },
            eines: FETES,
            obre: [],
        },
    ];

    function troba(id) {
        for (var i = 0; i < LLISTA.length; i++) if (LLISTA[i].id === id) return LLISTA[i];
        return null;
    }

    /** Si el repte és obert: el primer sempre; els altres, quan l'anterior és fet. */
    function obert(id, fets) {
        var i = LLISTA.indexOf(troba(id));
        return i === 0 || (i > 0 && fets.indexOf(LLISTA[i - 1].id) >= 0);
    }

    /** Les eines fetes que ja té l'alumne (les que obren els reptes fets). */
    function guanyades(fets) {
        var out = [];
        LLISTA.forEach(function (r) {
            if (fets.indexOf(r.id) >= 0)
                r.obre.forEach(function (e) {
                    if (out.indexOf(e) < 0) out.push(e);
                });
        });
        return out;
    }

    /** Les eines que té en aquest repte: les bàsiques i les fetes que el repte deixa i ja té. */
    function eines(id, fets) {
        var r = troba(id),
            g = guanyades(fets);
        return BASIQUES.concat(
            FETES.filter(function (e) {
                return r.eines.indexOf(e) >= 0 && g.indexOf(e) >= 0;
            })
        );
    }

    return {
        BASIQUES: BASIQUES,
        FETES: FETES,
        LLISTA: LLISTA,
        troba: troba,
        obert: obert,
        guanyades: guanyades,
        eines: eines,
    };
});
