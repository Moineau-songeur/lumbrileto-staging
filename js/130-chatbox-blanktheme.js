// Tutoriel : https://blankthemerpg.forumactif.com/h19-installation-canvas-chatbox


(function () {
  const CB = {
    useTheme: true,
    // true = si utilisation d'un thème clair/sombre, false = sans thème


    colorByDefault: "--texte-doux",
    // Nom de la variable CSS pour la couleur du texte par défaut du forum


    cssPage: "https://lumbrileto.forumactif.com/h8-chatbox-css",
    // lien de page HTML contenant le CSS de la chatbox


    fullPage: "https://lumbrileto.forumactif.com/h9-page-chatbox",
    // false = pas de page exlusive à la CB, sinon mettre le lien de la page entre guillemets (comme le lien au-dessus)


    async loadChatboxCSS() {
      try {
        const response = await fetch(this.cssPage);
        if (!response.ok) throw new Error("Failed to load Chatbox CSS");
        return await response.text();
      } catch (error) {
        console.error("Error:", error);
      }
    },


    setTheme(frameDoc) {
      const colorScheme = document.documentElement.getAttribute("data-color-scheme");
      frameDoc.documentElement.setAttribute("data-color-scheme", colorScheme);
    },


    getTextColor() {
      return getComputedStyle(document.documentElement).getPropertyValue(this.colorByDefault).trim();
    },


    setChatboxColor(color, frameDoc) {
      const inputColor = frameDoc.querySelector('input[name="scolor"]');
      const colorPreview = frameDoc.querySelector("#divcolor-preview");
      /* Forumactif fait evoluer le gabarit de sa chatbox. Sans cette
         garde, un seul element manquant leve une exception dans un
         gestionnaire `async`, donc un rejet de promesse : rien ne
         s'affiche, et TOUT ce qui suit dans onload est abandonne. */
      if (!inputColor || !colorPreview) { return; }
      inputColor.value = color;
      colorPreview.style.backgroundColor = color;
    },


    toggleEditButtons(e, editButtons) {
      const isTextInput = e.target.closest("input#message");
      const isEditButtonArea = e.target.closest(".right-box");


      if (isTextInput) {
        editButtons.classList.add("show");
      } else if (!isEditButtonArea && editButtons.classList.contains("show")) {
        editButtons.classList.remove("show");
      }
    },


    goFullpage(frameDoc) {
      const fullpageLink = frameDoc.querySelector("a.chat-title");
      /* Meme garde. C'est ici que se produisait le rejet de promesse de
         la page d'accueil : « Cannot set properties of null (setting
         'href') ». Le lien pleine page etait absent du cadre. */
      if (!fullpageLink) { return; }
      if (!this.fullPage) {
        fullpageLink.style.pointerEvents = "none";
        return;
      }


      if (window.location.href == this.fullPage) {
        fullpageLink.style.pointerEvents = "none";
      } else {
        fullpageLink.href = this.fullPage;
        fullpageLink.title = "Accédez à la chatbox en pleine page";
      }
    },


    init() {
      document.addEventListener("DOMContentLoaded", () => {
        if (_userdata.session_logged_in !== 1) {
          document.querySelector("#frame_chatbox").style.display = "none";
          return;
        }


        const frame = document.querySelector("#frame_chatbox > object");
        if (!frame) return;


        const frameContainer = frame.closest("#frame_chatbox");
        frameContainer.classList.add("loading");


        frame.onload = async () => {
          const frameDoc = frame.contentDocument || frame.contentWindow.document;
          if (!frameDoc) return;


          // Inject the CSS content into the frame
          const css = frameDoc.createElement("style");
          css.type = "text/css";
          const cssContent = await this.loadChatboxCSS();
          if (cssContent) css.textContent = cssContent;
          frameDoc.head.appendChild(css);


          frameContainer.classList.remove("loading");


          // handle fullpage
          this.goFullpage(frameDoc);


          // Move smiley box into text input
          const textField = frameDoc.querySelector(".text-field");
          const smilies = frameDoc.querySelector("#divsmilies");
          if (textField && smilies) textField.appendChild(smilies);


          // default color
          const defaultColor = this.getTextColor();
          if (!document.cookie.includes("CB_color")) {
            this.setChatboxColor(defaultColor, frameDoc);
          }


          // Add reset button functionality
          const editButtons = frameDoc.querySelector(".right-box:not(.style-buttons)");


          // Toggle visibility of edit buttons based on click
          const toggleEditButtons = (e) => {
            this.toggleEditButtons(e, editButtons);
          };


          // Attach event listeners to both frameDoc and document
          [frameDoc, document].forEach((doc) => doc.addEventListener("click", toggleEditButtons));
          const messageForm = frameDoc.querySelector("#chatbox_footer form");
          if (messageForm) messageForm.addEventListener("submit", toggleEditButtons);


          // Setup default color and theme
          if (this.useTheme) {
            this.setTheme(frameDoc);


            // Setup observer for theme changes
            const observer = new MutationObserver(() => {
              this.setTheme(frameDoc);
              this.setChatboxColor(this.getTextColor(), frameDoc);
            });
            observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-color-scheme"] });


            // Remove button color customization
            const colorButton = frameDoc.querySelector("#divcolor");
            colorButton.style.display = "none";
          } else {
            // Create reset button
            const resetButton = frameDoc.createElement("button");
            resetButton.id = "resetColor";
            resetButton.textContent = "Réinitialiser";
            resetButton.type = "button";
            editButtons.appendChild(resetButton);


            // Reset button actions
            resetButton.addEventListener("click", () => {
              const color = this.getTextColor();
              this.setChatboxColor(color, frameDoc);
              document.cookie = `CB_color=${color}; path=/;`;
            });
          }


          // Add event listener for #chatbox_display_archives link
          const archiveLink = frameDoc.querySelector("#chatbox_display_archives");
          if (archiveLink) {
            archiveLink.addEventListener("click", () => {
              frameContainer.classList.add("loading");
              setTimeout(() => frameContainer.classList.remove("loading"), 2000);
            });
          }
        };
      });
    },
  };


  // Initialize the ChatboxModule
  CB.init();
})();