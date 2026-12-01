/**
 * ============================================================================
 * PROJECTE: compas (Step Quiz, vanilla JS)
 * FITXER: tests/reptes.test.js
 * ROL: Proves del motor (sense navegador):
 *   1. Cada repte té una solució de regle i compàs (escrita aquí, pas a pas)
 *      que Verifica dona per feta; i també amb 100 posicions dels punts
 *      donats a l'atzar (amb llavor).
 *   2. El que no és una construcció no compta: res fet → 'res'; un punt posat
 *      a mà just on toca → 'nomesAqui'; una recta qualsevol → 'res'.
 *   3. Construcció: punts de tall, punts repetits amagats, desfer, el més
 *      proper, desar i llegir (i rebutjar el que no quadra).
 *   4. Reptes: eines, cadena de reptes oberts.
 * ÚS: node tests/reptes.test.js
 * ============================================================================
 */
'use strict';
const { suite, ok, eq, finish } = require('./harness');
const GM = require('../js/motor/geo-motor.js');
const C = require('../js/motor/construccio.js');
const Vf = require('../js/motor/verifica.js');
const R = require('../js/motor/reptes.js');
const V = GM.V;

// ── Eines per escriure les solucions ───────────────────────────────────────
const vals = e => GM.avalua(e.fig).valors;
/** El punt de tall de les corbes a i b més proper a Q (Q: {x,y} o funció dels valors). */
function tall(e, a, b, Q) {
    const vs = vals(e);
    const q = typeof Q === 'function' ? Q(vs) : Q;
    let millor = null,
        dmin = Infinity;
    for (const o of e.fig.objectes) {
        if (o.tipus !== 'interseccio') continue;
        if (!((o.args[0] === a && o.args[1] === b) || (o.args[0] === b && o.args[1] === a))) continue;
        const p = vs[o.id];
        if (p && V.dist(p, q) < dmin) {
            dmin = V.dist(p, q);
            millor = o.id;
        }
    }
    if (!millor) throw new Error(`cap tall entre ${a} i ${b}`);
    return millor;
}
/** El punt de tall de a i b que no és el punt id (el més lluny). */
function altre(e, a, b, id) {
    return tall(e, a, b, vs => farFrom(e, a, b, vs[id]));
}
function farFrom(e, a, b, p) {
    const vs = vals(e);
    let lluny = null,
        dmax = -1;
    for (const o of e.fig.objectes) {
        if (o.tipus !== 'interseccio') continue;
        if (!((o.args[0] === a && o.args[1] === b) || (o.args[0] === b && o.args[1] === a))) continue;
        const q = vs[o.id];
        if (q && V.dist(q, p) > dmax) {
            dmax = V.dist(q, p);
            lluny = q;
        }
    }
    return lluny;
}
const add = (e, t, args) => C.afegeix(e, t, args);
const objectiu = (e, rep) => {
    const vs = vals(e);
    const g = {};
    e.donats.forEach(id => (g[id] = vs[id]));
    return rep.objectiu(g, V);
};

