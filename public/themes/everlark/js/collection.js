/* Collection page: filters, chips, sort, density */
(function () {
  const D = window.NL_DATA, { qs, qsa, esc, money } = NL, I = NLIcons;
  const params = new URLSearchParams(location.search);
  const collKey = D.collections[params.get('c')] ? params.get('c') : 'all';
  const query = (params.get('q') || '').trim();

  const state = {
    category: new Set(), color: new Set(), size: new Set(), dept: new Set(),
    min: '', max: '', sort: 'featured'
  };

  const base = () => D.products.filter(p => (collKey === 'all' || p.collections.includes(collKey) || p.nav === collKey))
    .filter(p => !query || (p.title + ' ' + p.category + ' ' + p.desc).toLowerCase().includes(query.toLowerCase()));

  const DEPTS = { students: 'Students', doctors: 'Doctors & Physicians', nurses: 'Nurses', allied: 'Allied Health & Techs' };

  function matches(p, skip) {
    if (skip !== 'category' && state.category.size && !state.category.has(p.category)) return false;
    if (skip !== 'color' && state.color.size && !p.colors.some(c => state.color.has(c))) return false;
    if (skip !== 'size' && state.size.size && !p.sizes.some(s => state.size.has(s))) return false;
    if (skip !== 'dept' && state.dept.size && !p.dept.some(d => state.dept.has(d))) return false;
    if (state.min !== '' && p.price < +state.min) return false;
    if (state.max !== '' && p.price > +state.max) return false;
    return true;
  }

  function sorted(list) {
    const l = [...list];
    switch (state.sort) {
      case 'best': return l.sort((a, b) => b.added - a.added);
      case 'az': return l.sort((a, b) => a.title.localeCompare(b.title));
      case 'za': return l.sort((a, b) => b.title.localeCompare(a.title));
      case 'price-asc': return l.sort((a, b) => a.price - b.price);
      case 'price-desc': return l.sort((a, b) => b.price - a.price);
      case 'new': return l.sort((a, b) => (b.collections.includes('new') ? 1 : 0) - (a.collections.includes('new') ? 1 : 0));
      default: return l;
    }
  }

  const countFor = (facet, value) => base().filter(p => matches(p, facet)).filter(p => {
    if (facet === 'category') return p.category === value;
    if (facet === 'color') return p.colors.includes(value);
    if (facet === 'size') return p.sizes.includes(value);
    if (facet === 'dept') return p.dept.includes(value);
  }).length;

  function filtersHtml(prefix) {
    const cats = [...new Set(base().map(p => p.category))];
    const colors = [...new Set(base().flatMap(p => p.colors))];
    const sizes = D.APPAREL_SIZES.filter(s => base().some(p => p.sizes.includes(s)));
    const depts = Object.keys(DEPTS).filter(d => base().some(p => p.dept.includes(d)));
    const cb = (facet, value, label, count) => `<label class="check"><input type="checkbox" data-facet="${facet}" value="${esc(value)}" ${state[facet].has(value) ? 'checked' : ''}><span>${esc(label)}</span><span class="count">${count}</span></label>`;
    return `
      <details class="filter-group" open><summary>Category ${I.chevron}</summary><div class="filter-group__body">${cats.map(c => cb('category', c, c, countFor('category', c))).join('')}</div></details>
      <details class="filter-group" open><summary>Color ${I.chevron}</summary><div class="filter-group__body swatch-filter">${colors.map(c => `<label class="swatch-opt"><input type="checkbox" data-facet="color" value="${c}" ${state.color.has(c) ? 'checked' : ''} aria-label="${esc(D.COLORS[c].name)} (${countFor('color', c)})"><span class="dot" style="--sw:${D.COLORS[c].hex}"></span><span>${esc(D.COLORS[c].name)}</span></label>`).join('')}</div></details>
      <details class="filter-group" open><summary>Size ${I.chevron}</summary><div class="filter-group__body size-filter">${sizes.map(s => `<label><input type="checkbox" data-facet="size" value="${s}" ${state.size.has(s) ? 'checked' : ''}><span>${s}</span></label>`).join('')}</div></details>
      <details class="filter-group" open><summary>Shop by role ${I.chevron}</summary><div class="filter-group__body">${depts.map(d => cb('dept', d, DEPTS[d], countFor('dept', d))).join('')}</div></details>
      <details class="filter-group" open><summary>Price ${I.chevron}</summary><div class="filter-group__body price-row">
        <label class="visually-hidden" for="${prefix}-min">Minimum price</label><input class="input" id="${prefix}-min" type="number" min="0" placeholder="$ Min" data-price="min" value="${state.min}">
        <span aria-hidden="true">–</span>
        <label class="visually-hidden" for="${prefix}-max">Maximum price</label><input class="input" id="${prefix}-max" type="number" min="0" placeholder="$ Max" data-price="max" value="${state.max}">
      </div></details>`;
  }

  function chipsHtml() {
    const chips = [];
    const add = (facet, v, label) => chips.push(`<button class="chip" type="button" data-remove-facet="${facet}" data-value="${esc(v)}">${esc(label)} <span class="x" aria-hidden="true">✕</span><span class="visually-hidden">Remove filter</span></button>`);
    state.category.forEach(v => add('category', v, v));
    state.color.forEach(v => add('color', v, 'Color: ' + D.COLORS[v].name));
    state.size.forEach(v => add('size', v, 'Size: ' + v));
    state.dept.forEach(v => add('dept', v, DEPTS[v]));
    if (state.min !== '' || state.max !== '') add('price', '', `Price: ${state.min !== '' ? '$' + state.min : '$0'} – ${state.max !== '' ? '$' + state.max : 'any'}`);
    if (chips.length) chips.push(`<button class="chip chip--clear" type="button" data-clear-all>Clear all</button>`);
    return chips.join('');
  }

  function render(rebuildFilters = true) {
    const list = sorted(base().filter(p => matches(p)));
    const grid = qs('#coll-grid');
    let html = list.map(p => NLCards.card(p, { color: [...state.color].find(c => p.colors.includes(c)) })).join('');
    if (list.length >= 4) {
      // promo tile inside grid after 3rd product
      const promo = `<div class="promo-tile"><span class="deco" aria-hidden="true"></span><p class="eyebrow" style="color:var(--color-highlight)">Unit &amp; cohort orders</p><h3>Ordering for a whole unit or class?</h3><p>Use the size-run grid to enter quantities for every size and color in one go, then add a PO number in the cart.</p><a class="btn btn--light" href="product.html?id=scrubtop">Try the size-run grid</a></div>`;
      const parts = list.map(p => NLCards.card(p, { color: [...state.color].find(c => p.colors.includes(c)) }));
      parts.splice(4, 0, promo);
      html = parts.join('');
    }
    if (!list.length) html = `<div class="empty" style="grid-column:1/-1"><h3>No products match these filters</h3><p class="muted">Try removing a filter or clearing all.</p><button class="btn btn--primary" type="button" data-clear-all>Clear all filters</button></div>`;
    grid.innerHTML = html;
    qs('#result-count').textContent = `${list.length} product${list.length === 1 ? '' : 's'}`;
    qs('#applied-chips').innerHTML = chipsHtml();
    if (rebuildFilters) {
      qs('#filters-desktop').innerHTML = filtersHtml('d');
      qs('#filters-mobile').innerHTML = filtersHtml('m');
    }
    qs('#filter-apply').textContent = `Show ${list.length} result${list.length === 1 ? '' : 's'}`;
    NL.syncCounts();
  }

  document.addEventListener('DOMContentLoaded', () => {
    const c = D.collections[collKey];
    const title = query ? `Search results for “${query}”` : c.title;
    qs('#coll-title').textContent = title;
    qs('#bc-current').textContent = query ? 'Search' : c.title;
    qs('#coll-desc').textContent = query ? '' : c.desc;
    document.title = title + ' | ' + NL.brand().full;

    const scrubsFamily = ['scrubs', 'students', 'doctors', 'nurses', 'allied', 'scrub-tops', 'scrub-pants', 'scrub-sets', 'joggers', 'lab-coats', 'underscrubs', 'scrub-jackets', 'socks', 'footwear'];
    const subs = scrubsFamily.includes(collKey)
      ? [['scrubs', 'All scrubs'], ['scrub-tops', 'Scrub tops'], ['scrub-pants', 'Scrub pants'], ['scrub-sets', 'Scrub sets'], ['joggers', 'Jogger scrubs'], ['lab-coats', 'Lab coats'], ['underscrubs', 'Underscrubs'], ['scrub-jackets', 'Scrub jackets'], ['socks', 'Compression socks'], ['footwear', 'Clogs & footwear']]
      : [['all', 'All'], ['scrubs', 'Scrubs'], ['apparel', 'Apparel'], ['outerwear', 'Outerwear'], ['headwear', 'Headwear'], ['drinkware', 'Drinkware'], ['bags', 'Bags'], ['accessories', 'Badge reels & accessories'], ['kits', 'Onboarding kits']];
    // Role strip (Students / Doctors / Nurses / Allied) on scrubs-family collections
    if (scrubsFamily.includes(collKey)) {
      qs('#role-strip-wrap').hidden = false;
      qs('#role-strip').innerHTML = D.roles.map(r => `<a class="role-card ${r.key === collKey ? 'is-active' : ''}" href="collection.html?c=${r.key}" ${r.key === collKey ? 'aria-current="page"' : ''}>
        <img src="${r.img}" alt="" loading="lazy" decoding="async">
        <span class="role-card__copy"><strong>${esc(r.label)}</strong><small>${esc(r.sub)}</small></span>
      </a>`).join('');
    }

    qs('#subchips').innerHTML = subs.map(([k, l]) => `<a href="collection.html?c=${k}" ${k === collKey && !query ? 'aria-current="page"' : ''}>${l}</a>`).join('');

    qs('.filter-toggle').insertAdjacentHTML('afterbegin', I.filter + ' ');

    // density
    const isMobile = window.matchMedia('(max-width: 749px)').matches;
    const dens = qs('#density');
    const opts = isMobile ? [['1', I.grid1, 'One column'], ['2', I.grid2, 'Two columns']] : [['2', I.grid2, 'Two columns'], ['3', I.grid3, 'Three columns'], ['4', I.grid4, 'Four columns']];
    const saved = NL.store.get(isMobile ? 'ev_density_m' : 'ev_density_d', isMobile ? '2' : '4');
    dens.innerHTML = opts.map(([v, ic, l]) => `<button type="button" data-density-btn="${v}" aria-pressed="${v === saved}" aria-label="${l}">${ic}</button>`).join('');
    qs('#coll-grid').dataset.density = saved;
    dens.addEventListener('click', (e) => {
      const b = e.target.closest('[data-density-btn]'); if (!b) return;
      qsa('[data-density-btn]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      qs('#coll-grid').dataset.density = b.dataset.densityBtn;
      NL.store.set(isMobile ? 'ev_density_m' : 'ev_density_d', b.dataset.densityBtn);
    });

    render();
  });

  document.addEventListener('change', (e) => {
    const f = e.target.closest('[data-facet]');
    if (f) {
      const set = state[f.dataset.facet];
      f.checked ? set.add(f.value) : set.delete(f.value);
      // keep focus on same checkbox after rebuild
      const key = `${f.dataset.facet}|${f.value}`;
      const inMobile = !!f.closest('#filters-mobile');
      render();
      const again = qs(`${inMobile ? '#filters-mobile' : '#filters-desktop'} [data-facet="${f.dataset.facet}"][value="${CSS.escape(f.value)}"]`);
      again && again.focus();
      return;
    }
    const pr = e.target.closest('[data-price]');
    if (pr) { state[pr.dataset.price] = pr.value; render(); return; }
    if (e.target.id === 'sort') { state.sort = e.target.value; render(false); }
  });

  document.addEventListener('click', (e) => {
    const r = e.target.closest('[data-remove-facet]');
    if (r) {
      const facet = r.dataset.removeFacet;
      if (facet === 'price') { state.min = ''; state.max = ''; } else state[facet].delete(r.dataset.value);
      render();
      return;
    }
    if (e.target.closest('[data-clear-all]')) {
      ['category', 'color', 'size', 'dept'].forEach(k => state[k].clear());
      state.min = ''; state.max = '';
      render();
    }
  });
})();
