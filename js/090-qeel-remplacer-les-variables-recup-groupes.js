jQuery(document).ready(function() {
      var that = this;
   jQuery.ajax({
      url: '/g3-la-konsilio',
      type: 'GET',
      success: function(data) {
        var $QEELdata = jQuery(data);
        var QEELnum = $QEELdata.find('#grp_num').text() - 1;
        jQuery(that).find('.qeel-k span').html(QEELnum);
      }
    });
  
   jQuery.ajax({
      url: '/g4-la-protektado',
      type: 'GET',
      success: function(data) {
        var $QEELdata = jQuery(data);
        var QEELnum = $QEELdata.find('#grp_num').text() - 1;
        jQuery(that).find('.qeel-p span').html(QEELnum);
      }
    });
  
   jQuery.ajax({
      url: '/g7-espero',
      type: 'GET',
      success: function(data) {
        var $QEELdata = jQuery(data);
        var QEELnum = $QEELdata.find('#grp_num').text() - 1;
        jQuery(that).find('.qeel-e span').html(QEELnum);
      }
    });
  
   jQuery.ajax({
      url: '/g9-revulo',
      type: 'GET',
      success: function(data) {
        var $QEELdata = jQuery(data);
        var QEELnum = $QEELdata.find('#grp_num').text() - 1;
        jQuery(that).find('.qeel-r span').html(QEELnum);
      }
    });  
  
    jQuery.ajax({
      url: '/g10-genulo',
      type: 'GET',
      success: function(data) {
        var $QEELdata = jQuery(data);
        var QEELnum = $QEELdata.find('#grp_num').text() - 1;
        jQuery(that).find('.qeel-g span').html(QEELnum);
      }
    });
  });