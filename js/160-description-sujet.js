$(document).ready(function() {
    // Récupérer dynamiquement l'URL de la page de liste des sujets à partir de la navigation
    var topicsListPageUrl = $('.SUJariane a[href^="/f"]').last().attr('href');
 
    // Vérifier si l'URL a bien été trouvée et que l'on est sur la page d'un sujet
    if (topicsListPageUrl && $('.SUJh2').length > 0) {
        var currentTitle = $('.SUJh2').text().trim();  // Récupérer le titre actuel du sujet
 
        // Faire une requête AJAX pour charger la page de la liste des sujets
        $.get(topicsListPageUrl, function(data) {
            var parser = new DOMParser();
            var doc = parser.parseFromString(data, 'text/html');
 
            // Chercher la description correspondant au sujet actuel dans la page des sujets
            var topicDescription = $(doc).find('.LISTsuj:contains("' + currentTitle.split(' - ')[0].trim() + '") .LISTdesc').text().trim();
 
            // Si on trouve une description, l'afficher
            if (topicDescription) {
                $('.SUJsstit').text(topicDescription);
            }
        });
    }
});