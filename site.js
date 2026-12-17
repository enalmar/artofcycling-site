// Art of Cycling site: nav, the two ways to ride, reveal, FTP zones, map leader lines, the tap demo, modals.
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
  const MODES = ['power', 'rhythm'];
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

  // ---- The tap demo: the game's rhythm in miniature (Design/rhythm-pedalling.md, D221, D286, D297).
  // Taps alternate left and right, one per crank turn; their pace is the cadence. Each tap is judged only against
  // the rider's own pace (steady within 12 %, good within 30 %, else loose), grows flow, and plays the tune's note.
  const tapper = $('#tapper');
  if (tapper) {
    const rpmEl = $('#tapRpm'), ring = $('#flowRing'), bar = $('#flowBar'), nameEl = $('#flowName'), line = $('#tapLine');
    const coarse = matchMedia('(pointer: coarse)').matches, HELLO = coarse ? 'Tap the pads in turn with two thumbs. Sound on.' : 'Tap the pads in turn, or use ← → on a keyboard. Sound on.';
    line.textContent = HELLO;
    const pads = { L: $('[data-side="L"]', tapper), R: $('[data-side="R"]', tapper) };
    const C = 2 * Math.PI * 52; ring.style.strokeDasharray = C;
    const TIERS = [[0.95, 'In the zone'], [0.85, 'Soaring'], [0.6, 'Flowing'], [0.35, 'In rhythm'], [0.15, 'Rolling'], [0.01, 'Warming up'], [-1, 'Quiet']];
    // A little tune of our own on F major pentatonic, one note a beat; the taps play it.
    const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
    const TUNE = [2, 4, 5, 4, 2, 1, 2, 0, 2, 4, 5, 7, 6, 4, 5, 3];
    const CHORDS = [[0, 4, 7], [9, 0, 4], [5, 9, 0], [7, 11, 2]];   // F, Dm, Bb, C (semitones over F)
    let ctx = null, pad = null, last = 0, lastSide = null, avg = 0, flow = 0, streak = 0, groove = false, grace = false, n = 0, msg = '';
    const F4 = 349.23, hz = s => F4 * Math.pow(2, s / 12);
    const audio = () => {
      if (ctx) return ctx;
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
      ctx = new A();
      const out = ctx.createGain(); out.gain.value = 0.5; out.connect(ctx.destination); ctx.out = out;
      pad = ctx.createGain(); pad.gain.value = 0; pad.connect(out); pad.oscs = [];
      return ctx;
    };
    const pluck = (f, q, t, vol = 0.32) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
      o.type = 'triangle'; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = q === 'loose' ? 900 : 4200;
      const d = q === 'loose' ? 0.25 : 0.9;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(q === 'loose' ? vol * 0.6 : vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0008, t + d);
      o.connect(lp).connect(g).connect(ctx.out); o.start(t); o.stop(t + d + 0.05);
      if (q === 'steady') {   // a bright octave shimmer on a steady tap
        const o2 = ctx.createOscillator(), g2 = ctx.createGain(); o2.type = 'sine'; o2.frequency.value = f * 2;
        g2.gain.setValueAtTime(0, t); g2.gain.linearRampToValueAtTime(vol * 0.28, t + 0.01); g2.gain.exponentialRampToValueAtTime(0.0008, t + 0.7);
        o2.connect(g2).connect(ctx.out); o2.start(t); o2.stop(t + 0.75);
      }
    };
    const tick = t => {   // soft hand drum at the top tier
      const len = 0.06, b = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
      const s = ctx.createBufferSource(), g = ctx.createGain(), hp = ctx.createBiquadFilter();
      hp.type = 'highpass'; hp.frequency.value = 2500; g.gain.value = 0.18; s.buffer = b; s.connect(hp).connect(g).connect(ctx.out); s.start(t);
    };
    const setChord = (ch, t) => {   // the pad: three soft sines, retuned on each bar
      if (!pad.oscs.length) ch.forEach(() => { const o = ctx.createOscillator(); o.type = 'sine'; o.connect(pad); o.start(); pad.oscs.push(o); });
      pad.oscs.forEach((o, i) => o.frequency.setTargetAtTime(hz(ch[i] - 12), t, 0.08));
    };
    const tierName = f => TIERS.find(([lo]) => f >= lo)[1];
    const say = s => { if (s !== msg) { msg = s; line.textContent = s; } };
    const draw = () => {
      ring.style.strokeDashoffset = C * (1 - flow);
      bar.style.width = (flow * 100) + '%';
      nameEl.textContent = tierName(flow);
      tapper.dataset.tier = TIERS.length - TIERS.findIndex(([lo]) => flow >= lo) - 1;
    };
    const tap = side => {
      const now = performance.now() / 1000;
      const dt = now - last;
      if (dt < 0.09) return;   // two thumbs at once count as one tap
      let q = 'good';
      if (last && dt < 2.5) {
        if (!avg) avg = dt;
        const rel = Math.abs(dt - avg) / avg;
        q = rel < 0.12 ? 'steady' : rel < 0.30 ? 'good' : 'loose';
        avg += (dt - avg) * (groove ? 0.18 : 0.35);
      } else { avg = 0; streak = 0; groove = false; }
      last = now;
      // Flow: steady grows it most, alternating sides more than the same side twice.
      let gain = { steady: 0.07, good: 0.045, loose: 0.012 }[q];
      if (side === lastSide) gain *= 0.5;
      lastSide = side;
      flow = Math.min(1, flow + gain);
      if (q === 'loose') { if (groove && !grace) grace = true; else { streak = 0; groove = false; grace = false; } }
      else { streak++; grace = false; if (streak >= 8) groove = true; }
      const rpm = avg ? Math.round(Math.min(160, 60 / avg)) : 0;
      rpmEl.textContent = rpm;
      const p = pads[side];
      p.dataset.q = q; p.classList.remove('hit'); void p.offsetWidth; p.classList.add('hit');
      tapper.classList.remove('pulse'); void tapper.offsetWidth; tapper.classList.add('pulse');
      say(flow >= 0.95 ? 'In the zone: the chorus lands.' : groove ? 'In the groove.' : rpm ? `Cadence ${rpm} rpm. Keep it steady and the flow builds.` : 'Now the other side…');
      draw();
      if (!audio()) return;
      if (ctx.state === 'suspended') ctx.resume();
      const t = ctx.currentTime + 0.005;
      const deg = TUNE[n % TUNE.length];
      pluck(hz(SCALE[deg] + (flow >= 0.95 ? 12 : 0)), q, t);
      if (n % 4 === 0) setChord(CHORDS[(n / 4) % CHORDS.length | 0], t);
      pad.gain.setTargetAtTime(flow >= 0.15 ? 0.05 + 0.05 * flow : 0, t, 0.4);
      if (flow >= 0.35 && side === 'L') pluck(hz(CHORDS[(n / 4) % CHORDS.length | 0][0] - 24), 'good', t, 0.22);   // bass
      if (flow >= 0.6 && n % 2 === 1) pluck(hz(SCALE[(deg + 2) % SCALE.length]), 'loose', t + (avg || 0.6) / 2, 0.14);   // the band's answer between taps
      if (flow >= 0.85) tick(t);
      n++;
    };
    // Flow fades when the taps stop, as the game's meter does.
    let prev = performance.now();
    const loop = now => {
      const s = (now - prev) / 1000; prev = now;
      const idle = performance.now() / 1000 - last;
      if (last && idle > Math.max(1.6, (avg || 0.7) * 3)) {
        flow = Math.max(0, flow - 0.14 * s); groove = false; streak = 0;
        if (idle > 3.5) { rpmEl.textContent = 0; avg = 0; }
        say(flow > 0 ? 'Resting. Tap again to pick the tune back up.' : HELLO);
        draw();
        if (pad) pad.gain.setTargetAtTime(flow >= 0.15 ? 0.05 + 0.05 * flow : 0, ctx.currentTime, 0.4);
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    Object.entries(pads).forEach(([side, p]) => {
      p.addEventListener('pointerdown', e => { if (e.button === 0) { e.preventDefault(); tap(side); } });
      p.addEventListener('click', e => { if (e.detail === 0) tap(side); });   // Enter or Space on a focused pad
    });
    tapper.addEventListener('keydown', e => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      const side = (k === 'arrowleft' || k === 'z' || k === 'f') ? 'L' : (k === 'arrowright' || k === 'x' || k === 'j') ? 'R' : null;
      if (side) { e.preventDefault(); tap(side); pads[side].focus(); }
    });
  }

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
