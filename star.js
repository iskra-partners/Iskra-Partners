// Accueil : l'etoile d'ISKRA, dessinee sur un canevas pour rester nette a toute taille.
// Au repos elle respire, envoie des ondes et des etincelles ; au defilement elle
// grandit jusqu'a couvrir l'ecran. Sans JavaScript ou si l'utilisateur limite les
// animations, l'etoile fixe de la feuille de style reste en place.
(function () {
  const hero = document.querySelector('.hero.is-cover');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext && canvas.getContext('2d');
  if (!hero || !ctx || !window.Path2D || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const X0 = 532, W0 = 374, H0 = 385;
  const shape = new Path2D('M719.43,0.00C719.72,6.82,720.44,27.27,721.17,40.90C721.89,54.52,722.18,68.23,723.78,81.75C725.37,95.27,726.42,109.35,730.73,122.04C735.05,134.72,740.76,148.36,749.67,157.87C758.57,167.38,771.74,174.23,784.18,179.07C796.61,183.92,810.79,185.11,824.27,186.93C837.76,188.76,851.47,189.19,865.08,190.04C878.70,190.88,899.16,191.67,905.97,192.00C899.14,192.33,878.64,193.11,865.00,193.95C851.36,194.79,837.62,195.24,824.11,197.06C810.60,198.89,796.37,200.04,783.93,204.90C771.49,209.77,758.31,216.67,749.46,226.24C740.61,235.81,735.10,249.58,730.85,262.32C726.59,275.07,725.55,289.16,723.94,302.71C722.34,316.26,721.96,329.98,721.21,343.63C720.46,357.28,719.74,377.78,719.44,384.61C719.15,377.78,718.48,357.28,717.71,343.64C716.93,329.99,716.42,316.29,714.80,302.74C713.19,289.19,712.24,275.10,708.01,262.35C703.78,249.60,698.29,235.82,689.45,226.24C680.61,216.67,667.40,209.78,654.95,204.92C642.51,200.06,628.29,198.92,614.78,197.08C601.27,195.24,587.55,194.70,573.91,193.85C560.27,193.00,539.77,192.31,532.94,192.00C539.75,191.67,560.21,190.90,573.82,190.05C587.44,189.19,601.14,188.68,614.62,186.86C628.11,185.03,642.30,183.92,654.73,179.09C667.16,174.26,680.31,167.37,689.22,157.86C698.12,148.35,703.86,134.73,708.16,122.04C712.45,109.35,713.38,95.25,714.98,81.73C716.59,68.21,717.03,54.52,717.77,40.90C718.52,27.28,719.15,6.82,719.43,0.00Z');
  const pin = document.createElement('div');
  pin.className = 'star-pin';
  hero.before(pin); pin.append(hero);
  canvas.setAttribute('aria-hidden', 'true');
  hero.prepend(canvas);
  const next = document.querySelector('.home-practices');
  next.classList.add('after-star');

  let w = 0, h = 0, view = 0, dpr = 1, size = 0, cx = 0, cy = 0;
  let px = 0, py = 0, tx = 0, ty = 0;
  const sparks = [];
  const rnd = function (a, b) { return a + Math.random() * (b - a); };

  function spark(s, anywhere) {
    // une etincelle part de l'etoile et derive dans le bleu
    const a = rnd(0, Math.PI * 2), r = size * rnd(0.08, 0.3);
    s.x = anywhere ? rnd(0, w) : cx + Math.cos(a) * r;
    s.y = anywhere ? rnd(0, h) : cy + Math.sin(a) * r;
    const v = rnd(7, 26);
    s.vx = anywhere ? rnd(-9, -2) : Math.cos(a) * v - 7; s.vy = anywhere ? rnd(-5, 5) : Math.sin(a) * v;
    s.life = anywhere ? rnd(0, 1) : 0; s.span = rnd(7, 15);
    s.r = rnd(5, 15); s.z = rnd(0.4, 1.6); s.spin = rnd(-0.25, 0.25); s.tw = rnd(0, 6);
    return s;
  }
  function resize() {
    if (hero.clientWidth === w) return;
    w = hero.clientWidth; h = hero.clientHeight; view = window.innerHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = w * dpr; canvas.height = h * dpr;
    if (w > 900) { size = Math.min(w * 0.62, view * 1.2, 1080); cx = w * 0.82; cy = h * 0.53; }
    else { size = Math.max(250, Math.min(view - 290, 460)); cx = w + 120 - size / 2; cy = view + 70 - size / 2; }
    sparks.length = 0;
    const n = w > 900 ? 46 : 24;
    for (let i = 0; i < n; i++) sparks.push(spark({}, true));
  }
  function star(x, y, s, sx, rot, paint) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s / W0 * sx, s / W0); ctx.translate(-X0 - W0 / 2, -H0 / 2);
    paint(s / W0);
    ctx.restore();
  }
  function glow(x, y, r, color) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color); g.addColorStop(1, color.replace(/[\d.]+\)$/, '0)'));
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  }

  let born = 0, last = 0, running = false;
  function frame(now) {
    if (!running) return;
    if (!born) born = now;
    const t = (now - born) / 1000, dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    const run = pin.offsetHeight - h;
    const p = Math.min(1, Math.max(0, window.scrollY / run));
    px += (tx - px) * 0.05; py += (ty - py) * 0.05;
    hero.style.setProperty('--text', Math.max(0, 1 - p * 3.2).toFixed(3));
    const show = Math.min(1, Math.max(0, (p - 0.78) / 0.2));
    next.style.opacity = show; next.style.visibility = show ? 'visible' : 'hidden';
    hero.style.setProperty('--lift', (-p * 130).toFixed(1) + 'px');

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#021f59'; ctx.fillRect(0, 0, w, h);
    // le bleu bouge : des nappes plus claires se deplacent lentement
    const m = Math.max(w, h);
    glow(w * (0.72 + 0.16 * Math.sin(t * 0.21)) + px * 50, h * (0.42 + 0.24 * Math.cos(t * 0.17)) + py * 50, m * 0.62, 'rgba(46,76,142,0.62)');
    glow(w * (0.18 + 0.16 * Math.cos(t * 0.15)), h * (0.85 + 0.16 * Math.sin(t * 0.19)), m * 0.5, 'rgba(10,45,117,0.95)');
    glow(w * (0.45 + 0.28 * Math.sin(t * 0.12 + 2)), h * (0.05 + 0.12 * Math.sin(t * 0.23)), m * 0.36, 'rgba(127,145,176,0.22)');

    const e = Math.min(1, t / 1.7), come = 1 - Math.pow(1 - e, 4);
    const grow = Math.pow(Math.min(1, p / 0.86), 2);
    const mid = Math.min(1, p * 1.25), ease = mid * mid * (3 - 2 * mid);
    const x = cx + (w / 2 - cx) * ease + px * -26 * (1 - p), y = cy + (h / 2 - cy) * ease + py * -20 * (1 - p);
    const full = Math.hypot(w, h) * 5.2 / size;
    const breath = 1 + 0.022 * Math.sin(t * 1.1);
    const s = size * breath * (0.2 + 0.8 * come) * Math.pow(full, grow);
    const rot = (1 - come) * -1.1 + Math.sin(t * 0.5) * 0.045 + p * 0.5;
    // toutes les neuf secondes, l'etoile tourne sur elle-meme
    const c = (t - 4) % 9, q = t > 4 && c < 1.8 ? c / 1.8 : 0;
    const turn = q ? Math.cos((q * q * (3 - 2 * q)) * Math.PI * 2) : 1;
    const sx = p > 0.02 ? 1 : turn;

    // ondes : le contour de l'etoile se propage dans le bleu
    for (let i = 0; i < 4; i++) {
      const f = ((t * 0.11 + i / 4) % 1), a = Math.sin(Math.PI * Math.min(1, f * 1.15)) * (w > 900 ? 0.34 : 0.2) * come * (1 - p);
      if (a <= 0.004) continue;
      star(x, y, size * (0.9 + f * 1.9), 1, rot, function (k) { ctx.lineWidth = 1.4 / k; ctx.strokeStyle = 'rgba(201,210,230,' + a.toFixed(3) + ')'; ctx.stroke(shape); });
    }
    // etincelles
    sparks.forEach(function (o) {
      o.life += dt / o.span; if (o.life >= 1) spark(o, false);
      o.x += o.vx * dt; o.y += o.vy * dt;
      const a = Math.sin(Math.PI * o.life) * (0.45 + 0.4 * Math.sin(t * 1.9 + o.tw)) * come * ((w > 900 ? o.x < w * 0.48 : o.y < view * 0.55) ? 0.25 : 1);
      if (a > 0.02) star(o.x + px * -46 * o.z, o.y + py * -46 * o.z, o.r * 2, 1, o.spin * t, function () { ctx.fillStyle = 'rgba(255,255,255,' + Math.min(0.9, a).toFixed(3) + ')'; ctx.fill(shape); });
    });
    // halo puis etoile, avec un reflet qui la traverse
    glow(x, y, size * 0.62, 'rgba(201,210,230,' + (0.26 * come * (1 - p)).toFixed(3) + ')');
    star(x, y, s, Math.abs(sx) < 0.03 ? 0.03 : sx, rot, function () {
      const g = ctx.createLinearGradient(X0, 0, X0 + W0, H0), b = ((t * 0.16) % 1) * 1.8 - 0.4;
      const at = function (v) { return Math.min(1, Math.max(0, v)); };
      g.addColorStop(at(b - 0.16), '#fff'); g.addColorStop(at(b), p > 0.5 ? '#fff' : '#b9c5de'); g.addColorStop(at(b + 0.16), '#fff');
      ctx.fillStyle = g; ctx.fill(shape);
    });
    if (p > 0.8) { ctx.fillStyle = 'rgba(255,255,255,' + Math.min(1, (p - 0.8) / 0.06).toFixed(3) + ')'; ctx.fillRect(0, 0, w, h); }
    requestAnimationFrame(frame);
  }
  function play(on) { if (on && !running) { running = true; last = 0; requestAnimationFrame(frame); } else if (!on) running = false; }

  window.addEventListener('resize', resize);
  if (window.matchMedia('(hover: hover)').matches) window.addEventListener('pointermove', function (e) { tx = e.clientX / window.innerWidth - 0.5; ty = e.clientY / window.innerHeight - 0.5; }, { passive: true });
  resize();
  new IntersectionObserver(function (e) { play(e[0].isIntersecting); }).observe(pin);
})();
