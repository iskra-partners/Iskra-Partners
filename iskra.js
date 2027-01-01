// Carrousels : defilement natif au doigt, plus des fleches et des points.
document.querySelectorAll('[data-slider]').forEach(function (root) {
  // Accueil : la barre est sous les cartes. Pages des practices : un evenement
  // a la fois, la barre se place a cote du titre et la hauteur suit le contenu.
  const solo = root.classList.contains('slider-track');
  const track = solo ? root : root.querySelector('.slider-track');
  const bar = document.createElement('div');
  bar.className = 'slider-bar';
  const dots = document.createElement('div');
  dots.className = 'slider-dots';
  dots.setAttribute('aria-hidden', 'true');
  function button(label, glyph, dir) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'slider-arrow'; b.textContent = glyph;
    b.setAttribute('aria-label', label);
    b.addEventListener('click', function () { go(page() + dir); });
    return b;
  }
  const prev = button('Previous', '\u2190', -1), next = button('Next', '\u2192', 1);
  bar.append(dots, prev, next);
  if (solo) root.closest('section').querySelector('.section-header').append(bar);
  else root.append(bar);
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  let pages = 0;
  function step() {
    const a = track.children[0], b = track.children[1];
    return b ? Math.abs(b.offsetLeft - a.offsetLeft) || track.clientWidth : track.clientWidth;
  }
  function page() {
    // Tout au bout, la derniere carte peut ne pas atteindre le bord gauche.
    if (track.scrollLeft >= track.scrollWidth - track.clientWidth - 4) return pages - 1;
    return Math.min(pages - 1, Math.round(track.scrollLeft / step()));
  }
  function go(i) { track.scrollTo({ left: Math.max(0, i) * step(), behavior: calm.matches ? 'auto' : 'smooth' }); }
  function paint() {
    const p = page();
    Array.from(dots.children).forEach(function (d, i) { d.classList.toggle('active', i === p); });
    if (solo) track.style.height = track.children[Math.max(0, p)].offsetHeight + 'px';
    prev.disabled = p <= 0; next.disabled = p >= pages - 1;
  }
  function layout() {
    const room = track.scrollWidth - track.clientWidth;
    pages = room > 4 ? Math.round(room / step()) + 1 : 1;
    bar.hidden = pages < 2;
    dots.replaceChildren();
    for (let i = 0; i < pages; i++) dots.append(document.createElement('span'));
    paint();
  }
  track.addEventListener('scroll', function () { requestAnimationFrame(paint); }, { passive: true });
  window.addEventListener('resize', layout);
  window.addEventListener('load', layout);
  if (solo && window.ResizeObserver) {
    const ro = new ResizeObserver(paint);
    Array.from(track.children).forEach(function (c) { ro.observe(c); });
  }
  layout();
});
