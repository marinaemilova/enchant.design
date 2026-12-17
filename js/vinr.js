/* Vinr case study: scroll reel warped onto the laptop screen, with a pause button. No dependencies. */
(function () {
  'use strict';
  var video = document.getElementById('vinrReel'), stage = document.getElementById('vinrStage'), btn = document.getElementById('vinrToggle');
  if (!video || !stage) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function setPaused(p) {
    btn.setAttribute('aria-pressed', p ? 'true' : 'false');
    btn.setAttribute('aria-label', p ? 'Play the scroll preview' : 'Pause the scroll preview');
  }
  var userPaused = false;
  btn.addEventListener('click', function () { if (video.paused) { userPaused = false; video.play().catch(function () {}); } else { userPaused = true; video.pause(); } });
  video.addEventListener('play', function () { setPaused(false); });
  video.addEventListener('pause', function () { setPaused(true); });
  if (reduce) { video.removeAttribute('autoplay'); video.pause(); userPaused = true; setPaused(true); }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { if (!userPaused) video.play().catch(function () {}); }
        else if (!video.paused) { video.pause(); }
      });
    }, { threshold: 0.15 }).observe(video);
  }
  var IMG_W = 2000, IMG_H = 1183;
  var quad = video.getAttribute('data-quad').split(' ').map(function (p) { return p.split(',').map(Number); });
  function homography(w, h, q) {
    var src = [[0, 0], [w, 0], [w, h], [0, h]], A = [], b = [], i, j, k;
    for (i = 0; i < 4; i++) {
      var x = src[i][0], y = src[i][1], u = q[i][0], v = q[i][1];
      A.push([x, y, 1, 0, 0, 0, -x * u, -y * u]); b.push(u);
      A.push([0, 0, 0, x, y, 1, -x * v, -y * v]); b.push(v);
    }
    for (i = 0; i < 8; i++) {
      var m = i;
      for (j = i + 1; j < 8; j++) if (Math.abs(A[j][i]) > Math.abs(A[m][i])) m = j;
      var t = A[i]; A[i] = A[m]; A[m] = t; t = b[i]; b[i] = b[m]; b[m] = t;
      for (j = i + 1; j < 8; j++) { var f = A[j][i] / A[i][i]; for (k = i; k < 8; k++) A[j][k] -= f * A[i][k]; b[j] -= f * b[i]; }
    }
    var s = [];
    for (i = 7; i >= 0; i--) { var sum = b[i]; for (j = i + 1; j < 8; j++) sum -= A[i][j] * s[j]; s[i] = sum / A[i][i]; }
    return s;
  }
  function place() {
    var k = stage.clientWidth / IMG_W, w = 1440, h = 1220;
    var q = quad.map(function (p) { return [p[0] * k, p[1] * k]; });
    var H = homography(w, h, q);
    video.style.transform = 'matrix3d(' + [H[0], H[3], 0, H[6], H[1], H[4], 0, H[7], 0, 0, 1, 0, H[2], H[5], 0, 1].join(',') + ')';
    video.classList.add('is-mapped');
  }
  place();
  if ('ResizeObserver' in window) new ResizeObserver(place).observe(stage); else window.addEventListener('resize', place);

  /* ---- family of pages: the screenshots travel only while the page scrolls, like a scrubbed video ---- */
  var wrap = document.querySelector('.vinr-duo__reel'), track = wrap && wrap.querySelector('.vinr-reel__track');
  if (wrap && track && !reduce) {
    var SPEED = 0.55, offset = 0, half = 0, last = window.pageYOffset, active = false, raf = 0;
    var measure = function () { half = track.scrollHeight / 2; };
    var render = function () { raf = 0; track.style.transform = 'translate3d(0,' + (-offset).toFixed(1) + 'px,0)'; };
    var onScroll = function () {
      var y = window.pageYOffset, d = y - last; last = y;
      if (!active || !half) return;
      offset = (((offset + d * SPEED) % half) + half) % half;
      if (!raf) raf = requestAnimationFrame(render);
    };
    measure();
    window.addEventListener('load', measure);
    window.addEventListener('resize', measure);
    if ('ResizeObserver' in window) new ResizeObserver(measure).observe(track);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { active = es[0].isIntersecting; last = window.pageYOffset; }, { rootMargin: '20% 0px' }).observe(wrap); else active = true;
    window.addEventListener('scroll', onScroll, { passive: true });
  }
})();
