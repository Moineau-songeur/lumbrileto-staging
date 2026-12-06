/*Au chargement de la page*/
$(function(){


  // On parcourt la liste des messages
  $( '[class*="SUJ"]' ).each( function(){
    // On garde en mémoire le message sur lequel on est
    var $this = $(this);
  
    // Si le membre a son pseudo coloré
    if($this.find('.SUJname a[href^="/u"] > span:first-child').length){
      // On récupère la couleur du groupe du membre
      var userColor = $this.find('.SUJname a[href^="/u"] > span:first-child').attr('style').split(':')[1];
    
      // On ajoute cette information à la balise qui doit afficher l'image
      $this.find('.SUJgroupe').attr('data-usergroup', userColor);
    }
    
  
  });
 
});

/*Au chargement de la page*/
$(function(){


  // On parcourt la liste des messages
  $( '[class*="PRObloc"]' ).each( function(){
    // On garde en mémoire le message sur lequel on est
    var $this = $(this);
  
    // Si le membre a son pseudo coloré
    if($this.find('.PROpseu > span:first-child').length){
      // On récupère la couleur du groupe du membre
      var userColor = $this.find('.PROpseu > span:first-child').attr('style').split(':')[1];
    
      // On ajoute cette information à la balise qui doit afficher l'image
      $this.find('.PROgroupe').attr('data-usergroup', userColor);
    }
    
  
  });
 
});