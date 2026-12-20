/* Tony Baert page: the hero screen plays a live, looping mock of the Tony Baert homepage.
   Everything else on the page is static. */
(function () {
  // looping gallery: the centre slide is large, neighbours are smaller, and every few seconds
  // everything shifts right to left so the next slide becomes the centre.
  (function () {
    var stage = document.getElementById('gal-stage');
    if (!stage) return;
    var slides = Array.prototype.slice.call(stage.querySelectorAll('.gal-slide'));
    var n = slides.length, state = { pos: 0 };
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function layout() {
      var sw = slides[0].offsetWidth, step = sw * 0.96;
      slides.forEach(function (s, i) {
        var d = ((i - state.pos) % n + n) % n; if (d > n / 2) d -= n;
        var a = Math.min(Math.abs(d), 1);
        var scale = 1 - 0.2 * a;
        var x = Math.sign(d) * (Math.min(Math.abs(d), 1) * step + Math.max(Math.abs(d) - 1, 0) * step * 0.6);
        var op = Math.abs(d) <= 1.5 ? 1 : Math.max(0, 1 - (Math.abs(d) - 1.5) * 2);
        s.style.transform = 'translateX(' + x + 'px) scale(' + scale + ')';
        s.style.opacity = op;
        s.style.zIndex = 10 - Math.round(Math.abs(d) * 2);
      });
    }
    layout();
    window.addEventListener('resize', layout);
    if (reduced || !window.gsap) return;
    var cur, visible = false;
    function next() {
      state.pos = state.pos % n;
      cur = gsap.timeline({ onComplete: next, paused: !visible });
      cur.to(state, { pos: '+=1', duration: 1.5, ease: 'power3.inOut', onUpdate: layout }).to({}, { duration: 2.3 });
    }
    next();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { visible = e.isIntersecting; if (visible) cur.play(); else cur.pause(); });
      }, { threshold: 0.2 }).observe(stage);
    } else { visible = true; cur.play(); }
  })();

  var screen = document.getElementById('screen');
  var vp = document.getElementById('vp');
  var mini = document.getElementById('mini');
  if (!screen || !vp || !mini) return;

  // fit a 1440x900 homepage into the black screen with room to spare
  function fit() {
    var w = screen.clientWidth, h = screen.clientHeight;
    var vw = Math.min(w * 0.8, h * 0.8 * 1.6);
    vp.style.width = vw + 'px';
    vp.style.height = vw / 1.6 + 'px';
    mini.style.transform = 'scale(' + vw / 1440 + ')';
  }
  fit();
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(screen); else window.addEventListener('resize', fit);

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !window.gsap || !window.SplitText) return; // static first frame

  gsap.registerPlugin(SplitText);
  var q = function (s) { return mini.querySelector(s); };
  var qa = function (s) { return gsap.utils.toArray(mini.querySelectorAll(s)); };

  function build() {
    mini.classList.add('live');
    var sec2 = q('#m-sec2'), quote = q('#m-quote'), cover = q('#m-cover'), nav = q('#m-nav');
    var svcs = qa('.m-svc');
    var body = q('#m-arr-body'), heads = qa('#m-arr-h1, #m-arr-h2');
    var DARK = '#5a0a0a', LIGHT = '#ffffff';

    // initial positions
    gsap.set(sec2, { y: 900 });
    gsap.set(quote, { yPercent: 100 });
    gsap.set(svcs, { clipPath: 'inset(0% 0% 0% 100%)' });
    gsap.set(svcs.map(function (s) { return s.querySelector('img'); }), { xPercent: 12, scale: 1.12 });
    [body].concat(heads).forEach(function (p) {
      var l = p.getTotalLength();
      gsap.set(p, { strokeDasharray: l, strokeDashoffset: l });
    });

    // text split into masked lines, revealed bottom to top
    function split(el) { return SplitText.create(el, { type: 'lines', mask: 'lines' }).lines; }
    var heroLines = split(q('#m-hero h2 .l1')).concat(split(q('#m-hero h2 .l2')), split(q('#m-hero .m-p')));
    var s2Lines = split(q('#m-sec2 .s2t h3')).concat(split(q('#m-sec2 .m-p')));
    var intLines = split(q('#m-sec2 .m-int h3')).concat(split(q('#m-sec2 .m-int .lnk')));
    var svcLines = svcs.map(function (s) {
      var p = s.querySelector('.m-p');
      return split(s.querySelector('h3')).concat(p ? split(p) : []);
    });
    var qLines = split(q('#m-quote blockquote')).concat(split(q('#m-quote .by')));
    var EASE = 'power4.out', HOLD = 1.9;
    var reveal = function (tl, lines, at) {
      tl.from(lines, { yPercent: 115, duration: 1.2, ease: EASE, stagger: 0.1 }, at);
    };

    var tl = gsap.timeline({ repeat: -1, paused: true });
    tl.fromTo(cover, { opacity: 1 }, { opacity: 0, duration: 0.9, ease: 'power2.inOut' }, 0);
    tl.from(nav, { opacity: 0, y: -16, duration: 1, ease: EASE }, 0.6);

    // 1. hero: text rises, line by line
    reveal(tl, heroLines, 0.4);
    tl.from(q('.m-btns'), { y: 40, opacity: 0, duration: 1, ease: EASE }, 1.3);
    tl.to({}, { duration: HOLD });

    // 2. the cream section slides up over the hero, which stays put
    tl.addLabel('sec2');
    tl.to(sec2, { y: 0, duration: 1.8, ease: EASE }, 'sec2');
    tl.to(q('#m-hero'), { scale: 1.05, duration: 1.8, ease: EASE }, 'sec2');
    tl.to(nav, { color: DARK, duration: 0.8, ease: 'power2.out' }, 'sec2+=0.5');
    reveal(tl, s2Lines, 'sec2+=0.8');
    tl.from(q('.s2i img'), { yPercent: 14, scale: 1.12, duration: 1.8, ease: EASE }, 'sec2+=0.7');
    tl.to({}, { duration: HOLD });

    // 2b. keep scrolling down to the "what can Artoni do for you" section
    tl.addLabel('intro');
    tl.to(sec2, { y: -900, duration: 2.2, ease: 'power3.inOut' }, 'intro');
    reveal(tl, intLines, 'intro+=1.2');
    tl.to({}, { duration: HOLD - 0.3 });

    // 3. services: each image is wiped in from the right as a mask reveal
    svcs.forEach(function (s, i) {
      var prev = i === 0 ? null : svcs[i - 1];
      var lab = 'svc' + i, img = s.querySelector('img');
      tl.addLabel(lab);
      tl.to(s, { clipPath: 'inset(0% 0% 0% 0%)', duration: 2.0, ease: 'power3.inOut' }, lab);
      tl.to(img, { xPercent: 0, duration: 2.4, ease: 'power3.out' }, lab);
      tl.to(img, { scale: 1, duration: 3, ease: 'power2.out' }, lab);
      if (i === 0) tl.to(nav, { color: LIGHT, duration: 0.8, ease: 'power2.out' }, lab + '+=0.6');
      reveal(tl, svcLines[i], lab + '+=1.0');
      tl.to({}, { duration: HOLD - 0.2 });
    });

    // 4. quote slides up, the doodle arrow is drawn as a trim path
    tl.addLabel('quote');
    tl.to(quote, { yPercent: 0, duration: 1.8, ease: EASE }, 'quote');
    tl.to(nav, { color: DARK, duration: 0.8, ease: 'power2.out' }, 'quote+=0.4');
    reveal(tl, qLines, 'quote+=0.8');
    tl.to(body, { strokeDashoffset: 0, duration: 2.0, ease: 'power2.inOut' }, 'quote+=1.8');
    tl.to(heads, { strokeDashoffset: 0, duration: 0.45, ease: 'power1.out', stagger: 0.1 }, 'quote+=3.6');
    tl.to({}, { duration: HOLD + 0.6 });

    // 5. fade out, loop
    tl.to(cover, { opacity: 1, duration: 1, ease: 'power2.inOut' });
    tl.set(nav, { color: LIGHT });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) tl.play(); else tl.pause(); });
      }, { threshold: 0.15 }).observe(screen);
    } else tl.play();
    window.__tbTl = tl;
  }

  var done = false, go = function () { if (!done) { done = true; build(); } };
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(go); setTimeout(go, 2500); } else go();
})();

