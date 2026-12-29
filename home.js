// The home page's moving parts. Without this file everything is still there to read.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v) => Math.min(1, Math.max(0, v));

  // opening: one phone, three apps
  const hero = $('.hero'), nav = $('#nav'), pick = $('.pick'), order = ['ws', 'mz', 'paci'];
  const skies = { ws: ['day', '#8aa5eb'], mz: ['dusk', '#dd98b3'], paci: ['night-sky', '#080f34'] };
  const place = () => {
    const b = $('[aria-pressed="true"]', pick);
    pick.style.setProperty('--px', b.offsetLeft + 'px');
    pick.style.setProperty('--pw', b.offsetWidth + 'px');
  };
  const show = (app) => {
    hero.dataset.app = app;
    $$('[data-go]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.go === app));
    nav.classList.toggle('dark', app === 'paci');
    document.body.className = skies[app][0]; // also colours the strip above the page on iPhones
    $('meta[name="theme-color"]').content = skies[app][1];
    place();
  };
  place();
  addEventListener('resize', place);
  document.fonts?.ready.then(place);

  let tour;
  const stop = () => clearTimeout(tour);
  $$('[data-go]').forEach((b) => b.addEventListener('click', () => { stop(); show(b.dataset.go); }));
  hero.addEventListener('focusin', stop);
  if (!still) { // goes round once, then rests on the first app
    let i = 0;
    const next = () => {
      if (scrollY < innerHeight * .8 && !document.hidden) show(order[++i % 3]);
      if (i < 3) tour = setTimeout(next, 4200);
    };
    tour = setTimeout(next, 4200);
  }

  // who we are: the words come up as you read
  const say = $('#say'), words = [];
  if (!still) {
    for (const n of [...say.childNodes]) {
      if (n.nodeType === 1) { n.classList.add('w'); words.push(n); continue; }
      const f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach((t) => {
        if (!t.trim()) return f.append(t);
        const s = document.createElement('span'); s.className = 'w'; s.textContent = t; words.push(s); f.append(s);
      });
      n.replaceWith(f);
    }
  }

  // WealthSnap: the steps follow the scroll on wide screens, and taps on small ones
  const ws = $('.ws'), tile = $('#wstile'), items = $$('.steps li'), wide = matchMedia('(min-width:961px) and (min-height:681px)');
  let step = 0;
  const go = (n) => {
    if (n === step) return;
    step = n; tile.dataset.step = n;
    items.forEach((li, i) => { li.classList.toggle('on', i === n); $('button', li).setAttribute('aria-expanded', i === n); });
  };
  items.forEach((li, i) => $('button', li).addEventListener('click', () => {
    if (!wide.matches) return go(i);
    scrollTo({ top: ws.offsetTop + (ws.offsetHeight - innerHeight) * (i + .5) / 3, behavior: still ? 'auto' : 'smooth' });
  }));

  const trio = $('#trio');
  const frame = () => {
    const vh = innerHeight;
    if (words.length) {
      const r = say.getBoundingClientRect(), on = clamp((vh * .86 - r.top) / (r.height + vh * .3)) * words.length;
      words.forEach((w, i) => w.classList.toggle('off', i >= on));
    }
    if (wide.matches) go(Math.min(2, Math.floor(clamp((scrollY - ws.offsetTop) / (ws.offsetHeight - vh)) * 3)));
    if (!still) {
      const p = clamp((vh * .95 - trio.getBoundingClientRect().top) / (vh * .62));
      trio.style.setProperty('--p', (1 - Math.pow(1 - p, 3)).toFixed(4));
    }
  };
  let queued = false;
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; frame(); }); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  frame();
})();
