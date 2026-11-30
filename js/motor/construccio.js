/**
 * ============================================================================
 * PROJECTE: compas (Step Quiz, vanilla JS)
 * FITXER: js/motor/construccio.js
 * ROL: La construcció de l'alumne sobre GeoMotor: posa els objectes donats
 *      d'un repte, afegeix rectes, segments i circumferències i, per a cada
 *      corba nova, els seus punts de tall amb totes les anteriors (tipus
 *      'interseccio', les dues branques). Així qualsevol pas es pot fer
 *      triant punts que ja hi són (també amb el teclat).
 *      També: punts visibles sense repeticions, cerca del punt o la corba més
 *      propers, desfer (la construcció només creix: es retalla) i desar/llegir.
 * ARQUITECTURA: Pur, sense DOM (es prova amb Node). Script clàssic amb
 *      exportació dual (window.Construccio o module.exports).
 *   estat: { fig, donats: [ids], lliures: [ids dels punts donats que es poden moure] }
 *   Un punt de tall és qualsevol objecte de tipus 'interseccio' (l'alumne no
 *   en crea mai cap a mà).
 * DEPENDÈNCIES: GeoMotor (js/motor/geo-motor.js)
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    var GM = typeof module === 'object' && module.exports ? require('./geo-motor.js') : arrel.GeoMotor;
    var api = fabrica(GM);
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Construccio = api;
})(typeof self !== 'undefined' ? self : this, function (GM) {
    'use strict';

    var V = GM.V;
    var VISTA = { x0: 0, y0: 0, x1: 12, y1: 9 };
    var MAX_OBJECTES = 900; // una construcció que creix sense fre no bloqueja el navegador

    function esCorba(fig, id) {
        var o = objecte(fig, id);
        var c = o && GM.classe(o.tipus);
        return c === 'linia' || c === 'cercle';
    }
    function objecte(fig, id) {
        for (var i = 0; i < fig.objectes.length; i++) if (fig.objectes[i].id === id) return fig.objectes[i];
        return null;
    }

    /** Els punts de tall de la corba id amb totes les corbes anteriors. */
    function talls(fig, id) {
        var nous = [];
        var o = objecte(fig, id);
        var cA = GM.classe(o.tipus);
        fig.objectes.slice().forEach(function (b) {
            if (b.id === id || !esCorba(fig, b.id)) return;
            if (fig.objectes.indexOf(b) > fig.objectes.indexOf(o)) return;
            var cB = GM.classe(b.tipus);
            var branques = cA === 'linia' && cB === 'linia' ? [0] : [0, 1];
            branques.forEach(function (br) {
                nous.push(GM.afegeix(fig, 'interseccio', [b.id, id, br], { etiqueta: null }).id);
            });
        });
        return nous;
    }

    /**
     * Un estat nou per a un repte. repte.donats: [{ id, tipus, args, lliure? }] (en ordre).
     * Els punts donats porten la lletra de l'id com a etiqueta.
     */
    function nova(repte) {
        var fig = GM.nova({ x0: VISTA.x0, y0: VISTA.y0, x1: VISTA.x1, y1: VISTA.y1 });
        var donats = [],
            lliures = [];
        repte.donats.forEach(function (d) {
            var punt = GM.classe(d.tipus) === 'punt';
            GM.afegeix(fig, d.tipus, d.args.slice(), {
                id: d.id,
                etiqueta: punt ? { text: d.id, desplacament: [0.18, 0.18] } : null,
            });
            donats.push(d.id);
            if (d.lliure) lliures.push(d.id);
        });
        // els talls entre les corbes donades (els vèrtexs d'un triangle, per exemple)
        repte.donats.forEach(function (d) {
            if (esCorba(fig, d.id))
                talls(fig, d.id).forEach(function (t) {
                    donats.push(t);
                });
        });
        return { fig: fig, donats: donats, lliures: lliures };
    }

    /**
     * Afegeix un objecte de l'alumne. Si és una corba, n'afegeix els punts de tall.
     * @returns {string|null} l'id de l'objecte nou (null si la construcció ja és massa gran)
     */
    function afegeix(estat, tipus, args) {
        if (estat.fig.objectes.length >= MAX_OBJECTES) return null;
        var o = GM.afegeix(estat.fig, tipus, args, { etiqueta: null });
        if (esCorba(estat.fig, o.id)) talls(estat.fig, o.id);
        return o.id;
    }

    /** Desfà fins a tenir n objectes (la construcció només creix; els donats no es toquen). */
    function retalla(estat, n) {
        var min = estat.donats.length;
        estat.fig.objectes.length = Math.max(min, Math.min(n, estat.fig.objectes.length));
    }

    function esDonat(estat, id) {
        return estat.donats.indexOf(id) >= 0;
    }

    /**
     * Els punts que es veuen: definits i sense repetir (un punt de tall que cau sobre un punt
     * anterior no es dibuixa). Els donats van primer.
     * @returns {Array<{ id, x, y, donat, tall }>}
     */
    function punts(estat, valors) {
        var esc = GM.escala(estat.fig),
            tol = 1e-7 * esc,
            out = [];
        estat.fig.objectes.forEach(function (o) {
            if (GM.classe(o.tipus) !== 'punt') return;
            var p = valors[o.id];
            if (!p) return;
            for (var i = 0; i < out.length; i++) if (V.dist(out[i], p) <= tol) return;
            out.push({ id: o.id, x: p.x, y: p.y, donat: esDonat(estat, o.id), tall: o.tipus === 'interseccio' });
        });
        return out;
    }

    /** Les corbes definides: [{ id, tipus, valor, donat }]. */
    function corbes(estat, valors) {
        var out = [];
        estat.fig.objectes.forEach(function (o) {
            if (!esCorba(estat.fig, o.id) || !valors[o.id]) return;
            out.push({ id: o.id, tipus: o.tipus, valor: valors[o.id], donat: esDonat(estat, o.id) });
        });
        return out;
    }

    /** Distància del punt P a una corba (línia segons el seu tipus, o circumferència). */
    function distancia(valor, P) {
        if (valor.c) return Math.abs(V.dist(valor.c, P) - valor.r);
        var t = GM.parametre(valor, P);
        if (valor.tipus === 'segment') t = Math.max(0, Math.min(1, t));
        else if (valor.tipus === 'semirecta') t = Math.max(0, t);
        return V.dist(P, V.add(valor.p, V.mul(V.sub(valor.q, valor.p), t)));
    }

    /** El paràmetre de 'punt-sobre' per al punt de la corba més proper a P. */
    function parametreSobre(valor, P) {
        if (valor.c) return V.angle(V.sub(P, valor.c));
        var t = GM.parametre(valor, P);
        if (valor.tipus === 'segment') t = Math.max(0, Math.min(1, t));
        else if (valor.tipus === 'semirecta') t = Math.max(0, t);
        return t;
    }

    /**
     * El més proper a P: primer els punts (dins de tolP), després les corbes (dins de tolC).
     * nomes: 'linia' per acceptar només línies.
     * @returns {{ tipus: 'punt'|'corba', id } | null}
     */
    function mesProper(estat, valors, P, tolP, tolC, nomes) {
        var millor = null,
            dmin = Infinity;
        if (nomes !== 'linia')
            punts(estat, valors).forEach(function (q) {
                var d = V.dist(q, P);
                if (d <= tolP && d < dmin) {
                    dmin = d;
                    millor = { tipus: 'punt', id: q.id };
                }
            });
        if (millor) return millor;
        corbes(estat, valors).forEach(function (c) {
            if (nomes === 'linia' && c.valor.c) return;
            var d = distancia(c.valor, P);
            if (d <= tolC && d < dmin) {
                dmin = d;
                millor = { tipus: 'corba', id: c.id };
            }
        });
        return millor;
    }

    /** El text per desar la construcció. */
    function desa(estat) {
        return GM.serialitza(estat.fig);
    }

    /**
     * Llegeix una construcció desada per al repte. Només l'accepta si comença amb els mateixos
     * objectes donats (mateix id i tipus) i no se n'ha descartat res; si no, null.
     */
    function restaura(repte, text) {
        try {
            var base = nova(repte);
            var r = GM.llegeix(text);
            if (r.descartats.length || r.fig.objectes.length > MAX_OBJECTES) return null;
            for (var i = 0; i < base.donats.length; i++) {
                var a = base.fig.objectes[i],
                    b = r.fig.objectes[i];
                if (!b || a.id !== b.id || a.tipus !== b.tipus) return null;
                if (a.tipus !== 'punt' && a.tipus !== 'punt-sobre' && JSON.stringify(a.args) !== JSON.stringify(b.args))
                    return null;
            }
            // els objectes de l'alumne no poden ser donats d'un altre tipus (cap 'punt-sobre' amb
            // arguments estranys, etc.): ja ho garanteix GM.llegeix (arguments vàlids i anteriors)
            r.fig.vista = base.fig.vista;
            return { fig: r.fig, donats: base.donats, lliures: base.lliures };
        } catch (e) {
            return null;
        }
    }

    return {
        VISTA: VISTA,
        MAX_OBJECTES: MAX_OBJECTES,
        nova: nova,
        afegeix: afegeix,
        retalla: retalla,
        esDonat: esDonat,
        esCorba: function (estat, id) {
            return esCorba(estat.fig, id);
        },
        objecte: function (estat, id) {
            return objecte(estat.fig, id);
        },
        punts: punts,
        corbes: corbes,
        distancia: distancia,
        parametreSobre: parametreSobre,
        mesProper: mesProper,
        desa: desa,
        restaura: restaura,
    };
});
