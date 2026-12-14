/* Scroll-reveal engine shared by every Medsy sub-page.
   Gated three ways before it hides anything: no IntersectionObserver, a reduce
   motion preference, or an early failure all leave the page fully visible. */
export function initReveal() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (!window.IntersectionObserver) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const seen = new WeakSet();
  const reveal = (el) => { el.setAttribute('data-rv', 'in'); io.unobserve(el); };
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      reveal(e.target);
    }
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.06 });

  const watch = (el) => { if (!seen.has(el)) { seen.add(el); io.observe(el); } };

  /* Watchdog for elements the observer can never report.

     An IntersectionObserver only computes intersections at rendering
     opportunities, so an element that crosses the ENTIRE viewport between two
     frames — a hard `scrollTo`, an in-page anchor jump, a phone flick, restored
     scroll position on reload — is never once intersecting and never fires. It
     then sits at opacity 0 permanently, because `threshold: 0.06` can no longer
     be met from above. Measured on Our Team after one jump to the bottom: both
     leadership cards and the whole "How we work" values row, invisible for the
     life of the page.

     Anything whose bottom edge is above the fold has already been scrolled past,
     so there is no entrance left to play — revealing it immediately is both free
     and the only correct answer for when the reader scrolls back up. Runs on
     scroll (passive) and on the same late passes as `scan`, so it costs nothing
     until something is actually stranded. */
  const sweepPassed = () => {
    const els = document.querySelectorAll('[data-rv]:not([data-rv="in"])');
    if (!els.length) return;
    const passed = [];
    for (let i = 0; i < els.length; i++) {
      const r = els[i].getBoundingClientRect();
      if (r.height > 0 && r.bottom <= 0) passed.push(els[i]);
    }
    /* Revealed WITHOUT the entrance: these are above the fold, so a 620ms fade
       would composite for nobody, and a reader scrolling back up could catch one
       half-faded. `data-rv="in"` is the settled state for this engine, so setting
       it and clearing the per-child stagger delay lands them fully visible at
       once. */
    for (let i = 0; i < passed.length; i++) {
      passed[i].style.transitionDelay = '0s';
      reveal(passed[i]);
    }
  };

  const scan = () => {
    /* Stagger groups first: their children must own a data-rv before the plain
       sweep runs, or the sweep would miss them and they would never reveal. */
    document.querySelectorAll('[data-rv-stagger]').forEach((g) => {
      Array.prototype.forEach.call(g.children, (c, i) => {
        if (!c.hasAttribute('data-rv')) c.setAttribute('data-rv', '');
        if (c.getAttribute('data-rv') !== 'in') c.style.transitionDelay = Math.min(i * 72, 430) + 'ms';
        watch(c);
      });
    });
    document.querySelectorAll('[data-rv]').forEach((el) => {
      if (el.getAttribute('data-rv') !== 'in') watch(el);
    });
  };

  document.documentElement.classList.add('rv');
  /* React mounts the page body across a few frames, so the first pass cannot see
     everything; the late passes pick up what arrived after it, without the cost of
     a MutationObserver watching the whole document for the session. Each pass runs
     the watchdog on the same tick \u2014 a pass that arrives after the reader has
     already scrolled (restored position, deep-linked anchor) would otherwise start
     watching elements that are stranded from birth. */
  const both = () => { scan(); sweepPassed(); };
  both();
  requestAnimationFrame(both);
  setTimeout(both, 260);
  setTimeout(both, 1200);
  window.addEventListener('scroll', sweepPassed, { passive: true });
  window.addEventListener('load', both, { once: true });
}

/* Sticky in-page table of contents used by the four policy pages. Highlights
   the clause currently under the header and keeps the rail scrolled to it. */
