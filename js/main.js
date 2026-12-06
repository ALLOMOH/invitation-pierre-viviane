/* Pierre & Viviane · Invitation au mariage coutumier */
(() => {
  "use strict";

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const intro = $("#intro");
  const envelope = $("#envelope");
  const invite = $("#invite");
  const heartsBox = $("#hearts");
  const music = $("#music");
  const musicBtn = $("#musicBtn");
  const toastEl = $("#toast");

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  /* ---------- Fleurs dessinées au trait ---------- */
  // Petit générateur pseudo-aléatoire, pour que chaque bouquet soit identique à chaque visite
  function rng(seed) {
    let s = seed;
    return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  }
  const bez = (p0, p1, p2, p3, t) => {
    const u = 1 - t;
    return [
      u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
    ];
  };
  function leaf(x, y, ang, len, delay) {
    const w = len * 0.36;
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)})">
      <path class="draw" style="--len:${Math.round(len * 2.6)};--dd:${delay.toFixed(2)}s" d="M0 0 Q${len * 0.45} ${-w} ${len} 0 Q${len * 0.45} ${w} 0 0Z" fill="currentColor" fill-opacity=".10" stroke="currentColor" stroke-width="1.3"/>
      <path class="draw" style="--len:${Math.round(len)};--dd:${(delay + 0.2).toFixed(2)}s" d="M2 0 L${len * 0.82} 0" stroke="currentColor" stroke-width=".8" fill="none"/>
    </g>`;
  }
  function flower(x, y, r, delay, rot) {
    let petals = "";
    for (let i = 0; i < 6; i++) {
      petals += `<path d="M0 0 C${r * 0.35} ${-r * 0.55} ${r * 0.95} ${-r * 0.5} ${r} 0 C${r * 0.95} ${r * 0.5} ${r * 0.35} ${r * 0.55} 0 0Z" transform="rotate(${i * 60 + rot})"/>`;
    }
    return `<g class="bloom" style="--dd:${delay.toFixed(2)}s" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">
      <g fill="#e7a07a" fill-opacity=".22" stroke="currentColor" stroke-width="1.3">${petals}</g>
      <circle r="${(r * 0.3).toFixed(1)}" fill="#f6efe6" stroke="currentColor" stroke-width="1.3"/>
      <path d="M${-r * 0.12} 0 a${r * 0.12} ${r * 0.12} 0 1 1 ${r * 0.18} ${r * 0.06}" fill="none" stroke="currentColor" stroke-width="1"/>
    </g>`;
  }
  function floralSVG(small, seed) {
    const rand = rng(seed);
    const S = 200;
    // tige principale qui part de l'angle et descend en diagonale
    const p0 = [-6, 18], p1 = [60, -4], p2 = [100, 70], p3 = small ? [150, 120] : [176, 160];
    const p = (t) => bez(p0, p1, p2, p3, t);
    const stem = `M${p0} C${p1} ${p2} ${p3}`;
    let out = `<path class="draw" style="--len:330" d="${stem}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`;
    // tige secondaire
    const q0 = p(0.3), q3 = [q0[0] + 18, q0[1] + 92];
    out += `<path class="draw" style="--len:140;--dd:.5s" d="M${q0} C${q0[0] + 30} ${q0[1] + 20} ${q3[0] - 20} ${q3[1] - 40} ${q3}" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>`;
    const n = small ? 6 : 10;
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1.2);
      const a = p(t), b = p(Math.min(1, t + 0.01));
      const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
      const side = i % 2 ? -1 : 1;
      out += leaf(a[0], a[1], ang + side * (38 + rand() * 16), (small ? 15 : 20) + rand() * 10, 0.4 + t * 1.4);
    }
    for (let i = 1; i <= 3; i++) {
      const t = i / 4;
      const a = [q0[0] + 18 * t + 8 * Math.sin(t * 3), q0[1] + 92 * t];
      out += leaf(a[0], a[1], 90 + (i % 2 ? -1 : 1) * 50, 14 + rand() * 6, 0.9 + t);
    }
    out += flower(p3[0], p3[1], small ? 15 : 21, 1.6, 10);
    out += flower(q3[0], q3[1], small ? 11 : 15, 1.9, 35);
    if (!small) {
      const m = p(0.55);
      out += flower(m[0] + 22, m[1] - 20, 11, 1.4, 0);
      out += `<g fill="currentColor" fill-opacity=".55"><circle cx="${p3[0] + 24}" cy="${p3[1] - 18}" r="2.2"/><circle cx="${p3[0] + 14}" cy="${p3[1] + 22}" r="1.8"/><circle cx="${q3[0] + 20}" cy="${q3[1] + 6}" r="1.6"/></g>`;
    }
    return `<svg viewBox="0 0 ${S} ${S}" fill="none" aria-hidden="true">${out}</svg>`;
  }
  $$("[data-floral]").forEach((el, i) => {
    el.innerHTML = floralSVG(el.dataset.floral === "small", 7 + i * 13);
  });

  /* ---------- Cœurs qui montent ---------- */
  const COLORS = ["#b4532a", "#c7666b", "#e3964e", "#c9a24a", "#d98a7e", "#c8743a"];
  let heartCount = 0;
  function spawnHeart(opts = {}) {
    if (heartCount > 46) return;
    const size = opts.size || 10 + Math.random() * 20;
    const h = document.createElement("div");
    h.className = "heart" + (Math.random() < 0.28 ? " heart--line" : "");
    const color = COLORS[(Math.random() * COLORS.length) | 0];
    h.style.cssText = `width:${size}px;height:${size}px;left:${opts.x != null ? opts.x : Math.random() * 100 + "%"};color:${color};fill:${color}`;
    if (opts.y != null) h.style.bottom = "auto", h.style.top = opts.y + "px";
    h.innerHTML = `<div class="heart__sway" style="--sway:${(2.4 + Math.random() * 2).toFixed(2)}s;--amp:${(8 + Math.random() * 18).toFixed(0)}px"><svg viewBox="0 0 24 24"><use href="#heart"/></svg></div>`;
    heartsBox.appendChild(h);
    heartCount++;
    const rise = opts.rise || window.innerHeight + 80;
    const op = opts.opacity || (0.35 + Math.random() * 0.5);
    const dur = opts.dur || 7000 + Math.random() * 6000;
    const drift = (Math.random() - 0.5) * 120;
    const anim = h.animate(
      [
        { transform: "translate(0,0) scale(.4)", opacity: 0 },
        { transform: `translate(${drift * 0.2}px,${-rise * 0.12}px) scale(1)`, opacity: op, offset: 0.12 },
        { transform: `translate(${drift * 0.8}px,${-rise * 0.85}px) scale(1)`, opacity: op * 0.8, offset: 0.85 },
        { transform: `translate(${drift}px,${-rise}px) scale(.9)`, opacity: 0 },
      ],
      { duration: dur, easing: "linear", fill: "forwards" }
    );
    anim.onfinish = () => { h.remove(); heartCount--; };
  }
  function burstHearts(cx, cy) {
    for (let i = 0; i < 26; i++) {
      setTimeout(() => {
        spawnHeart({
          x: cx + (Math.random() - 0.5) * 160 + "px",
          y: cy + (Math.random() - 0.5) * 40,
          size: 12 + Math.random() * 22,
          rise: cy + 120,
          dur: 3200 + Math.random() * 2600,
          opacity: 0.75 + Math.random() * 0.25,
        });
      }, i * 45);
    }
  }
  let ambientTimer = 0;
  function ambient(every) {
    clearInterval(ambientTimer);
    if (reduceMotion) return;
    ambientTimer = setInterval(() => { if (!document.hidden) spawnHeart(); }, every);
  }
  if (!reduceMotion) {
    for (let i = 0; i < 6; i++) setTimeout(spawnHeart, i * 300);
    ambient(650);
  }

  /* ---------- Apparitions au défilement ---------- */
  let revealIO = null;
  function startReveal() {
    const groups = new Map();
    $$(".r").forEach((el) => {
      const parent = el.closest("section") || document.body;
      const list = groups.get(parent) || [];
      el.style.setProperty("--d", `${Math.min(list.length * 0.12, 0.72)}s`);
      list.push(el);
      groups.set(parent, list);
    });
    if (!("IntersectionObserver" in window)) { $$(".r").forEach((el) => el.classList.add("is-in")); return; }
    revealIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("is-in"); revealIO.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    $$(".r").forEach((el) => revealIO.observe(el));
  }

  /* ---------- Ouverture de l'enveloppe ---------- */
  function showInvite(targetId) {
    invite.hidden = false;
    document.body.classList.remove("is-locked");
    document.body.classList.add("is-reading");
    ambient(1300);
    startReveal();
    const target = targetId && document.getElementById(targetId);
    window.scrollTo(0, target ? target.offsetTop - 20 : 0);
  }

  let opened = false;
  envelope.addEventListener("click", () => {
    if (opened) return;
    opened = true;
    envelope.classList.add("is-open");
    intro.classList.add("is-opening");
    playMusic();
    if (!reduceMotion) {
      const seal = $(".envelope__seal").getBoundingClientRect();
      burstHearts(seal.left + seal.width / 2, seal.top + seal.height / 2);
    }
    setTimeout(() => {
      intro.classList.add("is-leaving");
      showInvite(null);
      setTimeout(() => (intro.hidden = true), 1000);
    }, reduceMotion ? 300 : 2100);
  });

  // Lien direct (#jour, #lieu…) : on saute l'enveloppe
  const hashId = location.hash.slice(1);
  if (hashId && document.getElementById(hashId) && invite.contains(document.getElementById(hashId))) {
    opened = true;
    intro.hidden = true;
    showInvite(hashId);
  }

  /* ---------- Compte à rebours ---------- */
  const jour = $("#jour");
  const target = new Date(jour.dataset.date).getTime();
  const cdEls = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
  const pad = (n) => String(n).padStart(2, "0");
  function tickCountdown() {
    const diff = target - Date.now();
    if (diff <= 0) {
      $("#countdown").hidden = true;
      const done = $("#countdownDone");
      const sameDay = new Date().toDateString() === new Date(target).toDateString();
      done.textContent = sameDay ? "C'est aujourd'hui ! Nous avons hâte de vous retrouver." : "Ce jour de joie a été célébré. Merci à tous pour votre présence et votre affection.";
      done.hidden = false;
      $("#calBtn").hidden = !sameDay;
      return false;
    }
    const s = Math.floor(diff / 1000);
    const vals = { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
    for (const k in vals) {
      const txt = k === "d" ? String(vals[k]) : pad(vals[k]);
      if (cdEls[k].textContent !== txt) {
        cdEls[k].textContent = txt;
        if (!reduceMotion) { cdEls[k].classList.remove("tick"); void cdEls[k].offsetWidth; cdEls[k].classList.add("tick"); }
      }
    }
    return true;
  }
  if (tickCountdown()) {
    const t = setInterval(() => { if (!tickCountdown()) clearInterval(t); }, 1000);
  }

  /* ---------- Ajouter à l'agenda (.ics) ---------- */
  $("#calBtn").addEventListener("click", () => {
    const start = new Date(target);
    const end = new Date(target + 6 * 3600 * 1000);
    const f = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Pierre et Viviane//Invitation//FR", "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:mariage-pierre-viviane-20250830@invitation`,
      `DTSTAMP:${f(new Date())}`,
      `DTSTART:${f(start)}`,
      `DTEND:${f(end)}`,
      "SUMMARY:Mariage coutumier de Pierre & Viviane",
      "LOCATION:Abobo\\, ICMA (à l'escalier)\\, Abidjan",
      `DESCRIPTION:Invitation : ${location.href.split("#")[0]}`,
      "END:VEVENT", "END:VCALENDAR",
    ].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    a.download = "mariage-pierre-viviane.ics";
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  });

  /* ---------- Partage ---------- */
  let toastTimer = 0;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 2600);
  }
  async function share() {
    const data = {
      title: "Pierre & Viviane · Mariage coutumier",
      text: "Pierre & Viviane vous invitent à leur mariage coutumier, samedi 30 août 2025 à 12h30, Abobo, ICMA.",
      url: location.href.split("#")[0],
    };
    if (navigator.share) {
      try { await navigator.share(data); } catch (_) { /* partage annulé */ }
      return;
    }
    try { await navigator.clipboard.writeText(data.url); toast("Lien de l'invitation copié"); }
    catch (_) { toast(data.url); }
  }
  $("#shareBtn").addEventListener("click", share);
  $("#shareBtn2").addEventListener("click", share);

  $("#toTop").addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));

  /* ---------- Musique de fond ---------- */
  const MUSIC_VOL = 0.5;
  let musicReady = false;
  let fadeRaf = 0;
  if (music.dataset.src) {
    music.src = music.dataset.src;
    musicReady = true;
    musicBtn.hidden = false;
    music.addEventListener("error", () => { musicReady = false; musicBtn.hidden = true; });
  }
  function fadeTo(to, ms, done) {
    cancelAnimationFrame(fadeRaf);
    const from = music.volume, t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / ms);
      music.volume = from + (to - from) * k;
      if (k < 1) fadeRaf = requestAnimationFrame(step);
      else if (done) done();
    };
    fadeRaf = requestAnimationFrame(step);
  }
  function setMusicState(on) {
    musicBtn.classList.toggle("is-on", on);
    musicBtn.setAttribute("aria-pressed", on ? "true" : "false");
    const label = on ? "Couper la musique" : "Écouter la musique";
    musicBtn.setAttribute("aria-label", label);
    musicBtn.title = label;
  }
  setMusicState(false);
  function playMusic() {
    if (!musicReady || !music.paused) return;
    music.volume = 0;
    music.play().then(() => { setMusicState(true); fadeTo(MUSIC_VOL, 2000); }).catch(() => {});
  }
  function stopMusic() {
    setMusicState(false);
    fadeTo(0, 500, () => music.pause());
  }
  musicBtn.addEventListener("click", () => {
    musicBtn.dataset.touched = "1";
    if (musicBtn.classList.contains("is-on")) stopMusic(); else playMusic();
  });
  // Arrivée par un lien direct : la musique démarre au premier geste du visiteur
  if (intro.hidden && musicReady) {
    const first = (e) => {
      if (e.target.closest && e.target.closest("#musicBtn")) return;
      if (!musicBtn.dataset.touched) playMusic();
    };
    ["pointerdown", "keydown"].forEach((ev) => document.addEventListener(ev, first, { once: true, capture: true }));
  }
})();
