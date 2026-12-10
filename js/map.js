/* The skill map: builds a graph from PROFILE, lays it out with a small force simulation, draws it as SVG. */
(function () {
  const NS = "http://www.w3.org/2000/svg";

  function buildGraph(P, lang) {
    const pick = (f) => I18N.pick(f, lang);
    const nodes = [];
    const links = [];
    const byId = {};
    const add = (n) => { byId[n.id] = n; nodes.push(n); return n; };
    const link = (a, b) => links.push({ source: a, target: b });

    add({ id: "me", type: "me", label: P.identity.initials || "Me", r: 22 });

    // Projects
    P.projects.forEach((p, i) => {
      add({ id: "p:" + p.id, type: "project", label: p.name, r: i < 4 ? 9 : 7, ref: p, tip: pick(p.summary) });
      link("me", "p:" + p.id);
    });

    // Skills used by a project or a certificate become nodes linked to them
    const used = new Set();
    const skill = (sid) => P.skills.find((s) => s.id === sid);
    const ensureSkill = (sid) => {
      const s = skill(sid);
      if (!s) return null;
      if (!byId["s:" + sid]) add({ id: "s:" + sid, type: "skill", label: s.name, r: 4, ref: s });
      used.add(sid);
      return "s:" + sid;
    };
    P.projects.forEach((p) => (p.skills || []).forEach((sid) => { const n = ensureSkill(sid); if (n) link("p:" + p.id, n); }));

    // Certificates branch
    if (P.certificates.length) {
      add({ id: "b:certs", type: "branch", label: I18N.tl("certificates", lang), r: 7 });
      link("me", "b:certs");
      P.certificates.forEach((c) => {
        add({ id: "c:" + c.id, type: "cert", label: pick(c.title), r: 6, ref: c, tip: c.issuer + " · " + c.date });
        link("b:certs", "c:" + c.id);
      });
    }

    // Education & languages branches
    if (P.education && P.education.length) {
      add({ id: "b:edu", type: "branch", label: I18N.tl("education", lang), r: 7, tip: P.education.map((e) => pick(e.degree) + " · " + e.school).join("\n") });
      link("me", "b:edu");
    }
    if (P.languages.length) {
      add({ id: "b:langs", type: "branch", label: I18N.tl("languages", lang), r: 7, tip: P.languages.map((l) => pick(l.name) + " (" + pick(l.level) + ")").join(", ") });
      link("me", "b:langs");
    }

    // Category hubs for the remaining skills
    Object.keys(P.categories).forEach((cat) => {
      const rest = P.skills.filter((s) => s.category === cat && !used.has(s.id));
      if (!rest.length) return;
      add({ id: "h:" + cat, type: "hub", label: pick(P.categories[cat]), r: 6, cat, tip: rest.map((s) => s.name).join(", ") });
      link("me", "h:" + cat);
    });

    return { nodes, links, byId };
  }

  /*
   * Radial layout: "me" in the centre, projects / groups on an inner ring,
   * skills and certificates on an outer ring next to the things they belong to.
   */
  function layout(g, W, H) {
    const cx = W / 2, cy = H / 2;
    const TAU = Math.PI * 2;
    const me = g.byId.me; me.x = cx; me.y = cy;

    const projects = g.nodes.filter((n) => n.type === "project");
    const others = g.nodes.filter((n) => n.type === "hub" || n.type === "branch");
    const inner = [];
    // Interleave so projects are spread around the circle
    const step = others.length ? Math.max(1, Math.round(others.length / Math.max(1, projects.length))) : 0;
    let oi = 0;
    projects.forEach((p) => { inner.push(p); for (let k = 0; k < step && oi < others.length; k++) inner.push(others[oi++]); });
    while (oi < others.length) inner.push(others[oi++]);

    const rx1 = Math.max(70, W * 0.24), ry1 = Math.max(55, H * 0.23);
    inner.forEach((n, i) => {
      n.angle = (i / inner.length) * TAU - Math.PI / 2;
      n.x = cx + Math.cos(n.angle) * rx1;
      n.y = cy + Math.sin(n.angle) * ry1;
    });

    // Outer ring: skills and certificates, angle = average of their parents' angles
    const parents = {};
    g.links.forEach((l) => {
      const s = g.byId[l.source], t = g.byId[l.target];
      if ((t.type === "skill" || t.type === "cert") && s.angle != null) (parents[t.id] = parents[t.id] || []).push(s.angle);
    });
    // Certificates first so their skills can use the certificate's angle
    const outer = g.nodes.filter((n) => n.type === "cert").concat(g.nodes.filter((n) => n.type === "skill"));
    outer.forEach((n) => {
      let angs = parents[n.id];
      if (!angs || !angs.length) {
        const certParents = g.links.filter((l) => l.target === n.id).map((l) => g.byId[l.source]).filter((p) => p.angle != null);
        angs = certParents.map((p) => p.angle);
      }
      if (!angs.length) angs = [0];
      const sx = angs.reduce((s, a) => s + Math.cos(a), 0), sy = angs.reduce((s, a) => s + Math.sin(a), 0);
      n.angle = Math.atan2(sy, sx);
    });
    // Spread them out so they don't sit on top of each other, keeping their order
    outer.sort((a, b) => a.angle - b.angle);
    const minGap = TAU / (outer.length * 1.15);
    for (let pass = 0; pass < 60; pass++) {
      for (let i = 0; i < outer.length; i++) {
        const a = outer[i], b = outer[(i + 1) % outer.length];
        let gap = b.angle - a.angle;
        if (i === outer.length - 1) gap += TAU;
        if (gap < minGap) { const push = (minGap - gap) / 2; a.angle -= push; b.angle += push; }
      }
    }
    const rx2 = Math.max(110, W / 2 - 95), ry2 = Math.max(80, H / 2 - 34);
    outer.forEach((n, i) => {
      // Two staggered sub-rings so neighbouring labels don't collide
      const k = i % 2 ? 0.86 : 1;
      n.x = cx + Math.cos(n.angle) * rx2 * k;
      n.y = cy + Math.sin(n.angle) * ry2 * k;
    });
  }

  function el(name, attrs, parent) {
    const e = document.createElementNS(NS, name);
    Object.entries(attrs || {}).forEach(([k, v]) => e.setAttribute(k, v));
    if (parent) parent.appendChild(e);
    return e;
  }

  // Which "areas" (filter chips) a project belongs to, from its skills' categories
  const AREAS = ["data", "devops", "web", "mobile"];
  function projectAreas(p) {
    const cats = new Set((p.skills || []).map((sid) => (window.PROFILE.skills.find((s) => s.id === sid) || {}).category));
    if ((p.skills || []).some((s) => ["php", "html", "css", "javascript", "typescript"].includes(s))) cats.add("web");
    return AREAS.filter((a) => cats.has(a));
  }

  window.SkillMap = {
    view: { x: 0, y: 0, k: 1 },
    filter: "all",
    firstRender: true,

    init(svg, tip, onSelect) {
      this.svg = svg; this.tip = tip; this.onSelect = onSelect;
      this.render();
      let t;
      new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => this.render(), 120); }).observe(svg.parentElement);
      this.bindPanZoom();
    },

    // ---------- zoom & pan ----------
    applyView() {
      if (this.vp) this.vp.setAttribute("transform", `translate(${this.view.x},${this.view.y}) scale(${this.view.k})`);
      this.svg.classList.toggle("zoomed", this.view.k > 1.05);
    },
    zoomBy(f, cx, cy) {
      const W = this.W, H = this.H;
      cx = cx == null ? W / 2 : cx; cy = cy == null ? H / 2 : cy;
      const k = Math.max(1, Math.min(3, this.view.k * f));
      const r = k / this.view.k;
      this.view.x = cx - (cx - this.view.x) * r;
      this.view.y = cy - (cy - this.view.y) * r;
      this.view.k = k;
      this.clampView();
      this.applyView();
    },
    resetView() { this.view = { x: 0, y: 0, k: 1 }; this.applyView(); },
    clampView() {
      const { k } = this.view, W = this.W, H = this.H;
      this.view.x = Math.min(0, Math.max(W - W * k, this.view.x));
      this.view.y = Math.min(0, Math.max(H - H * k, this.view.y));
    },
    toSvg(e) {
      const b = this.svg.getBoundingClientRect();
      return { x: (e.clientX - b.left) * (this.W / b.width), y: (e.clientY - b.top) * (this.H / b.height) };
    },
    bindPanZoom() {
      const svg = this.svg;
      svg.addEventListener("wheel", (e) => {
        // Only zoom with Ctrl + wheel (or a trackpad pinch). A plain wheel never zooms by accident.
        if (!e.ctrlKey && !e.metaKey) return;
        e.preventDefault();
        const p = this.toSvg(e);
        this.zoomBy(e.deltaY < 0 ? 1.15 : 1 / 1.15, p.x, p.y);
      }, { passive: false });
      let drag = null;
      svg.addEventListener("pointerdown", (e) => {
        if (e.pointerType !== "mouse" || this.view.k === 1) return;
        drag = { sx: e.clientX, sy: e.clientY, vx: this.view.x, vy: this.view.y, moved: false };
      });
      window.addEventListener("pointermove", (e) => {
        if (!drag) return;
        const b = svg.getBoundingClientRect(), s = this.W / b.width;
        const dx = (e.clientX - drag.sx) * s, dy = (e.clientY - drag.sy) * s;
        if (Math.abs(dx) + Math.abs(dy) > 4) { drag.moved = true; svg.classList.add("panning"); }
        this.view.x = drag.vx + dx; this.view.y = drag.vy + dy;
        this.clampView(); this.applyView();
      });
      window.addEventListener("pointerup", () => {
        if (drag && drag.moved) { this.suppressClick = true; setTimeout(() => (this.suppressClick = false), 0); }
        drag = null; svg.classList.remove("panning");
      });
    },

    // ---------- filters & focus ----------
    inArea(n, area) {
      if (area === "all" || n.type === "me") return true;
      if (n.type === "project") return projectAreas(n.ref).includes(area);
      if (n.type === "skill") return n.ref.category === area || (area === "web" && n.ref.category === "languages" && ["php", "javascript", "typescript"].includes(n.ref.id));
      if (n.type === "hub") return n.cat === area;
      return false;
    },
    setFilter(area) {
      this.filter = area;
      const g = this.graph;
      if (!g) return;
      this.svg.classList.toggle("filtered", area !== "all");
      this.nodeEls.forEach((el) => el.classList.toggle("in", this.inArea(g.byId[el._id], area)));
      this.linkEls.forEach((l) => l.classList.toggle("in", this.inArea(g.byId[l._s], area) && this.inArea(g.byId[l._t], area)));
    },
    /* Called by the chat: pulse the nodes the answer talks about */
    focus(ids) {
      if (!this.nodeEls || !ids || !ids.length) return;
      this.nodeEls.forEach((el) => el.classList.remove("pulse"));
      const hits = this.nodeEls.filter((el) => ids.includes(el._id));
      hits.forEach((el) => { void el.getBBox(); el.classList.add("pulse"); });
      clearTimeout(this._pulseT);
      this._pulseT = setTimeout(() => hits.forEach((el) => el.classList.remove("pulse")), 2600);
    },

    render() {
      const svg = this.svg;
      const W = svg.clientWidth || 600, H = svg.clientHeight || 420;
      if (W < 50 || H < 50) return;
      if (W !== this.W || H !== this.H) this.view = { x: 0, y: 0, k: 1 };
      this.W = W; this.H = H;
      const lang = I18N.lang;
      const g = buildGraph(window.PROFILE, lang);
      layout(g, W, H);
      this.graph = g;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      // Small map: hide skill labels until a node is hovered or focused
      svg.classList.toggle("compact", W < 650 || H < 330);
      // On phones the map is wider than the screen: start centred on "me"
      const wrap = svg.parentElement;
      requestAnimationFrame(() => { if (wrap.scrollWidth > wrap.clientWidth) wrap.scrollLeft = (wrap.scrollWidth - wrap.clientWidth) / 2; });
      svg.innerHTML = "";
      svg.setAttribute("aria-label", I18N.t("mapHint"));
      svg.classList.toggle("enter", this.firstRender);
      // Remove the entrance animation once played, so hover/filter dimming can change opacity
      if (this.firstRender) setTimeout(() => svg.classList.remove("enter"), 1000);
      this.firstRender = false;

      const vp = el("g", { class: "viewport" }, svg);
      this.vp = vp;
      const linkLayer = el("g", {}, vp);
      const nodeLayer = el("g", {}, vp);
      const ring = (n) => (n.type === "me" ? 0 : n.type === "skill" || n.type === "cert" ? 2 : 1);
      this.linkEls = g.links.map((l) => {
        const s = g.byId[l.source], t = g.byId[l.target];
        const line = el("line", { class: "link", x1: s.x, y1: s.y, x2: t.x, y2: t.y }, linkLayer);
        line._s = l.source; line._t = l.target;
        line.style.setProperty("--d", ring(t) * 120 + "ms");
        return line;
      });
      const neighbours = {};
      g.links.forEach((l) => {
        (neighbours[l.source] = neighbours[l.source] || new Set()).add(l.target);
        (neighbours[l.target] = neighbours[l.target] || new Set()).add(l.source);
      });

      this.nodeEls = g.nodes.map((n) => {
        const node = el("g", {
          class: "node " + n.type, transform: `translate(${n.x},${n.y})`, tabindex: "0", role: "button",
          "aria-label": n.label + (n.tip ? ". " + n.tip : ""),
        }, nodeLayer);
        node._id = n.id;
        node.style.setProperty("--d", ring(n) * 120 + "ms");
        // Each star drifts slowly with its own rhythm (deterministic, so it's the same on every visit)
        const h = [...n.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
        const float = el("g", { class: "float" }, node);
        if (n.type !== "me") {
          float.style.setProperty("--dur", 5 + (h % 50) / 10 + "s");
          float.style.setProperty("--delay", -((h >> 3) % 60) / 10 + "s");
          float.style.setProperty("--dx", ((h >> 5) % 7) - 3 + "px");
          float.style.setProperty("--dy", ((h >> 8) % 7) - 3 + "px");
        }
        const inner = el("g", { class: "inner" }, float);
        el("circle", { class: "halo", r: n.r + 4 }, inner);
        if (n.type === "cert") {
          el("rect", { class: "shape", x: -n.r * 0.8, y: -n.r * 0.8, width: n.r * 1.6, height: n.r * 1.6, transform: "rotate(45)", rx: 1.5 }, inner);
        } else {
          el("circle", { class: "shape", r: n.r }, inner);
        }
        // Invisible bigger hit area for touch
        el("circle", { class: "hit", r: Math.max(16, n.r + 8) }, inner);
        const text = el("text", {}, inner);
        text.textContent = n.label;
        if (n.type === "me") {
          text.setAttribute("text-anchor", "middle"); text.setAttribute("dy", "4.5");
        } else {
          // Put the label on the outside of the node, away from the centre
          const c = Math.cos(n.angle || 0), s = Math.sin(n.angle || 0);
          if (c > 0.3) { text.setAttribute("x", n.r + 5); text.setAttribute("dy", "3.8"); text.setAttribute("text-anchor", "start"); }
          else if (c < -0.3) { text.setAttribute("x", -(n.r + 5)); text.setAttribute("dy", "3.8"); text.setAttribute("text-anchor", "end"); }
          else { text.setAttribute("text-anchor", "middle"); text.setAttribute("y", s > 0 ? n.r + 13 : -(n.r + 6)); }
        }

        const highlight = (on) => {
          svg.classList.toggle("dim", on);
          const nb = neighbours[n.id] || new Set();
          this.nodeEls.forEach((x) => x.classList.toggle("hl", on && (x._id === n.id || nb.has(x._id))));
          this.linkEls.forEach((l) => l.classList.toggle("hl", on && (l._s === n.id || l._t === n.id)));
        };
        const showTip = () => {
          if (!n.tip) return;
          this.tip.textContent = n.tip;
          this.tip.hidden = false;
          const wb = wrap.getBoundingClientRect(), nb = node.getBoundingClientRect();
          let x = nb.right - wb.left + wrap.scrollLeft + 8, y = nb.bottom - wb.top + 8;
          if (x + 250 > wrap.scrollLeft + wb.width) x = nb.left - wb.left + wrap.scrollLeft - 258;
          if (y + 60 > wb.height) y = nb.top - wb.top - 64;
          this.tip.style.left = Math.max(0, x) + "px";
          this.tip.style.top = Math.max(0, y) + "px";
        };
        const hideTip = () => { this.tip.hidden = true; };
        node.addEventListener("mouseenter", () => { highlight(true); showTip(); });
        node.addEventListener("mouseleave", () => { highlight(false); hideTip(); });
        node.addEventListener("focus", () => { highlight(true); showTip(); });
        node.addEventListener("blur", () => { highlight(false); hideTip(); });
        const select = () => {
          if (this.suppressClick) return;
          this.nodeEls.forEach((x) => x.classList.remove("active"));
          node.classList.add("active");
          this.onSelect(n);
        };
        node.addEventListener("click", select);
        node.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(); } });
        return node;
      });
      this.applyView();
      this.setFilter(this.filter);
    },
  };
})();
