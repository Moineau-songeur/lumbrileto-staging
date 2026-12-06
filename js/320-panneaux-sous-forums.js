/* =====================================================================
 *  Panneaux de sous-forums — accueil et pages de forum
 *  ---------------------------------------------------------------------
 *  Ce fichier s'appelait « 320-sous-categories-accueil ». Le nom était
 *  faux et m'a conduit à ne l'affecter qu'à l'accueil : les quatre
 *  panneaux de #f22, #f23 et #f25 ont alors cessé d'être déplacés sur
 *  les pages de forum. Il sert bien LES DEUX, parce que les panneaux
 *  vivent dans les descriptions de catégories : celle de c3 s'affiche
 *  sur l'accueil, celles de f22/f23/f25 sur leur propre page de forum.
 * ---------------------------------------------------------------------
 *  Forumactif ne sait pas afficher de sous-catégories dépliables. Le forum
 *  les simule : des panneaux vides (.subf1 … .subf16) sont posés dans les
 *  descriptions de forums, puis déplacés ici pour recevoir le compteur de
 *  messages et la liste des sous-forums du forum correspondant.
 *
 *  Ce code remplace ~60 lignes de copier-coller réparties entre
 *  index_body.tpl et index_box.tpl. AUCUN sélecteur n'a été modifié : seule
 *  la répétition disparaît. Ajouter un forum se fait désormais en éditant
 *  la table CONFIGURATION ci-dessous, à un seul endroit.
 *
 *  ---------------------------------------------------------------------
 *  DEUX FRAGILITÉS CONSERVÉES TELLES QUELLES (à traiter au redesign)
 *
 *  1. `apres:` compte avec :nth-of-type, DONC en incluant les panneaux
 *     déjà insérés. Après insertion de subf1 et subf2, « nth-of-type(5) »
 *     ne désigne plus le 5e forum mais le 3e. Les valeurs 1 / 5 / 9 ont
 *     visiblement été réglées à l'œil. Changer le nombre de forums d'une
 *     catégorie décale tout.
 *
 *  ---------------------------------------------------------------------
 *  DEUX PAGES, DEUX MOITIÉS DE CETTE CONFIGURATION
 *
 *  L'ACCUEIL n'affiche que c1, c2, c3 et c5. Les forums qui possèdent des
 *  sous-forums (f22, f23, f25) y figurent comme de simples forums de c3 ;
 *  on atteint leurs sous-forums par le bouton « Sous-catégories ».
 *
 *  LA PAGE D'UN FORUM affiche ce forum comme un bloc de catégorie listant
 *  ses sous-forums : c'est là que servent les configurations #f22, #f23
 *  et #f25.
 *
 *  Les deux moitiés ne coexistent donc JAMAIS sur une même page. C'est ce
 *  qui rend inoffensifs les appels croisés de deplacerFrises().
 * ===================================================================== */

