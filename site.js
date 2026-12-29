// The menu, on every page: it shrinks to a floating bar once you scroll, and on phones it opens a list.
(() => {
  const nav = document.getElementById('nav'), menu = nav.querySelector('.menu');
  const stick = () => nav.classList.toggle('stuck', scrollY > 40);
  addEventListener('scroll', stick, { passive: true }); stick();

  const close = () => { menu.open = false; };
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', close));
  document.addEventListener('click', (e) => { if (!menu.contains(e.target)) close(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.open) { close(); menu.querySelector('summary').focus(); }
  });
})();
