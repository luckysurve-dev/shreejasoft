/* Shreeja Soft - site scripts (only Bootstrap is needed) */
(function () {
  'use strict';

  /* ==========================================================
     SETTINGS - put your form URLs here (Formspree, Google Apps
     Script, or your own PHP/Node API that accepts a POST).
     While a URL is empty, the form opens the visitor's email app
     with the details pre-filled, so no enquiry is lost.
     ========================================================== */
  var CONFIG = {
    quoteEndpoint:   '',   // "Get a quote" popup  -> e.g. 'https://formspree.io/f/xxxx'
    contactEndpoint: '',   // contact form         -> can be the same URL or a different one
    email:    'shreejasoft@gmail.com',
    whatsapp: '917083031531'
  };

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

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

  /* ---------- Close mobile menu after tapping a link ---------- */
  var navCollapse = $('#nav');
  $$('#nav .nav-link, #nav .nav-cta').forEach(function (a) {
    a.addEventListener('click', function () {
      if (navCollapse && navCollapse.classList.contains('show') && window.bootstrap) {
        bootstrap.Collapse.getOrCreateInstance(navCollapse).hide();
      }
    });
  });

  /* ---------- Highlight current section in the menu (home page) ---------- */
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
  var statsEl = $('.stats-row');
  function runCounters() {
    $$('.stat-number').forEach(function (el) {
      var target = parseInt(el.getAttribute('data-count'), 10) || 0, start = null, dur = 1200;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + '+';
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

  /* ---------- Helpers shared by both forms ---------- */
  function send(endpoint, data) {
    return fetch(endpoint, { method: 'POST', body: data, headers: { 'Accept': 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error('bad status'); });
  }
  function mailFallback(subject, lines) {
    window.location.href = 'mailto:' + CONFIG.email + '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(lines.join('\n'));
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ==========================================================
     CONTACT FORM  (simple: name, email, message)
     ========================================================== */
  var form = $('#contactForm');
  if (form) {
    var status = $('#formStatus');
    var say = function (msg, ok) { status.textContent = msg; status.className = 'form-status ' + (ok ? 'ok' : 'err'); };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var data = new FormData(form);
      if (data.get('website')) return;                       // spam trap
      data.append('form_type', 'contact');
      data.append('page', location.href);
      var btn = form.querySelector('button[type="submit"]'), original = btn.innerHTML;

      if (CONFIG.contactEndpoint) {
        btn.disabled = true; btn.textContent = 'Sending...';
        send(CONFIG.contactEndpoint, data)
          .then(function () { form.reset(); say('Thank you! We will reply within 24 hours on working days.', true); })
          .catch(function () { say('Something went wrong. Please email ' + CONFIG.email + ' or message us on WhatsApp.', false); })
          .then(function () { btn.disabled = false; btn.innerHTML = original; });
      } else {
        mailFallback('Message from ' + data.get('name'), ['Name: ' + data.get('name'), 'Email: ' + data.get('email'), '', data.get('message')]);
        say('Opening your email app... if nothing opens, write to ' + CONFIG.email + '.', true);
      }
    });
  }

  /* ==========================================================
     GET A QUOTE POPUP  (3 steps: need -> budget/time -> details)
     Built here once, so it works on every page. Any element with
     the data-quote attribute opens it. data-service="..." pre-selects a service.
     ========================================================== */
  var SERVICES = ['Web Development', 'Mobile App', 'Custom Software', 'UI/UX Design', 'E-Commerce', 'Cloud & API', 'Maintenance & Support', 'Not sure yet'];
  var BUDGETS  = ['Under $1,000', '$1,000–$5,000', '$5,000–$15,000', '$15,000+', 'Not sure yet'];
  var TIMES    = ['As soon as possible', '1–3 months', '3+ months', 'Just exploring'];

  function pills(type, name, list) {
    return list.map(function (v) {
      return '<label class="pill"><input type="' + type + '" name="' + name + '" value="' + esc(v) + '"><span>' + esc(v) + '</span></label>';
    }).join('');
  }

  var dlg = document.createElement('dialog');
  dlg.className = 'quote-dialog';
  dlg.setAttribute('aria-labelledby', 'qTitle');
  dlg.innerHTML =
    '<div class="q-top"><div><h2 id="qTitle">Get a free quote</h2><p>Answer 3 quick steps. It takes about a minute.</p></div>' +
    '<button type="button" class="q-close" aria-label="Close"><i class="fas fa-xmark"></i></button></div>' +
    '<div class="q-progress" aria-hidden="true"><i class="on"></i><i></i><i></i></div>' +
    '<form class="q-form" novalidate>' +
      '<div class="q-body">' +
        '<div class="q-step show" data-step="1" tabindex="-1">' +
          '<h3>What do you need?</h3><p class="hint">Choose one or more.</p>' +
          '<div class="pills">' + pills('checkbox', 'services', SERVICES) + '</div>' +
          '<div class="group-label">Anything else we should know? <span style="font-weight:500;color:var(--muted)">(optional)</span></div>' +
          '<textarea class="form-control" name="details" rows="3" placeholder="A few words about your idea or website link"></textarea>' +
        '</div>' +
        '<div class="q-step" data-step="2" tabindex="-1">' +
          '<h3>Budget and timing</h3><p class="hint">A rough idea is enough. You can skip this step.</p>' +
          '<div class="group-label">Budget</div><div class="pills">' + pills('radio', 'budget', BUDGETS) + '</div>' +
          '<div class="group-label">When do you want to start?</div><div class="pills">' + pills('radio', 'timeline', TIMES) + '</div>' +
        '</div>' +
        '<div class="q-step" data-step="3" tabindex="-1">' +
          '<h3>Where should we send the quote?</h3><p class="hint">We reply within 24 hours on working days.</p>' +
          '<div class="row g-3">' +
            '<div class="col-sm-6"><label class="form-label" for="qName">Name</label><input class="form-control" id="qName" name="name" type="text" autocomplete="name" required></div>' +
            '<div class="col-sm-6"><label class="form-label" for="qEmail">Email</label><input class="form-control" id="qEmail" name="email" type="email" autocomplete="email" required></div>' +
            '<div class="col-sm-6"><label class="form-label" for="qPhone">Phone / WhatsApp <span style="font-weight:500;color:var(--muted)">(optional)</span></label><input class="form-control" id="qPhone" name="phone" type="tel" autocomplete="tel"></div>' +
            '<div class="col-sm-6"><label class="form-label" for="qCompany">Company <span style="font-weight:500;color:var(--muted)">(optional)</span></label><input class="form-control" id="qCompany" name="company" type="text" autocomplete="organization"></div>' +
            '<input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
          '</div>' +
          '<p class="q-privacy">We only use your details to reply about your project. See our <a href="./privacy.html">Privacy Policy</a>.</p>' +
        '</div>' +
        '<p class="q-msg" role="alert"></p>' +
      '</div>' +
      '<div class="q-foot"><button type="button" class="btn-back" hidden>Back</button><button type="submit" class="btn btn-cta ms-auto">Next</button></div>' +
    '</form>' +
    '<div class="q-done" role="status"><div class="tick"><i class="fas fa-check"></i></div><h3>Thank you<span class="who"></span>!</h3>' +
      '<p>We got your request and will send your quote within 24 hours on working days.</p>' +
      '<div class="acts"><a class="btn btn-ghost" target="_blank" rel="noopener" href="https://wa.me/' + CONFIG.whatsapp + '">Chat on WhatsApp</a><button type="button" class="btn btn-cta q-close-2">Close</button></div></div>';
  document.body.appendChild(dlg);

  var qForm = $('.q-form', dlg), qMsg = $('.q-msg', dlg), qNext = $('button[type=submit]', qForm), qBack = $('.btn-back', dlg);
  var steps = $$('.q-step', dlg), bars = $$('.q-progress i', dlg), cur = 1, TOTAL = 3;

  function showStep(n) {
    cur = n;
    steps.forEach(function (s) { s.classList.toggle('show', +s.dataset.step === n); });
    bars.forEach(function (b, i) { b.classList.toggle('on', i < n); });
    qBack.hidden = n === 1;
    qNext.textContent = n === TOTAL ? 'Get my quote' : (n === 2 ? 'Next' : 'Next');
    qMsg.textContent = '';
    var s = steps[n - 1]; if (s) s.focus({ preventScroll: true });
    $('.q-body', dlg).scrollTop = 0;
  }

  function openQuote(service) {
    $('.q-done', dlg).classList.remove('show');
    qForm.style.display = ''; $('.q-progress', dlg).style.display = ''; $('.q-top p', dlg).style.display = '';
    qForm.reset();
    if (service) {
      $$('input[name="services"]', dlg).forEach(function (i) { i.checked = (i.value === service); });
    }
    if (!dlg.open) { dlg.showModal(); document.documentElement.classList.add('modal-open'); }
    showStep(1);
  }
  function closeQuote() { if (dlg.open) dlg.close(); }
  dlg.addEventListener('close', function () { document.documentElement.classList.remove('modal-open'); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) closeQuote(); });   // click outside
  $$('.q-close, .q-close-2', dlg).forEach(function (b) { b.addEventListener('click', closeQuote); });
  qBack.addEventListener('click', function () { if (cur > 1) showStep(cur - 1); });

  qForm.addEventListener('submit', function (e) {
    e.preventDefault();
    if (cur === 1) {
      if (!$$('input[name="services"]:checked', dlg).length) { qMsg.textContent = 'Please choose at least one option.'; return; }
      return showStep(2);
    }
    if (cur === 2) return showStep(3);

    // step 3: validate + send
    var name = $('#qName'), email = $('#qEmail');
    if (!name.value.trim()) { qMsg.textContent = 'Please enter your name.'; name.focus(); return; }
    if (!email.checkValidity() || !email.value.trim()) { qMsg.textContent = 'Please enter a valid email address.'; email.focus(); return; }

    var data = new FormData(qForm);
    if (data.get('website')) return;                         // spam trap
    var services = data.getAll('services').join(', ');
    data.delete('services'); data.append('services', services);
    data.append('form_type', 'quote');
    data.append('page', location.href);

    function done() {
      $('.who', dlg).textContent = ', ' + name.value.trim().split(' ')[0];
      qForm.style.display = 'none'; $('.q-progress', dlg).style.display = 'none'; $('.q-top p', dlg).style.display = 'none';
      $('.q-done', dlg).classList.add('show');
    }
    if (CONFIG.quoteEndpoint) {
      qNext.disabled = true; qNext.textContent = 'Sending...';
      send(CONFIG.quoteEndpoint, data)
        .then(done)
        .catch(function () { qMsg.textContent = 'Something went wrong. Please try again, or email ' + CONFIG.email + '.'; })
        .then(function () { qNext.disabled = false; if (cur === TOTAL) qNext.textContent = 'Get my quote'; });
    } else {
      mailFallback('Quote request from ' + name.value.trim(), [
        'Name: ' + name.value.trim(), 'Email: ' + email.value.trim(),
        'Phone: ' + (data.get('phone') || '-'), 'Company: ' + (data.get('company') || '-'),
        'Services: ' + services, 'Budget: ' + (data.get('budget') || '-'), 'Timeline: ' + (data.get('timeline') || '-'),
        '', 'Details: ' + (data.get('details') || '-')
      ]);
      done();
    }
  });

  // anything with data-quote opens the popup (without JS it just scrolls to #contact)
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-quote]') : null;
    if (!t) return;
    e.preventDefault();
    openQuote(t.getAttribute('data-service'));
  });

  /* ---------- Reviews slider ---------- */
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
        d.type = 'button'; d.className = 'slider-dot';
        d.setAttribute('aria-label', 'Go to reviews ' + (i + 1));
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
    function go(n) { var t = pages(); page = ((n % t) + t) % t; render(); restart(); }
    function start() { timer = setInterval(function () { go(page + 1); }, 7000); }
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
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { page = 0; buildDots(); render(); }, 150); });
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

