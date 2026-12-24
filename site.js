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
