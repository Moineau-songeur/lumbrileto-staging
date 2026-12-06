$(function(){
    // On vérifie si la zone de réponse rapide existe
    if($('.SUJqrep').length) {
        
        // 1. Récupération de l'ID du topic pour l'iframe
        var topicID = $(location).attr('href').split('t')[1].split('-')[0];
        var smileyUrl = iframeSrc;//'/smilies?mode=smilies_frame&t=' + topicID;
        
        // 2. Création et injection de l'iframe dans ta div
        var $iframe = $('<iframe id="iframe-smilies-qr" src="' + smileyUrl + '" frameborder="0" scrolling="auto" width="100%" height="200"></iframe>');
        $('#smiley-box-qr').html($iframe);

        // 3. Actions une fois que l'iframe est chargée
        $iframe.on('load', function() {
            var $iframeContents = $(this).contents();

            // NETTOYAGE : On enlève le style "padding: 0 5px" écrit en dur par ForumActif
            $iframeContents.find('.smiley-element').removeAttr('style');

            // NETTOYAGE : On supprime les espaces &nbsp; qui créent des décalages texte
			// Il ne faut pas faire ça, je commente, ça empêche de fonctionner au clic
            $iframeContents.find('.smiley-element').each(function() {
           /*     var cleanHtml = $(this).html().replace(/&nbsp;/g, '');
                $(this).html(cleanHtml);*/
            });

            // INJECTION DU CSS INTERNE
            var internalCSS = `
                <style>
                    /* Fond de l'iframe transparent.
                       Le forum reel sert cette page avec html#sceditor_smilies
                       et body#sce_smilies_body, qui portent un fond blanc pose
                       en !important par Forumactif : un simple "body" perd
                       face a cet ID meme en !important (la specificite tranche
                       entre deux regles importantes). On vise donc aussi les ID
                       pour l'emporter, "body" restant en secours pour le
                       simulateur local qui ne les reproduit pas. */
                    html#sceditor_smilies,
                    body,
                    body#sce_smilies_body {
                        background: transparent !important;
                        margin: 0;
                        padding: 5px;
						}


                    /* Style du Header (Titre/Liens) */
                    #smilies_header {
                        display: none !important;
                       
                    }

                    /* Style du conteneur des smileys sans padding parasite */
                    .smiley-element { 
                        padding: 0px !important; 
                        display: block !important; 
                        line-height: 0 !important; 
						font-size: 0!important;
                    }

                    /* Style des images avec tes bordures */
                    .smiley-element img {
                        border: solid 4px transparent !important;
                        margin: 2px !important;
                        border-radius: 5px;
						width: 52px;
                    }

                 
                    }
                </style>`;
            
            $iframeContents.find('head').append(internalCSS);
        });
    }
});