/* Tony Baert page: title reveal and the hero scroll video only */
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var video = document.getElementById('hv');

  // video plays only while visible, and never with reduced motion
  if (video && !reduced && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
        else video.pause();
      });
    }, { threshold: 0.1 }).observe(video);
  }
  if (reduced || !window.gsap || !window.SplitText) return;
  gsap.registerPlugin(SplitText);

  function start() {
    var tl = gsap.timeline({ delay: 0.15 });
    document.querySelectorAll('[data-split]').forEach(function (el, i) {
      var s = SplitText.create(el, { type: 'words,lines', mask: 'lines' });
      tl.from(s.words, { yPercent: 115, duration: 1.1, ease: 'power4.out', stagger: 0.09 }, i === 0 ? 0 : 0.35);
    });
    tl.from('.hero .tags li', { y: 20, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08 }, 0.9);
  }
  var done = false, fire = function () { if (!done) { done = true; start(); } };
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(fire); setTimeout(fire, 2500); } else fire();
})();
