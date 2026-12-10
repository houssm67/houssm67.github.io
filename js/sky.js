/* The night sky behind the page: softly twinkling stars on a canvas. Static when the visitor prefers reduced motion. */
(function () {
  const canvas = document.getElementById("sky");
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let stars = [], W = 0, H = 0, dpr = 1, colour = "255,255,255", raf = 0, last = 0;

  function readColour() {
    colour = getComputedStyle(document.documentElement).getPropertyValue("--star-rgb").trim() || "255,255,255";
  }

  function seed() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round((W * H) / 7000);
    let s = 7;
    const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    stars = Array.from({ length: count }, () => ({
      x: rand() * W, y: rand() * H,
      r: rand() < 0.08 ? 1.3 + rand() * 0.6 : 0.4 + rand() * 0.7,
      base: 0.25 + rand() * 0.55,
      speed: 0.4 + rand() * 1.4,
      phase: rand() * Math.PI * 2,
      drift: (rand() - 0.5) * 0.015,
    }));
  }

  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    for (const st of stars) {
      const a = still ? st.base : st.base * (0.55 + 0.45 * Math.sin(t / 1000 * st.speed + st.phase));
      if (!still) { st.x += st.drift; if (st.x < 0) st.x = W; if (st.x > W) st.x = 0; }
      ctx.beginPath();
      ctx.fillStyle = `rgba(${colour},${a.toFixed(3)})`;
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function loop(t) {
    raf = requestAnimationFrame(loop);
    if (t - last < 33) return; // ~30 fps is plenty for twinkling
    last = t;
    draw(t);
  }

  function start() {
    cancelAnimationFrame(raf);
    if (still) draw(0); else raf = requestAnimationFrame(loop);
  }

  readColour(); seed(); start();
  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { seed(); start(); }, 150); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) cancelAnimationFrame(raf); else start(); });
  new MutationObserver(() => { readColour(); if (still) draw(0); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
})();
