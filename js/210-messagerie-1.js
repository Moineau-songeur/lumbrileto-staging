function blinker()
{
        setTimeout(function() {setInterval(function () {$("#new_message").css('color', '#ffffff');},1000);},500);
        setInterval(function () {$("#new_message").css('color', '#ffffff');},1000);
}

jQuery().ready(function(){
        
        /* on prend l'élément du menu de base de nouveau message */
        var e= $("#i_icon_mini_new_message");
        
        /* si il y en a pas, c'est qu'il y a pas de nouveau message donc on termine là */
        if(!e.length){
        return;
      }else{
        
        /* sinon */
        /* on prend le nombre de nouveau message */
        var n= +e.attr("title").replace(/^([1-9][0-9]*) .*$/,"$1");
        
        /* on change l'identifiant en new_message et on remplace le texte */
        $("#mp").attr("id","new_message").text(n+" message"+(n>1?"s":""));
        
        blinker();
      }
      
      
        });