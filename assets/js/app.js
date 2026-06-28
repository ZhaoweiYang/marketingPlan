/* ============================================================
   TrafficTalking · 市场部规划 — Deck controller + FX
   ============================================================ */
(function () {
  "use strict";

  /* ---------------- Slide engine ---------------- */
  const slides = Array.from(document.querySelectorAll(".slide"));
  const total = slides.length;
  const prevBtn = document.getElementById("prev");
  const nextBtn = document.getElementById("next");
  const dotsWrap = document.getElementById("dots");
  const progress = document.getElementById("progress-fill");
  const curEl = document.getElementById("counter-current");
  const totEl = document.getElementById("counter-total");

  let index = 0;
  let animating = false;

  const pad = (n) => String(n).padStart(2, "0");
  totEl.textContent = pad(total);

  // Pre-compute stagger delay for reveal elements
  slides.forEach((s) => {
    s.querySelectorAll(".reveal").forEach((el) => {
      const d = parseFloat(el.getAttribute("data-delay") || "0");
      el.style.setProperty("--d", d * 120);
    });
  });

  // Build dots
  slides.forEach((_, i) => {
    const b = document.createElement("button");
    b.className = "dot" + (i === 0 ? " active" : "");
    b.setAttribute("role", "tab");
    b.setAttribute("aria-label", "第 " + (i + 1) + " 页");
    b.addEventListener("click", () => go(i));
    dotsWrap.appendChild(b);
  });
  const dots = Array.from(dotsWrap.children);

  function go(next) {
    next = Math.max(0, Math.min(total - 1, next));
    if (next === index || animating) {
      if (next === index) return;
    }
    animating = true;

    const current = slides[index];
    current.classList.add("is-leaving");
    current.classList.remove("is-active");

    index = next;
    const target = slides[index];
    target.classList.add("is-active");

    // cleanup leaving flag
    window.setTimeout(() => {
      slides.forEach((s) => { if (s !== target) s.classList.remove("is-leaving"); });
      animating = false;
    }, 720);

    // HUD
    dots.forEach((d, i) => d.classList.toggle("active", i === index));
    curEl.textContent = pad(index + 1);
    progress.style.width = ((index + 1) / total) * 100 + "%";
    prevBtn.disabled = index === 0;
    nextBtn.disabled = index === total - 1;
  }

  const nextSlide = () => go(index + 1);
  const prevSlide = () => go(index - 1);

  prevBtn.addEventListener("click", prevSlide);
  nextBtn.addEventListener("click", nextSlide);
  prevBtn.disabled = true;

  // Keyboard
  document.addEventListener("keydown", (e) => {
    switch (e.key) {
      case "ArrowRight":
      case " ":
      case "PageDown":
        e.preventDefault(); nextSlide(); break;
      case "ArrowLeft":
      case "PageUp":
        e.preventDefault(); prevSlide(); break;
      case "Home": e.preventDefault(); go(0); break;
      case "End": e.preventDefault(); go(total - 1); break;
    }
  });

  // Wheel (debounced)
  let wheelLock = false;
  window.addEventListener("wheel", (e) => {
    if (wheelLock || Math.abs(e.deltaY) < 24) return;
    wheelLock = true;
    e.deltaY > 0 ? nextSlide() : prevSlide();
    window.setTimeout(() => (wheelLock = false), 800);
  }, { passive: true });

  // Touch swipe
  let tx = 0, ty = 0;
  window.addEventListener("touchstart", (e) => {
    tx = e.changedTouches[0].clientX; ty = e.changedTouches[0].clientY;
  }, { passive: true });
  window.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - tx;
    const dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      dx < 0 ? nextSlide() : prevSlide();
    }
  }, { passive: true });

  // Initialise HUD
  progress.style.width = (1 / total) * 100 + "%";

  /* ---------------- Particle network background ---------------- */
  const canvas = document.getElementById("bg-canvas");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");

  let w, h, dpr, nodes = [];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.width = Math.floor(innerWidth * dpr);
    h = canvas.height = Math.floor(innerHeight * dpr);
    canvas.style.width = innerWidth + "px";
    canvas.style.height = innerHeight + "px";

    const density = Math.min(110, Math.floor((innerWidth * innerHeight) / 13000));
    nodes = [];
    for (let i = 0; i < density; i++) {
      nodes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.28 * dpr,
        vy: (Math.random() - 0.5) * 0.28 * dpr,
        r: (Math.random() * 1.6 + 0.6) * dpr,
      });
    }
  }

  const mouse = { x: -9999, y: -9999 };
  window.addEventListener("mousemove", (e) => { mouse.x = e.clientX * dpr; mouse.y = e.clientY * dpr; });
  window.addEventListener("mouseleave", () => { mouse.x = -9999; mouse.y = -9999; });

  const LINK = 140;
  function draw(animate) {
    ctx.clearRect(0, 0, w, h);
    const link = LINK * dpr;

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > w) n.vx *= -1;
      if (n.y < 0 || n.y > h) n.vy *= -1;

      // links
      for (let j = i + 1; j < nodes.length; j++) {
        const m = nodes[j];
        const dx = n.x - m.x, dy = n.y - m.y;
        const dist = Math.hypot(dx, dy);
        if (dist < link) {
          const a = (1 - dist / link) * 0.5;
          ctx.strokeStyle = "rgba(0,240,255," + a.toFixed(3) + ")";
          ctx.lineWidth = 0.6 * dpr;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y); ctx.lineTo(m.x, m.y); ctx.stroke();
        }
      }

      // mouse halo
      const mdx = n.x - mouse.x, mdy = n.y - mouse.y;
      const md = Math.hypot(mdx, mdy);
      const near = md < link * 1.6;

      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = near ? "rgba(120,245,255,0.95)" : "rgba(0,200,255,0.7)";
      if (near) { ctx.shadowColor = "rgba(0,240,255,0.9)"; ctx.shadowBlur = 8 * dpr; }
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    if (animate) requestAnimationFrame(() => draw(true));
  }

  resize();
  window.addEventListener("resize", resize);
  // Animate continuously, or paint a single static frame when reduced motion is preferred.
  draw(!reduce);
})();
