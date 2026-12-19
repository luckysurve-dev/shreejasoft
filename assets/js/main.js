/* Shreeja Soft - site scripts (no dependencies except Bootstrap + AOS) */
(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- AOS ---------- */
  if (window.AOS) AOS.init({ duration: 600, once: true, offset: 40, easing: 'ease-out-cubic' });

  /* ---------- Preloader (with failsafe) ---------- */
  var pre = $('#preloader');
  function hidePre() {
    if (!pre || pre.dataset.done) return;
    pre.dataset.done = '1';
    pre.classList.add('fade-out');
    setTimeout(function () { pre.style.display = 'none'; }, 500);
  }
  window.addEventListener('load', hidePre);
  setTimeout(hidePre, 3500);

  /* ---------- Navbar + back-to-top ---------- */
  var nav = $('#mainNav'), toTop = $('#backToTop');
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (nav) nav.classList.toggle('scrolled', y > 10);
    if (toTop) toTop.classList.toggle('show', y > 500);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  /* ---------- Close mobile menu after clicking a link ---------- */
  var navCollapse = $('#nav');
  $$('#nav .nav-link, #nav .nav-cta').forEach(function (a) {
    a.addEventListener('click', function () {
      if (navCollapse && navCollapse.classList.contains('show') && window.bootstrap) {
        bootstrap.Collapse.getOrCreateInstance(navCollapse).hide();
      }
    });
  });

  /* ---------- Active link while scrolling (home page only) ---------- */
  var links = $$('#nav .nav-link[href^="#"]');
  if (links.length && 'IntersectionObserver' in window) {
    var map = {};
    links.forEach(function (l) { map[l.getAttribute('href').slice(1)] = l; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && map[e.target.id]) {
          links.forEach(function (l) { l.classList.remove('active'); });
          map[e.target.id].classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* ---------- Stat counters ---------- */
  var statsEl = $('.stats-card');
  function runCounters() {
    $$('.stat-number').forEach(function (el) {
      var target = parseInt(el.getAttribute('data-count'), 10) || 0;
      var start = null, dur = 1400;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + '+';
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }
  if (statsEl && 'IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { runCounters(); so.disconnect(); }
    }, { threshold: 0.4 });
    so.observe(statsEl);
  }

  /* ---------- Hero quick enquiry -> prefill contact form ---------- */
  var quick = $('#quickForm');
  if (quick) {
    quick.addEventListener('submit', function (e) {
      e.preventDefault();
      var svc = $('#quickService').value, ph = $('#quickPhone').value;
      var cs = $('#cfService'), cp = $('#cfPhone');
      if (cs && svc) cs.value = svc;
      if (cp && ph) cp.value = ph;
      var target = $('#contact');
      if (target) target.scrollIntoView({ behavior: 'smooth' });
      setTimeout(function () { var n = $('#cfName'); if (n) n.focus({ preventScroll: true }); }, 700);
    });
  }

  /* ---------- Contact form ----------
     1. Put your form endpoint (e.g. Formspree / your own PHP API) in the
        form's data-endpoint attribute in index.html -> message is POSTed there.
     2. If data-endpoint is empty, the visitor's email app opens with the
        message pre-filled and addressed to your email, so no lead is lost. */
  var form = $('#contactForm');
  if (form) {
    var status = $('#formStatus');
    function say(msg, ok) {
      status.textContent = msg;
      status.className = 'form-status ' + (ok ? 'ok' : 'err');
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = form.querySelector('button[type="submit"]');
      var data = new FormData(form);
      var endpoint = (form.getAttribute('data-endpoint') || '').trim();
      var original = btn.innerHTML;

      if (endpoint) {
        btn.disabled = true; btn.textContent = 'Sending...';
        fetch(endpoint, { method: 'POST', body: data, headers: { 'Accept': 'application/json' } })
          .then(function (r) {
            if (!r.ok) throw new Error('bad status');
            form.reset();
            say('Thank you! Your message has been sent. We will get back to you within 24 hours.', true);
          })
          .catch(function () {
            say('Sorry, something went wrong. Please email us at shreejasoft@gmail.com or message us on WhatsApp.', false);
          })
          .then(function () { btn.disabled = false; btn.innerHTML = original; });
      } else {
        var body = 'Name: ' + data.get('name') + '\nEmail: ' + data.get('email') +
          '\nPhone: ' + (data.get('phone') || '-') + '\nService: ' + (data.get('service') || '-') +
          '\n\n' + data.get('message');
        var subject = data.get('subject') || ('Project enquiry from ' + data.get('name'));
        window.location.href = 'mailto:shreejasoft@gmail.com?subject=' + encodeURIComponent(subject) +
          '&body=' + encodeURIComponent(body);
        say('Opening your email app... if nothing opens, write to shreejasoft@gmail.com.', true);
      }
    });
  }

  /* ---------- Testimonial slider ---------- */
  var track = $('#testimonialTrack');
  if (track) {
    var slides = $$('.testimonial-slide', track);
    var dotsBox = $('#sliderDots'), page = 0, timer = null;
    var perView = function () { return window.innerWidth <= 767 ? 1 : 2; };
    var pages = function () { return Math.ceil(slides.length / perView()); };

    function buildDots() {
      dotsBox.innerHTML = '';
      for (var i = 0; i < pages(); i++) {
        var d = document.createElement('button');
        d.type = 'button';
        d.className = 'slider-dot';
        d.setAttribute('aria-label', 'Go to testimonials ' + (i + 1));
        (function (n) { d.addEventListener('click', function () { go(n); }); })(i);
        dotsBox.appendChild(d);
      }
    }
    function render() {
      var pv = perView();
      var idx = Math.min(page * pv, slides.length - pv);   // last page always full
      track.style.transform = 'translateX(-' + (idx * (100 / pv)) + '%)';
      $$('.slider-dot', dotsBox).forEach(function (d, i) { d.classList.toggle('active', i === page); });
    }
    function go(n) {
      var t = pages();
      page = ((n % t) + t) % t;
      render(); restart();
    }
    function start() { timer = setInterval(function () { go(page + 1); }, 6000); }
    function stop() { clearInterval(timer); }
    function restart() { stop(); start(); }

    $('#prevBtn').addEventListener('click', function () { go(page - 1); });
    $('#nextBtn').addEventListener('click', function () { go(page + 1); });
    track.addEventListener('mouseenter', stop);
    track.addEventListener('mouseleave', start);

    var tx = 0;
    track.addEventListener('touchstart', function (e) { tx = e.changedTouches[0].screenX; stop(); }, { passive: true });
    track.addEventListener('touchend', function (e) {
      var diff = tx - e.changedTouches[0].screenX;
      if (Math.abs(diff) > 50) go(page + (diff > 0 ? 1 : -1)); else start();
    }, { passive: true });

    var rt;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () { page = 0; buildDots(); render(); }, 150);
    });
    buildDots(); render(); start();
  }

  /* ---------- FAQ accordion ---------- */
  $$('.faq-question').forEach(function (q) {
    q.addEventListener('click', function () {
      var item = q.parentElement, was = item.classList.contains('active');
      $$('.faq-item.active').forEach(function (i) {
        i.classList.remove('active');
        $('.faq-answer', i).style.maxHeight = null;
        $('.faq-question', i).setAttribute('aria-expanded', 'false');
      });
      if (!was) {
        item.classList.add('active');
        var a = $('.faq-answer', item);
        a.style.maxHeight = a.scrollHeight + 'px';
        q.setAttribute('aria-expanded', 'true');
      }
    });
  });
})();
