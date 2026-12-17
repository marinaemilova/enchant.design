/*
 * enChant Design — interactions
 * Ported 1:1 from the Webflow IX3 interactions (read via the Webflow API, Dec 2026).
 * Requires gsap, ScrollTrigger, SplitText (all free since GSAP 3.13).
 *
 * Easing: IX3 stores eases as an index. Assumed mapping (GSAP order):
 *   0 none · 2 power1.out · 5 power2.out · 8 power3.out   <- GUESS, tune by eye.
 */
gsap.registerPlugin(ScrollTrigger, SplitText);

const E = { 0: 'none', 1: 'power1.in', 2: 'power1.out', 5: 'power2.out', 8: 'power3.out' };
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Split helpers: masked lines (IX3 "lines + mask") and words
const lines = (els, mask = true) => els.length ? SplitText.create(els, { type: 'lines', mask: mask ? 'lines' : undefined, linesClass: 'split-line' }).lines : [];
const words = (els) => els.length ? SplitText.create(els, { type: 'words', wordsClass: 'split-word' }).words : [];
// Fade-up "from" tween shared by most reveals
const up = (tl, targets, y, dur, ease, pos) => targets.length && tl.fromTo(targets, { autoAlpha: 0, y }, { autoAlpha: 1, y: 0, duration: dur, ease: E[ease] }, pos);
// One-shot scroll trigger: play on enter, never reverse
const onEnter = (trigger, start) => ({ trigger, start, end: 'bottom top', toggleActions: 'play none none none' });

