$(function() {
        $('img.emojione').each(function() {
          $(this).after( $(this).attr('alt') ).remove();
        });
    });