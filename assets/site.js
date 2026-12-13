(function () {
  // Fade each photo in once it has loaded (see "Calm loading" in styles.css).
  Array.prototype.forEach.call(document.querySelectorAll('.ph img'), function (im) {
    function done() { im.classList.add('is-loaded'); }
    if (im.complete && im.naturalWidth) done(); else { im.addEventListener('load', done); im.addEventListener('error', done); }
  });
  // Hero: a quiet slideshow. Pauses on hover and when motion is reduced.
  var slides = Array.prototype.slice.call(document.querySelectorAll('.hero__slide'));
  if (slides.length) initHero();
  function initHero() {
  var dotsWrap = document.querySelector('.hero__dots');
  var caption = document.querySelector('.hero__caption');
  var current = 0, timer = null;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var dots = slides.map(function (s, i) {
    var d = document.createElement('button');
    d.type = 'button';
    d.setAttribute('aria-label', 'Picture ' + (i + 1));
    d.addEventListener('click', function () { show(i); restart(); });
    dotsWrap.appendChild(d);
    return d;
  });
  function show(i) {
    current = (i + slides.length) % slides.length;
    slides.forEach(function (s, j) { s.classList.toggle('is-on', j === current); s.setAttribute('aria-hidden', String(j !== current)); });
    dots.forEach(function (d, j) { d.setAttribute('aria-current', String(j === current)); });
    if (caption) caption.textContent = slides[current].dataset.caption || '';
    // Fetch the next slide's photo now, so it is ready before it fades in.
    var next = slides[(current + 1) % slides.length].querySelector('img');
    if (next) next.loading = 'eager';
  }
  function restart() {
    clearInterval(timer);
    if (!reduce) timer = setInterval(function () { show(current + 1); }, 6000);
  }
  document.querySelector('.hero__arrow--prev').addEventListener('click', function () { show(current - 1); restart(); });
  document.querySelector('.hero__arrow--next').addEventListener('click', function () { show(current + 1); restart(); });
  var hero = document.querySelector('.hero');
  hero.addEventListener('mouseenter', function () { clearInterval(timer); });
  hero.addEventListener('mouseleave', restart);

  // Swipe: the photo follows the finger (or the mouse, dragged) and the
  // next or previous one slides in beside it. A short flick is enough.
  var drag = null, settling = false;
  function neighbour(dir) { return slides[(current + dir + slides.length) % slides.length]; }
  function place(el, x) { el.style.transform = 'translate3d(' + x + 'px,0,0)'; el.style.opacity = '1'; }
  function clearPlaces() { slides.forEach(function (s) { s.style.transform = ''; s.style.opacity = ''; }); }
  function begin(x, y) {
    if (settling || slides.length < 2) return;
    drag = { x0: x, y0: y, dx: 0, t0: Date.now(), axis: null, w: hero.clientWidth };
    [-1, 1].forEach(function (d) { var im = neighbour(d).querySelector('img'); if (im) im.loading = 'eager'; });
  }
  function move(x, y, ev) {
    if (!drag) return;
    var dx = x - drag.x0, dy = y - drag.y0;
    if (!drag.axis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      drag.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (drag.axis === 'y') { drag = null; return; } // let the page scroll
      clearInterval(timer);
      hero.classList.add('is-swiping');
    }
    if (ev && ev.cancelable) ev.preventDefault();
    drag.dx = dx;
    var dir = dx < 0 ? 1 : -1, other = neighbour(dir);
    slides.forEach(function (s) { if (s !== slides[current] && s !== other) { s.style.transform = ''; s.style.opacity = '0'; } });
    place(slides[current], dx);
    place(other, dx + dir * drag.w);
  }
  function end() {
    if (!drag) return;
    var d = drag; drag = null;
    if (!d.axis) return; // a tap, not a swipe
    var fast = Math.abs(d.dx) > 30 && Date.now() - d.t0 < 300;
    var go = Math.abs(d.dx) > d.w * 0.2 || fast;
    var dir = d.dx < 0 ? 1 : -1, other = neighbour(dir), target = go ? current + dir : current;
    settling = true;
    hero.classList.remove('is-swiping');
    hero.classList.add('is-settling');
    void hero.offsetWidth;
    place(slides[current], go ? -dir * d.w : 0);
    place(other, go ? 0 : dir * d.w);
    setTimeout(function () {
      hero.classList.remove('is-settling');
      hero.classList.add('is-swiping'); // no fade while we tidy up
      clearPlaces();
      show(target);
      void hero.offsetWidth;
      hero.classList.remove('is-swiping');
      settling = false;
      restart();
    }, reduce ? 0 : 380);
  }
  hero.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1 || e.target.closest('button')) { drag = null; return; }
    begin(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
  hero.addEventListener('touchmove', function (e) {
    if (e.touches.length !== 1) { drag = null; return; }
    move(e.touches[0].clientX, e.touches[0].clientY, e);
  }, { passive: false });
  hero.addEventListener('touchend', end);
  hero.addEventListener('touchcancel', end);
  hero.addEventListener('mousedown', function (e) {
    if (e.button !== 0 || e.target.closest('button')) return;
    e.preventDefault(); // no image drag ghost
    begin(e.clientX, e.clientY);
  });
  window.addEventListener('mousemove', function (e) { move(e.clientX, e.clientY, null); });
  window.addEventListener('mouseup', end);

  show(0); restart();
  }

  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');
  toggle.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  // A tap anywhere else closes the open menu.
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('is-open') && !e.target.closest('.menubar')) {
      nav.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false');
    }
  });
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { nav.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); }
  });
})();
