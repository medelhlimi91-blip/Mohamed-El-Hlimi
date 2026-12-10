(function () {
  var nav = document.querySelector('.nav');
  var btn = document.querySelector('.menu-btn');

  // sticky nav background
  function onScroll() { nav.classList.toggle('scrolled', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // mobile menu
  btn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
    document.documentElement.classList.toggle('menu-open', open);
  });
  document.querySelectorAll('.menu a').forEach(function (a) {
    a.addEventListener('click', function () { nav.classList.remove('open'); btn.setAttribute('aria-expanded', false); document.documentElement.classList.remove('menu-open'); });
  });

  // reveal on scroll
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // active section in menu
  var links = {};
  document.querySelectorAll('.menu a[href^="#"]').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var l = links[e.target.id];
        if (l && e.isIntersecting) {
          Object.values(links).forEach(function (x) { x.classList.remove('active'); });
          l.classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { so.observe(s); });
  }

  // article filters
  var chips = document.querySelectorAll('.chip');
  var arts = document.querySelectorAll('.articles li');
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      chips.forEach(function (x) { x.classList.remove('active'); });
      c.classList.add('active');
      var f = c.dataset.filter;
      arts.forEach(function (li) {
        li.classList.toggle('hide', f !== 'all' && li.dataset.status !== f);
      });
    });
  });

  // count-up stats
  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, end = +el.dataset.count, start = performance.now();
        (function tick(now) {
          var p = Math.min((now - start) / 1200, 1);
          el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(tick);
        })(start);
        co.unobserve(el);
      });
    });
    counters.forEach(function (el) { co.observe(el); });
  }


  // ---------- 3D books carousel ----------
  var shelf = document.querySelector('[data-shelf]');
  if (shelf) {
    var BOOKS = [
      { t: 'التأمين التكافلي بالمغرب', s: 'دراسة في إشكالية التقنين ومسارات التمكين', p: 'دار كلتورا الدولية للنشر والتوزيع' },
      { t: 'السياسة السكنية بالمغرب', s: 'ورهان التمويل التشاركي', p: 'دار كلتورا الدولية للنشر والتوزيع' },
      { t: 'دور الفقه المالكي', s: 'في تشكيل القانون المغربي', p: 'دار الإحياء للنشر والتوزيع' }
    ];
    var wraps = Array.prototype.slice.call(shelf.querySelectorAll('.book3d-wrap'));
    var n = wraps.length, cur = 0, isOpen = false;
    var info = shelf.querySelector('.book-info');
    var elN = shelf.querySelector('[data-bi-n]'), elT = shelf.querySelector('[data-bi-title]'),
        elS = shelf.querySelector('[data-bi-sub]'), elP = shelf.querySelector('[data-bi-pub]');
    var openBtn = shelf.querySelector('[data-open]');
    var dotsBox = shelf.querySelector('.dots');
    var stage = shelf.querySelector('.stage');

    wraps.forEach(function (w, i) {
      var d = document.createElement('button');
      d.setAttribute('aria-label', 'الكتاب ' + (i + 1));
      d.addEventListener('click', function () { go(i); });
      dotsBox.appendChild(d);
    });
    var dots = dotsBox.querySelectorAll('button');

    function setOpen(v) {
      isOpen = v;
      wraps[cur].classList.toggle('open', v);
      openBtn.textContent = v ? 'إغلاق الكتاب' : 'تصفح الكتاب';
    }
    function render(first) {
      wraps.forEach(function (w, i) {
        var off = (i - cur + n) % n;
        w.classList.remove('pos-0', 'pos-next', 'pos-prev', 'open');
        w.classList.add(off === 0 ? 'pos-0' : off === 1 ? 'pos-next' : 'pos-prev');
        w.setAttribute('aria-hidden', off === 0 ? 'false' : 'true');
        var b = w.querySelector('.book3d'); b.style.setProperty('--tx', '0deg'); b.style.setProperty('--ty', '0deg');
      });
      dots.forEach(function (d, i) { d.classList.toggle('on', i === cur); });
      var B = BOOKS[cur];
      var apply = function () {
        elN.textContent = ('0' + (cur + 1)).slice(-2);
        elT.textContent = B.t; elS.textContent = B.s; elP.textContent = B.p;
        info.classList.remove('swap');
      };
      if (first) apply(); else { info.classList.add('swap'); setTimeout(apply, 300); }
      isOpen = false; openBtn.textContent = 'تصفح الكتاب';
    }
    function go(i) { if (i === cur) return; cur = (i + n) % n; render(); }
    shelf.querySelector('[data-next]').addEventListener('click', function () { go(cur + 1); });
    shelf.querySelector('[data-prev]').addEventListener('click', function () { go(cur - 1); });
    openBtn.addEventListener('click', function () { setOpen(!isOpen); });

    var dragged = false;
    wraps.forEach(function (w, i) {
      w.addEventListener('click', function () {
        if (dragged) return;
        if (i === cur) setOpen(!isOpen); else go(i);
      });
    });

    // tilt the active book with the pointer
    stage.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || isOpen) return;
      var r = stage.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      var b = wraps[cur].querySelector('.book3d');
      wraps[cur].classList.remove('settle');
      b.style.setProperty('--ty', (px * 30).toFixed(1) + 'deg');
      b.style.setProperty('--tx', (-py * 14).toFixed(1) + 'deg');
    });
    stage.addEventListener('pointerleave', function () {
      var w = wraps[cur], b = w.querySelector('.book3d');
      w.classList.add('settle');
      b.style.setProperty('--ty', '0deg'); b.style.setProperty('--tx', '0deg');
    });

    // swipe
    var sx = null;
    stage.addEventListener('pointerdown', function (e) { sx = e.clientX; dragged = false; });
    stage.addEventListener('pointerup', function (e) {
      if (sx === null) return;
      var dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 40) { dragged = true; go(dx > 0 ? cur + 1 : cur - 1); setTimeout(function () { dragged = false; }, 50); }
    });

    // keyboard
    shelf.setAttribute('tabindex', '-1');
    shelf.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') go(cur + 1);
      if (e.key === 'ArrowRight') go(cur - 1);
    });

    // sparkles
    var sp = document.querySelector('.books-sec .sparkles');
    if (sp) for (var k = 0; k < 26; k++) {
      var s = document.createElement('i');
      s.style.left = (Math.random() * 100) + '%'; s.style.top = (10 + Math.random() * 80) + '%';
      s.style.setProperty('--t', (4 + Math.random() * 5).toFixed(1) + 's');
      s.style.setProperty('--d', (-Math.random() * 8).toFixed(1) + 's');
      sp.appendChild(s);
    }
    render(true);
  }


  // ---------- phones: paged (one screen per swipe) mode ----------
  var mq = window.matchMedia('(max-width: 760px)');
  var sections = Array.prototype.slice.call(document.querySelectorAll('main > section'));
  var dotsWrap = document.createElement('nav');
  dotsWrap.className = 'page-dots'; dotsWrap.setAttribute('aria-label', 'الصفحات');
  sections.forEach(function (sec, i) {
    var d = document.createElement('button');
    d.setAttribute('aria-label', 'الصفحة ' + (i + 1));
    d.addEventListener('click', function () { sec.scrollIntoView({ behavior: 'smooth' }); });
    dotsWrap.appendChild(d);
    sec.querySelectorAll('.reveal').forEach(function (el, k) { el.style.setProperty('--i', Math.min(k, 8)); });
  });
  document.body.appendChild(dotsWrap);
  var pdots = dotsWrap.querySelectorAll('button');
  function setPaged() { document.documentElement.classList.toggle('paged', mq.matches); }
  setPaged();
  if (mq.addEventListener) mq.addEventListener('change', setPaged); else mq.addListener(setPaged);
  if ('IntersectionObserver' in window) {
    var po = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        sections.forEach(function (s) { s.classList.toggle('is-active', s === e.target); });
        var idx = sections.indexOf(e.target);
        pdots.forEach(function (d, i) { d.classList.toggle('on', i === idx); });
        // dark sections: lighter dots
        dotsWrap.classList.toggle('on-dark', /hero|books-sec|dark|contact/.test(e.target.className));
      });
    }, { rootMargin: '-50% 0px -50% 0px' });
    sections.forEach(function (s) { po.observe(s); });
  } else {
    sections.forEach(function (s) { s.classList.add('is-active'); });
  }

  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
