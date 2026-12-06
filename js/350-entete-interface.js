/* =====================================================================
 *  En-tête — infobulles et flèches du switcheroo
 * ---------------------------------------------------------------------
 *  Deux comportements d'interface qui vivaient en ligne dans
 *  overall_header.tpl, extraits ici pour que le template ne porte plus
 *  que du balisage.
 *
 *  CE QUI RESTE EN LIGNE, ET POURQUOI. Le bloc d'initialisation du plugin
 *  Edison — celui qui pose data-color-scheme sur <html> — n'est PAS
 *  extrait. Il doit s'exécuter avant le premier rendu, sans quoi la page
 *  s'affiche un instant dans le mauvais thème. Un fichier oublié dans le
 *  panneau d'administration ferait perdre le thème sombre à tout le
 *  forum : le risque ne vaut pas les dix lignes gagnées.
 *
 *  CE QUI A ÉTÉ SUPPRIMÉ. Le même bloc contenait un défilement doux vers
 *  les ancres :
 *
 *      $(".scroll").click(function (event) {
 *          event.preventDefault();
 *          $('html,body').animate({ scrollTop: $(this.hash).offset().top }, 500);
 *      });
 *
 *  Aucun élément ne porte la classe « scroll » : ni les templates, ni le
 *  CSS, ni les treize pages réelles du corpus — guidebook et carte
 *  compris, où des ancres seraient pourtant attendues. Si le besoin
 *  revenait, `html { scroll-behavior: smooth }` le fait nativement, sans
 *  JavaScript.
 * ===================================================================== */

(function ($) {
    'use strict';
    if (!$) { return; }

    /* --- Infobulles ---------------------------------------------------
       style_my_tooltips vient de tooltip.js, chargé juste avant ce
       fichier par overall_header.tpl. Sans lui, on ne fait rien plutôt
       que de lever une exception : jQuery exécute tous les gestionnaires
       ready dans une seule boucle, et une exception ici emporterait tous
       les suivants. */
    $(function () {
        if (typeof $.fn.style_my_tooltips !== 'function') { return; }
        $('[title]').style_my_tooltips({
            tip_follows_cursor: true,
            tip_delay_time: 0,
            tip_fade_speed: 300
        });
    });

    /* --- Flèches du switcheroo ----------------------------------------
       La barre de comptes déborde horizontalement ; les deux flèches la
       font glisser. Le conteneur .switcheroo__squircles est créé par le
       plugin, d'où l'attente du load plutôt que du ready. */
    window.addEventListener('load', function () {
        var barre  = document.querySelector('.switcheroo__squircles');
        var gauche = document.querySelector('.switcheroo__arrow--left');
        var droite = document.querySelector('.switcheroo__arrow--right');
        if (!barre || !gauche || !droite) { return; }

        var pas = 120;
        droite.onclick = function () { barre.scrollLeft += pas; };
        gauche.onclick = function () { barre.scrollLeft -= pas; };
    });
}(window.jQuery));
