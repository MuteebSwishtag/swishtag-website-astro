/* Wardline homepage interactions. Vanilla JS, written for this demo. */
(() => {
  'use strict';
  const D = window.WARDLINE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  const fmt = c => usd.format(c / 100);
  const ico = n => `<svg class="icon" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const img = k => D.img + k + '.webp';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const byId = id => D.products.find(p => p.id === id);
  const tierIndex = q => (q >= 100 ? 2 : q >= 25 ? 1 : 0);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- Toast ---------- */
  const toastEl = $('[data-toast]');
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.hidden = false;
    toastEl.style.animation = 'none'; void toastEl.offsetWidth; toastEl.style.animation = '';
    clearTimeout(toastTimer); toastTimer = setTimeout(() => (toastEl.hidden = true), 2800);
  }

  /* ---------- Announcement bar ---------- */
  (() => {
    const slides = $$('.announcement__slide'); let i = 0, paused = reduced.matches, timer;
    const pauseBtn = $('[data-ann-pause]');
    const go = n => {
      const prev = slides[i]; i = (n + slides.length) % slides.length;
      if (prev === slides[i]) return;
      prev.classList.remove('is-active'); prev.classList.add('is-leaving');
      setTimeout(() => prev.classList.remove('is-leaving'), 650);
      slides[i].classList.add('is-active');
    };
    const play = () => { clearInterval(timer); if (!paused) timer = setInterval(() => go(i + 1), 4500); };
    $('[data-ann-next]').addEventListener('click', () => { go(i + 1); play(); });
    $('[data-ann-prev]').addEventListener('click', () => { go(i - 1); play(); });
    const setPaused = v => { paused = v; pauseBtn.setAttribute('aria-pressed', v); pauseBtn.setAttribute('aria-label', v ? 'Play announcements' : 'Pause announcements'); pauseBtn.innerHTML = ico(v ? 'play' : 'pause'); play(); };
    pauseBtn.addEventListener('click', () => setPaused(!paused));
    const bar = $('[data-announcement]');
    bar.addEventListener('mouseenter', () => clearInterval(timer));
    bar.addEventListener('mouseleave', play);
    setPaused(paused);
  })();

  /* ---------- Header: transparent over hero, solid + sticky on scroll ---------- */
  const header = $('#site-header');
  let megaOpen = false, headerHover = false;
  function syncHeader() {
    const top = window.scrollY < 40;
    header.classList.toggle('is-stuck', !top);
    header.classList.toggle('is-transparent', top && !megaOpen && !headerHover && !document.body.classList.contains('is-locked'));
  }
  addEventListener('scroll', syncHeader, { passive: true });
  header.addEventListener('mouseenter', () => { headerHover = true; syncHeader(); });
  header.addEventListener('mouseleave', () => { headerHover = false; syncHeader(); });
  syncHeader();

  /* ---------- Mega menu ---------- */
  (() => {
    const item = $('.has-mega'), btn = $('.site-nav__link', item), panel = $('.mega', item);
    let t;
    const open = () => { clearTimeout(t); panel.hidden = false; requestAnimationFrame(() => panel.classList.add('is-open')); btn.setAttribute('aria-expanded', 'true'); megaOpen = true; syncHeader(); };
    const close = () => { panel.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); megaOpen = false; syncHeader(); t = setTimeout(() => (panel.hidden = true), 350); };
    const fine = matchMedia('(hover:hover) and (pointer:fine)');
    item.addEventListener('mouseenter', () => fine.matches && open());
    item.addEventListener('mouseleave', () => { if (fine.matches) t = setTimeout(close, 120); });
    btn.addEventListener('click', () => (btn.getAttribute('aria-expanded') === 'true' ? close() : open()));
    item.addEventListener('focusout', e => { if (!item.contains(e.relatedTarget)) close(); });
    panel.addEventListener('click', e => { if (e.target.closest('a')) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && megaOpen) { close(); btn.focus(); } });
  })();

  /* ---------- Drawers, search panel, modal ---------- */
  const overlay = $('[data-overlay]');
  let openEl = null, lastFocus = null;
  function openLayer(id) {
    closeLayer(true);
    const el = document.getElementById(id); if (!el) return;
    lastFocus = document.activeElement; openEl = el;
    overlay.hidden = false; requestAnimationFrame(() => overlay.classList.add('is-visible'));
    el.classList.add('is-open'); el.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked'); syncHeader();
    setTimeout(() => { const f = $('[data-search-input]', el) || $('button, a, input, select', el); (f || el).focus({ preventScroll: true }); }, 60);
    if (id === 'cart') renderCart();
    if (id === 'search') renderSearch('');
  }
  function closeLayer(silent) {
    if (!openEl) return;
    openEl.classList.remove('is-open'); openEl.setAttribute('aria-hidden', 'true');
    overlay.classList.remove('is-visible'); setTimeout(() => { if (!openEl) overlay.hidden = true; }, 400);
    document.body.classList.remove('is-locked'); openEl = null; syncHeader();
    if (!silent && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  overlay.addEventListener('click', () => closeLayer());
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && openEl && !document.querySelector('dialog[open]')) closeLayer();
    if (e.key === 'Tab' && openEl) {
      const f = $$('a[href], button:not([disabled]), input, select, textarea, [tabindex="0"]', openEl).filter(x => x.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  document.addEventListener('click', e => {
    const o = e.target.closest('[data-open]'); if (o) { e.preventDefault(); openLayer(o.dataset.open); return; }
    if (e.target.closest('[data-close]')) { e.preventDefault(); closeLayer(); return; }
    const go = e.target.closest('[data-close-go]'); if (go) { closeLayer(true); }
    if (openEl && openEl.id === 'mobile-nav' && e.target.closest('#mobile-nav a') && !e.target.closest('[data-qv]')) closeLayer(true);
  });
  $('#quick-view').addEventListener('click', e => { if (e.target.id === 'quick-view') closeLayer(); });

  /* ---------- Reveal on scroll ---------- */
  function observeReveals(root = document) {
    const els = $$('.reveal, .reveal-card, .reveal-zoom', root).filter(el => !el.dataset.watch);
    if (!('IntersectionObserver' in window) || reduced.matches) { els.forEach(el => el.classList.add('is-in')); return; }
    els.forEach(el => {
      el.dataset.watch = '1';
      const group = el.parentElement;
      if (group && (group.hasAttribute('data-reveal-group') || group.matches('[data-product-grid],[data-collection-rail]'))) {
        const idx = [...group.children].indexOf(el);
        el.style.setProperty('--rd', (idx % 6) * 0.09 + 's');
      }
      io.observe(el);
    });
  }
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }) : null;

  /* ---------- Hero entrance ---------- */
  const heroImg = $('.shoppable-hero__media img');
  const loaded = () => requestAnimationFrame(() => document.body.classList.add('is-loaded'));
  if (heroImg.complete) loaded(); else { heroImg.addEventListener('load', loaded); setTimeout(loaded, 1200); }

  /* ---------- Collection rail (featured collections) ---------- */
  const collections = [
    ['Scrub tops', 'scrub-tops', 'lt101_galaxy', 'lt101_galaxy_1'],
    ['Scrub pants', 'scrub-pants', 'lb410_navy', 'lb410_navy_1'],
    ['Scrub sets', 'scrub-sets', 'lt110_ceil', 'lt110_ceil_1'],
    ['Prints', 'scrub-prints', '384blc_billycat', '384blc_billycat_1'],
    ['Scrub jackets', 'scrub-jackets', 'lj709_navy', 'lj709_navy_3'],
    ['Lab coats', 'lab-coats', '82400_white', '82400_white_detail']
  ];
  const rail = $('[data-collection-rail]');
  rail.innerHTML = collections.map(([name, id, a, b]) => {
    const p = byId(id);
    return `<a class="collection-tile reveal-card" href="#uniforms" data-qv="${id}">
      <span class="collection-tile__img"><img src="${img(a)}" alt="${esc(name)}" loading="lazy" width="1000" height="1400"><img class="is-alt" src="${img(b)}" alt="" loading="lazy" width="1000" height="1400"></span>
      <span class="collection-tile__meta"><span><strong>${name}</strong><br><small>${p.colors.length} colors · from ${fmt(p.prices[2])}</small></span>${ico('arrow')}</span></a>`;
  }).join('');
  const prevB = $('[data-rail-prev]'), nextB = $('[data-rail-next]');
  const syncRail = () => { prevB.disabled = rail.scrollLeft <= 4; nextB.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4; };
  const step = dir => { const w = rail.children[1].offsetLeft - rail.children[0].offsetLeft; rail.scrollBy({ left: dir * w, behavior: reduced.matches ? 'auto' : 'smooth' }); };
  prevB.addEventListener('click', () => step(-1)); nextB.addEventListener('click', () => step(1));
  rail.addEventListener('scroll', syncRail, { passive: true }); addEventListener('resize', syncRail); syncRail();

  /* ---------- Product grid (featured collection) ---------- */
  const grid = $('[data-product-grid]');
  const badgeClass = b => (b === 'New' ? 'badge--new' : b === 'Bestseller' ? 'badge--best' : '');
  grid.innerHTML = D.products.map(p => {
    const [cn, , f, a] = p.colors[0];
    return `<article class="product-card reveal-card" data-card="${p.id}">
      <div class="product-card__media">
        <span class="badge ${badgeClass(p.badge)}">${p.badge}</span>
        <a href="#uniforms" data-qv="${p.id}" aria-label="Quick view ${esc(p.name)}" tabindex="-1">
          <img class="is-main" src="${img(f)}" alt="${esc(p.name)} in ${cn}" loading="lazy" width="1000" height="1400">
          <img class="is-alt" src="${img(a)}" alt="" loading="lazy" width="1000" height="1400">
        </a>
        <button type="button" class="quick-bar" data-qv="${p.id}">${ico('plus')}Quick view</button>
      </div>
      <div class="product-card__body">
        <div class="product-card__top"><span class="product-card__sku">${p.sku} · ${p.category}</span><span class="tier-chip">${p.colors.length} colors</span></div>
        <h3 class="product-card__title"><button type="button" data-qv="${p.id}">${esc(p.name)}</button></h3>
        <p class="price" style="margin:0"><strong>${fmt(p.prices[2])}</strong> <small>/ unit at 100+ · ${fmt(p.prices[0])} at 1–24</small></p>
        <div class="swatches" role="group" aria-label="${esc(p.name)} colors">${p.colors.map(([n, hex], j) => `<button type="button" class="swatch" style="--color:${hex}" data-swatch="${j}" aria-label="${n}" title="${n}" aria-pressed="${j === 0}"></button>`).join('')}<span class="swatch-name" data-swatch-name>${cn}</span></div>
      </div></article>`;
  }).join('');
  grid.addEventListener('click', e => {
    const sw = e.target.closest('[data-swatch]'); if (!sw) return;
    const card = sw.closest('[data-card]'), p = byId(card.dataset.card), j = +sw.dataset.swatch, [n, , f, a] = p.colors[j];
    const main = $('.is-main', card), alt = $('.is-alt', card);
    main.style.opacity = '.35';
    const pre = new Image(); pre.onload = pre.onerror = () => { main.src = img(f); main.alt = `${p.name} in ${n}`; alt.src = img(a); main.style.opacity = ''; }; pre.src = img(f);
    $$('[data-swatch]', card).forEach(b => b.setAttribute('aria-pressed', b === sw));
    $('[data-swatch-name]', card).textContent = n;
    $$('[data-qv]', card).forEach(b => (b.dataset.qvColor = j));
  });

  /* ---------- Quick view ---------- */
  const qvBox = $('[data-qv-box]');
  let qv = null;
  function openQuickView(id, color = 0) {
    const p = byId(id); if (!p) return;
    qv = { p, color: Math.min(color, p.colors.length - 1), view: 0 };
    renderQuickView(); openLayer('quick-view');
  }
  function qvQty() { return $$('[data-qv-size]', qvBox).reduce((s, i) => s + Math.max(0, +i.value || 0), 0); }
  function renderQuickView() {
    const { p, color } = qv, [cn, , f, a] = p.colors[color];
    const places = p.pants ? D.pantPlacements : D.topPlacements;
    qvBox.innerHTML = `<button type="button" class="icon-btn qv__close" data-close aria-label="Close quick view">${ico('x')}</button>
    <div class="qv">
      <div class="qv__thumbs">${[f, a].map((k, i) => `<button type="button" data-qv-thumb="${i}" aria-pressed="${i === qv.view}" aria-label="Photo ${i + 1}"><img src="${img(k)}" alt="" width="1000" height="1400"></button>`).join('')}</div>
      <div class="qv__main" data-qv-main title="Click to zoom"><img src="${img(qv.view ? a : f)}" alt="${esc(p.name)} in ${cn}" width="1000" height="1400"></div>
      <div class="qv__info">
        <p class="eyebrow" style="margin:0">${p.sku} · ${p.category}</p>
        <h2 id="qv-title">${esc(p.name)}</h2>
        <p class="qv__price" style="margin:0" data-qv-price>${fmt(p.prices[0])} <small>/ unit at 1–24 · from ${fmt(p.prices[2])} at 100+</small></p>
        <p style="margin:0;color:var(--slate)">${esc(p.blurb)}</p>
        <table class="tiers" aria-label="Volume pricing"><tbody>${p.prices.map((pr, i) => `<tr data-tier-row="${i}" class="${i === 0 ? 'is-current' : ''}"><th scope="row">${D.tiers[i]} units</th><td>${fmt(pr)}</td></tr>`).join('')}</tbody></table>
        <div><p class="qv__label">Color <span data-qv-color-name>${cn}</span></p>
          <div class="swatches" role="group" aria-label="Color">${p.colors.map(([n, hex], j) => `<button type="button" class="swatch" style="--color:${hex}" data-qv-swatch="${j}" aria-label="${n}" title="${n}" aria-pressed="${j === color}"></button>`).join('')}</div></div>
        <div><p class="qv__label">Quantity by size <button type="button" class="link-btn" data-size-chart>${ico('ruler')}Size chart &amp; fit</button></p>
          <div class="sizes">${D.sizes.map(s => `<label class="field">${s}<input data-qv-size="${s}" type="number" min="0" max="9999" inputmode="numeric" placeholder="0"></label>`).join('')}</div></div>
        <div class="fields" style="margin:0">
          <label class="field">Embroidery<select data-qv-dec>${D.decorations.map((d, i) => `<option value="${i}">${d.name}${d.fee ? ' (+' + fmt(d.fee) + ')' : ''}</option>`).join('')}</select></label>
          <label class="field">Placement<select data-qv-place>${places.map(x => `<option>${x}</option>`).join('')}</select></label>
        </div>
        <div class="qv__total"><span><span data-qv-units>0 garments</span><br><small class="muted" data-qv-tier>Tier 1–24</small></span><strong data-qv-total>$0.00</strong></div>
        <p class="stock">In stock · ships in 3–5 business days</p>
        <button type="button" class="btn btn--block" data-qv-add>Add to team quote ${ico('arrow')}</button>
        <div class="qv__acc">
          <details open><summary>Details ${ico('chev')}</summary><ul>${p.details.map(d => `<li>${esc(d)}</li>`).join('')}</ul></details>
          <details><summary>Fabric &amp; care ${ico('chev')}</summary><p>${esc(p.fabric)}</p></details>
          <details><summary>Decoration ${ico('chev')}</summary><p>Embroidery, screen print or DTF transfer. A digital proof is approved before production.</p></details>
        </div>
      </div>
    </div>`;
    updateQvTotal();
  }
  function updateQvTotal() {
    const { p } = qv, q = qvQty(), ti = tierIndex(q + quoteQty()), dec = D.decorations[+$('[data-qv-dec]', qvBox).value];
    $$('[data-tier-row]', qvBox).forEach(r => r.classList.toggle('is-current', +r.dataset.tierRow === ti));
    $('[data-qv-units]', qvBox).textContent = q + (q === 1 ? ' garment' : ' garments');
    $('[data-qv-tier]', qvBox).textContent = `Tier ${D.tiers[ti]} · ${fmt(p.prices[ti])} each`;
    $('[data-qv-total]', qvBox).textContent = fmt(q * (p.prices[ti] + dec.fee));
  }
  qvBox.addEventListener('click', e => {
    const c = e.target.closest('[data-qv-swatch]');
    if (c) {
      qv.color = +c.dataset.qvSwatch; const [n, , f, a] = qv.p.colors[qv.color];
      $$('[data-qv-swatch]', qvBox).forEach(b => b.setAttribute('aria-pressed', b === c));
      $('[data-qv-color-name]', qvBox).textContent = n;
      const thumbs = $$('[data-qv-thumb] img', qvBox); thumbs[0].src = img(f); thumbs[1].src = img(a);
      const m = $('[data-qv-main] img', qvBox); m.src = img(qv.view ? a : f); m.alt = `${qv.p.name} in ${n}`;
      return;
    }
    const t = e.target.closest('[data-qv-thumb]');
    if (t) {
      qv.view = +t.dataset.qvThumb; const [, , f, a] = qv.p.colors[qv.color];
      $$('[data-qv-thumb]', qvBox).forEach(b => b.setAttribute('aria-pressed', b === t));
      $('[data-qv-main] img', qvBox).src = img(qv.view ? a : f); return;
    }
    const main = e.target.closest('[data-qv-main]');
    if (main) {
      const r = main.getBoundingClientRect();
      $('img', main).style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
      main.classList.toggle('is-zoomed'); return;
    }
    if (e.target.closest('[data-size-chart]')) { openSizeChart(qv.p); return; }
    if (e.target.closest('[data-qv-add]')) {
      const qty = {}; $$('[data-qv-size]', qvBox).forEach(i => (qty[i.dataset.qvSize] = Math.max(0, +i.value || 0)));
      const n = Object.values(qty).reduce((s, x) => s + x, 0);
      Quote.add({ pid: qv.p.id, color: qv.color, qty, dec: +$('[data-qv-dec]', qvBox).value, place: $('[data-qv-place]', qvBox).value });
      toast(n ? `${n} × ${qv.p.name} added to your quote` : `${qv.p.name} added. Add size quantities in your quote.`);
      openLayer('cart');
    }
  });
  qvBox.addEventListener('input', updateQvTotal);
  qvBox.addEventListener('mousemove', e => {
    const main = e.target.closest('[data-qv-main].is-zoomed'); if (!main) return;
    const r = main.getBoundingClientRect();
    $('img', main).style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
  });

  /* Size chart dialog */
  const sizeDlg = $('#size-dialog');
  function openSizeChart(p) {
    const pants = p.pants, coat = p.id === 'lab-coats';
    const rows = pants ? [['24–26', '30'], ['27–29', '30'], ['30–32', '30.5'], ['33–35', '31'], ['36–38', '31'], ['39–41', '31.5']]
      : [['32–34', coat ? 34 : 26], ['35–37', coat ? 34.5 : 27], ['38–40', coat ? 35 : 28], ['41–43', coat ? 35.5 : 29], ['44–46', coat ? 36 : 30], ['47–49', coat ? 36.5 : 31]];
    $('[data-size-sub]', sizeDlg).textContent = `${p.name} · Measurements in inches`;
    $('[data-size-table]', sizeDlg).innerHTML = `<table><thead><tr><th>Size</th><th>${pants ? 'Waist' : 'Chest'}</th><th>${pants ? 'Inseam' : 'Body length'}</th></tr></thead><tbody>${rows.map(([a, b], i) => `<tr><th scope="row">${D.sizes[i]}</th><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table>`;
    if (sizeDlg.showModal) sizeDlg.showModal(); else sizeDlg.setAttribute('open', '');
  }
  sizeDlg.addEventListener('click', e => { if (e.target === sizeDlg) sizeDlg.close(); });
  sizeDlg.addEventListener('cancel', e => { e.stopPropagation(); });

  /* Global quick-view triggers */
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-qv]'); if (!t || t.closest('[data-qv-box]')) return;
    if (t.closest('.mega') || t.closest('.footer-main')) { /* still open quick view */ }
    e.preventDefault();
    openQuickView(t.dataset.qv, +(t.dataset.qvColor || 0));
  });

  /* ---------- Shoppable hero hotspots ---------- */
  (() => {
    const wrap = $('[data-hotspots]'), card = $('[data-hotspot-card]');
    let active = null;
    const close = () => { card.hidden = true; if (active) active.setAttribute('aria-expanded', 'false'); active = null; };
    $$('.hotspot', wrap).forEach(h => h.setAttribute('aria-expanded', 'false'));
    wrap.addEventListener('click', e => {
      const h = e.target.closest('.hotspot'); if (!h) return;
      e.stopPropagation();
      if (active === h) { close(); return; }
      close(); active = h; h.setAttribute('aria-expanded', 'true');
      const p = byId(h.dataset.hotspot), ci = +h.dataset.hsColor, [cn, , f] = p.colors[ci];
      card.innerHTML = `<img src="${img(f)}" alt="" width="1000" height="1400"><div><p class="eyebrow" style="margin:0 0 4px;font-size:10.5px">${p.category}</p><h3>${esc(p.name)}</h3><p>${cn} · from ${fmt(p.prices[2])}</p><button type="button" class="text-link" style="border:0;background:none;padding:0" data-qv="${p.id}" data-qv-color="${ci}">Quick view ${ico('arrow')}</button></div>`;
      card.hidden = false;
      const r = h.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
      let x = r.left - wr.left + 30, y = r.top - wr.top - 40;
      if (x + 300 > wr.width) x = r.left - wr.left - 320;
      card.style.left = Math.max(12, x) + 'px'; card.style.top = Math.max(110, y) + 'px';
    });
    document.addEventListener('click', e => { if (active && !e.target.closest('[data-hotspot-card]')) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && active) { const a = active; close(); a.focus(); } });
  })();

  /* ---------- Image hotspots: uniform details ---------- */
  (() => {
    const garments = [
      { id: 'scrub-sets', label: 'Scrub set', title: 'Built for the<br>whole shift.', desc: 'Explore the pockets, fit and finishing details your team uses every day. Tap a marker to learn more.',
        front: 'lt110_navy', back: 'lt110_navy_3',
        pins: { front: [['V-neck', 50, 30, 'A clean V-neck that sits flat under lanyards and stethoscopes.'], ['Chest pocket', 60, 41, 'Badge-ready chest pocket with pen slot.'], ['Cargo pocket', 33, 75, 'Deep cargo pocket on the pant for shears and tape.']], back: [['Back yoke', 51, 24, 'Seamed back yoke for shoulder mobility.'], ['Short sleeve', 72, 34, 'Set-in sleeves that stay put when you reach.']] } },
      { id: 'lab-coats', label: 'Lab coat', title: "Women's fitted<br>lab coat.", desc: 'A tailored, hip-length coat with princess seams and clean chest panels for embroidery.',
        front: '82400_white', back: '82400_white_detail',
        pins: { front: [['Notched lapel', 44, 30, 'Classic notched lapel that keeps its shape.'], ['Patch pockets', 56, 66, 'Two lower patch pockets plus a chest pocket.']], back: [['Princess seams', 52, 45, 'Shaped seams for a fitted, professional silhouette.'], ['Snap front', 40, 70, 'Quick-release snap front closure.']] } },
      { id: 'scrub-pants', label: 'Scrub pant', title: 'Relaxed fit,<br>real pockets.', desc: 'A straight-leg scrub pant with a comfort waist and a cargo pocket that actually holds your tools.',
        front: 'lb410_navy', back: 'lb410_navy_1',
        pins: { front: [['Comfort waist', 50, 12, 'Elastic back waist with internal drawcord.'], ['Cargo pocket', 66, 42, 'Cargo pocket with phone and pen slots.'], ['Straight leg', 38, 72, 'Relaxed straight leg with a clean hem.']], back: [['Pocket opening', 53, 40, 'Angled pocket opening for quick reach.']] } }
    ];
    const stage = $('[data-detail-stage]'), pins = $('[data-detail-pins]'), list = $('[data-detail-list]');
    let g = 0, view = 'front';
    $('[data-detail-garments]').innerHTML = garments.map((x, i) => `<button type="button" class="pill" data-g="${i}" aria-pressed="${i === 0}">${x.label}</button>`).join('');
    function closePop() { $$('.pin-pop', stage).forEach(p => p.remove()); $$('.pin', stage).forEach(p => p.setAttribute('aria-expanded', 'false')); $$('button', list).forEach(b => b.setAttribute('aria-pressed', 'false')); }
    function showPin(i) {
      closePop();
      const pin = $$('.pin', stage)[i], data = garments[g].pins[view][i]; if (!pin) return;
      pin.setAttribute('aria-expanded', 'true'); $$('button', list)[i].setAttribute('aria-pressed', 'true');
      const pop = document.createElement('div'); pop.className = 'pin-pop'; pop.innerHTML = `<strong>${data[0]}</strong>${data[3]}`;
      const x = data[1], y = data[2];
      pop.style.left = (x > 55 ? `calc(${x}% - 240px)` : `calc(${x}% + 26px)`); pop.style.top = `calc(${y}% - 20px)`;
      stage.appendChild(pop);
    }
    function render() {
      const x = garments[g];
      $('[data-layer=front]', stage).src = img(x.front); $('[data-layer=front]', stage).alt = `${x.label} front view`;
      $('[data-layer=back]', stage).src = img(x.back); $('[data-layer=back]', stage).alt = `${x.label} alternate view`;
      $$('.pin-pop', stage).forEach(p => p.remove());
      stage.dataset.view = view;
      const ps = x.pins[view];
      pins.innerHTML = ps.map(([l, px, py], i) => `<button type="button" class="pin" style="--x:${px}%;--y:${py}%;animation-delay:${i * 0.08}s" data-pin="${i}" aria-label="${l}" aria-expanded="false">${i + 1}</button>`).join('');
      list.innerHTML = ps.map(([l], i) => `<li><button type="button" data-pin="${i}" aria-pressed="false"><span>${i + 1}</span>${l}</button></li>`).join('');
      $('[data-detail-title]').innerHTML = x.title; $('[data-detail-desc]').textContent = x.desc;
      const link = $('[data-detail-link]'); link.dataset.qv = x.id; link.innerHTML = `Quick view ${x.label.toLowerCase()} ${ico('arrow')}`;
      $$('[data-detail-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.detailView === view));
    }
    document.querySelector('#details').addEventListener('click', e => {
      const gb = e.target.closest('[data-g]'); if (gb) { g = +gb.dataset.g; view = 'front'; $$('[data-g]').forEach(b => b.setAttribute('aria-pressed', b === gb)); render(); return; }
      const vb = e.target.closest('[data-detail-view]'); if (vb) { view = vb.dataset.detailView; render(); return; }
      const pb = e.target.closest('[data-pin]'); if (pb) { const i = +pb.dataset.pin; if (pb.getAttribute('aria-expanded') === 'true' || pb.getAttribute('aria-pressed') === 'true') closePop(); else showPin(i); return; }
      if (!e.target.closest('.pin-pop')) closePop();
    });
    render();
  })();

  /* ---------- Embroidery preview ---------- */
  (() => {
    const chest = $('[data-chest]'), stitch = $('[data-stitch]'), note = $('[data-chest-note]');
    const mark = '<span class="mark"><svg viewBox="0 0 24 24"><use href="#i-cross"/></svg></span>';
    const val = n => $(`input[name="${n}"]:checked`).value;
    function render() {
      const type = val('emb-type'), place = val('emb-place');
      stitch.classList.add('is-changing');
      setTimeout(() => {
        stitch.innerHTML = type === 'Staff name' ? 'A. MORGAN, RN<small>EMERGENCY DEPT.</small>'
          : type === 'Hospital logo' ? `${mark}NORTHFIELD<small>MEDICAL CENTER</small>` : `${mark}NORTHFIELD<small>A. MORGAN, RN</small>`;
        stitch.classList.remove('is-changing');
      }, reduced.matches ? 0 : 180);
      chest.dataset.place = place === 'Right chest' ? 'right' : 'left';
      note.textContent = place + ' preview';
    }
    $$('input[name="emb-type"], input[name="emb-place"]').forEach(i => i.addEventListener('change', render));
    render();
    $('[data-emb-add]').addEventListener('click', () => {
      const type = val('emb-type'), dec = D.decorations.findIndex(d => d.name === type);
      Quote.add({ pid: 'scrub-sets', color: 0, qty: {}, dec, place: val('emb-place') });
      $('[data-emb-status]').textContent = `${type} on the ${val('emb-place').toLowerCase()} added to a Navy scrub set line. Enter size quantities below.`;
      toast('Embroidery added to your quote');
      document.getElementById('quote').scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth' });
    });
  })();

  /* ---------- Testimonials ---------- */
  (() => {
    const sec = $('#testimonials'), items = $$('.testimonial', sec), dots = $('[data-testimonial-dots]');
    let i = 0, timer;
    dots.innerHTML = items.map((_, j) => `<button type="button" aria-label="Show testimonial ${j + 1}" aria-pressed="${j === 0}"></button>`).join('');
    const go = n => { items[i].classList.remove('is-active'); i = (n + items.length) % items.length; items[i].classList.add('is-active'); $$('button', dots).forEach((b, j) => b.setAttribute('aria-pressed', j === i)); };
    const play = () => { clearInterval(timer); if (!reduced.matches) timer = setInterval(() => go(i + 1), 7000); };
    dots.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { go($$('button', dots).indexOf(b)); play(); } });
    sec.addEventListener('mouseenter', () => { clearInterval(timer); sec.classList.add('is-paused'); });
    sec.addEventListener('mouseleave', () => { sec.classList.remove('is-paused'); play(); });
    sec.addEventListener('focusin', () => { clearInterval(timer); sec.classList.add('is-paused'); });
    if (reduced.matches) sec.classList.add('is-paused');
    play();
  })();

  /* ---------- FAQ deep links ---------- */
  document.addEventListener('click', e => { const t = e.target.closest('[data-open-faq]'); if (t) { const d = document.getElementById('faq-' + t.dataset.openFaq); if (d) d.open = true; } });

  /* ---------- Team order builder (quote) ---------- */
  let quoteReady = false;
  const Quote = (() => {
    const form = $('#order'), linesEl = $('[data-lines]'), contact = $('[data-contact]'), status = $('[data-status]');
    let lines = [], serial = 0, mode = 'bulk';
    const blankQty = () => Object.fromEntries(D.sizes.map(s => [s, 0]));
    const qtyOf = l => D.sizes.reduce((s, z) => s + (l.qty[z] || 0), 0);
    const total = () => lines.reduce((s, l) => s + qtyOf(l), 0);
    function lineHTML(l, idx) {
      const p = byId(l.pid), places = p.pants ? D.pantPlacements : D.topPlacements;
      if (!places.includes(l.place)) l.place = places[0];
      return `<fieldset class="quote-line" data-line="${l.id}"><legend>Item ${idx + 1}</legend>
        ${lines.length > 1 ? `<button type="button" class="remove-line" data-remove="${l.id}">${ico('x')} Remove</button>` : ''}
        <div class="fields"><label class="field">Garment<select data-f="pid">${D.products.map(x => `<option value="${x.id}" ${x.id === l.pid ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
        <label class="field">Color<select data-f="color">${p.colors.map(([n], i) => `<option value="${i}" ${i === l.color ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
        <div class="size-label">Quantity by size${mode === 'sample' ? ' <span class="muted">(samples: up to 2 per size)</span>' : ''}</div>
        <div class="sizes">${D.sizes.map(s => `<label class="field">${s}<input data-size="${s}" type="number" min="0" max="${mode === 'sample' ? 2 : 9999}" inputmode="numeric" placeholder="0" value="${l.qty[s] || ''}" aria-label="Item ${idx + 1}, ${s} quantity"></label>`).join('')}</div>
        <div class="fields" ${mode === 'sample' ? 'hidden' : ''}>
          <label class="field">Embroidery<select data-f="dec">${D.decorations.map((d, i) => `<option value="${i}" ${i === l.dec ? 'selected' : ''}>${d.name}${d.fee ? ' (+' + fmt(d.fee) + ')' : ''}</option>`).join('')}</select></label>
          <label class="field">Logo artwork<select data-f="art">${D.artwork.map(a => `<option ${a === l.art ? 'selected' : ''}>${a}</option>`).join('')}</select></label>
          <label class="field" ${l.dec ? '' : 'hidden'} data-place-field>Placement<select data-f="place">${places.map(x => `<option ${x === l.place ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
        </div>
        <div class="line-meta"><span data-line-units>0 garments</span><strong data-line-total>—</strong></div>
      </fieldset>`;
    }
    function render() { linesEl.innerHTML = lines.map(lineHTML).join(''); update(); }
    function unitFor(l, ti) { const p = byId(l.pid); return p.prices[mode === 'sample' ? 0 : ti]; }
    function update() {
      const q = total(), ti = tierIndex(q);
      let sub = 0, emb = 0;
      lines.forEach(l => {
        const n = qtyOf(l), u = unitFor(l, ti), fee = mode === 'sample' ? 0 : D.decorations[l.dec].fee;
        sub += n * u; emb += n * fee;
        const el = $(`[data-line="${l.id}"]`, linesEl);
        if (el) { $('[data-line-units]', el).textContent = `${n} ${n === 1 ? 'garment' : 'garments'} × ${fmt(u + fee)}`; $('[data-line-total]', el).textContent = n ? fmt(n * (u + fee)) : '—'; }
      });
      $('[data-empty]').hidden = q > 0;
      $('[data-qty]').textContent = q;
      $('[data-tier]').textContent = q ? (mode === 'sample' ? 'Sample pricing' : D.tiers[ti] + ' units') : '—';
      $('[data-emb]').textContent = q ? fmt(emb) : '—';
      $('[data-total]').textContent = q ? fmt(sub + emb) : '—';
      $('[data-tier-bar]').style.width = Math.min(100, (q / 100) * 100) + '%';
      $('[data-tier-hint]').textContent = mode === 'sample' ? 'Sample kits ship free to US addresses.' : q >= 100 ? 'Best price unlocked: 100+ tier applied.' : q >= 25 ? `Add ${100 - q} more garments for 100+ pricing.` : `Add ${25 - q} more garments to unlock 25–99 pricing.`;
      $('[data-summary-lines]').innerHTML = lines.filter(l => qtyOf(l) || l.added).map(l => {
        const p = byId(l.pid), n = qtyOf(l), sizes = D.sizes.filter(s => l.qty[s]).map(s => `${s} ${l.qty[s]}`).join(' · ');
        return `<div class="summary-item"><strong>${esc(p.name)}</strong><small>${p.colors[l.color][0]}${n ? ' · ' + n + ' × ' + fmt(unitFor(l, ti)) : ' · add size quantities'}</small>${sizes ? `<small>${sizes}</small>` : ''}${l.dec && mode !== 'sample' ? `<small>${D.decorations[l.dec].name} · ${l.place}</small>` : ''}</div>`;
      }).join('');
      if (quoteReady) syncCartCount();
      return { q, ti, sub: sub + emb };
    }
    function add({ pid, color = 0, qty = {}, dec = 0, place }) {
      const blank = lines.find(l => !qtyOf(l) && !l.added);
      const l = blank || { id: 'l' + ++serial };
      Object.assign(l, { pid, color, qty: { ...blankQty(), ...qty }, dec, art: dec ? 'Primary logo' : 'No logo', place: place || (byId(pid).pants ? D.pantPlacements[0] : D.topPlacements[0]), added: true });
      if (!blank) lines.push(l);
      render(); status.textContent = '';
      return l;
    }
    function remove(id) { if (lines.length === 1) { lines[0] = newLine(); } else lines = lines.filter(l => l.id !== id); render(); }
    function newLine() { return { id: 'l' + ++serial, pid: 'scrub-sets', color: 0, qty: blankQty(), dec: 0, art: 'No logo', place: 'Left chest', added: false }; }
    function setMode(m) {
      mode = m; $$('.modes [data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m));
      if (m === 'sample') lines.forEach(l => D.sizes.forEach(s => (l.qty[s] = Math.min(2, l.qty[s] || 0))));
      $('[data-mode-note]').textContent = m === 'sample' ? 'Request up to 2 samples per size and color. Embroidery is not applied to samples.' : 'Volume pricing applies to the total garments in your order.';
      submitLabel(); render();
    }
    function submitLabel() { $('[data-submit]').innerHTML = (contact.hidden ? 'Continue to contact details' : mode === 'sample' ? 'Submit sample request' : 'Submit quote request') + ' ' + ico('arrow'); }
    linesEl.addEventListener('input', e => {
      const el = e.target, line = lines.find(l => l.id === el.closest('[data-line]').dataset.line); if (!line) return;
      if (el.dataset.size) { let v = Math.max(0, Math.floor(+el.value || 0)); if (mode === 'sample') v = Math.min(2, v); line.qty[el.dataset.size] = v; if (+el.value !== v && el.value !== '') el.value = v; line.added = true; update(); }
    });
    linesEl.addEventListener('change', e => {
      const el = e.target, f = el.dataset.f; if (!f) return;
      const line = lines.find(l => l.id === el.closest('[data-line]').dataset.line);
      if (f === 'pid') { line.pid = el.value; line.color = 0; render(); $(`[data-line="${line.id}"] [data-f=pid]`).focus(); return; }
      if (f === 'color' || f === 'dec') line[f] = +el.value; else line[f] = el.value;
      if (f === 'dec') { const pf = $(`[data-line="${line.id}"] [data-place-field]`); pf.hidden = !line.dec; if (line.dec && line.art === 'No logo') { line.art = 'Primary logo'; $(`[data-line="${line.id}"] [data-f=art]`).value = 'Primary logo'; } }
      line.added = true; update();
    });
    linesEl.addEventListener('click', e => { const r = e.target.closest('[data-remove]'); if (r) { remove(r.dataset.remove); toast('Item removed'); $('[data-add-line]').focus(); } });
    $('[data-add-line]').addEventListener('click', () => { const l = newLine(); l.added = true; lines.push(l); render(); $(`[data-line="${l.id}"] select`).focus(); });
    document.addEventListener('click', e => { const m = e.target.closest('[data-mode]'); if (m) setMode(m.dataset.mode); });
    form.addEventListener('submit', e => {
      e.preventDefault(); status.className = 'form-status';
      const { q, sub } = update();
      if (!q) { status.textContent = 'Enter a quantity for at least one size.'; status.classList.add('is-err'); const i = $('[data-size]', linesEl); i && i.focus(); return; }
      if (contact.hidden) { contact.hidden = false; submitLabel(); $('[name=org]', form).focus(); return; }
      const org = $('[name=org]', form), email = $('[name=email]', form);
      org.setAttribute('aria-invalid', !org.value.trim()); email.setAttribute('aria-invalid', !email.checkValidity() || !email.value);
      if (!org.value.trim() || !email.value || !email.checkValidity()) { status.textContent = 'Add your organization and a valid work email.'; status.classList.add('is-err'); (!org.value.trim() ? org : email).focus(); return; }
      const ref = 'WL-' + String(Math.floor(1000 + Math.random() * 9000));
      status.textContent = `Demo only: ${mode === 'sample' ? 'sample request' : 'quote'} ${ref} prepared for ${org.value.trim()} · ${q} garments · ${fmt(sub)}. Nothing was sent.`;
      status.classList.add('is-ok'); toast(`${mode === 'sample' ? 'Sample request' : 'Quote'} ${ref} ready for review`);
    });
    lines.push(newLine()); render();
    return { add, update, remove, get lines() { return lines; }, qtyOf, total, unitFor, get mode() { return mode; } };
  })();
  quoteReady = true; Quote.update();
  function quoteQty() { return Quote.total(); }

  /* ---------- Cart drawer (team quote) ---------- */
  function syncCartCount() {
    const items = Quote.lines.filter(l => Quote.qtyOf(l) || l.added).length;
    $$('[data-cart-count]').forEach(c => { const was = c.textContent; c.textContent = items; c.hidden = !items; if (was !== String(items) && items) { c.classList.remove('is-bump'); void c.offsetWidth; c.classList.add('is-bump'); } });
    if (openEl && openEl.id === 'cart') renderCart();
  }
  function renderCart() {
    const body = $('[data-cart-body]'), ls = Quote.lines.filter(l => Quote.qtyOf(l) || l.added), q = Quote.total(), ti = tierIndex(q);
    $('[data-cart-heading-count]').textContent = ls.length ? `(${ls.length})` : '';
    if (!ls.length) { body.innerHTML = `<div class="cart-empty">${ico('bag')}<p>Your team quote is empty.</p><a class="btn btn--ghost" href="#uniforms" data-close-go>Shop uniforms</a></div>`; }
    else body.innerHTML = ls.map(l => {
      const p = byId(l.pid), [cn, , f] = p.colors[l.color], n = Quote.qtyOf(l), fee = Quote.mode === 'sample' ? 0 : D.decorations[l.dec].fee, u = Quote.unitFor(l, ti);
      const sizes = D.sizes.filter(s => l.qty[s]).map(s => `${s}×${l.qty[s]}`).join(' ');
      return `<div class="cart-item"><img src="${img(f)}" alt="" width="1000" height="1400"><div><strong>${esc(p.name)}</strong><small>${cn}${sizes ? ' · ' + sizes : ''}</small>${l.dec && Quote.mode !== 'sample' ? `<small>${D.decorations[l.dec].name} · ${l.place}</small>` : ''}<small>${n ? n + ' × ' + fmt(u + fee) : 'No sizes yet'}</small>
        <div class="cart-item__actions"><a href="#quote" data-close-go data-edit="${l.id}">Edit sizes</a><button type="button" data-cart-remove="${l.id}">Remove</button></div></div><div class="cart-item__price">${n ? fmt(n * (u + fee)) : '—'}</div></div>`;
    }).join('');
    $('[data-cart-qty]').textContent = q;
    $('[data-cart-total]').textContent = q ? $('[data-total]').textContent : '—';
  }
  $('[data-cart-body]').addEventListener('click', e => {
    const r = e.target.closest('[data-cart-remove]'); if (r) { Quote.remove(r.dataset.cartRemove); renderCart(); return; }
    const ed = e.target.closest('[data-edit]'); if (ed) setTimeout(() => { const el = $(`[data-line="${ed.dataset.edit}"] [data-size]`); el && el.focus({ preventScroll: true }); }, 500);
  });

  /* ---------- Predictive search ---------- */
  const input = $('[data-search-input]'), results = $('[data-search-results]');
  const pages = [['Team order builder', '#quote'], ['Custom embroidery', '#embroidery'], ['Request samples', '#quote'], ['Tax-exempt ordering', '#faq'], ['How team orders work', '#steps'], ['Ordering FAQ', '#faq']];
  const hl = (text, q) => { if (!q) return esc(text); const i = text.toLowerCase().indexOf(q); return i < 0 ? esc(text) : esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length)); };
  function renderSearch(raw) {
    const q = raw.trim().toLowerCase();
    const prods = D.products.map(p => {
      const ci = p.colors.findIndex(([n]) => q && n.toLowerCase().includes(q));
      const hit = !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || ci >= 0 || p.blurb.toLowerCase().includes(q);
      return hit ? { p, ci: Math.max(0, ci) } : null;
    }).filter(Boolean);
    const colors = [...new Set(D.products.flatMap(p => p.colors.map(c => c[0])))].filter(n => q && n.toLowerCase().includes(q)).slice(0, 5);
    const pg = pages.filter(([n]) => !q || n.toLowerCase().includes(q)).slice(0, 5);
    const sugg = q ? colors.map(c => `<li><button type="button" data-search-term="${c}">${hl(c, q)} scrubs</button></li>`).join('') : ['Ceil Blue', 'Lab coat', 'Scrub set', 'Jacket'].map(c => `<li><button type="button" data-search-term="${c}">${c}</button></li>`).join('');
    results.innerHTML = `<div class="search-cols"><div>
      <h3>${q ? 'Suggestions' : 'Popular searches'}</h3><ul>${sugg || '<li class="search-none">No color matches</li>'}</ul>
      <h3 style="margin-top:22px">Pages</h3><ul>${pg.map(([n, h]) => `<li><a href="${h}" data-close-go>${hl(n, q)}</a></li>`).join('') || '<li class="search-none">No pages</li>'}</ul></div>
      <div><h3>${q ? `Products (${prods.length})` : 'Trending products'}</h3>${prods.length ? `<div class="search-products">${prods.slice(0, 4).map(({ p, ci }) => `<button type="button" class="search-product" data-qv="${p.id}" data-qv-color="${ci}"><img src="${img(p.colors[ci][2])}" alt="" width="1000" height="1400"><strong>${hl(p.name, q)}</strong><small>${p.colors[ci][0]} · from ${fmt(p.prices[2])}</small></button>`).join('')}</div>` : `<p class="search-none">No products match “${esc(raw)}”. Try “navy” or “lab coat”.</p>`}</div></div>`;
  }
  let st; input.addEventListener('input', () => { clearTimeout(st); st = setTimeout(() => renderSearch(input.value), 120); });
  $('[data-search-form]').addEventListener('submit', e => { e.preventDefault(); const b = $('.search-product', results); if (b) b.click(); });
  results.addEventListener('click', e => { const t = e.target.closest('[data-search-term]'); if (t) { input.value = t.dataset.searchTerm; renderSearch(input.value); input.focus(); } });

  /* ---------- Newsletter ---------- */
  $('[data-newsletter]').addEventListener('submit', e => {
    e.preventDefault(); const i = $('input', e.currentTarget), s = $('[data-news-status]');
    s.textContent = i.value && i.checkValidity() ? 'Thanks! You’re on the list (demo, nothing was sent).' : 'Please enter a valid work email.';
  });

  observeReveals();
})();
