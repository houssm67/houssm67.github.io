# Your portfolio: how to update and publish it

Everything about you lives in **one file: `data/profile.js`**. The skill map, the chatbot and the simple view all read it, so you never touch the code to add something.

The site is 100% free: no server, no AI subscription, no database. The chatbot runs in the visitor's browser and answers only from `profile.js`. If something isn't in the file, it says so instead of inventing an answer.

---

## Add a new certificate

1. Put the image in `assets/certificates/`, for example `assets/certificates/docker-2027.jpg`.
2. In `data/profile.js`, find `certificates: [` and add this block inside the brackets, after the last certificate:

```js
    {
      id: "docker-2027",                       // short, lowercase, unique
      title: { fr: "Formation Docker", en: "Docker Training" },
      issuer: "Name of the club / school / platform",
      date: "2027-03-20",                      // year-month-day
      image: "assets/certificates/docker-2027.jpg",
      aliases: ["certificat docker", "docker certificate"],   // words visitors might type
      covered: {
        fr: "Ce que la formation a couvert…",
        en: "What the training covered…",
      },
      skills: ["docker"],                      // skill ids from the "skills" list
    },
```

3. Save and publish (see below). The map, the chatbot and the simple view update on their own.

## Add a new project

Add a block inside `projects: [`. Projects are listed **strongest first**. The first one is the bot's answer to "what's his strongest project?".

```js
    {
      id: "my-new-project",
      name: "My New Project",
      aliases: ["new project", "nouveau projet"],
      summary: { fr: "Une phrase en français.", en: "One sentence in English." },
      details: { fr: "Description complète…", en: "Full description…" },
      highlights: { fr: ["Point clé 1", "Point clé 2"], en: ["Key point 1", "Key point 2"] },
      skills: ["python", "docker"],            // must exist in the "skills" list
      repo: "https://github.com/houssm67/my-new-project",   // or "" if none
      image: "",                               // a screenshot URL or "assets/..." path, or ""
    },
```

## Add a new skill

Add one line inside `skills: [`:

```js
    { id: "kubernetes", name: "Kubernetes", category: "devops", aliases: ["k8s"] },
```

The categories are `languages`, `web`, `data`, `devops`, `mobile`, `gui`, `tools` and `other`. A skill used by a project appears next to that project on the map. Other skills are grouped under their category.

## Things still waiting for you (all optional)

| In `data/profile.js` | What it does |
|---|---|
| `pfeGoals` | Write what kind of PFE you want (field, dates). Until then, the bot says you haven't specified it yet. |
| `linkedin` | Paste your LinkedIn URL to show the LinkedIn link. |
| `cvPublic` | Put a CV **without your phone number** in `assets/` (e.g. `assets/cv-houssem.pdf`) and write its path here. The "Download CV" button then appears. |
| `contactFormKey` | Free contact form: go to **web3forms.com**, enter your email and you'll receive an access key by email. Paste it here. Visitors' messages then reach your inbox, and your email address stays hidden. |

**Hackathon:** when you find the project, add it like any other project (and the 3rd place in its `highlights`).

## Made a typo?

Open the site. If `profile.js` has a mistake (a missing comma, a skill id that doesn't exist…), a **red box** at the bottom of the page tells you exactly what's wrong.

## Try it on your computer

Open PowerShell in the `portfolio` folder and run:

```powershell
python -m http.server 8090
```

Then open http://localhost:8090 in your browser.

## Publish it for free (GitHub Pages)

1. On GitHub, create a new **public** repository named `houssm67.github.io`.
2. Upload everything inside the `portfolio` folder (not the folder itself) to that repository.
3. On the repository, go to **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then click **Save**.
4. After a minute, your site is live at **https://houssm67.github.io**.

To update the site later, edit `data/profile.js` on GitHub (the pencil icon) and click **Commit changes**. The site updates itself within a minute.

---

### Files (you normally only touch the first one)

- `data/profile.js`: all your information
- `assets/`: images (certificates, CV)
- `index.html`: the main page (map + chatbot)
- `simple.html`: the "simple view", a plain list for busy recruiters
- `js/bot.js`: the chatbot engine
- `js/map.js`: the skill map
- `css/style.css`: the look
