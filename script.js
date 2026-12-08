/* ==========================================================
   Durga Prasad & Vireesha — wedding invitation behaviour
   ========================================================== */
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- config ---------- */
const WEDDING_TIME = new Date('2026-12-13T04:00:00+05:30').getTime(); // Sumuhurtham (early hours of Sunday, IST)
const SONG_SRC = 'assets/song.mp3';
const SONG_VOLUME = 0.7;

/* ---------- split headline into animated letters ---------- */
(function splitNames() {
  let i = 0;
  $$('[data-split]').forEach(el => {
    const text = el.textContent;
    el.textContent = '';
    [...text].forEach(ch => {
      const s = document.createElement('span');
      s.className = 'ch';
      s.style.setProperty('--i', i++);
      s.setAttribute('aria-hidden', 'true');
      s.textContent = ch === ' ' ? ' ' : ch;
      el.appendChild(s);
    });
  });
})();

/* ---------- music ---------- */
const song = new Audio(SONG_SRC);
song.loop = true;
song.volume = 0;
song.preload = 'auto';
let fadeTimer = null;

function fadeInSong() {
  clearInterval(fadeTimer);
  let v = song.volume || 0;
  fadeTimer = setInterval(() => {
    v = Math.min(SONG_VOLUME, v + 0.035);
    song.volume = v;
    if (v >= SONG_VOLUME) clearInterval(fadeTimer);
  }, 150);
}
function playSong() {
  try {
    const p = song.play();
    if (p && p.catch) p.catch(() => {}); // autoplay refused: the music button lets the guest start it
    fadeInSong();
  } catch (e) { /* ignore */ }
}

const muteBtn = $('#mute');
muteBtn.addEventListener('click', () => {
  if (song.paused) {
    try { const p = song.play(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* ignore */ }
    fadeInSong();
    muteBtn.classList.remove('off');
    muteBtn.setAttribute('aria-label', 'Pause music');
  } else {
    song.pause();
    muteBtn.classList.add('off');
    muteBtn.setAttribute('aria-label', 'Play music');
  }
});
// pause music while the tab is hidden, resume only if it was playing
let wasPlaying = false;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { wasPlaying = !song.paused; if (wasPlaying) song.pause(); }
  else if (wasPlaying) { try { const p = song.play(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* ignore */ } }
});

/* ---------- intro: open the curtains ---------- */
const intro = $('#intro');
let opened = false;

function startShow() {
  document.body.classList.add('go');
}
function openInvitation() {
  if (opened) return;
  opened = true;
  playSong();
  muteBtn.hidden = false;
  intro.classList.add('open');
  document.body.classList.remove('lock');
  window.scrollTo(0, 0);
  setTimeout(startShow, reduceMotion ? 0 : 400);
  setTimeout(() => { intro.classList.add('gone'); intro.setAttribute('aria-hidden', 'true'); intro.tabIndex = -1; }, reduceMotion ? 0 : 1900);
}
intro.addEventListener('click', openInvitation);
intro.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openInvitation(); }
});
intro.focus({ preventScroll: true });

/* ---------- reveal on scroll ---------- */
(function reveal() {
  const els = $$('.reveal');
  if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('show')); return; }
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
  els.forEach(el => io.observe(el));
})();

/* ---------- scroll progress + parallax ---------- */
(function scrollFx() {
  const bar = $('#bar');
  const layers = $$('[data-speed]');
  let ticking = false;
  function update() {
    ticking = false;
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (h > 0 ? Math.min(100, scrollY / h * 100) : 0) + '%';
    if (reduceMotion) return;
    layers.forEach(el => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > innerHeight + 100) return;
      const offset = (r.top + r.height / 2 - innerHeight / 2) * parseFloat(el.dataset.speed);
      el.style.transform = 'translate3d(0,' + (-offset).toFixed(1) + 'px,0)';
    });
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();
})();

