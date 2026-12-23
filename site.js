// Art of Cycling site: nav, the two ways to ride, reveal, FTP zones, map leader lines, modals.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // The App Store link (live since 2026-12-17). The badges and the nav button carry it in the HTML too; this keeps any
  // badge still marked "Coming soon" in step.
  const APP_STORE_URL = 'https://apps.apple.com/app/id6846195700';
  if (APP_STORE_URL) {
    $$('[data-appstore-badge]').forEach(d => {
      const a = document.createElement('a');
      a.className = d.className.replace('is-soon', '').trim(); a.href = APP_STORE_URL;
      a.setAttribute('aria-label', 'Download Art of Cycling on the App Store');
      a.append($('img', d)); d.replaceWith(a);
    });
    $$('[data-appstore]').forEach(a => { a.href = APP_STORE_URL; a.textContent = 'App Store'; });
  }

  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('solid', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const links = $('#navLinks'), burger = $('#burger');
  const menu = v => { links.classList.toggle('open', v); burger.setAttribute('aria-expanded', v); };
  burger.addEventListener('click', () => menu(!links.classList.contains('open')));
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu(false)));

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
  $$('.reveal').forEach(el => io.observe(el));

  // ---- The two ways to ride. Without JavaScript both panels show; with it, only the one picked (or none yet).
  const MODES = ['power', 'cruise'];
  const panels = Object.fromEntries(MODES.map(m => [m, $(`[data-panel="${m}"]`)]));
  const dock = $('#modeDock');
  let mode = null;
  const modeOf = id => {
    if (MODES.includes(id)) return id;
    const el = id && document.getElementById(id);
    const p = el && el.closest('[data-panel]');
    return p ? p.dataset.panel : null;
  };
  const setMode = m => {
    mode = m;
    document.documentElement.dataset.mode = m || '';
    MODES.forEach(k => { panels[k].hidden = m !== k; });
    $$('.mode-card').forEach(c => c.setAttribute('aria-current', c.dataset.pick === m ? 'true' : 'false'));
    $$('button', dock).forEach(b => b.setAttribute('aria-pressed', b.dataset.pick === m));
    $$('#navLinks a[data-mode]').forEach(a => { a.hidden = a.dataset.mode !== m; });
    $('#modeHint').hidden = !!m;
    updateDock(); place();
  };
  const go = (m, push = true) => {
    if (push && location.hash !== '#' + m) history.pushState(null, '', '#' + m);
    setMode(m);
    const p = panels[m], far = Math.abs(p.getBoundingClientRect().top) > innerHeight * 1.5;
    // From the chooser just above, glide down; from far away (the dock, the end of the other panel), jump.
    p.scrollIntoView({ behavior: calm || far ? 'instant' : 'smooth', block: 'start' });
    if (far && !calm) { p.classList.remove('enter'); void p.offsetWidth; p.classList.add('enter'); }
    p.focus({ preventScroll: true });
  };
  $$('[data-pick]').forEach(el => el.addEventListener('click', e => { e.preventDefault(); go(el.dataset.pick); }));
  const fromHash = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    const m = modeOf(id);
    if (m && m !== mode) setMode(m);
    if (id && m) { const t = document.getElementById(id); requestAnimationFrame(() => t.scrollIntoView({ behavior: 'instant', block: 'start' })); }
  };
  // A link straight to something inside a panel (#ftp, #music): the browser looked for it while it was still hidden.
  if (modeOf(decodeURIComponent(location.hash.slice(1)))) {
    history.scrollRestoration = 'manual';
    window.addEventListener('load', () => document.getElementById(decodeURIComponent(location.hash.slice(1))).scrollIntoView({ behavior: 'instant', block: 'start' }));
  }
  window.addEventListener('popstate', fromHash);
  window.addEventListener('hashchange', fromHash);

  // The dock: a small switch kept at the bottom of the screen while a mode's panel fills it.
  function updateDock() {
    const p = mode && panels[mode];
    let show = false;
    if (p) { const r = p.getBoundingClientRect(), h = innerHeight; show = r.top < h * 0.35 && r.bottom > h * 0.65; }
    if (dock.hidden === show) dock.hidden = !show;
  }
  window.addEventListener('scroll', updateDock, { passive: true });
  window.addEventListener('resize', updateDock);

  // ---- FTP zones (Coggan's seven, as the game uses them).
  const ZONES = [
    ['Z1', 'Recovery', 0, 55, '#8a94a6'], ['Z2', 'Endurance', 56, 75, '#3d8ec9'], ['Z3', 'Tempo', 76, 90, '#3d9e63'],
    ['Z4', 'Threshold', 91, 105, '#e5b422'], ['Z5', 'VO2 max', 106, 120, '#ee8a3c'], ['Z6', 'Anaerobic', 121, 150, '#e2553f'],
    ['Z7', 'Sprint', 151, null, '#9b4fb8']];
  const zonesEl = $('#zones'), range = $('#ftpRange'), val = $('#ftpVal');
  const drawZones = () => {
    const ftp = +range.value; val.textContent = ftp;
    zonesEl.innerHTML = ZONES.map(([z, name, lo, hi, c], i) => {
      const w = 40 + i * 9;
      const watts = hi ? `${Math.round(ftp * lo / 100)}–${Math.round(ftp * hi / 100)} W` : `${Math.round(ftp * lo / 100)}+ W`;
      return `<div class="zone"><b>${z}</b><i style="background:${c};width:${w}%">${name}</i><span>${watts}</span></div>`;
    }).join('');
  };
  range.addEventListener('input', drawZones); drawZones();

  // ---- Map pins and leader lines from each pin to its callout.
  const stage = $('#mapStage'), svg = $('#mapLines');
  const pins = $$('.pin', stage);
  function place() {
    const r = stage.getBoundingClientRect();
    // data-x/y are fractions (%) of the map picture; turn them into stage % through object-fit: cover.
    const img = $('.map-img', stage), ir = img.getBoundingClientRect();
    const iw = img.naturalWidth || 1, ih = img.naturalHeight || 1, k = Math.max(ir.width / iw, ir.height / ih);
    const ox = (ir.width - iw * k) / 2, oy = (ir.height - ih * k) / 2;
    pins.forEach(p => {
      const x = ir.left - r.left + ox + iw * k * p.dataset.x / 100, y = ir.top - r.top + oy + ih * k * p.dataset.y / 100;
      p._x = x; p._y = y; p.style.left = (100 * x / r.width) + '%'; p.style.top = (100 * y / r.height) + '%';
    });
    if (getComputedStyle(svg).display === 'none') return;
    svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
    svg.innerHTML = pins.map(p => {
      const co = $(`.callout[data-for="${p.dataset.island}"]`, stage), c = co.getBoundingClientRect(), side = co.dataset.side;
      const px = p._x, py = p._y;
      const cx = (side[1] === 'l' ? c.right : c.left) - r.left, cy = (side[0] === 't' ? c.top + c.height * 0.55 : c.top + c.height * 0.45) - r.top;
      const mx = (px + cx) / 2;
      return `<path d="M${px},${py} C${mx},${py} ${mx},${cy} ${cx},${cy}"/><circle cx="${cx}" cy="${cy}" r="4"/>`;
    }).join('');
  }
  window.addEventListener('resize', place); window.addEventListener('load', place);
  pins.forEach(p => {
    const c = $(`.callout[data-for="${p.dataset.island}"]`, stage);
    const on = v => () => c.classList.toggle('on', v);
    p.addEventListener('mouseenter', on(true)); p.addEventListener('mouseleave', on(false));
    p.addEventListener('focus', on(true)); p.addEventListener('blur', on(false));
    p.addEventListener('click', () => c.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }));
    c.addEventListener('mouseenter', on(true)); c.addEventListener('mouseleave', on(false));
  });

  setMode(null); fromHash();

  // ---- Modals.
  const open = id => { const m = document.getElementById(id); m.classList.add('open'); m.setAttribute('aria-hidden', 'false'); m._from = document.activeElement; $('.modal-close', m).focus(); };
  const close = m => { m.classList.remove('open'); m.setAttribute('aria-hidden', 'true'); m.querySelectorAll('video').forEach(v => v.pause()); m._from && m._from.focus(); };
  $$('.modal').forEach(m => m.addEventListener('click', e => { if (e.target === m || e.target.classList.contains('modal-close')) close(m); }));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') $$('.modal.open').forEach(close); });
  $('#trailerBtn').addEventListener('click', () => { open('trailer'); $('#trailer video').play(); });
  $('#galleryGrid').addEventListener('click', e => {
    if (e.target.tagName !== 'IMG') return;
    const lb = $('#lightbox'); $('img', lb).src = e.target.src.replace('/shots/', '/shots/full/'); $('img', lb).alt = e.target.alt; open('lightbox');
  });
})();
