/* Quad preview only: client-side filtering / sorting of demo product grids (Shopify uses Storefront filtering). */
(function () {
  var $ = function (s, c) { return (c || document).querySelector(s); }, $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var grid = $('[data-grid]'); if (!grid) return;
  var form = $('[data-preview-filters]'), sort = $('[data-sort]'), countEl = $('[data-count]'), empty = $('[data-empty]'), act = $('[data-active-filters]');
  var cards = $$('[data-p]', grid), qInput = $('[data-search-q]'), summary = $('[data-search-summary]');
  var q = (new URLSearchParams(location.search).get('q') || '').trim().toLowerCase();
  if (qInput) qInput.value = q;
  var X = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  function state() {
    var s = { avail: [], type: [], size: [], color: [], min: '', max: '' };
    $$('input[data-f]', form).forEach(function (i) { var f = i.getAttribute('data-f'); if (i.type === 'checkbox') { if (i.checked) s[f].push(i.value); } else s[f] = i.value; });
    return s;
  }
  function apply() {
    var s = state(), n = 0, words = q ? q.split(/\s+/) : [];
    cards.forEach(function (c) {
      var d = c.dataset, p = parseFloat(d.price), ok = true;
      if (words.length) ok = words.every(function (w) { return d.search.indexOf(w.replace(/s$/, '')) > -1; });
      if (ok && s.avail.length) ok = s.avail.indexOf(d.available) > -1;
      if (ok && s.type.length) ok = s.type.indexOf(d.type) > -1;
      if (ok && s.color.length) ok = s.color.indexOf(d.color) > -1;
      if (ok && s.size.length) { var sz = d.sizes.split(' '); ok = s.size.some(function (x) { return sz.indexOf(x) > -1 || (x.indexOf(' ') > -1 && d.sizes.indexOf(x) > -1); }); }
      if (ok && s.min !== '') ok = p >= parseFloat(s.min);
      if (ok && s.max !== '') ok = p <= parseFloat(s.max);
      c.hidden = !ok; if (ok) n++;
    });
    var v = sort ? sort.value : 'manual', arr = cards.slice();
    var key = { 'title-ascending': function (a, b) { return a.dataset.title.localeCompare(b.dataset.title); }, 'title-descending': function (a, b) { return b.dataset.title.localeCompare(a.dataset.title); },
      'price-ascending': function (a, b) { return a.dataset.price - b.dataset.price; }, 'price-descending': function (a, b) { return b.dataset.price - a.dataset.price; },
      'best-selling': function (a, b) { return (b.dataset.best - a.dataset.best) || (a.dataset.idx - b.dataset.idx); }, 'created-descending': function (a, b) { return (b.dataset.new - a.dataset.new) || (b.dataset.idx - a.dataset.idx); } }[v] || function (a, b) { return a.dataset.idx - b.dataset.idx; };
    arr.sort(key).forEach(function (c) { grid.appendChild(c); });
    if (countEl) countEl.textContent = n;
    if (empty) empty.hidden = n > 0;
    if (summary) summary.textContent = q ? n + ' results for “' + q + '”' : 'Showing all ' + n + ' products';
    if (act) {
      var chips = [];
      ['avail', 'type', 'size', 'color'].forEach(function (f) { s[f].forEach(function (val) { chips.push('<button type="button" class="chip" data-rm="' + f + '|' + val + '">' + (f === 'avail' ? (val === 'true' ? 'In stock' : 'Out of stock') : val) + X + '</button>'); }); });
      if (s.min !== '' || s.max !== '') chips.push('<button type="button" class="chip" data-rm="price|">$' + (s.min || 0) + ' – $' + (s.max || '∞') + X + '</button>');
      if (chips.length) chips.push('<button type="button" class="link" data-clear-filters>Clear all</button>');
      act.innerHTML = chips.join('');
    }
  }
  if (form) { form.addEventListener('change', apply); form.addEventListener('input', function (e) { if (e.target.type === 'number') apply(); }); }
  if (sort) sort.addEventListener('change', apply);
  document.addEventListener('click', function (e) {
    var rm = e.target.closest('[data-rm]');
    if (rm) { var p = rm.getAttribute('data-rm').split('|'); if (p[0] === 'price') $$('input[type=number][data-f]', form).forEach(function (i) { i.value = ''; }); else $$('input[data-f="' + p[0] + '"]', form).forEach(function (i) { if (i.value === p[1]) i.checked = false; }); apply(); }
    if (e.target.closest('[data-clear-filters]')) { $$('input[data-f]', form).forEach(function (i) { if (i.type === 'checkbox') i.checked = false; else i.value = ''; }); apply(); }
  });
  apply();
})();
