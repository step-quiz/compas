/**
 * ============================================================================
 * PROJECTE: compas (Step Quiz, vanilla JS)
 * FITXER: js/ui/textos.js
 * ROL: Tots els textos que veu l'alumne (en català, curts: ≤ 40 paraules,
 *      ho comprova tests/repo.test.js). Textos propis: no se'n copia cap de
 *      Mathigon ni d'Euclidea (decisió D2 de step-quiz-commons/docs/PECES.md).
 *      El veredicte és «Fet!» i una frase, mai punts ni comptes (D3).
 * ARQUITECTURA: Dades pures. Script clàssic amb exportació dual.
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    var api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Textos = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    return {
        eines: {
            punt: { nom: 'Punt', passos: ['Toca on vols el punt: en un lloc buit o sobre una línia.'] },
            segment: { nom: 'Segment', passos: ['Toca el primer extrem.', 'Toca l’altre extrem.'] },
            recta: { nom: 'Recta', passos: ['Toca un punt de la recta.', 'Toca un altre punt de la recta.'] },
            compas: {
                nom: 'Compàs',
                passos: ['Toca el centre.', 'Toca un punt per on ha de passar la circumferència.'],
            },
            mediatriu: { nom: 'Mediatriu', passos: ['Toca un extrem del segment.', 'Toca l’altre extrem.'] },
            mig: { nom: 'Punt mig', passos: ['Toca un extrem del segment.', 'Toca l’altre extrem.'] },
            perpendicular: { nom: 'Perpendicular', passos: ['Toca la recta.', 'Toca el punt per on ha de passar.'] },
            parallela: { nom: 'Paral·lela', passos: ['Toca la recta.', 'Toca el punt per on ha de passar.'] },
            bisectriu: {
                nom: 'Bisectriu',
                passos: ['Toca un punt d’un costat de l’angle.', 'Toca el vèrtex.', 'Toca un punt de l’altre costat.'],
            },
            mou: {
                nom: 'Mou',
                passos: [
                    'Arrossega un punt donat (o tria’l i fes servir les fletxes) i mira si la construcció aguanta.',
                ],
            },
        },

        reptes: {
            E1: {
                nom: 'Triangle equilàter',
                enunciat:
                    'Construeix un triangle equilàter que tingui el segment AB com a costat: n’hi ha prou de trobar el tercer vèrtex.',
                pista: 'Els punts que són a la distància AB del punt A formen una circumferència. I els que són a la distància AB de B?',
                fet: 'Fet! El tercer vèrtex és als dos cercles: és tan lluny de A i de B com A ho és de B.',
            },
            E2: {
                nom: 'Mediatriu i punt mig',
                enunciat:
                    'Construeix només amb regle i compàs la mediatriu del segment AB: la recta dels punts que són a la mateixa distància de A i de B.',
                pista: 'Fes dues circumferències iguals, una amb centre A i l’altra amb centre B. Els dos punts on es tallen són a la mateixa distància de A i de B.',
                fet: 'Fet! La mediatriu talla el segment AB just pel seu punt mig.',
            },
            E3: {
                nom: 'Perpendicular per un punt de la recta',
                enunciat:
                    'Construeix només amb regle i compàs la recta perpendicular a la recta AB que passa pel punt P.',
                pista: 'Busca dos punts de la recta que siguin a la mateixa distància de P: P en serà el punt mig.',
                fet: 'Fet! La perpendicular és la mediatriu de dos punts de la recta que són igual de lluny de P.',
            },
            E4: {
                nom: 'Perpendicular des d’un punt de fora',
                enunciat:
                    'Construeix només amb regle i compàs la recta perpendicular a la recta AB que passa pel punt P, que no és a la recta.',
                pista: 'Una circumferència amb centre P talla la recta en dos punts. Quina recta és a la mateixa distància de tots dos?',
                fet: 'Fet! La perpendicular per P és la mediatriu dels dos punts on un cercle de centre P talla la recta.',
            },
            E5: {
                nom: 'Bisectriu',
                enunciat:
                    'Construeix només amb regle i compàs la bisectriu de l’angle AOB: la recta que el parteix en dos angles iguals.',
                pista: 'Marca dos punts a la mateixa distància de O, un a cada costat de l’angle. On són els punts que són igual de lluny de tots dos?',
                fet: 'Fet! La bisectriu és l’eix de simetria de l’angle: cada punt seu és igual de lluny dels dos costats.',
            },
            E6: {
                nom: 'Paral·lela',
                enunciat: 'Construeix la recta paral·lela a la recta AB que passa pel punt P.',
                pista: 'Dues rectes perpendiculars a una mateixa recta són paral·leles entre si.',
                fet: 'Fet! La perpendicular d’una perpendicular és paral·lela a la recta del principi.',
            },
            E7: {
                nom: 'Quadrat',
                enunciat:
                    'Construeix un quadrat que tingui el segment AB com a costat: troba’n els altres dos vèrtexs.',
                pista: 'Els costats que surten de A i de B són perpendiculars a AB i tan llargs com AB.',
                fet: 'Fet! Quatre costats iguals i quatre angles rectes: és un quadrat.',
            },
            E8: {
                nom: 'Hexàgon regular',
                enunciat:
                    'Construeix els altres cinc vèrtexs de l’hexàgon regular que té un vèrtex a A i és inscrit en aquesta circumferència.',
                pista: 'El costat de l’hexàgon regular és igual al radi. Fes circumferències de radi OA amb el centre sobre la circumferència.',
                fet: 'Fet! L’hexàgon regular es parteix en sis triangles equilàters: el costat fa el mateix que el radi.',
            },
            E9: {
                nom: 'Circumferència circumscrita',
                enunciat: 'Construeix la circumferència que passa pels tres vèrtexs del triangle ABC.',
                pista: 'El centre és igual de lluny de A, de B i de C. On són els punts que són igual de lluny de A i de B?',
                fet: 'Fet! Les mediatrius dels costats es tallen en un punt igual de lluny dels tres vèrtexs: el circumcentre.',
            },
            E10: {
                nom: 'Tangent en un punt',
                enunciat: 'Construeix la recta tangent a la circumferència en el punt A.',
                pista: 'La tangent és perpendicular al radi en el punt on toca la circumferència.',
                fet: 'Fet! La tangent només toca la circumferència a A, i és perpendicular al radi OA.',
            },
            E11: {
                nom: 'Tangent des d’un punt de fora',
                enunciat: 'Construeix una recta que passi pel punt P i sigui tangent a la circumferència.',
                pista: 'Si T és el punt de tangència, l’angle OTP és recte. On són els punts des dels quals el segment OP es veu en angle recte?',
                fet: 'Fet! El punt de tangència veu OP en angle recte: és a la circumferència de diàmetre OP (Tales).',
            },
            E12: {
                nom: 'Tres parts iguals',
                enunciat: 'Divideix el segment AB en tres parts iguals: construeix els dos punts que el parteixen.',
                pista: 'Marca tres trossos iguals sobre la semirecta que surt de A. Després, unes rectes paral·leles porten la divisió fins a AB.',
                fet: 'Fet! Unes rectes paral·leles tallen trossos proporcionals sobre dues rectes (Tales).',
            },
        },

        missatges: {
            nomesAqui:
                'Aquí sembla que encaixa, però si mous els punts donats es desfà. Construeix-ho amb les eines, sense posar punts a ull.',
            einaNova: function (noms) {
                return 'Eina nova: ' + noms + '.';
            },
            tocaRecta: 'Toca una recta, un segment o una semirecta.',
            unAltre: 'Toca un altre punt.',
            jaHiEs: 'Això ja hi és.',
            massaGran: 'La construcció ja és molt gran. Desfés alguns passos o torna a començar.',
            segur: 'Torna-hi a clicar per esborrar-ho tot.',
            tancat: 'Primer fes el repte anterior.',
            ggcat: function (repte) {
                return 'El mateix tema, amb les eines fetes de GeoGebra: Repte ' + repte + ' de Ggcat';
            },
            totFet: 'Has fet tots els reptes. Pots tornar a qualsevol i moure els punts per veure que la construcció aguanta.',
        },

        anuncis: {
            fet: function (que) {
                return que + ' fet.';
            },
            desfet: 'Desfet.',
            esborrat: 'Has tornat a començar.',
        },

        botons: {
            desfes: 'Desfés',
            esborra: 'Torna a començar',
            esborraSegur: 'Segur?',
            pista: 'Pista',
            amagaPista: 'Amaga la pista',
            seguent: 'Repte següent',
        },
    };
});