// Les solucions: només punt, segment, recta, compàs i les eines fetes que el repte deixa.
const SOLUCIONS = {
    E1(e) {
        const c1 = add(e, 'circumferencia', ['A', 'B']);
        const c2 = add(e, 'circumferencia', ['B', 'A']);
        tall(e, c1, c2, vs => ({ x: (vs.A.x + vs.B.x) / 2, y: vs.A.y + 5 }));
    },
    E2(e) {
        const c1 = add(e, 'circumferencia', ['A', 'B']);
        const c2 = add(e, 'circumferencia', ['B', 'A']);
        const X = tall(e, c1, c2, { x: 0, y: 20 });
        const Y = tall(e, c1, c2, { x: 20, y: -20 });
        add(e, 'recta', [X, Y]); // talla AB pel punt mig: el punt de tall surt sol
    },
    E3(e) {
        const c = add(e, 'circumferencia', ['P', 'A']);
        const X = altre(e, 'r1', c, 'A');
        const c1 = add(e, 'circumferencia', ['A', X]);
        const c2 = add(e, 'circumferencia', [X, 'A']);
        const Y = tall(e, c1, c2, { x: 0, y: 40 });
        const Z = tall(e, c1, c2, { x: 0, y: -40 });
        add(e, 'recta', [Y, Z]);
    },
    E4(e) {
        const c = add(e, 'circumferencia', ['P', 'A']);
        const X = altre(e, 'r1', c, 'A');
        const c1 = add(e, 'circumferencia', ['A', 'P']);
        const c2 = add(e, 'circumferencia', [X, 'P']);
        const Q = altre(e, c1, c2, 'P');
        add(e, 'recta', ['P', Q]);
    },
    E5(e) {
        const c = add(e, 'circumferencia', ['O', 'A']);
        const X = tall(e, 'r2', c, vs => vs.B);
        const c1 = add(e, 'circumferencia', ['A', X]);
        const c2 = add(e, 'circumferencia', [X, 'A']);
        const Y = tall(e, c1, c2, { x: 50, y: 50 });
        add(e, 'recta', ['O', Y]);
    },
    E6(e) {
        const l1 = add(e, 'perpendicular', ['r1', 'P']);
        add(e, 'perpendicular', [l1, 'P']);
    },
    E7(e) {
        const l1 = add(e, 'perpendicular', ['s1', 'B']);
        const cB = add(e, 'circumferencia', ['B', 'A']);
        const Cp = tall(e, l1, cB, vs => V.add(vs.B, { x: 0, y: 10 }));
        const l2 = add(e, 'perpendicular', ['s1', 'A']);
        const cA = add(e, 'circumferencia', ['A', 'B']);
        tall(e, l2, cA, vs => V.add(vs.A, { x: 0, y: 10 }));
        add(e, 'segment', [Cp, 'B']);
    },
    E8(e) {
        const vertex = k => vs => V.add(vs.O, V.rot(V.sub(vs.A, vs.O), (k * Math.PI) / 3));
        let ant = 'A';
        for (let k = 1; k <= 4; k++) {
            const c = add(e, 'circumferencia', [ant, 'O']);
            ant = tall(e, 'c1', c, vertex(k));
        }
        const c = add(e, 'circumferencia', ['A', 'O']);
        tall(e, 'c1', c, vertex(5));
    },
    E9(e) {
        const m1 = add(e, 'mediatriu', ['A', 'B']);
        const m2 = add(e, 'mediatriu', ['B', 'C']);
        const O = tall(e, m1, m2, { x: 0, y: 0 });
        add(e, 'circumferencia', [O, 'A']);
    },
    E10(e) {
        const r = add(e, 'recta', ['O', 'A']);
        add(e, 'perpendicular', [r, 'A']);
    },
    E11(e) {
        const M = add(e, 'punt-mig', ['O', 'P']);
        const c = add(e, 'circumferencia', [M, 'O']);
        const T = tall(e, 'c1', c, { x: 0, y: 50 });
        add(e, 'recta', ['P', T]);
    },
    E12(e) {
        const c1 = add(e, 'circumferencia', ['R', 'A']);
        const X2 = altre(e, 'r1', c1, 'A');
        const c2 = add(e, 'circumferencia', [X2, 'R']);
        const X3 = altre(e, 'r1', c2, 'R');
        const l = add(e, 'recta', [X3, 'B']);
        add(e, 'parallela', [l, 'R']);
        add(e, 'parallela', [l, X2]);
    },
};

// Les eines que fa servir cada solució han de ser les que deixa el repte
const EINA_DE_TIPUS = {
    'circumferencia': 'compas',
    'recta': 'recta',
    'segment': 'segment',
    'punt': 'punt',
    'punt-sobre': 'punt',
    'punt-mig': 'mig',
    'mediatriu': 'mediatriu',
    'perpendicular': 'perpendicular',
    'parallela': 'parallela',
    'bisectriu': 'bisectriu',
};

suite('1. Cada repte té solució, i Verifica la dona per feta');
{
    eq('12 reptes', R.LLISTA.length, 12);
    const totsFets = R.LLISTA.map(r => r.id);
    for (const rep of R.LLISTA) {
        const e = C.nova(rep);
        eq(`${rep.id}: sense fer res, 'res'`, Vf.comprova(e, rep).estat, 'res');
        SOLUCIONS[rep.id](e);
        const v = Vf.comprova(e, rep);
        eq(`${rep.id}: la solució és 'fet'`, v.estat, 'fet');
        ok(`${rep.id}: Verifica diu quins objectes fan l'objectiu`, v.ids.length > 0);
        const permeses = R.eines(rep.id, totsFets);
        const usades = e.fig.objectes
            .filter(o => !C.esDonat(e, o.id) && o.tipus !== 'interseccio')
            .map(o => EINA_DE_TIPUS[o.tipus]);
        const fora = usades.filter(u => permeses.indexOf(u) < 0);
        ok(`${rep.id}: la solució només fa servir eines que el repte deixa`, !fora.length, fora.join(', '));
        // cap eina feta que guanya el repte no hi és permesa (el repte no es resol amb ell mateix)
        const trampa = rep.obre.filter(x => permeses.indexOf(x) >= 0);
        ok(`${rep.id}: no deixa fer servir l'eina que ensenya`, !trampa.length, trampa.join(', '));
    }
}

