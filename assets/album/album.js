/* The Album: a hardback book of Tom's photographs.
   Wide screens get a two-page spread whose pages turn; narrow screens get
   a deck of prints to swipe through. Both are built from window.TG_ALBUM
   (assets/album/photos.js), along with a contents grid and a larger view. */
(function () {
  var photos = window.TG_ALBUM || [];
  var book = document.querySelector('.book');
  var deck = document.querySelector('.deck__track');
  var grid = document.querySelector('.contents__grid');
  var viewer = document.querySelector('.viewer');
  var wide = window.matchMedia('(min-width: 900px)');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function ratio(p) { return p.w && p.h ? p.w / p.h : 4 / 3; }

  // One photograph, mounted like a print. `size` picks the large or thumb file.
  function picture(p, size) {
    if (p.src) {
      var src = size === 'thumb' && p.thumb ? p.thumb : p.src;
      return '<img src="' + esc(src) + '" alt="' + esc(p.alt || p.title) + '"' +
        (p.w ? ' width="' + p.w + '" height="' + p.h + '"' : '') + ' loading="lazy" decoding="async">';
    }
    return '<span class="ph" style="--wall:var(--' + esc(p.wall || 'primary') + ')">' +
      '<svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + esc(p.alt || 'Illustration: ' + p.title) + '">' +
      '<use href="#' + esc(p.scene) + '"/></svg></span>';
  }
  function print(p, i) {
    var tilt = [-0.7, 0.5, 0.9, -0.4][i % 4];
    return '<button type="button" class="print" style="--ar:' + ratio(p).toFixed(4) + ';--tilt:' + tilt + 'deg" data-zoom="' + i + '" aria-label="Enlarge: ' + esc(p.title) + '">' + picture(p, 'large') + '</button>';
  }
  function caption(p) {
    return '<figcaption><span class="cap__title">' + esc(p.title) + '</span>' +
      (p.place ? '<span class="cap__place">' + esc(p.place) + '</span>' : '') + '</figcaption>';
  }

  // ---------- Book (wide screens) ----------
  var seal = '<svg viewBox="0 0 1990 1990" aria-hidden="true"><use href="#tg-seal"/></svg>';
  var faces = [];
  faces.push('<div class="page page--cover"><div class="cover__frame">' +
    '<span class="cover__seal">' + seal + '</span>' +
    '<span class="cover__name">Tom Goodman</span>' +
    '<span class="cover__title">The Album</span>' +
    '<span class="cover__hint">Open</span></div></div>');
  faces.push('<div class="page page--paper page--intro"><div>' +
    '<span class="eyebrow">Painter &amp; Decorator</span>' +
    '<h2>Rooms we have painted</h2>' +
    '<p>A few of the homes, hotels and spaces Tom has prepared and finished. Turn the pages, or choose one from the contents below.</p>' +
    '</div></div>');
  // Scrapbook pages: each job's photos, two to a page, laid out loosely.
  // Slots are in % of the page: left and width of its width, top of its height.
  // A page is 4:5, so a print's height in % of the page height is w / ar / 1.25.
  function isLand(p) { return ratio(p) >= 1; }
  function slotsFor(group, titled) {
    var s = titled ? 17 : 7;
    if (group.length === 1) {
      return isLand(group[0]) ? [{ l: 8, t: s + 12, w: 84 }] : [{ l: 25, t: s, w: 50 }];
    }
    var a = isLand(group[0]), b = isLand(group[1]);
    if (a && b) return [{ l: 5, t: s, w: 70 }, { l: 25, t: s + 40, w: 70 }];
    if (!a && !b) return [{ l: 5, t: s, w: 42 }, { l: 53, t: s + 8, w: 42 }];
    return [{ l: 5, t: s, w: 62 }, { l: 58, t: s + 21, w: 36 }]; // landscape first, portrait tucked under
  }
  var pages = [];
  var jobs = [];
  photos.forEach(function (p, i) {
    var last = jobs[jobs.length - 1];
    if (!last || last.name !== (p.job || '')) jobs.push(last = { name: p.job || '', kind: p.kind || '', items: [] });
    last.items.push(i);
  });
  jobs.forEach(function (job) {
    var items = job.items.slice();
    // Put a landscape ahead of a portrait when they share a page.
    for (var k = 0; k < items.length; k += 2) {
      if (items[k + 1] != null && !isLand(photos[items[k]]) && isLand(photos[items[k + 1]])) {
        var t = items[k]; items[k] = items[k + 1]; items[k + 1] = t;
      }
    }
    for (var j = 0; j < items.length; j += 2) {
      pages.push({ job: j === 0 ? job : null, items: items.slice(j, j + 2) });
    }
  });
  var tilts = [-2.2, 1.6, -1.1, 2.4, -1.8, 0.9];
  pages.forEach(function (pg, n) {
    var group = pg.items.map(function (i) { return photos[i]; });
    var slots = slotsFor(group, !!pg.job);
    var html = '<div class="page page--paper page--scrap">';
    if (pg.job) html += '<header class="scrap__head"><span class="eyebrow">' + esc(pg.job.kind) + '</span><h2>' + esc(pg.job.name) + '</h2></header>';
    pg.items.forEach(function (i, k) {
      var p = photos[i], sl = slots[k];
      var h = sl.w / ratio(p) / 1.25;
      var style = 'left:' + sl.l + '%;top:' + sl.t + '%;width:' + sl.w + '%;--ar:' + ratio(p).toFixed(4) + ';--tilt:' + tilts[(i + k) % tilts.length] + 'deg';
      var hold = (i % 3 === 1) ? ' print--tape' : '';
      html += '<button type="button" class="print print--scrap' + hold + '" style="' + style + '" data-zoom="' + i + '" aria-label="Enlarge: ' + esc(p.title) + '">' + picture(p, 'large') + '</button>';
      html += '<p class="scrap__cap" style="left:' + sl.l + '%;top:' + (sl.t + h + 2.2).toFixed(1) + '%;width:' + sl.w + '%"><span class="cap__title">' + esc(p.title) + '</span>' +
        (p.place ? ' <span class="cap__place">' + esc(p.place) + '</span>' : '') + '</p>';
    });
    html += '<span class="folio">' + (n + 1) + '</span></div>';
    faces.push(html);
  });
  if (faces.length % 2) faces.push('<div class="page page--paper page--blank"></div>');
  faces.push('<div class="page page--paper page--outro"><div>' +
    '<span class="eyebrow">Book a visit</span>' +
    '<h2>Like what you see?</h2>' +
    '<p>Tell us about your rooms. Tom will visit, listen, and send a clear proposal.</p>' +
    '<a class="btn" href="index.html#contact">Get in touch</a></div></div>');
  faces.push('<div class="page page--cover page--back"><span class="cover__seal cover__seal--small">' + seal + '</span></div>');

  var leaves = [];
  for (var f = 0; f < faces.length; f += 2) {
    var leaf = document.createElement('div');
    leaf.className = 'leaf';
    leaf.innerHTML = '<div class="face face--front">' + faces[f] + '</div><div class="face face--back">' + faces[f + 1] + '</div>';
    book.appendChild(leaf);
    leaves.push(leaf);
  }
  var L = leaves.length;
  var cur = 0; // how many leaves have been turned

  var status = document.querySelector('.album__status');
  var prevBtn = document.querySelector('[data-prev]');
  var nextBtn = document.querySelector('[data-next]');

  function layout(moving) {
    leaves.forEach(function (leaf, i) {
      var turned = i < cur;
      leaf.classList.toggle('is-turned', turned);
      leaf.style.zIndex = i === moving ? L + 2 : (turned ? i + 1 : L - i);
      leaf.querySelector('.face--front').setAttribute('aria-hidden', String(turned || i !== cur));
      leaf.querySelector('.face--back').setAttribute('aria-hidden', String(!turned || i !== cur - 1));
    });
    book.dataset.state = cur === 0 ? 'closed' : cur === L ? 'end' : 'open';
    if (wide.matches) {
      prevBtn.disabled = cur === 0;
      nextBtn.disabled = cur === L;
      status.textContent = cur === 0 ? 'Cover' : cur === L ? 'Back cover' : spreadLabel();
    }
  }
  function spreadLabel() {
    var a = 2 * cur - 1, b = 2 * cur; // face indexes on the left and right
    var nums = [a, b].map(function (f) { return f - 1; }).filter(function (n) { return n >= 1 && n <= pages.length; });
    if (!nums.length) return cur === 1 ? 'Introduction' : 'The end';
    return (nums.length === 2 ? 'Pages ' + nums[0] + ' and ' + nums[1] : 'Page ' + nums[0]) + ' of ' + pages.length;
  }
  var settleTimer;
  function turnTo(n) {
    n = Math.max(0, Math.min(L, n));
    if (n === cur) return;
    var moving = n > cur ? cur : n; // the leaf that travels on a single turn
    cur = n;
    layout(moving);
    clearTimeout(settleTimer);
    settleTimer = setTimeout(function () { layout(-1); }, reduce ? 0 : 950);
  }
  prevBtn.addEventListener('click', function () { wide.matches ? turnTo(cur - 1) : deckStep(-1); });
  nextBtn.addEventListener('click', function () { wide.matches ? turnTo(cur + 1) : deckStep(1); });

  book.addEventListener('click', function (e) {
    if (e.target.closest('a, button')) return;
    var face = e.target.closest('.face');
    if (!face) return;
    turnTo(face.classList.contains('face--front') ? cur + 1 : cur - 1);
  });

  // Swipe to turn on touch screens wide enough for the book.
  var sx = null;
  book.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  book.addEventListener('touchend', function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 40) turnTo(cur + (dx < 0 ? 1 : -1));
    sx = null;
  });

  document.addEventListener('keydown', function (e) {
    if (viewer.open || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'ArrowRight') { wide.matches ? turnTo(cur + 1) : deckStep(1); }
    if (e.key === 'ArrowLeft') { wide.matches ? turnTo(cur - 1) : deckStep(-1); }
  });

  function bookShowPhoto(i) {
    var pg = 0;
    pages.forEach(function (p, n) { if (p.items.indexOf(i) > -1) pg = n; });
    var f = 2 + pg; turnTo(f % 2 ? (f + 1) / 2 : f / 2);
  }

  // ---------- Deck of prints (narrow screens) ----------
  deck.innerHTML = photos.map(function (p, i) {
    return '<figure class="sheet" data-photo="' + i + '" style="--ar:' + ratio(p).toFixed(4) + '"><div class="mount">' + print(p, i) + '</div>' + caption(p) +
      '<span class="folio">' + (i + 1) + ' / ' + photos.length + '</span></figure>';
  }).join('');
  var sheets = Array.prototype.slice.call(deck.children);
  function deckIndex() { return Math.round(deck.scrollLeft / (deck.clientWidth || 1)); }
  function deckGo(i, smooth) {
    i = Math.max(0, Math.min(sheets.length - 1, i));
    deck.scrollTo({ left: i * deck.clientWidth, behavior: smooth && !reduce ? 'smooth' : 'auto' });
  }
  function deckStep(d) { deckGo(deckIndex() + d, true); }
  function deckStatus() {
    if (wide.matches) return;
    var i = deckIndex();
    status.textContent = 'Photograph ' + (i + 1) + ' of ' + photos.length;
    prevBtn.disabled = i === 0;
    nextBtn.disabled = i === sheets.length - 1;
  }
  deck.addEventListener('scroll', function () { window.requestAnimationFrame(deckStatus); }, { passive: true });

  // ---------- Contents ----------
  grid.innerHTML = photos.map(function (p, i) {
    return '<li><button type="button" data-goto="' + i + '" aria-label="Go to photograph ' + (i + 1) + ', ' + esc(p.title) + '">' +
      '<span class="thumb">' + picture(p, 'thumb') + '</span><span class="thumb__num">' + (i + 1) + '</span></button></li>';
  }).join('');
  grid.addEventListener('click', function (e) {
    var b = e.target.closest('[data-goto]');
    if (!b) return;
    var i = +b.dataset.goto;
    document.getElementById('album').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    if (wide.matches) bookShowPhoto(i); else deckGo(i, false);
  });

  // ---------- Larger view ----------
  var vIndex = 0;
  var vFig = viewer.querySelector('.viewer__figure');
  function showLarge(i) {
    vIndex = (i + photos.length) % photos.length;
    var p = photos[vIndex];
    vFig.innerHTML = '<div class="viewer__frame"><span class="viewer__pic" style="--ar:' + ratio(p).toFixed(4) + '">' + picture(p, 'large') + '</span></div>' +
      '<figcaption><span class="cap__title">' + esc(p.title) + '</span>' + (p.place ? '<span class="cap__place">' + esc(p.place) + '</span>' : '') +
      '<span class="viewer__count">' + (vIndex + 1) + ' / ' + photos.length + '</span></figcaption>';
  }
  document.addEventListener('click', function (e) {
    var z = e.target.closest('[data-zoom]');
    if (!z) return;
    e.stopPropagation();
    showLarge(+z.dataset.zoom);
    viewer.showModal();
    // Grow the picture out of the print that was clicked.
    var from = z.getBoundingClientRect();
    var pic = viewer.querySelector('.viewer__pic');
    var to = pic.getBoundingClientRect();
    if (!reduce && pic.animate && to.width) {
      var dx = from.left + from.width / 2 - (to.left + to.width / 2);
      var dy = from.top + from.height / 2 - (to.top + to.height / 2);
      var sc = from.width / to.width;
      pic.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sc + ')' }, { transform: 'none' }],
        { duration: 420, easing: 'cubic-bezier(.2,.6,.2,1)' });
      viewer.animate([{ backgroundColor: 'rgba(0,0,0,0)' }, {}], { duration: 420, easing: 'ease-out' });
    }
  });
  viewer.querySelector('[data-close]').addEventListener('click', function () { viewer.close(); });
  viewer.querySelector('[data-vprev]').addEventListener('click', function () { showLarge(vIndex - 1); });
  viewer.querySelector('[data-vnext]').addEventListener('click', function () { showLarge(vIndex + 1); });
  viewer.addEventListener('click', function (e) { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') showLarge(vIndex + 1);
    if (e.key === 'ArrowLeft') showLarge(vIndex - 1);
  });
  viewer.addEventListener('close', function () {
    // Keep the book or deck in step with where the viewer was left.
    if (wide.matches) bookShowPhoto(vIndex); else deckGo(vIndex, false);
  });

  function refresh() { if (wide.matches) layout(-1); else deckStatus(); }
  wide.addEventListener('change', refresh);
  window.addEventListener('resize', function () { if (!wide.matches) deckStatus(); });
  layout(-1);
  refresh();
})();
