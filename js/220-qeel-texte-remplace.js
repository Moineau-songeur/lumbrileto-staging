/* =====================================================================
 *  QEEL — remplacement des libellés Forumactif
 * ---------------------------------------------------------------------
 *  Forumactif impose ses formulations ("Nos membres ont posté un total
 *  de…"). On les remplace par le vocabulaire du forum (Lettres, Esperos).
 *
 *  Ce fichier regroupe ce qui était réparti entre lui-même et un bloc
 *  <script> en ligne d'index_body.tpl. Les deux se recouvraient : la ligne
 *  #online_users était traitée DEUX fois, avec deux chaînes qui ne
 *  différaient que par une espace finale.
 *
 *  La récupération de l'avatar du dernier inscrit n'est volontairement PAS
 *  reprise ici : 030-avatar-dernier-inscrit.js lançait déjà exactement la
 *  même requête AJAX vers la même URL — l'accueil en émettait donc deux.
 * ===================================================================== */

$(function () {

    /* Applique une suite de remplacements sur le contenu d'un élément.
       Ne fait rien si l'élément est absent (le QEEL n'existe que sur
       l'accueil). */
    function remplacer(selecteur, remplacements) {
        var $element = $(selecteur);
        if (!$element.length) { return; }

        var html = $element.html();
        for (var i = 0; i < remplacements.length; i++) {
            html = html.replace(remplacements[i][0], remplacements[i][1]);
        }
        $element.html(html);
    }

    remplacer('#last_user', [
        ["L'utilisateur enregistré le plus récent est", '']
    ]);

    remplacer('#qeel_posts', [
        ['Nos membres ont posté un total de', ''],
        ['messages', '&nbsp;Lettres']
    ]);

    remplacer('#qeel_members', [
        ['Nous avons', ''],
        ['membres enregistrés', '&nbsp;Esperos']
    ]);

    remplacer('#total_users', [
        ['Il y a en tout', ''],
        ['utilisateur en ligne', 'connecté'],
        ['utilisateurs en ligne', 'connectés']
    ]);

    remplacer('#online_users', [
        ['Utilisateurs enregistrés :', '']
    ]);

    remplacer('#last_connected', [
        ['Membres connectés au cours des 190 dernières heures :', '']
    ]);

});
