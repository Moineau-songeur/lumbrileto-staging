function updateProfileFields(parent) {
	let PROfields = $(parent).find('.PRO-fields').html().split('_$_$_');
	PROfields.forEach((x) => {
	  const config = x.split('_@_@_');
	  const label = config[0].replace(/<[^>]*>/gi,'').replace(/[*:]/gi,'').replace('&nbsp;','').trim();
	  const slug = slugify(label);
	  if ($(parent).find('.PRO-'+slug).length) {
		if ($(parent).find('.PRO-'+slug).is('a, a *')) {
		  $(parent).find('.PRO-'+slug).attr('href',$('<div>'+config[1]+'</div>').html());
		}
		else {
		  $(parent).find('.PRO-'+slug).html(config[1]);
		}
	  }
	});
	$(parent).find('.PRO-mp').attr('href',$(parent).find('.PROliens a[href^="/privmsg?mode=post"]').attr('href'));

	/* Competences : liste, pas un paragraphe -- chaque retour a la ligne
	   devient sa propre cartouche (meme habillage que les capacites),
	   plutot qu'un seul bloc de texte. */
	const $competences = $(parent).find('.PRO-comptences');
	if ($competences.length) {
		const lignes = $competences.html().split(/<br\s*\/?>|\r\n|\r|\n/i)
			.map((ligne) => ligne.trim())
			.filter((ligne) => ligne.length);
		$competences.html(lignes.map((ligne) => '<span class="PROaction-pilule">' + ligne + '</span>').join(''));
	}
}

function slugify(str) {
  str = str.replace(/^\s+|\s+$/g, '');
  str = str.toLowerCase();
  str = str.replace(/[^a-z0-9 -]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-');
  return str;
}


/* Met a jour le libelle d'un onglet SANS remplacer son <span>.
   Le clic a eu lieu sur ce span ; le detruire coupe la chaine de
   remontee de l'evenement. Switcheroo delegue ses trois ecouteurs de
   clic sur `document` : quand l'evenement y arrive, monomer.js remonte
   l'arbre depuis event.target, tombe sur un noeud detache dont le
   parentNode vaut null, et appelle Element.matches dessus -> trois
   « Uncaught TypeError: Illegal invocation » a chaque clic d'onglet. */
function libelleOnglet($onglets, libelle) {
	$onglets.each(function () {
		const $span = $(this).find('span');
		if ($span.length) { $span.text(libelle); }
		else { $(this).html('<span>' + libelle + '</span>'); }
	});
}

function showProfileFields(onglet, parent) {
	const isActive = $(parent).find('.' + onglet).hasClass('active');
	$('.PROstats,.PROinrp,.PROirl,.PROaction').removeClass('active');
	libelleOnglet($('.PROonglets-stats'), 'STATS');
	libelleOnglet($('.PROonglets-inrp'), 'PERSO');
	libelleOnglet($('.PROonglets-irl'), 'COMPTE');
	libelleOnglet($('.PROonglets-action'), "VOIR LES POINTS D'ACTION");
	if (!isActive) {
		$(parent).find('.' + onglet).addClass('active');
		libelleOnglet($(parent).find('.' + onglet.replace('PRO', 'PROonglets-')), 'FERMER');
	}
}
