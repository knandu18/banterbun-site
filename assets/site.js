(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const shot = root.classList.contains('shot');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(hover: none), (pointer: coarse)').matches;
  const desktop = matchMedia('(min-width: 901px)');
  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  // ---------- museum cards work with or without motion ----------
  $$('.card[tabindex]').forEach((c) => {
    const flip = () => c.classList.toggle('is-fixed');
    c.addEventListener('click', flip);
    c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
  });

  // ---------- bunny says hello in many languages ----------
  const hellos = ['Hola!', 'Ciao!', 'Salut!', 'こんにちは', 'Hallo!', 'Olá!', 'नमस्ते', '안녕!', 'Merhaba!', '你好!', 'Hi!'];
  let hi = 0;
  const bun = $('#bun'), bubble = $('#bunBubble');

  // ---------- boop: every mascot reacts when touched ----------
  // Uses the separate translate/scale/rotate properties, so it stacks on top of any GSAP transform.
  let bw = 0;
  function boop(el, e, quiet) {
    if (!reduce) {
      el.animate([
        { translate: '0 0', scale: '1 1', rotate: '0deg' },
        { translate: '0 4%', scale: '1.1 .86', rotate: '0deg', offset: 0.18 },
        { translate: '0 -16%', scale: '.92 1.1', rotate: '-7deg', offset: 0.45 },
        { translate: '0 0', scale: '1.06 .94', rotate: '4deg', offset: 0.72 },
        { translate: '0 0', scale: '1 1', rotate: '0deg' },
      ], { duration: 650, easing: 'cubic-bezier(.3,1.4,.5,1)' });
    }
    if (quiet) return;
    // say hello in a new language, beside the mascot (the Boop badge sits on the finger, so keep clear of it)
    const t = document.createElement('span');
    t.className = 'boop';
    t.textContent = hellos[bw++ % hellos.length];
    const r = el.getBoundingClientRect();
    const right = r.right + 130 < innerWidth;           // room on the right? otherwise use the left side
    t.style.left = (right ? r.right - r.width * 0.08 : r.left + r.width * 0.08) + 'px';
    t.style.top = (r.top + r.height * 0.22) + 'px';
    const sx = right ? '0%' : '-100%';
    document.body.appendChild(t);
    t.animate([
      { transform: `translate(${sx}, -50%) scale(.4) rotate(-10deg)`, opacity: 0 },
      { transform: `translate(${sx}, -70%) scale(1.08) rotate(-6deg)`, opacity: 1, offset: 0.18 },
      { transform: `translate(${sx}, -80%) scale(1) rotate(-5deg)`, opacity: 1, offset: 0.75 },
      { transform: `translate(${sx}, -120%) scale(.96) rotate(-4deg)`, opacity: 0 },
    ], { duration: 1500, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' }).onfinish = () => t.parentNode && t.parentNode.removeChild(t);
  }
  $$('.mascot').forEach((m) => m.addEventListener('click', (e) => boop(m, e)));

  // touch screens have no cursor: pop the red badge ("Boop", "Fix it", ...) where the finger tapped.
  // Listens for 'click', which the browser only fires for a real tap: never for a swipe or a scroll.
  const badge = $('#cursor');
  if (badge && matchMedia('(hover: none), (pointer: coarse)').matches) {
    document.addEventListener('click', (e) => {
      if (e.pointerType === 'mouse' || (!e.clientX && !e.clientY)) return; // ignore mouse and keyboard "clicks"
      const t = e.target.closest('[data-cursor]');
      if (!t) return;
      $('span', badge).textContent = t.dataset.cursor;
      badge.style.left = e.clientX + 'px';
      badge.style.top = (e.clientY - 56) + 'px';
      badge.animate([
        { opacity: 0, scale: '.3', rotate: '-12deg' },
        { opacity: 1, scale: '1.12', rotate: '-4deg', offset: 0.25 },
        { opacity: 1, scale: '1', rotate: '0deg', offset: 0.7 },
        { opacity: 0, scale: '.85', rotate: '4deg' },
      ], { duration: reduce ? 500 : 900, easing: 'cubic-bezier(.22,1,.36,1)' });
    }, { passive: true });
  }
  if (bun) bun.addEventListener('click', (e) => boop(bun, e, true)); // the hero already says hello in its bubble

  // ---------- mega wordmark fills the width ----------
  const mega = $('#mega');
  function fitMega() {
    if (!mega) return;
    mega.style.fontSize = '100px';
    const w = mega.scrollWidth, target = innerWidth - parseFloat(getComputedStyle($('.finale')).paddingLeft) * 2;
    mega.style.fontSize = (100 * target / w) + 'px';
    mega.parentElement.style.setProperty('--mfs', (100 * target / w) + 'px');
  }
  fitMega(); addEventListener('resize', fitMega);
  document.fonts && document.fonts.ready.then(fitMega);

  if (shot || reduce || !window.gsap) {
    root.classList.add('is-static');
    $('#intro') && $('#intro').remove();
    if (bun) bun.addEventListener('click', () => { hi = (hi + 1) % hellos.length; bubble.textContent = hellos[hi]; bun.classList.add('is-waving'); clearTimeout(bun._t); bun._t = setTimeout(() => bun.classList.remove('is-waving'), 1600); });
    return;
  }

  gsap.registerPlugin(ScrollTrigger, SplitText);
  // phones: the address bar showing/hiding must not re-measure everything mid-scroll
  ScrollTrigger.config({ ignoreMobileResize: true });

  // ---------- smooth scroll (mouse/trackpad only; phones keep native scrolling) ----------
  const lenis = touch ? null : new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
  if (lenis) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault();
    if (lenis) lenis.scrollTo(t, { duration: 1.4 }); else t.scrollIntoView({ behavior: 'smooth' });
  }));

  const useOf = (sel, scope = document) => $$(sel + ' use', scope);

  // ---------- custom cursor ----------
  const cur = $('#cursor');
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && cur) {
    root.classList.add('has-cursor');
    const xTo = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3' });
    const yTo = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3' });
    addEventListener('pointermove', (e) => { xTo(e.clientX); yTo(e.clientY); cur.style.opacity = 1; }, { passive: true });
    const label = $('span', cur);
    document.addEventListener('pointerover', (e) => {
      const t = e.target.closest('[data-cursor], a, button');
      if (t) { label.textContent = t.dataset.cursor || 'Why?'; cur.classList.add('is-big'); } else cur.classList.remove('is-big');
    });
  }

  // ---------- intro + hero ----------
  // when the intro finishes, drop the leftover transforms so the bunny and headline scroll as plain page content
  const heroTl = gsap.timeline({ paused: true, onComplete: () => gsap.set([bun, '.hl__in'], { clearProps: 'transform' }) });
  gsap.set('.hl__in', { yPercent: 110 });
  gsap.set(bun, { yPercent: 40, rotate: 12, opacity: 0 });
  gsap.set(['.hero__foot', '.bar'], { opacity: 0 });
  heroTl
    .to('.hl__in', { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.12 })
    .to(bun, { yPercent: 0, rotate: 0, opacity: 1, duration: 1.2, ease: 'elastic.out(1, .55)' }, 0.25)
    .to(['.hero__foot', '.bar'], { opacity: 1, duration: 0.8 }, 0.5)
    .to('.hero .marker', { scaleX: 1, duration: 0.7, ease: 'power3.inOut' }, 1.0);

  const intro = $('#intro');
  if (intro && !sessionStorage.getItem('bb-intro')) {
    sessionStorage.setItem('bb-intro', '1');
    if (lenis) lenis.stop(); else root.style.overflow = 'hidden';
    gsap.set('.intro__word span', { yPercent: 105 });
    gsap.timeline({ onComplete: () => { intro.remove(); if (lenis) lenis.start(); else root.style.overflow = ''; } })
      .to('.intro__word span', { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.04 })
      .to('.intro__line use', { strokeDashoffset: 0, duration: 0.6, ease: 'power2.inOut' }, 0.5)
      .to('.intro__word span', { yPercent: -210, duration: 0.6, ease: 'expo.in', stagger: 0.025 }, 1.35)
      .to('.intro__line', { opacity: 0, duration: 0.3 }, 1.4)
      .to(intro, { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, 1.7)
      .add(() => heroTl.play(), 2.0);
  } else {
    intro && intro.remove();
    heroTl.play();
  }

  // bunny: leans toward a mouse (never on touch, so scrolling can't shake it), says hello on click.
  // It stays put while the page scrolls.
  if (bun) {
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const img = $$('img', bun);
      addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const x = e.clientX / innerWidth - 0.5;
        gsap.to(img, { x: x * 18, rotate: x * 5, duration: 0.8, ease: 'power3' });
      }, { passive: true });
    }
    bun.addEventListener('click', () => {
      hi = (hi + 1) % hellos.length;
      bun.classList.add('is-waving'); clearTimeout(bun._t); bun._t = setTimeout(() => bun.classList.remove('is-waving'), 1700);
      gsap.fromTo(bubble, { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(3)', onStart: () => { bubble.textContent = hellos[hi]; } });
    });
    gsap.to(bubble, { y: -8, duration: 1.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  }

  // ---------- manifesto: words light up, the pen changes its mind ----------
  const mt = $('#manifestoText');
  if (mt) {
    const split = new SplitText(mt, { type: 'words', wordsClass: 'word' });
    const words = split.words.filter((w) => !w.closest('.note'));
    gsap.set('.note--brave', { opacity: 0, scale: 0.6, rotate: -16 });
    gsap.to(words, { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: mt, start: 'top 78%', end: 'bottom 55%', scrub: true } });
    ScrollTrigger.create({
      trigger: '.strike', start: 'top 58%', once: true,
      onEnter: () => gsap.timeline()
        .to(useOf('.strike .ink--scribble'), { strokeDashoffset: 0, duration: 0.5, ease: 'power2.inOut' })
        .to('.note--brave', { opacity: 1, scale: 1, rotate: -6, duration: 0.6, ease: 'back.out(2.4)' }, 0.35),
    });
    gsap.to('.hi', { '--hx': 1, ease: 'none', scrollTrigger: { trigger: '.hi', start: 'top 70%', end: 'top 50%', scrub: true } });
  }

  // ---------- anatomy of a correction ----------
  const typed = $('#typed');
  const chars = new SplitText(typed, { type: 'words,chars', wordsClass: 'tw', charsClass: 'ch' }).chars.filter((c) => !c.closest('.fix'));
  const stepN = $('#stepN'), stepBar = $('#stepBar'), steps = $$('#steps li');
  const aTl = gsap.timeline({ defaults: { ease: 'power2.out' } });
  gsap.set('[data-a]', { opacity: 0, y: 30 });
  gsap.set(chars, { opacity: 0 });
  // four equal beats: 0–1 say it, 1–2 tap the slip, 2–3 fix it, 3–4 the why
  gsap.set('.fix', { x: 0, xPercent: -50, rotate: -6 });
  aTl
    .to('[data-a="0"]', { opacity: 1, y: 0, duration: 0.3 }, 0)
    .to('[data-a="1"]', { opacity: 1, y: 0, duration: 0.3 }, 0.15)
    .to(chars, { opacity: 1, duration: 0.01, stagger: 0.6 / chars.length }, 0.3)
    .to(useOf('.slip .ink--loop'), { strokeDashoffset: 0, duration: 0.7, ease: 'power1.inOut' }, 1.15)
    .to(useOf('.slip .ink--scribble'), { strokeDashoffset: 0, duration: 0.45, ease: 'power2.inOut' }, 2.1)
    .fromTo('.fix', { opacity: 0, scale: 0.4, y: 14 }, { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: 'back.out(2.5)' }, 2.45)
    .to('.why[data-a]', { opacity: 1, y: 0, duration: 0.45 }, 3.1)
    .to(useOf('.why__arrow'), { strokeDashoffset: 0, duration: 0.4 }, 3.3)
    .fromTo('.anatomy__bun', { opacity: 0, y: 60, rotate: 8 }, { opacity: 1, y: 0, rotate: 0, duration: 0.6, ease: 'back.out(2)' }, 1.9)
    .to({}, { duration: 0.3 }, 4);

  const total = aTl.duration();
  const marks = [0, 1 / total, 2 / total, 3 / total];
  let cur2 = -1;
  function setStep(p) {
    let i = 0; marks.forEach((m, k) => { if (p >= m) i = k; });
    if (i !== cur2) { cur2 = i; stepN.textContent = '0' + (i + 1); steps.forEach((li, k) => li.classList.toggle('on', k === i)); }
    stepBar.style.transform = `scaleX(${p})`;
  }

  // ---------- museum: sideways gallery ----------
  const museum = $('#museum'), track = $('#track');

  // the correction plays as you scroll, on every screen size
  ScrollTrigger.create({
    trigger: '#anatomy', start: 'top top', end: 'bottom bottom', scrub: 0.6, animation: aTl,
    onUpdate: (self) => setStep(self.progress),
  });
  setStep(0);

  ScrollTrigger.matchMedia({
    '(min-width: 901px)': () => {
      const dist = () => track.scrollWidth - innerWidth;
      const size = () => { museum.style.height = (innerHeight + dist()) + 'px'; };
      size();
      const tw = gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: museum, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true, onRefreshInit: size },
      });
      return () => { tw.kill(); museum.style.height = ''; gsap.set(track, { x: 0 }); };
    },
  });

  // ---------- reveals ----------
  $$('.museum h2, .plus__title, .finale__ask').forEach((h) => {
    const s = new SplitText(h, { type: 'lines', linesClass: 'ln', mask: 'lines' });
    gsap.from(s.lines, { yPercent: 110, duration: 1, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: h, start: 'top 82%' } });
  });
  $$('.row').forEach((r) => {
    gsap.from(r.children, { y: 40, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: r, start: 'top 88%' } });
  });
  $$('.label').forEach((l) => gsap.from(l, { '--w': 0, opacity: 0, x: -20, duration: 0.8, ease: 'expo.out', scrollTrigger: { trigger: l, start: 'top 90%' } }));
  gsap.from('.perks li', { opacity: 0, x: 30, duration: 0.7, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: '.perks', start: 'top 80%' } });

  // poses
  gsap.fromTo('.manifesto__bun', { yPercent: 30, rotate: 8 }, { yPercent: -30, rotate: -4, ease: 'none', scrollTrigger: { trigger: '.manifesto', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.museum__why', { yPercent: 60, rotate: 20, opacity: 0, duration: 1, ease: 'back.out(1.8)', scrollTrigger: { trigger: '.museum', start: 'top 60%' } });
  gsap.to('.museum__why', { rotate: -3, duration: 1.4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  gsap.from('.plus__bun', { y: 80, opacity: 0, duration: 1, ease: 'back.out(2)', scrollTrigger: { trigger: '.plus', start: 'top 55%' } });
  gsap.to('.plus__bun', { y: -14, duration: 0.5, ease: 'power1.out', yoyo: true, repeat: -1, repeatDelay: 0.2 });

  // finale
  gsap.fromTo('.mega__bun', { yPercent: 70 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.mega', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  addEventListener('load', () => ScrollTrigger.refresh());
})();
