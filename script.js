/* Aurelia Events & Fine Catering - shared behaviour + motion */
(function () {
  'use strict';

  /* =====================================================================
     EDIT HERE ONLY: business details used on every page.
     ===================================================================== */
  var CONFIG = {
    name: 'Boniyem Caterers & Events',   // placeholder name
    phone: '+91 9447018820',                     // country code + number, digits only
    phoneShow: '+91 94470 18820',
    email: 'boniyemcaterers123@gmail.com',
    address: 'Boniyem Caterers & Events Annalloor. P. O-680731 Pazhookkara, chalakudy ',
    mapUrl: 'https://www.google.com/maps'      // paste the Google Maps share link
  };

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return [].slice.call((c || document).querySelectorAll(s)); }
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  /* ---------- Fill business details ---------- */
  var waBase = 'https://wa.me/' + CONFIG.phone;
  $$('[data-fill="phone"]').forEach(function (n) { n.textContent = CONFIG.phoneShow; });
  $$('[data-fill="email"]').forEach(function (n) { n.textContent = CONFIG.email; });
  $$('[data-fill="address"]').forEach(function (n) { n.textContent = CONFIG.address; });
  $$('[data-fill="name"]').forEach(function (n) { n.textContent = CONFIG.name; });
  $$('[data-tel]').forEach(function (a) { a.href = 'tel:+' + CONFIG.phone; });
  $$('[data-mail]').forEach(function (a) { a.href = 'mailto:' + CONFIG.email; });
  $$('[data-map]').forEach(function (a) { a.href = CONFIG.mapUrl; a.target = '_blank'; a.rel = 'noopener'; });
  $$('[data-wa]').forEach(function (a) {
    a.href = waBase + '?text=' + encodeURIComponent('Hello, I would like to enquire about an event.');
    a.target = '_blank'; a.rel = 'noopener';
  });

  /* =====================================================================
     INTRO (first visit in a browser session)
     ===================================================================== */
  var intro = $('#intro'), introOn = false;
  if (root.classList.contains('has-intro') && intro) {
    try { sessionStorage.setItem('au_intro', '1'); } catch (e) {}
    if (reduce) { root.classList.remove('has-intro'); }
    else {
      introOn = true;
      setTimeout(function () { intro.classList.add('done'); }, 1500);
      setTimeout(function () { root.classList.remove('has-intro'); }, 2700);
    }
  }

  /* =====================================================================
     PAGE TRANSITIONS (fade out before navigating to another page)
     ===================================================================== */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var h = a.getAttribute('href');
    if (!h || h.charAt(0) === '#' || a.target === '_blank' || a.hasAttribute('download') || /^(mailto:|tel:|https?:|\/\/)/i.test(h)) return;
    if (h.indexOf('#') > -1 && h.split('#')[0] === location.pathname.split('/').pop()) return;
    e.preventDefault();
    root.classList.add('leaving');
    setTimeout(function () { location.href = a.href; }, 280);
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) root.classList.remove('leaving'); });

  /* =====================================================================
     WORD SPLITTING (headlines + scrubbed paragraphs), done immediately
     ===================================================================== */
  function words(el, cls, inner) {
    var text = el.textContent.replace(/\s+/g, ' ').trim();
    el.setAttribute('aria-label', text);
    el.textContent = '';
    text.split(' ').forEach(function (w, i, arr) {
      var o = document.createElement('span');
      o.setAttribute('aria-hidden', 'true');
      if (inner) {
        o.className = 'w';
        var n = document.createElement('span');
        n.className = 'wi'; n.style.setProperty('--i', i); n.textContent = w;
        o.appendChild(n);
      } else { o.className = cls; o.textContent = w; }
      el.appendChild(o);
      if (i < arr.length - 1) el.appendChild(document.createTextNode(' '));
    });
  }
  $$('[data-split]').forEach(function (el) {
    words(el, '', true);
    if (el.hasAttribute('data-d')) el.style.setProperty('--d', el.getAttribute('data-d') + 'ms');
  });
  var scrubs = $$('[data-scrub]');
  scrubs.forEach(function (el) { words(el, 'sw', false); });

  /* =====================================================================
     HEADER, PROGRESS, MOBILE MENU (immediate)
     ===================================================================== */
  var hdr = $('.hdr'), prog = $('#progress'), btn = $('#menuBtn'), panel = $('#navPanel');
  var lastY = window.pageYOffset || 0;
  function closeMenu() { if (panel) panel.classList.remove('open'); if (btn) btn.setAttribute('aria-expanded', 'false'); }
  if (btn && panel) {
    btn.addEventListener('click', function () {
      var open = panel.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open && hdr) hdr.classList.remove('hide');
    });
    panel.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 1024) closeMenu(); });
  }

  /* =====================================================================
     SCROLL LOOP: header, progress, parallax, scrubbed text, timeline
     ===================================================================== */
  var pars = $$('.pimg .par');
  var tl = $('.tl-list'), tlItems = $$('.tl-item'), tlFill = $('.tl-fill');
  var ticking = false;

  function frame() {
    var y = window.pageYOffset || 0, vh = window.innerHeight;

    if (hdr) {
      hdr.classList.toggle('scrolled', y > 30);
      var dy = y - lastY;
      if (!(panel && panel.classList.contains('open'))) {
        if (y > 420 && dy > 6) hdr.classList.add('hide');
        else if (dy < -6 || y < 200) hdr.classList.remove('hide');
      }
    }
    lastY = y;

    if (prog) {
      var h = document.documentElement.scrollHeight - vh;
      prog.style.transform = 'scaleX(' + (h > 0 ? Math.min(y / h, 1) : 0) + ')';
    }

    if (!reduce) {
      pars.forEach(function (p) {
        var r = p.parentNode.getBoundingClientRect();
        if (r.bottom < -60 || r.top > vh + 60) return;
        var c = (r.top + r.height / 2 - vh / 2) / vh;
        var lim = r.height * 0.055;
        p.style.setProperty('--py', Math.max(-lim, Math.min(lim, -c * r.height * 0.14)).toFixed(1) + 'px');
      });

      scrubs.forEach(function (el) {
        var r = el.getBoundingClientRect();
        var start = vh * 0.88, end = vh * 0.42;
        var p = Math.max(0, Math.min(1, (start - r.top) / (start - end + r.height * 0.6)));
        var spans = el.children, n = spans.length, lit = Math.round(p * n);
        for (var i = 0; i < n; i++) spans[i].classList.toggle('on', i < lit);
      });

      if (tl) {
        var tr = tl.getBoundingClientRect(), mid = vh * 0.55;
        var prog2 = Math.max(0, Math.min(1, (mid - tr.top) / tr.height));
        if (tlFill) tlFill.style.transform = 'scaleY(' + prog2.toFixed(3) + ')';
        tlItems.forEach(function (it) {
          var ir = it.getBoundingClientRect();
          it.classList.toggle('on', ir.top < mid);
        });
      }
    }
    ticking = false;
  }
  function request() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  frame();

  /* =====================================================================
     REVEALS (observers start after the intro finishes)
     ===================================================================== */
  function startReveals() {
    // stagger siblings
    $$('[data-reveal]').forEach(function (el) {
      if (el.hasAttribute('data-d')) { el.style.setProperty('--d', el.getAttribute('data-d') + 'ms'); return; }
      var sibs = [].filter.call(el.parentNode.children, function (c) { return c.hasAttribute('data-reveal'); });
      el.style.setProperty('--d', Math.min(sibs.indexOf(el), 5) * 90 + 'ms');
    });
    $$('.g-item').forEach(function (it, i) { $('.pimg', it).style.setProperty('--d', (i % 3) * 120 + 'ms'); });

    var targets = $$('[data-reveal],[data-split],.pimg,.draw');
    if (!hasIO || reduce) { targets.forEach(function (t) { t.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (t) { io.observe(t); });
    // safety: never leave content hidden if something goes wrong
    setTimeout(function () { targets.forEach(function (t) { if (!t.classList.contains('in') && t.getBoundingClientRect().top < window.innerHeight) t.classList.add('in'); }); }, 4000);
  }
  setTimeout(startReveals, introOn ? 1350 : 0);

  /* =====================================================================
     MARQUEE: drifts on its own and speeds up as you scroll
     ===================================================================== */
  var mq = $('[data-marquee]');
  if (mq && !reduce) {
    var running = false, t0 = performance.now(), vis = true;
    var loop = function () {
      if (!vis) { running = false; return; }
      var half = mq.scrollWidth / 2;
      var x = -(((window.pageYOffset || 0) * 0.5 + (performance.now() - t0) * 0.035) % half);
      mq.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
      requestAnimationFrame(loop);
    };
    if (hasIO) {
      new IntersectionObserver(function (en) {
        vis = en[0].isIntersecting;
        if (vis && !running) { running = true; loop(); }
      }).observe(mq.parentNode);
    } else { running = true; loop(); }
  }

  /* ---------- Photo slots: use the real photo when the file exists ---------- */
  $$('[data-src]').forEach(function (el) {
    var img = new Image();
    img.onload = function () {
      el.style.backgroundImage = 'url("' + el.getAttribute('data-src') + '")';
      el.classList.add('has-img');
      var w = el.closest('.pimg'); if (w) w.classList.add('has-img');
    };
    img.src = el.getAttribute('data-src');
  });

  /* ---------- Accordion ---------- */
  var accs = $$('.acc-item');
  accs.forEach(function (item) {
    var b = $('.acc-btn', item);
    b.addEventListener('click', function () {
      var willOpen = !item.classList.contains('open');
      accs.forEach(function (o) { o.classList.remove('open'); $('.acc-btn', o).setAttribute('aria-expanded', 'false'); });
      if (willOpen) { item.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
    });
  });

  /* ---------- Gallery: filter (re-plays the reveal) + lightbox ---------- */
  var chips = $$('.g-chip'), items = $$('.g-item');
  if (chips.length && items.length) {
    var replay = function () {
      var shown = items.filter(function (i) { return !i.hidden; });
      shown.forEach(function (it, i) {
        var p = $('.pimg', it);
        p.classList.remove('in'); p.style.setProperty('--d', (i % 3) * 110 + 'ms');
      });
      void document.body.offsetWidth;
      requestAnimationFrame(function () { shown.forEach(function (it) { $('.pimg', it).classList.add('in'); }); });
    };
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        var f = c.getAttribute('data-filter');
        chips.forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
        items.forEach(function (it) { it.hidden = !(f === 'all' || it.getAttribute('data-cat') === f); });
        var n = items.filter(function (i) { return !i.hidden; }).length;
        var live = $('#gCount'); if (live) live.textContent = n + (n === 1 ? ' photograph' : ' photographs');
        if (!reduce) replay();
      });
    });
    var lb = $('#lb'), stage = $('#lbStage'), cap = $('#lbCap'), cur = 0, last = null;
    var visible = function () { return items.filter(function (i) { return !i.hidden; }); };
    var render = function (i) {
      var v = visible(); if (!v.length) return;
      cur = (i + v.length) % v.length;
      var clone = $('.pimg', v[cur]).cloneNode(true);
      clone.className = 'pimg in has-img-keep';
      clone.removeAttribute('style');
      var par = $('.par', clone); if (par) par.removeAttribute('style');
      stage.innerHTML = ''; stage.appendChild(clone);
      cap.textContent = v[cur].getAttribute('data-title') || '';
    };
    var openLb = function (it) {
      last = document.activeElement;
      render(visible().indexOf(it));
      lb.classList.add('open'); document.body.classList.add('no-scroll');
      $('#lbClose').focus();
    };
    var closeLb = function () { lb.classList.remove('open'); document.body.classList.remove('no-scroll'); if (last) last.focus(); };
    items.forEach(function (it) { it.addEventListener('click', function () { openLb(it); }); });
    $('#lbClose').addEventListener('click', closeLb);
    $('#lbPrev').addEventListener('click', function () { render(cur - 1); });
    $('#lbNext').addEventListener('click', function () { render(cur + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') render(cur - 1);
      if (e.key === 'ArrowRight') render(cur + 1);
    });
  }

  /* ---------- Enquiry form -> WhatsApp or email ---------- */
  var labels = { name: 'Name', phone: 'Mobile', email: 'Email', event: 'Event', date: 'Date', guests: 'Guests', place: 'Venue / city', message: 'Details' };
  var form = $('form[data-enquiry]');
  if (form) {
    var msgBox = form.elements['message'], count = $('#msgCount');
    if (msgBox && count) { var upd = function () { count.textContent = msgBox.value.length + '/600'; }; msgBox.addEventListener('input', upd); upd(); }
    var compose = function () {
      var f = form.elements, lines = ['Hello, I would like to enquire about an event with ' + CONFIG.name + '.'];
      Object.keys(labels).forEach(function (k) {
        var el = f[k]; if (!el) return;
        var v = (el.value || '').trim();
        if (v) lines.push(labels[k] + ': ' + (k === 'message' ? v.slice(0, 600) : v));
      });
      return lines.join('\n');
    };
    var ok = function () {
      var hp = form.elements['website'];
      if (hp && hp.value) return false;           // honeypot (spam bots)
      return form.reportValidity();
    };
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    $('#sendWa', form).addEventListener('click', function () {
      if (!ok()) return;
      window.open(waBase + '?text=' + encodeURIComponent(compose()), '_blank', 'noopener');
    });
    $('#sendMail', form).addEventListener('click', function () {
      if (!ok()) return;
      window.location.href = 'mailto:' + CONFIG.email + '?subject=' + encodeURIComponent('Event enquiry') + '&body=' + encodeURIComponent(compose());
    });
  }

  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();
})();
