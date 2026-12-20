/* Tony Baert page: smooth scroll, text reveal, overlap, stacked services, arrow trim */
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var video = document.getElementById('hv');

  // video: play only while visible, never for reduced motion
  if (video && !reduced && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
        else video.pause();
      });
    }, { threshold: 0.1 }).observe(video);
  }
  if (reduced || !window.gsap || !window.ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger, SplitText);

  // smooth scroll
  if (window.Lenis) {
    var lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  function start() {
    // headline and subheading: rise from the bottom, staggered
    var tl = gsap.timeline({ delay: 0.15 });
    document.querySelectorAll('[data-split]').forEach(function (el, i) {
      var s = SplitText.create(el, { type: 'words,lines', mask: 'lines' });
      tl.from(s.words, { yPercent: 115, duration: 1.1, ease: 'power4.out', stagger: 0.09 }, i === 0 ? 0 : 0.35);
    });
    tl.from('.stage .tags li', { y: 20, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08 }, 0.9);
    tl.from('.screen', { y: 60, opacity: 0, duration: 1.1, ease: 'power3.out' }, 0.6);

    var mm = gsap.matchMedia();

    mm.add('(min-width: 992px)', function () {
      // hero stays pinned (CSS sticky); the video drifts slower than the page while the white section arrives
      gsap.to('#hv', {
        yPercent: -10, scale: 1.08, ease: 'none',
        scrollTrigger: { trigger: '#overlap', start: 'top bottom', end: 'top top', scrub: true }
      });
      gsap.to('.stage .hero', {
        opacity: 0.0, y: -40, ease: 'none',
        scrollTrigger: { trigger: '#overlap', start: 'top 70%', end: 'top 15%', scrub: true }
      });

      // services: each image slides in from the right and covers the previous one
      var slides = gsap.utils.toArray('#svc .slide');
      var dots = gsap.utils.toArray('#svc .dots i');
      gsap.set(slides.slice(1), { xPercent: 100 });
      var st = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: '#svc', start: 'top top', end: '+=' + (slides.length - 1) * 100 + '%',
          pin: true, scrub: 0.6, anticipatePin: 1,
          onUpdate: function (self) {
            var idx = Math.min(slides.length - 1, Math.round(self.progress * (slides.length - 1)));
            dots.forEach(function (d, i) { d.classList.toggle('on', i === idx); });
          }
        }
      });
      slides.slice(1).forEach(function (s, i) {
        st.to(s, { xPercent: 0, duration: 1 }, i);
        st.to(slides[i], { xPercent: -12, scale: 0.97, filter: 'brightness(.6)', duration: 1 }, i);
      });
      st.to({}, { duration: 0.25 }); // short hold on the last image before the page scrolls on
    });

    // image parallax
    gsap.utils.toArray('.pimg img').forEach(function (img) {
      gsap.fromTo(img, { yPercent: -7 }, {
        yPercent: 7, ease: 'none',
        scrollTrigger: { trigger: img.parentNode, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });

    // text rows fade up
    gsap.utils.toArray('.row').forEach(function (row) {
      gsap.from(row.children, {
        y: 40, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.12,
        scrollTrigger: { trigger: row, start: 'top 85%', once: true }
      });
    });

    // doodle arrow: drawn on from its tail to its tip
    var arrow = document.getElementById('arrow');
    if (arrow) {
      gsap.fromTo(arrow, { clipPath: 'inset(0 100% 0 0)' }, {
        clipPath: 'inset(0 0% 0 0)', duration: 1.6, ease: 'power2.inOut',
        scrollTrigger: { trigger: '.quote', start: 'top 60%', once: true }
      });
    }
  }

  var go = function () { start(); ScrollTrigger.refresh(); };
  if (document.fonts && document.fonts.ready) {
    var done = false, fire = function () { if (!done) { done = true; go(); } };
    document.fonts.ready.then(fire); setTimeout(fire, 2500);
  } else go();
})();
