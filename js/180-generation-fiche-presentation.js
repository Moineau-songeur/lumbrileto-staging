$(function() {
    const fiches = document.querySelectorAll(".prefiche_complete");
    if (fiches.length === 0) return;

    // Fonction pour nettoyer les déformations injectées par Forumactif
    function nettoyerHTML(html) {
        let code = html;

        // 1. Restaurer les caractères spéciaux (tirets cadratins, espaces)
        code = code.replace(/&#8212;/g, "—");
        code = code.replace(/&nbsp;/g, " ");

        // 2. Nettoyer les <br> injectés à L'INTÉRIEUR des commentaires HTML
        code = code.replace(/(<!--[\s\S]*?-->)/g, function(comment) {
            return comment.replace(/<br\s*\/?>/gi, "\n");
        });

        // 3. Supprimer les <br> parasites autour des commentaires et des divs
        code = code.replace(/<br\s*\/?>\s*(<!--)/gi, "\n$1");
        code = code.replace(/(-->)\s*<br\s*\/?>/gi, "$1\n");
        code = code.replace(/<br\s*\/?>\s*(<\/?div)/gi, "\n$1");
        code = code.replace(/(<\/div>)\s*<br\s*\/?>/gi, "$1\n");
        code = code.replace(/(<div[^>]*>)\s*<br\s*\/?>/gi, "$1\n");

        // 4. Nettoyer les sauts de ligne multiples
        code = code.replace(/\n{3,}/g, "\n\n");

        return code.trim();
    }

    fiches.forEach(function(prefiche) {
        prefiche.classList.add("en-edition");

        // Mode éditable
        const saisies = prefiche.querySelectorAll(".saisie");
        saisies.forEach(function(span) {
            span.setAttribute("contenteditable", "true");
        });

        // Modification des images via lien texte
        const inputsLien = prefiche.querySelectorAll(".lien-image");
        inputsLien.forEach(function(input) {
            input.addEventListener("input", function() {
                const cibleId = input.getAttribute("data-cible");
                const imageCible = prefiche.querySelector("#" + cibleId);
                const nouveauLien = input.value.trim();
                
                if (imageCible && nouveauLien !== "") {
                    imageCible.src = nouveauLien;
                }
            });
        });

        // Ajout dynamique d'éléments
        const zonesRajout = prefiche.querySelectorAll(".rajout");
        zonesRajout.forEach(function(zone) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "btn-ajout";
            btn.textContent = "+ Ajouter un élément";
            zone.appendChild(btn);

            btn.addEventListener("click", function() {
                if (zone.closest(".VMfiche_txt")) {
                    btn.insertAdjacentHTML("beforebegin", '<span class="capacite">• <span class="saisie" contenteditable="true">Nom de la compétence</span></span> : <span class="points"><span class="saisie" contenteditable="true">+ 2</span></span>\n<i><span class="saisie" contenteditable="true">Explication plus ou moins longue :&#39;)</span></i><br/><br/>\n');
                } else {
                    btn.insertAdjacentHTML("beforebegin", '▬ <span class="saisie" contenteditable="true">Adjectif</span>\n');
                }
            });
        });
    });

    // Génération du code brut
    const btnsGenerer = document.querySelectorAll(".btn-generer");
    const zonesCode = document.querySelectorAll(".zone-code");
    const resultatsCode = document.querySelectorAll(".resultat-code");

    btnsGenerer.forEach(function(btnGenerer, index) {
        btnGenerer.addEventListener("click", function() {
            const ficheSource = fiches[index] || fiches[0];
            const clone = ficheSource.cloneNode(true);
            
            clone.classList.remove("en-edition");
            
            // 1. Suppression des inputs et boutons d'édition
            const elementsASupprimer = clone.querySelectorAll(".lien-image, .btn-ajout"); 
            elementsASupprimer.forEach(function(el) {
                el.remove();
            });

            // 2. Nettoyage des attributs d'édition
            const spansEdites = clone.querySelectorAll(".saisie");
            spansEdites.forEach(function(span) {
                span.removeAttribute("contenteditable");
                span.removeAttribute("style");
            });

            // 3. Suppression des ID sur les images
            const imagesAnettoyer = clone.querySelectorAll("img");
            imagesAnettoyer.forEach(function(img) {
                img.removeAttribute("id");
            });

            // 4. Extraction et filtrage du HTML
            const htmlPropre = nettoyerHTML(clone.innerHTML);

            const targetResultat = resultatsCode[index] || resultatsCode[0];
            const targetZone = zonesCode[index] || zonesCode[0];

            if (targetResultat) {
                targetResultat.value = htmlPropre;
            }
            if (targetZone) {
                targetZone.style.display = "block";
            }

            btnGenerer.style.display = "none"; 

            // Verrouillage visuel de la fiche sur la page
            fiches.forEach(function(f) {
                f.classList.remove("en-edition");
                f.querySelectorAll(".saisie").forEach(function(s) {
                    s.removeAttribute("contenteditable");
                    s.removeAttribute("style");
                });
                f.querySelectorAll(".btn-ajout, .lien-image").forEach(function(el) {
                    el.style.display = "none";
                });
            });
        });
    });
});