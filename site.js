// Art of Cycling site: the bar, the FTP zones, the picture viewer.
(() => {
  const $ = s => document.querySelector(s);
  const nav = $('#nav'), burger = $('#burger');
  const onScroll = () => nav.classList.toggle('solid', scrollY > innerHeight * 0.5);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const menu = v => { nav.classList.toggle('open', v); burger.setAttribute('aria-expanded', v); };
  burger.addEventListener('click', () => menu(!nav.classList.contains('open')));
  $('#navLinks').addEventListener('click', () => menu(false));
  addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });

  // The opening's two films: over their pictures once they can play, resting while out of sight. None with Reduce Motion or data saving.
  const films = [...document.querySelectorAll('[data-film]')], pause = $('#heroPause');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData) {
    let stopped = false, seen = true;
    const run = () => films.forEach(v => { stopped || !seen ? v.pause() : v.play().catch(() => {}); });
    const size = Math.min(innerWidth, innerHeight) <= 600 ? 720 : 1080;
    films.forEach(v => {
      v.muted = true; v.src = `${v.dataset.film}-${size}.mp4`;
      v.addEventListener('playing', () => { v.classList.add('on'); pause.hidden = false; }, { once: true });
    });
    const start = () => new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; run(); }).observe($('.hero'));
    document.readyState === 'complete' ? start() : addEventListener('load', start);   // the pictures come first
    pause.addEventListener('click', () => {
      stopped = !stopped; run();
      pause.classList.toggle('paused', stopped); pause.setAttribute('aria-label', stopped ? 'Play the films' : 'Pause the films');
    });
  }

  // Coggan's seven zones, as the game uses them.
  const Z = [[0, 55], [56, 75], [76, 90], [91, 105], [106, 120], [121, 150], [151]];
  const range = $('#ftpRange'), spans = document.querySelectorAll('#zones span');
  const draw = () => {
    const f = +range.value, w = p => Math.round(f * p / 100);
    $('#ftpVal').textContent = f;
    Z.forEach(([lo, hi], i) => { spans[i].textContent = hi ? `${w(lo)}–${w(hi)} W` : `${w(lo)}+ W`; });
  };
  range.addEventListener('input', draw); draw();

  const box = $('#lightbox'), big = $('#lightbox img');
  $('#galleryGrid').addEventListener('click', e => {
    const img = e.target.closest('button')?.querySelector('img');
    if (img) { big.src = img.dataset.full; big.alt = img.alt; box.showModal(); }
  });
  box.addEventListener('click', e => { if (e.target !== big) box.close(); });
})();