(function () {
    'use strict';

    /* ---------------------------------------------------------------
     *  POURQUOI UN ÉCOUTEUR NATIF ET NON jQuery(function () {…})
     * ---------------------------------------------------------------
     *  jQuery exécute TOUS ses gestionnaires « ready » dans une seule
     *  boucle : si l'un d'eux lève une exception, les suivants ne
     *  s'exécutent JAMAIS.
     *
     *  Ce code vivait auparavant en ligne dans les templates, donc exécuté
     *  pendant l'analyse de la page — hors de cette boucle, et donc à
     *  l'abri. Le déplacer dans un fichier chargé plus tard l'exposait à
     *  n'importe quelle erreur d'un script antérieur (constaté : une
     *  exception dans le script de notification de la chatbox suffisait à
     *  laisser toutes les catégories en vrac).
     *
     *  Les écouteurs DOMContentLoaded natifs, eux, sont indépendants :
     *  l'échec de l'un n'empêche pas les autres.
     * --------------------------------------------------------------- */

    var $;

    /* ---------------------------------------------------------------
     *  CONFIGURATION — le seul endroit à modifier
     * ---------------------------------------------------------------
     *  panneaux   : dans l'ordre. Le Nième panneau reçoit les infos du
     *               Nième forum de la catégorie.
     *  groupes    : où insérer les panneaux. `apres` est un rang
     *               :nth-of-type parmi les enfants de .forums ; `nb`
     *               indique combien de panneaux consommer, à la suite.
     *  sousForums : déplacer aussi #subforum (uniquement #c3 le faisait).
     *  depliables : panneaux recevant le bouton « Sous-catégories ».
     * --------------------------------------------------------------- */

    var PANNEAUX_LATERAUX = [
        { categorie: '#c1', panneau: '.guidebook' },
        { categorie: '#c2', panneau: '.personnages' },
        { categorie: '#c5', panneau: '.cat5' }
    ];

    /* #c3 SEULEMENT, et c'est important.

       Le code d'origine listait aussi #f22, #f23 et #f25 — mais il vivait
       dans index_body.tpl, le corps de la page d'accueil, où ces trois
       catégories n'existent pas. Les trois lignes ne déplaçaient donc
       jamais rien : du copier-coller sans effet.

       Ce module, lui, est un fichier chargé sur TOUTES les pages. Les y
       laisser réveillait ce code mort sur la page d'un forum, où #f22
       existe bel et bien : la frise posée dans la description du forum s'y
       faisait déplacer dans la liste, ce que l'original ne faisait pas.

       Sur la page d'un forum, la frise est l'affaire de
       src/js/230-sous-categories.js, qui la crée avec le bon nombre de
       branches. */
    var FRISES = ['#c3'];

    var CONFIGURATION = [
        {
            categorie: '#c3',
            panneaux: ['subf1', 'subf2', 'subf3', 'subf4', 'subf5'],
            groupes: [{ apres: 1, nb: 2 }, { apres: 5, nb: 2 }, { apres: 9, nb: 1 }],
            sousForums: true,
            depliables: ['subf1', 'subf2', 'subf4']
        },
        {
            categorie: '#f22',
            panneaux: ['subf6', 'subf7', 'subf8', 'subf9'],
            groupes: [{ apres: 1, nb: 2 }, { apres: 5, nb: 2 }],
            sousForums: false,
            depliables: []
        },
        {
            categorie: '#f23',
            panneaux: ['subf10', 'subf11', 'subf12', 'subf13', 'subf14'],
            groupes: [{ apres: 1, nb: 2 }, { apres: 5, nb: 2 }, { apres: 9, nb: 1 }],
            sousForums: false,
            depliables: []
        },
        {
            categorie: '#f25',
            panneaux: ['subf15', 'subf16'],
            groupes: [{ apres: 1, nb: 2 }],
            sousForums: false,
            depliables: []
        }
    ];

    var LIBELLE_DEPLIAGE = 'Sous-catégories';

    /* ---------------------------------------------------------------
     *  Traitement
     * --------------------------------------------------------------- */

    /* Panneaux décoratifs sortis de la description d'un forum pour être
       posés à côté de la liste (mise en page en deux colonnes). */
    function deplacerPanneauxLateraux() {
        PANNEAUX_LATERAUX.forEach(function (item) {
            $(item.categorie + ' .forums_flexed').append($(item.panneau));
        });
    }

    /* Chaque catégorie déplace SA PROPRE frise, depuis la description de
       forum où elle est posée vers la liste des forums.

       Le code d'origine écrivait :

           $('#c3 .forums').append($('.chronoline'));
           $('#f22 .forums').append($('.chronoline'));
           $('#f23 .forums').append($('.chronoline'));
           $('#f25 .forums').append($('.chronoline'));

       `$('.chronoline')` sélectionne TOUTES les frises du document et
       `append()` les DÉPLACE au lieu de les copier : si les quatre
       catégories coexistaient, chaque ligne reprendrait ce que la
       précédente vient de poser et toutes finiraient dans #f25.

       Cela n'arrive PAS en pratique : les deux moitiés de la configuration
       ne se rencontrent jamais sur une même page (voir l'en-tête). Le code
       d'origine était donc correct à l'usage, quoique par accident.

       On restreint quand même la recherche à la catégorie courante : le
       rendu est identique, mais le résultat ne dépend plus de ce qui se
       trouve ailleurs dans la page. */
    function deplacerFrises() {
        FRISES.forEach(function (categorie) {
            var $forums = $(categorie + ' .forums').first();
            if (!$forums.length) { return; }
            $(categorie).find('.chronoline').first().appendTo($forums);
        });
    }

    /* Remonte le compteur de messages — et le cas échéant la liste des
       sous-forums — du Nième forum vers le Nième panneau. */
    function remplirPanneaux(conf) {
        conf.panneaux.forEach(function (classe, index) {
            var rang = index + 1;
            var forum = conf.categorie + ' .forum:nth-of-type(' + rang + ')';

            $(conf.categorie + ' .' + classe).append($(forum + ' .forum_stats'));

            if (conf.sousForums) {
                // #subforum est un ID répété sur chaque forum par
                // index_box.tpl — HTML invalide, mais la recherche par
                // descendance de jQuery s'en accommode.
                $(conf.categorie + ' .' + classe + '>div').append($(forum + ' #subforum'));
            }
        });
    }

    /* Insère les panneaux dans la liste des forums. */
    function insererPanneaux(conf) {
        var restants = conf.panneaux.slice();

        conf.groupes.forEach(function (groupe) {
            var lot = restants.splice(0, groupe.nb);
            if (!lot.length) { return; }

            var ancre = conf.categorie + '>.forums_flexed>.forums>div:nth-of-type(' + groupe.apres + ')';
            $(ancre).after($('.' + lot[0]));

            // Les suivants s'enchaînent derrière le précédent.
            for (var i = 1; i < lot.length; i++) {
                $('.' + lot[i - 1]).after($('.' + lot[i]));
            }
        });
    }

    /* Bouton de dépliage. */
    function rendreDepliables(conf) {
        conf.depliables.forEach(function (classe) {
            var base = conf.categorie + ' .' + classe;
            $(base + ' .forum_stats').append($('<span>' + LIBELLE_DEPLIAGE + '</span>'));

            $(base + ' .forum_stats span').on('click', function () {
                $(base + ' #subforum').toggleClass('showsubf');
            });
        });
    }

    function demarrer() {
        $ = window.jQuery;
        if (!$) { return; }

        deplacerPanneauxLateraux();
        deplacerFrises();

        CONFIGURATION.forEach(function (conf) {
            if (!$(conf.categorie).length) { return; }
            remplirPanneaux(conf);
            insererPanneaux(conf);
            rendreDepliables(conf);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', demarrer);
    } else {
        demarrer();
    }

}());
