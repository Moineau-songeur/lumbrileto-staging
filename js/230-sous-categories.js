/* =====================================================================
 *  Frise des sous-forums — page d'un forum
 * ---------------------------------------------------------------------
 *  Sur la page d'un forum qui possède des sous-forums, Forumactif rend ce
 *  forum comme un bloc de catégorie. On lui ajoute .sscategory et une
 *  frise (.chronoline) portant une branche pour deux sous-forums.
 * ---------------------------------------------------------------------
 *  DEUX DÉFAUTS CORRIGÉS, SANS RIEN CHANGER AU RENDU
 *
 *  1. L'original lisait $('.category').attr('id'), c'est-à-dire
 *     l'identifiant du PREMIER bloc uniquement. Quand ce bloc n'en a pas,
 *     attr() rend undefined et le .indexOf() qui suivait levait une
 *     exception. Or jQuery exécute tous ses gestionnaires « ready » dans
 *     une seule boucle : les scripts chargés après celui-ci cessaient
 *     alors de s'exécuter, sans le moindre message. On vérifie désormais
 *     que l'identifiant existe avant de le lire.
 *
 *  2. Le test ne portait que sur le premier bloc, mais .addClass() et
 *     .append() s'appliquaient à TOUS ceux de la page. Tant qu'une page
 *     n'en affiche qu'un, cela revient au même — c'est le cas aujourd'hui
 *     sur les pages de forum. Ailleurs, la frise se poserait sur des
 *     catégories qui n'en veulent pas. Chaque bloc est maintenant jugé
 *     sur son propre identifiant.
 * ===================================================================== */

$(document).ready(function () {
    /* Les forums de c3 qui reçoivent une frise. f24 (Le Reflet) et f26
       (L'Ailleurs) existent bien, mais n'ont pas de sous-forums : la
       frise n'y apparaît pas aujourd'hui, et l'entrée reste valable le
       jour où ils en recevront. */
    var AVEC_FRISE = ['f22', 'f23', 'f24', 'f25', 'f26'];

    $('.category').each(function () {
        var bloc = $(this);
        var id = bloc.attr('id');

        if (!id || $.inArray(id, AVEC_FRISE) === -1) { return; }

        bloc.addClass('sscategory');

        var forums = bloc.find('.forums');
        /* Compté avant l'insertion : la frise n'est pas un forum, mais
           autant ne pas dépendre de cet ordre. */
        var nbForums = forums.find('.forum').length;

        var frise = $('<div class="chronoline"></div>').attr('data-forums', nbForums);
        for (var j = 0; j < Math.ceil(nbForums / 2); j++) {
            frise.append('<div></div>');
        }

        forums.append(frise);
    });
});
