(() => {
  const root = document.documentElement;
  root.classList.add("js");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- reveal on scroll ---------- */
  const revealEls = document.querySelectorAll(".reveal, .band, .thanks__title");
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  /* ---------- typewriter headings ---------- */
  const typers = document.querySelectorAll(".typer");
  const type = (el) => {
    const text = el.dataset.type || el.textContent;
    el.textContent = "";
    el.classList.add("is-typing");
    let i = 0;
    const step = () => {
      el.textContent = text.slice(0, ++i);
      if (i < text.length) setTimeout(step, 55 + Math.random() * 60);
      else { el.classList.remove("is-typing"); el.classList.add("typed"); }
    };
    setTimeout(step, 250);
  };
  if ("IntersectionObserver" in window && !reduce) {
    typers.forEach((el) => {
      // reserve height so layout doesn't jump while typing
      el.style.minHeight = el.offsetHeight + "px";
    });
    const tio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { type(e.target); tio.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    typers.forEach((el) => tio.observe(el));
  } else {
    typers.forEach((el) => el.classList.add("typed"));
  }

  /* ---------- number counters ---------- */
  const counters = document.querySelectorAll(".count");
  const fmt = (n, dec) => dec ? n.toFixed(dec) : Math.round(n).toLocaleString("en-US");
  const runCount = (el) => {
    const to = parseFloat(el.dataset.to);
    const dec = parseInt(el.dataset.decimals || "0", 10);
    const suffix = el.dataset.suffix || "";
    const dur = 1400;
    const t0 = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(to * eased, dec) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ("IntersectionObserver" in window && !reduce) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { runCount(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.8 });
    counters.forEach((el) => cio.observe(el));
  }

  /* ---------- only one video plays at a time ---------- */
  const videos = Array.from(document.querySelectorAll("video"));
  videos.forEach((v) => {
    v.addEventListener("play", () => {
      videos.forEach((o) => { if (o !== v && !o.paused) o.pause(); });
      v.closest(".phone")?.classList.add("is-playing");
    });
    v.addEventListener("pause", () => v.closest(".phone")?.classList.remove("is-playing"));
  });
  // pause a video when it scrolls far out of view
  if ("IntersectionObserver" in window) {
    const vio = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (!e.isIntersecting && !e.target.paused) e.target.pause(); });
    }, { threshold: 0 });
    videos.forEach((v) => vio.observe(v));
  }

  /* ---------- scroll progress + auto-hiding top bar ---------- */
  const bar = document.querySelector(".progress span");
  const topbar = document.querySelector(".topbar");
  let lastY = window.scrollY;
  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (topbar) topbar.classList.toggle("is-hidden", y > lastY && y > 400);
    lastY = y;
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* ---------- live site view counter ---------- */
  const countEl = document.getElementById("view-count");
  if (countEl) {
    let shown = parseInt(countEl.textContent, 10) || 391;
    const show = (n) => {
      if (!Number.isFinite(n) || n === shown) return;
      const from = shown, t0 = performance.now();
      shown = n;
      countEl.classList.add("bump");
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / 700);
        countEl.textContent = Math.round(from + (n - from) * p).toLocaleString("en-US");
        if (p < 1) requestAnimationFrame(tick);
        else setTimeout(() => countEl.classList.remove("bump"), 300);
      };
      requestAnimationFrame(tick);
    };
    const load = (method) =>
      fetch("/api/views", { method, cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => d && show(d.views))
        .catch(() => {});

    // count one view per browser session, then keep it live
    let counted = false;
    try { counted = sessionStorage.getItem("sp-viewed") === "1"; } catch (e) {}
    load(counted ? "GET" : "POST").then(() => {
      try { sessionStorage.setItem("sp-viewed", "1"); } catch (e) {}
    });
    setInterval(() => { if (!document.hidden) load("GET"); }, 15000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) load("GET"); });
  }
})();
