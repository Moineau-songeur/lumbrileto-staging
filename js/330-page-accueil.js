/* =====================================================================
 *  Page d'accueil — injection du contenu
 * ---------------------------------------------------------------------
 *  Le contenu visuel de l'accueil (la carte, les blocs, les tops) vit
 *  dans une page du panneau d'administration et non dans un template :
 *  index_body.tpl va le chercher en AJAX et remplace .panel.introduction.
 *
 *  Ce module remplace le <script> qui était en ligne dans index_body.tpl.
 *  Il fait deux choses que l'ancien ne faisait pas :
 *
 *    - il initialise le bloc « derniers sujets » APRÈS l'injection, au
 *      lieu de compter sur une copie du script dans la page injectée ;
 *    - il n'a plus besoin de neutraliser jQuery par
 *      data.replace('1.7.2/jquery.min.js','') : la page ne recharge plus
 *      ni jQuery ni AngularJS, qui sont déjà là.
 * ===================================================================== */

(function () {
    'use strict';

    var URL_ACCUEIL = '/h7-page-d-accueil-lumbrileto';

    /* Écouteur natif et non jQuery(function () {…}) : jQuery exécute tous
       ses gestionnaires « ready » dans une seule boucle, et l'exception de
       l'un empêche les suivants. Voir 320-sous-categories-accueil.js. */
    function demarrer() {
        var $ = window.jQuery;
        if (!$) { return; }

        var $cible = $('.panel.introduction');
        if (!$cible.length) { return; }   // pas sur l'accueil

        $.get(URL_ACCUEIL)
            .done(function (contenu) {
                $cible.html(contenu);

                if (typeof window.initDerniersSujets === 'function') {
                    window.initDerniersSujets();
                }
            })
            .fail(function () {
                console.error('[accueil] contenu introuvable : ' + URL_ACCUEIL);
            });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', demarrer);
    } else {
        demarrer();
    }
}());