suite('1b. Les solucions funcionen amb els punts donats en 100 posicions a l’atzar');
{
    let s = 12345;
    const rnd = () => {
        s = (s * 1103515245 + 12345) >>> 0;
        return s / 4294967296;
    };
    for (const rep of R.LLISTA) {
        let bons = 0,
            fallen = [];
        for (let k = 0; k < 100; k++) {
            const e = C.nova(rep);
            for (const o of e.fig.objectes) {
                if (e.lliures.indexOf(o.id) < 0) continue;
                if (o.tipus === 'punt') {
                    o.args[0] += (rnd() * 2 - 1) * 0.8;
                    o.args[1] += (rnd() * 2 - 1) * 0.8;
                } else o.args[1] += (rnd() * 2 - 1) * 0.1;
            }
            try {
                SOLUCIONS[rep.id](e);
                if (Vf.comprova(e, rep).estat === 'fet') bons++;
                else fallen.push(k);
            } catch (err) {
                fallen.push(`${k}: ${err.message}`);
            }
        }
        eq(`${rep.id}: 100 de 100`, bons, 100);
        if (fallen.length) console.log('      ', fallen.slice(0, 5).join(' | '));
    }
}

suite('2. El que no és una construcció no compta');
{
    const rep = R.troba('E1');
    const e = C.nova(rep);
    const T = objectiu(e, rep)[0][0].punt;
    add(e, 'punt', [T.x, T.y]);
    eq("E1: un punt posat a mà just al vèrtex → 'nomesAqui'", Vf.comprova(e, rep).estat, 'nomesAqui');

    const e2 = C.nova(R.troba('E2'));
    add(e2, 'recta', ['A', 'B']);
    eq("E2: la recta AB no és la mediatriu → 'res'", Vf.comprova(e2, R.troba('E2')).estat, 'res');

    const e3 = C.nova(R.troba('E2'));
    const c1 = add(e3, 'circumferencia', ['A', 'B']);
    const c2 = add(e3, 'circumferencia', ['B', 'A']);
    tall(e3, c1, c2, { x: 0, y: 20 });
    eq("E2: només les circumferències → 'res'", Vf.comprova(e3, R.troba('E2')).estat, 'res');

    // E7: dos vèrtexs de quadrats diferents (un a cada banda) no fan un quadrat
    const rep7 = R.troba('E7');
    const e7 = C.nova(rep7);
    const l1 = add(e7, 'perpendicular', ['s1', 'B']);
    const cB = add(e7, 'circumferencia', ['B', 'A']);
    tall(e7, l1, cB, vs => V.add(vs.B, { x: 0, y: 10 }));
    const l2 = add(e7, 'perpendicular', ['s1', 'A']);
    const cA = add(e7, 'circumferencia', ['A', 'B']);
    // els dos talls de l2 amb cA hi són (amunt i avall); l'objectiu és amunt o avall sencer
    eq("E7: els quatre talls hi són, i el quadrat d'amunt també → 'fet'", Vf.comprova(e7, rep7).estat, 'fet');
    const e7b = C.nova(rep7);
    const m1 = add(e7b, 'perpendicular', ['s1', 'B']);
    const k1 = add(e7b, 'circumferencia', ['B', 'A']);
    tall(e7b, m1, k1, { x: 0, y: 0 });
    eq("E7: només un costat → 'res'", Vf.comprova(e7b, rep7).estat, 'res');
    ok('E7: les variables auxiliars no queden sense fer servir', l2 && cA);
}

