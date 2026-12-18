// Mouse-wheel scrolling that glides out a little instead of jumping by a fixed step.
// The wheel only moves a target; the page eases toward it every frame.
// Left alone: touch, keyboard, scrollbar, trackpad pinch (ctrl), sideways wheels, anything inside its own
// scroll box (lightbox, menus), wheels another script already took (the CV zoom), and reduced motion.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const EASE = 9;                // how fast it catches up, per second (higher = shorter glide)
  const root = document.scrollingElement || document.documentElement;
  let target = null, raf = 0, last = 0, setTo = 0, pos = 0, stepped = -1;

  const maxY = () => root.scrollHeight - innerHeight;
  // a box of its own between the cursor and the page that can still scroll that way?
  function innerScroller(el, dy) {
    for (; el && el !== document.body && el !== root; el = el.parentElement) {
      if (!(el instanceof Element)) continue;
      const s = getComputedStyle(el);
      if (!/(auto|scroll)/.test(s.overflowY) || el.scrollHeight <= el.clientHeight + 1) continue;
      if (dy < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true;
    }
    return false;
  }

  function step(now) {
    raf = 0; stepped = now;
    // someone else moved the page (a link, scrollIntoView, the scrollbar): let them have it
    if (Math.abs(scrollY - setTo) > 3) { target = null; return; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    pos += (target - pos) * (1 - Math.exp(-EASE * dt));   // kept unrounded here; the browser rounds what it shows
    if (Math.abs(target - pos) < 0.5) pos = target;
    scrollTo({ top: pos, behavior: 'instant' });
    setTo = scrollY;
    if (pos === target) { target = null; return; }
    raf = requestAnimationFrame(step);
  }

  // a page with its own frame loop (the front page's field) calls this first thing in its frame, so the scroll is
  // already where it will be when it draws: otherwise it draws one frame behind the text and seems to stutter
  window.smoothScrollPump = now => { if (raf && stepped !== now) { cancelAnimationFrame(raf); step(now); } };

  addEventListener('wheel', e => {
    if (e.defaultPrevented || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (getComputedStyle(root).overflowY === 'hidden' || getComputedStyle(document.body).overflowY === 'hidden') return;
    const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
    if (innerScroller(e.target, dy)) return;
    e.preventDefault();
    target = Math.max(0, Math.min(maxY(), (target ?? scrollY) + dy));
    if (!raf) { last = performance.now(); setTo = pos = scrollY; raf = requestAnimationFrame(step); }
  }, { passive: false });
})();
