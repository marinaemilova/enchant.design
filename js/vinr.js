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

  /* ---- family of pages: the screenshots drift upward on their own, like a looping video; scrolling adds a speed boost ---- */
  var wrap = document.querySelector('.vinr-duo__reel'), track = wrap && wrap.querySelector('.vinr-reel__track');
  if (wrap && track) {
    var BASE = reduce ? 14 : 48;          /* px per second on its own; slower for reduced motion */
    var BOOST = reduce ? 0 : 0.6;         /* extra px of travel per px the page scrolls */
    var offset = 0, half = 0, last = window.pageYOffset, lastT = 0, active = true, running = false;
    var measure = function () { half = track.scrollHeight / 2; };
    var tick = function (t) {
      if (!active || document.hidden) { running = false; return; }
      var dt = lastT ? Math.min((t - lastT) / 1000, 0.1) : 0; lastT = t;
      var y = window.pageYOffset, d = y - last; last = y;
      if (half) {
        offset = (((offset + BASE * dt + d * BOOST) % half) + half) % half;
        track.style.transform = 'translate3d(0,' + (-offset).toFixed(1) + 'px,0)';
      }
      requestAnimationFrame(tick);
    };
    var start = function () { if (running) return; running = true; lastT = 0; last = window.pageYOffset; requestAnimationFrame(tick); };
    measure();
    window.addEventListener('load', measure);
    window.addEventListener('resize', measure);
    document.addEventListener('visibilitychange', function () { if (!document.hidden && active) start(); });
    if ('ResizeObserver' in window) new ResizeObserver(measure).observe(track);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { active = es[0].isIntersecting; if (active) start(); }, { rootMargin: '10% 0px' }).observe(wrap);
    } else start();
  }
})();

/* Logo loop: play only while on screen, and not at all for reduced motion */
(function(){
  var v=document.querySelector('.vinr-logo-loop');if(!v)return;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){v.removeAttribute('autoplay');v.pause();return;}
  if(!('IntersectionObserver' in window))return;
  new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var p=v.play();if(p&&p.catch)p.catch(function(){});}else v.pause();});},{threshold:.2}).observe(v);
})();
