/* Photographs only: every album photo in a plain grid, grouped by job,
   with the same larger view as the album. Reads window.TG_ALBUM. */
(function () {
  var photos = window.TG_ALBUM || [];
  var wrap = document.querySelector('.photos');
  var viewer = document.querySelector('.viewer');
  var vFig = viewer.querySelector('.viewer__figure');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function ratio(p) { return p.w && p.h ? p.w / p.h : 4 / 3; }
  function img(p, src) {
    return '<img src="' + esc(src) + '" alt="' + esc(p.alt || p.title) + '"' +
      (p.w ? ' width="' + p.w + '" height="' + p.h + '"' : '') + ' loading="lazy" decoding="async">';
  }
  var html = '', last = null;
  photos.forEach(function (p, i) {
    if (!p.src) return;
    if ((p.job || '') !== last) {
      if (last !== null) html += '</ul></div>';
      last = p.job || '';
      html += '<div class="photos__job"><header class="photos__head"><span class="eyebrow">' + esc(p.kind) + '</span><h2>' + esc(p.job) + '</h2></header><ul class="photos__grid">';
    }
    html += '<li><button type="button" data-zoom="' + i + '" aria-label="Enlarge: ' + esc(p.title) + '"><span class="photos__pic">' + img(p, p.thumb || p.src) + '</span>' +
      '<span class="cap__title">' + esc(p.title) + '</span></button></li>';
  });
  if (last !== null) html += '</ul></div>';
  wrap.innerHTML = html;

  var vIndex = 0;
  function showLarge(i) {
    vIndex = (i + photos.length) % photos.length;
    var p = photos[vIndex];
    vFig.innerHTML = '<div class="viewer__frame"><span class="viewer__pic" style="--ar:' + ratio(p).toFixed(4) + '">' + img(p, p.src) + '</span></div>' +
      '<figcaption><span class="cap__title">' + esc(p.title) + '</span>' + (p.place ? '<span class="cap__place">' + esc(p.place) + '</span>' : '') +
      '<span class="viewer__count">' + (vIndex + 1) + ' / ' + photos.length + '</span></figcaption>';
  }
  wrap.addEventListener('click', function (e) {
    var z = e.target.closest('[data-zoom]');
    if (!z) return;
    showLarge(+z.dataset.zoom);
    viewer.showModal();
  });
  viewer.querySelector('[data-close]').addEventListener('click', function () { viewer.close(); });
  viewer.querySelector('[data-vprev]').addEventListener('click', function () { showLarge(vIndex - 1); });
  viewer.querySelector('[data-vnext]').addEventListener('click', function () { showLarge(vIndex + 1); });
  viewer.addEventListener('click', function (e) { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') showLarge(vIndex + 1);
    if (e.key === 'ArrowLeft') showLarge(vIndex - 1);
  });
  var sx = null;
  viewer.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  viewer.addEventListener('touchend', function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 40) showLarge(vIndex + (dx < 0 ? 1 : -1));
    sx = null;
  });
})();
