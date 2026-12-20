/* Tony Baert page: the hero screen plays a live, looping mock of the Tony Baert homepage.
   Everything else on the page is static. */
(function () {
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
    var sec2 = q('#m-sec2'), quote = q('#m-quote'), cover = q('#m-cover'), arrow = q('#m-arrow');
    var svcs = qa('.m-svc');

    // initial positions
    gsap.set(sec2, { yPercent: 100 });
    gsap.set(quote, { yPercent: 100 });
    gsap.set(svcs, { xPercent: 100 });

    // text split into masked lines, revealed bottom to top
    function split(el) { return SplitText.create(el, { type: 'lines', mask: 'lines' }).lines; }
    var heroLines = split(q('#m-hero h2 .l1')).concat(split(q('#m-hero h2 .l2')), split(q('#m-hero .m-p')));
    var s2Lines = split(q('#m-sec2 h3')).concat(split(q('#m-sec2 .m-p')));
    var svcLines = svcs.map(function (s) {
      var p = s.querySelector('.m-p');
      return split(s.querySelector('h3')).concat(p ? split(p) : []);
    });
    var qLines = split(q('#m-quote blockquote')).concat(split(q('#m-quote .by')));
    var EASE = 'power4.out', HOLD = 3.2;
    var reveal = function (tl, lines, at) {
      tl.from(lines, { yPercent: 115, duration: 1.7, ease: EASE, stagger: 0.14 }, at);
    };

    var tl = gsap.timeline({ repeat: -1, paused: true });
    tl.fromTo(cover, { opacity: 1 }, { opacity: 0, duration: 1.2, ease: 'power2.inOut' }, 0);

    // 1. hero: text rises, line by line
    reveal(tl, heroLines, 0.6);
    tl.from(q('.m-btns'), { y: 40, opacity: 0, duration: 1.4, ease: EASE }, 2.0);
    tl.to({}, { duration: HOLD });

    // 2. the cream section slides up over the hero, which stays put
    tl.addLabel('sec2');
    tl.to(sec2, { yPercent: 0, duration: 2.6, ease: EASE }, 'sec2');
    tl.to(q('#m-hero'), { scale: 1.05, duration: 2.6, ease: EASE }, 'sec2');
    reveal(tl, s2Lines, 'sec2+=1.1');
    tl.from(q('.s2i img'), { yPercent: 14, scale: 1.12, duration: 2.4, ease: EASE }, 'sec2+=1.0');
    tl.to({}, { duration: HOLD });

    // 3. services: each image slides in from the right and overlaps the one before
    svcs.forEach(function (s, i) {
      var prev = i === 0 ? sec2 : svcs[i - 1];
      var lab = 'svc' + i;
      tl.addLabel(lab);
      tl.to(s, { xPercent: 0, duration: 2.8, ease: EASE }, lab);
      tl.to(prev, { xPercent: -9, duration: 2.8, ease: EASE }, lab);
      tl.to(prev.querySelector('.dim'), { opacity: 0.55, duration: 2.8, ease: EASE }, lab);
      tl.from(s.querySelector('img'), { scale: 1.12, duration: 3.2, ease: EASE }, lab);
      reveal(tl, svcLines[i], lab + '+=1.2');
      tl.to({}, { duration: HOLD - 0.4 });
    });

    // 4. quote slides up, the doodle arrow draws on
    tl.addLabel('quote');
    tl.to(quote, { yPercent: 0, duration: 2.6, ease: EASE }, 'quote');
    reveal(tl, qLines, 'quote+=1.1');
    tl.fromTo(arrow, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.8, ease: 'power2.inOut' }, 'quote+=2.8');
    tl.to({}, { duration: HOLD + 0.8 });

    // 5. fade out, loop
    tl.to(cover, { opacity: 1, duration: 1.4, ease: 'power2.inOut' });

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
