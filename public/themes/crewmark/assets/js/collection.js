/* Crewmark — collection page: client-side facets, search, sort, pagination, mobile filter drawer.
   Works from file:// (no fetch / modules). State lives in the URL hash (#type=Vest&color=orange&sort=new&page=2)
   so mega-menu links can pre-filter. Shopify: sections/main-collection-product-grid.liquid + facets.js
   (Storefront filtering via ?filter.p.m... params replaces this client-side pass). */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const grid = $('[data-grid]'); if (!grid) return;
  const cards = $$('.card', grid);
  const facets = $('[data-facets]'), inputs = $$('input[type=checkbox]', facets);
  const groups = [...new Set(inputs.map(i => i.name))];
  const q = $('[data-fq]'), sortSel = $('[data-sort]'), pager = $('[data-pager]'), info = $('[data-pager-info]');
  const empty = $('[data-empty]'), active = $('[data-active]'), countLabel = $('[data-count-label]');
  const per = +grid.dataset.pageSize || 6;
  let page = 1;
  const val = (c, k) => (c.dataset['f' + k.charAt(0).toUpperCase() + k.slice(1)] || '').split('|').filter(Boolean);

  /* ---- state <-> hash ---- */
  const readState = () => {
    const h = new URLSearchParams(location.hash.slice(1));
    const s = new URLSearchParams(location.search);
    inputs.forEach(i => (i.checked = h.getAll(i.name).some(v => v.split(',').includes(i.value))));
    q.value = h.get('q') || s.get('q') || '';
    sortSel.value = [...sortSel.options].some(o => o.value === h.get('sort')) ? h.get('sort') : 'featured';
    page = Math.max(1, parseInt(h.get('page') || '1', 10) || 1);
  };
  const writeState = () => {
    const h = new URLSearchParams();
    groups.forEach(g => { const v = inputs.filter(i => i.name === g && i.checked).map(i => i.value); if (v.length) h.set(g, v.join(',')); });
    if (q.value.trim()) h.set('q', q.value.trim());
    if (sortSel.value !== 'featured') h.set('sort', sortSel.value);
    if (page > 1) h.set('page', page);
    const str = h.toString();
    try { history.replaceState(null, '', location.pathname + location.search + (str ? '#' + str : '')); } catch (e) { /* some file:// contexts block it */ }
  };

  /* ---- filtering ---- */
  const selected = () => Object.fromEntries(groups.map(g => [g, inputs.filter(i => i.name === g && i.checked).map(i => i.value)]));
  const terms = () => q.value.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (c, sel, skip) => {
    const t = terms(); if (t.length && !t.every(w => c.dataset.search.includes(w))) return false;
    return groups.every(g => g === skip || !sel[g].length || val(c, g).some(v => sel[g].includes(v)));
  };
  const sorters = {
    featured: (a, b) => a.dataset.rank - b.dataset.rank,
    best: (a, b) => b.dataset.reviews - a.dataset.reviews,
    new: (a, b) => (b.dataset.new - a.dataset.new) || (a.dataset.rank - b.dataset.rank),
    'price-asc': (a, b) => a.dataset.price - b.dataset.price,
    'price-desc': (a, b) => b.dataset.price - a.dataset.price,
    rating: (a, b) => (b.dataset.rating - a.dataset.rating) || (b.dataset.reviews - a.dataset.reviews),
  };

  const render = (scroll) => {
    const sel = selected();
    const hits = cards.filter(c => matches(c, sel)).sort(sorters[sortSel.value] || sorters.featured);
    // facet counts (count if this option were added, respecting other groups)
    inputs.forEach(i => {
      const n = cards.filter(c => matches(c, sel, i.name) && val(c, i.name).includes(i.value)).length;
      const lab = i.closest('.opt'); const cnt = $('[data-count]', lab);
      if (cnt) cnt.textContent = n;
      lab.classList.toggle('is-zero', n === 0 && !i.checked);
    });
    $$('.facet', facets).forEach(f => { const n = $$('input:checked', f).length; const b = $('[data-sel]', f); b.hidden = !n; b.textContent = n; });
    const total = Object.values(sel).reduce((a, v) => a + v.length, 0);
    const st = $('[data-sel-total]'); if (st) { st.hidden = !total; st.textContent = total; }
    // switch card images to the filtered color
    if (sel.color && sel.color.length) cards.forEach(c => { const k = sel.color.find(v => val(c, 'color').includes(v)); const b = k && $(`.swatch[data-color="${k}"]`, c); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); });
    // pagination
    const pages = Math.max(1, Math.ceil(hits.length / per)); page = Math.min(page, pages);
    const from = (page - 1) * per, show = hits.slice(from, from + per);
    cards.forEach(c => (c.hidden = true));
    show.forEach(c => { c.hidden = false; grid.appendChild(c); });
    empty.hidden = hits.length > 0;
    countLabel.innerHTML = `<b>${hits.length}</b> ${hits.length === 1 ? 'product' : 'products'}`;
    $$('[data-count-total]').forEach(e => (e.textContent = hits.length));
    info.textContent = hits.length ? `Showing ${from + 1}\u2013${from + show.length} of ${hits.length}` : '';
    pager.innerHTML = '';
    if (pages > 1) {
      const btn = (label, p, opts = {}) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = label; if (opts.aria) b.setAttribute('aria-label', opts.aria); if (p === page && opts.num) b.setAttribute('aria-current', 'page'); b.disabled = !!opts.disabled; b.addEventListener('click', () => { page = p; update(true); }); pager.appendChild(b); };
      btn('<svg class="icon"><use href="#i-left"/></svg>', page - 1, { aria: 'Previous page', disabled: page === 1 });
      for (let p = 1; p <= pages; p++) btn(String(p), p, { num: true, aria: `Page ${p}` });
      btn('<svg class="icon"><use href="#i-right"/></svg>', page + 1, { aria: 'Next page', disabled: page === pages });
    }
    // active chips
    active.innerHTML = '';
    inputs.filter(i => i.checked).forEach(i => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'chip-x';
      b.innerHTML = `${i.dataset.label}<svg class="icon"><use href="#i-x"/></svg>`; b.setAttribute('aria-label', `Remove filter ${i.dataset.label}`);
      b.addEventListener('click', () => { i.checked = false; page = 1; update(); }); active.appendChild(b);
    });
    if (q.value.trim()) { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip-x'; b.innerHTML = `\u201c${q.value.trim().replace(/[<>&"]/g, '')}\u201d<svg class="icon"><use href="#i-x"/></svg>`; b.setAttribute('aria-label', 'Clear search'); b.addEventListener('click', () => { q.value = ''; update(); }); active.appendChild(b); }
    if (active.children.length > 1) { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip-x chip-x--clear'; b.textContent = 'Clear all'; b.addEventListener('click', clearAll); active.appendChild(b); }
    if (scroll) { const top = $('.coll').getBoundingClientRect().top + scrollY - 90; scrollTo({ top, behavior: 'smooth' }); }
  };
  const update = (scroll) => { render(scroll); writeState(); };
  const clearAll = () => { inputs.forEach(i => (i.checked = false)); q.value = ''; page = 1; update(); };

  inputs.forEach(i => i.addEventListener('change', () => { page = 1; update(); }));
  let tq; q.addEventListener('input', () => { clearTimeout(tq); tq = setTimeout(() => { page = 1; update(); }, 160); });
  sortSel.addEventListener('change', () => { page = 1; update(); });
  $$('[data-clear]').forEach(b => b.addEventListener('click', clearAll));
  addEventListener('hashchange', () => { readState(); render(); });

  /* ---- mobile filter drawer ---- */
  const openBtn = $('[data-facets-open]'), overlay = $('.f-overlay');
  const mq = matchMedia('(max-width:1023px)');
  const setDrawer = o => {
    facets.classList.toggle('is-open', o); overlay.classList.toggle('is-open', o);
    openBtn.setAttribute('aria-expanded', String(o)); document.body.style.overflow = o ? 'hidden' : '';
    if (mq.matches) { facets.setAttribute('role', 'dialog'); facets.setAttribute('aria-modal', String(o)); }
    if (o) setTimeout(() => $('[data-facets-close]', facets)?.focus(), 60); else openBtn.focus({ preventScroll: true });
  };
  openBtn.addEventListener('click', () => setDrawer(true));
  $$('[data-facets-close]').forEach(b => b.addEventListener('click', () => setDrawer(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && facets.classList.contains('is-open')) setDrawer(false); });
  mq.addEventListener?.('change', () => { if (!mq.matches && facets.classList.contains('is-open')) setDrawer(false); });

  readState(); render();
})();