function init() {
  document.documentElement.classList.add('js-ready'); // removes the anti-flash cloak

  if (reduce) return; // show everything static for reduced-motion users

  const isHome = !!$('.header_bg-image-wrapper');
  const isCase = !!$('.section_portfolio-content');

  /* ---------- Hover: buttons with sliding light background ---------- */
  // White background slides up inside the button frame; text flips so it stays readable.
  // Outline buttons: text -> black (as in Webflow). Purple primary CTAs: text -> brand purple.
  const purple = getComputedStyle(document.documentElement).getPropertyValue('--_primitives---colors--purple-darker').trim() || '#6015dc';
  $$('.button').forEach((btn) => {
    const bg = $('.button-light-bg', btn);
    const txt = $('.text-button, .text-size-medium', btn);
    if (!bg) return;
    const primary = !btn.classList.contains('is-secondary');
    // y: 0 clears the CSS translate(0, 100%) so yPercent alone drives the slide
    const tl = gsap.timeline({ paused: true })
      .fromTo(bg, { y: 0, yPercent: 100 }, { yPercent: 0, duration: 0.4, ease: E[8] }, 0);
    // White Vinr page: outline buttons are dark with a dark slide-in, so the text flips dark -> white
    const light = document.body.classList.contains('vinr-light') && !primary && !btn.closest('.section_cta27');
    if (txt) tl.fromTo(txt, { color: light ? '#0f0f0f' : '#fff' }, { color: light ? '#fff' : (primary ? purple : '#000'), duration: 0.4, ease: E[8] }, 0);
    btn.addEventListener('mouseenter', () => tl.restart());
    btn.addEventListener('mouseleave', () => tl.reverse());
  });

  if (isHome) {
    /* ---------- Page load ---------- */
    const load = gsap.timeline();
    load.fromTo('.header_bg-image', { width: '0%', height: '0%' }, { width: '30%', height: '10%', duration: 0.5, ease: E[1] }, 0)
        .to('.header_bg-image', { width: '100%', height: '100%', duration: 0.5, ease: E[2] }, 0.5);
    up(load, lines($$('.section_header .heading-style-h1')), 50, 0.5, 5, 1);
    up(load, lines($$('.text-size-large.subheading-color'), false), 30, 0.5, 2, 1);
    up(load, $$('.navbar1_container'), -50, 0.4, 2, 1);
    up(load, $$('.section_header .button'), 50, 0.5, 2, 1);
    up(load, lines($$('.marquee-italic, .marquee-text')), 50, 0.5, 2, 1);
    load.fromTo('.dot', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: E[2] }, 1.2);

    /* ---------- Header image scale on scroll ---------- */
    gsap.to('.header_background-image-wrapper', {
      scaleX: 1.05, ease: 'none',
      scrollTrigger: { trigger: '.header_bg-image-wrapper', start: 'top bottom', end: 'bottom top', scrub: 0.8 },
    });

    /* ---------- Services: 3 scrubbed panels ---------- */
    const progress = $('.progress_line-white');
    // Each panel lives in a tall .sticky_wrapper and pins at 12rem (the divider). Phases, tied to the wrapper:
    //   1. text approaches the line: words fill grey -> white (finishes as it reaches the line)
    //   2. pinned at the line, fully white (hold)
    //   3. at the end of the pin the lines slide out / fade away
    [['is-one', [0, 33]], ['is-two', [33, 66]], ['is-three', [66, 100]]]
      .forEach(([k, [w0, w1]]) => {
        const panel = $(`.services_content.${k}`);
        if (!panel) return;
        const wrap = panel.parentElement;
        const body = $$(`.text-size-xlarge.text-color-gray.${k}`, panel);
        const head = $$(`.heading-style-h5.${k}`, panel);
        const pinTop = () => parseFloat(getComputedStyle(document.documentElement).fontSize) * 12;
        // distance the panel stays pinned, in px (0 for the last, shorter wrapper)
        const pinLen = () => Math.max(0, wrap.offsetHeight - panel.offsetHeight);
        const approach = () => innerHeight * 0.85 - pinTop();
        const total = () => approach() + Math.max(pinLen(), innerHeight * 0.35);
        const tl = gsap.timeline({
          scrollTrigger: { trigger: wrap, start: 'top 85%', end: () => '+=' + total(), scrub: 0.8, invalidateOnRefresh: true },
        });
        const split = body.length ? SplitText.create(body, { type: 'lines,words', mask: 'lines', linesClass: 'split-line', wordsClass: 'split-word' }) : { lines: [], words: [] };
        // timeline length is 100; the fill ends at 55 (about when the text reaches the line), fade starts at 82
        if (split.words.length) tl.fromTo(split.words, { color: 'hsl(240 5% 64.9%)' }, { color: '#fff', duration: 5, ease: 'none', stagger: { amount: 50 } }, 0);
        if (progress) tl.fromTo(progress, { width: w0 + '%' }, { width: w1 + '%', duration: 100, ease: 'none', immediateRender: false }, 0);
        const out = [...split.lines, ...lines(head)];
        if (out.length) tl.fromTo(out, { yPercent: 0 }, { yPercent: -100, duration: 14, ease: 'none', stagger: { amount: 4 } }, 82);
        tl.to({}, { duration: 0.01 }, 99.99);
      });

    /* ---------- Process ---------- */
    $$('.process_content').forEach((sec) => {
      const tl = gsap.timeline({ scrollTrigger: onEnter(sec, 'top 80%') });
      const items = $$('.layout32_item-text-wrapper', sec);
      items.forEach((it, i) => up(tl, lines($$('.heading-style-h4, .text-size-medium', it)), 50, 0.5, 8, i * 0.5));
      tl.fromTo($$('.progress-line', sec), { scaleY: 0 }, { scaleY: 1, transformOrigin: 'top', duration: 1.5, ease: 'none' }, 0);
      tl.fromTo($$('.layout32_item-icon-wrapper', sec), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: E[2], stagger: { each: 0.5, ease: E[8] } }, 0);
    });

    /* ---------- Stats ---------- */
    $$('.stats_component').forEach((sec) => {
      const tl = gsap.timeline({ scrollTrigger: onEnter(sec, 'top 50%') });
      up(tl, lines($$('.stats_list .text-size-large.text-color-gray', sec)), 30, 0.5, 8, 1);
    });

    /* ---------- Testimonial (scrubbed) ---------- */
    $$('.section_testimonial').forEach((sec) => {
      gsap.fromTo($$('.testimonial_content', sec), { autoAlpha: 0, y: 100 }, {
        autoAlpha: 1, y: 0, ease: E[8],
        scrollTrigger: { trigger: sec, start: 'top 50%', end: 'bottom top', scrub: 0.8 },
      });
    });
  }

  /* ---------- Generic section reveal (.scroll-reveal) ---------- */
  $$('.scroll-reveal').forEach((sec) => {
    const tl = gsap.timeline({ scrollTrigger: onEnter(sec, 'top 50%') });
    up(tl, lines($$('.heading-style-h2, .heading-style-h1', sec)), 50, 0.6, 8, 0);
    up(tl, lines($$('.text-size-large, .text-size-medium, .heading-style-h4, [data-reveal="italic"]', sec)), 30, 0.6, 8, 0);
    up(tl, $$('.tag-wrapper', sec), 30, 0.6, 8, 0);
    up(tl, $$('.button-group', sec), 50, 0.6, 8, 0);
    tl.fromTo($$('.benefits_item', sec), { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: E[8], stagger: { each: 0.05, ease: E[8] } }, 0.4);
  });

  /* ---------- Footer ---------- */
  $$('.footer_component').forEach((f) => {
    const tl = gsap.timeline({ scrollTrigger: onEnter(f, 'top 80%') });
    tl.fromTo($$('.footer-logo-wrap-img .footer-logo', f), { y: 200 }, { y: 0, duration: 0.6, ease: E[5], stagger: { each: 0.1, ease: E[8] } }, 0.5);
    const w = SplitText.create($$('.footer_link-list .footer_link', f), { type: 'words', mask: 'words' }).words;
    tl.fromTo(w, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: E[5], stagger: 0.1 }, 0.5);
  });

  if (isCase) {
    /* ---------- Case study: load ---------- */
    const load = gsap.timeline();
    up(load, lines($$('.heading-style-h1')), 50, 0.6, 8, 0.6);
    up(load, lines($$('.text-size-large.text-color-gray')), 30, 0.6, 8, 0.6);
    up(load, $$('.tag-wrapper, .portfolio-header_image-wrapper'), 30, 0.6, 8, 0.6);

    /* ---------- Case study: content + gallery ---------- */
    $$('.section_portfolio-content').forEach((sec) => {
      const tl = gsap.timeline({ scrollTrigger: onEnter(sec, 'top 80%') });
      up(tl, lines($$('.heading-style-h2', sec)), 50, 0.6, 8, 0);
      up(tl, lines($$('.text-size-large, .heading-style-h5, .text-style-link', sec)), 30, 0.6, 8, 0);
    });
    $$('[scroll="image"]').forEach((img) => {
      gsap.fromTo(img, { autoAlpha: 0, y: 100 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: E[8], scrollTrigger: onEnter(img, 'top 80%') });
    });
  }
}

// Wait for fonts so SplitText measures the real line breaks
(document.fonts ? document.fonts.ready : Promise.resolve()).then(init);