/* Landing page visual: a looping mock of the whole landing page scrolling inside a cream screen.
   The header is live text; the sections below are image slices that are revealed as they arrive. */
(function () {
  var screen = document.getElementById('lpscreen');
  var vp = document.getElementById('lpvp');
  var mini = document.getElementById('lpmini');
  if (!screen || !vp || !mini) return;

  function fit() {
    var w = screen.clientWidth, h = screen.clientHeight;
    var vw = Math.min(w * 0.8, h * 0.8 * 1.6);
    vp.style.width = vw + 'px';
    vp.style.height = vw / 1.6 + 'px';
    mini.style.transform = 'scale(' + vw / 1440 + ')';
  }
  fit();
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(screen); else window.addEventListener('resize', fit);

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !window.gsap || !window.SplitText) { mini.classList.add('live'); return; }
  gsap.registerPlugin(SplitText);

  var q = function (s) { return mini.querySelector(s); };
  var qa = function (s) { return gsap.utils.toArray(mini.querySelectorAll(s)); };

  function build() {
    mini.querySelectorAll('img').forEach(function (i) { i.loading = 'eager'; });
    mini.classList.add('live');
    var trk = q('#lp-trk'), cover = q('#lp-cover'), nav = q('#lp-nav'), navbg = q('#lp-navbg');
    var photo = q('.stage .photo'), line = q('.stage .line');
    var tag = q('.hd .tag'), cta = q('.hd .cta');
    var slices = qa('.sl');

    gsap.set(nav, { opacity: 0 });
    gsap.set(photo, { clipPath: 'inset(0% 0% 100% 0%)', scale: 1.08, transformOrigin: '50% 0%' });
    gsap.set(slices, { opacity: 0, y: 60 });
    gsap.set([tag, cta], { opacity: 0, y: 30 });
    gsap.set(cover, { opacity: 1 });

    var split = [];
    qa('.hd h3 .l1, .hd h3 .l2').forEach(function (el) {
      split.push(SplitText.create(el, { type: 'lines', mask: 'lines' }));
    });
    var lines = split.reduce(function (a, s) { return a.concat(s.lines); }, []);
    gsap.set(lines, { yPercent: 110 });
    gsap.set(line, { opacity: 1 });

    var EASE = 'power4.out', MOVE = 'power3.inOut', HOLD = 1.4;
    var tl = gsap.timeline({ repeat: -1, paused: true });

    // 1. header text rises line by line over the cream
    tl.to(cover, { opacity: 0, duration: 0.8, ease: 'power2.out' });
    tl.to(nav, { opacity: 1, duration: 0.8, ease: 'power2.out' }, '<0.2');
    tl.to(tag, { opacity: 1, y: 0, duration: 1.1, ease: EASE }, '<0.1');
    tl.to(lines, { yPercent: 0, duration: 1.3, ease: EASE, stagger: 0.14 }, '<0.1');
    tl.to(cta, { opacity: 1, y: 0, duration: 1.1, ease: EASE }, '>-0.8');
    tl.to({}, { duration: HOLD });

    // 2. scroll down to the illustration, the real photo is wiped in underneath it
    tl.addLabel('ill');
    tl.to(trk, { y: -500, duration: 1.7, ease: MOVE }, 'ill');
    tl.to(navbg, { opacity: 1, duration: 0.6 }, 'ill+=0.9');
    tl.to(photo, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 2.6, ease: 'power2.inOut' }, 'ill+=1.4');
    tl.to(line, { opacity: 0.1, duration: 1.8, ease: 'power2.inOut' }, 'ill+=2.2');
    tl.to({}, { duration: HOLD + 0.4 });

    // 3. the remaining sections: scroll to each, reveal it as it comes in, hold
    var stops = [1338, 2138, 2838, 3744, 4532, 5380, 6328, 7272, 8200];
    var which = [1, 2, 2, 3, 4, 5, 6, 7, 8];
    var seen = {};
    stops.forEach(function (y, i) {
      var k = which[i], lab = 'st' + i;
      tl.addLabel(lab);
      tl.to(trk, { y: -y, duration: 1.6, ease: MOVE }, lab);
      if (!seen[k]) {
        seen[k] = 1;
        var s = q('.sl[data-k="' + k + '"]');
        tl.to(s, { opacity: 1, y: 0, duration: 1.4, ease: EASE }, lab);
      }
      tl.to({}, { duration: HOLD });
    });
    // 4. back to cream, loop
    tl.to(cover, { opacity: 1, duration: 1, ease: 'power2.inOut' });
    tl.set(trk, { y: 0 });
    tl.set(navbg, { opacity: 0 });
    tl.set(nav, { opacity: 0 });
    tl.set(photo, { clipPath: 'inset(0% 0% 100% 0%)', scale: 1.08 });
    tl.set(line, { opacity: 1 });
    tl.set(slices, { opacity: 0, y: 60 });
    tl.set([tag, cta], { opacity: 0, y: 30 });
    tl.set(lines, { yPercent: 110 });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) tl.play(); else tl.pause(); });
      }, { threshold: 0.15 }).observe(screen);
    } else tl.play();
    window.__lpTl = tl;
  }

  var done = false, go = function () { if (!done) { done = true; build(); } };
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(go); setTimeout(go, 2500); } else go();
})();