/* ---------- floating gold sparkles ---------- */
(function sparkles() {
  const cv = $('#fx');
  if (!cv || reduceMotion || !cv.getContext) return;
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, dots = [], raf = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  function size() {
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function make(fresh) {
    return {
      x: Math.random() * W, y: fresh ? Math.random() * H : H + 10,
      r: Math.random() * 1.8 + 0.5, v: Math.random() * 0.35 + 0.12,
      a: Math.random() * 0.5 + 0.2, p: Math.random() * 6.28, s: Math.random() * 0.02 + 0.008
    };
  }
  function init() { size(); const n = Math.round(Math.min(46, W / 9)); dots = Array.from({ length: n }, () => make(true)); }
  function frame() {
    ctx.clearRect(0, 0, W, H);
    for (const d of dots) {
      d.y -= d.v; d.p += d.s; d.x += Math.sin(d.p) * 0.25;
      if (d.y < -10) Object.assign(d, make(false));
      const tw = 0.5 + 0.5 * Math.sin(d.p * 3);
      ctx.beginPath();
      ctx.fillStyle = 'rgba(236,216,164,' + (d.a * tw).toFixed(3) + ')';
      ctx.shadowColor = 'rgba(236,216,164,.9)'; ctx.shadowBlur = 8;
      ctx.arc(d.x, d.y, d.r, 0, 6.283); ctx.fill();
    }
    raf = requestAnimationFrame(frame);
  }
  function start() { if (!raf) raf = requestAnimationFrame(frame); }
  function stop() { cancelAnimationFrame(raf); raf = 0; }
  init(); start();
  addEventListener('resize', init);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
})();

/* ---------- scratch card ---------- */
(function scratch() {
  const cv = $('#cv');
  const note = $('#scn');
  const btn = $('#reveal');
  const holder = cv.parentElement;
  const x = cv.getContext('2d');
  const W = cv.width, H = cv.height;
  let down = false, strokes = 0, done = false;

  function paint() {
    x.globalCompositeOperation = 'source-over';
    x.clearRect(0, 0, W, H);
    const g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#b8964f'); g.addColorStop(0.35, '#f1dfa8'); g.addColorStop(0.6, '#c9a96a'); g.addColorStop(1, '#ecd8a4');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.globalAlpha = 0.35; x.strokeStyle = '#fff'; x.lineWidth = 1;
    for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(W / 2, H / 2, 14 + i * 16, 0, 7); x.stroke(); }
    x.fillStyle = '#fff';
    for (let i = 0; i < 44; i++) { x.beginPath(); x.arc(Math.random() * W, Math.random() * H, Math.random() * 2 + 0.5, 0, 7); x.fill(); }
    x.globalAlpha = 1;
    x.fillStyle = '#163326'; x.textAlign = 'center';
    x.font = '600 24px "Cormorant Garamond",serif'; x.fillText('Scratch here', W / 2, H / 2 + 2);
    x.font = '400 10px Jost,sans-serif'; x.fillText('✦  TO REVEAL THE DATE  ✦', W / 2, H / 2 + 24);
    x.globalCompositeOperation = 'destination-out';
  }
  paint();
  if (document.fonts && document.fonts.load) {
    Promise.all([document.fonts.load('600 24px "Cormorant Garamond"'), document.fonts.load('400 10px Jost')])
      .then(() => { if (!strokes && !done) paint(); }).catch(() => {});
  }

  function pos(e) {
    const r = cv.getBoundingClientRect();
    return [(e.clientX - r.left) * W / (r.width || W), (e.clientY - r.top) * H / (r.height || H)];
  }
  function cleared() {
    const d = x.getImageData(0, 0, W, H).data;
    let c = 0, n = 0;
    for (let i = 3; i < d.length; i += 64) { n++; if (d[i] < 20) c++; }
    return c / n;
  }
  function finish() {
    if (done) return;
    done = true;
    cv.classList.add('done');
    holder.classList.add('revealed');
    note.textContent = 'See you on 12 December';
    if (btn) btn.hidden = true;
    confetti(holder, 36);
  }
  function scratchAt(e) {
    if (!down || done) return;
    e.preventDefault();
    const [a, b] = pos(e);
    x.beginPath(); x.arc(a, b, 18, 0, 7); x.fill();
    if (++strokes % 10 === 0 && cleared() > 0.5) finish();
  }
  cv.addEventListener('pointerdown', e => { down = true; try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } scratchAt(e); });
  cv.addEventListener('pointermove', scratchAt);
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => cv.addEventListener(t, () => { down = false; }));
  if (btn) btn.addEventListener('click', () => { x.fillRect(0, 0, W, H); finish(); });
  window.__autoScratch = () => { x.fillRect(0, 0, W, H); finish(); };
})();

function confetti(host, n) {
  if (reduceMotion) return;
  const cols = ['#c9a96a', '#ecd8a4', '#fffaf0', '#1f4733'];
  const r = host.getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const d = document.createElement('i');
    d.className = 'cf';
    const a = Math.random() * 6.283, m = 70 + Math.random() * 150;
    d.style.left = (r.left + r.width / 2) + 'px';
    d.style.top = (r.top + r.height / 2) + 'px';
    d.style.background = cols[i % cols.length];
    d.style.setProperty('--dx', Math.cos(a) * m + 'px');
    d.style.setProperty('--dy', Math.sin(a) * m + 'px');
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 1400);
  }
}

/* ---------- countdown ---------- */
(function countdown() {
  const label = $('#cdn');
  const pad = n => String(n).padStart(2, '0');
  const els = { d: $('#d'), h: $('#h'), m: $('#m'), s: $('#s') };
  let first = true;
  function tick() {
    const s = Math.max(0, Math.floor((WEDDING_TIME - Date.now()) / 1000));
    const vals = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
    for (const k in vals) {
      const el = els[k], t = pad(vals[k]);
      if (el.textContent !== t) {
        el.textContent = t;
        if (!first && !reduceMotion) { el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); }
      }
    }
    first = false;
    if (s === 0) {
      label.textContent = 'The celebration has begun ✦';
      clearInterval(timer);
    }
  }
  const timer = setInterval(tick, 1000);
  tick();
})();

/* ---------- gallery lightbox ---------- */
(function lightbox() {
  const lb = $('#lb');
  const img = $('img', lb);
  const cap = $('figcaption', lb);
  const close = $('.lb-x', lb);
  let opener = null;

  function open(btn) {
    opener = btn;
    img.src = btn.dataset.src;
    img.alt = btn.dataset.cap || '';
    cap.textContent = btn.dataset.cap || '';
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    close.focus();
  }
  function shut() {
    if (lb.hidden) return;
    lb.hidden = true;
    img.removeAttribute('src');
    document.body.style.overflow = '';
    if (opener) opener.focus();
  }
  $$('.zoom').forEach(b => b.addEventListener('click', () => open(b)));
  close.addEventListener('click', shut);
  lb.addEventListener('click', e => { if (e.target === lb) shut(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });
})();
