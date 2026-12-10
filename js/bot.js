/*
 * The chatbot engine. Free, runs in the browser, no AI API.
 * It understands questions by spotting known names (projects, skills, certificates, languages)
 * and intent keywords (FR + EN), then builds an answer ONLY from data/profile.js.
 * If it can't find the answer in the profile, it says so. It never invents facts.
 */
(function () {
  const P = () => window.PROFILE;

  // ---------- text helpers ----------
  const norm = (s) => String(s || "")
    .toLowerCase()
    .replace(/c#/g, " csharp ").replace(/c\+\+/g, " cpp ").replace(/\.net/g, " dotnet ")
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[’'\u060c\u061b\u061f]/g, " ")
    .replace(/[^a-z0-9؀-ۿ/+.-]+/g, " ")
    .replace(/(^|\s)[.-]+|[.-]+(\s|$)/g, " ")
    .replace(/\s+/g, " ").trim();
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const a = (url, text) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>`;
  const ul = (items) => items.length ? "<ul>" + items.map((i) => `<li>${i}</li>`).join("") + "</ul>" : "";
  const p = (s) => `<p>${s}</p>`;
  const L = (l, fr, en) => (l === "en" ? en : fr);
  const pick = (f, l) => I18N.pick(f, l);
  const listJoin = (arr, l) => {
    if (arr.length <= 1) return arr.join("");
    return arr.slice(0, -1).join(", ") + L(l, " et ", " and ") + arr[arr.length - 1];
  };

  function lev(x, y) {
    if (Math.abs(x.length - y.length) > 2) return 9;
    const d = Array.from({ length: x.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= y.length; j++) d[0][j] = j;
    for (let i = 1; i <= x.length; i++) for (let j = 1; j <= y.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
    }
    return d[x.length][y.length];
  }

  // ---------- language detection ----------
  const FR_W = "le la les des du de est que qui quoi quel quelle quels quelles il elle sont pour avec dans une un sur ses son sa projet projets competences competence pourquoi comment ou parle t a-t-il fait peut bonjour salut merci connait maitrise langues certificats formation etudes".split(" ");
  const EN_W = "the is what which who how does did his he are with in about tell me skills skill project projects why where can know has have hello hi thanks languages certificates education strongest best".split(" ");
  function detectLang(raw, fallback) {
    if (/[؀-ۿ]/.test(raw)) return "ar";
    const t = norm(raw).split(" ");
    let fr = 0, en = 0;
    t.forEach((w) => { if (FR_W.includes(w)) fr++; if (EN_W.includes(w)) en++; });
    if (fr === en) return fallback;
    return fr > en ? "fr" : "en";
  }

  // ---------- entity spotting ----------
  function candidates() {
    const out = [];
    const push = (type, ref, phrases) => phrases.filter(Boolean).forEach((ph) => {
      const n = norm(ph);
      if (n.length >= 2) out.push({ type, ref, phrase: n });
    });
    P().projects.forEach((x) => push("project", x, [x.name, x.id.replace(/-/g, " "), x.id, ...(x.aliases || [])]));
    P().certificates.forEach((x) => push("cert", x, [x.title.fr, x.title.en, ...(x.aliases || [])]));
    P().skills.forEach((x) => push("skill", x, [x.name.length > 1 ? x.name : "", x.id.length > 1 ? x.id.replace(/-/g, " ") : "", ...(x.aliases || [])]));
    P().languages.forEach((x) => push("language", x, [x.name.fr, x.name.en, ...(x.aliases || [])]));
    return out;
  }

  function findEntities(text) {
    const n = " " + norm(text) + " ";
    const tokens = n.trim().split(" ");
    const found = [];
    const seen = new Set();
    candidates().forEach((c) => {
      const key = c.type + ":" + (c.ref.id);
      if (seen.has(key)) return;
      let hit = false;
      if (c.phrase.includes(" ")) hit = n.includes(" " + c.phrase + " ");
      else {
        hit = tokens.includes(c.phrase);
        if (!hit && c.phrase.length >= 5) {
          const maxD = c.phrase.length >= 8 ? 2 : 1;
          hit = tokens.some((t) => t.length >= 4 && lev(t, c.phrase) <= maxD);
        }
      }
      if (hit) { seen.add(key); found.push(c); }
    });
    // "postgresql" also matches "sql" alias-free — drop a skill fully contained in a longer matched skill name
    return found;
  }

  // ---------- intents ----------
  const INTENTS = {
    greet: ["bonjour", "salut", "hello", "hi", "hey", "salam", "coucou", "bonsoir", "yo"],
    thanks: ["merci", "thanks", "thank you", "thx", "parfait", "super", "great", "cool", "top"],
    about: ["من هو", "qui est", "who is", "presente", "presentation", "introduce", "about him", "a propos", "parle moi de lui", "tell me about him", "tell me about houssem", "parle moi de houssem", "c est qui", "profil", "profile", "resume him", "resume de", "summary"],
    projects: ["مشاريع", "مشاريعه", "مشروع", "projet", "projets", "project", "projects", "realisation", "realisations", "built", "construit", "travaux", "portfolio", "build", "made", "fait", "developpe", "developed"],
    strongest: ["meilleur", "plus fort", "strongest", "best", "proudest", "fier", "impressive", "impressionnant", "favori", "favorite", "favourite", "principal", "main project", "top project"],
    skills: ["مهارات", "مهاراته", "تقنيات", "competence", "competences", "skill", "skills", "stack", "technologie", "technologies", "techno", "technos", "tech", "maitrise", "outils", "tools", "savoir faire", "expertise", "connaissances", "knows", "capable"],
    used: ["utilise", "utilisee", "utilises", "used", "use", "uses", "using", "experience", "where", "ou a t il", "dans quel", "in which", "worked with", "travaille avec", "connait", "know", "maitrise", "sait"],
    certs: ["شهادات", "شهاداته", "certificat", "certificats", "certificate", "certificates", "certification", "certifications", "attestation", "training", "trainings", "badge"],
    education: ["دراسة", "جامعة", "يدرس", "etude", "etudes", "education", "universite", "university", "ecole", "school", "isima", "licence", "degree", "diplome", "studies", "etudie", "study", "studying", "formation academique", "cursus", "faculte", "college"],
    spoken: ["لغات", "اللغات", "langue", "langues", "parle", "parle t il", "speak", "speaks", "spoken", "anglais", "francais", "arabe", "allemand", "english", "french", "arabic", "german"],
    contact: ["تواصل", "اتصال", "contact", "contacter", "joindre", "email", "mail", "telephone", "phone", "numero", "number", "reach", "linkedin", "whatsapp", "appeler", "call"],
    github: ["github", "code source", "source code", "repo", "repos", "depot", "repository", "code"],
    cv: ["cv", "resume", "curriculum"],
    pfe: ["تربص", "pfe", "stage", "stagiaire", "internship", "intern", "disponible", "available", "availability", "disponibilite", "objectif", "objectifs", "goal", "goals", "cherche", "looking for", "recherche", "end of studies", "fin d etudes"],
    why: ["pourquoi", "why", "recruter", "hire", "embaucher", "choisir", "choose", "pick", "good fit", "bon candidat", "valeur", "atout", "atouts", "strength", "strengths", "forces", "point fort", "points forts", "qualites", "qualities"],
    location: ["habite", "live", "lives", "based", "located", "ville", "city", "pays", "country", "ou est il", "where is he", "localisation", "location", "from"],
    dataVsDev: ["data ou dev", "data or dev", "plus data", "more data", "more dev", "plus dev", "profil data", "data engineer or", "dev ou data", "dev or data"],
    how: ["comment", "how", "fonctionne", "works", "work", "marche", "deploy", "deploie", "architecture", "etapes", "steps", "process"],
    results: ["resultat", "resultats", "result", "results", "conclusion", "trouve", "found", "chiffres", "numbers", "performance", "accuracy", "precision"],
    bot: ["es tu", "are you", "tu es", "who are you", "qui es tu", "chatbot", "robot", "bot", "ia ", "ai ", "comment tu marches", "how do you work", "gpt"],
    hobbies: ["hobby", "hobbies", "loisir", "loisirs", "passion", "passions", "temps libre", "free time", "sport", "aime faire", "likes to do", "interests", "interets"],
    experience: ["experience professionnelle", "work experience", "job", "emploi", "travaille ou", "employer", "entreprise", "company", "worked at", "a travaille", "stage precedent", "previous internship"],
  };

  function intents(text) {
    const n = " " + norm(text) + " ";
    const hits = {};
    Object.entries(INTENTS).forEach(([k, words]) => {
      words.forEach((w) => {
        const ww = norm(w);
        if (n.includes(" " + ww + " ")) hits[k] = (hits[k] || 0) + 1;
      });
    });
    return hits;
  }

  // ---------- answer builders ----------
  const skillById = (id) => P().skills.find((s) => s.id === id);
  const projectsUsing = (sid) => P().projects.filter((x) => (x.skills || []).includes(sid));
  const certsUsing = (sid) => P().certificates.filter((x) => (x.skills || []).includes(sid));
  const projName = (x) => x.repo ? a(x.repo, x.name) : esc(x.name);
  const fmtDate = (d, l) => {
    if (!d) return "";
    const [y, m, dd] = d.split("-").map(Number);
    return new Date(y, m - 1, dd).toLocaleDateString(l === "en" ? "en-GB" : "fr-FR", { day: "numeric", month: "long", year: "numeric" });
  };
  const sq = (l, fr, en) => L(l, fr, en); // suggestion helper

  function ansAbout(l) {
    const id = P().identity;
    const edu = P().education[0];
    return {
      focus: ["me"],
      html: p(esc(pick(P().about, l))) +
        (edu ? p(L(l, "Formation : ", "Education: ") + esc(pick(edu.degree, l)) + ", " + esc(edu.school) + " (" + esc(pick(edu.status, l)).toLowerCase() + ").") : "") +
        p(esc(pick(id.status, l)) + "."),
      follow: [sq(l, "Quel est son projet le plus fort ?", "What's his strongest project?"), sq(l, "Quelles sont ses compétences ?", "What are his skills?"), sq(l, "Pourquoi le choisir pour un PFE ?", "Why pick him for a PFE?")],
    };
  }

  function ansProjects(l) {
    const items = P().projects.map((x) => `<strong>${projName(x)}</strong>: ${esc(pick(x.summary, l))}`);
    return {
      focus: P().projects.map((x) => "p:" + x.id),
      html: p(L(l, `Houssem a ${P().projects.length} projets sur ce site :`, `Houssem has ${P().projects.length} projects on this site:`)) + ul(items),
      follow: P().projects.slice(0, 3).map((x) => sq(l, `Parle-moi de ${x.name}`, `Tell me about ${x.name}`)),
    };
  }

  function ansProject(x, l, focus) {
    const skills = (x.skills || []).map((sid) => skillById(sid)).filter(Boolean).map((s) => esc(s.name));
    const hl = pick(x.highlights, l);
    let html = "";
    if (focus === "skills") {
      html = p(L(l, `Pour <strong>${esc(x.name)}</strong>, Houssem a utilisé : `, `For <strong>${esc(x.name)}</strong>, Houssem used: `) + listJoin(skills, l) + ".");
    } else if (focus === "results" && hl && hl.length) {
      html = p(L(l, `Les points clés de <strong>${esc(x.name)}</strong> :`, `Key points of <strong>${esc(x.name)}</strong>:`)) + ul(hl.map(esc));
    } else if (focus === "repo") {
      html = x.repo ? p(L(l, "Le code est sur GitHub : ", "The code is on GitHub: ") + a(x.repo, x.repo.replace("https://", "")))
        : p(L(l, `${esc(x.name)} n'a pas de dépôt public pour l'instant.`, `${esc(x.name)} has no public repository yet.`));
    } else {
      html = p(`<strong>${esc(x.name)}</strong>. ` + esc(pick(x.details, l) || pick(x.summary, l)));
      if (hl && hl.length) html += ul(hl.map(esc));
      if (skills.length) html += p(L(l, "Technologies : ", "Tech: ") + listJoin(skills, l) + ".");
      if (x.repo) html += p(a(x.repo, L(l, "Voir le code sur GitHub", "See the code on GitHub")));
      if (x.image) html += `<img src="${esc(x.image)}" alt="${esc(x.name)}" loading="lazy" onerror="this.remove()">`;
    }
    const others = P().projects.filter((o) => o.id !== x.id).slice(0, 2);
    const follow = [];
    if (focus !== "skills") follow.push(sq(l, `Quelles technologies pour ${x.name} ?`, `What tech did ${x.name} use?`));
    if (hl && hl.length && focus !== "results") follow.push(sq(l, `Quels résultats pour ${x.name} ?`, `What were the results of ${x.name}?`));
    others.forEach((o) => follow.push(sq(l, `Parle-moi de ${o.name}`, `Tell me about ${o.name}`)));
    return { html, follow: follow.slice(0, 3), project: x, focus: ["p:" + x.id] };
  }

  function ansStrongest(l) {
    const top = P().projects[0];
    const r = ansProject(top, l);
    r.html = p(L(l, `Le projet mis le plus en avant est <strong>${esc(top.name)}</strong>.`, `The project that stands out most is <strong>${esc(top.name)}</strong>.`)) + r.html;
    return r;
  }

  function ansSkills(l, catFilter) {
    const cats = P().categories;
    const groups = Object.keys(cats).filter((c) => !catFilter || c === catFilter).map((c) => {
      const s = P().skills.filter((x) => x.category === c).map((x) => esc(x.name));
      return s.length ? `<strong>${esc(pick(cats[c], l))}</strong>: ${s.join(", ")}` : null;
    }).filter(Boolean);
    return {
      focus: catFilter ? ["h:" + catFilter].concat(P().skills.filter((x) => x.category === catFilter).map((x) => "s:" + x.id)) : [],
      html: p(catFilter ? L(l, "Voici ses compétences dans ce domaine :", "Here are his skills in that area:") : L(l, "Voici ses compétences, par domaine :", "Here are his skills, by area:")) + ul(groups),
      follow: [sq(l, "Où a-t-il utilisé Docker ?", "Where did he use Docker?"), sq(l, "Où a-t-il utilisé Terraform ?", "Where did he use Terraform?"), sq(l, "Quels certificats a-t-il ?", "Which certificates does he have?")],
    };
  }

  function ansSkill(s, l) {
    const projs = projectsUsing(s.id);
    const certs = certsUsing(s.id);
    let html = "";
    if (projs.length) {
      html += p(L(l, `Houssem a utilisé <strong>${esc(s.name)}</strong> dans `, `Houssem used <strong>${esc(s.name)}</strong> in `) +
        listJoin(projs.map(projName), l) + ".");
      if (projs.length === 1) html += p(esc(pick(projs[0].summary, l)));
    }
    if (certs.length) {
      html += p(L(l, "Il a aussi suivi : ", "He also completed: ") + listJoin(certs.map((c) => `${esc(pick(c.title, l))} (${esc(c.issuer)})`), l) + ".");
    }
    if (!projs.length && !certs.length) {
      const cat = P().categories[s.category];
      html = p(L(l, `<strong>${esc(s.name)}</strong> fait partie de ses compétences (${esc(pick(cat, l))}), mais aucun des projets présentés ici ne l'utilise.`,
        `<strong>${esc(s.name)}</strong> is one of his skills (${esc(pick(cat, l))}), but none of the projects shown here uses it.`));
    }
    const follow = projs.slice(0, 2).map((x) => sq(l, `Parle-moi de ${x.name}`, `Tell me about ${x.name}`));
    follow.push(sq(l, "Quelles sont ses compétences ?", "What are his skills?"));
    return {
      html, follow: follow.slice(0, 3), project: projs.length === 1 ? projs[0] : null,
      focus: ["s:" + s.id, "h:" + s.category].concat(projs.map((x) => "p:" + x.id), certs.map((c) => "c:" + c.id)),
    };
  }

  function ansCerts(l, only) {
    const list = only ? [only] : P().certificates;
    const certFocus = ["b:certs"].concat(list.map((c) => "c:" + c.id));
    if (!list.length) return { html: p(L(l, "Aucun certificat n'est encore listé.", "No certificates are listed yet.")), follow: [] };
    const items = list.map((c) => `<strong>${esc(pick(c.title, l))}</strong>, ${esc(c.issuer)}, ${esc(fmtDate(c.date, l))}. ${esc(pick(c.covered, l))}`);
    let html = p(only ? "" : L(l, `Houssem a ${list.length} certificat${list.length > 1 ? "s" : ""} :`, `Houssem has ${list.length} certificate${list.length > 1 ? "s" : ""}:`)) + ul(items);
    if (only && only.image) html += `<img src="${esc(only.image)}" alt="${esc(pick(only.title, l))}" loading="lazy">`;
    return {
      html, focus: certFocus,
      follow: [sq(l, "Quelle est sa formation ?", "What is his education?"), sq(l, "Quelles sont ses compétences ?", "What are his skills?")],
    };
  }

  function ansEducation(l) {
    const items = P().education.map((e) => `<strong>${esc(pick(e.degree, l))}</strong>, ${esc(e.school)} (${esc(pick(e.status, l)).toLowerCase()})`);
    return {
      html: ul(items), focus: ["b:edu"],
      follow: [sq(l, "Quels certificats a-t-il ?", "Which certificates does he have?"), sq(l, "Quels sont ses projets ?", "What are his projects?")],
    };
  }

  function ansSpoken(l, only) {
    const list = only ? [only] : P().languages;
    const items = list.map((x) => `${esc(pick(x.name, l))}: ${esc(pick(x.level, l)).toLowerCase()}`);
    return {
      focus: ["b:langs"],
      html: only ? p(items[0] + ".") : p(L(l, "Langues parlées :", "Languages he speaks:")) + ul(items),
      follow: [sq(l, "Où habite-t-il ?", "Where is he based?"), sq(l, "Quelles sont ses compétences ?", "What are his skills?")],
    };
  }

  function ansContact(l) {
    const id = P().identity;
    const parts = [];
    if (id.contactFormKey) parts.push(L(l, "le bouton <strong>Contact</strong> en haut de la page (votre message arrive directement chez lui)", "the <strong>Contact</strong> button at the top of the page (your message goes straight to him)"));
    if (id.linkedin) parts.push(a(id.linkedin, "LinkedIn"));
    if (id.github) parts.push(a(id.github, "GitHub"));
    return {
      html: p(L(l, "Pour joindre Houssem, utilisez ", "To reach Houssem, use ") + listJoin(parts, l) + ".") +
        p(L(l, "Son numéro de téléphone n'est pas publié sur ce site.", "His phone number isn't published on this site.")),
      follow: [sq(l, "Est-il disponible pour un PFE ?", "Is he available for a PFE?"), sq(l, "Quel est son projet le plus fort ?", "What's his strongest project?")],
    };
  }

  function ansGithub(l) {
    const id = P().identity;
    const repos = P().projects.filter((x) => x.repo).map((x) => a(x.repo, x.name));
    return {
      html: p(L(l, "Son GitHub : ", "His GitHub: ") + a(id.github, id.github.replace("https://", ""))) +
        (repos.length ? p(L(l, "Projets avec code public : ", "Projects with public code: ") + listJoin(repos, l) + ".") : ""),
      follow: [sq(l, "Quel est son projet le plus fort ?", "What's his strongest project?")],
    };
  }

  function ansCv(l) {
    const id = P().identity;
    return {
      html: id.cvPublic
        ? p(L(l, "Vous pouvez télécharger son CV ici : ", "You can download his CV here: ") + a(id.cvPublic, L(l, "CV (PDF)", "CV (PDF)")))
        : p(L(l, "Le CV n'est pas encore en téléchargement sur le site. Vous pouvez le demander via le bouton Contact. En attendant, la ", "The CV isn't downloadable on the site yet. You can ask for it with the Contact button. Meanwhile, the ") +
          `<a href="simple.html">${L(l, "vue simple", "simple view")}</a>` + L(l, " résume tout son profil.", " sums up his whole profile.")),
      follow: [sq(l, "Comment le contacter ?", "How can I contact him?")],
    };
  }

  function ansPfe(l) {
    const goals = pick(P().pfeGoals, l);
    const areas = L(l, "data engineering, DevOps/infrastructure, data science et développement mobile/web",
      "data engineering, DevOps/infrastructure, data science and mobile/web development");
    const html = goals
      ? p(esc(pick(P().identity.status, l)) + ".") + p(esc(goals))
      : p(L(l, "Oui, Houssem cherche un PFE.", "Yes, Houssem is looking for a PFE (end-of-studies internship).")) +
        p(L(l, `Il n'a pas encore précisé sur ce site le domaine ou les dates qu'il préfère. Ses projets couvrent ${areas}. Pour en parler, le plus simple est de le contacter directement.`,
          `He hasn't written on this site yet which field or dates he prefers. His projects cover ${areas}. The easiest way to discuss it is to contact him directly.`));
    return {
      html,
      follow: [sq(l, "Pourquoi le choisir pour un PFE ?", "Why pick him for a PFE?"), sq(l, "Comment le contacter ?", "How can I contact him?")],
    };
  }

  function ansWhy(l) {
    const pr = P().projects;
    const has = (id) => pr.find((x) => x.id === id);
    const pts = [];
    if (has("paas-proxmox")) pts.push(L(l, "Il a automatisé une infrastructure complète : une PaaS qui crée des VM/conteneurs avec Terraform et déploie des apps derrière Nginx, avec une validation des entrées contre l'injection.",
      "He automated a full infrastructure: a PaaS that creates VMs/containers with Terraform and deploys apps behind Nginx, with input validation against injection."));
    if (has("bike-sharing")) pts.push(L(l, "Il sait livrer une chaîne data de bout en bout (Airflow, PostgreSQL, SQL, Streamlit, Docker), testée avec 20 tests pytest.",
      "He can deliver an end-to-end data pipeline (Airflow, PostgreSQL, SQL, Streamlit, Docker), covered by 20 pytest tests."));
    if (has("gold-predictor")) pts.push(L(l, "Il est rigoureux et honnête avec les résultats : son projet sur l'or teste les fuites de données et conclut franchement que l'avantage trouvé ne couvre pas les frais.",
      "He's rigorous and honest about results: his gold project tests for data leakage and openly concludes that the edge it found doesn't cover the fees."));
    if (P().certificates.length) pts.push(L(l, `Il se forme en dehors des cours (${P().certificates.length} certificats : ${P().certificates.map((c) => pick(c.title, l)).join(", ")}).`,
      `He learns beyond his courses (${P().certificates.length} certificates: ${P().certificates.map((c) => pick(c.title, l)).join(", ")}).`));
    const fluent = P().languages.filter((x) => /courant|maternelle|native|fluent|bilingue/i.test(pick(x.level, "fr") + " " + pick(x.level, "en")));
    if (fluent.length > 1) pts.push(L(l, "Il parle couramment ", "He speaks ") + listJoin(fluent.map((x) => pick(x.name, l).toLowerCase()), l).replace(/^./, (c) => l === "en" ? c.toUpperCase() : c) + L(l, ".", " fluently."));
    return {
      html: p(L(l, "Voici ce que montrent ses projets :", "Here's what his projects show:")) + ul(pts.map(esc)) +
        p(L(l, "Le mieux reste d'en parler avec lui via le bouton Contact.", "The best next step is to talk to him with the Contact button.")),
      follow: [sq(l, "Comment sa PaaS déploie-t-elle une application ?", "How does his PaaS deploy an app?"), sq(l, "Est-il disponible pour un PFE ?", "Is he available for a PFE?")],
    };
  }

  function ansLocation(l) {
    return { html: p(L(l, `Houssem est basé à ${esc(P().identity.location)}.`, `Houssem is based in ${esc(P().identity.location.replace("Tunisie", "Tunisia"))}.`)), follow: [sq(l, "Quelle est sa formation ?", "What is his education?")] };
  }

  function ansDataVsDev(l) {
    const data = P().projects.filter((x) => (x.skills || []).some((s) => ["airflow", "pandas", "machine-learning", "etl", "postgresql"].includes(s))).map((x) => esc(x.name));
    const dev = P().projects.filter((x) => (x.skills || []).some((s) => ["flask", "terraform", "react-native", "php", "nginx"].includes(s))).map((x) => esc(x.name));
    return {
      html: p(L(l, "Ses projets couvrent les deux côtés :", "His projects cover both sides:")) +
        ul([L(l, "Data : ", "Data: ") + listJoin(data, l), L(l, "Dev / DevOps : ", "Dev / DevOps: ") + listJoin(dev, l)]) +
        p(L(l, "Il n'a pas indiqué de préférence sur ce site. Vous pouvez lui demander directement.", "He hasn't stated a preference on this site. You can ask him directly.")),
      follow: [sq(l, "Parle-moi du pipeline Bike-Sharing", "Tell me about the Bike-Sharing pipeline"), sq(l, "Parle-moi de la PaaS Proxmox", "Tell me about the Proxmox PaaS")],
    };
  }

  function ansBot(l) {
    return {
      html: p(L(l, "Je suis l'assistant du portfolio de Houssem. Je réponds uniquement à partir des informations qu'il a mises sur ce site (projets, compétences, certificats, formation). Si je ne sais pas, je vous le dis.",
        "I'm the assistant of Houssem's portfolio. I only answer from the information he put on this site (projects, skills, certificates, education). If I don't know something, I'll say so.")),
      follow: [sq(l, "Qui est Houssem ?", "Who is Houssem?")],
    };
  }

  function unknown(l, missing) {
    const what = missing ? L(l, `Je ne vois pas <strong>${esc(missing)}</strong> dans les compétences de Houssem.`, `I don't see <strong>${esc(missing)}</strong> in Houssem's listed skills.`)
      : L(l, "Je n'ai pas cette information sur le site.", "That isn't in the information I have.");
    return {
      html: p(what + " " + L(l, "Je ne veux pas inventer : pour une réponse sûre, demandez-lui directement avec le bouton <strong>Contact</strong>.",
        "I won't guess: for a reliable answer, ask him directly with the <strong>Contact</strong> button.")),
      follow: [sq(l, "Quelles sont ses compétences ?", "What are his skills?"), sq(l, "Quels sont ses projets ?", "What are his projects?"), sq(l, "Qui est Houssem ?", "Who is Houssem?")],
    };
  }

  // Words that are never a skill name (used for the "does he know X?" fallback).
  const NOT_SKILL = new Set("il elle he she it bien well aussi also le la les un une des the a an de du en on with avec quoi what ca this that ce cela houssem lui him des cette ces ses his faire do".split(" "));

  // ---------- main entry ----------
  window.Bot = {
    context: { lastProject: null },

    starter(l) { return (P().starterQuestions[l] || P().starterQuestions.fr).slice(0, 4); },

    welcome(l) {
      const id = P().identity;
      return p(L(l, `Bonjour ! Je suis l'assistant de <strong>${esc(id.name)}</strong>. Posez-moi vos questions sur ses projets, ses compétences, sa formation ou ses certificats. Vous pouvez aussi cliquer sur un point de la carte.`,
        `Hi! I'm <strong>${esc(id.name)}</strong>'s assistant. Ask me about his projects, skills, education or certificates. You can also click any point on the map.`));
    },

    questionFor(node, l) {
      const r = node.ref;
      switch (node.type) {
        case "me": return L(l, "Qui est Houssem ?", "Who is Houssem?");
        case "project": return L(l, `Parle-moi de ${r.name}`, `Tell me about ${r.name}`);
        case "skill": return L(l, `Où a-t-il utilisé ${r.name} ?`, `Where did he use ${r.name}?`);
        case "cert": return L(l, `Parle-moi du certificat ${pick(r.title, l)}`, `Tell me about the ${pick(r.title, l)} certificate`);
        case "hub": return L(l, `Quelles sont ses compétences en ${node.label} ?`, `What are his ${node.label} skills?`);
        case "branch":
          if (node.id === "b:certs") return L(l, "Quels certificats a-t-il ?", "Which certificates does he have?");
          if (node.id === "b:edu") return L(l, "Quelle est sa formation ?", "What is his education?");
          if (node.id === "b:langs") return L(l, "Quelles langues parle-t-il ?", "Which languages does he speak?");
      }
      return node.label;
    },

    answer(raw, uiLang) {
      let l = detectLang(raw, uiLang);
      let arNote = "";
      if (l === "ar") {
        l = uiLang;
        arNote = p(L(l, "<em>Je réponds en français ou en anglais.</em>", "<em>I answer in English or French.</em>"));
      }
      const res = this._answer(raw, l);
      res.lang = l;
      if (arNote) res.html = arNote + res.html;
      if (res.project) this.context.lastProject = res.project;
      return res;
    },

    _answer(raw, l) {
      const it = intents(raw);
      let ents = findEntities(raw);
      const n = norm(raw);

      // Drop "sql" when "postgresql" also matched, etc.
      const skillsFound = ents.filter((e) => e.type === "skill").map((e) => e.ref);
      const project = ents.find((e) => e.type === "project");
      const cert = ents.find((e) => e.type === "cert");
      const language = ents.find((e) => e.type === "language");

      // Category questions: "compétences web", "data skills", "langages de programmation"
      const catWords = {
        languages: ["langage", "langages", "programming", "programmation", "coding"],
        web: ["web", "frontend", "front end", "backend", "back end"],
        data: ["data", "donnees", "base de donnees", "database", "databases", "bdd"],
        devops: ["devops", "infra", "infrastructure", "cloud"],
        mobile: ["mobile", "android", "ios"],
        gui: ["gui", "desktop", "interface graphique"],
        tools: ["outils", "tools"],
      };
      const catHit = Object.keys(catWords).find((c) => catWords[c].some((w) => (" " + n + " ").includes(" " + norm(w) + " ")));
      const hubLabel = Object.keys(P().categories).find((c) => (" " + n + " ").includes(" " + norm(pick(P().categories[c], "fr")) + " ") || (" " + n + " ").includes(" " + norm(pick(P().categories[c], "en")) + " "));

      // 1. small talk
      if (it.dataVsDev) return ansDataVsDev(l);
      if (it.bot && !project && !skillsFound.length) return ansBot(l);
      if (it.greet && n.split(" ").length <= 3) return { html: this.welcome(l), follow: this.starter(l) };
      if (it.thanks && n.split(" ").length <= 4) return { html: p(L(l, "Avec plaisir ! Autre chose ?", "You're welcome! Anything else?")), follow: this.starter(l) };

      // 2. things we know are NOT on the site
      if (it.hobbies) return unknown(l);
      if (it.experience && !project) return {
        html: p(L(l, "Ce site ne mentionne pas d'expérience professionnelle en entreprise. Il présente ses projets académiques et personnels.", "This site doesn't list any professional work experience. It shows his academic and personal projects.")),
        follow: [sq(l, "Quels sont ses projets ?", "What are his projects?"), sq(l, "Est-il disponible pour un PFE ?", "Is he available for a PFE?")],
      };

      // 3. specific entities
      if (project) {
        const x = project.ref;
        const focus = it.skills ? "skills" : it.results ? "results" : (it.github && !it.how) ? "repo" : null;
        return ansProject(x, l, focus);
      }
      if (cert) return ansCerts(l, cert.ref);
      if (it.certs && skillsFound.length) {
        const c = skillsFound.map((s) => certsUsing(s.id)[0]).find(Boolean);
        if (c) return ansCerts(l, c);
      }
      if (language && (it.spoken || n.split(" ").length <= 4)) return ansSpoken(l, language.ref);
      if (skillsFound.length && !it.skills && !it.contact) {
        // prefer the most specific skill (longest name) when several match
        const uniq = skillsFound.filter((s) => !skillsFound.some((o) => o !== s && norm(o.name).includes(norm(s.name)) && o.name.length > s.name.length));
        if (uniq.length === 1) return ansSkill(uniq[0], l);
        const parts = uniq.slice(0, 4).map((s) => ansSkill(s, l));
        return { html: parts.map((r) => r.html).join(""), follow: parts[0].follow };
      }

      // 4. follow-ups about "it" / "ce projet"
      const last = this.context.lastProject;
      const pronoun = /(\bit\b|\bits\b|ce projet|this project|that project|ce dernier|dedans|in it|celui ci|\bca\b)/.test(n);
      const short = n.split(" ").length <= 3;
      const generalAsk = it.contact || it.cv || it.pfe || it.why || it.certs || it.education || it.spoken || it.strongest || it.about || it.location;
      if (last && !generalAsk && ((pronoun && (it.how || it.results || it.skills || it.github)) || (short && (it.how || it.results)))) {
        const focus = it.skills ? "skills" : it.results ? "results" : it.github ? "repo" : null;
        return ansProject(last, l, focus);
      }

      // 5. general intents (order matters)
      if (it.strongest) return ansStrongest(l);
      if (it.why) return ansWhy(l);
      if (it.pfe) return ansPfe(l);
      if (it.contact) return ansContact(l);
      if (it.cv) return ansCv(l);
      if (it.certs) return ansCerts(l);
      if (it.education) return ansEducation(l);
      if (it.spoken && !catHit) return ansSpoken(l);
      if (it.github) return ansGithub(l);
      if (it.skills || hubLabel || (catHit && !it.projects)) return ansSkills(l, catHit || hubLabel || null);
      if (it.projects) return ansProjects(l);
      if (it.location) return ansLocation(l);
      if (it.about || /^(houssem|hnainia|houssem hnainia)$/.test(n)) return ansAbout(l);
      if (it.how && /paas|deploy|deploie/.test(n)) return ansProject(P().projects[0], l);

      // 6. "does he know Kubernetes?" for a skill that isn't listed
      const m = n.match(/(?:know|knows|use|uses|used|master|connait|maitrise|utilise|sait utiliser|fait du|does he do|experience with|experience en|experience avec)\s+(?:il\s+|t il\s+)?(?:le\s+|la\s+|l\s+|du\s+|des\s+)?([a-z0-9.+#/-]{2,20})/);
      if (m && !NOT_SKILL.has(m[1])) return unknown(l, m[1]);

      return unknown(l);
    },
  };

  // Exposed for quick checks in the browser console: Bot._test("...")
  window.Bot._test = (q, l) => window.Bot.answer(q, l || "fr");
  window.Bot._norm = norm;
})();
