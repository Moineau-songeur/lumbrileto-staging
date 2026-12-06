/* Liste des membres avec filtres, tri et barre de recherche, sans reload de page
*
* @author peekaboorpg
* @version 2.0
*/

$(document).ready(function() {

   /* Si on est sur la page /memberlist */
   if (window.location.href.includes("/memberlist")) {

       /* --- Couleur de groupe sur le cadre du pseudo -------------------
          Ce code vivait EN LIGNE dans memberlist_body.tpl, mais a
          l'interieur de <!-- BEGIN memberrow --> : il etait donc recopie
          UNE FOIS PAR MEMBRE, et chaque copie parcourait tous les
          membres. Releve sur la vraie page : 19 membres, 19 balises
          <script>, 19 gestionnaires ready faisant chacun 19 iterations.
          Soit 361 operations la ou 19 suffisent, et un cout qui croit au
          carre -- 10 000 a cent membres.

          Forumactif colore le pseudo selon le groupe, en style en ligne
          sur un <span>. On reprend cette couleur pour la bordure du bloc. */
       $('.MEMp a span[style*="color"]').each(function () {
           $(this).closest('.MEMp').css('border-color', $(this).css('color'));
       });

       /* MODIFS DES VARIABLES */
       var itemsPerPageDefault = 16, /* nombre de membres par page sur la nouvelle grille (peut être différent du setting dans le PA !) */
           memberList = '.MEMpage', /* sélecteur du bloc autour des blocs membres */
           itemSelector = '.MEM', /* le sélecteur des blocs membres individuels */
           pseudoMembre = '.MEMp a', /* sélecteur du pseudo du membre */
           humeurMembre = '.CLASS4_DE_VOTRE_CHOIX'; /* sélecteur du contenu du champ humeur du membre */

       /* ne pas toucher à ces variables */
       var allMembers = document.createDocumentFragment(), /* on crée un fragment qui sera append à la grid isotopée plus tard */
           oneMember,
           membresVus = {}; /* id des membres déjà récupérés, pour ignorer les doublons renvoyés par Forumactif */

       /* Virer la liste de base et ajouter la mention Chargement... en attendant que les blocs membres chargent */
       $(memberList).empty().append('<div class="ldm_chargement">Chargement...</div>');

       /* Lancer la fonction qui récupère la liste complète de tous les membres à partir de la page 1 */
       loadAllMembers(1);

       /* La fonction qui récupère la liste complète de tous les membres
          Note : le nombre de membres par page ("start=") n'est pas fixé en dur.
          Un chiffre code en dur ici doit etre tenu a jour a la main des que le
          reglage change dans le panneau d'administration -- sinon un decalage
          apparait et Forumactif renvoie deux fois les membres a cheval entre
          deux pages recuperees. On lit donc directement combien de membres la
          toute premiere page a renvoyes, et on reutilise ce chiffre comme pas
          pour toutes les pages suivantes. */
       function loadAllMembers(page, membresParPage) {

               /* on génère la liste des pages à récupérer */
               var pageUrl = '/memberlist?start=' + ((page - 1) * (membresParPage || 0));

               /* AJAX call */
               $.ajax({
                   url: pageUrl,
                   success: function(data) {
                       var newMembers = $(data).find(memberList + ' '+ itemSelector); /* On récupère les blocs membres de la page dans un objet */

                       /* S'il n'y a plus de membres à ajouter */
                       if (newMembers.length === 0) {

                           /* montrer la liste des membres isotopée */
                           displayMembers();

                           /* MODIFS DES PARAMETRES DE GROUPES */
                           /* éxecuter les fonctions qui ajoutent une class pour chaque couleur de groupe */
                           groupMod('#752016', 'grp-konsilio');
                           groupMod('#C93A16', 'grp-protektado');
                           groupMod('#283887', 'grp-espero');
                           groupMod('#917D5A', 'grp-revulo');
                           groupMod('#931CE8', 'grp-genulo');

                           return;
                       }

                       /* Sur la toute première page, retenir combien de membres Forumactif a renvoyés :
                          c'est ce chiffre qui sert de pas pour les pages suivantes */
                       if (!membresParPage) {
                           membresParPage = newMembers.length;
                       }

                       /* Pour chaque membre dans newMembers */
                       newMembers.each(function() {

                           /* on récupère le bloc membre */
                           oneMember = $(this)[0];

                           /* on lui ajoute un attribut data-inscription qui prend l'id du membre, que l'on récupère sur le lien du pseudo */
                           var idMembre = $(this).find(pseudoMembre).attr('href').replace(/[^0-9]/g,'');

                           /* si ce membre a déjà été récupéré sur une page précédente (chevauchement), on l'ignore */
                           if (membresVus[idMembre]) {
                               return;
                           }
                           membresVus[idMembre] = true;

                           $(this).attr('data-inscription', idMembre);

                           /* on ajoute le bloc membre dans le docfrag allMembers */
                           allMembers.append( oneMember );
                       });

                       /* Passer à la page suivante */
                       loadAllMembers(page + 1, membresParPage);

                   },
                   error: function() {
                       console.error("Failed to load page " + page); /* Si erreur */
                   }

               });


       }
       

       /* la fonction qui ajoute la class pour chaque couleur de groupe */
       function groupMod(color, classname) {
           $(itemSelector+':has(a[href^="/u"] span[style="color:'+color+'"] strong)').addClass(classname);
       }

       /* Fonction qui ajoute la liste à #memberlist et qui l'isotope */
       function displayMembers() {
           var $grid = $(memberList)
                       .empty()
                       .append(allMembers)
                       .isotope({
                           itemSelector: itemSelector,
                           getSortData: {
                               pseudo: pseudoMembre,
                               inscription: '[data-inscription] parseInt',
                               humeur: humeurMembre,
                               derco : '[data-derco] parseInt'
                           }
                       });

           /* Les avatars sont hébergés ailleurs (des sites divers, parfois peu
              fiables) : si l'un d'eux met du temps à répondre ou échoue
              (lien casse, certificat invalide chez l'hébergeur...), Isotope a
              pu ranger sa carte avant de connaitre sa taille definitive, et
              elle reste coincee au mauvais endroit. On relance le rangement
              des qu'un avatar a fini de charger, reussite ou echec. */
           $grid.find(itemSelector + 'ava img').on('load error', function () {
               $grid.isotope('layout');
           });

           /* MODIFS A FAIRE ICI (SI VOTRE FORUM EST RESPONSIVE) */
           /* Valeurs responsive pour isotope, format [max-width, nombre de membres à afficher], /!\ à remplir dans l'ordre ascendant */
           var responsiveIsotope = [
               [480, 3],
               [720, 6]
           ];

           var itemsPerPage = defineItemsPerPage(); /* fonction qui prend en compte le responsive pour le nombre de membres sur chaque page */

           /* Valeurs de départ */
           var currentNumberPages = 1;
           var currentPage = 1;
           var currentFilter = '*';

           var pageAtribute = 'data-page'; /* attribut des filtres de page */
           var pagerClass = 'isotope-pager'; /* class du bloc de pagination */
           var sorting = 'original-order'; /* définition de l'ordre de triage par défaut (original-order = dernière connexion, l'ordre de base de la liste des membres de FA) */
           var search = false; /* état de la barre de recherche, par défaut il n'y a pas de recherche donc false */
           var order = false; /* direction du triage, par défaut décroissant */

           /* Objet qui va récupérer tous les filtres actifs */
           var buttonFilters = {};

           /* Le regex de la barre de recherche */
           var qsRegex;
               
           /* Fonction qui update le filtre à chaque clic sur un bouton */
           function changeFilter(selector, pages) {
               var leFiltre = selector;
               var lesPages = pages;
               
               /* Définition des filtres dans isotope */
               $grid.isotope({
                   filter: function (){
                       var $this = $(this);

                       /* Résultat de la recherche sur le nom du membre */
                       var searchResult = qsRegex ? $this.find(pseudoMembre).text().match( qsRegex ) : true;

                       /* Résultat des boutons de filtrage */
                       var buttonResult = leFiltre ? $this.is( leFiltre ) : true;

                       /* Résultat des boutons de pagination */
                       var pageResult = lesPages ? $this.is( lesPages ) : true;

                       /* Retourner tous les résultats */
                       return buttonResult && pageResult && searchResult;
                   }
               });
           }

           /* Fonction qui récupère les filtres déjà en cours */
           function getFilterSelector() {
               var selector = '';

               /* Si currentFilter n'est pas le filtre Tout */
               if (currentFilter != '*') {
                   /* Alors ajouter la valeur de currentFilter dans selector */
                   selector += `${currentFilter}`
               }

               return selector;
           }
           
           /* Fonction qui active le filtre de pagination */
           function goToPage(n) {
               currentPage = n;
               
               /* Récupérer les filtres en cours */
               var selector = getFilterSelector();

               var pages = '';

               /* Récupérer le filtre de pagination */
               pages += `[${pageAtribute}="${currentPage}"]`;
           
               /* Changer les filtres en cours pour ajouter le filtre de pagination */
               changeFilter(selector, pages);
           }
           
           /* Fonction qui gère le responsive sur le nombre de membres par page */
           function defineItemsPerPage() {
               var pages = itemsPerPageDefault;
               for (var i = 0; i < responsiveIsotope.length; i++) {
                   if ($(window).width() <= responsiveIsotope[i][0]) {
                       pages = responsiveIsotope[i][1];
                       break;
                   }
               }
               return pages;
           }
           
           /* Fonction qui crée la pagination */
           function setPagination() {
               
               /* Fonction qui attribue un numéro de page sur chaque bloc membre */
               var SettingsPagesOnItems = function () {
           
                   var item = 1;
                   var page = 1;

                   /* Récupérer le filtre en cours */
                   var selector = getFilterSelector();

                   /* Créer un objet items avec tous les enfants correspondant au filtre */
                   var items = $grid.children(selector);

                   /* Si l'ordre de rangement est différent de Dernière connexion */
                   if( sorting != "original-order"){
                        /* On range l'objet items différemment */
                        items.sort(function(a, b) {
                            var valueA = '',
                                valueB = '';
                                
                            /* Si l'ordre est par Nom du membre */
                            if (sorting === "pseudo"){
                                valueA = $(a).find(pseudoMembre).text();
                                valueB = $(b).find(pseudoMembre).text();
                            }

                            /* Si l'ordre est par Nom du faceclaim */
                            else if (sorting === "humeur"){
                                valueA = $(a).find(humeurMembre).text();
                                valueB = $(b).find(humeurMembre).text();
                            }

                            /* Si l'ordre est par Date d'inscription */
                            else if (sorting === "inscription"){
                                valueA = $(a).data("inscription");
                                valueB = $(b).data("inscription");
                            }
                            /* Ranger par ordre décroissant */
                            if(order == false){
                                if (valueA < valueB) {
                                    return 1
                                } else if (valueA > valueB) {
                                    /* Ranger par ordre croissant */
                                    return -1
                                } else{
                                    return 0
                                }
                            } else { /* Ranger par ordre croissant */
                                if (valueA < valueB) {
                                    return -1
                                } else if (valueA > valueB) {
                                    
                                    return 1
                                } else{
                                    return 0
                                }
                            }
                            
                        });

                    } else{ /* Sinon l'ordre de rangement est Dernière connexion */
                        if (order == true){ /* Si la direction de triage est croissante */

                            /* Inverser l'ordre de items (pcq l'ordre est décroissant par défaut) */
                            items.sort(function(a, b) {
                                var valueA = $(a).data("derco"),
                                    valueB = $(b).data("derco");
                                    
                                    /* Ranger par ordre décroissant */
                                    if(order == false){
                                        if (valueA < valueB) {
                                            return -1
                                        } else if (valueA > valueB) {
                                            /* Ranger par ordre croissant */
                                            return 1
                                        } else{
                                            return 0
                                        }
                                    } else { /* Ranger par ordre croissant */
                                        if (valueA < valueB) {
                                            return 1
                                        } else if (valueA > valueB) {
                                            return -1
                                        } else{
                                            return 0
                                        }
                                    }

                            });

                        }
                    }
                   
                   
                   /* Si la recherche est en cours */
                   if( search == true){

                       /* Filtrer l'objet items et ne garder que les blocs qui matchent le regex de la barre de recherche */
                       items = items.filter(function() { return $(this).find(pseudoMembre).text().match(qsRegex)});

                   }
                   
                   /* Pour chaque élément de items */
                   items.each(function () {
                       
                       /* S'il y a plus d'items restants que l'on veut d'items par page */
                       if (item > itemsPerPage) {
                           /* On incrémente page de 1 */
                           page++;
                           item = 1;
                       }
                       /* On ajoute au bloc l'attribut data-page="page" */
                       $(this).attr(pageAtribute, page);
                       item++;

                   });
                   
                   /* On récupère le nombre total de pages dont on a eu besoin */
                   currentNumberPages = page;
                       
               }();

               /* Fonction qui crée le bloc de pagination */
               var CreatePagers = function () {
                   
                   /* On crée le bloc de pagination <div class="pagerClass"></div> */
                   var $isotopePager = ($('.' + pagerClass).length == 0) ? $('<div class="' + pagerClass + '"></div>') : $('.' + pagerClass);
           
                   $isotopePager.html('');

                   /*Si le nombre de pages dont on a eu besoin est supérieur à 1 */
                   if (currentNumberPages > 1) {

                       /*Pour chaque page */
                       for (var i = 0; i < currentNumberPages; i++) {

                           /* On crée un bouton portant l'attribut data-page */
                           var $pager = $('<button class="button" ' + pageAtribute + '="' + (i + 1) + '"></button>');
                           /* On ajoute le numéro de la page dans le button */
                           $pager.html(i + 1);
                           
                           /* Pour chaque bouton, au clic */
                           $pager.click(function () {
                               /* Récupérer la valeur de l'attribut data-page */
                               var page = $(this).eq(0).attr(pageAtribute);

                               /* Afficher la page de l'attribut */
                               goToPage(page);
                           });
                           
                           /* Ajouter le bouton dans la pagination */
                           $pager.appendTo($isotopePager);
                       }
                   }

                   /* Ajouter la pagination après la grille isotopée */
                   $grid.after($isotopePager);
           
               }();
           
           }
           
           /* Attribuer la pagination à tous les blocs */
           setPagination();
           /* Afficher la première page */
           goToPage(1);

           /* Pour chaque menu de filtrage, au changement de valeur */
           $('.filtres').on( 'change', '.js-filter-select', function() {
               var $this = $(this);
               /* Récupérer le nom du groupe de filtres */
               var filterGroup = $this.attr('data-filter-group');
               /* Récupérer le filtre choisi */
               buttonFilters[ filterGroup ] = $this.val();
               /* Concaténer les filtres dans la variable des filtres en cours */
               currentFilter = concatValues( buttonFilters );

               /* Réattribuer la pagination à tous les blocs */
               setPagination();
               /* Afficher la première page */
          goToPage(1);
           });

               
           /* Gérer la barre de recherche, activer la fonction à chaque fois qu'on relâche une touche du clavier */
           var $quicksearch = $('.quicksearch').keyup( debounce( function() {
               
               /* Stocker le regex dans qsRegex */
               qsRegex = new RegExp( $quicksearch.val(), 'gi' );

               /* Dire que la barre de recherche est utilisée */
               search = true;

               /* Si on vide la barre de recherche */
               if ( !$(".quicksearch").val() ){
                   /* Alors la barre de recherche est plus utilisée */
                   search = false;
               }

               /* Réattribuer la pagination à tous les blocs */
               setPagination();
               /* Afficher la première page */
               goToPage(1);
           }) );
               
           /* Fonction qui concatène les filtres ensemble */
           function concatValues( obj ) {
               var value = '';
               for ( var prop in obj ) {
                   value += obj[ prop ];
               }
               return value;
           }

           /* De ce que j'ai compris c'est un timeout pour pas que la barre de recherche fasse une recherche chaque milliseconde */
           function debounce( fn, threshold ) {
               var timeout;
               threshold = threshold || 100;
               return function debounced() {
                   clearTimeout( timeout );
                   var args = arguments;
                   var _this = this;
                   function delayed() {
                       fn.apply( _this, args );
                   }
                   timeout = setTimeout( delayed, threshold );
               };
           }

           /* Au changement du menu d'ordre */
           $('.croiss-select').on( 'change', function() {

               /* Récupérer la valeur booléenne choisie */
               order = JSON.parse($(this).val());

               /* Si l'ordre est Dernière connexion */
               if (sorting == 'original-order'){

                   /* Changer l'organisation de la grille pour Dernière connexion et inverser la direction (pcq décroissant par défaut au lieu de croissant) */
                   $grid.isotope({
                       sortBy: 'derco',
                       sortAscending: !order
                   });

               } else{ /* Sinon pour tous les autres ordres */

                   /* Changer la direction de la grille selon le bouton sélectionné */
                   $grid.isotope({
                       sortAscending: order
                   });

               }

               /*Réattribuer la pagination à tous les blocs */
               setPagination();
               /* Afficher la première page */
               goToPage(1)

           });

           /* Au changement du menu de tri */
           $('.sort-by-select').on( 'change', function() {
               /* Récupérer la valeur choisie */
               sorting = $(this).val();

               /* Si l'ordre de triage n'est pas Dernière connexion */
               if (sorting != 'original-order'){
                   /* Remettre la direction croissante */
                   order = true;
               } else{ /* Sinon pour l'ordre de triage Dernière connexion */
                   /* Remettre la direction décroissante */
                   order = false;
               }
               /* Reporter la nouvelle direction dans le menu "Dans ordre" */
               $('.croiss-select').val( String(order) );

               /* Réattribuer la pagination à tous les blocs */
               setPagination();

               /* Changer l'organisation de la grille selon le bouton sélectionné + set la direction par défaut */
               $grid.isotope({
                   sortBy: sorting,
                   sortAscending: true
               });

               /* Afficher la première page */
               goToPage(1)
           });

           /* Au resize de la fenêtre */
           $(window).resize(function () {
               /* Gérer le responsive */
               itemsPerPage = defineItemsPerPage();
               
               /* Réattribuer la pagination à tous les blocs */
               setPagination();
               /* Afficher la première page */
               goToPage(1);
           });

       }
       
   }
});