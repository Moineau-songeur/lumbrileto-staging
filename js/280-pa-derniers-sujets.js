/* =====================================================================
 *  Page d'accueil — bloc « derniers sujets »
 * ---------------------------------------------------------------------
 *  Va chercher la liste des sujets récents dans le portail et la pose
 *  dans #bloc-sujets-recents. C'est tout ce qu'il reste à faire.
 *
 *  ANGULARJS A ÉTÉ RETIRÉ. Il était chargé sans condition par
 *  overall_header.tpl — environ 170 Ko sur chaque page du forum — pour
 *  animer un défilement automatique de ce bloc. Trois constats l'ont
 *  condamné :
 *
 *    - la barre de défilement ne vient pas de lui, mais du CSS :
 *      #bloc-sujets-recents { height: 350px; overflow: auto } dans
 *      20-accueil.css ;
 *
 *    - le défilement automatique ne fonctionnait pas. Il n'y a d'attribut
 *      ng-app nulle part, et le contenu du portail arrive par .load(),
 *      donc après le DOMContentLoaded sur lequel Angular s'auto-démarre :
 *      le contrôleur n'avait aucune chance d'être instancié ;
 *
 *    - l'autrice a confirmé que la bannière ne défile pas d'elle-même,
 *      et qu'elle ne le souhaite pas.
 *
 *  Sont partis avec lui : le module « angularApp », son contrôleur, le
 *  minuteur qui guettait .marquee — et qui, quand le portail ne renvoyait
 *  rien, tournait toutes les 100 ms jusqu'à la fin de la visite — ainsi
 *  que la classe .do-marquee, que rien ne lisait.
 *
 *  Ce code existait en DEUX exemplaires identiques : ce fichier, et une
 *  copie dans le <script> de la page h7-page-d-accueil-lumbrileto. Seule
 *  la copie de la page agissait : #bloc-sujets-recents n'existe qu'APRÈS
 *  l'injection AJAX de l'accueil. Il n'en reste qu'un, exposé comme
 *  fonction — 330-page-accueil.js l'appelle une fois le contenu en place.
 * ===================================================================== */

window.initDerniersSujets = function () {
    'use strict';

    var $ = window.jQuery;
    if (!$) { return; }

    var $bloc = $('#bloc-sujets-recents');
    if (!$bloc.length) { return; }

    $bloc.load('/portal?pid=1 .sujets-recents');
};
