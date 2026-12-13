/* The Album: a hardback book of Tom's photographs.
   Wide screens get a two-page spread whose pages turn; narrow screens get
   the same pages one at a time. Both are built from window.TG_ALBUM
   (assets/album/photos.js), along with a full-screen mode and a larger view. */
(function () {
  var photos = window.TG_ALBUM || [];
  var book = document.querySelector('.book');
  var deck = document.querySelector('.deck__track');
  var viewer = document.querySelector('.viewer');
  var wide = window.matchMedia('(min-width: 900px)');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  // Load the photos inside `el` (a leaf of the book or the phone album).
  function hydrate(el) {
    if (!el || el.dataset.loaded) return;
    el.dataset.loaded = '1';
    el.querySelectorAll('img[data-src]').forEach(function (im) {
      im.addEventListener('load', function () { im.classList.add('is-loaded'); });
      if (im.dataset.srcset) im.srcset = im.dataset.srcset;
      im.src = im.dataset.src;
      if (im.complete && im.naturalWidth) im.classList.add('is-loaded');
    });
  }
  function ratio(p) { return p.w && p.h ? p.w / p.h : 4 / 3; }

  // One photograph, mounted like a print. `size` picks the large or thumb file.
  function picture(p, size, pct) {
    pct = pct || 60;
    if (p.src) {
      var src = size === 'thumb' && p.thumb ? p.thumb : p.src;
      // Prints on the album pages are small: give the browser 800 and 1400px
      // copies so it isn't shrinking a 2000px photo (which shimmers).
      var set = '';
      if (size === 'print' && p.mid && p.w) {
        var wd = function (edge) { return Math.round(p.w * Math.min(1, edge / Math.max(p.w, p.h))) + 'w'; };
        set = ' srcset="' + esc(p.thumb) + ' ' + wd(600) + ', ' + esc(p.small) + ' ' + wd(800) + ', ' + esc(p.mid) + ' ' + wd(1400) + ', ' + esc(p.src) + ' ' + wd(2000) + '"' +
          // pct: the print's width as a % of its page; a page is about half the
          // screen in the book and nearly all of it on a phone.
          ' sizes="(min-width: 900px) ' + (pct / 2).toFixed(1) + 'vw, ' + (pct * 0.92).toFixed(1) + 'vw"';
      }
      if (set) src = p.mid;
      // Album prints are stacked on top of each other, so the browser's own
      // lazy loading would fetch all of them at once. They carry data-src and
      // are loaded a page or two ahead of the reader (see hydrate below).
      var lazy = size === 'print';
      return '<img ' + (lazy ? 'data-' : '') + 'src="' + esc(src) + '"' + (lazy ? set.replace(' srcset=', ' data-srcset=') : set) +
        ' alt="' + esc(p.alt || p.title) + '"' +
        (p.w ? ' width="' + p.w + '" height="' + p.h + '"' : '') + ' decoding="async">';
    }
    return '<span class="ph" style="--wall:var(--' + esc(p.wall || 'primary') + ')">' +
      '<svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + esc(p.alt || 'Illustration: ' + p.title) + '">' +
      '<use href="#' + esc(p.scene) + '"/></svg></span>';
  }
  function print(p, i) {
    return '<button type="button" class="print" style="--ar:' + ratio(p).toFixed(4) + '" data-zoom="' + i + '" aria-label="Enlarge: ' + esc(p.title) + '">' + picture(p, 'print') + '</button>';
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
    '<p>A few of the homes, hotels and spaces Tom has prepared and finished. Turn the pages to look through, and tap a photo to see it larger.</p>' +
    '</div></div>');
  // Scrapbook pages: each job's photos, two to a page, laid out loosely.
  // Slots are in % of the page: left and width of its width, top of its height.
  // A page is 4:5, so a print's height in % of the page height is w / ar / 1.25.
  function isLand(p) { return ratio(p) >= 1; }
  // Clean layout: prints sit square to the page, centred, with even margins.
  // Two prints share a page side by side when both are portrait, otherwise stacked.
  var CAP = 9, GAP = 3;
  function hOf(p, w) { return w / ratio(p) / 1.25; }
  function slotsFor(group, titled) {
    var top = titled ? 22.5 : 7, bottom = 89, avail = bottom - top, k, out;
    if (group.length === 1) {
      var w1 = isLand(group[0]) ? 80 : 54, h1 = hOf(group[0], w1);
      k = Math.min(1, avail / (h1 + CAP)); w1 *= k; h1 *= k;
      return [{ l: (100 - w1) / 2, t: top + (avail - h1 - CAP) / 2, w: w1, h: h1 }];
    }
    var a = group[0], b = group[1];
    if (!isLand(a) && !isLand(b)) {
      var w = 39, h = Math.max(hOf(a, w), hOf(b, w));
      k = Math.min(1, avail / (h + CAP)); w *= k;
      var t2 = top + (avail - h * k - CAP) / 2;
      out = [{ l: 50 - 3 - w, t: t2, w: w }, { l: 53, t: t2, w: w }];
      out.forEach(function (o, i) { o.h = hOf(group[i], o.w); o.t = t2 + (h * k - o.h); });
      return out;
    }
    var wa = isLand(a) ? 80 : 34, wb = isLand(b) ? 80 : 34;
    var ha = hOf(a, wa), hb = hOf(b, wb), tot = ha + CAP + GAP + hb + CAP;
    k = Math.min(1, avail / tot); wa *= k; wb *= k; ha *= k; hb *= k;
    var t0 = top + (avail - (ha + CAP + GAP + hb + CAP)) / 2;
    return [{ l: (100 - wa) / 2, t: t0, w: wa, h: ha }, { l: (100 - wb) / 2, t: t0 + ha + CAP + GAP, w: wb, h: hb }];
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
  // `phone` leaves more room under each print, as captions wrap more on a small page.
  function scrapPage(pg, n, phone) {
    CAP = phone ? 14.5 : 9;
    var group = pg.items.map(function (i) { return photos[i]; });
    var slots = slotsFor(group, !!pg.job);
    var pair = group.length === 2 && !isLand(group[0]) && !isLand(group[1]);
    var html = '<div class="page page--paper page--scrap">';
    if (pg.job) html += '<header class="scrap__head"><span class="eyebrow">' + esc(pg.job.kind) + '</span><h2>' + esc(pg.job.name) + '</h2></header>';
    pg.items.forEach(function (i, k) {
      var p = photos[i], sl = slots[k];
      // The print and its caption share one column, so the caption always
      // starts below the print however tall the browser draws it.
      var cw = pair ? sl.w + 5 : phone ? 88 : Math.max(sl.w + 8, 84), cl = pair ? sl.l - 2.5 : (100 - cw) / 2;
      html += '<div class="scrap__slot" style="left:' + cl.toFixed(2) + '%;top:' + sl.t.toFixed(2) + '%;width:' + cw.toFixed(2) + '%">' +
        '<button type="button" class="print print--scrap" style="width:' + (sl.w / cw * 100).toFixed(2) + '%;--ar:' + ratio(p).toFixed(4) + '" data-zoom="' + i + '" aria-label="Enlarge: ' + esc(p.title) + '">' + picture(p, 'print', sl.w) + '</button>' +
        '<p class="scrap__cap"><span class="cap__title">' + esc(p.title) + '</span>' +
        (p.place ? '<span class="cap__place">' + esc(p.place) + '</span>' : '') + '</p></div>';
    });
    return html + '<span class="folio">' + (n + 1) + '</span></div>';
  }
  pages.forEach(function (pg, n) { faces.push(scrapPage(pg, n, false)); });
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
      // Only the leaves either side of the open spread are drawn: the rest
      // stacked up added a dark halo of shadows and a ghost edge at the spine.
      var near = i >= cur - 2 && i <= cur + 1;
      leaf.classList.toggle('is-far', !near);
      if (wide.matches && i >= cur - 2 && i <= cur + 2) hydrate(leaf);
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
  // Sharpness: browsers draw 3D-turned pages at a lower resolution, which
  // makes photos look soft. So the 3D is only switched on while a page is
  // turning; at rest the spread is laid out flat (same look, crisp photos).
  var stage = book.parentNode;
  function flatten(on) {
    if (on === book.classList.contains('is-flat')) return;
    if (!on) book.classList.add('no-anim');
    book.classList.toggle('is-flat', on);
    stage.classList.toggle('is-flat', on);
    if (!on) { void book.offsetWidth; book.classList.remove('no-anim'); }
  }
  function turnTo(n) {
    n = Math.max(0, Math.min(L, n));
    if (n === cur) return;
    var moving = n > cur ? cur : n; // the leaf that travels on a single turn
    cur = n;
    flatten(false);
    layout(moving);
    clearTimeout(settleTimer);
    settleTimer = setTimeout(function () { layout(-1); flatten(true); }, reduce ? 0 : 950);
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
    if (viewer.open || !isFull() || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'ArrowRight') { wide.matches ? turnTo(cur + 1) : deckStep(1); }
    if (e.key === 'ArrowLeft') { wide.matches ? turnTo(cur - 1) : deckStep(-1); }
  });

  function bookShowPhoto(i) {
    var pg = 0;
    pages.forEach(function (p, n) { if (p.items.indexOf(i) > -1) pg = n; });
    var f = 2 + pg; turnTo(f % 2 ? (f + 1) / 2 : f / 2);
  }

  // ---------- Single-page album (narrow screens) ----------
  // The book's pages shown one at a time, but with one photo per page so each
  // one is large on a phone. A page turns over its left edge, like the
  // right-hand page of an open album. The job name heads its first page.
  var ppages = [];
  pages.forEach(function (pg) {
    pg.items.forEach(function (i, k) { ppages.push({ job: k === 0 ? pg.job : null, items: [i] }); });
  });
  var pfaces = faces.filter(function (h) { return h.indexOf('page--blank') < 0; });
  pfaces = pfaces.slice(0, 2).concat(ppages.map(function (pg, n) { return scrapPage(pg, n, true); }), pfaces.slice(2 + pages.length));
  deck.className = 'pbook';
  deck.setAttribute('data-state', 'closed');
  deck.innerHTML = pfaces.map(function (h, i) {
    return '<div class="pleaf" style="z-index:' + (pfaces.length - i) + '"><div class="face face--front">' + h + '</div></div>';
  }).join('');
  var pleaves = Array.prototype.slice.call(deck.children);
  // The open album behind the page: cover boards, spine and the page block's edges.
  deck.insertAdjacentHTML('afterbegin', '<div class="pboard" aria-hidden="true"><span class="pboard__edges"></span></div>');
  var pcur = 0;
  function pLayout() {
    pleaves.forEach(function (lf, i) {
      lf.classList.toggle('is-turned', i < pcur);
      lf.classList.toggle('is-far', i < pcur - 1 || i > pcur + 1);
      if (!wide.matches && i >= pcur - 1 && i <= pcur + 2) hydrate(lf);
      lf.setAttribute('aria-hidden', String(i !== pcur));
    });
    deck.dataset.state = pcur === 0 ? 'closed' : 'open';
    if (wide.matches) return;
    prevBtn.disabled = pcur === 0;
    nextBtn.disabled = pcur === pleaves.length - 1;
    var n = pcur - 1; // scrapbook pages start after the intro
    status.textContent = pcur === 0 ? 'Cover' : pcur === 1 ? 'Swipe to turn the page' :
      n <= ppages.length ? 'Page ' + n + ' of ' + ppages.length : pcur === pleaves.length - 1 ? 'Back cover' : 'The end';
  }
  var pTimer, pwrap = deck.parentNode;
  function deckGo(i) {
    i = Math.max(0, Math.min(pleaves.length - 1, i));
    if (i === pcur) return;
    pwrap.classList.remove('is-flat'); // 3D only while turning, as for the book
    pcur = i; pLayout();
    clearTimeout(pTimer);
    pTimer = setTimeout(function () { pwrap.classList.add('is-flat'); }, reduce ? 0 : 850);
  }
  function deckStep(d) { deckGo(pcur + d); }
  function deckShowPhoto(i) {
    var pg = 0;
    ppages.forEach(function (p, n) { if (p.items[0] === i) pg = n; });
    deckGo(2 + pg);
  }
  function deckStatus() { pLayout(); }
  deck.addEventListener('click', function (e) {
    if (e.target.closest('a, button') || Date.now() - (+deck.dataset.swiped || 0) < 400) return;
    var r = deck.getBoundingClientRect();
    deckStep(e.clientX - r.left < r.width / 3 && pcur > 0 ? -1 : 1);
  });
  // Swipe: the page follows the finger, then turns or falls back.
  var drag = null;
  function dragLeaf(d) { return d.dir > 0 ? pleaves[pcur] : pleaves[pcur - 1]; }
  deck.addEventListener('touchstart', function (e) {
    if (!isFull() || e.touches.length !== 1) { drag = null; return; }
    drag = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now(), axis: null, dx: 0, w: deck.offsetWidth };
  }, { passive: true });
  deck.addEventListener('touchmove', function (e) {
    if (!drag) return;
    var dx = e.touches[0].clientX - drag.x, dy = e.touches[0].clientY - drag.y;
    if (!drag.axis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      drag.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      drag.dir = dx < 0 ? 1 : -1;
      if (drag.axis === 'y' || (drag.dir > 0 ? pcur >= pleaves.length - 1 : pcur <= 0)) { drag = null; return; }
      clearTimeout(pTimer);
      pwrap.classList.remove('is-flat');
      hydrate(pleaves[pcur + 1]);
    }
    if (e.cancelable) e.preventDefault();
    drag.dx = dx;
    var lf = dragLeaf(drag), w = drag.w;
    // How far over the page is: 0 lying flat on the right, 1 fully turned.
    var k = drag.dir > 0 ? Math.min(1, Math.max(0, -dx / w)) : 1 - Math.min(1, Math.max(0, dx / w));
    lf.style.transition = 'none';
    lf.style.transform = 'rotateY(' + (-160 * k).toFixed(1) + 'deg)';
    lf.style.opacity = String(Math.min(1, (1 - k) * 2.2).toFixed(3));
  }, { passive: false });
  function dragEnd() {
    if (!drag || !drag.axis) { drag = null; return; }
    var d = drag; drag = null;
    var lf = dragLeaf(d);
    var fast = Math.abs(d.dx) > 30 && Date.now() - d.t < 300;
    var go = (Math.abs(d.dx) > d.w * 0.22 || fast) && (d.dx < 0) === (d.dir > 0);
    lf.style.transition = ''; lf.style.transform = ''; lf.style.opacity = '';
    if (go) deckStep(d.dir);
    else { clearTimeout(pTimer); pTimer = setTimeout(function () { pwrap.classList.add('is-flat'); }, reduce ? 0 : 850); }
    deck.dataset.swiped = Date.now(); // the click that may follow is not a tap
  }
  deck.addEventListener('touchend', dragEnd);
  deck.addEventListener('touchcancel', dragEnd);

  // ---------- Full screen ----------
  // On the page the album is a closed book. Tap it and it grows out of the
  // page to fill the screen on a dark ground, then the cover swings open.
  // The phone's Back gesture, the close button and Esc all close it again,
  // back to the closed book, and the next opening carries on at the same page.
  var album = document.getElementById('album');
  var closeBtn = album.querySelector('[data-full-close]');
  var holder = document.createElement('div'); // keeps the page from jumping while the album is lifted out
  var resumeAt = 0, openTimer, pushed = false;
  function isFull() { return album.classList.contains('is-full'); }
  function curPage() { return wide.matches ? cur : pcur; }
  function goPage(n) { wide.matches ? turnTo(n) : deckGo(n); }
  function enterFull() {
    if (isFull()) return;
    var menu = document.querySelector('.nav.is-open'); // close the site menu if it was left open
    if (menu) { menu.classList.remove('is-open'); document.querySelector('.nav-toggle').setAttribute('aria-expanded', 'false'); }
    var wrap = wide.matches ? stage : pwrap, el = wide.matches ? book : deck;
    var from = el.getBoundingClientRect();
    holder.style.height = album.offsetHeight + 'px';
    album.parentNode.insertBefore(holder, album);
    album.classList.add('is-full');
    document.documentElement.classList.add('album-open');
    closeBtn.hidden = false;
    openBtns(true); asButton(false);
    if (!pushed && history.pushState) { history.pushState({ album: 1 }, ''); pushed = true; }
    var to = el.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
    var target = resumeAt > 1 ? resumeAt : 1, grow = 0;
    if (!reduce && wrap.animate && to.width && from.width) {
      // Grow the closed album from where it sat on the page.
      grow = 520;
      var s = from.width / to.width;
      var dx = from.left + from.width / 2 - (to.left + to.width / 2);
      var dy = from.top + from.height / 2 - (to.top + to.height / 2);
      wrap.style.transformOrigin = (to.left + to.width / 2 - wr.left) + 'px ' + (to.top + to.height / 2 - wr.top) + 'px';
      wrap.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ')' }, { transform: 'none' }],
        { duration: grow, easing: 'cubic-bezier(.2,.7,.2,1)' });
      album.animate([{ backgroundColor: 'rgba(28,28,26,0)' }, { backgroundColor: 'rgba(28,28,26,1)' }], { duration: grow * .8, easing: 'ease-out' });
      [closeBtn, album.querySelector('.album__controls')].forEach(function (x) {
        x.animate([{ opacity: 0 }, { opacity: 0, offset: .6 }, { opacity: 1 }], { duration: grow + 200 });
      });
    }
    // Then the cover opens (to the page left off at, if it was opened before).
    clearTimeout(openTimer);
    openTimer = setTimeout(function () { if (isFull() && curPage() === 0) goPage(target); }, grow ? grow + 60 : 0);
    closeBtn.focus({ preventScroll: true });
  }
  function exitFull() {
    if (!isFull()) return;
    clearTimeout(openTimer);
    resumeAt = curPage();
    album.classList.remove('is-full');
    if (holder.parentNode) holder.parentNode.removeChild(holder);
    document.documentElement.classList.remove('album-open');
    closeBtn.hidden = true;
    openBtns(false); asButton(true);
    // Back on the page it is a closed book again.
    if (wide.matches) { cur = 0; flatten(false); book.classList.add('no-anim'); layout(-1); void book.offsetWidth; book.classList.remove('no-anim'); flatten(true); }
    else { pcur = 0; deck.classList.add('no-anim'); pLayout(); void deck.offsetWidth; deck.classList.remove('no-anim'); pwrap.classList.add('is-flat'); }
    refresh();
    if (!reduce && album.animate) album.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
  }
  // Close by going back, so the Back button and the close button agree.
  function requestClose() {
    if (pushed && history.state && history.state.album) history.back(); else exitFull();
  }
  window.addEventListener('popstate', function () {
    pushed = false;
    if (viewer.open) viewer.close();
    exitFull();
  });
  function openBtns(full) {
    album.querySelectorAll('[data-full-open]').forEach(function (b) { b.hidden = full; });
  }
  closeBtn.addEventListener('click', requestClose);
  album.addEventListener('click', function (e) {
    if (isFull() || !e.target.closest('.book, .pbook')) return;
    e.preventDefault(); e.stopPropagation();
    enterFull();
  }, true);
  // On touch screens, open on the tap itself rather than waiting for the
  // browser's click (iOS Safari does not always send one for a plain page).
  var ox = null, oy = null;
  album.addEventListener('touchstart', function (e) {
    ox = e.touches[0].clientX; oy = e.touches[0].clientY;
  }, { capture: true, passive: true });
  album.addEventListener('touchend', function (e) {
    if (isFull() || !e.target.closest('.book, .pbook')) return;
    e.stopPropagation();
    var t = e.changedTouches[0];
    if (ox === null || Math.abs(t.clientX - ox) > 12 || Math.abs(t.clientY - oy) > 12) return; // a scroll, not a tap
    e.preventDefault(); // no click after this, so it can't turn a page too
    enterFull();
  }, true);
  album.querySelectorAll('[data-full-open]').forEach(function (b) {
    b.addEventListener('click', enterFull);
  });
  // The closed album works as a button for keyboards too.
  function asButton(on) {
    [book, deck].forEach(function (el) {
      if (on) { el.setAttribute('role', 'button'); el.tabIndex = 0; el.setAttribute('aria-label', 'Open the album'); }
      else { el.removeAttribute('role'); el.removeAttribute('tabindex'); el.removeAttribute('aria-label'); }
    });
  }
  asButton(true);
  [book, deck].forEach(function (el) {
    el.addEventListener('keydown', function (e) {
      if (!isFull() && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); enterFull(); }
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isFull() && !viewer.open) requestClose();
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
    if (wide.matches) bookShowPhoto(vIndex); else deckShowPhoto(vIndex);
  });

  // Fit each book page as it is actually drawn: prints and captions are
  // spaced evenly between the heading and the page number, and prints are
  // made a little smaller when captions need more room. Captions keep a
  // fixed text size while the page scales with the window, so a fixed
  // allowance let them run under the next print on smaller screens
  // (and Safari draws mounted prints a few pixels taller than Chrome).
  function fitPage(pg) {
    var H = pg.clientHeight, slots = [].slice.call(pg.querySelectorAll('.scrap__slot'));
    if (!H || !slots.length) return;
    var head = pg.querySelector('.scrap__head'), folio = pg.querySelector('.folio');
    var pad = H * 0.035, gap = H * 0.045;
    var top = head ? head.offsetTop + head.offsetHeight + pad : H * 0.06;
    var avail = (folio ? folio.offsetTop : H) - pad - top;
    var row = slots.length === 2 && slots[0].style.left !== slots[1].style.left; // two side by side
    var prints = slots.map(function (s) { return s.querySelector('.print'); });
    prints.forEach(function (pr) {
      if (!pr.dataset.w) pr.dataset.w = parseFloat(pr.style.width);
      pr.style.width = pr.dataset.w + '%';
    });
    function measure() {
      var ph = prints.map(function (pr) { return pr.offsetHeight; });
      var ch = slots.map(function (s, i) { return s.offsetHeight - ph[i]; });
      var total = row ? Math.max.apply(null, ph) + Math.max.apply(null, ch)
        : slots.reduce(function (t, s) { return t + s.offsetHeight; }, 0) + gap * (slots.length - 1);
      return { ph: ph, ch: ch, total: total };
    }
    var m = measure();
    for (var tries = 0; m.total > avail && tries < 4; tries++) {
      var printsH = row ? Math.max.apply(null, m.ph) : m.ph.reduce(function (a, b) { return a + b; }, 0);
      var k = Math.max(0.5, (avail - (m.total - printsH)) / printsH) * 0.99;
      prints.forEach(function (pr) { pr.style.width = (parseFloat(pr.style.width) * k).toFixed(2) + '%'; });
      m = measure();
    }
    var y = top + Math.max(0, (avail - m.total) / 2), tallest = Math.max.apply(null, m.ph);
    slots.forEach(function (s, i) {
      var t = row ? y + tallest - m.ph[i] : y; // a pair sits on a common line
      s.style.top = (t / H * 100).toFixed(2) + '%';
      if (!row) y += s.offsetHeight + gap;
    });
  }
  function fitBook() {
    if (wide.matches) [].forEach.call(book.querySelectorAll('.page--scrap'), fitPage);
  }
  var fitTimer;
  // Refit whenever the book changes size: window resize or full-screen album.
  var refit = function () { clearTimeout(fitTimer); fitTimer = setTimeout(fitBook, 120); };
  if (window.ResizeObserver) new ResizeObserver(refit).observe(book); else window.addEventListener('resize', refit);
  wide.addEventListener('change', fitBook);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitBook);
  fitBook();

  function refresh() { if (wide.matches) layout(-1); else deckStatus(); }
  wide.addEventListener('change', refresh);
  window.addEventListener('resize', function () { if (!wide.matches) deckStatus(); });
  layout(-1);
  flatten(true);
  pwrap.classList.add('is-flat');
  refresh();
})();
