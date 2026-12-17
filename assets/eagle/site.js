(function () {
  var nav = document.querySelector('.nav');
  var toggle = document.querySelector('.nav-toggle');

  // Solid nav after scrolling past the top of the page
  function onScroll() {
    if (!nav) return;
    nav.classList.toggle('scrolled', window.scrollY > 40);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('nav a').forEach(function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Fade-in on scroll
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Lightbox for photos (home page tiles + images inside posts/projects)
  var box = document.querySelector('.lightbox');
  if (box) {
    var bImg = box.querySelector('img');
    var bCap = box.querySelector('figcaption');
    var lastFocus = null;
    function open(src, cap) {
      lastFocus = document.activeElement;
      bImg.src = src; bImg.alt = cap || '';
      bCap.textContent = cap || '';
      box.hidden = false;
      document.body.style.overflow = 'hidden';
      box.querySelector('.lightbox-close').focus();
    }
    window.__eagleOpen = open;
    function close() {
      box.hidden = true; bImg.removeAttribute('src');
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    }
    document.querySelectorAll('img[data-zoom], .prose img').forEach(function (img) {
      if (img.closest('.m-tile')) return;
      img.setAttribute('tabindex', '0');
      function go() {
        var fig = img.closest('figure');
        var cap = fig && fig.querySelector('figcaption') ? fig.querySelector('figcaption').textContent : img.alt;
        open(img.dataset.full || img.currentSrc || img.src, cap);
      }
      img.addEventListener('click', go);
      img.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
    });
    box.addEventListener('click', function (e) { if (e.target !== bImg) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) close(); });
  }

  // Featured blog card: step through posts, newest to oldest, then start over
  (function () {
    var card = document.querySelector('.featured-post');
    var data = document.getElementById('blog-posts');
    if (!card || !data) return;
    var posts = [];
    try { posts = JSON.parse(data.textContent); } catch (e) { return; }
    if (posts.length < 2) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var thumb = card.querySelector('.fp-thumb');
    var title = card.querySelector('.fp-body h3');
    var date = card.querySelector('.fp-date');
    var desc = card.querySelector('.fp-desc');
    var useWebp = card.dataset.webp === '1';
    var cur = 0;
    var start = card.getAttribute('href');
    for (var k = 0; k < posts.length; k++) if (posts[k].url === start) { cur = k; break; }

    var visible = true, hover = false;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(card);
    }
    card.addEventListener('mouseenter', function () { hover = true; });
    card.addEventListener('mouseleave', function () { hover = false; });
    card.addEventListener('focus', function () { hover = true; });
    card.addEventListener('blur', function () { hover = false; });

    function thumbSrc(p) {
      if (!p.thumb) return '';
      if (useWebp && /\.(jpe?g|png)$/i.test(p.thumb)) return p.thumb.replace(/\.(jpe?g|png)$/i, '-800.webp');
      return p.thumb;
    }
    function show(p) {
      card.classList.add('swapping');
      setTimeout(function () {
        card.setAttribute('href', p.url);
        title.textContent = p.title;
        date.textContent = p.date;
        desc.textContent = p.desc;
        var src = thumbSrc(p);
        if (src) {
          thumb.classList.remove('empty');
          thumb.innerHTML = '';
          var img = new Image(); img.alt = ''; img.src = src;
          img.style.cssText = 'width:100%;height:100%;object-fit:cover';
          thumb.appendChild(img);
        } else {
          thumb.classList.add('empty');
          thumb.innerHTML = '<span></span>';
          thumb.firstChild.textContent = p.year;
        }
        card.classList.remove('swapping');
      }, 650);
    }
    function step() {
      if (!visible || hover || document.hidden) return;
      cur = (cur + 1) % posts.length;
      var p = posts[cur], src = thumbSrc(p);
      if (!src) { show(p); return; }
      var pre = new Image();
      pre.onload = pre.onerror = function () { show(p); };
      pre.src = src;
    }
    setInterval(step, 7000);
  })();

  // Field mosaic: each tile slowly cross-fades to another photo, staggered
  (function () {
    var mosaic = document.querySelector('.mosaic');
    var data = document.getElementById('field-photos');
    if (!mosaic || !data) return;
    var tiles = Array.prototype.slice.call(mosaic.querySelectorAll('.m-tile'));
    var pool = [];
    try { pool = JSON.parse(data.textContent); } catch (e) { return; }

    // Open the photo currently shown in a tile
    tiles.forEach(function (t) {
      t.addEventListener('click', function () {
        var imgs = t.querySelectorAll('img');
        var top = imgs[imgs.length - 1];
        var cap = t.querySelector('figcaption').textContent;
        if (window.__eagleOpen) window.__eagleOpen(top.dataset.full || top.currentSrc || top.src, cap);
      });
    });

    if (pool.length <= tiles.length) return;
    // Shuffle everything after the photos already on screen
    for (var k = pool.length - 1; k > tiles.length; k--) {
      var r = tiles.length + Math.floor(Math.random() * (k - tiles.length + 1));
      var tmp = pool[k]; pool[k] = pool[r]; pool[r] = tmp;
    }
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var useWebp = mosaic.dataset.webp === '1';
    function srcFor(p, big) {
      if (!useWebp || !/\.(jpe?g|png)$/i.test(p.src)) return p.src;
      return p.src.replace(/\.(jpe?g|png)$/i, big ? '-1400.webp' : '-800.webp');
    }
    var showing = tiles.map(function (t, i) { return i; });
    var next = tiles.length;
    var visible = false;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(mosaic);
    } else { visible = true; }

    function pick() {
      for (var k = 0; k < pool.length; k++) {
        var i = next % pool.length; next++;
        if (showing.indexOf(i) === -1) return i;
      }
      return -1;
    }
    function swap(ti) {
      if (!visible || document.hidden) return;
      var pi = pick(); if (pi < 0) return;
      var t = tiles[ti], p = pool[pi];
      var img = new Image();
      img.className = 'm-next';
      img.alt = p.caption;
      img.decoding = 'async';
      img.dataset.full = p.src;
      img.onload = function () {
        t.insertBefore(img, t.querySelector('figcaption'));
        var cap = t.querySelector('figcaption');
        cap.classList.add('fade');
        requestAnimationFrame(function () { requestAnimationFrame(function () { img.classList.add('on'); }); });
        setTimeout(function () {
          cap.textContent = p.caption; cap.classList.remove('fade');
          // drop everything under the new photo
          Array.prototype.slice.call(t.children).forEach(function (el) {
            if (el !== img && el !== cap) t.removeChild(el);
          });
        }, 1700);
        showing[ti] = pi;
      };
      img.src = srcFor(p, ti === 0);
    }
    // Each tile changes on its own clock: 6-10 s, starting at staggered times
    tiles.forEach(function (t, ti) {
      var period = 6000 + Math.random() * 4000;
      setTimeout(function () {
        swap(ti);
        setInterval(function () { swap(ti); }, period);
      }, 2500 + ti * 1700 + Math.random() * 1500);
    });
  })();

  // Respect reduced-motion: leave videos paused on their poster frame
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still) document.querySelectorAll('video[autoplay]').forEach(function (v) { v.removeAttribute('autoplay'); v.pause(); });

  // Pause background videos when they are off screen (saves battery)
  if (!still && 'IntersectionObserver' in window) {
    var vo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else v.pause();
      });
    });
    document.querySelectorAll('video[autoplay]').forEach(function (v) { vo.observe(v); });
  }
})();
