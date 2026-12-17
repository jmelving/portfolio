/* ─────────────────────────────────────────────────────────
   process-stack.js — "how it was made", driven by scrolling.
   Starts with the first step, flat like any other picture; it tilts back and every further step comes in
   out of focus and settles in front; at the end the finished picture stands up again, at the size it began with.

   In project.data.js, as a row's work:   { process: { label, steps: [ … ] } }
   Two kinds of steps, in any mix:
     a version  { name, why, src }                   a new state of the whole picture; older ones stay visible behind it
     a layer    { name, why, src, blend: 'screen' }  lies down exactly on the version below it
                (screen, multiply, overlay, soft-light …; 'normal' for a cut-out with transparency), strength: 0 to 1
   src is a picture or a video (effects: mp4 on black + 'screen' needs no transparency).

   Every sheet carries the whole camera in its own transform instead of sharing a 3D space,
   because browsers drop blend modes inside one. The order never changes, so plain stacking does the rest.
   ───────────────────────────────────────────────────────── */
window.ProcessStack = (() => {
  const T = { start:.35, tilt:.7, move:.6, hold:.45, zoom:.9, end:.6 };          // in units of half a screen of scrolling
  const clamp = v => Math.min(1, Math.max(0, v)), mix = (a, b, t) => a + (b - a) * t;
  const ease = t => (t = clamp(t), t * t * (3 - 2 * t));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function init(sec, steps) {
    const LAST = steps.length - 1;
    const at = i => i ? T.start + T.tilt + .15 + i * T.move + (i - 1) * T.hold : 0;   // when step i has arrived
    const tZoom = at(LAST) + T.hold, UNITS = tZoom + T.zoom + T.end;
    const work = sec.querySelector(':scope > .work'), stack = sec.querySelector('.pstack');
    const items = [...sec.querySelectorAll('.psteps li')];
    sec.style.setProperty('--units', UNITS);

    /* the sheets; their files are fetched once the section gets near */
    const sheets = steps.map(s => {
      const d = document.createElement('div'); d.className = 'psheet' + (s.blend ? '' : ' version');
      if (s.blend) d.style.mixBlendMode = s.blend;
      d.append(/\.(mp4|webm)$/.test(s.src)
        ? Object.assign(document.createElement('video'), { muted:true, loop:true, playsInline:true, preload:'auto' })
        : Object.assign(new Image(), { alt:'' }));
      stack.append(d); return d;
    });
    const near = new IntersectionObserver(es => {
      if (!es.some(e => e.isIntersecting)) return;
      near.disconnect(); sheets.forEach((d, i) => { d.firstChild.src = steps[i].src; });
    }, { rootMargin:'150% 0px' });
    near.observe(sec);

    /* depth: versions line up one behind the other, layers share the place of their version */
    let n = -1; const place = steps.map(s => s.blend ? Math.max(0, n) : ++n);
    const placeAt = f => { const a = Math.floor(f), b = Math.min(LAST, a + 1); return mix(place[a], place[b], f - a); };
    const stepAt = u => { let f = 0; for (let i = 1; i <= LAST; i++) f += ease((u - at(i) + T.move) / T.move); return f; };

    let w = 1, h = 1, fit = 1, flat = 1, sel = -1;
    function draw(u) {
      const f = stepAt(u), now = Math.round(f), c = placeAt(f), gap = w * .3, z = ease((u - tZoom) / T.zoom);
      const k = ease((u - T.start) / T.tilt) * (1 - z);                // 0 = flat, 1 = tilted back as a stack
      const cam = `perspective(${w * 3.4}px) translateY(${h * fit * (-.04 + .1 * c) * k}px) scale(${mix(flat, .88 * fit, k)}) rotateX(${-27 * k}deg)`;
      sheets.forEach((d, i) => {
        const s = steps[i], ahead = Math.max(0, i - f), strength = s.strength ?? 1;
        if (calm) { d.style.opacity = clamp(1 - ahead) * strength; return; }     // reduced motion: just a cross-fade
        const away = clamp((ahead - .08) / .8), o = 1 - ease(away);
        d.style.transform = `${cam} translateZ(${Math.min(1.2, place[i] - c + (s.blend ? ahead * .8 : 0)) * gap}px)`;
        // (held at 1.2: by then a sheet is invisible, and further out it would grow far past the page)
        d.style.opacity = o * (s.blend === 'multiply' ? mix(strength, .2, clamp(ahead * 2)) : strength);   // multiply is mostly white: it would glare on the way in
        d.style.filter = away > .01 && o > .01 ? `blur(${(away * w * .035).toFixed(1)}px)` : '';           // out of focus while it comes and goes
        d.style.visibility = o < .01 || (z === 1 && place[i] < n) ? 'hidden' : '';
        d.style.setProperty('--shade', k);
      });
      if (now !== sel) { sel = now; items.forEach((l, i) => { l.classList.toggle('on', i === sel); l.firstElementChild.toggleAttribute('aria-current', i === sel); }); }
    }

    /* scroll → time, a touch softened so a mouse wheel doesn't make it jump */
    const span = () => sec.offsetHeight - work.offsetHeight;
    const secTop = () => sec.getBoundingClientRect().top + scrollY;
    const target = () => clamp(-sec.getBoundingClientRect().top / span()) * UNITS;
    let cur = null, raf = 0;
    function tick() {
      const t = target();
      cur = cur === null || calm || Math.abs(t - cur) < .002 ? t : cur + (t - cur) * .2;
      draw(cur);
      raf = cur === t ? 0 : requestAnimationFrame(tick);
    }
    const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
    addEventListener('scroll', wake, { passive:true });

    items.forEach((l, i) => l.firstElementChild.addEventListener('click', () =>
      scrollTo({ top:secTop() + (at(i) + (i ? T.hold * .4 : 0)) / UNITS * span(), behavior:calm ? 'auto' : 'smooth' })));

    const videos = sheets.map(d => d.firstChild).filter(v => v.tagName === 'VIDEO');
    if (!calm) new IntersectionObserver(([e]) => videos.forEach(v => e.isIntersecting ? v.play().catch(() => {}) : v.pause())).observe(stack);

    /* phones: marks down the section; project-page.js swaps the words on top when one comes up to 78% of the screen */
    const marks = steps.map(() => sec.appendChild(Object.assign(document.createElement('i'), { className:'pmark' })));

    const measure = () => {
      w = stack.clientWidth; h = stack.clientHeight;
      const room = work.clientHeight - parseFloat(getComputedStyle(work).paddingTop);
      fit = Math.min(1, room / (h * 1.8));
      flat = window.PHONE_LAYOUT() ? .9 : 1;                           // phones: the box is the full screen width, so leave a margin
      marks.forEach((m, i) => { m.style.top = (i ? at(i) - T.move * .5 : .06) / UNITS * span() + innerHeight * .78 + 'px'; });
      wake();
    };
    const ro = new ResizeObserver(measure); ro.observe(stack); ro.observe(sec);
    measure();
    return marks;
  }
  return { init };
})();
