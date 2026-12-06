/* =====================================================================
 *  Avatars des listes (messagerie, résultats de recherche)
 * ---------------------------------------------------------------------
 *  Forumactif n'inclut pas l'avatar de l'auteur dans ses listes. Le forum
 *  le récupère en allant chercher la page de profil et en y prélevant
 *  l'image. Il n'existe pas d'API plus légère : c'est le seul moyen.
 *
 *  Ce module remplace DEUX blocs en ligne, à peu près identiques, qui
 *  vivaient dans privmsgs_body.tpl et search_results_topics.tpl. Seul le
 *  conteneur du lien changeait : .LISTdesc dans l'un, .LISTlast dans
 *  l'autre.
 *
 *  Deux défauts sont corrigés au passage :
 *
 *   1. AUCUNE GARDE. Le code faisait
 *          $(this).find(".LISTdesc a[href^='/u']")[0].href
 *      Une ligne écrite par un invité n'a pas de lien vers un profil :
 *      [0] vaut undefined, la lecture de .href lève une exception, et
 *      celle-ci sort du .each(). Résultat : le premier invité rencontré
 *      faisait perdre les avatars de TOUTES les lignes suivantes. Les
 *      listes de la messagerie et de la recherche en contiennent
 *      couramment.
 *
 *   2. UNE PAGE TÉLÉCHARGÉE PAR LIGNE. Le même correspondant revient
 *      souvent dans une boîte de réception, et le même auteur dans des
 *      résultats de recherche. On ne demande donc chaque profil qu'une
 *      fois, et toutes les lignes du même membre attendent la même
 *      requête.
 * ===================================================================== */

(function () {
    'use strict';
    /* Une requête par profil, partagée par toutes les lignes qui en
       dépendent.

       On met en cache la PAGE, pas l'image. Tentant d'écrire
       `$.get(url).then(page => $('.PROavaimg img', $(page)))` : en jQuery
       1.7.2, .then() ne transforme PAS la valeur — c'est un alias de
       .done().fail() qui renvoie le même objet. La transformation par
       .then() n'est arrivée qu'en 1.8, et le forum charge 1.7.2.
       L'extraction se fait donc chez l'appelant. */
    var pages = {};

    function pageDe(url) {
        if (!pages[url]) { pages[url] = jQuery.get(url); }
        return pages[url];
    }

    function garnir(conteneurDuLien) {
        var $ = window.jQuery;
        var $lignes = $('.LISTsuj');
        if (!$lignes.length) { return; }

        $lignes.each(function () {
            var $ligne = $(this);

            /* Ne rien faire si Forumactif a DEJA fourni l avatar. Sur les
               pages de forum, topics_list_box.tpl remplit .LISTava depuis
               {LAST_POST_AVATAR} : aller le rechercher serait huit requetes
               inutiles, et remplacerait une image correcte par une autre.

               Cette garde est indispensable parce que le panneau
               d administration n offre PAS d affectation pour la
               messagerie ni pour les resultats de recherche : ce fichier
               ne peut etre regle que sur « toutes les pages ». C est
               d ailleurs pour cela que le code vivait en ligne dans les
               deux templates. */
            if ($ligne.find(".LISTava").children().length) { return; }

            var lien = $ligne.find(conteneurDuLien + " a[href^='/u']")[0];
            if (!lien) { return; }          /* invite : pas de profil a lire */

            pageDe(lien.href).done(function (page) {
                var $img = $(".PROavaimg img", $(page));
                /* .clone() : la même image sert peut-être à plusieurs
                   lignes, et .html() la déplacerait au lieu de la copier. */
                $ligne.find('.LISTava').html($img.clone());
            });
        });
    }

    function demarrer() {
        if (!window.jQuery) { return; }
        /* Les deux gabarits coexistent sans se gêner : chaque page n'a
           que l'un des deux conteneurs. */
        garnir('.LISTdesc');
        garnir('.LISTlast');
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', demarrer);
    } else {
        demarrer();
    }
}());
