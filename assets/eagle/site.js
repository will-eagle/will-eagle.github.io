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
    function close() {
      box.hidden = true; bImg.removeAttribute('src');
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    }
    document.querySelectorAll('img[data-zoom], .prose img').forEach(function (img) {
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
