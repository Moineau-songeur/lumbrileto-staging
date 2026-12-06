/* =====================================================================
 *  Page d'accueil — rail de navigation
 * ---------------------------------------------------------------------
 *  Repère vertical fixé à gauche de l'écran (voir 20-accueil.css) qui
 *  liste les catégories de l'accueil et suit le défilement : une ligne
 *  se remplit, un point s'allume dès qu'on a dépassé sa catégorie.
 *
 *  Rien n'est codé en dur : ce module lit les .category déjà présentes
 *  dans la page (posées par index_box.tpl, {BOARD_INDEX}) pour
 *  construire le <nav>. Une catégorie ajoutée ou retirée du panneau
 *  d'administration s'y reflète donc automatiquement, plutôt que de
 *  garder une liste d'ancres qui se périme.
 *
 *  Écouteur natif et non jQuery(function () {…}) : jQuery exécute tous
 *  ses gestionnaires « ready » dans une seule boucle, et l'exception de
 *  l'un empêche les suivants de s'exécuter (voir 320-panneaux-sous-forums.js).
 * ===================================================================== */

(function () {
    'use strict';

    /* Hauteur de la barre de nav fixe (65px) + une marge de respiration,
       pour que le saut vers une catégorie ne cache pas son titre dessous. */
    var DECALAGE_ANCRE = 90;

    function demarrer() {
        var categories = Array.prototype.slice.call(
            document.querySelectorAll('#main-content .category[id]')
        );
        if (categories.length < 2) { return; }   // rien à sommer avec 0 ou 1 catégorie

        var nav = document.createElement('nav');
        nav.className = 'rail';
        nav.setAttribute('aria-label', 'Repères des catégories');

        var cap = document.createElement('p');
        cap.className = 'rail-cap';
        cap.textContent = 'Sommaire';
        nav.appendChild(cap);

        var track = document.createElement('div');
        track.className = 'rail-track';

        var fill = document.createElement('span');
        fill.className = 'rail-fill';
        track.appendChild(fill);

        var liens = categories.map(function (cat) {
            cat.style.scrollMarginTop = DECALAGE_ANCRE + 'px';

            var titre = cat.querySelector('.cate_title h2, .cate_title h1');
            var a = document.createElement('a');
            a.href = '#' + cat.id;
            a.textContent = titre ? titre.textContent.trim() : cat.id;
            track.appendChild(a);
            return a;
        });

        nav.appendChild(track);
        document.body.appendChild(nav);

        var positions = [];

        function placer() {
            var hauteur = document.documentElement.scrollHeight || 1;
            positions = liens.map(function (a, i) {
                var haut = categories[i].getBoundingClientRect().top + window.scrollY;
                a.style.top = Math.max(0, Math.min(100, haut / hauteur * 100)) + '%';
                return haut;
            });
            actualiser();
        }

        function actualiser() {
            var max = document.documentElement.scrollHeight - window.innerHeight;
            var progres = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
            fill.style.height = (progres * 100).toFixed(2) + '%';

            var seuil = window.scrollY + window.innerHeight * 0.4;
            liens.forEach(function (a, i) {
                a.classList.toggle('on', positions[i] <= seuil);
            });
        }

        var enAttente = false;
        window.addEventListener('scroll', function () {
            if (enAttente) { return; }
            enAttente = true;
            requestAnimationFrame(function () { actualiser(); enAttente = false; });
        }, { passive: true });

        window.addEventListener('resize', placer);
        if (document.fonts && document.fonts.ready) { document.fonts.ready.then(placer); }
        placer();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', demarrer);
    } else {
        demarrer();
    }
}());
