/* Shreeja Soft - site scripts (vanilla JS, no libraries) */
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
    email:    'shreejasoftwaresolutions@gmail.com',
    whatsapp: '917083031531'
  };

  var d = document, de = d.documentElement;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Navigation: style on scroll, mobile menu, active link ---------- */
  var nav = $('#mainNav'), toTop = $('#toTop'), bar = $('#scrollProgress');
  var hasHero = !!$('.hero, .page-hero');
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || 0;
      if (nav) {
        var past = y > 24 || !hasHero;
        nav.classList.toggle('scrolled', past);
        nav.classList.toggle('top', !past);
      }
      if (toTop) toTop.classList.toggle('show', y > 600);
      if (bar) { var max = de.scrollHeight - innerHeight; bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')'; }
      ticking = false;
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener('click', function () { scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); });

  var toggle = $('#navToggle'), links = $('#navLinks');
  function setMenu(open) {
    if (!nav || !toggle) return;
    nav.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (toggle) {
    toggle.addEventListener('click', function () { setMenu(!nav.classList.contains('nav-open')); });
    $$('a', links).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('nav-open')) { setMenu(false); toggle.focus(); } });
  }

  var spyLinks = $$('#navLinks a[href^="#"]:not(.btn)');
  if (spyLinks.length && 'IntersectionObserver' in window) {
    var map = {};
    spyLinks.forEach(function (l) { map[l.getAttribute('href').slice(1)] = l; });
    // sections that belong to a menu item, so the link stays lit through them
    var alias = { 'why-us': 'process', 'faq': 'reviews' };
    var spy = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        var id = alias[e.target.id] || e.target.id;
        spyLinks.forEach(function (l) { l.classList.remove('active'); l.removeAttribute('aria-current'); });
        if (map[id]) { map[id].classList.add('active'); map[id].setAttribute('aria-current', 'true'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('section[id], header[id]').forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Animated counters (text is already correct without JS) ---------- */
  var stats = $$('.stat-n');
  if (stats.length && 'IntersectionObserver' in window && !calm) {
    var so = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;
      so.disconnect();
      stats.forEach(function (el) {
        var target = +el.getAttribute('data-count') || 0, suf = el.getAttribute('data-suffix') || '', t0 = null, dur = 1400;
        (function step(ts) {
          if (!t0) t0 = ts;
          var p = Math.min((ts - t0) / dur, 1);
          el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suf;
          if (p < 1) requestAnimationFrame(step);
        })(performance.now());
      });
    }, { threshold: .5 });
    so.observe($('.stats'));
  }

  /* ---------- Scroll reveal (content stays visible without JS or when motion is reduced) ---------- */
  if ('IntersectionObserver' in window && !calm) {
    de.classList.add('js');
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    $$('.rv').forEach(function (el) {
      var i = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.setProperty('--d', (Math.min(i, 5) * 0.07) + 's');
      io.observe(el);
    });
    setTimeout(function () { $$('.rv:not(.in)').forEach(function (el) { if (el.getBoundingClientRect().top < innerHeight) el.classList.add('in'); }); }, 2000);
  }

  /* ---------- Hero parallax (mouse only) ---------- */
  var bp = $('#bp');
  if (bp && !calm && matchMedia('(hover:hover)').matches) {
    var layers = $$('[data-depth]', bp);
    bp.addEventListener('mousemove', function (e) {
      var r = bp.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      layers.forEach(function (l) { var k = +l.dataset.depth; l.style.translate = (x * k * -1) + 'px ' + (y * k * -1) + 'px'; });
    });
    bp.addEventListener('mouseleave', function () { layers.forEach(function (l) { l.style.translate = ''; }); });
  }

  /* ---------- Reviews rail ---------- */
  var rail = $('#rail'), prev = $('#prevBtn'), next = $('#nextBtn');
  if (rail && prev && next) {
    var step = function () { var c = $('.review', rail); return c ? c.getBoundingClientRect().width + 16 : 320; };
    var sync = function () {
      prev.disabled = rail.scrollLeft < 8;
      next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 8;
    };
    prev.addEventListener('click', function () { rail.scrollBy({ left: -step(), behavior: calm ? 'auto' : 'smooth' }); });
    next.addEventListener('click', function () { rail.scrollBy({ left: step(), behavior: calm ? 'auto' : 'smooth' }); });
    rail.addEventListener('scroll', sync, { passive: true });
    addEventListener('resize', sync);
    sync();
  }

  /* ---------- Helpers shared by both forms ---------- */
  function send(endpoint, data) {
    return fetch(endpoint, { method: 'POST', body: data, headers: { 'Accept': 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error('bad status'); });
  }
  function mailFallback(subject, lines) {
    location.href = 'mailto:' + CONFIG.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ==========================================================
     CONTACT FORM (name, email, message)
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
      var btn = form.querySelector('button[type="submit"]'), original = btn.textContent;
      if (CONFIG.contactEndpoint) {
        btn.disabled = true; btn.textContent = 'Sending...';
        send(CONFIG.contactEndpoint, data)
          .then(function () { form.reset(); say('Thank you. We will reply within 24 hours on working days.', true); })
          .catch(function () { say('Your message was not sent. Please email ' + CONFIG.email + ' or message us on WhatsApp.', false); })
          .then(function () { btn.disabled = false; btn.textContent = original; });
      } else {
        mailFallback('Message from ' + data.get('name'), ['Name: ' + data.get('name'), 'Email: ' + data.get('email'), '', data.get('message')]);
        say('Your email app should open with your message ready. Press send to finish, or write to ' + CONFIG.email + '.', true);
      }
    });
  }

  /* ==========================================================
     GET A QUOTE POPUP (3 steps: need > budget and timing > details)
     Any element with data-quote opens it; data-service pre-selects a service.
     ========================================================== */
  var SERVICES = ['Website or web app', 'Online store', 'Mobile app', 'Custom software', 'APIs & integrations', 'Chrome extension', 'UI/UX design', 'AI / ML', 'Maintenance & support', 'Not sure yet'];
  var BUDGETS  = ['Under $1,000', '$1,000–$5,000', '$5,000–$15,000', '$15,000+', 'Not sure yet'];
  var TIMES    = ['As soon as possible', '1–3 months', '3+ months', 'Just exploring'];
  var X = '<svg class="ico" aria-hidden="true"><use href="./assets/images/icons.svg#i-xmark"/></svg>';
  var CHECK = '<svg class="ico" aria-hidden="true"><use href="./assets/images/icons.svg#i-check"/></svg>';

  function pills(type, name, list) {
    return list.map(function (v) {
      return '<label class="pill"><input type="' + type + '" name="' + name + '" value="' + esc(v) + '"><span>' + esc(v) + '</span></label>';
    }).join('');
  }

  var dlg = d.createElement('dialog');
  dlg.className = 'quote-dialog';
  dlg.setAttribute('aria-labelledby', 'qTitle');
  dlg.innerHTML =
    '<div class="q-top"><div><h2 id="qTitle">Get a free quote</h2><p>Three quick steps. It takes about a minute.</p></div>' +
    '<button type="button" class="q-close" aria-label="Close">' + X + '</button></div>' +
    '<div class="q-progress" aria-hidden="true"><i class="on"></i><i></i><i></i></div>' +
    '<form class="q-form" novalidate>' +
      '<div class="q-body">' +
        '<div class="q-step show" data-step="1" tabindex="-1">' +
          '<h3>What do you need?</h3><p class="hint">Choose one or more.</p>' +
          '<div class="pills">' + pills('checkbox', 'services', SERVICES) + '</div>' +
          '<label class="group-label" for="qDetails">Anything else we should know? <span class="opt">(optional)</span></label>' +
          '<textarea class="input" id="qDetails" name="details" rows="3" placeholder="A few words about your idea, or a link to your current website"></textarea>' +
        '</div>' +
        '<div class="q-step" data-step="2" tabindex="-1">' +
          '<h3>Budget and timing</h3><p class="hint">A rough idea is enough. You can skip this step.</p>' +
          '<div class="group-label" id="lbBudget">Budget</div><div class="pills" role="group" aria-labelledby="lbBudget">' + pills('radio', 'budget', BUDGETS) + '</div>' +
          '<div class="group-label" id="lbTime">When do you want to start?</div><div class="pills" role="group" aria-labelledby="lbTime">' + pills('radio', 'timeline', TIMES) + '</div>' +
        '</div>' +
        '<div class="q-step" data-step="3" tabindex="-1">' +
          '<h3>Where should we send the quote?</h3><p class="hint">We reply within 24 hours on working days.</p>' +
          '<div class="field-row">' +
            '<div class="field"><label for="qName">Name</label><input class="input" id="qName" name="name" type="text" autocomplete="name" required></div>' +
            '<div class="field"><label for="qEmail">Email</label><input class="input" id="qEmail" name="email" type="email" autocomplete="email" required></div>' +
            '<div class="field"><label for="qPhone">Phone or WhatsApp <span class="opt">(optional)</span></label><input class="input" id="qPhone" name="phone" type="tel" autocomplete="tel"></div>' +
            '<div class="field"><label for="qCompany">Company <span class="opt">(optional)</span></label><input class="input" id="qCompany" name="company" type="text" autocomplete="organization"></div>' +
          '</div>' +
          '<input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
          '<p class="q-privacy">We only use your details to reply about your project. See our <a href="./privacy.html">Privacy Policy</a>.</p>' +
        '</div>' +
        '<p class="q-msg" role="alert"></p>' +
      '</div>' +
      '<div class="q-foot"><button type="button" class="btn-back" hidden>Back</button><button type="submit" class="btn btn-primary ms-auto">Next</button></div>' +
    '</form>' +
    '<div class="q-done" role="status"><div class="tick">' + CHECK + '</div><h3 class="q-done-title"></h3><p class="q-done-text"></p>' +
      '<div class="acts"><a class="btn btn-ghost" target="_blank" rel="noopener" href="https://wa.me/' + CONFIG.whatsapp + '">Chat on WhatsApp</a><button type="button" class="btn btn-primary q-close-2">Close</button></div></div>';
  d.body.appendChild(dlg);

  var qForm = $('.q-form', dlg), qMsg = $('.q-msg', dlg), qNext = $('button[type=submit]', qForm), qBack = $('.btn-back', dlg);
  var steps = $$('.q-step', dlg), bars = $$('.q-progress i', dlg), cur = 1, TOTAL = 3, opener = null;

  function showStep(n) {
    cur = n;
    steps.forEach(function (s) { s.classList.toggle('show', +s.dataset.step === n); });
    bars.forEach(function (b, i) { b.classList.toggle('on', i < n); });
    qBack.hidden = n === 1;
    qNext.textContent = n === TOTAL ? 'Get my quote' : 'Next';
    qMsg.textContent = '';
    var s = steps[n - 1]; if (s) s.focus({ preventScroll: true });
    $('.q-body', dlg).scrollTop = 0;
  }
  function openQuote(service) {
    $('.q-done', dlg).classList.remove('show');
    qForm.style.display = ''; $('.q-progress', dlg).style.display = ''; $('.q-top p', dlg).style.display = '';
    qForm.reset();
    if (service) $$('input[name="services"]', dlg).forEach(function (i) { i.checked = (i.value === service); });
    if (!dlg.open) { dlg.showModal(); de.classList.add('modal-open'); }
    showStep(1);
  }
  function closeQuote() { if (dlg.open) dlg.close(); }
  dlg.addEventListener('close', function () { de.classList.remove('modal-open'); if (opener && opener.focus) opener.focus(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) closeQuote(); });
  $$('.q-close, .q-close-2', dlg).forEach(function (b) { b.addEventListener('click', closeQuote); });
  qBack.addEventListener('click', function () { if (cur > 1) showStep(cur - 1); });

  qForm.addEventListener('submit', function (e) {
    e.preventDefault();
    if (cur === 1) {
      if (!$$('input[name="services"]:checked', dlg).length) { qMsg.textContent = 'Please choose at least one option.'; return; }
      return showStep(2);
    }
    if (cur === 2) return showStep(3);

    var name = $('#qName'), email = $('#qEmail');
    if (!name.value.trim()) { qMsg.textContent = 'Please enter your name.'; name.focus(); return; }
    if (!email.value.trim() || !email.checkValidity()) { qMsg.textContent = 'Please enter a valid email address.'; email.focus(); return; }

    var data = new FormData(qForm);
    if (data.get('website')) return;                         // spam trap
    var services = data.getAll('services').join(', ');
    data.delete('services'); data.append('services', services);
    data.append('form_type', 'quote');
    data.append('page', location.href);

    function done(sent) {
      var first = name.value.trim().split(' ')[0];
      $('.q-done-title', dlg).textContent = sent ? 'Thank you, ' + first : 'One more step, ' + first;
      $('.q-done-text', dlg).textContent = sent
        ? 'We have your request and will send your quote within 24 hours on working days.'
        : 'Your email app should now be open with your request ready. Press send to finish. If nothing opened, write to ' + CONFIG.email + ' or message us on WhatsApp.';
      qForm.style.display = 'none'; $('.q-progress', dlg).style.display = 'none'; $('.q-top p', dlg).style.display = 'none';
      $('.q-done', dlg).classList.add('show');
    }
    if (CONFIG.quoteEndpoint) {
      qNext.disabled = true; qNext.textContent = 'Sending...';
      send(CONFIG.quoteEndpoint, data)
        .then(function () { done(true); })
        .catch(function () { qMsg.textContent = 'Your request was not sent. Please try again, or email ' + CONFIG.email + '.'; })
        .then(function () { qNext.disabled = false; if (cur === TOTAL) qNext.textContent = 'Get my quote'; });
    } else {
      mailFallback('Quote request from ' + name.value.trim(), [
        'Name: ' + name.value.trim(), 'Email: ' + email.value.trim(),
        'Phone: ' + (data.get('phone') || '-'), 'Company: ' + (data.get('company') || '-'),
        'Services: ' + services, 'Budget: ' + (data.get('budget') || '-'), 'Timeline: ' + (data.get('timeline') || '-'),
        '', 'Details: ' + (data.get('details') || '-')
      ]);
      done(false);
    }
  });

  // anything with data-quote opens the popup (without JS it simply scrolls to the contact section)
  d.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-quote]') : null;
    if (!t) return;
    e.preventDefault();
    opener = t;
    openQuote(t.getAttribute('data-service'));
  });
})();
