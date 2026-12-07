/* Ticket del estreno: vista previa holográfica, impresión animada, número de serie,
   código de barras Code 128 real, formato historia 9:16 con QR, compartir e invitar a alguien. */
import qrcode from 'qrcode-generator';

// Code 128 (set B): anchos de barra/espacio de cada símbolo, del 0 al 106
const C128 = ('212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232').split(' ');
const C128_STOP = '2331112';

/** Devuelve la lista de anchos (en módulos) alternando barra/espacio para el texto dado. */
export function code128(text) {
  const vals = [104, ...[...text].map(ch => ch.charCodeAt(0) - 32)];
  const check = vals.reduce((sum, v, i) => sum + v * (i || 1), 0) % 103;
  return [...vals, check].map(v => C128[v]).join('') + C128_STOP;
}

/** SVG con un Code 128 real: barras claras sobre fondo transparente (para los tickets del inicio). */
export function barcodeSVG(text, color = '#d8e2db') {
  const w = code128(text); let x = 0, rects = '';
  [...w].forEach((n, i) => { if (i % 2 === 0) rects += `<rect x="${x}" width="${n}" height="1"/>`; x += +n; });
  return `<svg viewBox="0 0 ${x} 1" preserveAspectRatio="none" shape-rendering="crispEdges" fill="${color}" role="img" aria-label="Código ${text}">${rects}</svg>`;
}

/** Hash corto y estable para que el mismo nombre siempre tenga el mismo número de serie. */
function serialOf(str) {
  let h = 2166136261;
  for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return String((h >>> 0) % 9999 + 1).padStart(4, '0');
}

