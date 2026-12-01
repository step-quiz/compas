/**
 * ============================================================================
 * PROJECTE: compas (Step Quiz, vanilla JS)
 * FITXER: js/ui/app.js
 * ROL: El controlador de index.html: la llista de reptes, les eines, els
 *      passos de cada eina (quins punts o rectes cal tocar), desfer, tornar a
 *      començar, la pista, moure els punts donats i el veredicte.
 *   Desa a localStorage (sempre amb try/catch i validant el que es llegeix):
 *     compas:v1:fets   → ['E1', …] els reptes fets
 *     compas:v1:obres  → { E1: '<construcció de GeoMotor en JSON>', … }
 *     compas:v1:actual → 'E3' el darrer repte obert
 * ARQUITECTURA: Script clàssic. Fa servir GeoMotor, Construccio, Verifica,
 *      Reptes, Textos i Tauler (carregats abans a index.html).
 * DEPENDÈNCIES: js/motor/geo-motor.js, js/motor/construccio.js,
 *      js/motor/verifica.js, js/motor/reptes.js, js/ui/textos.js, js/ui/tauler.js
 * ============================================================================
 */
(function () {
    'use strict';
    var GM = window.GeoMotor,
        C = window.Construccio,
        Vf = window.Verifica,
        R = window.Reptes,
        T = window.Textos;

    var CLAU = { fets: 'compas:v1:fets', obres: 'compas:v1:obres', actual: 'compas:v1:actual' };
    // Què cal tocar per a cada eina: P un punt (si no n'hi ha, se'n fa un), L una línia.
    var ENTRADES = {
        punt: ['lloc'],
        segment: ['P', 'P'],
        recta: ['P', 'P'],
        compas: ['P', 'P'],
        mediatriu: ['P', 'P'],
        mig: ['P', 'P'],
        perpendicular: ['L', 'P'],
        parallela: ['L', 'P'],
        bisectriu: ['P', 'P', 'P'],
        mou: [],
    };
    var TIPUS = {
        segment: 'segment',
        recta: 'recta',
        compas: 'circumferencia',
        mediatriu: 'mediatriu',
        mig: 'punt-mig',
        perpendicular: 'perpendicular',
        parallela: 'parallela',
        bisectriu: 'bisectriu',
    };
    var NOM_TIPUS = {
        recta: 'Recta',
        segment: 'Segment',
        semirecta: 'Semirecta',
        circumferencia: 'Circumferència',
        mediatriu: 'Mediatriu',
        perpendicular: 'Perpendicular',
        parallela: 'Paral·lela',
        bisectriu: 'Bisectriu',
    };

    // ── Desar ──────────────────────────────────────────────────────────────
    function llegeix(clau) {
        try {
            var t = localStorage.getItem(clau);
            return t === null ? null : JSON.parse(t);
        } catch (e) {
            return null;
        }
    }
    function escriu(clau, valor) {
        try {
            localStorage.setItem(clau, JSON.stringify(valor));
        } catch (e) {
            /* sense localStorage (navegació privada, ple…): no es desa */
        }
    }
    function fetsDesats() {
        var f = llegeix(CLAU.fets);
        if (!Array.isArray(f)) return [];
        return f.filter(function (id, i) {
            return typeof id === 'string' && R.troba(id) && f.indexOf(id) === i;
        });
    }
    function obresDesades() {
        var o = llegeix(CLAU.obres);
        return o && typeof o === 'object' && !Array.isArray(o) ? o : {};
    }

    // ── Estat ──────────────────────────────────────────────────────────────
    var S = {
        fets: fetsDesats(),
        repte: null,
        estat: null,
        valors: {},
        eina: 'compas',
        entrada: [],
        inici: 0,
        pila: [],
        previ: null,
        ressaltats: [],
        pista: false,
        arrossega: null,
        esborraSegur: false,
        darrerVeredicte: null,
    };

    var $ = function (id) {
        return document.getElementById(id);
    };
    var tauler;

    function recalcula(anterior) {
        S.valors = GM.avalua(S.estat.fig, anterior ? { anterior: S.valors } : undefined).valors;
    }

    function desaObra() {
        var o = obresDesades();
        o[S.repte.id] = C.desa(S.estat);
        escriu(CLAU.obres, o);
    }

    function carrega(id) {
        var rep = R.troba(id);
        if (!rep || !R.obert(id, S.fets)) rep = R.LLISTA[0];
        S.repte = rep;
        var desada = obresDesades()[rep.id];
        S.estat = (typeof desada === 'string' && C.restaura(rep, desada)) || C.nova(rep);
        S.entrada = [];
        S.pila = [];
        S.previ = null;
        S.pista = false;
        S.esborraSegur = false;
        S.darrerVeredicte = null;
        var eines = R.eines(rep.id, S.fets);
        if (eines.indexOf(S.eina) < 0) S.eina = 'compas';
        escriu(CLAU.actual, rep.id);
        recalcula();
        pintaReptes();
        pintaEines();
        $('titol-repte').textContent = R.LLISTA.indexOf(rep) + 1 + '. ' + T.reptes[rep.id].nom;
        $('enunciat').textContent = T.reptes[rep.id].enunciat;
        var a = $('enllac-ggcat');
        $('ggcat').hidden = !rep.ggcat;
        if (rep.ggcat) {
            a.href = a.getAttribute('data-base') + rep.ggcat + '.html';
            a.textContent = T.missatges.ggcat(rep.ggcat.toUpperCase());
        }
        comprova(true);
        pinta();
    }

    // ── Llista de reptes i eines ───────────────────────────────────────────
    function pintaReptes() {
        var nav = $('reptes');
        nav.textContent = '';
        R.LLISTA.forEach(function (r, i) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'repte' + (r === S.repte ? ' actual' : '') + (S.fets.indexOf(r.id) >= 0 ? ' fet' : '');
            var obert = R.obert(r.id, S.fets);
            b.disabled = !obert;
            if (r === S.repte) b.setAttribute('aria-current', 'step');
            var fet = S.fets.indexOf(r.id) >= 0;
            b.textContent = i + 1 + (fet ? ' ✓' : '');
            b.title = T.reptes[r.id].nom + (obert ? '' : ' · ' + T.missatges.tancat);
            b.setAttribute('aria-label', i + 1 + '. ' + T.reptes[r.id].nom + (fet ? ' (fet)' : ''));
            b.addEventListener('click', function () {
                carrega(r.id);
            });
            nav.appendChild(b);
        });
    }

    function pintaEines() {
        var caixa = $('eines');
        caixa.textContent = '';
        R.eines(S.repte.id, S.fets)
            .concat(['mou'])
            .forEach(function (e) {
                var b = document.createElement('button');
                b.type = 'button';
                b.className = 'eina eina-' + e;
                b.setAttribute('aria-pressed', String(e === S.eina));
                b.textContent = T.eines[e].nom;
                b.addEventListener('click', function () {
                    triaEina(e);
                });
                caixa.appendChild(b);
            });
    }

    function triaEina(e) {
        S.eina = e;
        S.entrada = [];
        S.previ = null;
        Array.prototype.forEach.call($('eines').children, function (b) {
            b.setAttribute('aria-pressed', String(b.classList.contains('eina-' + e)));
        });
        netejaAvis();
        pinta();
    }

    /** Treu els avisos (no el «Fet!», que es queda mentre la construcció el compleix). */
    function netejaAvis() {
        if (!$('feedback').classList.contains('be')) avis('');
    }

    // ── Dibuix ─────────────────────────────────────────────────────────────
    function noms() {
        var n = {},
            k = { punt: 0, tall: 0 },
            compta = {};
        C.punts(S.estat, S.valors).forEach(function (p) {
            if (p.donat && !p.tall) n[p.id] = 'Punt ' + p.id;
            else if (p.tall) n[p.id] = 'Punt de tall ' + ++k.tall;
            else n[p.id] = 'Punt ' + ++k.punt;
        });
        S.estat.fig.objectes.forEach(function (o) {
            if (!C.esCorba(S.estat, o.id)) return;
            var nom = NOM_TIPUS[o.tipus] || 'Línia';
            if (C.esDonat(S.estat, o.id)) {
                n[o.id] =
                    o.tipus === 'circumferencia'
                        ? 'Circumferència de centre ' + o.args[0]
                        : nom + ' ' + o.args.join('');
            } else {
                compta[nom] = (compta[nom] || 0) + 1;
                n[o.id] = nom + ' ' + compta[nom];
            }
        });
        return n;
    }

    function arrossegables() {
        if (S.eina !== 'mou') return [];
        return S.estat.fig.objectes
            .filter(function (o) {
                return S.estat.lliures.indexOf(o.id) >= 0 || (o.tipus === 'punt' && !C.esDonat(S.estat, o.id));
            })
            .map(function (o) {
                return o.id;
            });
    }

    function pinta() {
        var pts = C.punts(S.estat, S.valors).map(function (p) {
            var o = C.objecte(S.estat, p.id);
            p.etiqueta = o && o.etiqueta ? o.etiqueta.text : '';
            return p;
        });
        var seguent = ENTRADES[S.eina][S.entrada.length];
        tauler.dibuixa({
            punts: pts,
            corbes: C.corbes(S.estat, S.valors),
            seleccionats: S.entrada,
            ressaltats: S.ressaltats
                .map(function (id) {
                    return S.valors[id];
                })
                .filter(Boolean),
            previ: S.previ,
            corbesFocus: seguent === 'L',
            arrossegables: arrossegables(),
            noms: noms(),
        });
        var passos = T.eines[S.eina].passos;
        $('pas').textContent = passos[Math.min(S.entrada.length, passos.length - 1)];
        $('desfes').disabled = !S.entrada.length && S.estat.fig.objectes.length <= S.estat.donats.length;
        $('pista').textContent = S.pista ? T.botons.amagaPista : T.botons.pista;
        $('pista').setAttribute('aria-expanded', String(S.pista));
        $('text-pista').textContent = S.pista ? T.reptes[S.repte.id].pista : '';
        $('text-pista').hidden = !S.pista;
        $('esborra').textContent = S.esborraSegur ? T.botons.esborraSegur : T.botons.esborra;
        var i = R.LLISTA.indexOf(S.repte);
        var seg = R.LLISTA[i + 1];
        $('seguent').hidden = !(seg && R.obert(seg.id, S.fets));
    }

    function avis(text, tipus) {
        var a = $('feedback');
        a.textContent = text;
        a.className = 'feedback' + (text ? ' ' + (tipus || 'info') : '');
    }
    function anuncia(text) {
        $('anunci').textContent = text;
    }

    // ── Veredicte ──────────────────────────────────────────────────────────
    function comprova(silenci) {
        var v = Vf.comprova(S.estat, S.repte);
        S.ressaltats = v.estat === 'fet' ? v.ids : [];
        if (v.estat === 'fet') {
            var nou = S.fets.indexOf(S.repte.id) < 0;
            var text = T.reptes[S.repte.id].fet;
            if (nou) {
                S.fets.push(S.repte.id);
                escriu(CLAU.fets, S.fets);
                var guanya = S.repte.obre.map(function (e) {
                    return T.eines[e].nom;
                });
                if (guanya.length) text += ' ' + T.missatges.einaNova(guanya.join(' i '));
                if (S.fets.length === R.LLISTA.length) text += ' ' + T.missatges.totFet;
                pintaReptes();
            }
            if (nou || $('feedback').textContent.indexOf(T.reptes[S.repte.id].fet) !== 0) avis(text, 'be');
        } else if (v.estat === 'nomesAqui') {
            if (!silenci) avis(T.missatges.nomesAqui, 'info');
        } else if (S.darrerVeredicte === 'fet' || S.darrerVeredicte === 'nomesAqui') avis('');
        S.darrerVeredicte = v.estat;
    }

    // ── Construir ──────────────────────────────────────────────────────────
    function tolerancies() {
        var px = tauler.pxPerCm();
        return { p: 18 / px, c: 12 / px };
    }

    /** L'id del punt on s'ha tocat; si no n'hi ha, en fa un (sobre la corba tocada o lliure). */
    function puntA(P, hit) {
        if (hit && hit.tipus === 'punt') return hit.id;
        var v = S.estat.fig.vista;
        if (hit && hit.tipus === 'corba')
            return C.afegeix(S.estat, 'punt-sobre', [hit.id, C.parametreSobre(S.valors[hit.id], P)]);
        if (!P || P.x < v.x0 || P.x > v.x1 || P.y < v.y0 || P.y > v.y1) return null;
        return C.afegeix(S.estat, 'punt', [Math.round(P.x * 100) / 100, Math.round(P.y * 100) / 100]);
    }

    function jaHiEs(tipus, args) {
        return S.estat.fig.objectes.some(function (o) {
            if (o.tipus !== tipus) return false;
            if (o.args.join() === args.join()) return true;
            var simetric = ['segment', 'recta', 'mediatriu', 'punt-mig'].indexOf(tipus) >= 0;
            return simetric && o.args.slice().reverse().join() === args.join();
        });
    }

    function entra(P, hit) {
        var entrades = ENTRADES[S.eina];
        var que = entrades[S.entrada.length];
        if (!que) return;
        if (!S.entrada.length) S.inici = S.estat.fig.objectes.length;
        recalcula();
        if (que === 'L') {
            if (!hit || hit.tipus !== 'corba' || GM.classe(C.objecte(S.estat, hit.id).tipus) !== 'linia') {
                avis(T.missatges.tocaRecta, 'info');
                return;
            }
            S.entrada.push(hit.id);
        } else {
            var id = puntA(P, hit);
            if (id === null) {
                if (S.estat.fig.objectes.length >= C.MAX_OBJECTES) avis(T.missatges.massaGran, 'error');
                return;
            }
            if (que === 'P' && S.entrada.indexOf(id) >= 0) {
                avis(T.missatges.unAltre, 'info');
                return;
            }
            S.entrada.push(id);
        }
        netejaAvis();
        if (S.entrada.length === entrades.length) acaba();
        else {
            recalcula();
            pinta();
        }
    }

    function acaba() {
        var args = S.entrada.slice();
        S.entrada = [];
        S.previ = null;
        var nou = true;
        if (S.eina !== 'punt') {
            var tipus = TIPUS[S.eina];
            if (jaHiEs(tipus, args)) {
                avis(T.missatges.jaHiEs, 'info');
                nou = false;
            } else if (C.afegeix(S.estat, tipus, args) === null) {
                avis(T.missatges.massaGran, 'error');
                nou = false;
            }
        }
        if (S.estat.fig.objectes.length > S.inici) S.pila.push(S.inici);
        if (nou) anuncia(T.anuncis.fet(T.eines[S.eina].nom));
        S.esborraSegur = false;
        recalcula();
        desaObra();
        comprova(false);
        pinta();
    }

    function desfes() {
        if (S.entrada.length) {
            C.retalla(S.estat, S.inici);
            S.entrada = [];
        } else if (S.pila.length) C.retalla(S.estat, S.pila.pop());
        else {
            // construcció llegida de localStorage: es desfà l'últim objecte de l'alumne (i els seus talls)
            var obs = S.estat.fig.objectes;
            for (var i = obs.length - 1; i >= S.estat.donats.length; i--)
                if (obs[i].tipus !== 'interseccio') {
                    C.retalla(S.estat, i);
                    break;
                }
        }
        S.previ = null;
        S.esborraSegur = false;
        recalcula();
        desaObra();
        anuncia(T.anuncis.desfet);
        comprova(false);
        pinta();
    }

    function esborra() {
        if (!S.esborraSegur) {
            S.esborraSegur = true;
            avis(T.missatges.segur, 'info');
            pinta();
            return;
        }
        S.estat = C.nova(S.repte);
        S.entrada = [];
        S.pila = [];
        S.esborraSegur = false;
        recalcula();
        desaObra();
        anuncia(T.anuncis.esborrat);
        avis('');
        comprova(true);
        pinta();
    }

    // ── Moure els punts ────────────────────────────────────────────────────
    function mouA(id, P) {
        var o = C.objecte(S.estat, id);
        if (!o) return;
        var v = S.estat.fig.vista;
        if (o.tipus === 'punt') {
            o.args[0] = Math.max(v.x0, Math.min(v.x1, P.x));
            o.args[1] = Math.max(v.y0, Math.min(v.y1, P.y));
        } else if (o.tipus === 'punt-sobre') {
            var sobre = S.valors[o.args[0]];
            if (sobre) o.args[1] = C.parametreSobre(sobre, P);
        }
        recalcula(true);
    }
    function deixaDeMoure() {
        GM.fixaBranques(S.estat.fig, GM.avalua(S.estat.fig, { anterior: S.valors }));
        recalcula();
        desaObra();
        comprova(false);
        pinta();
    }

    // ── Esdeveniments del tauler ───────────────────────────────────────────
    function cbTauler() {
        return {
            toca: function (P) {
                if (S.eina === 'mou') return;
                var tol = tolerancies();
                var que = ENTRADES[S.eina][S.entrada.length];
                entra(P, C.mesProper(S.estat, S.valors, P, tol.p, tol.c, que === 'L' ? 'linia' : undefined));
            },
            passa: function (P) {
                var anterior = S.previ;
                S.previ = null;
                if (P && S.entrada.length === 1 && ['segment', 'recta', 'compas'].indexOf(S.eina) >= 0) {
                    var a = S.valors[S.entrada[0]];
                    var tol = tolerancies();
                    var hit = C.mesProper(S.estat, S.valors, P, tol.p, 0);
                    var q = hit && hit.tipus === 'punt' ? S.valors[hit.id] : P;
                    if (a && GM.V.dist(a, q) > 1e-6)
                        S.previ = S.eina === 'compas' ? { c: a, r: GM.V.dist(a, q) } : { tipus: S.eina, p: a, q: q };
                }
                if (anterior || S.previ) pinta();
            },
            comenca: function (P) {
                if (S.eina !== 'mou') return false;
                var tol = tolerancies();
                var hit = C.mesProper(S.estat, S.valors, P, tol.p, 0);
                if (!hit || arrossegables().indexOf(hit.id) < 0) return false;
                S.arrossega = hit.id;
                return true;
            },
            arrossega: function (P) {
                if (!S.arrossega) return;
                mouA(S.arrossega, P);
                pinta();
            },
            deixa: function () {
                S.arrossega = null;
                deixaDeMoure();
            },
            triaId: function (id) {
                if (S.eina === 'mou') return;
                var o = C.objecte(S.estat, id);
                if (!o) return;
                var hit = { tipus: GM.classe(o.tipus) === 'punt' ? 'punt' : 'corba', id: id };
                entra(S.valors[id], hit);
            },
            fletxa: function (id, dx, dy) {
                if (S.eina !== 'mou' || arrossegables().indexOf(id) < 0) return false;
                var p = S.valors[id];
                if (!p) return false;
                mouA(id, { x: p.x + dx, y: p.y + dy });
                deixaDeMoure();
                return true;
            },
        };
    }

    function inicia() {
        tauler = window.Tauler.crea($('tauler'), C.VISTA, cbTauler());
        $('desfes').textContent = T.botons.desfes;
        $('seguent').textContent = T.botons.seguent;
        $('desfes').addEventListener('click', desfes);
        $('esborra').addEventListener('click', esborra);
        $('pista').addEventListener('click', function () {
            S.pista = !S.pista;
            pinta();
        });
        $('seguent').addEventListener('click', function () {
            var seg = R.LLISTA[R.LLISTA.indexOf(S.repte) + 1];
            if (seg) carrega(seg.id);
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && S.entrada.length) {
                C.retalla(S.estat, S.inici);
                S.entrada = [];
                S.previ = null;
                recalcula();
                pinta();
            }
        });
        // compas.step-quiz.net/#E2 obre el repte E2 (hi enllaça Ggcat), si ja és obert
        var demanat = /^#(E\d{1,2})$/.exec(location.hash || '');
        var actual = llegeix(CLAU.actual);
        if (demanat && R.troba(demanat[1])) {
            if (R.obert(demanat[1], S.fets)) actual = demanat[1];
            else
                setTimeout(function () {
                    avis(T.missatges.tancat, 'info');
                }, 0);
        }
        carrega(typeof actual === 'string' ? actual : 'E1');
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inicia);
    else inicia();
})();
