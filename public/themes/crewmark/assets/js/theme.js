/* Crewmark Workwear — Theme 02 landing page interactions (vanilla JS, no deps).
   Each block maps to a section's JS in Shopify (assets/section-*.js). */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Brand config (swappable name / phone) ---- */
  const cfg = window.THEME_CONFIG || {};
  if (cfg.brandName) {
    $$('[data-brand]').forEach(el => (el.textContent = cfg.brandName));
    $$('[data-brand-sub]').forEach(el => (el.textContent = cfg.brandSub || ''));
    $$('[data-brand-label]').forEach(el => el.setAttribute('aria-label', `${cfg.brandName} ${cfg.brandSub || ''} home`.trim()));
    document.title = document.title.replace(/^Crewmark Workwear/, `${cfg.brandName} ${cfg.brandSub || ''}`.trim());
  }
  if (cfg.phone) {
    $$('[data-phone]').forEach(el => (el.textContent = cfg.phone));
    $$('[data-phone-link]').forEach(el => el.setAttribute('href', cfg.phoneHref));
  }

  /* ---- Sticky header state ---- */
  const header = $('#site-header');
  const onScroll = () => header.classList.toggle('is-stuck', window.scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---- Mega menus: click / hover (desktop), Esc closes, focus-out closes ---- */
  const megaBtns = $$('[data-mega]');
  const closeAll = except => megaBtns.forEach(b => { if (b !== except) { b.setAttribute('aria-expanded', 'false'); $('#' + b.getAttribute('aria-controls')).classList.remove('is-open'); } });
  const openMega = b => { closeAll(b); b.setAttribute('aria-expanded', 'true'); $('#' + b.getAttribute('aria-controls')).classList.add('is-open'); };
  megaBtns.forEach(b => {
    const panel = $('#' + b.getAttribute('aria-controls'));
    const item = b.parentElement; let t;
    b.addEventListener('click', () => (b.getAttribute('aria-expanded') === 'true' ? closeAll() : openMega(b)));
    item.addEventListener('mouseenter', () => { if (matchMedia('(hover:hover)').matches) { clearTimeout(t); openMega(b); } });
    item.addEventListener('mouseleave', () => { t = setTimeout(() => closeAll(), 160); });
    panel.addEventListener('focusout', e => { if (!item.contains(e.relatedTarget)) closeAll(); });
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const open = megaBtns.find(b => b.getAttribute('aria-expanded') === 'true');
    if (open) { closeAll(); open.focus(); }
  });

  /* ---- Mobile drawer with focus trap ---- */
  const drawer = $('#drawer'); const openBtn = $('[data-drawer-open]'); let lastFocus;
  const focusables = () => $$('a[href],button:not([disabled]),input', drawer).filter(el => !el.closest('[hidden]'));
  const openDrawer = () => { lastFocus = document.activeElement; drawer.classList.add('is-open'); drawer.setAttribute('aria-hidden', 'false'); openBtn.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; setTimeout(() => focusables()[0]?.focus(), 60); };
  const closeDrawer = () => { drawer.classList.remove('is-open'); drawer.setAttribute('aria-hidden', 'true'); openBtn.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; lastFocus?.focus(); };
  openBtn.addEventListener('click', openDrawer);
  $$('[data-drawer-close]', drawer).forEach(el => el.addEventListener('click', closeDrawer));
  $$('.drawer__nav a', drawer).forEach(a => a.addEventListener('click', () => { if (a.getAttribute('href').startsWith('#')) closeDrawer(); }));
  drawer.addEventListener('keydown', e => {
    if (e.key === 'Escape') return closeDrawer();
    if (e.key !== 'Tab') return;
    const f = focusables(); const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  $$('.drawer__acc').forEach(b => b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') === 'true';
    b.setAttribute('aria-expanded', String(!open)); $('#' + b.getAttribute('aria-controls')).hidden = open;
  }));

  /* ---- Mobile search toggle ---- */
  const st = $('[data-search-toggle]'), ms = $('#mobile-search');
  if (st && ms) st.addEventListener('click', () => { const o = ms.classList.toggle('is-open'); st.setAttribute('aria-expanded', String(o)); if (o) $('input', ms).focus(); });

  /* ---- Promo carousel (scroll-snap + dots + arrows + keyboard) ---- */
  const track = $('#promo-track');
  if (track) {
    const slides = $$('.slide', track), dotsWrap = $('[data-promo-dots]');
    const prev = $('[data-promo-prev]'), next = $('[data-promo-next]');
    let active = 0;
    const dots = slides.map((s, i) => {
      const d = document.createElement('button'); d.type = 'button'; d.className = 'dot';
      d.setAttribute('aria-label', `Show offer ${i + 1} of ${slides.length}`);
      d.addEventListener('click', () => go(i)); dotsWrap.appendChild(d); return d;
    });
    const go = (i, behavior = reduce ? 'auto' : 'smooth') => {
      i = Math.max(0, Math.min(slides.length - 1, i));
      const s = slides[i];
      track.scrollTo({ left: s.offsetLeft - (track.clientWidth - s.clientWidth) / 2, behavior });
    };
    const setActive = i => {
      active = i;
      slides.forEach((s, k) => { s.classList.toggle('is-active', k === i); s.setAttribute('aria-hidden', String(k !== i)); $$('a', s).forEach(a => (a.tabIndex = k === i ? 0 : -1)); });
      dots.forEach((d, k) => d.setAttribute('aria-current', String(k === i)));
      prev.disabled = i === 0; next.disabled = i === slides.length - 1;
    };
    const measure = () => {
      const c = track.scrollLeft + track.clientWidth / 2; let best = 0, bd = Infinity;
      slides.forEach((s, k) => { const d = Math.abs(s.offsetLeft + s.clientWidth / 2 - c); if (d < bd) { bd = d; best = k; } });
      if (best !== active || !slides[best].classList.contains('is-active')) setActive(best);
    };
    let raf; track.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(measure); }, { passive: true });
    prev.addEventListener('click', () => go(active - 1)); next.addEventListener('click', () => go(active + 1));
    track.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(active + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1); } });
    addEventListener('resize', () => go(active, 'auto'));
    const start = Math.min(1, slides.length - 1);   // start on slide 2 so both side peeks show (reference-style)
    setActive(start); requestAnimationFrame(() => go(start, 'auto'));
  }

  /* ---- Product swatches: swap variant image, alt, link, ANSI badge ---- */
  const initCard = card => {
    if (card._init) return; card._init = true;
    const img = $('[data-card-img]', card), links = $$('[data-card-link]', card), label = $('[data-color-name]', card), ansi = $('[data-ansi-badge]', card);
    const title = $('.card__title', card).textContent.trim();
    $$('.swatch', card).forEach(sw => {
      const pre = () => { if (!sw._pre) { sw._pre = new Image(); sw._pre.src = sw.dataset.img; } };
      sw.addEventListener('mouseenter', pre); sw.addEventListener('focus', pre);
      sw.addEventListener('click', () => {
        if (sw.getAttribute('aria-pressed') === 'true') return;
        $$('.swatch', card).forEach(s => s.setAttribute('aria-pressed', String(s === sw)));
        img.classList.add('is-swapping');
        const n = new Image(); n.onload = () => { img.src = sw.dataset.img; img.alt = `${title} in ${sw.dataset.name}`; img.classList.remove('is-swapping'); }; n.src = sw.dataset.img;
        label.textContent = sw.dataset.name;
        links.forEach(a => a.setAttribute('href', a.getAttribute('href').split('#')[0] + '#color=' + sw.dataset.color));   // relative + hash: works under file://
        if (ansi) ansi.textContent = sw.dataset.hivis === 'true' ? ansi.dataset.ansi : 'Non-ANSI color';
      });
    });
  };
  $$('.card').forEach(initCard);
  window.CrewmarkCards = { init: initCard };

  /* ---- Benefits accordion (one open at a time) ---- */
  $$('[data-accordion]').forEach(acc => {
    const rows = $$('.blist__row', acc);
    rows.forEach(r => r.addEventListener('click', () => {
      const open = r.getAttribute('aria-expanded') === 'true';
      rows.forEach(o => { o.setAttribute('aria-expanded', 'false'); $('#' + o.getAttribute('aria-controls')).hidden = true; });
      if (!open) { r.setAttribute('aria-expanded', 'true'); $('#' + r.getAttribute('aria-controls')).hidden = false; }
    }));
  });

  /* ---- Testimonials slider (transform track; arrows, dots, swipe, keys) ---- */
  const tt = $('#tst-track');
  if (tt) {
    const cards = $$('.tcard', tt), dw = $('[data-tst-dots]'); let i = 0;
    const dots = cards.map((c, k) => { const d = document.createElement('button'); d.type = 'button'; d.className = 'dot'; d.setAttribute('aria-label', `Show review ${k + 1} of ${cards.length}`); d.addEventListener('click', () => show(k)); dw.appendChild(d); return d; });
    const show = k => {
      i = (k + cards.length) % cards.length;
      tt.style.transform = `translateX(${-100 * i}%)`;
      cards.forEach((c, n) => c.setAttribute('aria-hidden', String(n !== i)));
      dots.forEach((d, n) => d.setAttribute('aria-current', String(n === i)));
    };
    $('[data-tst-prev]').addEventListener('click', () => show(i - 1));
    $('[data-tst-next]').addEventListener('click', () => show(i + 1));
    tt.parentElement.tabIndex = 0;
    tt.parentElement.setAttribute('aria-label', 'Reviews, use arrow keys to move');
    tt.parentElement.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(i + 1); if (e.key === 'ArrowLeft') show(i - 1); });
    let x0 = null;
    tt.addEventListener('touchstart', e => (x0 = e.touches[0].clientX), { passive: true });
    tt.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1)); x0 = null; });
    show(0);
  }

  /* ---- Newsletter (client-side demo only, nothing is sent) ---- */
  const nf = $('#newsletter');
  nf?.addEventListener('submit', e => {
    e.preventDefault();
    const inp = $('input', nf), msg = $('.news-form__msg', nf);
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(inp.value.trim());
    inp.setAttribute('aria-invalid', String(!ok));
    msg.className = 'news-form__msg ' + (ok ? 'is-ok' : 'is-error');
    msg.textContent = ok ? 'You\u2019re on the list. Watch your inbox for crew deals (demo, nothing sent).' : 'Please enter a valid work email address.';
    if (ok) inp.value = '';
  });

  /* ---- Sticky mobile CTA: visible after the hero, hidden over the final CTA/footer ---- */
  const mcta = $('#mcta'), hero = $('.hero'), cta = $('.cta');
  if (mcta && hero && cta && 'IntersectionObserver' in window) {
    let pastHero = false, nearEnd = false;
    const upd = () => { const v = pastHero && !nearEnd; mcta.classList.toggle('is-visible', v); mcta.setAttribute('aria-hidden', String(!v)); $$('a', mcta).forEach(a => (a.tabIndex = v ? 0 : -1)); };
    new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting && e.boundingClientRect.top < 0; upd(); }).observe(hero);
    new IntersectionObserver(([e]) => { nearEnd = e.isIntersecting || e.boundingClientRect.top < 0; upd(); }).observe(cta);
  }

  /* ---- Reveal on scroll ---- */
  const rev = $$('.reveal');
  if (reduce || !('IntersectionObserver' in window)) rev.forEach(el => el.classList.add('is-in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rev.forEach(el => io.observe(el));
  }
})();
