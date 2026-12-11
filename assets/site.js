(function () {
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
  show(0); restart();
  }

  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');
  toggle.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { nav.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); }
  });
})();