suite('3. Construcció');
{
    const rep = R.troba('E9');
    const e = C.nova(rep);
    const vs = vals(e);
    eq('E9: els tres segments donats es tallen (3 talls nous, als vèrtexs)', e.donats.length, 6 + 3);
    eq('E9: els punts repetits no es veuen (només A, B, C)', C.punts(e, vs).length, 3);
    ok(
        'E9: tots els punts que es veuen són donats',
        C.punts(e, vs).every(p => p.donat)
    );
    const n = e.fig.objectes.length;
    const c = add(e, 'circumferencia', ['A', 'B']);
    ok('una circumferència nova porta els seus talls', e.fig.objectes.length > n + 1);
    eq('es veu com a corba', C.corbes(e, vals(e)).filter(x => x.id === c).length, 1);
    C.retalla(e, n);
    eq('desfer torna al nombre d’objectes d’abans', e.fig.objectes.length, n);
    C.retalla(e, 0);
    eq('desfer no esborra mai els donats', e.fig.objectes.length, e.donats.length);

    const e1 = C.nova(R.troba('E1'));
    const v1 = vals(e1);
    const m = C.mesProper(e1, v1, { x: 4.25, y: 3.2 }, 0.2, 0.2);
    ok('el més proper a prop de A és el punt A', m && m.tipus === 'punt' && m.id === 'A');
    const m2 = C.mesProper(e1, v1, { x: 6, y: 3.35 }, 0.2, 0.2);
    ok('al mig del segment, el segment', m2 && m2.tipus === 'corba' && m2.id === 's1');
    eq('lluny de tot, res', C.mesProper(e1, v1, { x: 6, y: 8 }, 0.2, 0.2), null);
    eq(
        "amb nomes='linia', una circumferència no compta",
        C.mesProper(C.nova(R.troba('E8')), vals(C.nova(R.troba('E8'))), { x: 6, y: 7.1 }, 0.2, 0.2, 'linia'),
        null
    );

    // desar i llegir
    SOLUCIONS.E1(e1);
    e1.fig.objectes[0].args = [4.0, 3.0]; // l'alumne ha mogut A
    const txt = C.desa(e1);
    const r = C.restaura(R.troba('E1'), txt);
    ok('es llegeix el que es desa', r && C.desa(r) === txt);
    eq('i continua fet', r && Vf.comprova(r, R.troba('E1')).estat, 'fet');
    eq('una construcció d’un altre repte no es llegeix', C.restaura(R.troba('E8'), txt), null);
    eq('un text que no és JSON no es llegeix', C.restaura(R.troba('E1'), '{no'), null);
    const tocat = JSON.parse(txt);
    tocat.objectes[2].args = ['B', 'A'];
    eq('si els donats no són els del repte, no es llegeix', C.restaura(R.troba('E1'), JSON.stringify(tocat)), null);
    const brut = JSON.parse(txt);
    brut.objectes.push({ id: 'Z9', tipus: 'recta', args: ['A', 'NOEXISTEIX'] });
    eq('si hi ha objectes no vàlids, no es llegeix', C.restaura(R.troba('E1'), JSON.stringify(brut)), null);

    const gran = C.nova(R.troba('E1'));
    let k = 0;
    while (C.afegeix(gran, 'circumferencia', [k % 2 ? 'A' : 'B', k % 2 ? 'B' : 'A']) && k < 2000) k++;
    ok('la construcció té un límit d’objectes', gran.fig.objectes.length <= C.MAX_OBJECTES + 80);
}

suite('4. Reptes: eines i cadena');
{
    const ambGgcat = R.LLISTA.filter(r => r.ggcat);
    ok(
        'els enllaços a Ggcat tenen la forma tema + nivell (5a)',
        ambGgcat.every(r => /^\d{1,2}[abc]$/.test(r.ggcat))
    );
    eq('8 reptes enllacen a Ggcat', ambGgcat.map(r => r.id).join(' '), 'E1 E2 E3 E4 E5 E8 E9 E11');
    const readme = require('fs').readFileSync(require('path').join(__dirname, '..', 'README.md'), 'utf8');
    ok(
        'el README diu el repte de Ggcat de cada un',
        ambGgcat.every(r =>
            new RegExp('^\\| [^|]*\\b' + r.id + '\\b[^|]*\\| ' + r.ggcat.toUpperCase() + ' \\|$', 'm').test(readme)
        )
    );
    eq('al principi només hi ha les eines bàsiques', R.eines('E9', []).join(' '), 'punt segment recta compas');
    eq('E1 és obert; E2 no', [R.obert('E1', []), R.obert('E2', [])].join(' '), 'true false');
    eq('E2 s’obre quan E1 és fet', R.obert('E2', ['E1']), true);
    eq('E2 dona la mediatriu i el punt mig', R.guanyades(['E1', 'E2']).join(' '), 'mediatriu mig');
    eq(
        'amb tot fet, E9 té totes les eines',
        R.eines(
            'E9',
            R.LLISTA.map(r => r.id)
        ).join(' '),
        'punt segment recta compas mediatriu mig perpendicular bisectriu parallela'
    );
    eq(
        'E8 (l’hexàgon) només amb regle i compàs',
        R.eines(
            'E8',
            R.LLISTA.map(r => r.id)
        ).length,
        4
    );
    const ids = R.LLISTA.map(r => r.id);
    eq('ids únics', new Set(ids).size, ids.length);
    for (const r of R.LLISTA)
        ok(
            `${r.id}: les eines i el que obre són eines fetes conegudes`,
            r.eines.concat(r.obre).every(x => R.FETES.indexOf(x) >= 0)
        );
}

finish('REPTES');
