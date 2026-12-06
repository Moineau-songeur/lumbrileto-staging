/* =====================================================================
 *  Fil d'Ariane et libellés raccourcis
 * ---------------------------------------------------------------------
 *  Ce code était dupliqué en QUATRE endroits, tous en ligne dans les
 *  templates :
 *    - viewforum_body.tpl, deux fois (blocs haut et bas, identiques)
 *    - viewtopic_body.tpl, pour le fil d'Ariane
 *    - viewtopic_body.tpl, trois balises <script> pour #POSTsur
 *
 *  Dans viewforum_body les deux copies agissaient sur les MÊMES éléments :
 *  `wrapInner` emballait donc le libellé de surveillance dans deux <span>
 *  imbriqués. Une seule exécution suffit.
 * ===================================================================== */

/* Écouteur natif et non jQuery(function () {…}) : jQuery exécute tous ses
   gestionnaires « ready » dans une seule boucle, et l'exception de l'un
   empêche les suivants de s'exécuter. Ce code tournait auparavant en ligne
   dans les templates, donc à l'abri de cette boucle. Voir l'explication
   détaillée en tête de 320-sous-categories-accueil.js. */
(function () {
    'use strict';

function demarrer() {
    var $ = window.jQuery;
    if (!$) { return; }

    /* Forumactif sépare les niveaux du fil d'Ariane par "::".
       On remplace le séparateur par une étoile décorative (.SUJstar). */
    $('.SUJariane').each(function () {
        $(this).html($(this).html().replace(/::/gi, '<span class="SUJstar"></span>'));
    });

    /* Bouton « surveiller ce forum » : libellé raccourci, et texte emballé
       dans un <span> que [data-text]:hover rend transparent
       (voir 23-sujet-profils.css, règle [data-text]:hover span). */
    $('.FOsur').each(function () {
        $(this).find('a').wrapInner('<span></span>');
        $(this).html($(this).html().replace(/surveiller les sujets de ce forum/gi, 'Surveiller'));
    });

    /* Même chose pour la surveillance d'un sujet. */
    $('#POSTsur').each(function () {
        var html = $(this).html()
            .replace(/Arrêter de surveiller ce sujet/, 'Stop surveiller')
            .replace(/Surveiller les réponses de ce sujet/, 'Surveiller');
        $(this).html(html);
        $(this).find('a').wrapInner('<span class="button2"></span>');
    });

    /* data-text alimente le pseudo-élément :before affiché au survol.
       À faire APRÈS le raccourcissement des libellés, sinon data-text
       conserverait la phrase longue. */
    $('.SUJariane a, .SUJnew a').each(function () {
        $(this).attr('data-text', $(this).text());
    });

    /* --- Réponse rapide ------------------------------------------------
       Vivait en ligne dans viewtopic_body.tpl, juste après
       {QUICK_REPLY_FORM}. Aucune variable de template : logique pure.

       La suppression pour les invités N'EST PAS redondante, contrairement
       à ce que laisse croire le <!-- BEGIN switch_user_logged_in --> qui
       entoure ce bloc dans le template. Vérifié sur une page de sujet
       récupérée en visiteur : .POSTquickc y est bel et bien émis. Ce bloc
       de Forumactif ne signifie donc pas « membre connecté ». */
    if (window._userdata && _userdata.session_logged_in === 0) {
        $('.POSTquickc').remove();
        return;
    }

    /* Les boutons d'envoi sont masqués et doublés par un <label> qui leur
       est associé : c'est le label qui reçoit l'habillage du forum, un
       <input type="submit"> étant difficile à styler uniformément. */
    $('#message-box div+div input.button2').each(function () {
        var nom = $(this).attr('name');
        $(this).attr('id', nom);
        $('.POSTbtn').append(
            '<label for="' + nom + '" class="button2">' + $(this).attr('value') + '</label>');
        $(this).css({ display: 'none' });
    });
}

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', demarrer);
    } else {
        demarrer();
    }

}());
