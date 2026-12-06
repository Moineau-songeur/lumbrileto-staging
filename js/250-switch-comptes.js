$(function() {
    var allowMove = false;
    if ("undefined" != typeof localStorage) {
        var e = {},
            t = {
                x: 0,
                y: 0
            },
            q = allowMove,
            n = window.location.hostname.replace(/\./gi, "_"),
            a = function() {
                try {
                    if ("l21nus_" + n + "_nc" in localStorage) {
                        var t = localStorage.getItem("l21nus_" + n + "_nc");
                        void 0 !== e[t] && $.cookie("fa_" + n + "_data", e[t].sid, {
                            expires: 30,
                            domain: window.location.hostname
                        }), $.ajax({
                            url: "/login",
                            crossDomain: !1,
                            accepts: "html",
                            dataType: "html",
                            success: function(a) {
                                var s = $(a.match(/<form[^>]*name="form_login"[^>]*>.*<\/form>/gi) + " ");
                                if (s.length) {
                                    var i = s.find("input"),
                                        o = $('#l21nus-clis a[data-uid="' + t + '"]');
                                    if (o.length > 0) {
                                        o.removeClass("l21nus-loading");
                                        var l = o.offset().top - $("#l21nus-clis").offset().top;
                                        if ($("#l21nus-login").length > 0) $("#l21nus-login").show().css("top", l + "px"), $('#l21nus-login input[name="username"]').val(e[t].name);
                                        else {
                                            var d = $('<div style="top:' + l + 'px" id="l21nus-login"><form method="POST" action="/login" name="form_login"></form></div>');
                                            $.each(i, function() {
                                                "autologin" == $(this).attr("name") ? $(this).css({
                                                    visiblity: "hidden",
                                                    position: "fixed",
                                                    left: "-1000px"
                                                }).prop("checked", !0) : "username" == $(this).attr("name") ? ($(this).attr("placeholder", "Pseudonyme"), $(this).val(e[t].name)) : "password" == $(this).attr("name") ? $(this).attr("placeholder", "Mot de passe") : "redirect" == $(this).attr("name") && $(this).val(window.location.href), $(this).keypress(function(e) {
                                                    10 != e.which && 13 != e.which || this.form.submit()
                                                }), $(this).removeClass(), d.find("form").append($(this))
                                            }), $("#l21nus-clis").append(d)
                                        }
                                    }
                                } else localStorage.removeItem("l21nus_" + n + "_nc"), window.location.reload()
                            }
                        })
                    }
                } catch (e) {}
            };
        "undefined" != typeof _userdata && 0 == $("#l21nus-clis").length && ("l21nus_" + n + "_pos" in localStorage && "undefined" != (s = localStorage.getItem("l21nus_" + n + "_pos")) && (t = JSON.parse(s)), $("body").prepend('<div style="top:' + t.y + "px;left:" + t.x + 'px;display:none" id="l21nus-clis"></div>'));
        try {
            var s;
            "l21nus_" + n + "_clist" in localStorage && "undefined" != (s = localStorage.getItem("l21nus_" + n + "_clist")) && (e = JSON.parse(s))
        } catch (e) {}
        "undefined" != typeof _userdata && _userdata.session_logged_in && (e[_userdata.user_id] = {
            userid: _userdata.user_id,
            avatar: _userdata.avatar,
            name: _userdata.username,
            sid: $.cookie("fa_" + n + "_data")
        }, localStorage.setItem("l21nus_" + n + "_clist", JSON.stringify(e))), $("#l21nus-clis").prepend("<ul style='cursor:" + (allowMove ? "move" : "default") + "!important'></ul>"), $.each(e, function(e, t) {
            var n = !1;
            "undefined" != typeof _userdata && _userdata.session_logged_in && _userdata.user_id == t.userid && (n = !0), $("#l21nus-clis ul").append("<li" + (n ? ' class="l21nus-logged"' : "") + '><a title="' + t.name + '" data-uid="' + t.userid + '" href="#">' + t.avatar + '</a><span class="l21nus-cdel" data-uid="' + t.userid + '">x</span></li>')
        }), $("#l21nus-clis li:not(.l21nus-logged) a").click(function(t) {
            if (t.preventDefault(), t.stopPropagation(), $(".l21nus-loading").length > 0) return !1;
            var s = $(this).data("uid");
            void 0 !== e[s] && (localStorage.setItem("l21nus_" + n + "_nc", s), $(this).addClass("l21nus-loading"), _userdata && _userdata.session_logged_in ? $.ajax({
                url: "/login?logout=1",
                crossDomain: !1,
                accepts: "html",
                dataType: "html",
                success: function(e) {
                    var t = e.match(/<input[^>]*name="(tid|key)"[^>]*value="([0-9a-zA-Z]+)"[^>]*>/gi);
                    $.each(t, function(e, t) {
                        e = $(t), window[e.attr("name")] = e.val()
                    }), void 0 !== window.key && void 0 !== window.tid && $.post("/login?logout=1&key=" + window.key + "&tid=" + window.tid, function() {
                        a()
                    })
                }
            }) : a())
        }), $(".l21nus-cdel").click(function() {
            if ($("#l21nus-login").hide(), confirm("Êtes-vous sûr de vouloir oublier ce compte ?")) {
                var t = $(this).data("uid");
                void 0 !== e[t] && (delete e[t], localStorage.setItem("l21nus_" + n + "_clist", JSON.stringify(e)), $(this).parent().remove())
            }
        }), q && ($.fn.dragdrop = function(e) {
            return this.bind("mousedown", function(n) {
                var a = $(n.target);
                if (console.log(a.closest("form")), a.hasClass("l21nus-cdel") || a.closest("form").length > 0) return n.preventDefault(), n.stopPropagation(), !1;
                $("body").addClass("l21nus-moving");
                var s = parseInt($(e).parent().css("top").replace("px", "")),
                    i = parseInt($(e).parent().css("left").replace("px", "")),
                    o = n.clientX - i,
                    l = n.clientY - s,
                    d = $("body").width(),
                    r = $("body").height();
                $(document).bind("mousemove", function(n) {
                    $("#l21nus-login").hide(), t.x = Math.min(d, Math.max(0, n.clientX - o)), t.y = Math.min(r, Math.max(0, n.clientY - l)), $(e).parent().css("left", t.x + "px").css("top", t.y + "px")
                })
            }), $(window).bind("mouseup", function(e) {
                $("body").removeClass("l21nus-moving"), $(document).unbind("mousemove"), localStorage.setItem("l21nus_" + n + "_pos", JSON.stringify(t))
            }), this
        }, $("#l21nus-clis ul").dragdrop("#l21nus-clis ul"))
    }
});