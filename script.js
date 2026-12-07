/* ==========================================================================
   Mudanzas Internacionales · Mexicali, B.C. — script.js
   Todo el contenido es visible por defecto; estas mejoras solo lo enriquecen.
   ========================================================================== */
"use strict";

// Único lugar donde vive el número de WhatsApp (formato internacional sin "+").
const WHATSAPP = "526862297174";

(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const root = document.documentElement;
  const RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FINE = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const isDesk = () => window.innerWidth >= 900;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------- WhatsApp ---------- */
  function setupWA() {
    const links = $$("[data-wa]");
    if (!WHATSAPP) {
      links.forEach((a) => a.classList.add("is-off"));
      $$("[data-hide-nowa]").forEach((el) => (el.style.display = "none"));
      const btn = $("#formBtn");
      if (btn) btn.style.display = "none";
      return;
    }
    links.forEach((a) => {
      a.href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(a.dataset.wa);
      a.target = "_blank";
      a.rel = "noopener";
    });
  }

  /* ---------- Camiones SVG reutilizables ---------- */
  const wheelMini = (cx) =>
    `<g transform="translate(${cx} 21)"><circle r="4.6" fill="#10142B"/><circle r="2.4" fill="#CBD3E8"/><g class="wheel" stroke="#25336E" stroke-width=".9"><path d="M0-2.2V2.2M-2.2 0H2.2"/></g></g>`;
  const MINI =
    '<svg class="mini" viewBox="0 0 48 26" aria-hidden="true"><rect x="1" y="3" width="30" height="15" rx="2" fill="#25336E"/><path d="M33 8h8l6 6v4H33z" fill="#F05A22"/><rect x="0" y="18" width="48" height="2.5" fill="#0A1230"/>' +
    wheelMini(10) + wheelMini(39) + "</svg>";
  function injectTrucks() {
    $$("[data-mini]").forEach((el) => (el.innerHTML = MINI));
    const big = $("#heroTruck");
    const road = $("#roadTruck");
    if (big && road) road.innerHTML = big.outerHTML.replace('id="heroTruck"', "").replace('role="img"', 'aria-hidden="true"');
  }

  /* ---------- Cargador ---------- */
  const loader = $("#loader");
  let heroStarted = false;
  function startHero() {
    if (heroStarted) return;
    heroStarted = true;
    const go = () => root.classList.add("hero-go");
    if (RM || !window.anime) { go(); return; }
    try {
      const tl = window.anime.timeline({ easing: "easeOutExpo" });
      tl.add({ targets: ".hero .eyebrow", opacity: [0, 1], translateY: [22, 0], duration: 700 })
        .add({ targets: ".hero .ln__in", translateY: ["110%", "0%"], duration: 1000, delay: window.anime.stagger(120) }, "-=400")
        .add({ targets: [".hero .hero__sub", ".hero .hero__ctas", ".hero .hero__micro"], opacity: [0, 1], translateY: [22, 0], duration: 800, delay: window.anime.stagger(120) }, "-=750")
        .add({ targets: ".hero__enter", opacity: [0, 1], translateX: [120, 0], duration: 900 }, "-=900");
    } catch (e) { go(); }
    setTimeout(go, 3600); // respaldo: nunca dejar el hero oculto
  }
  function initLoader() {
    if (!loader) { root.classList.add("is-ready"); startHero(); return; }
    const ticks = $(".loader__ticks");
    if (ticks) {
      let s = "";
      for (let i = 0; i < 60; i++) {
        const a = (i / 60) * Math.PI * 2;
        s += `<line x1="${70 + Math.cos(a) * 64}" y1="${70 + Math.sin(a) * 64}" x2="${70 + Math.cos(a) * 68}" y2="${70 + Math.sin(a) * 68}"/>`;
      }
      ticks.innerHTML = s;
    }
    const pct = $("#loaderPct"), st = $("#loaderStatus");
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      loader.classList.add("is-done");
      root.classList.add("is-ready");
      startHero();
      setTimeout(() => loader.classList.add("is-gone"), 850);
    };
    if (RM) { finish(); return; }
    const t0 = performance.now(), DUR = 1400;
    const msgs = ["Cargando el camión", "Revisando documentos", "Rumbo a la frontera"];
    const tick = (now) => {
      const p = clamp((now - t0) / DUR);
      if (pct) pct.textContent = String(Math.round(p * 100)).padStart(3, "0") + "%";
      if (st) st.textContent = msgs[p < 0.33 ? 0 : p < 0.66 ? 1 : 2];
      if (p < 1) requestAnimationFrame(tick); else setTimeout(finish, 150);
    };
    requestAnimationFrame(tick);
    setTimeout(finish, 2000);
  }

  /* ---------- Header y menú ---------- */
  const header = $("#header"), burger = $("#burger"), menu = $("#menu");
  function setMenu(open) {
    document.body.classList.toggle("menu-open", open);
    document.body.style.overflow = open ? "hidden" : "";
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    menu.setAttribute("aria-hidden", String(!open));
  }
  burger.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  /* ---------- Revelado con respaldo por geometría ---------- */
  const revealEls = $$("[data-reveal],[data-stagger]");
  function reveal(el) {
    if (el._r) return;
    el._r = true;
    if (el.hasAttribute("data-stagger") && window.anime && !RM) {
      el.style.transition = "none";
      window.anime({
        targets: el, opacity: [0, 1], translateY: [28, 0], duration: 900, easing: "easeOutExpo",
        delay: (Number(el.dataset.i) || 0) * 90,
        complete: () => {
          el.classList.add("is-in");
          el.style.removeProperty("opacity");
          el.style.removeProperty("transform");
          requestAnimationFrame(() => el.style.removeProperty("transition"));
        },
      });
      // si anime se atora, el respaldo lo deja visible
      setTimeout(() => el.classList.add("is-in"), 2500);
    } else el.classList.add("is-in");
  }
  let io = null;
  if ("IntersectionObserver" in window) {
    io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach((el) => io.observe(el));
  } else revealEls.forEach(reveal);
  function geoReveal() {
    const vh = window.innerHeight;
    revealEls.forEach((el) => {
      if (el._r) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.96 && r.bottom > 0) reveal(el);
    });
  }

  /* ---------- Utilidades de scroll ---------- */
  const secProg = (el) => {
    if (RM) return 1;
    const r = el.getBoundingClientRect();
    return clamp(-r.top / Math.max(1, r.height - window.innerHeight));
  };
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  /* ---------- Hero ---------- */
  const hero = $("#inicio"), heroText = $("#heroText"), heroRig = $("#heroRig"), heroTilt = $("#heroTilt"), roadPlane = $("#roadPlane");
  const dunes = [$("#dune3"), $("#dune2"), $("#dune1")];
  let heroVis = true, mx = 0, my = 0, smx = 0, smy = 0, ptr = { x: -999, y: -999 };
  const cv = $("#heroCanvas"), ctx = cv.getContext("2d");
  let W = 0, H = 0, parts = [];
  function sizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = cv.getBoundingClientRect();
    W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = window.innerWidth < 700 ? 36 : 90;
    if (parts.length !== n) {
      parts = Array.from({ length: n }, (_, i) => ({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
        node: i < 7, ph: Math.random() * 6.28,
      }));
    }
  }
  function drawCanvas(t) {
    ctx.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      const dx = p.x - ptr.x, dy = p.y - ptr.y, d2 = dx * dx + dy * dy;
      if (d2 < 14400 && d2 > 1) { const d = Math.sqrt(d2), f = (120 - d) / 120; p.x += (dx / d) * f * 2.2; p.y += (dy / d) * f * 2.2; }
    }
    for (let i = 0; i < parts.length; i++) {
      const a = parts[i];
      for (let j = i + 1; j < parts.length; j++) {
        const b = parts[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
        if (d2 < 14400) {
          const o = 1 - Math.sqrt(d2) / 120;
          ctx.strokeStyle = a.node || b.node ? `rgba(240,90,34,${0.22 * o + 0.04})` : `rgba(255,255,255,${0.1 * o})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    for (const p of parts) {
      if (p.node) {
        const r = 3 + Math.sin(t / 500 + p.ph) * 1.4;
        ctx.fillStyle = "rgba(240,90,34,.18)"; ctx.beginPath(); ctx.arc(p.x, p.y, r * 3, 0, 6.283); ctx.fill();
        ctx.fillStyle = "#FF7A3D"; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.283); ctx.fill();
      } else { ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.beginPath(); ctx.arc(p.x, p.y, 1.4, 0, 6.283); ctx.fill(); }
    }
  }
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    mx = (e.clientX - r.left) / r.width - 0.5; my = (e.clientY - r.top) / r.height - 0.5;
    ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top;
  }, { passive: true });
  hero.addEventListener("pointerleave", () => { mx = my = 0; ptr.x = ptr.y = -999; });

  /* ---------- Marquesina (velocidad con el scroll) ---------- */
  const bandIn = $("#bandIn");
  let bandVis = false, bandAnims = [], lastRate = 1, lastSk = 0;

  /* ---------- Bucle maestro (solo lo continuo) ---------- */
  let lastY = window.scrollY, vel = 0, lastT = 1.2;
  function loop(t) {
    requestAnimationFrame(loop);
    if (document.hidden) return;
    const y = window.scrollY;
    vel = lerp(vel, y - lastY, 0.12); lastY = y;
    if (heroVis) {
      smx = lerp(smx, mx, 0.06); smy = lerp(smy, my, 0.06);
      heroTilt.style.setProperty("--ry", (smx * 12).toFixed(2) + "deg");
      heroTilt.style.setProperty("--rx", (smy * -5).toFixed(2) + "deg");
      const k = [8, 14, 22], s = [0.04, 0.07, 0.1];
      dunes.forEach((d, i) => { d.style.transform = `translate3d(${(-smx * k[i]).toFixed(1)}px,${(y * s[i]).toFixed(1)}px,0)`; });
      const tt = clamp(1.2 / (1 + Math.abs(vel) * 0.12), 0.3, 1.2);
      if (Math.abs(tt - lastT) > 0.04) { roadPlane.style.setProperty("--road-t", tt.toFixed(2) + "s"); lastT = tt; }
      if (!RM) drawCanvas(t);
    }
    if (bandVis && !RM) {
      const rate = 1 + Math.min(Math.abs(vel), 50) * 0.12;
      if (Math.abs(rate - lastRate) > 0.05) { bandAnims.forEach((a) => (a.playbackRate = rate)); lastRate = rate; }
      const sk = clamp(vel * 0.25, -8, 8);
      if (Math.abs(sk - lastSk) > 0.05) { bandIn.style.setProperty("--sk", sk.toFixed(2) + "deg"); lastSk = sk; }
    }
  }

  /* ---------- Carrusel de la palabra del hero ---------- */
  function initSlot() {
    const list = $(".slot__list");
    if (!list || RM) return;
    const first = list.firstElementChild.cloneNode(true);
    list.appendChild(first);
    let i = 0;
    setInterval(() => {
      if (document.hidden) return;
      i++;
      list.style.transition = "transform .7s cubic-bezier(.77,0,.18,1)";
      list.style.transform = `translateY(${-i * 1.4}em)`;
      if (i === list.children.length - 1) {
        setTimeout(() => { list.style.transition = "none"; list.style.transform = "translateY(0)"; i = 0; }, 760);
      }
    }, 2600);
  }

  /* ---------- Manifiesto ---------- */
  const manifest = $("#manifiesto"), mText = $("#manifestText");
  const words = [], pills = [], unders = [];
  (function splitManifest() {
    if (!mText) return;
    Array.from(mText.childNodes).forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((tok) => {
          if (!tok) return;
          if (/^\s+$/.test(tok)) frag.append(tok);
          else { const s = document.createElement("span"); s.className = "w"; s.textContent = tok; frag.append(s); words.push(s); }
        });
        n.replaceWith(frag);
      } else if (n.classList && (n.classList.contains("u") || n.classList.contains("u2"))) {
        const s = document.createElement("span"); s.className = "w"; s.textContent = n.textContent;
        n.textContent = ""; n.append(s); words.push(s);
        if (n.classList.contains("u")) unders.push(n);
      } else if (n.classList && n.classList.contains("pill")) pills.push({ el: n, idx: words.length - 1 });
    });
  })();
  function updManifest(vh) {
    if (!words.length) return;
    let p = 1;
    if (!RM) { const r = manifest.getBoundingClientRect(); p = clamp((vh * 0.85 - r.top) / (r.height * 0.85)); }
    const n = words.length;
    words.forEach((w, i) => {
      const t = clamp((p * (n + 5) - i) / 5);
      w.style.opacity = (0.14 + 0.86 * t).toFixed(3);
      w.style.color = `rgb(${Math.round(lerp(140, 14, t))},${Math.round(lerp(150, 22, t))},${Math.round(lerp(178, 51, t))})`;
    });
    pills.forEach((pl) => {
      const t = clamp((p * (n + 5) - pl.idx) / 5);
      pl.el.style.width = (4.2 * easeOut(t)).toFixed(3) + "em";
    });
    const u = clamp((p - 0.86) / 0.12);
    unders.forEach((el) => el.style.setProperty("--u", u.toFixed(3)));
  }

  /* ---------- Servicios ---------- */
  const svc = $("#servicios"), svcTrack = $("#svcTrack"), cards = $$(".card", svcTrack);
  const svcCount = $("#svcCount"), svcBar = $("#svcBar");
  let svcMode = "";
  cards.forEach((c) => {
    const g = document.createElement("span"); g.className = "card__glow"; g.setAttribute("aria-hidden", "true"); c.appendChild(g);
    if (!FINE) return;
    c.addEventListener("pointermove", (e) => {
      if (!isDesk()) return;
      const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      c.style.transform = `perspective(900px) rotateX(${((0.5 - py) * 16).toFixed(2)}deg) rotateY(${((px - 0.5) * 16).toFixed(2)}deg)`;
      c.style.setProperty("--mx", px * 100 + "%"); c.style.setProperty("--my", py * 100 + "%");
    });
    c.addEventListener("pointerleave", () => { if (isDesk()) c.style.transform = ""; });
  });
  function updSvc(vh) {
    const desk = isDesk() && !RM;
    const mode = desk ? "d" : "m";
    if (mode !== svcMode) {
      svcMode = mode;
      svcTrack.style.transform = "";
      cards.forEach((c) => { c.style.transform = ""; c.style.filter = ""; });
    }
    if (desk) {
      const p = secProg(svc);
      const maxX = Math.max(0, svcTrack.scrollWidth - window.innerWidth);
      svcTrack.style.transform = `translate3d(${(-p * maxX).toFixed(1)}px,0,0)`;
      if (svcBar) svcBar.style.transform = `scaleX(${p.toFixed(3)})`;
      if (svcCount) svcCount.textContent = String(clamp(Math.round(p * (cards.length - 1)) + 1, 1, cards.length)).padStart(2, "0") + "/08";
    } else if (!RM) {
      cards.forEach((c, i) => {
        if (i === cards.length - 1) return;
        const nx = cards[i + 1].getBoundingClientRect(), cr = c.getBoundingClientRect();
        const stick = 84 + i * 14;
        const d = clamp(1 - (nx.top - stick) / Math.max(1, cr.height));
        c.style.transform = d > 0.001 ? `scale(${(1 - 0.06 * d).toFixed(3)})` : "";
        c.style.filter = d > 0.001 ? `brightness(${(1 - 0.35 * d).toFixed(3)})` : "";
      });
    }
  }

  /* ---------- Imagen que se abre ---------- */
  const expand = $("#historia"), eMedia = $("#expandMedia"), eImg = $("#expandImg"), eCopy = $("#expandCopy");
  const chips = $$(".chip");
  function updExpand() {
    const p = secProg(expand);
    const o = easeOut(clamp(p / 0.7));
    const d = isDesk();
    const X = d ? 22 : 7, Y = d ? 20 : 22, R = d ? 32 : 24;
    eMedia.style.setProperty("--x", (X * (1 - o)).toFixed(2) + "%");
    eMedia.style.setProperty("--y", (Y * (1 - o)).toFixed(2) + "%");
    eMedia.style.setProperty("--r", (R * (1 - o)).toFixed(1) + "px");
    eMedia.style.setProperty("--s", (1.25 - 0.25 * o).toFixed(3));
    eCopy.style.setProperty("--t", clamp((p - 0.55) / 0.2).toFixed(3));
    eCopy.style.setProperty("--c", clamp((p - 0.8) / 0.12).toFixed(3));
    const ct = clamp((p - 0.4) / 0.2).toFixed(3);
    chips.forEach((c) => {
      c.style.setProperty("--t", ct);
      c.style.setProperty("--py", ((p - 0.5) * Number(c.dataset.par) * 160).toFixed(1) + "px");
    });
  }

  /* ---------- Radar de cobertura ---------- */
  const radar = $("#radarScroll"), rps = [$("#rp0"), $("#rp1"), $("#rp2")], rTruck = $("#radarTruck");
  const chaps = $$(".chap", $("#radarChapters"));
  let rLens = [];
  function updRadar() {
    if (!rLens.length) rLens = rps.map((p) => { try { return p.getTotalLength(); } catch (e) { return 0; } });
    const p = secProg(radar);
    const ds = [clamp(p / 0.22), clamp((p - 0.3) / 0.25), clamp((p - 0.62) / 0.25)];
    rps.forEach((el, i) => el.style.setProperty("stroke-dashoffset", String((100 * (1 - ds[i])).toFixed(2))));
    const act = p < 0.3 ? 0 : p < 0.6 ? 1 : 2;
    chaps.forEach((c, i) => c.classList.toggle("is-active", i === act));
    const f = ds[act];
    if (f > 0 && rLens[act]) {
      const pt = rps[act].getPointAtLength(f * rLens[act]);
      rTruck.setAttribute("transform", `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
      rTruck.style.opacity = 1;
    } else rTruck.style.opacity = 0;
  }

  /* ---------- Flota ---------- */
  const fleet = $("#flota"), fOutline = $("#fleetOutline");
  function updFleet(vh) {
    const r = fleet.getBoundingClientRect();
    const p = RM ? 1 : clamp((vh - r.top) / (vh + r.height));
    fOutline.style.strokeDashoffset = (1 - clamp(p * 1.7)).toFixed(3);
  }
  const fTilt = $("#fleetTilt");
  if (fTilt && FINE) {
    fTilt.addEventListener("pointermove", (e) => {
      const r = fTilt.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      fTilt.style.setProperty("--ry", ((px - 0.5) * 14).toFixed(2) + "deg");
      fTilt.style.setProperty("--rx", ((0.5 - py) * 14).toFixed(2) + "deg");
      fTilt.style.setProperty("--mx", px * 100 + "%"); fTilt.style.setProperty("--my", py * 100 + "%");
    });
    fTilt.addEventListener("pointerleave", () => { fTilt.style.setProperty("--ry", "0deg"); fTilt.style.setProperty("--rx", "0deg"); });
  }

  /* ---------- Mini-bodegas ---------- */
  const doorsEl = $("#doors"), doors = $$(".door", doorsEl), storeImg = $("#storeImg");
  let doorsOpen = false;
  function startDoorLoop() {
    if (RM) return;
    setInterval(() => {
      if (document.hidden) return;
      const r = doorsEl.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      const d = doors[Math.floor(Math.random() * doors.length)];
      d.classList.add("is-flip"); d.classList.remove("is-open");
      setTimeout(() => d.classList.add("is-open"), 1000);
    }, 2500);
  }
  function updStore(vh) {
    const r = doorsEl.getBoundingClientRect();
    if (!doorsOpen && (RM || r.top < vh * 0.78) && r.bottom > 0) {
      doorsOpen = true;
      doors.forEach((d) => d.classList.add("is-open"));
      setTimeout(startDoorLoop, 2400);
    }
    const f = storeImg.parentElement.getBoundingClientRect();
    const p = clamp((vh - f.top) / (vh + f.height));
    storeImg.style.transform = RM ? "" : `translate3d(0,${(-p * f.height * 0.15).toFixed(1)}px,0)`;
  }

  /* ---------- Proceso ---------- */
  const steps = $("#steps"), stepEls = $$(".step", steps), routeFill = $("#routeFill"), routeTruck = $("#routeTruck");
  function updProcess(vh) {
    const r = steps.getBoundingClientRect();
    const p = RM ? 1 : clamp((vh * 0.62 - r.top) / r.height);
    routeFill.style.strokeDashoffset = (1 - p).toFixed(3);
    routeTruck.style.top = (p * 100).toFixed(2) + "%";
    stepEls.forEach((s) => {
      const sr = s.getBoundingClientRect();
      s.classList.toggle("is-on", RM || sr.top + 44 < vh * 0.62);
    });
  }

  /* ---------- Chat del bento ---------- */
  async function chatLoop() {
    const me = $("#chatMe"), them = $("#chatThem");
    if (!me || !them) return;
    const A = "Hola, quiero mover mi casa a E.U.A.", B = "¡Claro! Cuéntanos origen y destino";
    if (RM) { me.textContent = A; them.textContent = B; return; }
    const type = async (el, txt) => { el.textContent = ""; for (const ch of txt) { el.textContent += ch; await sleep(42); } };
    for (;;) {
      me.textContent = ""; them.textContent = "";
      await sleep(600);
      await type(me, A); await sleep(500);
      await type(them, B); await sleep(3000);
    }
  }

  /* ---------- Sede ---------- */
  const sedeImg = $("#sedeImg"), sedeEl = $("#sedeImgEl");
  function updSede(vh) {
    if (RM) return;
    const r = sedeImg.getBoundingClientRect();
    const p = clamp((vh - r.top) / (vh + r.height));
    if (isDesk()) sedeEl.style.transform = `translate3d(0,${((0.5 - p) * r.height * 0.18).toFixed(1)}px,0)`;
    else sedeEl.style.transform = `translate3d(${(-p * r.width * 1.3).toFixed(1)}px,0,0)`;
  }

  /* ---------- FAQ ---------- */
  $$(".qa").forEach((qa) => {
    const b = $(".qa__q", qa);
    b.addEventListener("click", () => {
      const open = !qa.classList.contains("is-open");
      $$(".qa.is-open").forEach((o) => { o.classList.remove("is-open"); $(".qa__q", o).setAttribute("aria-expanded", "false"); });
      if (open) { qa.classList.add("is-open"); b.setAttribute("aria-expanded", "true"); }
    });
  });

  /* ---------- Formulario → WhatsApp ---------- */
  const form = $("#quoteForm"), msg = $("#formMsg");
  const fmtDate = (v) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v.split("-").reverse().join("/") : v);
  if (form) {
    $("#f-servicio").addEventListener("change", (e) => e.target.closest(".field").classList.remove("has-err"));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const g = (id) => form.elements[id].value.trim();
      const nombre = g("nombre"), tel = g("tel"), servicio = g("servicio");
      let ok = true;
      const setErr = (id, txt) => {
        const el = $("#e-" + id); const fld = el.closest(".field");
        el.textContent = txt; fld.classList.toggle("has-err", !!txt);
        if (txt) ok = false;
      };
      setErr("nombre", nombre.length < 2 ? "Escribe tu nombre para saber con quién hablamos." : "");
      setErr("servicio", !servicio ? "Elige el servicio que necesitas." : "");
      const digits = tel.replace(/\D/g, "");
      setErr("tel", tel && (digits.length < 10 || digits.length > 13) ? "Revisa tu teléfono (10 dígitos)." : "");
      if (!ok) { msg.textContent = "Faltan un par de datos para continuar."; const bad = $(".has-err input,.has-err select", form); if (bad) bad.focus(); return; }
      if (!WHATSAPP) { msg.textContent = "Por ahora llámanos al 686 554 2700."; return; }
      const parts = ["Hola, soy " + nombre + ". Quiero cotizar: " + servicio + "."];
      if (g("origen")) parts.push("Origen: " + g("origen") + ".");
      if (g("destino")) parts.push("Destino: " + g("destino") + ".");
      if (g("fecha")) parts.push("Fecha estimada: " + fmtDate(g("fecha")) + ".");
      if (g("detalles")) parts.push("Detalles: " + g("detalles") + ".");
      if (tel) parts.push("Mi teléfono: " + tel + ".");
      const url = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(parts.join(" "));
      msg.textContent = "Abriendo WhatsApp…";
      const a = document.createElement("a"); a.href = url; a.target = "_blank"; a.rel = "noopener";
      document.body.appendChild(a); a.click(); a.remove();
    });
    $$("input,textarea", form).forEach((i) => i.addEventListener("input", () => { const f = i.closest(".field"); if (f) f.classList.remove("has-err"); const er = $(".err", f); if (er) er.textContent = ""; }));
  }

  /* ---------- Contacto: texto y camión ---------- */
  const contact = $("#contacto"), contactBig = $("#contactBig"), roadway = $("#roadway"), roadTruck = $("#roadTruck");
  function updContact(vh) {
    if (RM) return;
    const cr = contact.getBoundingClientRect();
    const p = clamp((vh - cr.top) / (cr.height + vh));
    contactBig.style.setProperty("--bx", (-p * window.innerWidth * 0.9).toFixed(1) + "px");
    const r = roadway.getBoundingClientRect();
    const q = clamp((vh - r.top) / (vh * 0.55));
    const tw = roadTruck.offsetWidth || 300;
    roadTruck.style.transform = `translate3d(${(-tw + q * (r.width + tw * 1.05)).toFixed(1)}px,0,0)`;
  }

  /* ---------- Puntos de navegación ---------- */
  const secs = $$("main section[id]"), dotEls = $$("[data-dot]");
  function updDots(vh) {
    let cur = secs[0].id;
    secs.forEach((s) => { if (s.getBoundingClientRect().top < vh * 0.4) cur = s.id; });
    dotEls.forEach((d) => d.classList.toggle("is-active", d.dataset.dot === cur));
  }

  /* ---------- Actualización principal ---------- */
  const progBar = $("#progBar"), progTruck = $("#progTruck");
  let ticking = false;
  function update() {
    ticking = false;
    const vh = window.innerHeight, y = window.scrollY;
    const max = root.scrollHeight - vh, p = max > 0 ? clamp(y / max) : 0;
    progBar.style.transform = `scaleX(${p.toFixed(4)})`;
    progTruck.style.left = (p * 100).toFixed(2) + "%";
    header.classList.toggle("is-scrolled", y > 40);
    // hero (parallax de salida)
    if (!RM) {
      const hh = hero.offsetHeight, hp = clamp(y / hh);
      if (hp < 1) {
        heroText.style.transform = `translate3d(0,${(y * 0.5).toFixed(1)}px,0)`;
        heroText.style.opacity = (1 - hp * 1.1).toFixed(3);
        heroRig.style.transform = `translate3d(${(hp * 90).toFixed(1)}px,0,0) scale(${(1 + 0.15 * hp).toFixed(3)})`;
      }
    }
    geoReveal();
    updManifest(vh); updSvc(vh); updExpand(); updRadar(); updFleet(vh); updStore(vh); updProcess(vh); updSede(vh); updContact(vh); updDots(vh);
  }
  const schedule = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", () => { sizeCanvas(); rLens = []; schedule(); });

  /* ---------- Visibilidad de hero y cinta ---------- */
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((es) => es.forEach((e) => (heroVis = e.isIntersecting))).observe(hero);
    new IntersectionObserver((es) => es.forEach((e) => (bandVis = e.isIntersecting))).observe($(".band"));
  }

  /* ---------- WhatsApp flotante: etiqueta ---------- */
  function waLabel() {
    const wa = $("#waFloat");
    if (!WHATSAPP || !wa || RM) return;
    setTimeout(() => { wa.classList.add("show-label"); setTimeout(() => wa.classList.remove("show-label"), 4000); }, 5000);
  }

  /* ---------- Inicio ---------- */
  setupWA();
  injectTrucks();
  initLoader();
  sizeCanvas();
  if (RM) drawCanvas(0);
  initSlot();
  chatLoop();
  waLabel();
  bandAnims = $$(".marq__track").flatMap((t) => (t.getAnimations ? t.getAnimations() : []));
  update();
  requestAnimationFrame(loop);
  window.addEventListener("load", () => {
    bandAnims = $$(".marq__track").flatMap((t) => (t.getAnimations ? t.getAnimations() : []));
    sizeCanvas(); schedule();
    setTimeout(() => { geoReveal(); schedule(); }, 2000);
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { sizeCanvas(); schedule(); });
  setTimeout(() => { geoReveal(); schedule(); }, 2000);
})();
