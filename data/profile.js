/*
 * ============================================================
 *  PROFILE — the ONLY file you need to edit to update the site.
 * ============================================================
 *  The skill map, the chatbot and the simple view all read this file.
 *  See HOW-TO-UPDATE.md for copy-paste examples.
 *
 *  Rules:
 *   - Text shown on the page has a French (fr) and an English (en) version.
 *   - "id" values are short, lowercase, no spaces (e.g. "paas-proxmox").
 *   - A project's "skills" list uses skill ids from the "skills" list below.
 *   - If you make a typo, a red box on the page tells you what is wrong.
 */
window.PROFILE = {
  identity: {
    name: "Houssem Hnainia",
    initials: "HH",
    location: "Mahdia, Tunisie",
    headline: {
      fr: "Étudiant en Génie Logiciel · Data, DevOps & Web",
      en: "Software engineering student · Data, DevOps & Web",
    },
    status: { fr: "Disponible pour un PFE", en: "Open to a PFE internship" },
    github: "https://github.com/houssm67",
    linkedin: "", // e.g. "https://www.linkedin.com/in/your-name" — leave empty to hide
    cvPublic: "", // e.g. "assets/cv-houssem-public.pdf" — a CV WITHOUT your phone number. Empty = button hidden
    // Free contact form: get a key at https://web3forms.com (enter your email, they send you a key).
    // Your email address stays hidden. Leave empty to hide the form.
    contactFormKey: "",
  },

  // Short factual intro used by the chatbot for "who is he?" questions.
  about: {
    fr: "Houssem est étudiant en Licence Génie Logiciel et Systèmes d'Information à l'ISIMA (Mahdia, Tunisie). Il a construit des projets en data engineering (pipeline ETL avec Airflow), en DevOps/infrastructure (une PaaS privée sur Proxmox avec Terraform), en data science (recherche sur le prix de l'or) et en développement mobile (React Native).",
    en: "Houssem is a software engineering and information systems student at ISIMA (Mahdia, Tunisia). He has built projects in data engineering (an ETL pipeline with Airflow), DevOps/infrastructure (a private PaaS on Proxmox with Terraform), data science (gold price research) and mobile development (React Native).",
  },

  // What kind of PFE you want and when. Leave empty until you write it:
  // the bot will then say this isn't on the site yet and point to the contact.
  pfeGoals: {
    fr: "",
    en: "",
  },

  education: [
    {
      id: "isima",
      degree: {
        fr: "Licence en Génie Logiciel et Systèmes d'Information",
        en: "Bachelor's in Software Engineering and Information Systems",
      },
      school: "Institut Supérieur d'Informatique de Mahdia (ISIMA)",
      status: { fr: "En cours", en: "In progress" },
    },
  ],

  // Strongest first. The first 4 get the biggest nodes on the map.
  projects: [
    {
      id: "paas-proxmox",
      name: "PaaS Proxmox",
      aliases: ["paas", "proxmox", "plateforme", "platform", "deploiement", "deployment"],
      summary: {
        fr: "Une PaaS privée : déployer une application GitHub sur une VM ou un conteneur LXC Proxmox depuis un formulaire web.",
        en: "A private PaaS: deploy a GitHub app to a Proxmox VM or LXC container from a web form.",
      },
      details: {
        fr: "L'utilisateur remplit un formulaire (nom, VM ou LXC, framework, dépôt GitHub, branche, taille). Le backend Flask valide les champs, réserve une IP libre et prépare un dossier Terraform. Terraform crée la VM ou le conteneur via l'API Proxmox, puis se connecte en SSH pour installer le framework, cloner le dépôt, créer le service systemd et configurer Nginx. Frameworks pris en charge : Django, Flask, Node.js, Laravel et sites statiques.",
        en: "The user fills in a form (name, VM or LXC, framework, GitHub repo, branch, size). The Flask backend validates the fields, reserves a free IP and prepares a Terraform folder. Terraform creates the VM or container through the Proxmox API, then connects over SSH to install the framework, clone the repo, create the systemd service and configure Nginx. Supported frameworks: Django, Flask, Node.js, Laravel and static sites.",
      },
      highlights: {
        fr: [
          "Validation des entrées : les tentatives d'injection de commande sont refusées avant tout appel à Terraform",
          "Journal Terraform consultable en direct depuis l'interface",
          "Déploiement réel d'une app Flask + SQLite en environ 3 min 40",
          "Mode sombre",
        ],
        en: [
          "Input validation: command-injection attempts are rejected before Terraform runs",
          "Live Terraform log in the interface",
          "Real deployment of a Flask + SQLite app in about 3 min 40 s",
          "Dark mode",
        ],
      },
      skills: ["python", "flask", "terraform", "proxmox", "nginx", "linux", "bash"],
      repo: "https://github.com/houssm67/paas-proxmox",
      image: "https://raw.githubusercontent.com/houssm67/paas-proxmox/HEAD/docs/images/dashboard.png",
    },
    {
      id: "gold-predictor",
      name: "Gold Predictor",
      aliases: ["gold", "paxg", "trading", "prediction", "prevision", "prix de l'or"],
      summary: {
        fr: "Recherche : les prix, les données macro et le sentiment des news peuvent-ils prédire le prochain mouvement de l'or ? Avec un tableau de bord en direct.",
        en: "Research: can prices, macro data and news sentiment predict gold's next move? With a live dashboard.",
      },
      details: {
        fr: "Projet de recherche sur la direction du prix de l'or (PAXG/USDT) à 1 jour et à 15 minutes, avec 6 séries macro (FRED), le sentiment des news (FinBERT) et des tests anti-fuite de données. Résultat honnête : à 1 jour, aucun signal (pile ou face). À 15 minutes, un avantage réel (51,1 % sur 32 221 barres) mais environ 120 fois plus petit que les frais de Binance. Le tableau de bord affiche un signal toutes les 15 minutes, le prix en direct, les news du jour et l'historique vérifié des signaux. Projet de recherche uniquement : il ne passe aucun ordre.",
        en: "Research on gold price direction (PAXG/USDT) one day and 15 minutes ahead, using 6 FRED macro series, news sentiment (FinBERT) and data-leakage tests. Honest result: one day ahead there is no signal (a coin flip). At 15 minutes there is a real edge (51.1% on 32,221 bars), but about 120× smaller than Binance's fees. The dashboard shows a signal every 15 minutes, the live price, today's news and a checked history of past signals. Research only: it never places orders.",
      },
      highlights: {
        fr: [
          "138 000 barres de 15 minutes analysées",
          "Tests qui prouvent qu'aucune donnée du futur ne fuit dans le modèle",
          "Conclusion honnête : un avantage réel peut rester impossible à exploiter",
        ],
        en: [
          "138k bars of 15-minute data analysed",
          "Tests proving no future data leaks into the model",
          "Honest conclusion: a real edge can still be untradeable",
        ],
      },
      skills: ["python", "machine-learning", "pandas", "finbert", "pytest", "data-viz"],
      repo: "https://github.com/houssm67/gold-predictor",
      image: "https://raw.githubusercontent.com/houssm67/gold-predictor/HEAD/docs/media/dashboard-full.png",
    },
    {
      id: "bike-sharing",
      name: "Bike-Sharing Pipeline",
      aliases: ["bike", "velo", "velos", "bike-sharing", "pipeline", "etl"],
      summary: {
        fr: "Une plateforme data complète : nettoyage, entrepôt PostgreSQL, analyse SQL, orchestration Airflow et tableau de bord Streamlit.",
        en: "An end-to-end data platform: cleaning, PostgreSQL warehouse, SQL analysis, Airflow orchestration and a Streamlit dashboard.",
      },
      details: {
        fr: "Les données brutes de trajets sont nettoyées avec Python/Pandas, stockées dans PostgreSQL (schéma en étoile : stations + trajets), analysées avec 15 requêtes SQL (fonctions de fenêtre, percentiles, CTE), orchestrées chaque jour par un DAG Apache Airflow et explorées dans un tableau de bord Streamlit + Plotly. Tout tourne dans Docker Compose et démarre en une commande. Le projet inclut un générateur de données synthétiques volontairement « sales » pour démontrer le nettoyage.",
        en: "Raw trip data is cleaned with Python/Pandas, stored in PostgreSQL (star schema: stations + trips), analysed with 15 SQL queries (window functions, percentiles, CTEs), orchestrated daily by an Apache Airflow DAG and explored in a Streamlit + Plotly dashboard. Everything runs in Docker Compose and starts with one command. It ships with a deliberately dirty synthetic data generator to show the cleaning step.",
      },
      highlights: {
        fr: ["20 tests pytest", "15 requêtes SQL d'analyse", "Démarrage en une commande avec Docker"],
        en: ["20 pytest tests", "15 SQL analysis queries", "One-command start with Docker"],
      },
      skills: ["python", "pandas", "postgresql", "sql", "airflow", "docker", "streamlit", "etl", "pytest", "data-viz"],
      repo: "https://github.com/houssm67/bike-sharing-pipeline",
      image: "https://raw.githubusercontent.com/houssm67/bike-sharing-pipeline/HEAD/docs/images/dashboard_when.png",
    },
    {
      id: "mobile-shop",
      name: "Mobile Shop App",
      aliases: ["mobile", "shop", "boutique", "react native", "expo", "dev-mob"],
      summary: {
        fr: "Une application mobile de boutique avec Expo / React Native : produits, détails et panier.",
        en: "A mobile shopping app built with Expo / React Native: products, details and cart.",
      },
      details: {
        fr: "Application mobile avec trois écrans (liste de produits, détails d'un produit, panier), une navigation React Navigation et un état global géré avec Redux Toolkit.",
        en: "A mobile app with three screens (product list, product details, shopping cart), navigation with React Navigation and global state managed with Redux Toolkit.",
      },
      highlights: { fr: [], en: [] },
      skills: ["javascript", "react-native", "redux"],
      repo: "https://github.com/houssm67/dev-mob-project",
      image: "",
    },
    {
      id: "php-web-app",
      name: "PHP Web App",
      aliases: ["php", "application web", "web app"],
      summary: {
        fr: "Une application web complète (front-end et back-end) en PHP natif avec une base de données SQL.",
        en: "A full web application (front end and back end) in native PHP with a SQL database.",
      },
      details: {
        fr: "Développement d'une application web complète en PHP natif, avec intégration d'une base de données SQL pour le traitement des requêtes.",
        en: "A complete web application in native PHP, with a SQL database to handle the queries.",
      },
      highlights: { fr: [], en: [] },
      skills: ["php", "sql", "html", "css", "javascript"],
      repo: "",
      image: "",
    },
    {
      id: "iot-prototype",
      name: "IoT Prototype",
      aliases: ["iot", "objets connectes", "internet of things", "prototype"],
      summary: {
        fr: "Un prototype IoT qui relie des composants matériels et leur contrôle logiciel.",
        en: "An IoT prototype connecting hardware components with software control.",
      },
      details: {
        fr: "Conception et réalisation d'un prototype IoT associant l'interconnexion de composants matériels et le contrôle logiciel.",
        en: "Design and build of an IoT prototype combining connected hardware components and software control.",
      },
      highlights: { fr: [], en: [] },
      skills: ["iot"],
      repo: "",
      image: "",
    },
  ],

  // Categories group skills that are not used in any project above (shown as hubs on the map).
  categories: {
    languages: { fr: "Langages", en: "Programming" },
    web: { fr: "Web", en: "Web" },
    data: { fr: "Data", en: "Data" },
    devops: { fr: "DevOps & Infra", en: "DevOps & Infra" },
    mobile: { fr: "Mobile", en: "Mobile" },
    gui: { fr: "Interfaces GUI", en: "Desktop GUI" },
    tools: { fr: "Outils", en: "Tools" },
    other: { fr: "Autres", en: "Other" },
  },

  skills: [
    // Programming languages
    { id: "python", name: "Python", category: "languages" },
    { id: "csharp", name: "C#", category: "languages", aliases: ["c sharp", "csharp", "dotnet", ".net"] },
    { id: "typescript", name: "TypeScript", category: "languages", aliases: ["ts"] },
    { id: "javascript", name: "JavaScript", category: "languages", aliases: ["js"] },
    { id: "java", name: "Java", category: "languages" },
    { id: "c", name: "C", category: "languages", aliases: ["langage c", "c language", "programmation c", "en c"] },
    { id: "php", name: "PHP", category: "languages" },
    // Web
    { id: "vue", name: "Vue.js", category: "web", aliases: ["vue", "vuejs"] },
    { id: "aspnet", name: "ASP.NET Core", category: "web", aliases: ["asp.net", "aspnet", "asp"] },
    { id: "flask", name: "Flask", category: "web" },
    { id: "html", name: "HTML5", category: "web", aliases: ["html"] },
    { id: "css", name: "CSS3", category: "web", aliases: ["css"] },
    // Data
    { id: "sql", name: "SQL", category: "data" },
    { id: "postgresql", name: "PostgreSQL", category: "data", aliases: ["postgres", "pg"] },
    { id: "plsql", name: "PL/SQL", category: "data", aliases: ["plsql", "pl sql"] },
    { id: "uml", name: "UML", category: "data", aliases: ["modelisation", "merise"] },
    { id: "pandas", name: "Pandas", category: "data" },
    { id: "airflow", name: "Apache Airflow", category: "data", aliases: ["airflow", "dag"] },
    { id: "etl", name: "ETL", category: "data", aliases: ["pipeline", "pipelines"] },
    { id: "streamlit", name: "Streamlit", category: "data" },
    { id: "data-viz", name: "Data visualisation", category: "data", aliases: ["visualisation", "visualization", "dashboard", "plotly", "dataviz"] },
    { id: "machine-learning", name: "Machine learning", category: "data", aliases: ["ml", "machine learning", "intelligence artificielle", "apprentissage automatique"] },
    { id: "finbert", name: "FinBERT (NLP)", category: "data", aliases: ["finbert", "nlp", "sentiment"] },
    // DevOps
    { id: "docker", name: "Docker", category: "devops", aliases: ["docker compose", "conteneur", "container"] },
    { id: "terraform", name: "Terraform", category: "devops", aliases: ["iac", "infrastructure as code"] },
    { id: "proxmox", name: "Proxmox VE", category: "devops", aliases: ["proxmox", "lxc", "vm", "virtualisation", "virtualization"] },
    { id: "nginx", name: "Nginx", category: "devops" },
    { id: "linux", name: "Linux", category: "devops", aliases: ["systemd", "ssh"] },
    { id: "bash", name: "Bash", category: "devops", aliases: ["shell", "bash scripting"] },
    // Mobile
    { id: "react-native", name: "React Native", category: "mobile", aliases: ["react native", "expo", "react"] },
    { id: "redux", name: "Redux Toolkit", category: "mobile", aliases: ["redux"] },
    // GUI
    { id: "tkinter", name: "Tkinter", category: "gui" },
    { id: "qt", name: "Qt Designer", category: "gui", aliases: ["qt", "pyqt"] },
    // Tools
    { id: "git", name: "Git & GitHub", category: "tools", aliases: ["git"] },
    { id: "pytest", name: "pytest", category: "tools", aliases: ["tests", "testing", "tests unitaires", "unit tests"] },
    { id: "jira", name: "JIRA", category: "tools" },
    { id: "postman", name: "Postman", category: "tools" },
    { id: "vscode", name: "VS Code & Visual Studio", category: "tools", aliases: ["visual studio", "vs code", "vscode"] },
    // Other
    { id: "iot", name: "IoT", category: "other", aliases: ["objets connectes", "internet des objets", "internet of things"] },
    { id: "scrum", name: "Agile / Scrum", category: "other", aliases: ["agile", "scrum"] },
    { id: "networking", name: "Networking (Cisco Packet Tracer)", category: "other", aliases: ["reseau", "reseaux", "network", "cisco", "packet tracer"] },
    { id: "photoshop", name: "Photoshop & multimedia", category: "other", aliases: ["photoshop", "multimedia", "design graphique"] },
    { id: "uiux", name: "UI/UX design", category: "other", aliases: ["ui", "ux", "ui/ux", "maquette", "wireframe", "prototypage"] },
    { id: "cloud", name: "Cloud computing", category: "other", aliases: ["cloud", "aws", "azure"] },
  ],

  certificates: [
    {
      id: "cloud-2026",
      title: { fr: "Formation Cloud", en: "Cloud Training Program" },
      issuer: "DevOps ISIMA Club",
      date: "2026-02-14",
      image: "assets/certificates/cloud-training-2026.jpg",
      aliases: ["certificat cloud", "cloud certificate", "formation cloud", "cloud training"],
      covered: {
        fr: "Fondamentaux du cloud computing, architecture cloud, modèles de déploiement et bonnes pratiques pour concevoir des solutions cloud évolutives et sécurisées.",
        en: "Cloud computing fundamentals, cloud architecture, deployment models and best practices for designing scalable and secure cloud solutions.",
      },
      skills: ["cloud"],
    },
    {
      id: "uiux-2026",
      title: { fr: "Formation UI & UX Design", en: "UI & UX Design Training Program" },
      issuer: "DevOps ISIMA Club",
      date: "2026-02-14",
      image: "assets/certificates/uiux-training-2026.jpg",
      aliases: ["certificat ui", "certificat ux", "ui ux certificate", "formation ui", "formation ux", "ux training", "ui training"],
      covered: {
        fr: "Conception centrée utilisateur, mise en page d'interfaces, utilisabilité, accessibilité, wireframes, prototypage et bonnes pratiques de design visuel.",
        en: "User-centred design, interface layout, usability, accessibility, wireframing, prototyping and visual design best practices.",
      },
      skills: ["uiux"],
    },
  ],

  languages: [
    { id: "arabic", name: { fr: "Arabe", en: "Arabic" }, level: { fr: "Langue maternelle", en: "Native" }, aliases: ["arabe", "arabic", "عربي"] },
    { id: "english", name: { fr: "Anglais", en: "English" }, level: { fr: "Courant", en: "Fluent" }, aliases: ["anglais", "english"] },
    { id: "french", name: { fr: "Français", en: "French" }, level: { fr: "Courant", en: "Fluent" }, aliases: ["francais", "french"] },
    { id: "german", name: { fr: "Allemand", en: "German" }, level: { fr: "Débutant", en: "Beginner" }, aliases: ["allemand", "german", "deutsch"] },
  ],

  // Questions shown under the chat when the page opens.
  starterQuestions: {
    fr: [
      "Quel est son projet le plus fort ?",
      "Comment sa PaaS déploie-t-elle une application ?",
      "Quelles sont ses compétences ?",
      "Quels certificats a-t-il ?",
    ],
    en: [
      "What's his strongest project?",
      "How does his PaaS deploy an app?",
      "What are his skills?",
      "Which certificates does he have?",
    ],
  },
};
