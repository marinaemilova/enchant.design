/* Tony Baert page: the hero screen plays a live, looping mock of the Tony Baert homepage.
   Everything else on the page is static. */
(function () {
  // pinned horizontal gallery: vertical scroll slides the section visuals right to left
  (function () {
    var gal = document.getElementById('gal'), track = document.getElementById('gal-track');
    if (!gal || !window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    var mm = gsap.matchMedia();
    mm.add('(min-width: 992px) and (prefers-reduced-motion: no-preference)', function () {
      var dist = function () { return track.scrollWidth - window.innerWidth; };
      gsap.to(track, {
        x: function () { return -dist(); }, ease: 'none',
        scrollTrigger: { trigger: gal, start: 'top top', end: function () { return '+=' + dist() * 1.1; }, pin: '.gal-pin', scrub: 1.2, invalidateOnRefresh: true }
      });
    });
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
