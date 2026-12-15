// Art of Cycling site: nav, reveal, FTP zones, plans, map leader lines, gallery, modals.
(() => {
  // The App Store link goes here once the app is approved (every [data-appstore] link uses it).
  const APP_STORE_URL = '';
  if (APP_STORE_URL) document.querySelectorAll('[data-appstore]').forEach(a => {
    a.href = APP_STORE_URL; a.querySelectorAll('.soon').forEach(s => s.remove());
    a.closest('.nav') && (a.innerHTML = 'App Store');
  });

  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('solid', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const links = document.getElementById('navLinks');
  document.getElementById('burger').addEventListener('click', () => links.classList.toggle('open'));
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => links.classList.remove('open')));

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
  const watch = root => root.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // FTP zones (Coggan's seven, as the game uses them).
  const ZONES = [
    ['Z1', 'Recovery', 0, 55, '#8a94a6'], ['Z2', 'Endurance', 56, 75, '#3d8ec9'], ['Z3', 'Tempo', 76, 90, '#3d9e63'],
    ['Z4', 'Threshold', 91, 105, '#e5b422'], ['Z5', 'VO2 max', 106, 120, '#ee8a3c'], ['Z6', 'Anaerobic', 121, 150, '#e2553f'],
    ['Z7', 'Sprint', 151, null, '#9b4fb8']];
  const zonesEl = document.getElementById('zones');
  const range = document.getElementById('ftpRange'), val = document.getElementById('ftpVal');
  const drawZones = () => {
    const ftp = +range.value; val.textContent = ftp;
    zonesEl.innerHTML = ZONES.map(([z, name, lo, hi, c], i) => {
      const w = 40 + i * 9;
      const watts = hi ? `${Math.round(ftp * lo / 100)}–${Math.round(ftp * hi / 100)} W` : `${Math.round(ftp * lo / 100)}+ W`;
      return `<div class="zone"><b>${z}</b><i style="background:${c};width:${w}%">${name}</i><span>${watts}</span></div>`;
    }).join('');
  };
  range.addEventListener('input', drawZones); drawZones();

  // The training plans, as they are in the game.
  const PLANS = [
    ['Zone 2 Starter', '4 weeks', 'Endurance', 'Four gentle weeks of easy, steady riding: the best way to begin.', '#3d8ec9'],
    ['Island Base Builder', '4 weeks', 'Endurance', 'Easy spins, Zone 2 and a first taste of tempo and sweet spot, ending with a ramp test.', '#3d8ec9'],
    ['FTP Booster Express', '3 weeks', 'FTP', 'Three time-crunched weeks: a ramp test, sweet spot and VO2 sessions, and a re-test.', '#ee8a3c'],
    ['FTP Builder', '6 or 8 weeks', 'FTP', 'Sweet spot, then threshold and VO2, with an FTP test at each end.', '#ee8a3c'],
    ['Sweet Spot & Threshold', '8 to 12 weeks', 'Threshold', 'Sweet spot turning into threshold: the steady road to a stronger FTP.', '#e5b422'],
    ['VO2 & Climbing Block', '10 weeks', 'VO2 max', 'Climbing strength, then VO2 max work, built for the hairpins of Highfell.', '#e2553f'],
    ['Kestrel Pass Climber', '4 weeks', 'Climbing', 'Sweet spot, over-unders and threshold for the hairpins, closing with a 20-minute test.', '#e2553f'],
    ['Time-Crunched', '6 or 8 weeks', 'Short rides', '25 to 45 minute rides that still make you fitter.', '#3d9e63'],
    ['A Year Round the Islands', '52 weeks', 'Endurance', 'Twelve months from foundation to peak, with a recovery week in every four.', '#14707e'],
    ['Staying Active in Pregnancy', '12 to 36 weeks', 'Pregnancy', 'Easy, chatty riding by trimester, ridden by feel and ending at your due date.', '#9b4fb8'],
    ['Back on the Bike After Baby', '12 weeks', 'Postnatal', 'Twelve gentle weeks back to riding after birth, once you have the all-clear.', '#9b4fb8']];
  document.getElementById('planGrid').innerHTML = PLANS.map(([n, w, f, s, c]) =>
    `<article class="plan reveal" style="--c:${c}"><p class="wk">${w} · ${f}</p><h3>${n}</h3><p>${s}</p></article>`).join('');
  const CATS = [['Endurance', 85], ['Tempo', 17], ['VO2 max', 16], ['Sweet spot', 13], ['Threshold', 12], ['Anaerobic', 12],
    ['Cadence drills', 12], ['Mixed', 12], ['Climbing', 11], ['Recovery', 6], ['FTP tests', 2]];
  document.getElementById('workoutCats').innerHTML = CATS.map(([n, k]) => `<span>${n}<b>${k}</b></span>`).join('');

  // The gallery (web copies of the App Store frames).
  const SHOTS = window.AOC_SHOTS || [];
  const sizes = ['w4', 'w2', 'w2', 'w3', 'w3', 'w2', 'w2', 'w2', 'w3', 'w3'];
  document.getElementById('galleryGrid').innerHTML = SHOTS.map((s, i) =>
    `<div class="${sizes[i % sizes.length]} reveal"><img src="${s.src}" alt="${s.alt}" loading="lazy" /></div>`).join('');

  watch(document);

  // Map pins and leader lines from each pin to its callout.
  const stage = document.getElementById('mapStage'), svg = document.getElementById('mapLines');
  const pins = [...stage.querySelectorAll('.pin')];
  const place = () => {
    const r = stage.getBoundingClientRect();
    // data-x/y are fractions (%) of the map picture; turn them into stage % through object-fit: cover.
    const img = stage.querySelector('.map-img'), ir = img.getBoundingClientRect();
    const iw = img.naturalWidth || 1, ih = img.naturalHeight || 1, k = Math.max(ir.width / iw, ir.height / ih);
    const ox = (ir.width - iw * k) / 2, oy = (ir.height - ih * k) / 2;
    pins.forEach(p => {
      const x = ir.left - r.left + ox + iw * k * p.dataset.x / 100, y = ir.top - r.top + oy + ih * k * p.dataset.y / 100;
      p._x = x; p._y = y; p.style.left = (100 * x / r.width) + '%'; p.style.top = (100 * y / r.height) + '%';
    });
    if (getComputedStyle(svg).display === 'none') return;
    svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
    svg.innerHTML = pins.map(p => {
      const c = stage.querySelector(`.callout[data-for="${p.dataset.island}"]`).getBoundingClientRect();
      const px = p._x, py = p._y;
      const side = stage.querySelector(`.callout[data-for="${p.dataset.island}"]`).dataset.side;
      const cx = (side[1] === 'l' ? c.right : c.left) - r.left, cy = (side[0] === 't' ? c.top + c.height * 0.55 : c.top + c.height * 0.45) - r.top;
      const mx = (px + cx) / 2;
      return `<path d="M${px},${py} C${mx},${py} ${mx},${cy} ${cx},${cy}"/><circle cx="${cx}" cy="${cy}" r="4"/>`;
    }).join('');
  };
  window.addEventListener('resize', place); window.addEventListener('load', place); place();
  pins.forEach(p => {
    const c = stage.querySelector(`.callout[data-for="${p.dataset.island}"]`);
    const on = v => () => c.classList.toggle('on', v);
    p.addEventListener('mouseenter', on(true)); p.addEventListener('mouseleave', on(false));
    p.addEventListener('click', () => c.scrollIntoView({ behavior: 'smooth', block: 'center' }));
    c.addEventListener('mouseenter', on(true)); c.addEventListener('mouseleave', on(false));
  });

  // Modals.
  const open = id => document.getElementById(id).classList.add('open');
  const close = m => { m.classList.remove('open'); m.querySelectorAll('video').forEach(v => v.pause()); };
  document.querySelectorAll('.modal').forEach(m => {
    m.addEventListener('click', e => { if (e.target === m || e.target.classList.contains('modal-close')) close(m); });
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('.modal.open').forEach(close); });
  document.getElementById('trailerBtn').addEventListener('click', () => { open('trailer'); document.querySelector('#trailer video').play(); });
  document.getElementById('galleryGrid').addEventListener('click', e => {
    if (e.target.tagName !== 'IMG') return;
    const lb = document.getElementById('lightbox'); lb.querySelector('img').src = e.target.src.replace('/shots/', '/shots/full/'); open('lightbox');
  });
})();
