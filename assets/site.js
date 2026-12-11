(() => {
  const shot = location.search.includes('shot');
  if (shot) document.documentElement.classList.add('shot');
  const reduce = shot || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // ---- reveal on scroll
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  $$('.rv').forEach((el) => io.observe(el));

  // ---- headline correction plays once the page has painted
  requestAnimationFrame(() => setTimeout(() => $('.hero').classList.add('is-ready'), reduce ? 0 : 200));

  // ---- hero chat: messages arrive one by one, then loop
  const steps = $$('#chat [data-step]');
  let si = 0;
  function nextStep() {
    if (si < steps.length) { steps[si++].classList.add('on'); setTimeout(nextStep, si === 3 ? 1900 : 1100); }
    else setTimeout(() => { steps.forEach((s) => s.classList.remove('on')); si = 0; setTimeout(nextStep, 700); }, 4200);
  }
  if (reduce) steps.forEach((s) => s.classList.add('on')); else setTimeout(nextStep, 900);

  // ---- bunny leans toward the pointer
  const bunny = $('#heroBunny');
  if (!reduce && bunny && matchMedia('(pointer:fine)').matches) {
    addEventListener('pointermove', (e) => {
      const x = (e.clientX / innerWidth - .5) * 18, y = (e.clientY / innerHeight - .5) * 12;
      bunny.style.setProperty('--bx', x + 'px'); bunny.style.setProperty('--by', y + 'px');
    }, { passive: true });
  }

  // ---- nav hides on scroll down, shows on scroll up
  const nav = $('#nav'); let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY; nav.classList.toggle('is-hidden', y > lastY && y > 400); lastY = y;
  }, { passive: true });

  // ---- the Why? demo
  const DATA = [
    { wrote: 'Ayer <span class="w">voy</span> a la playa con mis amigos.', fixed: 'Ayer <del>voy</del> <ins>fui</ins> a la playa con mis amigos.',
      why: '“Ayer” (yesterday) is a finished moment, so Spanish uses the simple past: <b>voy</b> becomes <b>fui</b>.' },
    { wrote: 'J’ai une question très <span class="w">important</span>.', fixed: 'J’ai une question très <del>important</del> <ins>importante</ins>.',
      why: '<i>Question</i> is a feminine noun, so the adjective takes the feminine ending: important → import<b>ante</b>.' },
    { wrote: 'Ich <span class="w">habe</span> nach Berlin gefahren.', fixed: 'Ich <del>habe</del> <ins>bin</ins> nach Berlin gefahren.',
      why: 'Verbs of moving from A to B, like <i>fahren</i>, build the past with <b>sein</b>, not <i>haben</i>.' },
    { wrote: '日本語<span class="w">を</span>上手です。', fixed: '日本語<del>を</del><ins>が</ins>上手です。',
      why: '上手 (good at) describes a skill. The thing you’re good at is marked with <b>が</b>, not を.' },
    { wrote: 'I <span class="w">am living</span> here since 2019.', fixed: 'I <del>am living</del> <ins>have been living</ins> here since 2019.',
      why: '<i>Since</i> + a starting point means it began in the past and is still true, so English uses the <b>present perfect</b>.' },
  ];
  const sent = $('#dSentence'), fix = $('#dFix'), whyBtn = $('#dWhy'), reason = $('#dReason'), rtxt = $('#dReasonTxt'), meta = $('#dMeta');
  let cur = 0;
  function show(i) {
    cur = i;
    sent.innerHTML = DATA[i].wrote; meta.textContent = 'You wrote';
    fix.hidden = false; whyBtn.hidden = true; reason.classList.remove('on');
    $$('.tab').forEach((t) => t.setAttribute('aria-selected', String(+t.dataset.i === i)));
  }
  fix.addEventListener('click', () => {
    sent.innerHTML = DATA[cur].fixed; meta.textContent = 'Your partner corrected it';
    fix.hidden = true; whyBtn.hidden = false; whyBtn.focus({ preventScroll: true });
  });
  whyBtn.addEventListener('click', () => {
    rtxt.innerHTML = DATA[cur].why; reason.classList.add('on'); whyBtn.hidden = true;
  });
  $$('.tab').forEach((t) => t.addEventListener('click', () => show(+t.dataset.i)));
  $('.tabs').addEventListener('keydown', (e) => {
    if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    const n = (cur + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1) + DATA.length) % DATA.length;
    show(n); $$('.tab')[n].focus();
  });
  show(0);

  // ---- end bunny hops when it scrolls in
  const eb = $('#endBunny');
  if (eb && !reduce) {
    new IntersectionObserver(([e], o) => {
      if (e.isIntersecting) { eb.animate([{ transform: 'translateY(60px) scale(.9)' }, { transform: 'translateY(-18px) scale(1.03)' }, { transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.34,1.56,.64,1)' }); o.disconnect(); }
    }, { threshold: .3 }).observe(eb);
  }

  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
})();
