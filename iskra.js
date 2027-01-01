// Actualites des practices : une galerie de panneaux construite a partir de la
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

  root.prepend(stage);
  root.classList.add('is-ready');
  // Un lien direct (#adopt-ai) ouvre la bonne actualite.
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

// Services : des cartes qui s'empilent au defilement. Toutes prennent la hauteur
// de la plus haute ; si l'ecran est trop petit, elles restent simplement a la suite.
(function () {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stacks = Array.from(document.querySelectorAll('[data-stack]'));
  const steps = Array.from(document.querySelectorAll('[data-steps], [data-lit]'));
  if (!stacks.length && !steps.length) return;
  const bar = document.getElementById('mainNav');

  function measure() {
    stacks.forEach(function (st) {
      const cards = Array.from(st.children);
      st.classList.remove('is-stacked');
      cards.forEach(function (c) { c.style.minHeight = ''; });
      const h = Math.max.apply(null, cards.map(function (c) { return c.offsetHeight; }));
      const top = bar.offsetHeight + 12, gap = 12;
      if (calm || h + top + gap * cards.length > window.innerHeight) return;
      cards.forEach(function (c, i) { c.style.minHeight = h + 'px'; c.style.top = top + i * gap + 'px'; });
      st.classList.add('is-stacked');
    });
    paint();
  }
  function paint() {
    stacks.forEach(function (st) {
      const cards = Array.from(st.children), on = st.classList.contains('is-stacked');
      cards.forEach(function (c, i) {
        const next = cards[i + 1];
        let p = 0;
        if (on && next) p = Math.min(1, Math.max(0, 1 - (next.getBoundingClientRect().top - c.getBoundingClientRect().top) / c.offsetHeight));
        c.style.setProperty('--under', p.toFixed(3));
      });
    });
    const line = window.innerHeight * 0.62;
    steps.forEach(function (st) {
      const b = st.getBoundingClientRect();
      st.style.setProperty('--run', Math.min(1, Math.max(0, (line - b.top) / b.height)).toFixed(3));
      Array.from(st.children).forEach(function (c) { c.classList.toggle('is-lit', calm || c.getBoundingClientRect().top < line); });
    });
  }
  let queued = false;
  window.addEventListener('scroll', function () {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; paint(); });
  }, { passive: true });
  // Sur telephone, la barre du navigateur change la hauteur : on ne remesure que si la largeur ou la langue change.
  let width = 0, lang = '';
  function check() {
    const l = document.documentElement.lang;
    if (window.innerWidth === width && l === lang) return;
    width = window.innerWidth; lang = l; measure();
  }
  window.addEventListener('resize', check);
  window.addEventListener('load', measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  check();
})();

// Partenaires sur telephone : les cartes se glissent, et tous les logos servent
// de sommaire. Sur ordinateur, la grille reste telle quelle.
document.querySelectorAll('[data-rail]').forEach(function (rail) {
  const cards = Array.from(rail.children);
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const list = document.createElement('div');
  const full = rail.dataset.rail === 'index';
  list.className = full ? 'rail-index' : 'rail-dots';
  const marks = cards.map(function (card, i) {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', card.querySelector('h3').textContent);
    if (full) { const im = card.querySelector('.p-logo img').cloneNode(); im.alt = ''; b.append(im); }
    b.addEventListener('click', function () {
      rail.scrollTo({ left: card.offsetLeft - cards[0].offsetLeft, behavior: calm.matches ? 'auto' : 'smooth' });
    });
    list.append(b);
    return b;
  });
  if (full) rail.before(list); else rail.after(list);
  let now = -1, queued = false;
  function paint() {
    queued = false;
    let best = 0, gap = Infinity;
    cards.forEach(function (c, k) { const d = Math.abs(c.offsetLeft - cards[0].offsetLeft - rail.scrollLeft); if (d < gap) { gap = d; best = k; } });
    if (rail.scrollLeft > 0 && rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2) best = cards.length - 1;
    if (best === now) return;
    now = best;
    marks.forEach(function (m, k) { m.classList.toggle('is-on', k === best); m.setAttribute('aria-pressed', k === best); });
  }
  rail.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(paint); } }, { passive: true });
  paint();
});
