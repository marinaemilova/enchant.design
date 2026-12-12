/* enChant Design — replaces webflow.js, jQuery and Finsweet with small vanilla pieces. */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Mobile nav (was Webflow navbar + IX2 a-2/a-3 + Finsweet scroll-disable) ---------- */
  $$('.w-nav').forEach((nav) => {
    const btn = $('.w-nav-button', nav);
    const menu = $('.w-nav-menu', nav);
    if (!btn || !menu) return;
    const home = menu.parentNode, next = menu.nextSibling;
    const overlay = document.createElement('div');
    overlay.className = 'w-nav-overlay';
    nav.appendChild(overlay);
    const top = $('.menu-icon1_line-top', btn), mid = $('.menu-icon1_line-middle', btn), bot = $('.menu-icon1_line-bottom', btn);
    const ease = 'quint.inOut';
    const icon = gsap.timeline({ paused: true })
      .to(mid, { width: 0, duration: 0.2, ease }, 0)
      .to(bot, { y: -8, duration: 0.4, ease }, 0)
      .to(top, { y: 8, duration: 0.4, ease }, 0)
      .to(top, { rotation: -45, duration: 0.6, ease }, 0)
      .to(bot, { rotation: 45, duration: 0.6, ease }, 0);
    let open = false;
    const set = (o) => {
      open = o;
      btn.classList.toggle('w--open', o);
      btn.setAttribute('aria-expanded', o);
      document.body.style.overflow = o ? 'hidden' : '';
      if (o) {
        overlay.appendChild(menu);
        menu.setAttribute('data-nav-menu-open', '');
        overlay.style.display = 'block';
        icon.play();
        gsap.fromTo(menu, { yPercent: -10, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.4, ease: 'power2.out' });
      } else {
        icon.reverse();
        gsap.to(menu, { yPercent: -10, autoAlpha: 0, duration: 0.3, ease: 'power2.in', onComplete: () => {
          menu.removeAttribute('data-nav-menu-open');
          gsap.set(menu, { clearProps: 'all' });
          home.insertBefore(menu, next);
          overlay.style.display = 'none';
        } });
      }
    };
    btn.setAttribute('role', 'button');
    btn.setAttribute('tabindex', '0');
    btn.setAttribute('aria-label', 'Menu');
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', () => set(!open));
    btn.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(!open); } });
    menu.addEventListener('click', (e) => { if (open && e.target.closest('a')) set(false); });
    addEventListener('resize', () => { if (open && innerWidth > 991) set(false); });
  });

  /* ---------- Background videos: pause off-screen, respect reduced motion ---------- */
  $$('.w-background-video video').forEach((v) => {
    if (reduce) { v.removeAttribute('autoplay'); v.pause(); return; }
    new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause())).observe(v);
  });

  /* ---------- Custom checkbox (was webflow.js) ---------- */
  $$('.w-checkbox').forEach((label) => {
    const input = $('input[type=checkbox]', label), box = $('.w-checkbox-input', label);
    if (!input || !box) return;
    input.addEventListener('change', () => box.classList.toggle('w--redirected-checked', input.checked));
    input.addEventListener('focus', () => box.classList.add('w--redirected-focus'));
    input.addEventListener('blur', () => box.classList.remove('w--redirected-focus'));
  });

  /* ---------- Contact form -> Web3Forms, using the Webflow success/error blocks ---------- */
  $$('.w-form form').forEach((form) => {
    const wrap = form.closest('.w-form');
    const done = $('.w-form-done', wrap), fail = $('.w-form-fail', wrap);
    const submit = $('[type=submit]', form);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const label = submit.value;
      submit.value = submit.dataset.wait || 'Please wait...';
      try {
        const res = await fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.success === false) throw new Error(data.message || res.status);
        form.style.display = 'none';
        done.style.display = 'block';
        fail.style.display = 'none';
      } catch (err) {
        console.warn('Contact form:', err.message);
        fail.style.display = 'block';
      } finally {
        submit.value = label;
      }
    });
  });

  /* ---------- Number count-up (was Finsweet cnumbercount) ---------- */
  $$('[fs-cnumbercount-element="number"]').forEach((el) => {
    const end = parseFloat(el.textContent) || 0;
    if (reduce) return;
    const o = { v: 0 };
    el.textContent = '0';
    gsap.to(o, {
      v: end, duration: 2, ease: 'power1.out', // duration is a guess, Finsweet's default
      onUpdate: () => (el.textContent = Math.round(o.v)),
      scrollTrigger: { trigger: el, start: 'top 90%', toggleActions: 'play none none none' },
    });
  });

  /* ---------- Services marquee (was IX2 "a": 0 -> -112rem over 30s, looping) ---------- */
  // Seamless: the track holds two identical lists, so we move it by exactly one list
  // (measured, not a fixed rem value) and wrap. Speed matches the original: 112rem per 30s.
  if (!reduce) $$('.logo_component').forEach((m) => {
    const lists = $$('.logo_list', m);
    if (lists.length < 2) return;
    let tween;
    const build = () => {
      if (tween) tween.kill();
      gsap.set(m, { x: 0 });
      const dist = lists[1].offsetLeft - lists[0].offsetLeft;
      const pxPerSec = (112 * parseFloat(getComputedStyle(document.documentElement).fontSize)) / 30;
      tween = gsap.to(m, { x: -dist, duration: dist / pxPerSec, ease: 'none', repeat: -1 });
    };
    build();
    document.fonts && document.fonts.ready.then(build); // widths change once Adobe Fonts load
    let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(build, 200); });
  });

  /* ---------- Work: horizontal scroll of case studies (was IX2 a-11/17/18/19, one per breakpoint) ---------- */
  const work = $('.section_work'), track = $('.case_studies-wrapper');
  if (work && track && !reduce) {
    const mm = gsap.matchMedia();
    [['(min-width: 992px)', -20], ['(min-width: 768px) and (max-width: 991px)', -125],
     ['(min-width: 480px) and (max-width: 767px)', -170], ['(max-width: 479px)', -195]]
      .forEach(([q, vw]) => mm.add(q, () => {
        // Keyframes: 0 until 34% of the section's scroll progress, then to N vw at 70%, then hold.
        gsap.timeline({ scrollTrigger: { trigger: work, start: 'top bottom', end: 'bottom top', scrub: 0.5 } })
          .set(track, { x: 0 }, 0)
          .to(track, { x: () => (innerWidth * vw) / 100, ease: 'none', duration: 0.36 }, 0.34)
          .to({}, { duration: 0.3 }, 0.7);
      }));
  }
})();
