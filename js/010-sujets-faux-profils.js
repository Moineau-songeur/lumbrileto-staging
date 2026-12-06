if (window.location.pathname.indexOf("/t") > -1) {
    $(function(){
		

        $('.viae_subProfil').each(function() {
            var subprofil = $(this).html();
            $(this).closest('.SUJ').find('.SUJleft').html(subprofil);
            $(this).remove();
        });
		
		
    });
	$(function(){
		
$('.viae_headProfil').each(function() {
            var headprofil = $(this).html();
	console.log(headprofil);
            $(this).closest('.SUJ').find('.PROhead').html(headprofil);
            $(this).remove();
        });
		
		
    });
	
}