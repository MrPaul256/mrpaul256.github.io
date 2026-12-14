/* =========================================================
   Mr. Paul 🇺🇬 — Portfolio interactions
   Keeps the original animations (typewriter with fade, auto
   carousel with zoom, fly-in project cards, header scroll,
   back to top) and layers premium motion on top.
========================================================= */
(() => {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Preloader ---------- */
  const endLoading = () => document.body.classList.remove("is-loading");
  window.addEventListener("load", () => setTimeout(endLoading, 350));
  setTimeout(endLoading, 3500); // safety net on slow networks

  /* ---------- Mobile menu (global: called from the HTML) ---------- */
  window.toggleMenu = function toggleMenu(force) {
    const nav = $("#navLinks");
    const burger = $(".hamburger");
    if (!nav || !burger) return;
    const open = typeof force === "boolean" ? force : !nav.classList.contains("open");
    nav.classList.toggle("open", open);
    burger.classList.toggle("active", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.style.overflow = open ? "hidden" : "";
  };
  $$("#navLinks a").forEach(a => a.addEventListener("click", () => window.toggleMenu(false)));
  document.addEventListener("keydown", e => { if (e.key === "Escape") window.toggleMenu(false); });

  /* ---------- Logo scrolls to top ---------- */
  const logoLink = $(".logo-link");
  if (logoLink) logoLink.addEventListener("click", e => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });

  /* ---------- Scroll: header, progress bar, back to top ---------- */
  const header = $(".fixed-header");
  const progress = $(".scroll-progress");
  const backToTop = $("#backToTop");
  const ring = backToTop && $(".ring", backToTop);
  const RING_LEN = 2 * Math.PI * 21;
  let ticking = false;

  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? y / max : 0;
    if (header) header.classList.toggle("scrolled", y > 50);
    if (progress) progress.style.transform = `scaleX(${p})`;
    if (backToTop) {
      backToTop.classList.toggle("show", y > 400);
      if (ring) ring.style.strokeDashoffset = String(RING_LEN * (1 - p));
    }
    ticking = false;
  }
  window.addEventListener("scroll", () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();
  if (ring) ring.style.strokeDasharray = String(RING_LEN);
  if (backToTop) backToTop.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));

  /* ---------- Active nav link ---------- */
  const navMap = new Map($$('#navLinks a[href^="#"]').map(a => [a.getAttribute("href").slice(1), a]));
  if ("IntersectionObserver" in window) {
    const secObs = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        navMap.forEach(a => a.classList.remove("active"));
        const link = navMap.get(en.target.id);
        if (link && !link.classList.contains("nav-cta")) link.classList.add("active");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    navMap.forEach((_, id) => { const s = document.getElementById(id); if (s) secObs.observe(s); });
  }

  /* ---------- Reveal on scroll (staggered) ---------- */
  const reveals = $$(".reveal");
  // stagger siblings that share a parent
  const groups = new Map();
  reveals.forEach(el => {
    const list = groups.get(el.parentElement) || [];
    list.push(el); groups.set(el.parentElement, list);
  });
  groups.forEach(list => list.forEach((el, i) => el.style.setProperty("--d", `${Math.min(i * 0.09, 0.6)}s`)));

  if ("IntersectionObserver" in window && !reduceMotion) {
    const revObs = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add("in"); revObs.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(el => revObs.observe(el));
  } else {
    reveals.forEach(el => el.classList.add("in"));
  }

  /* ---------- Animated counters ---------- */
  const counters = $$(".count");
  const runCount = el => {
    const to = parseInt(el.dataset.to, 10) || 0;
    if (reduceMotion) { el.textContent = to; return; }
    const dur = 1600 + to * 60;
    const t0 = performance.now();
    const tick = now => {
      const k = Math.min((now - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - k, 4);
      el.textContent = Math.round(to * eased);
      if (k < 1) requestAnimationFrame(tick);
      else { el.textContent = to; el.closest(".stat")?.classList.add("done"); }
    };
    requestAnimationFrame(tick);
  };
  if ("IntersectionObserver" in window) {
    const cObs = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { runCount(en.target); cObs.unobserve(en.target); } });
    }, { threshold: 0.6 });
    counters.forEach(c => cObs.observe(c));
  } else counters.forEach(runCount);

  /* ---------- Full-colour emoji ----------
     Gradient text makes emoji transparent, and Windows shows the Uganda
     flag as the letters "UG". So the flag is drawn from our own SVG and
     every other emoji keeps its own colours. */
  const EMOJI_IMG = { "🇺🇬": "uganda-flag" }; // own artwork, so it shows on every device (Windows can't draw flag emoji)
  const EMOJI_RE = /\p{Extended_Pictographic}|\p{Regional_Indicator}/u;
  const segmenter = window.Intl && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
  function graphemes(s) {
    if (segmenter) return Array.from(segmenter.segment(s), x => x.segment);
    // fallback: keep flag pairs together
    return s.match(/\p{Regional_Indicator}{2}|\P{Regional_Indicator}/gu) || [];
  }
  const esc = s => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function emojiHtml(g) {
    const file = EMOJI_IMG[g];
    if (file) return `<img class="emoji" src="assets/emoji/${file}.svg" alt="${g}" draggable="false" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'emoji-txt',textContent:this.alt}))">`;
    return `<span class="emoji-txt">${esc(g)}</span>`;
  }
  function renderGraphemes(list) {
    return list.map(g => EMOJI_RE.test(g) ? emojiHtml(g) : esc(g)).join("");
  }
  // header, heading and footer flags
  $$(".flag").forEach(el => { el.innerHTML = renderGraphemes(graphemes(el.textContent.trim())); });
  $$("h2, footer p, .kicker").forEach(el => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) if (/🇺🇬|🤝/u.test(walker.currentNode.nodeValue)) nodes.push(walker.currentNode);
    nodes.forEach(n => {
      const span = document.createElement("span");
      span.innerHTML = renderGraphemes(graphemes(n.nodeValue));
      n.replaceWith(...span.childNodes);
    });
  });

  /* ---------- Typewriter with fade (original phrases kept) ---------- */
  const tw = $("#typewriter");
  if (tw) {
    // a page can set its own phrases: <span id="typewriter" data-phrases='["One","Two"]'>
    let custom = null;
    try { custom = JSON.parse(tw.dataset.phrases || "null"); } catch (e) {}
    const phrases = Array.isArray(custom) && custom.length ? custom : [
      "Welcome to My Digital Portfolio.",
      "I'm Paul Ssekanaabi, aka Mr. Paul 🇺🇬",
      "I'm an ICT Educator.",
      "I Build Websites and Digital Solutions.",
      "Let's Connect 🤝",
      "Share your Tech Challenge, and Let's Build Solutions Together.",
      "Thank you for Visiting 🤝🤝."
    ];
    if (reduceMotion) {
      tw.innerHTML = renderGraphemes(graphemes(phrases[0]));
    } else {
      let p = 0, i = 0;
      const type = () => {
        const c = graphemes(phrases[p]);
        const g = c[i++];
        if (i === 1) tw.innerHTML = "";
        if (EMOJI_RE.test(g)) {
          tw.insertAdjacentHTML("beforeend", emojiHtml(g));
          tw.lastElementChild.classList.add("pop");
        } else {
          tw.insertAdjacentText("beforeend", g);
        }
        if (i < c.length) {
          // natural rhythm: slight random delay, longer after punctuation
          const ch = c[i - 1];
          const delay = /[.,!?]/.test(ch) ? 260 : 45 + Math.random() * 55;
          setTimeout(type, delay);
        } else {
          setTimeout(() => {
            tw.classList.add("fade-out");
            setTimeout(() => {
              p = (p + 1) % phrases.length; i = 0;
              tw.textContent = "";
              tw.classList.remove("fade-out");
              setTimeout(type, 250);
            }, 800);
          }, 2200);
        }
      };
      tw.textContent = "";
      setTimeout(type, 900);
    }
  }

  /* ---------- Carousel: auto-slide, Ken Burns zoom, dots, swipe ---------- */
  const carousel = $(".carousel");
  if (carousel) {
    const slidesWrap = $(".slides", carousel);
    const imgs = $$(".slides img", carousel);
    const dotsWrap = $(".carousel-dots");
    const SLIDE_MS = 6000;
    let index = 0, timer = null;

    // blurred backdrop behind each slide so posters & banners never look cropped or boxed
    const bgs = imgs.map(img => {
      const bg = document.createElement("div");
      bg.className = "slide-bg";
      bg.style.backgroundImage = `url("${img.getAttribute("src")}")`;
      slidesWrap.insertBefore(bg, img);
      return bg;
    });

    const dots = imgs.map((img, i) => {
      if (!dotsWrap) return null;
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-label", `Slide ${i + 1}: ${img.alt}`);
      b.addEventListener("click", () => { show(i); restart(); });
      dotsWrap.appendChild(b);
      return b;
    });
    if (dotsWrap) dotsWrap.style.setProperty("--slide-ms", `${SLIDE_MS}ms`);

    function show(i) {
      index = (i + imgs.length) % imgs.length;
      imgs.forEach((img, k) => {
        const on = k === index;
        img.classList.toggle("active", on);
        if (on) { img.style.animation = "none"; void img.offsetWidth; img.style.animation = ""; }
        bgs[k].classList.toggle("active", on);
        if (dots[k]) {
          dots[k].classList.toggle("active", on);
          dots[k].setAttribute("aria-selected", String(on));
        }
      });
      // restart the dot progress bar
      const d = dots[index];
      if (d) { d.classList.remove("active"); void d.offsetWidth; d.classList.add("active"); }
    }
    const next = () => show(index + 1);
    const prev = () => show(index - 1);
    const start = () => { if (!reduceMotion) timer = setInterval(next, SLIDE_MS); };
    const restart = () => { clearInterval(timer); start(); };

    $(".carousel-control-next")?.addEventListener("click", () => { next(); restart(); });
    $(".carousel-control-prev")?.addEventListener("click", () => { prev(); restart(); });

    // swipe on phones
    let x0 = null;
    carousel.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
    carousel.addEventListener("touchend", e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) { dx < 0 ? next() : prev(); restart(); }
      x0 = null;
    });

    // pause while hovered or off-screen
    carousel.addEventListener("mouseenter", () => { clearInterval(timer); carousel.classList.add("paused"); });
    carousel.addEventListener("mouseleave", () => { carousel.classList.remove("paused"); restart(); });
    document.addEventListener("visibilitychange", () => document.hidden ? clearInterval(timer) : restart());

    show(0);
    start();
  }

  /* ---------- Fly-in / fly-out project cards (original behaviour) ---------- */
  const projectCards = $$(".project-card");
  let lastScrollY = window.scrollY;
  if ("IntersectionObserver" in window && !reduceMotion) {
    const cardObs = new IntersectionObserver(entries => {
      const down = window.scrollY >= lastScrollY;
      entries.forEach(en => {
        const el = en.target;
        if (en.isIntersecting) {
          el.classList.remove("flyout", "visible-left", "visible-right");
          // alternate direction within a row for a woven effect
          const idx = projectCards.indexOf(el);
          const fromLeft = down ? idx % 2 === 0 : idx % 2 === 1;
          el.style.animationDelay = `${(idx % 3) * 0.08}s`;
          el.classList.add(fromLeft ? "visible-left" : "visible-right");
        } else if (en.boundingClientRect.top > 0) {
          // only reset cards that leave below the viewport, so scrolling back up feels calm
          el.classList.add("flyout");
          el.classList.remove("visible-left", "visible-right");
        }
      });
      lastScrollY = window.scrollY;
    }, { threshold: 0.15 });
    projectCards.forEach(c => cardObs.observe(c));
  } else {
    projectCards.forEach(c => c.classList.add("visible-left"));
  }

  /* ---------- Pointer effects (desktop only) ---------- */
  if (finePointer && !reduceMotion) {
    document.body.classList.add("has-pointer");

    // cursor glow follows smoothly
    const glow = $(".cursor-glow");
    let gx = innerWidth / 2, gy = innerHeight / 2, tx = gx, ty = gy;
    window.addEventListener("pointermove", e => { tx = e.clientX; ty = e.clientY; }, { passive: true });
    (function loop() {
      gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12;
      if (glow) glow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
      requestAnimationFrame(loop);
    })();

    // spotlight position for cards (project cards listen on their link,
    // because the card itself ignores the pointer so clicks stay accurate)
    $$(".spotlight").forEach(card => {
      const target = card.closest(".project-link") || card;
      target.addEventListener("pointermove", e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    });

    // 3D tilt — measured against the link's flat box, applied to the card
    $$(".tilt").forEach(card => {
      const target = card.closest(".project-link") || card;
      target.addEventListener("pointermove", e => {
        const r = target.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `rotateX(${(-py * 6).toFixed(2)}deg) rotateY(${(px * 7).toFixed(2)}deg) translateY(-6px)`;
      });
      target.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });

    // showcase frame tilts gently with the mouse
    const frame = $(".showcase-frame");
    const hero = $(".hero");
    if (frame && hero) {
      hero.addEventListener("pointermove", e => {
        const px = e.clientX / innerWidth - 0.5;
        const py = e.clientY / innerHeight - 0.5;
        frame.style.transform = `rotateY(${(-px * 10).toFixed(2)}deg) rotateX(${(py * 8).toFixed(2)}deg)`;
      });
      hero.addEventListener("pointerleave", () => { frame.style.transform = ""; });
    }

    // magnetic buttons
    $$(".magnetic").forEach(btn => {
      btn.addEventListener("pointermove", e => {
        const r = btn.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        btn.style.transform = `translate(${dx * 0.25}px, ${dy * 0.35}px)`;
      });
      btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
    });
  }

  /* ---------- Hero network constellation ---------- */
  const canvas = $("#network");
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    const heroEl = canvas.parentElement;
    let W = 0, H = 0, dpr = 1, nodes = [], running = true, mouse = { x: -9999, y: -9999 };
    const LINK = 140;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = heroEl.clientWidth; H = heroEl.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(110, (W * H) / 14000));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 0.6,
        gold: Math.random() < 0.12
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      const day = document.documentElement.dataset.theme === "light";
      const LINE = day ? "26, 63, 209" : "90, 150, 255", LINE_A = day ? 0.22 : 0.35;
      const NODE = day ? "rgba(26, 63, 209, .55)" : "rgba(180, 215, 255, .85)";
      const GOLD = day ? "rgba(201, 138, 0, .85)" : "rgba(246, 192, 74, .9)";
      const PULL = day ? "10, 143, 208" : "56, 214, 255";
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx; a.y += a.vy;
        if (a.x < 0 || a.x > W) a.vx *= -1;
        if (a.y < 0 || a.y > H) a.vy *= -1;

        // gentle pull towards the cursor
        const mdx = mouse.x - a.x, mdy = mouse.y - a.y, md = Math.hypot(mdx, mdy);
        if (md < 180) { a.x += mdx * 0.006; a.y += mdy * 0.006; }

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d = dx * dx + dy * dy;
          if (d < LINK * LINK) {
            const o = 1 - Math.sqrt(d) / LINK;
            ctx.strokeStyle = `rgba(${LINE}, ${o * LINE_A})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        if (md < 180) {
          ctx.strokeStyle = `rgba(${PULL}, ${(1 - md / 180) * 0.6})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
        ctx.fillStyle = a.gold ? GOLD : NODE;
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
      }
      if (running) requestAnimationFrame(draw);
    }

    resize();
    let rt;
    window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(resize, 150); });
    heroEl.addEventListener("pointermove", e => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    heroEl.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });

    if (reduceMotion) { running = false; draw(); }
    else if ("IntersectionObserver" in window) {
      // pause drawing when the hero is off-screen to save battery
      new IntersectionObserver(([en]) => {
        const was = running; running = en.isIntersecting;
        if (running && !was) requestAnimationFrame(draw);
      }).observe(heroEl);
      requestAnimationFrame(draw);
    } else requestAnimationFrame(draw);
  }

  /* ---------- Footer year ---------- */
  const yearEl = $("footer p");
  if (yearEl) yearEl.innerHTML = yearEl.innerHTML.replace(/©\s*\d{4}/, `© ${new Date().getFullYear()}`);
})();
