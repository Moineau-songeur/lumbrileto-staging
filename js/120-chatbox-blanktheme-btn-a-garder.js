$(function() {
  
  $("svg#cb_switch_members").attr("class", "cb_active_btn");
  $("svg#cb_switch_channels").attr("class", "none");
  
  $("#chatbox_channels").attr("style", "display:none;top:60px");
  $("#chatbox_members").attr("style", "display:block;top:60px");
 
});