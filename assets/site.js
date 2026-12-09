(function () {
  var root = document.documentElement;
  var names = { A: 'Goodman Green', B: 'Midnight', C: 'Tobacco' };
  var buttons = document.querySelectorAll('[data-style]');
  var colourName = document.querySelector('[data-colour-name]');

  function setStyle(t, push) {
    root.setAttribute('data-theme', t);
    try { localStorage.setItem('tg-style', t); } catch (e) {}
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.style === t)); });
    if (colourName) colourName.textContent = names[t];
    if (push) {
      var url = new URL(location.href);
      url.searchParams.set('style', t);
      history.replaceState(null, '', url);
    }
  }

  setStyle(root.getAttribute('data-theme') || 'A', false);

  buttons.forEach(function (b) {
    b.addEventListener('click', function () { setStyle(b.dataset.style, true); });
  });

  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (/input|textarea|select/i.test(e.target.tagName)) return;
    var map = { '1': 'A', '2': 'B', '3': 'C', a: 'A', b: 'B', c: 'C' };
    var t = map[e.key.toLowerCase()];
    if (t) setStyle(t, true);
  });

  var sw = document.getElementById('switcher');
  var min = sw.querySelector('[data-min]');
  if (window.matchMedia('(max-width: 767px)').matches) { sw.classList.add('is-min'); min.textContent = 'Show'; }
  min.addEventListener('click', function () {
    var isMin = sw.classList.toggle('is-min');
    min.textContent = isMin ? 'Show' : 'Hide';
  });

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
