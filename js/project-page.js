/* ─────────────────────────────────────────────────────────
   project-page.js — renders a project page from window.PROJECT (project.data.js)

   A project folder only needs:
     index.html         the tiny shell (copy any project's)
     project.data.js    the content — see tools/PROJECT_DATA.md
     img/ vid/          the media the data points at

   Desktop: words on the paper (left), work in the ink (right), the hero's ink is a
   window onto the stills with a "Watch" lens on the seam.
   Phones/tablets: the split turns horizontal — words on top in short chunks,
   work below with a tilt-shift focus.
   ───────────────────────────────────────────────────────── */
window.PHONE_LAYOUT = window.PHONE_LAYOUT || (() => matchMedia('(max-width:1024px), (hover:none) and (pointer:coarse)').matches);

(() => {
  const P = window.PROJECT;
  if (!P) { console.error('project-page.js: window.PROJECT is missing — load project.data.js first'); return; }

  /* a visitor who came in through a view link (/?for=editing) stays in it: Next project follows the view's
     order and Back returns to the same list (the front page leaves the view in sessionStorage) */
  try {
    const v = sessionStorage.getItem('jmg-view');
    const list = JSON.parse(sessionStorage.getItem('jmg-view-list') || 'null');
    const here = (location.pathname.match(/\/projects\/([^/]+)\//) || [])[1];
    const i = v && Array.isArray(list) ? list.findIndex(x => x.f === here) : -1;
    if (i >= 0) {
      if (list.length > 1) { const n = list[(i + 1) % list.length]; P.next = { href: `../${n.f}/`, title: n.t }; }
      P.back = `../../?for=${encodeURIComponent(v)}#all`;
    }
  } catch (e) {}

  /* ── build the page ── */
  const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const text = h => String(h ?? '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  const PLAY = '<svg viewBox="0 0 20 22" aria-hidden="true"><path d="M2 1.5 L18.5 11 L2 20.5 Z"/></svg>';
  // a section is a list of rows (words + the work they talk about); old data with words/work counts as one row
  const rowsOf = s => s.rows || [{ words: s.words || [], work: s.work || [] }];
  const allWork = (P.sections || []).flatMap(s => rowsOf(s).flatMap((r, k) => r.work.map(w => { if (w.process) w.process.sec = k ? `${s.id}-${k + 1}` : s.id; return w; })));
  const allMedia = (P.sections || []).flatMap(s => rowsOf(s).flatMap(r => r.work.flatMap(w => w.media || [])));
  // a slide is a path, or { src, focus: [x, y] } (0…1) — the point the narrow hero frame centres on
  const slideList = (P.hero && P.hero.slides && P.hero.slides.length ? P.hero.slides : allMedia.filter(m => m.type !== 'video').map(m => m.src)).slice(0, 8);
  const focusOf = new Map(slideList.filter(s => s && s.focus).map(s => [s.src, s.focus]));
  const stills = slideList.map(s => (typeof s === 'string' ? s : s.src));
  const poster = stills[0] || '';
  const film = P.hero && P.hero.video && P.hero.video.id ? P.hero.video : null;

  document.title = `${text(P.title)} — Jona Melvin Grobe`;

  // several films behind Watch (hero.choices): they also sit with the facts, so they're found without opening the player
  const heroChoices = P.hero && Array.isArray(P.hero.choices) ? P.hero.choices.filter(c => c && c.id) : [];
  const watchRow = heroChoices.length > 1
    ? `<dt>Watch</dt><dd class="film-links">${heroChoices.map((c, i) => `<button type="button" data-film="${i}">${esc(c.label || i + 1)}</button>`).join('<span aria-hidden="true"> · </span>')}</dd>`
    : '';

  const factValue = f => Array.isArray(f.value)
    ? f.value.map(v => v.href
        ? `<a href="${esc(v.href)}" target="_blank" rel="noopener" data-person data-photo="${esc(v.photo || '')}">${esc(v.label)}</a>`
        : esc(v.label)).join(', ')
    : (f.value || '') + (f.secondary ? `, ${f.secondary}` : '');

  // type "youtube" (or "vimeo"): a still in the gallery that plays the film in the player instead of opening the lightbox
  const card = m => /^(youtube|vimeo)$/.test(m.type)
    ? `<figure class="media media-card poster" data-video-id="${esc(m.id)}" data-platform="${esc(m.type)}" role="button" tabindex="0" aria-label="Play ${esc(m.title)}">
        <img src="${esc(m.src)}" alt="${esc(m.title)}" loading="lazy"><span class="pbtn" aria-hidden="true">${PLAY}</span>
        <div class="mc-overlay"></div><div class="mc-info"><div class="mc-title">${esc(m.title)}</div><div class="mc-sub">${esc(m.sub)}</div></div></figure>`
    : `<figure class="media media-card" data-title="${esc(m.title)}" data-sub="${esc(m.sub)}" data-desc="${esc(m.desc)}">${
      m.type === 'video'
        ? `<video src="${esc(m.src)}" muted loop playsinline preload="metadata" data-autoplay></video>`
        : `<img src="${esc(m.src)}" alt="${esc(m.title)}" loading="lazy">`
    }<div class="mc-overlay"></div><div class="mc-info"><div class="mc-title">${esc(m.title)}</div><div class="mc-sub">${esc(m.sub)}</div></div></figure>`;

  // "The USB Paradox — Complete Breakdown" → "Complete Breakdown": the project name is already on the page
  const filmLabel = l => {
    const t = text(l), name = text(P.title);
    return t.toLowerCase().startsWith(name.toLowerCase()) ? t.slice(name.length).replace(/^\s*[—–:-]\s*/, '') || t : t;
  };

  // a small Python highlighter: enough to colour code the way VS Code (Dark Modern) or Houdini's editor shows it
  const PY_KW = new Set('import from if elif else for in with as not and or return while def class try except pass break continue lambda is'.split(' '));
  const PY_CONST = new Set(['True', 'False', 'None']);
  const PY_TYPES = new Set(['float', 'int', 'str', 'list', 'dict', 'json', 'requests', 'hou']);
  const highlight = (src, theme) => {
    const code = String(src).replace(/^\n+|\s+$/g, '');
    const re = /('''[\s\S]*?'''|"""[\s\S]*?"""|#[^\n]*|f?"(?:\\.|[^"\\\n])*"|f?'(?:\\.|[^'\\\n])*'|\b\d+(?:\.\d+)?\b|[A-Za-z_]\w*|[()[\]{}]|\n|[^\w\s'"#()[\]{}]+|[ \t]+)/g;
    const url = t => t.replace(/https?:\/\/[^\s'")]+(?:\)[^\s'")]*)*/g, u => `<u>${u}</u>`);
    let depth = 0, out = '', m;
    while ((m = re.exec(code))) {
      const t = m[0], rest = code.slice(re.lastIndex);
      let cls = '';
      if (t[0] === '#') cls = 'c';
      else if (/^(f?["']|''')/.test(t) && t.length > 1) cls = 's';
      else if (/^\d/.test(t)) cls = 'n';
      else if (/^[A-Za-z_]/.test(t)) {
        cls = PY_KW.has(t) ? 'k' : PY_CONST.has(t) ? 'b'
            : theme === 'houdini' ? (t === 'float' || t === 'int' ? 't' : '')        // Houdini only colours a few built-ins
            : PY_TYPES.has(t) ? 't' : /^\s*\(/.test(rest) ? 'f' : 'v';
      } else if ('([{'.includes(t)) { cls = 'p' + (depth % 3); depth++; }
      else if (')]}'.includes(t)) { depth = Math.max(0, depth - 1); cls = 'p' + (depth % 3); }
      const h = esc(t);
      // (a token over several lines is wrapped line by line, so the lines can be split below)
      out += cls ? h.split('\n').map(x => `<i class="${cls}">${cls === 'c' || cls === 's' ? url(x) : x}</i>`).join('\n') : h;
    }
    return out.split('\n').map(l => `<span class="l">${l || ' '}</span>`).join('');
  };

  const workBlock = (w, sec) => {
    if (w.media) {
      const n = w.media.length;
      // grids always end in full rows: 3 → one row · uneven → one wide + pairs · divisible by 3 → threes · other even → pairs
      const auto = n === 3 ? 'row3' : n <= 2 || w.media.every(m => m.type === 'video') ? 'stack'
                 : n % 2 ? 'gallery' : n % 3 === 0 ? 'grid3' : 'grid2';
      const layout = w.layout || auto;
      const ratio = w.ratio ? ` style="--ratio:${esc(w.ratio)}"` : '';                // e.g. "4/5" for portrait photos
      const cls = { row3: 'gallery row3', grid3: 'gallery grid3', grid2: 'gallery grid2' }[layout] || layout;
      return `<div class="${cls}"${ratio}>${w.media.map(card).join('')}</div>`;
    }
    // the hero's "Watch" already plays the film — don't show the same film again further down
    if (w.video && film && w.video.id === film.id) return '';
    if (w.video) return `<button class="poster media" data-video-id="${esc(w.video.id)}" data-platform="${esc(w.video.platform || 'youtube')}" aria-label="Play ${esc(text(w.video.label || sec.title))}">
        <img src="${esc(w.video.poster || poster)}" alt="" loading="lazy">
        <span class="pbtn" aria-hidden="true">${PLAY}</span></button>`;
    // Spotify loads only on click (privacy: no connection to Spotify before the visitor asks for it)
    // With "track" ({ title, artist, cover, color }) it looks like Spotify's own player; the cover is a local copy
    if (w.spotify && w.track) {
      const t = w.track;
      return `<div class="media spotify"><button type="button" class="spotify-load sp-card" data-src="${esc(w.spotify)}"${t.color ? ` style="--sp:${esc(t.color)}"` : ''} aria-label="Load the Spotify player for ${esc(t.title)} by ${esc(t.artist)}. Spotify may set cookies.">
        <img class="sp-bg" src="${esc(t.cover)}" alt="" loading="lazy">
        <span class="sp-consent"><svg class="sp-logo" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0a12 12 0 100 24 12 12 0 000-24zm5.5 17.3a.75.75 0 01-1 .25c-2.85-1.74-6.45-2.14-10.68-1.17a.75.75 0 11-.33-1.46c4.63-1.06 8.6-.6 11.77 1.34.36.22.47.69.25 1.04zm1.47-3.27a.94.94 0 01-1.29.31c-3.26-2-8.24-2.59-12.1-1.42a.94.94 0 01-.55-1.8c4.41-1.33 9.9-.68 13.63 1.62.44.27.58.85.31 1.29zm.13-3.4C15.18 8.3 8.73 8.08 5 9.21a1.13 1.13 0 11-.66-2.16c4.28-1.3 11.4-1.05 15.9 1.62a1.13 1.13 0 01-1.15 1.95z"/></svg><b>Click to load the Spotify player</b>
          <small>Spotify may then set cookies and receive your IP address.</small></span></button></div>`;
    }
    if (w.spotify) return `<div class="media spotify"><button type="button" class="spotify-load" data-src="${esc(w.spotify)}">
        <b>Play on Spotify</b><small>Loads the Spotify player. Spotify’s privacy policy applies.</small></button></div>`;
    // code as text instead of a screenshot, coloured like the editor it was written in (theme: "vscode" or "houdini")
    if (w.code) return `<figure class="code-block cb-${esc(w.code.theme || 'vscode')}">
        <figcaption class="df-head"><b>${esc(w.code.title)}</b><span>${esc(w.code.sub || '')}</span></figcaption>
        <pre class="cb-body" tabindex="0">${highlight(w.code.text, w.code.theme || 'vscode')}</pre>
      </figure>`;
    // a data file as it came in (JSON), filled in by renderData() below once it's loaded
    if (w.data) return `<div class="data-file" data-src="${esc(w.data.src)}" data-fields="${esc((w.data.fields || []).join(','))}" data-used="${esc(JSON.stringify(w.data.used || []))}">
        <div class="df-head"><b>${esc(w.data.src.split('/').pop())}</b><span>${esc(w.data.note || '')}</span><a href="${esc(w.data.src)}" target="_blank" rel="noopener">Raw file ↗</a></div>
        <pre class="df-body" tabindex="0" aria-label="Contents of ${esc(w.data.src.split('/').pop())}"></pre>
        ${w.data.legend ? `<div class="df-legend">${w.data.legend.map((l, i) => `<span class="${i ? 'lg-rec' : 'lg-key'}">${esc(l)}</span>`).join('')}</div>` : ''}
      </div>`;
    // the steps of a picture, scrolled through one by one (js/process-stack.js fills it)
    if (w.process) return `<div class="pstack" role="img" aria-label="${esc(w.process.label || text(sec.title))}"></div>`;
    if (w.learn) return `<div class="learn">${w.learn.map(b => `<div><h4><b>${esc(b.label)}</b>${esc(b.tag)}</h4><ul>${b.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>`).join('')}</div>`;
    return '';
  };

  // every row is its own split: its words sit right next to the work they belong to
  const section = s => rowsOf(s).map((r, k) => {
    const words = r.words.map(w => w.h3 != null
      ? `<h3>${w.h3}${w.small ? `<small>${w.small}</small>` : ''}</h3>`
      : `<p>${w.p}</p>`).join('\n      ');
    const work = r.work.map(w => workBlock(w, s)).join('');
    const proc = (r.work.find(w => w.process) || {}).process;
    const steps = proc ? `<ol class="psteps">${proc.steps.map((p, i) => `<li><button type="button"><span>${i + 1}</span>${esc(p.name)}</button><div class="why"><p>${esc(p.why)}</p></div></li>`).join('')}</ol>` : '';
    const textOnly = r.work.length > 0 && r.work.every(w => w.learn || w.spotify);
    const head = k === 0
      ? `${s.eyebrow ? `<p class="eyebrow">${esc(s.eyebrow)}</p>` : ''}<h2>${s.title || ''}</h2>`
      : `<h2 hidden>${s.title || ''}</h2>`;                    // continuation rows: title kept for the phone labels
    return `
  <section class="split${k ? ' cont' : ''}${work ? '' : ' no-work'}${textOnly ? ' quiet' : ''}${proc ? ' process' : ''}" id="${esc(k ? `${s.id}-${k + 1}` : s.id)}" data-group="${esc(s.id)}">
    <div class="words ink-text"><div class="sticky">
      ${head}
      ${words}${steps}
    </div></div>
    <div class="work${textOnly ? ' ink-text' : ''}">${work}</div>
  </section>`;
  }).join('');

  document.body.innerHTML = `
  <div class="grain"></div>
  <div class="backdrop on" id="backdrop" aria-hidden="true"></div>
  <div class="backdrop on" id="watch-window" aria-hidden="true"></div>

  <header class="split hero">
    <div class="words ink-text fade-in">
      <a class="back" href="${esc(P.back || '../../#all')}">← Back</a>
      ${P.meta ? `<p class="meta">${esc(P.meta)}</p>` : ''}
      <h1>${(P.heading || esc(P.title)).replace(/<br\s*\/?>/gi, ' ')}</h1>
      ${P.sub ? `<p class="sub">${esc(P.sub)}</p>` : ''}
      ${P.tagline ? `<p class="tagline">${esc(P.tagline)}</p>` : ''}
      <dl class="facts">${(P.facts || []).map(f => `<dt>${esc(f.label)}</dt><dd>${factValue(f)}</dd>`).join('')}${watchRow}</dl>
    </div>
    <div class="work">${poster ? `<img class="media hero-still" src="${esc(poster)}" alt="${esc(P.title)}">` : ''}</div>
  </header>

  <div id="m-top" class="ink-text"></div>
  <div id="person" aria-hidden="true"><img alt=""><div class="card"><small></small><b></b><span></span></div></div>
  <button id="watch" aria-label="Watch ${esc(text(P.title))}"${film ? '' : ' hidden'}>${PLAY}Watch</button>
  ${(P.sections || []).map(section).join('')}

  <div class="split next">
    <div class="words ink-text"><a class="back" href="${esc(P.back || '../../#all')}">← All projects</a></div>
    <div class="work ink-text">${P.next ? `<a href="${esc(P.next.href)}"><span class="eyebrow">Next project</span><b>${esc(P.next.title)} →</b></a>` : ''}</div>
  </div>
  <footer class="ink-text">
    <span style="display:flex;gap:18px"><a href="../../impressum/" style="text-decoration:none">Impressum</a><a href="../../privacy/" style="text-decoration:none">Privacy</a></span>
    <span>© ${new Date().getFullYear()} JMG</span>
  </footer>

  <div id="lightbox" role="dialog" aria-label="Image">
    <button id="lb-close" type="button">Close</button>
    <div id="lb-count"></div>
    <button class="lb-arrow" id="lb-prev" type="button" aria-label="Previous">←</button>
    <div id="lb-stage"><div id="lb-media"></div></div>
    <button class="lb-arrow" id="lb-next" type="button" aria-label="Next">→</button>
    <div id="lb-caption"><div id="lb-title"></div><div id="lb-sub"></div><p id="lb-desc"></p></div>
  </div>`;

  /* long titles shrink so their longest word fits the paper column */
  function fitTitle() {
    const h = document.querySelector('.hero h1');
    if (!h) return;
    h.style.fontSize = '';
    if (PHONE_LAYOUT()) return;
    const col = h.parentElement.clientWidth - parseFloat(getComputedStyle(h.parentElement).paddingRight) - parseFloat(getComputedStyle(h.parentElement).paddingLeft);
    const words = h.textContent.trim().split(/[ \n]+/);          // (a &nbsp; keeps two words together)
    const probe = document.createElement('span');
    probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:inherit;letter-spacing:inherit';
    h.appendChild(probe);
    const widest = Math.max(...words.map(w => { probe.textContent = w; return probe.getBoundingClientRect().width; }));
    probe.remove();
    const room = col * 0.86;                                           // keep clear of the wave and the Watch bubble
    if (widest > room) h.style.fontSize = (parseFloat(getComputedStyle(h).fontSize) * room / widest) + 'px';
  }
  fitTitle();
  addEventListener('resize', fitTitle);
  document.fonts && document.fonts.ready.then(fitTitle);

  /* desktop: a section's work starts level with the first line of text under its heading */
  function alignWork() {
    document.querySelectorAll('section.split').forEach(sec => {
      const work = sec.querySelector(':scope > .work');
      if (!work) return;
      if (PHONE_LAYOUT()) { work.style.paddingTop = ''; return; }
      const firstText = sec.querySelector(':scope > .words .sticky > :not(.eyebrow):not(h2)');
      if (!firstText) return;
      work.style.paddingTop = (firstText.getBoundingClientRect().top - sec.getBoundingClientRect().top + 4) + 'px';
    });
  }
  alignWork();
  addEventListener('resize', alignWork);
  document.fonts && document.fonts.ready.then(alignWork);

  /* ── behaviour (same as the Echoes reference page) ── */
    const field = SplitField.init({ split: 0.42, splitMobile: 0.52, mobileAxis: 'y', enterFrom: 0.22, inkAlpha: 0, lavaOver: true });
    const modal = SplitField.modal();

    /* hero: the ink is a window onto the stills — until you scroll past it */
    const backdrop = document.getElementById('backdrop');
    const show = SplitField.slideshow(backdrop);
    const STILLS = stills;
    const LOOP = P.hero && P.hero.loop;

    const hero = document.querySelector('.hero');
    const watch = document.getElementById('watch');
    const win = document.getElementById('watch-window');
    const winShow = SplitField.slideshow(win);          // same stills, same timing → stays in step
    // desktop: the stills are framed in a box that starts left of the seam (the collaborator box shares it),
    // but both layers stay full width and every picture is shown whole at the framed size and place —
    // so neither the Watch bubble nor a lava blob pulled far left ever reaches an edge
    const frame = document.getElementById('person');
    function fitStills() {
      const b = frame.getBoundingClientRect();
      [backdrop, win].forEach(box => box.querySelectorAll('img, video').forEach(im => {
        const nw = im.naturalWidth || im.videoWidth, nh = im.naturalHeight || im.videoHeight;   // a hero.loop clip is framed like the stills
        const off = PHONE_LAYOUT() || !nw;
        im.classList.toggle('framed', !off);
        const [fx, fy] = focusOf.get(im.getAttribute('src')) || [0.5, 0.5];
        // centred on the ink you actually see (from the seam to the right edge), not on the whole frame —
        // and always wide enough to cover the strip under the wave's swing, the slit and the lava
        const seamX = innerWidth * 0.42;                               // where the seam rests (SplitField split)
        const cx = (seamX + innerWidth) / 2;                           // the middle of the visible ink
        const coverL = Math.min(b.left, seamX - innerWidth * 0.08);    // left of this must stay covered
        const s = off ? 0 : Math.max(b.width / nw, b.height / nh, (innerWidth - coverL) / nw);
        const w = nw * s, h = nh * s;
        // slide the picture so its focus sits mid-ink, but never so far that an edge shows
        const left = Math.min(coverL, Math.max(innerWidth - w, cx - fx * w));
        const dy = Math.min(0, Math.max(b.height - h, b.height / 2 - fy * h));
        Object.assign(im.style, off ? { inset: '', width: '', height: '', objectFit: '',
          objectPosition: `${fx * 100}% ${fy * 100}%`, transformOrigin: `${fx * 100}% ${fy * 100}%` } : {
          inset: 'auto', left: left + 'px', top: b.top + dy + 'px',
          width: w + 'px', height: h + 'px', objectFit: 'fill', objectPosition: '',
          transformOrigin: `${cx - left}px ${b.height / 2 - dy}px`      // the zoom pushes into the focus
        });
      }));
    }
    [backdrop, win].forEach(box => box.querySelectorAll('img').forEach(im => im.addEventListener('load', fitStills)));
    [backdrop, win].forEach(box => box.querySelectorAll('video').forEach(v => v.addEventListener('loadedmetadata', fitStills)));
    addEventListener('resize', fitStills);
    new IntersectionObserver(([e]) => {
      const inHero = e.isIntersecting;
      if (!inHero) { show.stop(); winShow.stop(); }
      else if (LOOP) { show.imagesThenVideo(STILLS, LOOP); winShow.imagesThenVideo(STILLS, LOOP); }   // hero.loop: stills until the clip is ready
      else { show.images(STILLS); winShow.images(STILLS); }
    }).observe(hero);

    /* the film bubble rides the seam, halfway down the hero; wobbly outline like the front page */
    let hover = false, rad = 0, personOn = false, personFade = 1;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // about to watch: open the connections to the player's servers early, so it loads faster
    let warm = false;
    const warmUp = () => {
      if (warm || !film) return; warm = true;
      const hosts = film.platform === 'vimeo' ? ['https://player.vimeo.com', 'https://i.vimeocdn.com', 'https://f.vimeocdn.com']
        : film.platform === 'file' ? [] : ['https://www.youtube-nocookie.com', 'https://i.ytimg.com', 'https://www.google.com'];
      hosts.forEach(h => document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'preconnect', href: h, crossOrigin: '' })));
    };
    const portal = { t: 0, now: 0, from: 0, t0: 0, hand: 0 };   // 0 = the slit, 1 = the whole screen is the film's window
    const PORTAL_OPEN = 1500, PORTAL_CLOSE = 900;
    const drop = { x: 0, y: 0, vx: 0, vy: 0, init: false, last: 0 };     // the slit's drop, springing after its place
    const cursor = { x: -1e4, y: -1e4, k: 0, on: false };
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { cursor.x = e.clientX; cursor.y = e.clientY; cursor.on = true; } });
    document.addEventListener('pointerleave', () => { cursor.on = false; });

    /* collaborators: hovering a name shows their card (or photo, once data-photo is set) on the ink side */
    const person = document.getElementById('person');
    const pImg = person.querySelector('img');
    document.querySelectorAll('a[data-person]').forEach(a => {
      a.addEventListener('pointerenter', () => {
        const photo = a.dataset.photo || '';
        pImg.setAttribute('src', photo);
        person.classList.toggle('has-photo', !!photo);
        person.querySelector('small').textContent = 'Collaborator';
        person.querySelector('b').textContent = a.textContent.trim();
        person.querySelector('span').textContent = new URL(a.href).hostname.replace(/^www\./, '') + ' ↗';
        personOn = true;
        document.body.classList.add('person-on');
      });
      a.addEventListener('pointerleave', () => {
        personOn = false;
        document.body.classList.remove('person-on');
      });
    });
    watch.addEventListener('pointerenter', () => { hover = true;  document.body.classList.add('watch-hover'); warmUp(); if (film && !still) modal.prepare(film.id, film.platform); });
    watch.addEventListener('pointerleave', () => { hover = false; document.body.classList.remove('watch-hover'); });
    // phones: the hero's paper is as tall as its words (+ half the Watch bubble), so nothing ends up under the bubble
    let heroSplit = 0.52;
    function measureHero() {
      const pane = document.querySelector('#m-top .hero-pane');
      if (!pane || !PHONE_LAYOUT()) return;
      const kids = [...pane.children];
      const prev = pane.style.transform; pane.style.transform = 'none';
      const bottom = kids[kids.length - 1].getBoundingClientRect().bottom - pane.getBoundingClientRect().top;
      pane.style.transform = prev;
      const bubble = Math.min(64, innerWidth * 0.16);
      heroSplit = Math.min(0.72, Math.max(0.46, (bottom + bubble + 40) / innerHeight));
    }
    setTimeout(measureHero, 0);
    addEventListener('resize', measureHero);
    document.fonts && document.fonts.ready.then(measureHero);
    const t0 = performance.now();
    (function ride(now) {
      const t = (now - t0) / 1000 || 0;
      const mobile = PHONE_LAYOUT();
      const hr = hero.getBoundingClientRect();                       // rides along with the hero as it scrolls away
      const mx = innerWidth * 0.5;
      const y = mobile ? field.edgeAt(mx) : hr.top + Math.min(hr.height, innerHeight) * 0.5;   // mobile: stays on the seam, shrinks away instead of scrolling up
      // the ink closes up again as the hero scrolls away, so the stills never sit behind the next section
      // mobile: one scroll-linked progress drives the whole hero → first section handover:
      // the seam rises, the stills slide away (parallax) and the ink closes, all together
      const mp = Math.min(1, Math.max(0, scrollY / (innerHeight * 0.55)));
      const me = mp * mp * (3 - 2 * mp);
      const ty = mobile ? -scrollY * 0.55 : 0;
      if (mobile) field.setSplitMobile(heroSplit - (heroSplit - 0.34) * me);
      backdrop.style.transform = ty ? `translateY(${ty.toFixed(1)}px)` : '';
      const open = mobile
        ? 1 - me
        : Math.min(1, Math.max(0, (hr.bottom - innerHeight * 0.4) / (innerHeight * 0.5)));
      field.setInkAlpha(1 - open);
      personFade += ((personOn ? 0 : 1) - personFade) * 0.15;      // bubble steps aside while a collaborator shows
      // the portal: timed, eased in and out (slow start, a fast push, a soft landing)
      {
        const k = Math.min(1, Math.max(0, ((now || performance.now()) - portal.t0) / (portal.t ? PORTAL_OPEN : PORTAL_CLOSE)));   // (the first call has no timestamp)
        const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        portal.now = still ? portal.t : portal.from + (portal.t - portal.from) * e;
      }
      const pe = portal.now;
      // never fade the slit's content (it straddles paper and ink, so half-transparent shows a seam);
      // it shrinks away instead
      const vis = Math.max(open * personFade, pe);
      win.style.opacity = vis > 0.02 ? '1' : '0';
      watch.style.opacity = (open * personFade * (1 - Math.min(1, pe * 4))).toFixed(3);
      watch.style.pointerEvents = open > 0.3 && !personOn && !portal.t ? '' : 'none';
      const x = mobile ? mx : field.edgeAt(y);
      const base = mobile ? Math.min(64, innerWidth * 0.16) : Math.max(80, Math.min(innerWidth * 0.085, innerHeight * 0.17, 140));
      rad += ((hover ? base * 1.1 : base) * Math.min(1, Math.max(open * personFade, pe)) - rad) * 0.12;
      watch.style.translate = `${x}px ${y}px`;
      watch.style.setProperty('--d', Math.round(rad * 2) + 'px');
      // a slit in the seam, like the front page's showreel. The field cuts it (see SplitField setSlit), from the
      // very edge it draws — so it sits exactly on the line, whatever the wave, the cursor or the lava do.
      // The film's window lies under the field: the slit shows it bright, the ink around it is veiled.
      // Opening as a portal, the slit widens past the screen's corners and the picture pushes in.
      const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) * 1.25;
      const sr = rad * 0.62, sk = rad * 0.9, sth = rad * 0.2;       // drop, neck, smear (in slit radii, as on the front page)
      // the drop itself isn't glued to the line: like on the front page it drifts a little, leans toward the cursor
      // and springs after its place on the seam; the neck keeps it joined to the line
      {
        const dt = Math.min(0.05, ((now || performance.now()) - (drop.last || now || 0)) / 1000) || 0.016; drop.last = now || performance.now();
        let tx = x + (mobile ? Math.sin(t * 0.31) * 6 : 0), tyy = y + (mobile ? 0 : Math.sin(t * 0.31) * 6);
        const dx = cursor.x - tx, dy = cursor.y - tyy, dd = Math.hypot(dx, dy);
        const lean = cursor.k * Math.max(0, 1 - dd / (rad * 3 || 1)) * 0.15;
        tx += dx * lean; tyy += dy * lean;
        cursor.k += ((cursor.on ? 1 : 0) - cursor.k) * 0.06;
        if (!drop.init || still) { drop.x = tx; drop.y = tyy; drop.init = true; }
        drop.vx += ((tx - drop.x) * 22 - drop.vx * 6) * dt;
        drop.vy += ((tyy - drop.y) * 22 - drop.vy * 6) * dt;
        drop.x += drop.vx * dt; drop.y += drop.vy * dt;
        watch.style.translate = `${drop.x.toFixed(1)}px ${drop.y.toFixed(1)}px`;   // "Watch" rides with the drop
      }
      field.setSlit({
        x: drop.x, y: drop.y, snap: pe,                              // opening as a portal it settles onto the line
        on: rad > 0.5 || pe > 0.001 ? 1 : 0,
        r: sr + (far - sr) * Math.min(1, pe * 1.1),
        k: sk * (1 + pe * 2), th: sth * (1 - pe),
        wob: 1 + Math.sin(Math.PI * pe) * 3,                        // the rim boils while it tears open
      });
      // hover / portal: the whole picture comes up, like before; otherwise the ink keeps it held back around the slit
      field.setVeil(vis > 0.02 && !hover && !portal.t ? 0.32 * Math.min(1, open * 1.2) : 0);
      const Z = 1 + 0.4 * pe;                                       // the portal only ever pushes in, never back out
      win.style.transformOrigin = `${x - win.offsetLeft}px ${y - ty}px`;
      win.style.transform = `translateY(${ty.toFixed(1)}px) scale(${Z})`;
      win.style.clipPath = 'none';
      requestAnimationFrame(ride);
    })();
    const play = (id, platform) => (platform === 'vimeo' ? modal.vimeo(id) : platform === 'file' ? modal.file(id) : modal.youtube(id));
    // Watch: the slit opens like a portal over the whole screen, then the film takes over;
    // closing the film draws it back into the slit
    const modalEl = modal.element || document.querySelector('.split-modal');
    if (film) watch.addEventListener('click', () => {
      if (still) return play(film.id, film.platform);
      show.stop(); winShow.stop();                                   // the slideshow holds on the picture you chose
      portal.from = portal.now; portal.t = 1; portal.t0 = performance.now();
      document.body.classList.add('portal', 'watch-hover');
      modal.prepare(film.id, film.platform);                          // (usually already loaded, on the way to the button)
      modal.start();                                                  // it starts, silently and out of sight…
      clearTimeout(portal.hand);
      portal.hand = setTimeout(() => { if (portal.t) modal.reveal(); }, PORTAL_OPEN - 150);   // …and comes in, from the top, as the portal lands
    });
    let modalWasOpen = false;
    if (modalEl) new MutationObserver(() => {
      const isOpen = modalEl.classList.contains('open'), closed = modalWasOpen && !isOpen;
      modalWasOpen = isOpen;
      if (!closed || !portal.t) return;                             // only the film actually closing draws the portal back
      clearTimeout(portal.hand);
      portal.from = portal.now; portal.t = 0; portal.t0 = performance.now() + 300;   // (the film steps back first)
      // on the way back: the film fades over the picture, the portal closes into the slit, and only as it
      // settles do the words come back; the slideshow then carries on from the same picture
      clearTimeout(portal.back); clearTimeout(portal.words);
      portal.words = setTimeout(() => { if (!portal.t) document.body.classList.remove('portal'); }, 300 + PORTAL_CLOSE * 0.6);   // (after the film's step back, as the slit settles)
      portal.back = setTimeout(() => {
        if (portal.t || hero.getBoundingClientRect().bottom <= 0) return;
        show.resume(STILLS, LOOP); winShow.resume(STILLS, LOOP);
      }, 300 + PORTAL_CLOSE + 200);
      if (!hover) document.body.classList.remove('watch-hover');
    }).observe(modalEl, { attributes: true, attributeFilter: ['class'] });
    document.querySelectorAll('[data-video-id]').forEach(b => b.addEventListener('click', () => play(b.dataset.videoId, b.dataset.platform)));
    document.querySelectorAll('figure[data-video-id]').forEach(b => b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(b.dataset.videoId, b.dataset.platform); } }));
    // several films behind one Watch (hero.choices, e.g. three yearly reels): a quiet row in the player picks between them;
    // Watch always starts with the first, and the row is back on it whenever the player closes
    const choices = P.hero && Array.isArray(P.hero.choices) ? P.hero.choices.filter(c => c && c.id) : [];
    if (choices.length > 1 && modalEl) {
      const pick = document.createElement('nav');
      pick.className = 'film-pick';
      pick.setAttribute('aria-label', 'Choose a film');
      pick.innerHTML = choices.map((c, i) => `<button type="button" data-i="${i}"${i ? '' : ' class="on"'}>${esc(c.label || i + 1)}</button>`).join('');
      modalEl.appendChild(pick);
      const mark = i => pick.querySelectorAll('button').forEach((b, j) => b.classList.toggle('on', j === i));
      pick.addEventListener('click', e => {
        const b = e.target.closest('button');
        if (!b || b.classList.contains('on')) return;
        const c = choices[+b.dataset.i];
        mark(+b.dataset.i);
        play(c.id, c.platform || 'youtube');
      });
      new MutationObserver(() => { if (!modalEl.classList.contains('open')) mark(0); }).observe(modalEl, { attributes: true, attributeFilter: ['class'] });
      // the years with the facts (also in the phone's copy of the hero, hence one listener for the page)
      document.addEventListener('click', e => {
        const b = e.target.closest('.film-links [data-film]');
        if (!b) return;
        const i = +b.dataset.film, c = choices[i];
        mark(i);
        play(c.id, c.platform || 'youtube');
      });
    }
    document.querySelectorAll('.spotify-load').forEach(b => b.addEventListener('click', () => {
      const f = Object.assign(document.createElement('iframe'), { src: b.dataset.src, allow: 'encrypted-media', title: 'Spotify player' });
      f.style.cssText = `width:100%;height:${b.classList.contains('sp-card') ? 152 : 352}px;border:0;border-radius:12px;display:block`;   // the card is the compact player's size
      b.replaceWith(f);
    }));

    /* data files: pretty-printed line by line, so the fields that are read and the entries that are used can be marked */
    document.querySelectorAll('.data-file').forEach(async box => {
      const pre = box.querySelector('.df-body');
      const fields = new Set(box.dataset.fields.split(',').filter(Boolean));
      const used = JSON.parse(box.dataset.used || '[]');
      let json;
      try { json = await (await fetch(box.dataset.src)).json(); } catch { box.remove(); return; }
      const lines = [];                                  // [html, used?]
      const val = (v, f) => v === null ? `<i class="z">null</i>`
        : typeof v === 'number' ? `<i class="n${f ? ' f' : ''}">${v}</i>`
        : typeof v === 'string' ? `<i class="s${f ? ' f' : ''}">${esc(JSON.stringify(v))}</i>` : esc(String(v));
      const isUsed = o => o && typeof o === 'object' && used.some(u => Object.entries(u).every(([k, x]) => o[k] === x));
      const walk = (v, ind, lead, comma, mark) => {
        const pad = '  '.repeat(ind);
        if (v && typeof v === 'object') {
          const arr = Array.isArray(v), ents = arr ? v.map(x => [null, x]) : Object.entries(v);
          const m = mark || (!arr && isUsed(v));
          lines.push([pad + lead + (arr ? '[' : '{'), m]);
          ents.forEach(([k, x], i) => {
            const key = k === null ? '' : `<i class="k${fields.has(k) ? ' f' : ''}">${esc(JSON.stringify(k))}</i>: `;
            const c = i < ents.length - 1 ? ',' : '';
            if (x && typeof x === 'object') walk(x, ind + 1, key, c, m);
            else lines.push(['  '.repeat(ind + 1) + key + val(x, fields.has(k)) + c, m]);
          });
          lines.push([pad + (arr ? ']' : '}') + comma, m]);
        } else lines.push([pad + lead + val(v) + comma, mark]);
      };
      walk(json, 0, '', '', false);
      pre.innerHTML = lines.map(([h, m], i) => {
        const a = m && !lines[i - 1]?.[1], z = m && !lines[i + 1]?.[1];
        return `<span class="l${m ? ' u' : ''}${a ? ' ua' : ''}${z ? ' uz' : ''}">${h || ' '}</span>`;
      }).join('');
    });

    /* videos only play while on screen */
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause()), { threshold: 0.2 });
    document.querySelectorAll('video[data-autoplay]').forEach(v => io.observe(v));

    /* mirror strips next to the first-column images */
    function buildEchoes() {
      document.querySelectorAll('.echo').forEach(e => e.remove());
      if (PHONE_LAYOUT()) return;
      document.querySelectorAll('section.split > .work').forEach(work => {
        const items = [...work.querySelectorAll('.media-card, .poster')];
        if (!items.length) return;
        const wr = work.getBoundingClientRect();
        const minX = Math.min(...items.map(c => c.getBoundingClientRect().left));
        items.filter(c => c.getBoundingClientRect().left - minX < 2).forEach(c => {
          const r = c.getBoundingClientRect();
          const src = c.querySelector('img, video');
          if (!src) return;
          // pictures shown uncropped sit on black bars — mirroring them would put the photo where the bars are
          if (getComputedStyle(src).objectFit === 'contain') return;
          const echo = document.createElement('div');
          echo.className = 'echo';
          const reach = innerWidth * 0.2;                         // how far it runs in under the paper
          // lives inside the card's own block, so it travels with it when that block is sticky
          const box = c.parentElement.matches('.gallery, .stack') ? c.parentElement : work;
          const br = box.getBoundingClientRect();
          const gap = r.left - wr.left;                           // from the work column's edge to the card
          Object.assign(echo.style, { top: (r.top - br.top) + 'px', height: r.height + 'px',
                                      left: (wr.left - br.left - reach) + 'px', width: (gap + reach) + 'px' });
          const m = src.tagName === 'VIDEO'
            ? Object.assign(document.createElement('video'), { src: src.getAttribute('src'), muted: true, loop: true, playsInline: true, autoplay: true })
            : Object.assign(document.createElement('img'), { src: src.getAttribute('src'), alt: '' });
          m.style.width = Math.max(r.width, gap + reach) + 'px';
          if (m.tagName === 'VIDEO') m.addEventListener('loadeddata', () => { m.currentTime = src.currentTime || 0; }, { once: true });
          echo.appendChild(m);
          box.prepend(echo);
        });
      });
    }
    let et; const rebuild = () => { clearTimeout(et); et = setTimeout(buildEchoes, 120); };
    addEventListener('load', buildEchoes);
    addEventListener('resize', rebuild);
    document.fonts && document.fonts.ready.then(rebuild);

    /* ── mobile: words of the section in view sit in the paper on top ── */
    const mTop = document.getElementById('m-top');
    // each section's words are cut into chunks (a paragraph, or a sub-heading with its paragraph);
    // each chunk takes over the top when its share of the section's work reaches the seam
    const triggers = [];                 // { el, pane, hero }
    const makePane = (html, cls = '') => {
      const pane = document.createElement('div');
      pane.className = 'pane ' + cls;
      pane.innerHTML = html;
      pane.querySelectorAll('.fade-in').forEach(n => n.classList.remove('fade-in'));
      mTop.appendChild(pane);
      return pane;
    };
    const heroEl = document.querySelector('.hero');
    triggers.push({ el: heroEl, pane: makePane(heroEl.querySelector(':scope > .words').innerHTML, 'hero-pane'), hero: true });
    document.querySelectorAll('section.split').forEach(sec => {
      const kids = [...sec.querySelector(':scope > .words .sticky').children];
      const head = kids.filter(k => k.matches('.eyebrow, h2'));
      // a process section: its heading as it comes in, then one chunk per step
      const proc = sec.matches('.process') && (allWork.find(w => w.process && (w.process.sec === sec.id)) || {}).process;
      if (proc) {
        const name = sec.querySelector('h2').textContent.trim();
        triggers.push({ el: sec.querySelector(':scope > .work'), pane: makePane(kids.filter(k => !k.matches('.psteps')).map(n => n.outerHTML).join('')) });
        window.ProcessStack.init(sec, proc.steps).forEach((mark, i) => triggers.push({ el: mark,
          pane: makePane(`<p class="eyebrow">${esc(name)} · ${i + 1} / ${proc.steps.length}</p><h3>${esc(proc.steps[i].name)}</h3><p>${esc(proc.steps[i].why)}</p>`, 'cont') }));
        return;
      }
      // long paragraphs are cut at sentence ends so every chunk fits the top (~5 lines)
      const MAX = 210;
      const rest = kids.filter(k => !k.matches('.eyebrow, h2')).flatMap(k => {
        if (!k.matches('p') || k.textContent.length <= MAX) return [k];
        const parts = [];
        (k.textContent.replace(/\s+/g, ' ').trim().match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g) || [k.textContent]).forEach(sn => {
          if (parts.length && (parts[parts.length - 1] + sn).length <= MAX) parts[parts.length - 1] += sn;
          else parts.push(sn);
        });
        return parts.map(t => Object.assign(document.createElement('p'), { textContent: t.trim() }));
      });
      const chunks = [];
      rest.forEach(k => {
        if (k.matches('h3') || !chunks.length || chunks[chunks.length - 1].closed) chunks.push({ nodes: [k], closed: !k.matches('h3') });
        else { chunks[chunks.length - 1].nodes.push(k); chunks[chunks.length - 1].closed = true; }
      });
      if (!chunks.length) chunks.push({ nodes: [] });
      const label = sec.querySelector('h2').innerHTML.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      const items = [...sec.querySelectorAll(':scope > .work .media-card, :scope > .work .poster')];   // text-only work (Learnings) stays one block
      const anchors = items.length ? items : [sec.querySelector(':scope > .work')];
      chunks.forEach((c, i) => {
        const top = i === 0 ? head.map(n => n.outerHTML).join('') : `<p class="eyebrow">${label}</p>`;
        const pane = makePane(top + c.nodes.map(n => n.outerHTML).join(''), i === 0 ? '' : 'cont');
        const from = Math.min(anchors.length - 1, Math.floor(i * anchors.length / chunks.length));
        const to = Math.max(from + 1, Math.floor((i + 1) * anchors.length / chunks.length));
        const group = anchors.slice(from, to);
        // mobile: one quiet heading where a section's work starts
        if (i === 0 && !sec.classList.contains('cont')) {
          const sep = document.createElement('div');
          sep.className = 'm-sep ink-text m-item m-head';   // sharp while its section is in focus
          sep.dataset.sec = sec.dataset.group || sec.id;
          sep.textContent = label;
          // always inside the work column (under the paper overlay); text-only work gets it as first child
          if (group[0].matches('.work')) group[0].prepend(sep); else group[0].before(sep);
        }
        group.forEach(g => { g.classList.add('m-item'); g.dataset.sec = sec.dataset.group || sec.id; });
        triggers.push({ el: group[0], pane, group });
      });
    });
    let activePane = null;
    function syncPane() {
      if (!PHONE_LAYOUT()) return;
      const line = innerHeight * 0.78;                          // as soon as the work comes into view from below
      let cur = triggers[0];
      triggers.forEach(t => { if (!t.hero && t.el.getBoundingClientRect().top < line) cur = t; });
      // the hero words leave early, before the rising seam starts cutting them
      if (cur.hero && scrollY > innerHeight * 0.22) cur = triggers[1];
      if (cur.pane !== activePane) {
        activePane?.classList.remove('on');
        activePane = cur.pane;
        // start the new chunk slightly below, then let it glide up into place
        activePane.classList.add('enter');
        void activePane.offsetWidth;
        activePane.classList.remove('enter');
        activePane.classList.add('on');
      }
    }
    /* continuous focus: sharp in the middle of the visible ink, blurring + darkening with distance */
    const focusItems = [...document.querySelectorAll('.m-item')];
    let focusQueued = false;
    function focusFlow() {
      focusQueued = false;
      if (!PHONE_LAYOUT()) { focusItems.forEach(el => { el.style.filter = el.style.opacity = el.style.transform = ''; }); return; }
      const top = field.edgeAt(innerWidth / 2);
      const mid = (top + innerHeight) / 2, half = (innerHeight - top) / 2;
      // 1) raw focus per piece of work: 0 = sharp … 1 = fully sunk back
      const raw = new Map(), best = {};
      focusItems.forEach(el => {
        if (el.classList.contains('m-head')) return;
        const r = el.getBoundingClientRect();
        const c = (r.top + r.bottom) / 2;
        // sharp band around the item's centre; tall blocks (Learnings) are sharp as soon as they cover the middle
        const d = Math.max(0, Math.abs(c - mid) - Math.max(r.height * 0.18, r.height / 2 - half * 0.35));
        let f = Math.min(1, d / (half * 0.55));
        f = f * f * (3 - 2 * f);                                  // smoothstep
        raw.set(el, f);
        const k = el.dataset.sec;
        best[k] = Math.min(best[k] ?? 1, f);
      });
      // 2) the section in focus holds together: its heading is as sharp as its sharpest piece,
      //    its other pieces only soften; other sections sink back fully
      const focusSec = Object.keys(best).reduce((a, k) => (best[k] < (best[a] ?? 1) ? k : a), null);
      const final = new Map(), sharpest = {};
      focusItems.forEach(el => {
        if (el.classList.contains('m-head')) return;
        const k = el.dataset.sec;
        const f = k === focusSec ? raw.get(el) * 0.28              // within the focused section: only a hint
                : Math.max(raw.get(el), best[k] ?? 1);
        final.set(el, f);
        sharpest[k] = Math.min(sharpest[k] ?? 1, f);
      });
      focusItems.forEach(el => {
        // a heading is never blurrier than the sharpest piece of its section
        const f = el.classList.contains('m-head') ? (sharpest[el.dataset.sec] ?? 1) : final.get(el);
        el.style.filter = f < 0.01 ? '' : `blur(${(f * 6).toFixed(2)}px) grayscale(${(f * 0.7).toFixed(2)}) brightness(${(1 - f * 0.3).toFixed(3)})`;
        el.style.opacity = (1 - f * 0.62).toFixed(3);
        el.style.transform = `scale(${(1 - f * 0.05).toFixed(4)})`;
      });
    }
    /* section headings span the full width of the work column */
    function fitHeads() {
      if (!PHONE_LAYOUT()) return;
      document.querySelectorAll('.m-sep').forEach(h => {
        const cs = getComputedStyle(h);
        const avail = h.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        const tf = h.style.transform;
        h.style.transform = 'none';                              // measure without the focus scaling
        h.style.fontSize = '100px';
        const rg = document.createRange(); rg.selectNodeContents(h);
        const w = rg.getBoundingClientRect().width;              // the text itself, not the box
        h.style.fontSize = Math.floor(100 * avail / w * 0.97) + 'px';   /* centred, so any rounding is split evenly */
        h.style.transform = tf;
      });
    }
    fitHeads();
    addEventListener('resize', fitHeads);
    document.fonts && document.fonts.ready.then(fitHeads);

    const queueFocus = () => { if (!focusQueued) { focusQueued = true; requestAnimationFrame(focusFlow); } };
    addEventListener('scroll', queueFocus, { passive: true });
    addEventListener('resize', queueFocus);
    (function keep() { queueFocus(); setTimeout(keep, 200); })();     // the seam drifts, keep focus in step

    addEventListener('scroll', syncPane, { passive: true });
    addEventListener('resize', syncPane);
    syncPane();

    /* lightbox over all media cards */
    const cards = [...document.querySelectorAll('.media-card:not([data-video-id])')];   // (the film stills play instead)
    const lb = document.getElementById('lightbox'), lbMedia = document.getElementById('lb-media');
    let cur = 0;
    function openLb(i) {
      cur = (i + cards.length) % cards.length;
      const c = cards[cur], src = c.querySelector('img, video');
      lbMedia.innerHTML = '';
      const el = src.tagName === 'VIDEO'
        ? Object.assign(document.createElement('video'), { src: src.getAttribute('src'), autoplay: true, loop: true, controls: true, playsInline: true })
        : Object.assign(document.createElement('img'), { src: src.getAttribute('src'), alt: src.alt });
      el.addEventListener(el.tagName === 'VIDEO' ? 'canplay' : 'load', () => el.classList.add('ready'), { once: true });
      if (el.complete) el.classList.add('ready');
      lbMedia.appendChild(el);
      document.getElementById('lb-title').textContent = c.dataset.title || '';
      document.getElementById('lb-sub').textContent = c.dataset.sub || '';
      document.getElementById('lb-desc').textContent = c.dataset.desc || '';      // what I did on this one
      lb.classList.toggle('has-desc', !!c.dataset.desc);                         // (the picture makes room for it)
      document.getElementById('lb-count').textContent = `${cur + 1} / ${cards.length}`;
      document.body.style.overflow = 'hidden';
      lb.classList.add('open');
    }
    function closeLb() { lb.classList.remove('open'); document.body.style.overflow = ''; setTimeout(() => lbMedia.innerHTML = '', 350); }
    // staticMedia (a page that explains a process, not an artwork): pictures stay still, no lightbox
    if (P.staticMedia) document.body.classList.add('static-media');
    else cards.forEach((c, i) => c.addEventListener('click', () => openLb(i)));
    document.getElementById('lb-prev').addEventListener('click', () => openLb(cur - 1));
    document.getElementById('lb-next').addEventListener('click', () => openLb(cur + 1));
    document.getElementById('lb-close').addEventListener('click', closeLb);
    lb.addEventListener('click', e => { if (e.target === lb || e.target.id === 'lb-stage') closeLb(); });
    addEventListener('keydown', e => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'ArrowLeft') openLb(cur - 1);
      if (e.key === 'ArrowRight') openLb(cur + 1);
      if (e.key === 'Escape') closeLb();
    });


})();