export function initToc(navSelector, sectionSelector) {
  if (typeof window === 'undefined' || !window.IntersectionObserver) return;
  const nav = document.querySelector(navSelector);
  const sections = Array.prototype.slice.call(document.querySelectorAll(sectionSelector));
  if (!nav || !sections.length) return;
  const links = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
  let current = '';
  const mark = (id) => {
    if (id === current) return;
    current = id;
    links.forEach((a) => {
      const on = a.getAttribute('href') === '#' + id;
      a.setAttribute('aria-current', on ? 'true' : 'false');
    });
  };
  /* A click is a statement of intent, and it must outrank the observer. The
     smooth scroll crosses several clauses on the way down and settles with the
     target only a few pixels inside the detection band, so the observer could
     land the highlight on a neighbour — the rail then disagreed with the link
     the user had just pressed. The clicked clause is marked immediately and
     held until the scroll settles, after which the observer resumes. */
  let held = 0;
  const io = new IntersectionObserver((entries) => {
    if (Date.now() < held) return;
    const vis = entries.filter((e) => e.isIntersecting).map((e) => e.target);
    if (!vis.length) return;
    /* Highest visible clause, not the last to fire, so scrolling up marks the
       section being entered rather than the one just left. */
    vis.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
    mark(vis[0].id);
  }, { rootMargin: '-110px 0px -62% 0px', threshold: 0 });
  links.forEach((a) => a.addEventListener('click', () => {
    held = Date.now() + 1100;
    mark(a.getAttribute('href').slice(1));
  }));
  sections.forEach((s) => io.observe(s));
  mark(sections[0].id);
}

/* Tactile depth for sub-page cards, the same physics the landing page uses:
   a card leans up to 4deg under the cursor, as if pressed where it is touched,
   and eases back over 380ms when the cursor leaves. Written to the `rotate`
   longhand so it composes with any hover lift on `transform`; the card's parent
   gets a perspective once so the lean reads as depth. Mouse only (a finger has
   no hover to lean toward), skipped under reduced motion, and wide panels stay
   flat. One delegated listener, so cards a re-render replaces keep working. */
export function initTilt(selector) {
  if (typeof window === 'undefined' || typeof document === 'undefined' || window.__mdTilt) return;
  const mm = window.matchMedia;
  if (!mm || mm('(prefers-reduced-motion: reduce)').matches || !mm('(pointer: fine)').matches) return;
  window.__mdTilt = true;
  const SEL = selector || '[data-tilt], .ab-card, .tm-card, .bg-topic';
  const TILT = 4;
  let cur = null;
  let raf = null;
  let last = null;
  const release = (el) => {
    const from = el._mdTilt;
    if (!from) { el.style.rotate = ''; return; }
    const t0 = performance.now();
    const step = (now) => {
      if (el === cur) return;
      const k = Math.min(1, (now - t0) / 380);
      const a = from.a * Math.pow(1 - k, 3);
      el.style.rotate = k < 1 && a > 0.02 ? from.x + ' ' + from.y + ' 0 ' + a.toFixed(2) + 'deg' : '';
      if (k < 1) requestAnimationFrame(step); else el._mdTilt = null;
    };
    requestAnimationFrame(step);
  };
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    last = e;
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = null;
      const el = last.target && last.target.closest ? last.target.closest(SEL) : null;
      if (cur && cur !== el) { const prev = cur; cur = null; release(prev); }
      if (!el) return;
      const b = el.getBoundingClientRect();
      if (b.width > 760 || b.width < 40) return;
      const cx = Math.max(-1, Math.min(1, ((last.clientX - b.left) / b.width) * 2 - 1));
      const cy = Math.max(-1, Math.min(1, ((last.clientY - b.top) / b.height) * 2 - 1));
      const mag = Math.min(1, Math.hypot(cx, cy));
      if (!el._mdPersp) {
        el._mdPersp = true;
        const p = el.parentElement;
        if (p && !p.style.perspective) p.style.perspective = '1100px';
      }
      const t = { x: (-cy).toFixed(3), y: cx.toFixed(3), a: TILT * mag };
      el._mdTilt = t;
      el.style.rotate = mag > 0.02 ? t.x + ' ' + t.y + ' 0 ' + t.a.toFixed(2) + 'deg' : '';
      cur = el;
    });
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => {
    if (cur) { const prev = cur; cur = null; release(prev); }
  }, { passive: true });
}
