/* Wires the page together: top bar, map, chat and contact form. */
(function () {
  const P = window.PROFILE;
  const $ = (id) => document.getElementById(id);

  // ----- config check -----
  const errors = window.validateProfile(P);
  if (errors.length) {
    const box = $("config-errors");
    box.innerHTML = "<strong>data/profile.js has a problem:</strong><ul>" + errors.map((e) => "<li>" + e.replace(/</g, "&lt;") + "</li>").join("") + "</ul>";
    box.hidden = false;
    if (!P) return;
  }

  // ----- top bar -----
  function fillTop() {
    const id = P.identity;
    $("name").textContent = id.name;
    $("status").textContent = I18N.pick(id.status);
    // Big hero name: first name, then the last name in the accent colour
    const parts = id.name.split(" ");
    const last = parts.pop();
    $("map-title").innerHTML = "";
    $("map-title").append(parts.join(" ") + " ");
    const accent = document.createElement("span");
    accent.className = "accent";
    accent.textContent = last;
    $("map-title").append(accent);
    $("eyebrow").textContent = I18N.t("eyebrow");
    $("headline").textContent = I18N.pick(id.headline);
    $("github-link").href = id.github;
    if (id.linkedin) { $("linkedin-link").href = id.linkedin; $("linkedin-link").hidden = false; }
    if (id.cvPublic) { $("cv-link").href = id.cvPublic; $("cv-link").hidden = false; }
    document.querySelectorAll(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === I18N.lang)));
    const exp = $("map-toggle").getAttribute("aria-expanded") === "true";
    $("map-toggle").textContent = I18N.t(exp ? "collapseMap" : "expandMap");
    I18N.applyStatic();
    updateThemeLabel();
    $("map-toggle").textContent = I18N.t(exp ? "collapseMap" : "expandMap");
  }

  // ----- chat -----
  const log = $("chat-log");
  const input = $("chat-input");
  const chips = $("chips");
  const asked = new Set();
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let busy = false;

  function bubble(who, html) {
    const div = document.createElement("div");
    div.className = "msg " + who;
    const from = document.createElement("span");
    from.className = "from";
    from.textContent = who === "user" ? I18N.t("you") : I18N.t("botName");
    div.appendChild(from);
    const body = document.createElement("div");
    body.innerHTML = html;
    div.appendChild(body);
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
    return div;
  }

  function setChips(list) {
    chips.innerHTML = "";
    const fresh = list.filter((q) => !asked.has(q.toLowerCase()));
    (fresh.length ? fresh : list).slice(0, 4).forEach((q) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = q;
      b.addEventListener("click", () => ask(q));
      chips.appendChild(b);
    });
  }

  function ask(q) {
    q = String(q || "").trim().slice(0, 300);
    if (!q || busy) return;
    busy = true;
    asked.add(q.toLowerCase());
    const u = document.createElement("div");
    u.className = "msg user";
    u.innerHTML = `<span class="from"></span><div></div>`;
    u.querySelector(".from").textContent = I18N.t("you");
    u.querySelector("div").textContent = q;
    log.appendChild(u);
    input.value = "";

    const wait = bubble("bot", '<span class="typing" aria-label="…"><span></span><span></span><span></span></span>');
    const res = window.Bot.answer(q, I18N.lang);
    const delay = reduceMotion ? 0 : 350 + Math.min(500, res.html.length);
    setTimeout(() => {
      const body = wait.querySelector("div");
      body.className = "answer";
      body.innerHTML = res.html;
      if (res.focus && res.focus.length) window.SkillMap.focus(res.focus);
      log.scrollTop = log.scrollHeight;
      setChips(res.follow && res.follow.length ? res.follow : window.Bot.starter(I18N.lang));
      busy = false;
    }, delay);
  }

  $("chat-form").addEventListener("submit", (e) => { e.preventDefault(); ask(input.value); });

  // ----- map -----
  window.SkillMap.init($("map"), $("tip"), (node) => {
    ask(window.Bot.questionFor(node, I18N.lang));
    if (window.matchMedia("(max-width: 860px)").matches) $("chat-log").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  });

  $("map-toggle").addEventListener("click", () => {
    const panel = document.querySelector(".map-panel");
    const open = !panel.classList.contains("expanded");
    panel.classList.toggle("expanded", open);
    $("map-toggle").setAttribute("aria-expanded", String(open));
    $("map-toggle").textContent = I18N.t(open ? "collapseMap" : "expandMap");
  });

  // ----- dark mode -----
  function updateThemeLabel() {
    const dark = document.documentElement.dataset.theme === "dark";
    const label = I18N.t(dark ? "toLight" : "toDark");
    $("theme-toggle").setAttribute("aria-label", label);
    $("theme-toggle").title = label;
  }
  $("theme-toggle").addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) { /* private mode */ }
    updateThemeLabel();
  });

  // ----- map filters & zoom -----
  document.querySelectorAll("#filters button").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll("#filters button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    window.SkillMap.setFilter(b.dataset.area);
  }));
  $("zoom-in").addEventListener("click", () => window.SkillMap.zoomBy(1.3));
  $("zoom-out").addEventListener("click", () => window.SkillMap.zoomBy(1 / 1.3));
  $("zoom-reset").addEventListener("click", () => window.SkillMap.resetView());

  // ----- keyboard: "/" jumps to the question box, Esc leaves it -----
  document.addEventListener("keydown", (e) => {
    const typing = /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName);
    if (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey) { e.preventDefault(); input.focus(); }
    else if (e.key === "Escape" && document.activeElement === input) input.blur();
  });

  // ----- click a screenshot in the chat to see it big -----
  log.addEventListener("click", (e) => {
    if (e.target.tagName !== "IMG") return;
    const v = document.createElement("div");
    v.className = "viewer";
    v.setAttribute("role", "dialog");
    v.setAttribute("aria-label", e.target.alt);
    v.tabIndex = -1;
    const img = document.createElement("img");
    img.src = e.target.src; img.alt = e.target.alt;
    v.appendChild(img);
    const close = () => { v.remove(); e.target.focus && e.target.focus(); };
    v.addEventListener("click", close);
    v.addEventListener("keydown", (k) => { if (k.key === "Escape") close(); });
    document.body.appendChild(v);
    v.focus();
  });

  // ----- language switch -----
  document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => {
    if (b.dataset.lang === I18N.lang) return;
    I18N.set(b.dataset.lang);
  }));
  I18N.onChange((l) => {
    fillTop();
    window.SkillMap.render();
    bubble("bot", window.Bot.welcome(l));
    setChips(window.Bot.starter(l));
  });

  // ----- contact -----
  const dlg = $("contact-dialog");
  const note = $("contact-note");
  $("contact-open").addEventListener("click", () => {
    const key = P.identity.contactFormKey;
    $("contact-fields").hidden = !key;
    $("contact-send").hidden = !key;
    note.className = "note";
    note.innerHTML = key ? "" : I18N.t("noForm") + (I18N.lang === "fr" ? " : " : ": ") + `<a href="${P.identity.github}" target="_blank" rel="noopener">GitHub</a>` +
      (P.identity.linkedin ? ` · <a href="${P.identity.linkedin}" target="_blank" rel="noopener">LinkedIn</a>` : "") + ".";
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
  });
  $("contact-close").addEventListener("click", () => dlg.close());
  $("contact-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const key = P.identity.contactFormKey;
    if (!key) return;
    const form = e.target;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    if (data.get("botcheck")) return;
    data.append("access_key", key);
    data.append("subject", "Portfolio: message from " + data.get("name"));
    data.append("from_name", "Portfolio");
    const btn = $("contact-send");
    btn.disabled = true; btn.textContent = I18N.t("sending");
    try {
      const r = await fetch("https://api.web3forms.com/submit", { method: "POST", body: data });
      const j = await r.json();
      if (!j.success) throw new Error(j.message);
      note.className = "note ok"; note.textContent = I18N.t("sentOk");
      form.reset();
    } catch (err) {
      note.className = "note err"; note.textContent = I18N.t("sentErr");
    } finally {
      btn.disabled = false; btn.textContent = I18N.t("sendMessage");
    }
  });

  // ----- start -----
  fillTop();
  bubble("bot", window.Bot.welcome(I18N.lang));
  setChips(window.Bot.starter(I18N.lang));
})();
