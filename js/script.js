/* ===== Omar Walied — BIM MEP Portfolio ===== */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Year ---------- */
  $('#year').textContent = new Date().getFullYear();

  /* ---------- Mobile menu ---------- */
  const menuBtn = $('#menuBtn');
  const mobileMenu = $('#mobileMenu');
  menuBtn.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('hidden') === false;
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  $$('.mobile-link').forEach(a => a.addEventListener('click', () => {
    mobileMenu.classList.add('hidden');
    menuBtn.setAttribute('aria-expanded', 'false');
  }));

  /* ---------- Scroll: nav state, progress bar, back-to-top ---------- */
  const nav = $('#nav');
  const progress = $('#progress');
  const toTop = $('#toTop');
  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    nav.classList.toggle('scrolled', y > 40);
    progress.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
    toTop.classList.toggle('hidden', y < 600);
    toTop.classList.toggle('flex', y >= 600);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- Active nav link ---------- */
  const links = $$('.nav-link');
  const sections = links.map(l => $(l.getAttribute('href')));
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => s && spy.observe(s));

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  $$('.reveal').forEach(el => io.observe(el));

  /* ---------- Typed tagline ---------- */
  const typedEl = $('#typed');
  const phrases = ['Design • Coordinate • Optimize', 'HVAC • Fire Fighting • Plumbing', 'Revit • Navisworks • Forma'];
  if (reduceMotion) {
    typedEl.textContent = phrases[0];
  } else {
    let p = 0, i = 0, del = false;
    const tick = () => {
      const word = phrases[p];
      typedEl.textContent = word.slice(0, i);
      if (!del && i < word.length) { i++; setTimeout(tick, 70); }
      else if (!del) { del = true; setTimeout(tick, 1800); }
      else if (i > 0) { i--; setTimeout(tick, 35); }
      else { del = false; p = (p + 1) % phrases.length; setTimeout(tick, 350); }
    };
    tick();
  }

  /* ---------- Cursor glow ---------- */
  const glow = $('#glow');
  if (glow && !reduceMotion) {
    window.addEventListener('pointermove', e => {
      glow.style.left = e.clientX + 'px';
      glow.style.top = e.clientY + 'px';
    }, { passive: true });
  }

  /* ---------- Contact form -> mailto ---------- */
  $('#contactForm').addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const subject = encodeURIComponent(`Portfolio inquiry from ${f.get('name')}`);
    const body = encodeURIComponent(`${f.get('message')}\n\n— ${f.get('name')} (${f.get('email')})`);
    window.location.href = `mailto:omarwalled16@gmail.com?subject=${subject}&body=${body}`;
  });

  /* ---------- Hero canvas: blueprint grid + animated MEP pipes ---------- */
  const canvas = $('#bg');
  const ctx = canvas.getContext('2d');
  let W, H, dpr, pipes = [];
  const COLORS = ['#3b82f6', '#3b82f6', '#e2533b', '#8a94a8'];
  const GRID = 48;

  const rand = (a, b) => Math.random() * (b - a) + a;

  function makePipe() {
    // orthogonal route made of horizontal/vertical segments snapped to grid
    const horizontalStart = Math.random() > 0.35;
    let x = Math.round(rand(0, W) / GRID) * GRID;
    let y = Math.round(rand(0, H) / GRID) * GRID;
    const pts = [[x, y]];
    let horiz = horizontalStart;
    const segs = Math.floor(rand(3, 6));
    for (let i = 0; i < segs; i++) {
      const len = Math.round(rand(2, 7)) * GRID * (Math.random() > 0.5 ? 1 : -1);
      if (horiz) x += len; else y += len;
      pts.push([x, y]);
      horiz = !horiz;
    }
    let total = 0;
    const lens = [];
    for (let i = 1; i < pts.length; i++) {
      const l = Math.abs(pts[i][0] - pts[i - 1][0]) + Math.abs(pts[i][1] - pts[i - 1][1]);
      lens.push(l); total += l;
    }
    return {
      pts, lens, total,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      width: rand(1.5, 3.5),
      pulse: rand(0, total),
      speed: rand(40, 90)
    };
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect();
    W = r.width; H = r.height;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.max(7, Math.round(W / 140));
    pipes = Array.from({ length: count }, makePipe);
    drawStatic();
  }

  function strokePipe(p, alpha) {
    ctx.beginPath();
    ctx.moveTo(p.pts[0][0], p.pts[0][1]);
    for (let i = 1; i < p.pts.length; i++) {
      // rounded elbows
      const [cx, cy] = p.pts[i];
      if (i < p.pts.length - 1) {
        const [px, py] = p.pts[i - 1];
        const [nx, ny] = p.pts[i + 1];
        const r = 14;
        const a = [cx - Math.sign(cx - px) * Math.min(r, Math.abs(cx - px) / 2), cy - Math.sign(cy - py) * Math.min(r, Math.abs(cy - py) / 2)];
        const b = [cx + Math.sign(nx - cx) * Math.min(r, Math.abs(nx - cx) / 2), cy + Math.sign(ny - cy) * Math.min(r, Math.abs(ny - cy) / 2)];
        ctx.lineTo(a[0], a[1]);
        ctx.quadraticCurveTo(cx, cy, b[0], b[1]);
      } else ctx.lineTo(cx, cy);
    }
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = p.color;
    ctx.lineWidth = p.width;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function drawGrid() {
    ctx.strokeStyle = 'rgba(120,150,200,0.07)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= W; x += GRID) { ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, H); }
    for (let y = 0; y <= H; y += GRID) { ctx.moveTo(0, y + .5); ctx.lineTo(W, y + .5); }
    ctx.stroke();
  }

  function pointAt(p, d) {
    d = ((d % p.total) + p.total) % p.total;
    for (let i = 0; i < p.lens.length; i++) {
      if (d <= p.lens[i]) {
        const t = d / p.lens[i];
        return [p.pts[i][0] + (p.pts[i + 1][0] - p.pts[i][0]) * t, p.pts[i][1] + (p.pts[i + 1][1] - p.pts[i][1]) * t];
      }
      d -= p.lens[i];
    }
    return p.pts[0];
  }

  function drawStatic() {
    ctx.clearRect(0, 0, W, H);
    drawGrid();
    pipes.forEach(p => strokePipe(p, 0.28));
  }

  let last = performance.now(), running = true;
  function frame(now) {
    if (!running) return;
    const dt = (now - last) / 1000; last = now;
    ctx.clearRect(0, 0, W, H);
    drawGrid();
    pipes.forEach(p => {
      strokePipe(p, 0.28);
      p.pulse += p.speed * dt;
      const [x, y] = pointAt(p, p.pulse);
      const g = ctx.createRadialGradient(x, y, 0, x, y, 16);
      g.addColorStop(0, p.color); g.addColorStop(1, 'transparent');
      ctx.globalAlpha = 0.9; ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, 16, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    });
    requestAnimationFrame(frame);
  }

  let rt;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 150); });
  resize();

  if (!reduceMotion) {
    requestAnimationFrame(frame);
    // pause when hero is off-screen
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
      else if (!e.isIntersecting) running = false;
    }).observe($('#home'));
  }
})();