/* ==========================================================
   v4 - animation layer (progress bar, reveal, rotator, tilt)
   ========================================================== */
(function () {
  var d = document, de = d.documentElement, $ = function (s) { return d.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(d.querySelectorAll(s)); };
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // scroll progress bar
  var bar = $('#scrollProgress');
  if (bar) {
    var tick = false;
    addEventListener('scroll', function () {
      if (tick) return; tick = true;
      requestAnimationFrame(function () {
        var max = de.scrollHeight - innerHeight;
        bar.style.transform = 'scaleX(' + (max > 0 ? scrollY / max : 0) + ')'; tick = false;
      });
    }, { passive: true });
  }

  // rotating headline word
  var rot = $('#rotator');
  if (rot && !calm) {
    var words = ['grow', 'scale', 'sell more', 'run smoothly'], i = 0;
    setInterval(function () {
      rot.classList.add('out');
      setTimeout(function () { i = (i + 1) % words.length; rot.textContent = words[i]; rot.classList.remove('out'); }, 350);
    }, 2600);
  }

  // scroll reveal (content stays visible if JS or IntersectionObserver is missing)
  if ('IntersectionObserver' in window && !calm) {
    de.classList.add('js');
    var sel = '.section-head,.reviews-head,.service,.service-cta,.work-card,.why-grid>div,.why-points li,.steps li,.testimonial-viewport,.cta-box,.contact-grid>*,.stat-item';
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    $$(sel).forEach(function (el, n) {
      var sib = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.classList.add('rv'); el.style.setProperty('--d', (Math.min(sib, 6) * 0.08) + 's'); io.observe(el);
    });
    // safety net: never leave anything hidden
    setTimeout(function () { $$('.rv:not(.in)').forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < innerHeight) el.classList.add('in'); }); }, 2500);
  }

  // hero parallax (mouse)
  var hv = $('#hv');
  if (hv && !calm && matchMedia('(hover:hover)').matches) {
    var layers = $$('#hv [data-depth]');
    hv.addEventListener('mousemove', function (e) {
      var r = hv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      layers.forEach(function (l) { var k = +l.dataset.depth; l.style.transform = 'translate(' + (x * k * -1) + 'px,' + (y * k * -1) + 'px)'; });
    });
    hv.addEventListener('mouseleave', function () { layers.forEach(function (l) { l.style.transform = ''; }); });
  }

  // gentle 3D tilt on cards
  if (!calm && matchMedia('(hover:hover)').matches) {
    $$('.service,.testimonial-card,.country').forEach(function (c) {
      c.addEventListener('mousemove', function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.transform = 'perspective(800px) rotateX(' + (-y * 5) + 'deg) rotateY(' + (x * 6) + 'deg) translateY(-4px)';
      });
      c.addEventListener('mouseleave', function () { c.style.transform = ''; });
    });
  }
})();