/* Textures + photos row. Left: two textures painted over each other from top to bottom with a torn
   edge. Right: three sets of photos fly in from the sides, hold, fade out, next set. */
(function () {
  var txp = document.getElementById('txp'), rip = document.getElementById('rip');
  if (!txp || !rip || !window.gsap) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // left: painted wipe, texture 2 over 1, then texture 1 back over 2
  var b = document.getElementById('txb'), c = document.getElementById('txc');
  var FULL = 176; // cqw, panel height 165.6 plus the torn edge
  var py = { b: 0, c: 0 };
  function setY(el, key) { return function () { el.style.setProperty('--y', py[key] + 'cqw'); }; }
  var tlA = gsap.timeline({ repeat: -1, paused: true });
  tlA.to({}, { duration: 1.2 });
  tlA.to(py, { b: FULL, duration: 3.2, ease: 'power2.inOut', onUpdate: setY(b, 'b') });
  tlA.to({}, { duration: 1.6 });
  tlA.to(py, { c: FULL, duration: 3.2, ease: 'power2.inOut', onUpdate: setY(c, 'c') });
  tlA.to({}, { duration: 1.0 });
  tlA.add(function () { py.b = 0; py.c = 0; b.style.setProperty('--y', '0cqw'); c.style.setProperty('--y', '0cqw'); });

  // right: photo sets
  var DIR = { l: [-150, 0], r: [150, 0], t: [0, -150], b: [0, 150] };
  var sets = ['a', 'b', 'c'].map(function (k) { return gsap.utils.toArray(rip.querySelectorAll('.ri[data-set="' + k + '"]')); });
  gsap.set(rip.querySelectorAll('.ri'), { opacity: 0 });
  var tlB = gsap.timeline({ repeat: -1, paused: true });
  sets.forEach(function (imgs) {
    tlB.addLabel('s' + tlB.duration());
    imgs.forEach(function (im, i) {
      var d = DIR[im.getAttribute('data-from')];
      tlB.fromTo(im, { xPercent: d[0], yPercent: d[1], opacity: 0, scale: 0.94 },
        { xPercent: 0, yPercent: 0, opacity: 1, scale: 1, duration: 1.5, ease: 'power3.out' }, '>' + (i === 0 ? '' : '-1.2'));
    });
    tlB.to({}, { duration: 2.2 });
    tlB.to(imgs, { opacity: 0, duration: 0.9, ease: 'power1.inOut' });
    tlB.to({}, { duration: 0.2 });
  });
  window.__txA = tlA; window.__txB = tlB;

  [[txp, tlA], [rip, tlB]].forEach(function (p) {
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) p[1].play(); else p[1].pause(); });
      }, { threshold: 0.2 }).observe(p[0]);
    } else p[1].play();
  });
})();