export function initTicket({ D, IMG, SIDE_IMG, loadImg, DoomAudio, gsap, reduce, fine, store, fontsReady, getSide, glitch }) {
  const $ = (s, r = document) => r.querySelector(s);
  const cv = $('#tkCanvas'), ctx = cv.getContext('2d'), holo = $('#tkHolo'), stage = $('.mytk__mouth');
  const nameIn = $('#tkName'), toIn = $('#tkTo'), seatIn = $('#tkSeat'), note = $('#tkNote');
  const img = {};
  let mode = store.get('doom-tk-mode', 'me');   // 'me' | 'gift'
  let fmt = 'h';                                 // 'h' horizontal | 's' historia 9:16
  const SCALE = 2;                               // el PNG sale al doble de resolución

  const siteUrl = () => location.origin + location.pathname;
  // en modo invitación el QR y el mensaje llevan un link que abre la web con la invitación lista
  const linkUrl = () => {
    if (mode !== 'gift') return siteUrl();
    const q = new URLSearchParams({ invita: nameIn.value.trim(), para: toIn.value.trim(), bando: getSide() });
    [...q.keys()].forEach(k => { if (!q.get(k)) q.delete(k); });
    return `${siteUrl()}?${q}`;
  };
  const F = { cinzel: '"Cinzel Variable", Cinzel, serif', raj: 'Rajdhani, sans-serif' };

  const data = () => {
    const s = D.sides[getSide()];
    const from = nameIn.value.trim(), to = toIn.value.trim();
    const holder = (mode === 'gift' ? to || 'Tu invitado' : from || 'Invitado especial').toUpperCase();
    const seat = (seatIn.value.trim() || 'F12').toUpperCase();
    const serial = serialOf(`${getSide()}|${mode}|${from}|${to}`);
    return { s, from, to, holder, seat, serial, code: `DD26-${s.short}-${serial}` };
  };

  /* ---------- helpers de dibujo ---------- */
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
  function text(t, x, y, font, color, align = 'left') { ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(t, x, y); ctx.textAlign = 'left'; }
  function fitText(t, x, y, maxW, size, weight, family, color, align) {
    let fs = size; ctx.font = `${weight} ${fs}px ${family}`;
    while (ctx.measureText(t).width > maxW && fs > 12) { fs -= 2; ctx.font = `${weight} ${fs}px ${family}`; }
    text(t, x, y, ctx.font, color, align);
  }
  function cover(im, x, y, w, h, fx = .5, fy = .5) {
    const r = Math.max(w / im.width, h / im.height), dw = im.width * r, dh = im.height * r;
    ctx.drawImage(im, x + (w - dw) * fx, y + (h - dh) * fy, dw, dh);
  }
  function barcode(code, x, y, w, h, color) {
    const widths = code128(code), total = [...widths].reduce((a, b) => a + +b, 0), m = w / total;
    ctx.fillStyle = color; let cx = x;
    [...widths].forEach((n, i) => { const bw = n * m; if (i % 2 === 0) ctx.fillRect(cx, y, bw, h); cx += bw; });
  }
  function qr(url, x, y, size, color) {
    const q = qrcode(0, 'M'); q.addData(url); q.make();
    const n = q.getModuleCount(), cell = size / (n + 2);
    ctx.fillStyle = '#fff'; rr(x, y, size, size, 12); ctx.fill();
    ctx.fillStyle = color;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) ctx.fillRect(x + (c + 1) * cell, y + (r + 1) * cell, cell + .3, cell + .3);
  }
  // franja holográfica que queda impresa en el PNG
  function lines(d) {
    // textos que cambian entre "para mí" e "invitar a alguien"
    return mode === 'gift'
      ? { kicker: `INVITACIÓN · BANDO ${d.s.name.toUpperCase()}`, label: 'INVITADO(A)', sub: `${d.from ? 'TE INVITA ' + d.from.toUpperCase() : 'TE INVITAN'} · ¿VAMOS JUNTOS AL ESTRENO?` }
      : { kicker: `ADMITE UNO · BANDO ${d.s.name.toUpperCase()}`, label: 'A NOMBRE DE', sub: d.s.motto.toUpperCase() };
  }

  /* ---------- formato horizontal 1000×420 ---------- */
  function drawH(d) {
    const W = 1000, H = 420, s = d.s, L = lines(d);
    ctx.save(); rr(0, 0, W, H, 26); ctx.clip();
    // fondo de color del bando (se pinta en una capa aparte para poder fundirlo sobre la foto)
    const paintBg = c => {
      const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, s.deep); g.addColorStop(.7, '#050806'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      const rg = c.createRadialGradient(560, 210, 0, 560, 210, 260); rg.addColorStop(0, s.color + '66'); rg.addColorStop(1, 'transparent'); c.fillStyle = rg; c.fillRect(0, 0, 730, H);
    };
    paintBg(ctx);
    const im = img[getSide()];
    if (im) {
      const bx = 400, bw = 330, fade = 220;
      ctx.save(); ctx.beginPath(); ctx.rect(bx, 0, bw, H); ctx.clip(); cover(im, bx, 0, bw, H, .5, .2);
      const fb = ctx.createLinearGradient(0, H * .55, 0, H); fb.addColorStop(0, 'rgba(0,0,0,0)'); fb.addColorStop(1, 'rgba(0,0,0,.6)'); ctx.fillStyle = fb; ctx.fillRect(bx, 0, bw, H);
      ctx.restore();
      // difuminado gradual: el mismo fondo, de opaco a transparente, encima del borde izquierdo de la foto
      const ov = document.createElement('canvas'); ov.width = W * SCALE; ov.height = H * SCALE;
      const oc = ov.getContext('2d'); oc.setTransform(SCALE, 0, 0, SCALE, 0, 0); paintBg(oc);
      oc.globalCompositeOperation = 'destination-in';
      const m = oc.createLinearGradient(bx, 0, bx + fade, 0);
      m.addColorStop(0, '#000'); m.addColorStop(.35, 'rgba(0,0,0,.75)'); m.addColorStop(.7, 'rgba(0,0,0,.25)'); m.addColorStop(1, 'rgba(0,0,0,0)');
      oc.fillStyle = m; oc.fillRect(bx, 0, fade, H);
      ctx.drawImage(ov, bx * SCALE, 0, fade * SCALE, H * SCALE, bx, 0, fade, H);
    }
    if (img.logo) ctx.drawImage(img.logo, 34, 20, 360, 360 * img.logo.height / img.logo.width);
    else text('AVENGERS: DOOMSDAY', 48, 140, `900 44px ${F.cinzel}`, '#e4ece6');
    text(L.kicker, 48, 228, `700 21px ${F.raj}`, s.color);
    text(L.label, 48, 268, `600 17px ${F.raj}`, '#93a598');
    fitText(d.holder.slice(0, 24), 48, 304, 380, 34, 700, F.raj, '#fff');
    fitText(L.sub, 48, 340, 390, 18, 700, F.raj, '#d9e4dc');
    text(`ESTRENO 17.12.2026  ·  SALA DOOM  ·  ASIENTO ${d.seat}`, 48, 390, `600 17px ${F.raj}`, '#93a598');
    // talón
    ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(730, 0, 270, H);
    ctx.setLineDash([10, 10]); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(730, 20); ctx.lineTo(730, H - 20); ctx.stroke(); ctx.setLineDash([]);
    text('ASIENTO', 768, 82, `900 28px ${F.cinzel}`, '#e4ece6');
    text(d.seat, 764, 162, `900 76px ${F.cinzel}`, s.color);
    text('17 DIC 2026 · EDICIÓN FAN', 768, 198, `600 16px ${F.raj}`, '#93a598');
    ctx.fillStyle = '#fff'; rr(760, 222, 210, 120, 8); ctx.fill();
    barcode(d.code, 772, 232, 186, 84, '#050806');
    text(d.code, 865, 334, `700 13px ${F.raj}`, '#050806', 'center');
    text(`Nº ${d.serial}`, 768, 384, `900 26px ${F.cinzel}`, '#e4ece6');
    ctx.restore();
    // muescas de perforación
    ctx.globalCompositeOperation = 'destination-out';
    [[730, 0], [730, H]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 22, 0, 6.283); ctx.fill(); });
    ctx.globalCompositeOperation = 'source-over';
  }

  /* ---------- formato historia 1080×1920 ---------- */
  // Historias: imagen vertical propia a pantalla completa (Doom); el resto usa la del bando arriba.
  // LOGO_Y: bandos cuya cara queda bajo el logo lo bajan (sin mover la foto).
  const LOGO_Y = {};
  // STORY_ZOOM: acerca la foto de la historia. scale = zoom, fx = centro horizontal, fy = altura de la cara en la foto (0–1), faceY = dónde queda en la historia
  const STORY_ZOOM = { doom: { scale: 1.45, fx: .5, fy: .43, faceY: 590 } };
  function drawS(d) {
    const W = 1080, H = 1920, s = d.s, L = lines(d), side = getSide();
    ctx.fillStyle = '#040705'; ctx.fillRect(0, 0, W, H);
    const full = img['story-' + side]; // imagen 9:16 pensada para historia (si existe)
    const bg = full || img[side];
    const logoY = LOGO_Y[side] ?? 70;
    let g;
    if (full) {
      const z = STORY_ZOOM[side];
      if (!z) cover(bg, 0, 0, W, H, .5, .5);
      else {
        // acerca al personaje: escala la foto y coloca su cara (fy) a la altura faceY
        const dw = W * z.scale, dh = dw * bg.height / bg.width;
        ctx.drawImage(bg, (W - dw) * z.fx, Math.min(0, Math.max(H - dh, z.faceY - z.fy * dh)), dw, dh);
      }
      // sombra suave solo detrás del texto final, para que se lea
      g = ctx.createLinearGradient(0, 1700, 0, H); g.addColorStop(0, 'rgba(4,7,5,0)'); g.addColorStop(1, 'rgba(4,7,5,.75)'); ctx.fillStyle = g; ctx.fillRect(0, 1700, W, H - 1700);
    } else {
      // la imagen ocupa la parte de arriba y se funde antes de la tarjeta (oculta textos que traiga el arte)
      if (bg) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1060); ctx.clip(); cover(bg, 0, 0, W, 1060, .52, .15); ctx.restore(); }
      g = ctx.createLinearGradient(0, 520, 0, 1060); g.addColorStop(0, 'rgba(4,7,5,0)'); g.addColorStop(1, '#040705'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 1062);
      if (logoY < 200) { g = ctx.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, 'rgba(4,7,5,.85)'); g.addColorStop(1, 'rgba(4,7,5,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 420); }
      const rg = ctx.createRadialGradient(W / 2, 1500, 0, W / 2, 1500, 700); rg.addColorStop(0, s.color + '40'); rg.addColorStop(1, 'transparent'); ctx.fillStyle = rg; ctx.fillRect(0, 900, W, 1020);
    }
    if (img.logo) {
      const lw = 760; ctx.save();
      if (full) { ctx.shadowColor = 'rgba(0,0,0,.65)'; ctx.shadowBlur = 36; ctx.shadowOffsetY = 6; } // legible sobre fondos claros
      ctx.drawImage(img.logo, (W - lw) / 2, logoY, lw, lw * img.logo.height / img.logo.width); ctx.restore();
    }
    // tarjeta
    const cx = 70, cy = 1000, cw = W - 140, ch = 720;
    ctx.save(); rr(cx, cy, cw, ch, 32); ctx.clip();
    g = ctx.createLinearGradient(cx, cy, cx + cw, cy + ch); g.addColorStop(0, s.deep); g.addColorStop(.75, '#060a07'); ctx.fillStyle = g; ctx.fillRect(cx, cy, cw, ch);
    ctx.fillStyle = s.color; ctx.fillRect(cx, cy, cw, 10);
    ctx.restore();
    ctx.strokeStyle = s.color + '88'; ctx.lineWidth = 2; rr(cx, cy, cw, ch, 32); ctx.stroke();
    text(L.kicker, W / 2, cy + 80, `700 30px ${F.raj}`, s.color, 'center');
    text(L.label, W / 2, cy + 150, `600 24px ${F.raj}`, '#93a598', 'center');
    fitText(d.holder.slice(0, 24), W / 2, cy + 232, cw - 100, 78, 900, F.cinzel, '#fff', 'center');
    fitText(L.sub, W / 2, cy + 296, cw - 100, 28, 700, F.raj, '#d9e4dc', 'center');
    ctx.setLineDash([12, 12]); ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + 30, cy + 350); ctx.lineTo(cx + cw - 30, cy + 350); ctx.stroke(); ctx.setLineDash([]);
    const cols = [['FECHA', '17.12.2026'], ['SALA', 'DOOM'], ['ASIENTO', d.seat]];
    cols.forEach(([k, v], i) => { const x = cx + cw / 6 + i * cw / 3; text(k, x, cy + 410, `600 24px ${F.raj}`, '#93a598', 'center'); text(v, x, cy + 470, `900 44px ${F.cinzel}`, i === 2 ? s.color : '#e4ece6', 'center'); });
    ctx.fillStyle = '#fff'; rr(cx + 40, cy + 520, 560, 160, 14); ctx.fill();
    barcode(d.code, cx + 60, cy + 536, 520, 106, '#050806');
    text(d.code, cx + 320, cy + 668, `700 20px ${F.raj}`, '#050806', 'center');
    qr(linkUrl(), cx + cw - 200, cy + 520, 160, '#050806');
    text(`Nº ${d.serial} · EDICIÓN FAN`, W / 2, cy + ch + 80, `900 36px ${F.cinzel}`, '#e4ece6', 'center');
    text(mode === 'gift' ? 'ESCANEA EL QR Y ABRE TU INVITACIÓN' : 'ESCANEA EL QR Y CREA EL TUYO', W / 2, cy + ch + 130, `700 26px ${F.raj}`, s.color, 'center');
  }

  function draw() {
    const [w, h] = fmt === 's' ? [1080, 1920] : [1000, 420];
    if (cv.width !== w * SCALE) { cv.width = w * SCALE; cv.height = h * SCALE; }
    holo.classList.toggle('is-story', fmt === 's');
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0); ctx.clearRect(0, 0, w, h);
    const d = data();
    (fmt === 's' ? drawS : drawH)(d);
    cv.setAttribute('aria-label', `Vista previa del ticket de ${d.holder}, bando ${d.s.name}, número ${d.serial}`);
  }

  /* ---------- imágenes ---------- */
  loadImg(IMG.logo).then(im => { img.logo = im; draw(); });
  // Historias con imagen vertical propia: agrega 'story-<bando>' aquí y su archivo en assets/img
  ['story-doom', 'story-xmen', 'story-fantasticos'].forEach(k => loadImg(IMG[k]).then(im => { img[k] = im; if (fmt === 's') draw(); }));
  Object.entries(SIDE_IMG).forEach(([k, src]) => loadImg(src).then(im => { img[k] = im; if (k === getSide()) draw(); }));

  /* ---------- modo: para mí / invitar ---------- */
  const setMode = m => {
    mode = m; store.set('doom-tk-mode', m);
    document.querySelectorAll('[data-tk-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tkMode === m));
    $('#tkGiftRow').hidden = m !== 'gift';
    $('#tkNameL').textContent = m === 'gift' ? 'Tu nombre (quien invita)' : 'Tu nombre';
    $('#tkLead').textContent = m === 'gift'
      ? 'Arma una invitación con su nombre y compártela. Llega con un QR para que cree su propio ticket.'
      : 'Escribe tu nombre, imprime tu ticket con el color de tu bando y compártelo.';
    draw();
  };
  const setFmt = f => { fmt = f; document.querySelectorAll('[data-tk-fmt]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tkFmt === f)); draw(); };
  $('#mi-ticket').addEventListener('click', e => {
    const m = e.target.closest('[data-tk-mode]'), f = e.target.closest('[data-tk-fmt]');
    if (m) setMode(m.dataset.tkMode);
    if (f) { setFmt(f.dataset.tkFmt); print(); }
  });
  [nameIn, toIn, seatIn].forEach(i => i.addEventListener('input', draw));
  nameIn.value = store.get('doom-name', '');

  /* ---------- holograma: brillo que sigue al mouse o la inclinación del celular ---------- */
  const setHolo = (px, py) => {
    holo.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
    holo.style.setProperty('--my', (py * 100).toFixed(1) + '%');
    if (!reduce) gsap.to(holo, { rotateY: (px - .5) * 16, rotateX: -(py - .5) * 12, duration: .5, overwrite: 'auto' });
  };
  if (fine) {
    holo.addEventListener('pointermove', e => { const r = holo.getBoundingClientRect(); setHolo((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); });
    holo.addEventListener('pointerleave', () => setHolo(.5, .5));
  } else if ('DeviceOrientationEvent' in window && !reduce) {
    const onTilt = e => { if (e.gamma == null) return; setHolo(Math.min(1, Math.max(0, .5 + e.gamma / 60)), Math.min(1, Math.max(0, .5 + (e.beta - 45) / 60))); };
    const listen = () => addEventListener('deviceorientation', onTilt);
    // iOS pide permiso con un toque; Android funciona directo
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
      holo.addEventListener('click', () => DeviceOrientationEvent.requestPermission().then(s => s === 'granted' && listen()).catch(() => {}), { once: true });
    } else listen();
  }

  /* ---------- imprimir (decorativo: se imprime solo al llegar a la sección o al cambiar de formato) ---------- */
  let printing = false;
  function print() {
    if (printing) return; printing = true;
    store.set('doom-name', nameIn.value.trim());
    draw();
    const done = () => { printing = false; DoomAudio.tear(); };
    if (reduce) return done();
    // pequeño "clic" de impresora mientras sale el ticket
    let n = 0; const iv = setInterval(() => { DoomAudio.tick(); if (++n > 12) clearInterval(iv); }, 110);
    gsap.timeline({ onComplete: done })
      .set(stage, { '--slot': 1 })
      .fromTo(holo, { yPercent: -102, rotateX: 0, rotateY: 0 }, { yPercent: 0, duration: 1.5, ease: 'steps(14)' })
      .to(holo, { y: 8, duration: .12, yoyo: true, repeat: 1, ease: 'power2.out' })
      .set(stage, { '--slot': 0 });
  }
  $('#tkForm').addEventListener('submit', e => { e.preventDefault(); print(); });
  $('#tkReprint').addEventListener('click', print);
  new IntersectionObserver((entries, io) => {
    if (entries[0].isIntersecting) { io.disconnect(); print(); }
  }, { threshold: .45 }).observe(stage);

  /* ---------- compartir / copiar / descargar ---------- */
  const fileName = () => `ticket-doomsday-${fmt === 's' ? 'historia' : 'ticket'}.png`;
  const blob = () => new Promise(res => cv.toBlob(res, 'image/png'));
  const message = () => {
    const d = data();
    return mode === 'gift'
      ? `${d.from || 'Alguien'} te invita a ver Avengers: Doomsday. Abre tu invitación aquí: ${linkUrl()}`
      : `Ya tengo mi ticket para Avengers: Doomsday. Estoy del lado de ${d.s.name}. ¿Y tú? ${siteUrl()}`;
  };
  // ¿El navegador puede compartir imágenes? (celulares y Safari sí; Chrome/Firefox de escritorio, no)
  const probe = new File([new Blob()], 'x.png', { type: 'image/png' });
  const canShareFiles = !!navigator.canShare?.({ files: [probe] });
  // "Compartir" solo existe donde el navegador puede enviar la imagen (celulares y Safari); en el resto, solo descargar
  document.querySelectorAll('[data-tk-act=share]').forEach(b => { b.hidden = !canShareFiles; });

  async function downloadNow() {
    draw(); const b = await blob();
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = fileName();
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    return 'Listo, se descargó tu ticket.';
  }
  async function shareNow() {
    if (canShareFiles) {
      draw(); const file = new File([await blob()], fileName(), { type: 'image/png' });
      try { await navigator.share({ files: [file], title: 'Avengers: Doomsday', text: message() }); return 'Compartido.'; }
      catch (err) { if (err.name === 'AbortError') return ''; }
    }
    return '';
  }
  // los mismos botones existen en la sección y en el modal
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-tk-act]'); if (!b) return;
    const act = b.dataset.tkAct;
    if (act === 'close') return closeModal();
    const out = act === 'share' ? await shareNow() : await downloadNow();
    if (out) document.querySelectorAll('.tk-note').forEach(n => { n.textContent = out; });
  });

  /* ---------- modal para ver el ticket en grande ---------- */
  const modal = $('#tkModal'), modalImg = $('#tkModalImg'), mHolo = $('#tkModalHolo');
  // el modal vive en la "top layer" del navegador: movemos ahí el cursor personalizado para que no desaparezca
  const cursorEls = ['#trail', '.cursor'].map(s => $(s)).filter(Boolean);
  function openModal() {
    draw();
    const url = cv.toDataURL('image/png');
    modalImg.src = url; modalImg.alt = cv.getAttribute('aria-label');
    mHolo.style.setProperty('--tkimg', `url(${url})`);     // el brillo solo se pinta sobre el ticket, no en sus muescas
    modal.classList.toggle('is-story', fmt === 's');
    modal.showModal(); document.documentElement.classList.add('has-modal');
    modal.append(...cursorEls);
    if (!reduce) gsap.fromTo('.tkmodal__in', { scale: .9, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .45, ease: 'expo.out' });
  }
  function closeModal() { modal.close(); }
  modal.addEventListener('close', () => { document.documentElement.classList.remove('has-modal'); document.body.prepend(...cursorEls); });
  const tiltModal = (px, py) => {
    mHolo.style.setProperty('--mx', (px * 100).toFixed(1) + '%'); mHolo.style.setProperty('--my', (py * 100).toFixed(1) + '%');
    if (!reduce) gsap.to(mHolo, { rotateY: (px - .5) * 10, rotateX: -(py - .5) * 8, duration: .5, overwrite: 'auto' });
  };
  mHolo.addEventListener('pointermove', e => { const r = mHolo.getBoundingClientRect(); tiltModal((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); });
  mHolo.addEventListener('pointerleave', () => tiltModal(.5, .5));
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });   // clic en el fondo oscuro
  holo.addEventListener('click', openModal);
  holo.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(); } });

  setMode(mode);
  fontsReady.then(draw);
  return { redraw: draw };
}
