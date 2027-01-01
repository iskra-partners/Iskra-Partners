// Evenements des practices : une galerie de panneaux construite a partir de la
// liste HTML. Sans JavaScript, la liste reste lisible telle quelle.
document.querySelectorAll('[data-stage]').forEach(function (root) {
  const rows = Array.from(root.querySelectorAll('.ev-row'));
  const phone = window.matchMedia('(max-width: 900px)');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const stage = document.createElement('div');
  stage.className = 'stage is-waiting';
  let current = -1;

  // Copie un texte en gardant sa cle de traduction (FR / EN).
  function copy(from, cls) {
    const el = document.createElement('span');
    el.className = cls;
    el.textContent = from.textContent;
    if (from.dataset.i18n) el.dataset.i18n = from.dataset.i18n;
    return el;
  }

  const panels = rows.map(function (row, i) {
    const media = row.querySelectorAll('.ev-media');
    media[0].classList.add('ev-first');
    if (media[1]) row.classList.add('has-second');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'stage-panel';
    b.style.transitionDelay = i * 0.09 + 's';
    const img = media[0].querySelector('img').cloneNode();
    img.loading = 'eager'; img.alt = '';
    if (media[0].dataset.panel) b.classList.add('is-' + media[0].dataset.panel);
    const title = row.querySelector('h3');
    const front = document.createElement('span');
    front.className = 'stage-front';
    front.append(copy(row.querySelector('.ev-date'), 'stage-date'), copy(title, 'stage-title'));
    const side = copy(title, 'stage-side');
    side.setAttribute('aria-hidden', 'true');
    b.append(img, side, front);
    b.addEventListener('click', function () { go(i); });
    stage.append(b);
    return b;
  });

  const nav = document.createElement('div');
  nav.className = 'stage-nav';
  const count = document.createElement('span');
  count.className = 'stage-count';
  function arrow(label, glyph, dir) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = glyph; b.setAttribute('aria-label', label);
    b.addEventListener('click', function () { go((current + dir + rows.length) % rows.length); });
    return b;
  }
  nav.append(count, arrow('Previous', '\u2190', -1), arrow('Next', '\u2192', 1));
  root.closest('section').querySelector('.section-header').append(nav);

  function show(i) {
    if (i === current) return;
    current = i;
    panels.forEach(function (p, k) { p.classList.toggle('is-active', k === i); p.setAttribute('aria-pressed', k === i); });
    rows.forEach(function (r, k) { r.classList.toggle('is-active', k === i); });
    count.textContent = (i + 1) + ' / ' + rows.length;
  }
  function slideTo(i, smooth) {
    const p = panels[i];
    stage.scrollTo({ left: p.offsetLeft - (stage.clientWidth - p.offsetWidth) / 2, behavior: smooth && !calm.matches ? 'smooth' : 'auto' });
  }
  // Sur telephone le defilement decide du panneau actif ; ailleurs, le clic.
  function go(i) { if (phone.matches) slideTo(i, true); else show(i); }
  let queued = false;
  stage.addEventListener('scroll', function () {
    if (queued || !phone.matches) return;
    queued = true;
    requestAnimationFrame(function () {
      queued = false;
      const mid = stage.scrollLeft + stage.clientWidth / 2;
      let best = 0, gap = Infinity;
      panels.forEach(function (p, k) { const d = Math.abs(p.offsetLeft + p.offsetWidth / 2 - mid); if (d < gap) { gap = d; best = k; } });
      show(best);
    });
  }, { passive: true });
  phone.addEventListener('change', function () { if (phone.matches) slideTo(current, false); });

  // Adopt AI : les volets s'ouvrent un par un.
  root.querySelectorAll('.ev-points').forEach(function (list) {
    const items = Array.from(list.children);
    function open(item) {
      items.forEach(function (x) {
        const on = x === item && !x.classList.contains('is-open');
        x.classList.toggle('is-open', on);
        x.querySelector('button').setAttribute('aria-expanded', on);
      });
    }
    items.forEach(function (x) {
      const h = x.querySelector('h4'), p = x.querySelector('p');
      const b = document.createElement('button');
      b.type = 'button';
      const t = copy(h, ''); b.append(t);
      delete h.dataset.i18n; h.textContent = ''; h.append(b);
      const fold = document.createElement('div');
      fold.className = 'ev-fold'; p.before(fold); fold.append(p);
      b.addEventListener('click', function () { open(x); });
    });
    open(items[0]);
  });

  root.prepend(stage);
  root.classList.add('is-ready');
  // Un lien direct (#adopt-ai) ouvre le bon evenement.
  function fromHash(first) {
    const i = rows.findIndex(function (r) { return '#' + r.id === location.hash; });
    if (i < 0) { if (first) show(0); return; }
    show(i);
    if (phone.matches) slideTo(i, false);
    root.closest('section').scrollIntoView({ behavior: 'instant' });
  }
  fromHash(true);
  window.addEventListener('load', function () { fromHash(false); });
  window.addEventListener('hashchange', function () { fromHash(false); });

  // Les panneaux montent l'un apres l'autre a l'arrivee sur la section.
  function enter() {
    stage.classList.remove('is-waiting');
    setTimeout(function () { panels.forEach(function (p) { p.style.transitionDelay = ''; }); }, 1100);
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); enter(); } }, { threshold: 0.15 });
    io.observe(stage);
  } else enter();
});
