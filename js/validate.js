/* Checks data/profile.js and shows a red box listing mistakes, so a typo never silently breaks the site. */
window.validateProfile = function (P) {
  const errors = [];
  if (!P) return ["data/profile.js did not load (check for a missing comma or quote)."];
  const need = ["identity", "projects", "skills", "certificates", "languages", "categories", "starterQuestions"];
  need.forEach((k) => { if (!P[k]) errors.push(`Missing section "${k}".`); });
  if (errors.length) return errors;

  const idRe = /^[a-z0-9-]+$/;
  const seen = new Set();
  const checkId = (id, where) => {
    if (!id) errors.push(`${where}: missing "id".`);
    else if (!idRe.test(id)) errors.push(`${where}: id "${id}" should be lowercase letters, numbers and dashes only.`);
    else if (seen.has(id)) errors.push(`${where}: id "${id}" is used twice.`);
    else seen.add(id);
  };
  const bi = (v, where) => {
    if (!v || typeof v !== "object" || (!v.fr && !v.en)) errors.push(`${where}: needs { fr: "...", en: "..." }.`);
  };

  const skillIds = new Set();
  P.skills.forEach((s, i) => {
    checkId(s.id, `skills[${i}]`);
    skillIds.add(s.id);
    if (!s.name) errors.push(`skill "${s.id}": missing "name".`);
    if (!P.categories[s.category]) errors.push(`skill "${s.id}": category "${s.category}" does not exist (use one of: ${Object.keys(P.categories).join(", ")}).`);
  });

  P.projects.forEach((p, i) => {
    checkId(p.id, `projects[${i}]`);
    if (!p.name) errors.push(`project "${p.id}": missing "name".`);
    bi(p.summary, `project "${p.id}" summary`);
    (p.skills || []).forEach((sid) => {
      if (!skillIds.has(sid)) errors.push(`project "${p.id}" uses skill "${sid}", which doesn't exist in "skills".`);
    });
  });

  P.certificates.forEach((c, i) => {
    checkId(c.id, `certificates[${i}]`);
    bi(c.title, `certificate "${c.id}" title`);
    if (c.date && !/^\d{4}-\d{2}-\d{2}$/.test(c.date)) errors.push(`certificate "${c.id}": date should look like 2026-02-14.`);
    (c.skills || []).forEach((sid) => {
      if (!skillIds.has(sid)) errors.push(`certificate "${c.id}" uses skill "${sid}", which doesn't exist in "skills".`);
    });
  });

  P.languages.forEach((l, i) => { checkId(l.id, `languages[${i}]`); bi(l.name, `language "${l.id}" name`); });
  return errors;
};
