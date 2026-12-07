/* Lógica principal: loader → tickets → main, secciones, quiz, ticket descargable y easter egg. */
import '@fontsource-variable/cinzel';
import '@fontsource/rajdhani/latin-500.css';
import '@fontsource/rajdhani/latin-600.css';
import '@fontsource/rajdhani/latin-700.css';
import '@fontsource/barlow/latin-400.css';
import '@fontsource/barlow/latin-500.css';
import '@fontsource/barlow/latin-600.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DOOM as D } from './data.js';
import { DoomAudio } from './audio.js';
import { initTicket, barcodeSVG } from './ticket.js';
import { initMotes } from './motes.js';

// Imágenes con hash (cache-busting) resueltas por Vite
const IMG = Object.fromEntries(Object.entries(import.meta.glob('./assets/img/*.webp', { eager: true, query: '?url', import: 'default' }))
  .map(([k, v]) => [k.split('/').pop().replace('.webp', ''), v]));

// Three.js (la parte más pesada) se descarga en paralelo mientras corre el loader
let DoomScene = null;
const sceneReady = import('./scene.js').then(m => (DoomScene = m.DoomScene)).catch(e => console.warn('No se pudo cargar la escena 3D', e));

{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const INVITE = (() => {
    const q = new URLSearchParams(location.search);
    if (!q.has('invita') && !q.has('para')) return null;
    const clean = v => (v || '').replace(/[<>]/g, '').trim().slice(0, 22);
    return { from: clean(q.get('invita')), to: clean(q.get('para')), side: q.get('bando') || '' };
  })();
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- Imágenes reales por bando ---------- */
  const SIDE_IMG = { doom: IMG['tk-doom'], vengadores: IMG['tk-vengadores'], xmen: IMG['tk-xmen'], fantasticos: IMG['tk-fantasticos'] };
  const imgCache = {};
  const loadImg = src => imgCache[src] || (imgCache[src] = new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; }));

  // Vitral gótico procedural
  function glassSVG(color, w = 200, h = 300) {
    let p = '', panes = '';
    const cols = 4, cw = w / cols;
    for (let i = 0; i < cols; i++) {
      const x = i * cw + 6, ww = cw - 12, top = 40 + (i % 2) * 20;
      p += `M${x} ${h}V${top + 30}Q${x} ${top} ${x + ww / 2} ${top - 18}Q${x + ww} ${top} ${x + ww} ${top + 30}V${h}`;
      for (let y = top + 50; y < h; y += 46) p += `M${x} ${y}H${x + ww}`;
      p += `M${x + ww / 2} ${top - 18}V${h}`;
      panes += `<path d="M${x} ${h}V${top + 30}Q${x} ${top} ${x + ww / 2} ${top - 18}Q${x + ww} ${top} ${x + ww} ${top + 30}V${h}Z" fill="${color}" opacity="${.18 + (i % 3) * .1}"/>`;
    }
    p += `M0 ${h * .55}Q${w / 2} ${h * .4} ${w} ${h * .55}`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice">${panes}<path d="${p}" fill="none" stroke="#000" stroke-width="3" opacity=".8"/></svg>`;
  }
  document.body.style.setProperty('--glass', `url("data:image/svg+xml,${encodeURIComponent(glassSVG('#3ddc84'))}")`);

  /* ---------- Cursor personalizado con estela ---------- */
  const cursor = $('.cursor'), dot = $('.cursor__dot'), ring = $('.cursor__ring');
  const trail = $('#trail'), tg = trail.getContext('2d');
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, parts = [], accRGB = '61,220,132';
  function sizeTrail() { trail.width = innerWidth * devicePixelRatio; trail.height = innerHeight * devicePixelRatio; tg.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); }
  if (fine) {
    document.body.classList.add('has-cursor'); sizeTrail(); addEventListener('resize', sizeTrail);
    addEventListener('pointermove', e => {
      mx = e.clientX; my = e.clientY;
      if (!reduce) for (let i = 0; i < 2; i++) parts.push({ x: mx, y: my, vx: (Math.random() - .5) * .8, vy: -Math.random() * 1.2 - .2, l: 1, r: Math.random() * 2.2 + .8 });
    });
    document.addEventListener('pointerover', e => cursor.classList.toggle('is-hover', !!e.target.closest('a,button,.ticket,.card,input,label,.holo,.tkmodal__holo')));
    document.addEventListener('pointerover', e => cursor.classList.toggle('is-holo', !!e.target.closest('.btn--holo')));
    // el brillo del botón holográfico sigue al puntero
    document.querySelectorAll('.btn--holo').forEach(b => b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      b.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    }));
    (function tick() {
      rx += (mx - rx) * .18; ry += (my - ry) * .18;
      dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`;
      ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
      tg.clearRect(0, 0, innerWidth, innerHeight);
      parts = parts.filter(p => (p.l -= .025) > 0);
      for (const p of parts) {
        p.x += p.vx; p.y += p.vy;
        tg.beginPath(); tg.arc(p.x, p.y, p.r * p.l, 0, 6.283);
        tg.fillStyle = `rgba(${accRGB},${p.l * .7})`; tg.fill();
      }
      requestAnimationFrame(tick);
    })();
  }

  /* ---------- Transición glitch ---------- */
  const glitchEl = $('.glitch'), slices = $('.glitch__slices'), flash = $('.glitch__flash');
  slices.innerHTML = Array.from({ length: 14 }, () => '<i></i>').join('');
  function glitch(mid, strong = false) {
    if (reduce) { mid && mid(); return Promise.resolve(); }
    $$('i', slices).forEach(s => { s.style.top = Math.random() * 100 + '%'; s.style.height = (Math.random() * 6 + .5) + '%'; });
    const tl = gsap.timeline();
    tl.set(glitchEl, { visibility: 'visible' })
      .to($$('i', slices), { opacity: () => Math.random() * .7 + .2, x: () => (Math.random() - .5) * 120, duration: .06, stagger: { each: .01, repeat: 3, yoyo: true } })
      .to(flash, { opacity: strong ? 1 : .55, duration: .12 }, '-=.1')
      .add(() => mid && mid())
      .to(flash, { opacity: 0, duration: strong ? .9 : .4, ease: 'power2.out' })
      .to($$('i', slices), { opacity: 0, x: 0, duration: .1 }, '<')
      .set(glitchEl, { visibility: 'hidden' });
    return tl.then();
  }

  /* ---------- Bando / tema ---------- */
  let side = store.get('doom-side', 'doom'), ticketApi = null;
  function setSide(s, fromUser) {
    if (!D.sides[s]) s = 'doom';
    side = s; document.body.dataset.side = s; store.set('doom-side', s);
    const c = D.sides[s];
    accRGB = getComputedStyle(document.body).getPropertyValue('--accRGB').trim() || accRGB;
    document.body.style.setProperty('--glass', `url("data:image/svg+xml,${encodeURIComponent(glassSVG(c.color))}")`);
    DoomScene?.setAccent(c.color, c.deep);
    $$('.side').forEach(b => b.setAttribute('aria-checked', b.dataset.side === s));
    ticketApi?.redraw();
    if (fromUser) DoomScene?.burst();
  }

  /* ---------- 1. Loader ---------- */
  const soundPre = $('#soundPre');
  const syncSoundUI = () => {
    soundPre.setAttribute('aria-pressed', DoomAudio.enabled); soundPre.textContent = DoomAudio.enabled ? 'Sonido activado' : 'Sonido desactivado';
    $('#mute').setAttribute('aria-pressed', !DoomAudio.enabled); $('#mute').setAttribute('aria-label', DoomAudio.enabled ? 'Silenciar sonido' : 'Activar sonido');
  };
  soundPre.addEventListener('click', () => { DoomAudio.set(!DoomAudio.enabled); syncSoundUI(); });
  $('#mute').addEventListener('click', () => { DoomAudio.set(!DoomAudio.enabled); syncSoundUI(); });
  syncSoundUI();

  const msgs = ['Abriendo el portal a Latveria…', 'Calibrando el multiverso…', 'Forjando la armadura…', 'Doom se acerca…'];
  const prog = { v: 0 };
  const fontsReady = (document.fonts ? document.fonts.ready : Promise.resolve());
  setSide(side);
  sceneReady.then(() => {
    try { DoomScene.init($('#scene')); DoomScene.setAccent(D.sides[side].color, D.sides[side].deep); }
    catch (e) { DoomScene = null; console.warn('WebGL no disponible', e); $('#scene').style.background = 'radial-gradient(circle at 70% 45%,#0f3d22,#020302 70%)'; }
  });

  const loadTl = gsap.timeline({ paused: true })
    .to(prog, { v: 100, duration: reduce ? .3 : 3.2, ease: 'power2.inOut', onUpdate() {
      const v = Math.round(prog.v);
      $('#loaderNum').textContent = v;
      $('#loaderFill').style.clipPath = `inset(${100 - prog.v}% 0 0 0)`;
      $('#loaderEdge').style.bottom = prog.v + '%';
      $('#loaderBar').style.width = v + '%';
      $('#loaderTxt').textContent = msgs[Math.min(3, v / 26 | 0)];
    } });
  Promise.all([fontsReady, $('#loaderFill').decode?.().catch(() => {})]).then(() => loadTl.play()).then(() => sceneReady).then(showTickets);

  /* ---------- 2. Tickets ---------- */
  const order = ['vengadores', 'xmen', 'doom', 'fantasticos'];
  $('#ticketRow').innerHTML = order.map((s, i) => {
    const c = D.sides[s];
    return `<button class="ticket" type="button" data-side="${s}" style="--tk:${c.color};--tk2:${c.deep}" aria-label="Entrar con el ticket de ${c.name}">
      <span class="ticket__body">
        <span class="ticket__art"><img src="${SIDE_IMG[s]}" alt="" loading="eager"><span class="ticket__glow"></span>
          <span class="ticket__name">${c.name}</span></span>
        <span class="ticket__stub"><b>AVENGERS · DOOMSDAY</b><small><span>17.12.26</span><span>SALA ${i + 3}</span><span>${c.short}</span></small><span class="ticket__bar">${barcodeSVG(`DD26-${c.short}`)}</span></span>
      </span><span class="ticket__shine"></span></button>`;
  }).join('');

  /* ---------- Invitación por link: ?invita=Jimmy&para=Caroly&bando=xmen ---------- */
  if (INVITE) {
    const inv = INVITE, s = D.sides[inv.side];
    $('#ticketsKicker').textContent = inv.from ? `Invitación de ${inv.from}` : 'Invitación especial';
    $('#ticketsTitle').textContent = 'Doom te invita al estreno';
    $('#ticketsSub').textContent = `${inv.from || 'Alguien'} te guardó un asiento${inv.to ? ', ' + inv.to : ''}. ${s ? `Va del lado de ${s.name}. ` : ''}Elige tu bando y crea tu propio ticket.`;
    const t = s && $(`.ticket[data-side="${inv.side}"]`);
    if (t) { t.classList.add('is-invited'); t.insertAdjacentHTML('beforeend', `<span class="ticket__flag"></span>`); t.querySelector('.ticket__flag').textContent = `Bando de ${inv.from || 'tu anfitrión'}`; }
    if (inv.to && !store.get('doom-name', '')) store.set('doom-name', inv.to);
  }

  function showTickets() {
    const tk = $('#tickets'); tk.hidden = false;
    document.body.classList.replace('is-loading', 'is-tickets');
    gsap.timeline()
      .to('#loader', { autoAlpha: 0, duration: reduce ? .01 : .8, onComplete: () => $('#loader').remove() })
      .from('.tickets__head > *', { y: 30, autoAlpha: 0, stagger: .1, duration: .8, ease: 'power3.out' }, '-=.3')
      .from('.ticket', { y: 140, rotateX: -40, autoAlpha: 0, stagger: .12, duration: 1.1, ease: 'expo.out' }, '-=.5');
    if (fine && !reduce) $$('.ticket').forEach(t => {
      t.addEventListener('pointermove', e => {
        const r = t.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
        gsap.to(t, { rotateY: px * 22, rotateX: -py * 18, y: -10, duration: .4 });
        t.style.setProperty('--sx', (px + .5) * 100 + '%');
      });
      t.addEventListener('pointerleave', () => gsap.to(t, { rotateY: 0, rotateX: 0, y: 0, duration: .6 }));
    });
    $$('.ticket').forEach(t => t.addEventListener('click', () => openSite(t)));
  }

  let opened = false;
  function openSite(t) {
    if (opened) return; opened = true;
    DoomAudio.start(); DoomAudio.boom(); syncSoundUI();
    setSide(t.dataset.side);
    const r = t.getBoundingClientRect(), dx = innerWidth / 2 - (r.left + r.width / 2), dy = innerHeight / 2 - (r.top + r.height / 2);
    const others = $$('.ticket').filter(x => x !== t);
    const tl = gsap.timeline();
    tl.to(others, { y: innerHeight, rotate: () => (Math.random() - .5) * 60, autoAlpha: 0, duration: reduce ? .01 : .8, ease: 'power3.in', stagger: .05 })
      .to('.tickets__head', { autoAlpha: 0, y: -30, duration: .5 }, 0)
      .to(t, { x: dx, y: dy, rotateY: 360, rotateX: 0, scale: 1.35, duration: reduce ? .01 : 1.1, ease: 'power3.inOut' }, .1)
      .to(t, { scale: 7, autoAlpha: 0, duration: reduce ? .01 : .6, ease: 'expo.in' })
      .add(() => glitch(enterMain, true), '-=.25');
  }

  /* ---------- 3. Main ---------- */
  function enterMain() {
    $('#tickets').remove();
    document.body.classList.remove('is-tickets');
    $('#site').hidden = false;
    scrollTo(0, 0);
    DoomScene?.reveal();
    const d = reduce ? 0 : 1;
    gsap.timeline({ delay: .3 * d })
      .from('.nav', { y: -60, autoAlpha: 0, duration: .8 * d })
      .from('.hero__kicker', { y: 20, autoAlpha: 0, duration: .7 * d }, '-=.4')
      .fromTo('.hero__logo', { scale: 1.12, autoAlpha: 0, filter: 'blur(14px) brightness(2)' }, { scale: 1, autoAlpha: 1, filter: 'blur(0px) brightness(1)', duration: 1.6 * d, ease: 'expo.out', clearProps: 'filter' }, '-=.3')
      .from('.hero__date', { autoAlpha: 0, y: 16, duration: .6 * d }, '-=1')
      .from('.count__cell', { autoAlpha: 0, y: 30, rotateX: -60, stagger: .08, duration: .8 * d, ease: 'back.out(1.6)' }, '-=.7')
      .from('.hero__cta .btn', { autoAlpha: 0, y: 20, stagger: .1, duration: .6 * d }, '-=.4')
      .from('.hero__hint', { autoAlpha: 0, duration: .8 * d });
    buildSections();
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }

  /* Cuenta regresiva */
  // ?estreno en la URL simula el día del estreno para probar cómo se ve
  const target = new URLSearchParams(location.search).has('estreno') ? Date.now() - 1000 : new Date(D.releaseISO).getTime();
  let releasedShown = false;
  function showReleased() {
    releasedShown = true;
    document.body.classList.add('is-released');
    $('#count').hidden = true; $('#released').hidden = false;
    $('.hero__date').innerHTML = '<strong>¡Ya está en cines!</strong> Se estrenó el jueves 17 de diciembre de 2026 en Latinoamérica.';
    $('.hero__kicker').textContent = 'Ahora en cines · Fase 6';
    if (!INVITE) { $('#ticketsKicker').textContent = 'Ya en cines'; $('#ticketsSub').textContent = 'Elige tu bando y crea el ticket de tu función. Haz clic en uno para entrar.'; }
  }
  const pad = n => String(n).padStart(2, '0');
  let lastS = -1;
  function countdown() {
    let ms = Math.max(0, target - Date.now());
    const d = Math.floor(ms / 864e5); ms -= d * 864e5;
    const h = Math.floor(ms / 36e5); ms -= h * 36e5;
    const m = Math.floor(ms / 6e4); const s = Math.floor((ms - m * 6e4) / 1e3);
    if (target <= Date.now()) { if (!releasedShown) showReleased(); return; }
    $('#cD').textContent = pad(d); $('#cH').textContent = pad(h); $('#cM').textContent = pad(m); $('#cS').textContent = pad(s);
    if (s !== lastS && !reduce && !$('#site').hidden) gsap.fromTo('#cS', { y: -6, opacity: .4 }, { y: 0, opacity: 1, duration: .3 });
    lastS = s;
  }
  countdown(); setInterval(countdown, 1000);

  /* Menú hamburguesa (mobile) */
  const nav = $('.nav'), burger = $('#navBurger');
  const setMenu = open => {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  document.addEventListener('click', e => { if (nav.classList.contains('is-open') && (!nav.contains(e.target) || e.target.closest('.nav__links a'))) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); burger.focus(); } });
  matchMedia('(min-width:761px)').addEventListener('change', e => e.matches && setMenu(false));

  /* Navegación con glitch */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-jump]'); if (!a) return;
    const el = $(a.getAttribute('href')); if (!el) return;
    e.preventDefault();
    glitch(() => {
      // si la sección está fijada (pin), medimos su contenedor pin-spacer
      const box = el.parentElement.classList.contains('pin-spacer') ? el.parentElement : el;
      const y = el === $('#inicio') ? 0 : box.getBoundingClientRect().top + scrollY - (box === el ? 60 : 0);
      scrollTo({ top: y, behavior: 'instant' });
    });
  });

  let built = false;
  function buildSections() {
    if (built) return; built = true;

    // Estadísticas
    $('#statsGrid').innerHTML = D.stats.map(s => `<div class="stat"><b data-n="${s.n}" data-suf="${esc(s.suf)}">0${esc(s.suf)}</b><span>${esc(s.label)}</span><small>${esc(s.sub)}</small></div>`).join('');
    $('#facts').innerHTML = D.facts.map(f => `<div class="fact"><h3>${esc(f.t)}</h3><p>${esc(f.d)}</p></div>`).join('');
    $$('.stat b').forEach(b => {
      const n = +b.dataset.n, suf = b.dataset.suf, o = { v: 0 }, dec = n % 1 ? 1 : 0;
      ScrollTrigger.create({ trigger: b, start: 'top 90%', once: true, onEnter: () => gsap.to(o, { v: n, duration: reduce ? .01 : 1.8, ease: 'power2.out', onUpdate: () => b.textContent = o.v.toFixed(dec).replace('.', ',') + suf }) });
    });

    // Ruta de películas
    let seen = store.get('doom-seen', []);
    const track = $('#rutaTrack');
    track.innerHTML = D.movies.map((m, i) => `<article class="movie${seen.includes(i) ? ' is-seen' : ''}" data-i="${i}">
      <div class="movie__card"><div class="movie__top"><span class="movie__node"></span><span class="movie__num">Paso ${pad(i + 1)}</span><span class="movie__year">${esc(m.y)}</span></div>
        <span class="tag${m.k ? ' tag--esencial' : ''}">${m.k ? 'Esencial' : 'Recomendada'}</span>
        <h3>${esc(m.t)}</h3><p>${esc(m.d)}</p>
        <label><input type="checkbox" ${seen.includes(i) ? 'checked' : ''} aria-label="Marcar ${esc(m.t)} como vista"> Ya la vi</label></div></article>`).join('');
    const updRuta = () => {
      $('#rutaCount').textContent = `${seen.length} de ${D.movies.length} vistas`;
      $('#rutaBar').style.width = seen.length / D.movies.length * 100 + '%';
    };
    track.addEventListener('change', e => {
      const art = e.target.closest('.movie'), i = +art.dataset.i;
      seen = e.target.checked ? [...new Set([...seen, i])] : seen.filter(x => x !== i);
      art.classList.toggle('is-seen', e.target.checked); store.set('doom-seen', seen); updRuta();
      if (e.target.checked) gsap.fromTo(art.querySelector('.movie__node'), { scale: 2.2 }, { scale: 1, duration: .6, ease: 'back.out(3)' });
    });
    $('#rutaReset').addEventListener('click', () => { seen = []; store.set('doom-seen', seen); $$('.movie', track).forEach(m => { m.classList.remove('is-seen'); m.querySelector('input').checked = false; }); updRuta(); });
    updRuta();

    const mm = gsap.matchMedia();
    // cuadrícula normal (sin pin ni scroll horizontal): las tarjetas aparecen por tandas
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.set('.movie', { autoAlpha: 0, y: 40 });
      ScrollTrigger.batch('.movie', { start: 'top 88%', once: true,
        onEnter: els => gsap.to(els, { autoAlpha: 1, y: 0, duration: .7, stagger: .08, ease: 'power3.out' }) });
    });

    // Personajes
    $('#cards').innerHTML = D.chars.map(c => {
      const s = D.sides[c.s];
      return `<button class="card" type="button" style="--c:${s.color}" aria-label="${esc(c.n)}: ${esc(c.a)}">
        <span class="card__in"><span class="card__f"><img src="${IMG['ch-' + c.img]}" alt="" loading="lazy"><small>${esc(s.name)}</small><h3>${esc(c.n)}</h3></span>
        <span class="card__b"><b>Interpretado por</b><h3>${esc(c.a)}</h3><p>${esc(c.d)}</p>
          <dl><dt>Poder</dt><dd>${esc(c.pw)}</dd><dt>Última aparición</dt><dd>${esc(c.last)}</dd></dl></span></span></button>`;
    }).join('');
    $('#cards').addEventListener('click', e => { const c = e.target.closest('.card'); if (c) c.classList.toggle('is-flip'); });

    // Bandos
    $('#sides').innerHTML = Object.entries(D.sides).map(([k, s]) => `<button class="side" type="button" role="radio" data-side="${k}" aria-checked="${k === side}" style="--c:${s.color}"><img src="${SIDE_IMG[k]}" alt="" loading="lazy"><h3>${esc(s.name)}</h3><p>${esc(s.desc)}</p></button>`).join('');
    $('#sides').addEventListener('click', e => { const b = e.target.closest('.side'); if (b && b.dataset.side !== side) glitch(() => setSide(b.dataset.side, true)); });

    // Tráilers de YouTube: se cargan al hacer clic (más liviano y sin cookies hasta entonces)
    $('#trailerGrid').innerHTML = D.trailers.map(t => `<article class="trailer">
      <div class="trailer__frame"><button class="trailer__play" type="button" data-id="${esc(t.id)}" aria-label="Reproducir ${esc(t.t)}"><img src="${esc(t.poster)}" alt="" loading="lazy"><span></span></button></div>
      <h3>${esc(t.t)}</h3><p>${esc(t.d)} · <a href="https://www.youtube.com/watch?v=${esc(t.id)}" target="_blank" rel="noopener">Ver en YouTube</a></p></article>`).join('');
    $('#trailerGrid').addEventListener('click', e => {
      const b = e.target.closest('.trailer__play'); if (!b) return;
      DoomAudio.set(false); syncSoundUI(); // silenciamos el zumbido para escuchar el tráiler
      const f = document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(b.dataset.id)}?autoplay=1&rel=0`;
      f.title = b.getAttribute('aria-label'); f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
      b.replaceWith(f);
    });

    // Partículas verdes a la izquierda del villano
    initMotes($('#villano'), { reduce });

    // Parallax por capas del villano (scroll + mouse)
    if (!reduce) {
      const st = { trigger: '#villano', start: 'top bottom', end: 'bottom top', scrub: true };
      gsap.fromTo('.villain__bg', { yPercent: -3, scale: 1 }, { yPercent: 3, scale: 1.04, ease: 'none', scrollTrigger: st });
      gsap.fromTo('.villain__fog--a', { y: 120, x: -40 }, { y: -160, x: 40, ease: 'none', scrollTrigger: st });
      gsap.fromTo('.villain__fog--b', { y: 220 }, { y: -260, ease: 'none', scrollTrigger: st });
      gsap.fromTo('.villain__copy', { y: 80 }, { y: -40, ease: 'none', scrollTrigger: st });
      gsap.fromTo('.trailers__bg', { yPercent: -10 }, { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '#trailers', start: 'top bottom', end: 'bottom top', scrub: true } });
      if (fine) {
        const bx = gsap.quickTo('.villain__bg', 'x', { duration: 1.2 }), by = gsap.quickTo('.villain__bg', 'y', { duration: 1.2 });
        $('#villano').addEventListener('pointermove', e => { bx((e.clientX / innerWidth - .5) * -24); by((e.clientY / innerHeight - .5) * -14); });
      }
    }

    // Quiz
    quiz();

    // Animaciones de entrada por sección
    if (!reduce) {
      $$('.band .kicker, .band h2, .band .lead').forEach(el => gsap.from(el, { y: 40, autoAlpha: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
      ScrollTrigger.batch('.stat, .fact, .card, .side', { start: 'top 92%', onEnter: els => gsap.from(els, { y: 50, autoAlpha: 0, stagger: .08, duration: .8, ease: 'power3.out' }) });
    }
    ScrollTrigger.create({ start: 60, end: 'max', onToggle: st => $('.nav').classList.toggle('is-solid', st.isActive) });
    // El salón del trono hace zoom al hacer scroll
    ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom top', onUpdate: st => DoomScene?.setScroll(st.progress) });
    // Enlace activo en la navegación
    $$('main > section').forEach(sec => ScrollTrigger.create({ trigger: sec, start: 'top 40%', end: 'bottom 40%', onToggle: st => { if (st.isActive) $$('.nav__links a').forEach(a => a.classList.toggle('is-on', a.getAttribute('href') === '#' + sec.id)); } }));
  }

  /* ---------- Quiz ---------- */
  function quiz() {
    const box = $('#quizBox'); let i = 0, score = 0;
    const render = () => {
      if (i >= D.quiz.length) return result();
      const q = D.quiz[i];
      box.innerHTML = `<div class="quiz__top"><span>Pregunta ${i + 1} de ${D.quiz.length}</span><span>Puntaje: ${score}</span></div>
        <p class="quiz__q">${esc(q.q)}</p><div class="quiz__opts">${q.o.map((o, k) => `<button class="quiz__opt" type="button" data-k="${k}">${esc(o)}</button>`).join('')}</div>
        <p class="quiz__why" aria-live="polite"></p>`;
      if (!reduce) gsap.from(box.children, { y: 16, autoAlpha: 0, stagger: .05, duration: .4 });
    };
    const result = () => {
      const r = score === 5 ? ['Digno de Latveria', 'Doom te ofrecería un lugar en su consejo. Conoces el multiverso al detalle.']
        : score >= 3 ? ['Consejero del trono', 'Vas bien. Repasa la ruta de películas y vuelve a intentarlo.']
        : ['Aprendiz del multiverso', 'Aún te falta. Empieza por la ruta de películas de arriba.'];
      const best = Math.max(score, store.get('doom-quiz-best', 0)); store.set('doom-quiz-best', best);
      box.innerHTML = `<div class="quiz__res"><b>${score}/5</b><h3>${r[0]}</h3><p class="lead" style="margin:0 auto 6px">${r[1]}</p><p class="note">Tu mejor puntaje: ${best}/5</p><button class="btn btn--main quiz__next" type="button" id="qAgain">Jugar otra vez</button></div>`;
      $('#qAgain').onclick = () => { i = 0; score = 0; render(); };
      if (score === 5) DoomScene?.burst();
    };
    box.addEventListener('click', e => {
      const b = e.target.closest('.quiz__opt'); if (!b || b.disabled) return;
      const q = D.quiz[i], k = +b.dataset.k, ok = k === q.a;
      if (ok) score++;
      $$('.quiz__opt', box).forEach((o, n) => { o.disabled = true; if (n === q.a) o.classList.add('is-ok'); });
      if (!ok) { b.classList.add('is-bad'); if (!reduce) gsap.fromTo(b, { x: -8 }, { x: 0, duration: .4, ease: 'elastic.out(1,.3)' }); }
      $('.quiz__why', box).textContent = (ok ? '¡Correcto! ' : 'No era esa. ') + q.w;
      const nx = document.createElement('button'); nx.className = 'btn btn--ghost quiz__next'; nx.type = 'button';
      nx.textContent = i < D.quiz.length - 1 ? 'Siguiente pregunta' : 'Ver resultado';
      nx.onclick = () => { i++; render(); }; box.appendChild(nx); nx.focus({ preventScroll: true });
    });
    render();
  }

  /* ---------- Ticket del estreno (ver ticket.js) ---------- */
  ticketApi = initTicket({ D, IMG, SIDE_IMG, loadImg, DoomAudio, gsap, reduce, fine, store, fontsReady, getSide: () => side, glitch });

  /* ---------- Sonidos de interfaz (delegados para toda la página) ---------- */
  const HOVER_SEL = '.card, .movie__card, .stat, .fact, .trailer, .side, .ticket, .quiz__opt, .holo';
  const CLICK_SEL = 'button, a[href], [role=radio], input[type=checkbox], .card, .holo';
  if (fine) {
    let lastEl = null;
    document.addEventListener('pointerover', e => {
      const el = e.target.closest(HOVER_SEL);
      if (el && el !== lastEl) DoomAudio.hover();
      lastEl = el;
    });
  }
  document.addEventListener('pointerdown', e => { if (e.target.closest(CLICK_SEL)) DoomAudio.click(); });
  document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest?.(CLICK_SEL)) DoomAudio.click(); });

  /* ---------- Easter egg: escribe DOOM ---------- */
  let buf = '';
  addEventListener('keydown', e => {
    if (e.target.matches('input, textarea')) return;
    buf = (buf + e.key.toLowerCase()).slice(-4);
    if (buf === 'doom') { buf = ''; doomEgg(); }
  });
  function doomEgg() {
    DoomAudio.start(); DoomAudio.boom(); syncSoundUI();
    DoomScene?.burst();
    if (reduce) { gsap.set('#egg', { autoAlpha: 1 }); return setTimeout(() => gsap.set('#egg', { autoAlpha: 0 }), 1800); }
    const egg = $('#egg');
    // primero el glitch de pantalla, luego aparece Doom en su palacio con fallas RGB (CSS)
    glitch(null, true);
    gsap.timeline({ delay: .18, onStart: () => egg.classList.add('is-on') })
      .set(egg, { visibility: 'visible', opacity: 0 })
      .to(egg, { opacity: 1, duration: .15 })
      .fromTo('.egg__bg', { scale: 1.15 }, { scale: 1, duration: 2.6, ease: 'power2.out' }, 0)
      .fromTo('#egg p', { scale: 3, opacity: 0, letterSpacing: '.6em' }, { scale: 1, opacity: 1, letterSpacing: '.02em', duration: .7, ease: 'expo.out' }, 0)
      .fromTo('#egg span', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .5 }, .4)
      .fromTo('main', { x: -12 }, { x: 0, duration: .6, ease: 'elastic.out(1.2,.2)', clearProps: 'transform' }, 0)
      .to(egg, { opacity: 0, duration: .8, delay: 1.4, onComplete: () => { gsap.set(egg, { visibility: 'hidden' }); egg.classList.remove('is-on'); } });
  }
}
