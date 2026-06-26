/* =====================================================================
   ГРАНД-ПАЛАС СПОРТ — minimal interactions
   Core works without CDNs; GSAP adds parallax + the pinned pilates rail.
   ===================================================================== */
(function () {
  'use strict';
  var hasGSAP = typeof window.gsap !== 'undefined';
  var hasST = hasGSAP && typeof window.ScrollTrigger !== 'undefined';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (hasST) gsap.registerPlugin(ScrollTrigger);

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  // Static capture mode (?shot): reveal everything at once for a single-frame screenshot.
  var SHOT = location.search.indexOf('shot') > -1;
  if (SHOT) document.documentElement.classList.add('shot');

  /* ---------- loader ---------- */
  function loader(done) {
    var el = $('#loader');
    if (!el) { done(); return; }
    if (SHOT) { el.style.display = 'none'; document.body.classList.remove('lock'); done(); return; }
    document.body.classList.add('lock');
    var finished = false;
    function finish() {
      if (finished) return; finished = true;
      el.classList.add('out');
      document.body.classList.remove('lock');
      setTimeout(function () { el.style.display = 'none'; }, 800);
      done();
    }
    // trigger the in-animation, then leave
    requestAnimationFrame(function () { el.classList.add('in'); });
    var t = setTimeout(finish, reduce ? 200 : 1900);
    // absolute failsafe — never trap the user behind the loader
    setTimeout(function () { clearTimeout(t); finish(); }, 4500);
  }

  /* ---------- hero intro ---------- */
  function heroIntro() {
    var spans = $$('.hero__title .ln > span');
    var rev = $$('.hero .reveal');
    if (reduce || !hasGSAP || SHOT) {
      spans.forEach(function (s) { s.style.transform = 'none'; });
      rev.forEach(function (e) { e.classList.add('in'); });
      return;
    }
    gsap.timeline()
      .to(spans, { yPercent: 0, y: 0, duration: 1.2, stagger: .12, ease: 'expo.out' }, 0)
      .add(function () { rev.forEach(function (e) { e.classList.add('in'); }); }, 0.25);
  }

  /* ---------- split words for [data-split] ---------- */
  function splitWords() {
    if (reduce || SHOT) return;
    $$('[data-split]').forEach(function (el) {
      if (el.dataset.done) return;
      var html = el.innerHTML;
      // split on spaces but keep &nbsp; words intact
      var tmp = document.createElement('div'); tmp.innerHTML = html;
      var text = tmp.textContent;
      el.textContent = '';
      text.split(/(\s+)/).forEach(function (tok) {
        if (/^\s+$/.test(tok)) { el.appendChild(document.createTextNode(' ')); return; }
        if (tok === '') return;
        var w = document.createElement('span'); w.className = 'w';
        var inner = document.createElement('span'); inner.textContent = tok;
        w.appendChild(inner); el.appendChild(w);
      });
      el.dataset.done = '1';
      // stagger via transition-delay
      $$('.w > span', el).forEach(function (s, i) { s.style.transitionDelay = (i * 0.03) + 's'; });
    });
  }

  /* ---------- reveals + split trigger ---------- */
  function reveals() {
    var els = $$('.reveal, .img-reveal, [data-split]');
    if (SHOT || !('IntersectionObserver' in window)) {
      els.forEach(function (e) { e.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        var sibs = $$('.reveal', el.parentElement);
        var idx = sibs.indexOf(el);
        if (idx > 0) el.style.transitionDelay = (Math.min(idx, 6) * 0.07) + 's';
        el.classList.add('in');
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -7% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- counters ---------- */
  function counters() {
    var nums = $$('[data-count]');
    if (!nums.length) return;
    if (!('IntersectionObserver' in window)) {
      nums.forEach(function (n) { n.textContent = n.dataset.count + (n.dataset.suffix || ''); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var n = en.target, target = parseFloat(n.dataset.count), suf = n.dataset.suffix || '';
        var start = performance.now(), dur = 1400;
        (function step(t) {
          var k = Math.min((t - start) / dur, 1);
          var e = 1 - Math.pow(1 - k, 3);
          n.textContent = Math.round(target * e) + (k === 1 ? suf : '');
          if (k < 1) requestAnimationFrame(step);
        })(start);
        io.unobserve(n);
      });
    }, { threshold: 0.7 });
    nums.forEach(function (n) { io.observe(n); });
  }

  /* ---------- header + active nav ---------- */
  function header() {
    var h = $('#header');
    var last = 0;
    var sections = $$('main section[id]');
    var links = $$('.nav__link');
    function onScroll() {
      var y = window.pageYOffset;
      if (h) {
        h.classList.toggle('scrolled', y > 40);
        if (y > 300 && y > last + 4) h.classList.add('hide');
        else if (y < last - 4) h.classList.remove('hide');
      }
      last = y;
      var cur = '';
      sections.forEach(function (s) { if (y >= s.offsetTop - window.innerHeight * 0.4) cur = s.id; });
      links.forEach(function (l) { l.classList.toggle('active', l.getAttribute('href') === '#' + cur); });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- mobile menu ---------- */
  function menu() {
    var burger = $('#burger'), m = $('#menu');
    if (!burger || !m) return;
    function set(open) {
      m.classList.toggle('open', open);
      document.body.classList.toggle('menu-open', open);
      document.body.classList.toggle('lock', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      m.setAttribute('aria-hidden', open ? 'false' : 'true');
    }
    burger.addEventListener('click', function () { set(!m.classList.contains('open')); });
    $$('#menu a').forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  }

  /* ---------- subtle parallax ---------- */
  function parallax() {
    if (!hasST || reduce || SHOT) return;
    $$('[data-parallax]').forEach(function (el) {
      var amt = parseFloat(el.getAttribute('data-parallax')) || 0.1;
      gsap.fromTo(el, { yPercent: -amt * 50 }, {
        yPercent: amt * 50, ease: 'none',
        scrollTrigger: { trigger: el.closest('section') || el, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
  }

  /* ---------- pilates horizontal pin ---------- */
  function pilates() {
    var wrap = $('#pilHoriz'), track = $('#pilTrack');
    if (!wrap || !track) return;
    if (!hasST || reduce || window.innerWidth < 760) {
      wrap.style.overflowX = 'auto';
      wrap.style.webkitOverflowScrolling = 'touch';
      return;
    }
    var dist = function () {
      return Math.max(0, track.scrollWidth - window.innerWidth);
    };
    gsap.to(track, {
      x: function () { return -dist(); }, ease: 'none',
      scrollTrigger: {
        trigger: '#pilates', start: 'top top',
        end: function () { return '+=' + dist(); },
        pin: true, scrub: 1, invalidateOnRefresh: true
      }
    });
  }

  /* ---------- gallery ---------- */
  function gallery() {
    var slides = $$('.gal__slide'), thumbs = $$('.gal__thumb');
    if (!slides.length) return;
    var cur = 0, total = slides.length, timer;
    var elCur = $('#galCur'), elName = $('#galName'), elTotal = $('#galTotal');
    if (elTotal) elTotal.textContent = ('0' + total).slice(-2);
    function go(i) {
      cur = (i + total) % total;
      slides.forEach(function (s, k) { s.classList.toggle('is-active', k === cur); });
      thumbs.forEach(function (t, k) { t.classList.toggle('is-active', k === cur); });
      if (elCur) elCur.textContent = ('0' + (cur + 1)).slice(-2);
      if (elName && thumbs[cur]) elName.textContent = thumbs[cur].dataset.name || '';
    }
    function auto() { clearInterval(timer); timer = setInterval(function () { go(cur + 1); }, 5500); }
    var nb = $('#galNext'), pb = $('#galPrev');
    if (nb) nb.addEventListener('click', function () { go(cur + 1); auto(); });
    if (pb) pb.addEventListener('click', function () { go(cur - 1); auto(); });
    thumbs.forEach(function (t, k) { t.addEventListener('click', function () { go(k); auto(); }); });
    var show = $('#galShow');
    if (show) {
      show.addEventListener('mouseenter', function () { clearInterval(timer); });
      show.addEventListener('mouseleave', auto);
    }
    go(0); auto();
  }

  /* ---------- smooth anchor scroll ---------- */
  function anchors() {
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (id === '#' || id.length < 2) return;
        var t = document.querySelector(id);
        if (!t) return;
        e.preventDefault();
        var top = t.getBoundingClientRect().top + window.pageYOffset - 10;
        window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
      });
    });
  }

  /* ---------- boot ---------- */
  function boot() {
    splitWords();
    header();
    menu();
    counters();
    reveals();
    gallery();
    anchors();
    parallax();
    pilates();
    if (hasST) ScrollTrigger.refresh();
  }

  loader(function () { heroIntro(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', function () { if (hasST) ScrollTrigger.refresh(); });
})();
