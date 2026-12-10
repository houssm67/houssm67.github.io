/* UI text in French and English, plus the current-language state. */
(function () {
  const STRINGS = {
    fr: {
      skipToChat: "Aller au chat",
      simpleView: "Vue simple",
      downloadCv: "Télécharger le CV",
      contact: "Contact",
      expandMap: "Agrandir la carte",
      collapseMap: "Réduire la carte",
      legendProject: "Projet",
      legendSkill: "Compétence",
      legendHub: "Groupe",
      legendCert: "Certificat",
      mapHint: "Cliquez sur un point pour poser une question",
      chatTitle: "Assistant",
      suggested: "Suggestions",
      askLabel: "Votre question",
      askPlaceholder: "Posez une question sur Houssem…",
      send: "Envoyer",
      contactTitle: "Contacter Houssem",
      cName: "Nom",
      cEmail: "Votre email",
      cMessage: "Message",
      close: "Fermer",
      sendMessage: "Envoyer le message",
      sending: "Envoi…",
      sentOk: "Merci ! Votre message a bien été envoyé.",
      sentErr: "L'envoi a échoué. Vous pouvez joindre Houssem sur GitHub.",
      noForm: "Le formulaire de contact n'est pas encore activé. En attendant, vous pouvez joindre Houssem via GitHub",
      me: "Moi",
      certificates: "Certificats",
      education: "Formation",
      languages: "Langues",
      mapTitle: "Explorez mon parcours",
      botName: "Assistant de Houssem",
      you: "Vous",
      projectsWord: "projets",
      fAll: "Tout",
      eyebrow: "Portfolio · Cliquez une étoile pour en savoir plus",
      botSub: "Répond uniquement à partir de son portfolio",
      zoomIn: "Zoomer",
      zoomOut: "Dézoomer",
      zoomReset: "Recentrer la carte",
      kbdHint: "pour écrire une question",
      toDark: "Passer en mode sombre",
      toLight: "Passer en mode clair",
    },
    en: {
      skipToChat: "Skip to chat",
      simpleView: "Simple view",
      downloadCv: "Download CV",
      contact: "Contact",
      expandMap: "Expand map",
      collapseMap: "Collapse map",
      legendProject: "Project",
      legendSkill: "Skill",
      legendHub: "Group",
      legendCert: "Certificate",
      mapHint: "Click any point to ask about it",
      chatTitle: "Assistant",
      suggested: "Suggested",
      askLabel: "Your question",
      askPlaceholder: "Ask about Houssem…",
      send: "Send",
      contactTitle: "Contact Houssem",
      cName: "Name",
      cEmail: "Your email",
      cMessage: "Message",
      close: "Close",
      sendMessage: "Send message",
      sending: "Sending…",
      sentOk: "Thanks! Your message was sent.",
      sentErr: "Sending failed. You can reach Houssem on GitHub.",
      noForm: "The contact form isn't switched on yet. Meanwhile you can reach Houssem via GitHub",
      me: "Me",
      certificates: "Certificates",
      education: "Education",
      languages: "Languages",
      mapTitle: "Explore my path",
      botName: "Houssem's assistant",
      you: "You",
      projectsWord: "projects",
      fAll: "All",
      eyebrow: "Portfolio · Click a star to learn more",
      botSub: "Answers only from his portfolio",
      zoomIn: "Zoom in",
      zoomOut: "Zoom out",
      zoomReset: "Reset the map",
      kbdHint: "to type a question",
      toDark: "Switch to dark mode",
      toLight: "Switch to light mode",
    },
  };

  const saved = (() => { try { return localStorage.getItem("lang"); } catch (e) { return null; } })();
  const browser = (navigator.language || "fr").slice(0, 2);
  let lang = saved || (browser === "en" ? "en" : "fr");
  const listeners = [];

  window.I18N = {
    get lang() { return lang; },
    t(key) { return (STRINGS[lang] && STRINGS[lang][key]) || STRINGS.fr[key] || key; },
    tl(key, l) { return (STRINGS[l] && STRINGS[l][key]) || key; },
    /* Pick the fr/en value of a bilingual field. */
    pick(field, l) {
      if (field == null) return "";
      if (typeof field === "string") return field;
      const want = l || lang;
      return field[want] || field.fr || field.en || "";
    },
    set(l) {
      lang = l;
      try { localStorage.setItem("lang", l); } catch (e) { /* private mode */ }
      document.documentElement.lang = l;
      listeners.forEach((fn) => fn(l));
    },
    onChange(fn) { listeners.push(fn); },
    applyStatic() {
      document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = this.t(el.dataset.i18n); });
      document.querySelectorAll("[data-i18n-label]").forEach((el) => { el.setAttribute("aria-label", this.t(el.dataset.i18nLabel)); el.title = this.t(el.dataset.i18nLabel); });
      document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => { el.placeholder = this.t(el.dataset.i18nPlaceholder); });
    },
  };
  document.documentElement.lang = lang;
})();
