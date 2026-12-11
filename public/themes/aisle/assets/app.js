/* Aisle theme JS — no dependencies. Works in two modes:
   shopify: Ajax Cart API, predictive search, product .js endpoints, URL-driven filters.
   preview: static demo — localStorage cart and client-side filtering (window.MS_CATALOG). */
(function () {
  'use strict';
  var B = window.Aisle || {}; var STR = B.str || {}; var ROUTES = B.routes || {};
  var PREVIEW = B.mode === 'preview';
  var CAT = window.MS_CATALOG || {};
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var on = function (el, ev, fn, o) { if (el) el.addEventListener(ev, fn, o || false); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  function money(cents) {
    var fmt = B.moneyFormat || '${{amount}}'; var n = (parseInt(cents, 10) || 0) / 100;
    var two = n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return fmt.replace(/\{\{\s*(\w+)\s*\}\}/, function (m, k) {
      if (k === 'amount_no_decimals') return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      if (k === 'amount_with_comma_separator') return n.toFixed(2).replace('.', ',');
      return two;
    }).replace(/<[^>]*>/g, '');
  }
  function t(k, vars) { var s = STR[k] || ''; if (vars) Object.keys(vars).forEach(function (x) { s = s.replace('[' + x + ']', vars[x]); }); return s; }
  var toastTimer;
  function toast(msg, link) {
    var el = $('#toast'); if (!el) return;
    el.innerHTML = esc(msg) + (link ? ' <a href="' + esc(link.url) + '">' + esc(link.label) + '</a>' : '');
    el.classList.add('is-show'); clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-show'); }, 3200);
  }
  function abs(u) { try { return new URL(u, location.href).href; } catch (e) { return u; } }
  function swipe(el, left, right) {
    var x0 = null, y0 = null;
    on(el, 'touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    on(el, 'touchend', function (e) {
      if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { dx < 0 ? left() : right(); } x0 = null;
    }, { passive: true });
  }
  function inView(el, cb, opts) {
    if (!('IntersectionObserver' in window)) { cb(true); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { cb(e.isIntersecting, e); }); }, opts || { threshold: 0.15 });
    io.observe(el); return io;
  }
  function luminance(hex) {
    var m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((hex || '').trim()); if (!m) return 0;
    var h = m[1]; if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
    var r = parseInt(h.substr(0, 2), 16), g = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  }
  /* colour for a value name (quick view / compare): settings swatch map, then the name itself */
  var SWMAP = {};
  (B.swatchMap || '').split(/\r?\n/).forEach(function (l) { var i = l.indexOf(':'); if (i > 0) SWMAP[l.slice(0, i).trim().toLowerCase()] = l.slice(i + 1).trim(); });
  function swatchColor(name) { var k = String(name).toLowerCase().trim(); return SWMAP[k] || k.replace(/[^a-z]/g, ''); }

  /* ---------- overlays: drawers + modals ---------- */
  var openStack = [];
  function openLayer(el, opener) {
    if (!el) return; el.hidden = false; el.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('is-open'); }); });
    document.documentElement.classList.add('is-locked');
    openStack.push({ el: el, opener: opener || document.activeElement });
    var f = el.querySelector('[data-close].icon-btn, input, button, a[href]'); if (f) setTimeout(function () { f.focus({ preventScroll: true }); }, 60);
  }
  function closeLayer(el) {
    if (!el) { var top = openStack[openStack.length - 1]; if (!top) return; el = top.el; }
    el.classList.remove('is-open'); el.setAttribute('aria-hidden', 'true');
    var idx = -1; openStack.forEach(function (o, i) { if (o.el === el) idx = i; });
    var rec = idx > -1 ? openStack.splice(idx, 1)[0] : null;
    setTimeout(function () { if (!el.classList.contains('is-open')) el.hidden = true; }, 450);
    if (!openStack.length) document.documentElement.classList.remove('is-locked');
    if (rec && rec.opener && rec.opener.focus) rec.opener.focus({ preventScroll: true });
  }
  on(document, 'click', function (e) {
    var o = e.target.closest('[data-open]'); if (o) { e.preventDefault(); openLayer($(o.getAttribute('data-open')), o); return; }
    var c = e.target.closest('[data-close]'); if (c) { var layer = c.closest('.drawer, .modal'); if (layer) { e.preventDefault(); closeLayer(layer); } }
  });
  on(document, 'keydown', function (e) {
    if (e.key === 'Escape') {
      if (openStack.length) { closeLayer(); return; }
      var fl = $('.filters.is-open'); if (fl) { closeFilters(); return; }
      closeDept();
    }
    if (e.key === 'Tab' && openStack.length) {
      var el = openStack[openStack.length - 1].el; var f = $$('a[href], button:not([disabled]), input:not([type=hidden]):not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])', el).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return; var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  /* ---------- header ---------- */
  var hdr = $('[data-header]');
  function setHdrH() { if (hdr) document.documentElement.style.setProperty('--hdr-h', (hdr.getBoundingClientRect().height | 0) + 'px'); }
  if (hdr) {
    setHdrH(); on(window, 'resize', setHdrH);
    var stuck = false;
    on(window, 'scroll', function () { var s = window.scrollY > 60; if (s !== stuck) { stuck = s; hdr.classList.toggle('is-stuck', s); setTimeout(setHdrH, 50); } }, { passive: true });
  }
  /* mega menu: hover on desktop, click/tap toggle + keyboard */
  function closeMegas(except) { $$('.menu__item.has-mega.is-open').forEach(function (li) { if (li !== except) { li.classList.remove('is-open'); var a = $('a', li); if (a) a.setAttribute('aria-expanded', 'false'); } }); }
  $$('.menu__item.has-mega').forEach(function (li) {
    var a = li.firstElementChild; if (!a) return; a.setAttribute('aria-haspopup', 'true'); a.setAttribute('aria-expanded', 'false');
    on(li, 'mouseenter', function () { a.setAttribute('aria-expanded', 'true'); });
    on(li, 'mouseleave', function () { a.setAttribute('aria-expanded', 'false'); li.classList.remove('is-open'); });
    on(a, 'click', function (e) {
      if (!li.classList.contains('is-open') && !window.matchMedia('(hover: hover)').matches) { e.preventDefault(); closeMegas(li); li.classList.add('is-open'); a.setAttribute('aria-expanded', 'true'); }
    });
    on(a, 'keydown', function (e) { if (e.key === 'ArrowDown' || e.key === ' ') { e.preventDefault(); closeMegas(li); li.classList.add('is-open'); a.setAttribute('aria-expanded', 'true'); var f = $('.mega a', li); if (f) f.focus(); } });
  });
  on(document, 'click', function (e) { if (!e.target.closest('.menu__item.has-mega')) closeMegas(); });
  function closeDept() { closeMegas(); closeSearch(); }
  /* lobby directory: hover / focus a department to swap its pane */
  $$('[data-dir]').forEach(function (d) {
    var gos = $$('[data-dir-go]', d), panes = $$('[data-dir-pane]', d);
    function show(i) { gos.forEach(function (g, j) { g.classList.toggle('is-active', i === j); }); panes.forEach(function (p, j) { p.classList.toggle('is-active', i === j); }); }
    gos.forEach(function (g, i) {
      on(g, 'mouseenter', function () { show(i); }); on(g, 'focus', function () { show(i); });
      on(g, 'keydown', function (e) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); var n = gos[(i + (e.key === 'ArrowDown' ? 1 : -1) + gos.length) % gos.length]; n.focus(); } });
    });
  });
  /* inline search pill: widens on focus and shows the predictive dropdown */
  var sToggles = $$('[data-search-toggle]'), sPanel = $('[data-psearch]'), sOpener = null;
  function openSearch(opener) {
    if (!sPanel) return; closeMegas(); sPanel.classList.add('is-open');
    var i = $('[data-search-input]', sPanel); if (i && document.activeElement !== i) i.focus({ preventScroll: true });
  }
  function closeSearch() { if (!sPanel || !sPanel.classList.contains('is-open')) return; sPanel.classList.remove('is-open'); }
  if (sPanel) {
    var sIn = $('[data-search-input]', sPanel);
    on(sIn, 'focus', function () { openSearch(); });
    on(document, 'click', function (e) { if (!e.target.closest('[data-psearch]')) closeSearch(); });
    on(sPanel, 'focusout', function () { setTimeout(function () { if (!sPanel.contains(document.activeElement)) closeSearch(); }, 0); });
  }
  sToggles.forEach(function (t) { on(t, 'click', function (e) { e.preventDefault(); openSearch(t); }); });
  on(document, 'keydown', function (e) {
    if (e.key === '/' && !openStack.length && !/^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || '')) && !e.target.isContentEditable) { e.preventDefault(); openSearch(); }
    if (e.key === 'Escape' && sPanel && sPanel.classList.contains('is-open')) { closeSearch(); var x = $('[data-search-input]', sPanel); if (x) x.blur(); }
  });
  /* "More" dropdown: click / keyboard toggle */
  $$('[data-drop-toggle]').forEach(function (b) {
    var li = b.closest('.menu__item');
    on(b, 'click', function (e) { e.stopPropagation(); var o = !li.classList.contains('is-open'); li.classList.toggle('is-open', o); b.setAttribute('aria-expanded', String(o)); });
    on(li, 'mouseleave', function () { li.classList.remove('is-open'); b.setAttribute('aria-expanded', 'false'); });
    on(document, 'click', function (e) { if (!li.contains(e.target)) { li.classList.remove('is-open'); b.setAttribute('aria-expanded', 'false'); } });
  });
  /* quick order by SKU: "SKU or name x qty" per line */
  $$('[data-qo]').forEach(function (f) {
    var ta = $('[data-qo-lines]', f), out = $('[data-qo-out]', f);
    function parse() {
      return ta.value.split(/\n/).map(function (l) { l = l.trim(); if (!l) return null; var m = /^(.*?)[\s,;]*(?:[x×*]\s*)?(\d+)\s*$/i.exec(l); return m && m[1] ? { q: m[1].trim(), qty: parseInt(m[2], 10) } : { q: l, qty: 1 }; }).filter(Boolean);
    }
    function findPreview(q) {
      var ql = q.toLowerCase(), hit = null;
      Object.keys(CAT).forEach(function (k) { var p = CAT[k]; p.variants.forEach(function (v) { if (!hit && v.sku && v.sku.toLowerCase() === ql && v.available !== false) hit = { p: p, v: v }; }); });
      if (hit) return Promise.resolve(hit);
      var words = ql.split(/\s+/);
      Object.keys(CAT).forEach(function (k) { var p = CAT[k]; if (hit) return; var hay = (p.title + ' ' + (p.tags || []).join(' ')).toLowerCase(); var best = null, bs = -1;
        p.variants.forEach(function (v) { var vt = (hay + ' ' + v.title + ' ' + (v.sku || '')).toLowerCase(); var sc = words.filter(function (w) { return vt.indexOf(w) > -1; }).length; if (sc > bs && v.available !== false) { bs = sc; best = v; } });
        if (best && bs === words.length) hit = { p: p, v: best }; });
      return Promise.resolve(hit);
    }
    function findLive(q) {
      return fetch(ROUTES.predictive + '.json?q=' + encodeURIComponent(q) + '&resources[type]=product&resources[limit]=1&resources[options][fields]=title,variants.sku,variants.title,tag')
        .then(function (r) { return r.json(); }).then(function (d) { var p = d.resources && d.resources.results && d.resources.results.products && d.resources.results.products[0]; if (!p) return null;
          return fetch(p.url.split('?')[0] + '.js').then(function (r) { return r.json(); }).then(function (pj) { var ql = q.toLowerCase(), v = null;
            pj.variants.forEach(function (x) { if (!v && x.available && x.sku && x.sku.toLowerCase() === ql) v = x; });
            if (!v) pj.variants.forEach(function (x) { if (!v && x.available) v = x; }); return v ? { p: { title: pj.title }, v: v } : null; }); }).catch(function () { return null; });
    }
    on(f, 'submit', function (e) {
      e.preventDefault(); var lines = parse(); if (!lines.length) { ta.focus(); return; }
      var btn = $('button[type=submit]', f); btn.classList.add('is-loading');
      Promise.all(lines.map(function (l) { return (PREVIEW ? findPreview(l.q) : findLive(l.q)).then(function (h) { return { l: l, h: h }; }); })).then(function (res) {
        var ok = res.filter(function (r) { return r.h; }), miss = res.filter(function (r) { return !r.h; });
        out.innerHTML = res.map(function (r) { return '<p class="qo__line ' + (r.h ? 'is-ok' : 'is-miss') + '"><b>' + esc(r.l.qty) + ' ×</b> ' + esc(r.h ? r.h.p.title + (r.h.v.title && r.h.v.title !== 'Default Title' ? ' · ' + r.h.v.title : '') : r.l.q) + (r.h ? '' : ' — ' + esc(STR.qo_none || 'not found')) + '</p>'; }).join('');
        btn.classList.remove('is-loading');
        if (!ok.length) return;
        return Cart.addMany(ok.map(function (r) { return { id: r.h.v.id, quantity: r.l.qty }; })).then(function () { if (!miss.length) { ta.value = ''; closeSearch(); } });
      });
    });
  });
  /* ---------- predictive search ---------- */
  (function () {
    var wrap = $('[data-psearch]'); if (!wrap) return;
    var input = $('[data-search-input]', wrap), box = $('[data-search-results]', wrap), form = $('[data-search-form]', wrap), typeSel = $('[data-search-type]', wrap);
    var timer, focusIdx = -1;
    function render(products, colls, q) {
      if (!q) { box.hidden = true; input.setAttribute('aria-expanded', 'false'); return; }
      var h = '';
      if (colls && colls.length) h += '<p class="psearch__k">' + esc(STR.collections || '') + '</p><div class="psearch__colls">' + colls.slice(0, 4).map(function (c) { return '<a class="chip" href="' + esc(c.url) + '">' + esc(c.title) + '</a>'; }).join('') + '</div>';
      if (products.length) {
        h += '<p class="psearch__k">' + esc(STR.products || '') + '</p>' + products.slice(0, 6).map(function (p) {
          return '<a class="psearch__item" role="option" href="' + esc(p.url) + '"><img src="' + esc(p.image) + '" alt="" loading="lazy" width="52" height="52"><span><b>' + esc(p.title) + '</b><small>' + esc(p.type || '') + '</small></span><span class="psearch__price">' + esc(p.price) + '</span></a>';
        }).join('');
        h += '<a class="psearch__all" href="' + esc(searchUrl(q)) + '">' + esc(STR.view_all || 'View all') + ' →</a>';
      } else h += '<p class="psearch__none">' + esc(STR.no_results || '') + ' “' + esc(q) + '”</p>';
      box.innerHTML = h; box.hidden = false; input.setAttribute('aria-expanded', 'true'); focusIdx = -1;
    }
    function searchUrl(q) {
      var ty = typeSel && typeSel.value;
      if (PREVIEW) return 'search.html?q=' + encodeURIComponent(q) + (ty ? '&product_type=' + encodeURIComponent(ty) : '');
      return ROUTES.search + '?type=product&q=' + encodeURIComponent(ty ? q + ' product_type:"' + ty + '"' : q);
    }
    function previewSearch(q) {
      var ty = typeSel && typeSel.value; var ql = q.toLowerCase();
      var ps = Object.keys(CAT).map(function (k) { return CAT[k]; }).filter(function (p) {
        if (ty && p.type !== ty) return false;
        return (p.title + ' ' + p.type + ' ' + (p.tags || []).join(' ')).toLowerCase().indexOf(ql) > -1;
      }).map(function (p) { return { title: p.title, url: p.url, image: p.featured_image, type: p.type, price: money(p.price_min) }; });
      var cs = (window.MS_COLLS || []).filter(function (c) { return c.title.toLowerCase().indexOf(ql) > -1; });
      render(ps, cs, q);
    }
    function liveSearch(q) {
      fetch(ROUTES.predictive + '.json?q=' + encodeURIComponent(q) + '&resources[type]=product,collection&resources[limit]=6&resources[options][unavailable_products]=last')
        .then(function (r) { return r.json(); }).then(function (d) {
          var res = (d.resources && d.resources.results) || {}; var ty = typeSel && typeSel.value;
          var ps = (res.products || []).filter(function (p) { return !ty || p.type === ty; }).map(function (p) {
            return { title: p.title, url: p.url, image: p.featured_image && p.featured_image.url ? p.featured_image.url : p.image, type: p.type, price: p.price ? money(Math.round(parseFloat(p.price) * 100)) : '' };
          });
          render(ps, res.collections || [], q);
        }).catch(function () {});
    }
    on(input, 'input', function () {
      clearTimeout(timer); var q = input.value.trim();
      timer = setTimeout(function () { if (q.length < 2) return render([], [], ''); PREVIEW ? previewSearch(q) : liveSearch(q); }, 180);
    });
    on(input, 'keydown', function (e) {
      var items = $$('.psearch__item, .psearch__all', box); if (!items.length || box.hidden) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault(); focusIdx = (focusIdx + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
        items.forEach(function (x, i) { x.classList.toggle('is-focus', i === focusIdx); });
      } else if (e.key === 'Enter' && focusIdx > -1) { e.preventDefault(); location.href = items[focusIdx].href; }
    });
    on(document, 'click', function (e) { if (!e.target.closest('[data-psearch]') && !e.target.closest('[data-search-toggle]')) { box.hidden = true; input.setAttribute('aria-expanded', 'false'); } });
    $$('[data-search-pop]', wrap).forEach(function (c) { on(c, 'click', function (e) { e.preventDefault(); input.value = c.getAttribute('data-search-pop'); input.dispatchEvent(new Event('input')); input.focus(); }); });
    on(form, 'submit', function (e) { var q = input.value.trim(); e.preventDefault(); location.href = searchUrl(q); });
  })();

  /* ---------- cart (Ajax API or preview localStorage) ---------- */
  var Cart = {
    state: { items: [], item_count: 0, total_price: 0 },
    fromPreview: function () {
      var raw = store.get('ms_cart', []); var items = [], count = 0, total = 0;
      raw.forEach(function (r) {
        var p = CAT[r.handle]; if (!p) return; var v = null;
        p.variants.forEach(function (x) { if (String(x.id) === String(r.id)) v = x; }); if (!v) return;
        var line = { key: String(v.id), id: v.id, quantity: r.qty, handle: p.handle, url: p.url + '?variant=' + v.id, product_title: p.title, variant_title: v.title === 'Default Title' ? '' : v.title,
          image: (v.featured_image && v.featured_image.src) || p.featured_image, final_price: v.price, final_line_price: v.price * r.qty, original_line_price: (v.compare_at_price || v.price) * r.qty };
        items.push(line); count += r.qty; total += line.final_line_price;
      });
      return { items: items, item_count: count, total_price: total };
    },
    findHandle: function (id) { var h = null; Object.keys(CAT).forEach(function (k) { CAT[k].variants.forEach(function (v) { if (String(v.id) === String(id)) h = k; }); }); return h; },
    load: function () {
      if (PREVIEW) { Cart.state = Cart.fromPreview(); Cart.render(); return Promise.resolve(Cart.state); }
      return fetch(ROUTES.cart + '.js', { headers: { Accept: 'application/json' } }).then(function (r) { return r.json(); }).then(function (c) { Cart.state = c; Cart.render(); return c; });
    },
    add: function (id, qty, btn) {
      qty = Math.max(1, parseInt(qty, 10) || 1); if (btn) btn.classList.add('is-loading');
      var done = function () { if (btn) btn.classList.remove('is-loading'); Cart.afterAdd(); };
      if (PREVIEW) {
        var h = Cart.findHandle(id); if (!h) { done(); return Promise.resolve(); }
        var raw = store.get('ms_cart', []); var ex = raw.filter(function (r) { return String(r.id) === String(id); })[0];
        if (ex) ex.qty += qty; else raw.push({ id: id, handle: h, qty: qty });
        store.set('ms_cart', raw); return Cart.load().then(done);
      }
      return fetch(ROUTES.cart_add + '.js', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ items: [{ id: id, quantity: qty }] }) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw j; return j; }); })
        .then(function () { return Cart.load(); }).then(done)
        .catch(function (err) { if (btn) btn.classList.remove('is-loading'); toast((err && (err.description || err.message)) || STR.unavailable); });
    },
    addMany: function (items) {
      items = items.filter(function (i) { return i && i.id; }); if (!items.length) return Promise.resolve();
      if (PREVIEW) {
        var raw = store.get('ms_cart', []);
        items.forEach(function (it) { var h = Cart.findHandle(it.id); if (!h) return; var q = Math.max(1, parseInt(it.quantity, 10) || 1); var ex = raw.filter(function (r) { return String(r.id) === String(it.id); })[0]; if (ex) ex.qty += q; else raw.push({ id: it.id, handle: h, qty: q }); });
        store.set('ms_cart', raw); return Cart.load().then(function () { Cart.afterAdd(); });
      }
      return fetch(ROUTES.cart_add + '.js', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ items: items }) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw j; return j; }); })
        .then(function () { return Cart.load(); }).then(function () { Cart.afterAdd(); })
        .catch(function (err) { toast((err && (err.description || err.message)) || STR.unavailable); });
    },
    change: function (key, qty) {
      qty = Math.max(0, parseInt(qty, 10) || 0);
      if (PREVIEW) {
        var raw = store.get('ms_cart', []).map(function (r) { if (String(r.id) === String(key)) r.qty = qty; return r; }).filter(function (r) { return r.qty > 0; });
        store.set('ms_cart', raw); return Cart.load();
      }
      return fetch(ROUTES.cart_change + '.js', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ id: key, quantity: qty }) })
        .then(function (r) { return r.json(); }).then(function (c) { Cart.state = c; Cart.render(); });
    },
    afterAdd: function () {
      if (B.cartType === 'page') { location.href = ROUTES.cart; return; }
      var qv = $('#quick-view'); if (qv && !qv.hidden) closeLayer(qv);
      if (B.cartType === 'notification') { toast(STR.added, { url: ROUTES.cart, label: STR.view_cart || '' }); return; }
      var d = $('#cart-drawer'); if (d && d.hidden) openLayer(d); else toast(STR.added);
    },
    lineHTML: function (l) {
      return '<div class="line" data-line="' + esc(l.key) + '"><a class="line__img" href="' + esc(l.url) + '">' + (l.image ? '<img src="' + esc(l.image) + '" alt="" width="120" height="120" loading="lazy">' : '') + '</a>' +
        '<div class="line__info"><a class="line__t" href="' + esc(l.url) + '">' + esc(l.product_title) + '</a>' + (l.variant_title ? '<span class="muted">' + esc(l.variant_title) + '</span>' : '') +
        '<span class="muted">' + money(l.final_price) + '</span><div class="line__ctrl"><div class="qty qty--sm"><button type="button" data-line-step="-1" aria-label="−"><svg class="ico ico--xs" viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button><input type="number" min="0" value="' + l.quantity + '" aria-label="' + esc(STR.qty || 'Quantity') + '" data-line-qty><button type="button" data-line-step="1" aria-label="+"><svg class="ico ico--xs" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button></div>' +
        '<button type="button" class="line__rm" data-line-rm>' + esc(STR.remove) + '</button></div></div><div class="line__price">' + money(l.final_line_price) + (l.original_line_price > l.final_line_price ? '<br><s class="muted">' + money(l.original_line_price) + '</s>' : '') + '</div></div>';
    },
    render: function () {
      var c = Cart.state;
      $$('[data-cart-count]').forEach(function (el) { el.textContent = c.item_count; el.toggleAttribute('data-zero', !c.item_count); });
      $$('[data-cart-subtotal]').forEach(function (el) { el.textContent = money(c.total_price); });
      $$('[data-ship-bar]').forEach(function (bar) {
        var th = parseInt(bar.getAttribute('data-threshold'), 10) || 0; var left = Math.max(0, th - c.total_price);
        $('[data-ship-text]', bar).textContent = left > 0 ? t('free_ship_left', { amount: money(left) }) : t('free_ship_done');
        $('.ship-bar__fill', bar).style.width = Math.min(100, th ? c.total_price / th * 100 : 100) + '%';
      });
      var body = $('[data-cart-body]'), foot = $('[data-cart-foot]');
      if (body) {
        body.innerHTML = c.items.length ? c.items.map(Cart.lineHTML).join('') : '<div class="empty-state"><svg class="ico" viewBox="0 0 24 24"><path d="M5 8h14l-1.2 11.1a2 2 0 0 1-2 1.9H8.2a2 2 0 0 1-2-1.9z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg><p class="h4">' + esc(STR.empty) + '</p><a class="btn" href="' + esc(ROUTES.all || ROUTES.root) + '">' + esc(STR.start || '') + '</a></div>';
        if (foot) foot.hidden = !c.items.length;
      }
      var page = $('[data-cart-page]');
      if (page && (PREVIEW || c.items.length)) {
        var lines = $('[data-cart-lines]', page), sum = $('[data-cart-summary]', page);
        if (c.items.length) { lines.innerHTML = c.items.map(Cart.lineHTML).join(''); if (sum) sum.hidden = false; }
        else if (PREVIEW) { if (sum) sum.hidden = true; }
      }
    }
  };
  on(document, 'click', function (e) {
    var st = e.target.closest('[data-line-step]'); var ln = e.target.closest('[data-line]');
    if (st && ln) { var i = $('[data-line-qty]', ln); Cart.change(ln.getAttribute('data-line'), (parseInt(i.value, 10) || 0) + parseInt(st.getAttribute('data-line-step'), 10)); return; }
    if (e.target.closest('[data-line-rm]') && ln) { Cart.change(ln.getAttribute('data-line'), 0); return; }
    var qa = e.target.closest('[data-quick-add]'); if (qa) { e.preventDefault(); Cart.add(qa.getAttribute('data-quick-add'), 1, qa); return; }
    var co = e.target.closest('[data-cart-open]'); if (co && B.cartType !== 'page') { e.preventDefault(); openLayer($('#cart-drawer'), co); }
  });
  on(document, 'change', function (e) { var i = e.target.closest('[data-line-qty]'); if (i) Cart.change(i.closest('[data-line]').getAttribute('data-line'), i.value); });
  on(document, 'submit', function (e) {
    var f = e.target; if (!PREVIEW) return;
    if (f.querySelector('[name=checkout]') || (e.submitter && e.submitter.name === 'checkout')) { e.preventDefault(); toast('Preview only: checkout opens on your live Shopify store.'); }
    else if (f.getAttribute('data-form-type') === 'contact' || f.getAttribute('data-form-type') === 'customer') { e.preventDefault(); toast('Preview only: this form submits on your live Shopify store.'); f.reset && f.reset(); }
  });
  /* ---------- products: variant logic shared by PDP + quick view ---------- */
  function getProduct(handle) {
    if (PREVIEW || CAT[handle]) return Promise.resolve(CAT[handle]);
    return fetch((window.Shopify && Shopify.routes ? Shopify.routes.root : '/') + 'products/' + handle + '.js').then(function (r) { return r.json(); }).then(function (p) {
      p.featured_image = p.featured_image && p.featured_image.indexOf('//') === 0 ? 'https:' + p.featured_image : p.featured_image; return p;
    });
  }
  function findVariant(p, sel) { return p.variants.filter(function (v) { return sel.every(function (val, i) { return val == null || v.options[i] === val; }); })[0]; }
  function vImg(v) { return v && v.featured_image ? (typeof v.featured_image === 'string' ? v.featured_image : v.featured_image.src) : null; }
  function markAvailability(root, p, sel) {
    $$('.opt', root).forEach(function (fs, oi) {
      $$('.opt__in', fs).forEach(function (inp) {
        var test = sel.slice(); test[oi] = inp.value;
        var ok = p.variants.some(function (v) { return v.available && test.every(function (x, i) { return x == null || v.options[i] === x; }); });
        inp.classList.toggle('is-unavailable', !ok);
      });
    });
  }
  function stockText(v) {
    if (!v || !v.available) return { t: STR.out_stock, c: 'stock--out' };
    if (v.inventory_management && v.inventory_quantity > 0 && v.inventory_quantity < 10) return { t: STR.low_stock, c: 'stock--low' };
    return { t: STR.in_stock, c: '' };
  }
  function bindPicker(root, p, onVariant) {
    function selected() { return $$('.opt', root).map(function (fs) { var c = $('.opt__in:checked', fs); return c ? c.value : null; }); }
    function update() {
      var sel = selected(); var v = findVariant(p, sel);
      $$('.opt', root).forEach(function (fs, i) { var lv = $('[data-opt-value]', fs); if (lv) lv.textContent = sel[i] || ''; });
      markAvailability(root, p, sel); onVariant(v, sel);
    }
    on(root, 'change', function (e) { if (e.target.classList.contains('opt__in')) update(); });
    markAvailability(root, p, selected());
    return update;
  }
  function setAtc(btn, v) {
    if (!btn) return; var lbl = $('span', btn) || btn;
    if (!v) { btn.disabled = true; lbl.textContent = STR.unavailable; }
    else if (!v.available) { btn.disabled = true; lbl.textContent = STR.soldout; }
    else { btn.disabled = false; lbl.textContent = STR.add; }
  }
  /* PDP */
  $$('[data-product]').forEach(function (sec) {
    var j = $('[data-product-json]', sec); if (!j) return; var p; try { p = JSON.parse(j.textContent); } catch (e) { return; }
    var form = $('#pf-main', sec) || $('form[data-form-type=product]', sec), idInput = $('[data-variant-id]', sec), atc = $('[data-main-atc]', sec);
    var gallery = $('[data-gallery]', sec);
    function showMedia(id) {
      if (!gallery || !id) return; var hit = false;
      $$('.pdp__slide', gallery).forEach(function (s) { var m = s.getAttribute('data-media-id') === String(id); s.classList.toggle('is-active', m); if (m) hit = true; });
      if (hit) $$('[data-thumb]', gallery).forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-thumb') === String(id)); });
    }
    var picker = $('[data-variant-picker]', sec);
    if (picker) bindPicker(picker, p, function (v) {
      if (idInput && v) idInput.value = v.id; setAtc(atc, v);
      var pr = $('.pdp__price [data-price]', sec), cp = $('.pdp__price [data-compare-price]', sec);
      if (v && pr) { pr.textContent = money(v.price); var sale = v.compare_at_price > v.price; cp.hidden = !sale; cp.textContent = sale ? money(v.compare_at_price) : ''; pr.closest('.price').classList.toggle('price--sale', sale); }
      var sku = $('[data-sku]', sec); if (sku && v) sku.textContent = v.sku || '—';
      var st = $('[data-stock]', sec); if (st) { var s = stockText(v); st.className = 'stock ' + s.c; $('[data-stock-text]', st).textContent = s.t; }
      var sp = $('[data-sticky-price]', sec); if (sp && v) sp.textContent = money(v.price);
      if (v && v.featured_media) showMedia(v.featured_media.id);
      if (v && history.replaceState) { var u = new URL(location.href); u.searchParams.set('variant', v.id); history.replaceState(null, '', u.toString()); }
    });
    var qv = new URL(location.href).searchParams.get('variant');
    if (qv && picker) { var vv = p.variants.filter(function (x) { return String(x.id) === qv; })[0];
      if (vv) { $$('.opt', picker).forEach(function (fs, i) { $$('.opt__in', fs).forEach(function (inp) { inp.checked = inp.value === vv.options[i]; }); }); picker.dispatchEvent(new Event('change', { bubbles: true })); var first = $('.opt__in', picker); if (first) first.dispatchEvent(new Event('change', { bubbles: true })); } }
    on(form, 'submit', function (e) { e.preventDefault(); var q = $('input[name=quantity]', form); Cart.add(idInput.value, q ? q.value : 1, atc); });
    if (gallery) {
      var slides = function () { return $$('.pdp__slide', gallery); };
      var step = function (d) { var s = slides(), i = s.findIndex(function (x) { return x.classList.contains('is-active'); }); var n = s[(i + d + s.length) % s.length]; showMedia(n.getAttribute('data-media-id')); };
      on(gallery, 'click', function (e) {
        var th = e.target.closest('[data-thumb]'); if (th) { showMedia(th.getAttribute('data-thumb')); return; }
        if (e.target.closest('[data-gal-prev]')) return step(-1); if (e.target.closest('[data-gal-next]')) return step(1);
        var main = e.target.closest('.pdp__main'); if (main && e.target.tagName === 'IMG' && window.innerWidth > 989) main.classList.toggle('is-zoom');
      });
      var main = $('.pdp__main', gallery);
      on(main, 'mousemove', function (e) { if (!main.classList.contains('is-zoom')) return; var r = main.getBoundingClientRect(); var img = $('.pdp__slide.is-active img', main); if (img) img.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%'; });
      on(main, 'mouseleave', function () { main.classList.remove('is-zoom'); });
      swipe(main, function () { step(1); }, function () { step(-1); });
    }
    var sticky = $('[data-sticky-atc]', sec);
    if (sticky && atc) {
      sticky.hidden = false;
      inView(atc, function (vis, en) { sticky.classList.toggle('is-show', !vis && en.boundingClientRect.top < 0); }, { threshold: 0 });
      on($('[data-sticky-btn]', sticky), 'click', function () { if (atc.disabled) { atc.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; } form.requestSubmit ? form.requestSubmit() : atc.click(); });
    }
  });
  on(document, 'click', function (e) {
    var b = e.target.closest('[data-qty-step]'); if (!b) return; var i = $('input', b.closest('.qty')); if (!i) return;
    i.value = Math.max(1, (parseInt(i.value, 10) || 1) + parseInt(b.getAttribute('data-qty-step'), 10));
  });
  /* card / lookbook / special swatches: swap image, remember variant */
  function initSwatches(root) {
    $$('.sw', root).forEach(function (sw) {
      var c = getComputedStyle(sw).getPropertyValue('--sw'); if (luminance(c) > 0.82) sw.classList.add('is-light');
    });
  }
  on(document, 'click', function (e) {
    var sw = e.target.closest('[data-swatch]'); if (!sw) return; e.preventDefault();
    var group = sw.closest('.swatches'); $$('[data-swatch]', group).forEach(function (x) { x.classList.toggle('is-active', x === sw); x.setAttribute('aria-pressed', String(x === sw)); });
    var holder = sw.closest('[data-card], .lb__card, .ms__card'); if (!holder) return; holder.classList.toggle('is-swatched', !!sw.previousElementSibling);
    var img = $('.card__img img, .lb__img img, .ms__card-img img', holder); var src = sw.getAttribute('data-img');
    if (img && src) { img.classList.add('is-swapping'); var pre = new Image(); pre.onload = pre.onerror = function () { img.removeAttribute('srcset'); img.src = src; img.classList.remove('is-swapping'); }; pre.src = src; }
    var vid = sw.getAttribute('data-variant');
    if (vid) $$('a[href]', holder).forEach(function (a) { if (/product|\/products\//.test(a.getAttribute('href'))) { var u = new URL(a.href, location.href); u.searchParams.set('variant', vid); a.href = u.toString(); } });
  });
  on(document, 'mouseover', function (e) { var sw = e.target.closest && e.target.closest('.card [data-swatch]'); if (sw && window.matchMedia('(hover:hover)').matches && !sw.classList.contains('is-active')) sw.click(); });
  /* quick view */
  on(document, 'click', function (e) {
    var b = e.target.closest('[data-quick-view]'); if (!b) return; e.preventDefault();
    var modal = $('#quick-view'), body = modal && $('[data-qv-body]', modal); if (!body) { location.href = b.getAttribute('data-url'); return; }
    getProduct(b.getAttribute('data-quick-view')).then(function (p) {
      if (!p) { location.href = b.getAttribute('data-url'); return; }
      var v = p.variants.filter(function (x) { return x.available; })[0] || p.variants[0];
      var opts = (p.options || []).map(function (o) { return typeof o === 'string' ? o : o.name; });
      var single = p.variants.length === 1 && v.title === 'Default Title';
      var h = '<div class="qv"><div class="qv__img"><img src="' + esc(vImg(v) || p.featured_image) + '" alt="' + esc(p.title) + '" width="700" height="700" data-qv-img></div><div class="qv__info"><p class="pdp__meta"><span>' + esc(p.type || '') + '</span><span>SKU: <b data-qv-sku>' + esc(v.sku || '—') + '</b></span></p><h2 class="h3">' + esc(p.title) + '</h2>' +
        '<div class="price pdp__price"><span class="price__now" data-price>' + money(v.price) + '</span><s class="price__was" data-compare-price' + (v.compare_at_price > v.price ? '>' + money(v.compare_at_price) : ' hidden>') + '</s></div>';
      if (!single) {
        h += '<div class="pdp__opts" data-qv-picker>' + opts.map(function (name, oi) {
          var vals = []; p.variants.forEach(function (x) { if (vals.indexOf(x.options[oi]) < 0) vals.push(x.options[oi]); });
          var isC = /colou?r/i.test(name);
          return '<fieldset class="opt"><legend>' + esc(name) + ': <b data-opt-value>' + esc(v.options[oi]) + '</b></legend><div class="opt__vals' + (isC ? ' opt__vals--sw' : '') + '">' + vals.map(function (val, k) {
            var id = 'qv-' + oi + '-' + k;
            return '<input type="radio" class="opt__in" id="' + id + '" name="qv-' + oi + '" value="' + esc(val) + '"' + (val === v.options[oi] ? ' checked' : '') + '>' +
              (isC ? '<label for="' + id + '" class="sw sw--lg" style="--sw:' + esc(swatchColor(val)) + '" title="' + esc(val) + '"><span class="visually-hidden">' + esc(val) + '</span><span class="sw__tip" aria-hidden="true">' + esc(val) + '</span></label>' : '<label for="' + id + '" class="pill">' + esc(val) + '</label>');
          }).join('') + '</div></fieldset>';
        }).join('') + '</div>';
      }
      h += '<div class="buy"><div class="qty"><button type="button" data-qty-step="-1" aria-label="−"><svg class="ico ico--sm" viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button><input type="number" value="1" min="1" aria-label="' + esc(STR.qty) + '" data-qv-qty><button type="button" data-qty-step="1" aria-label="+"><svg class="ico ico--sm" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button></div>' +
        '<button type="button" class="btn btn--primary btn--lg buy__add" data-qv-add data-id="' + v.id + '"' + (v.available ? '' : ' disabled') + '><span>' + esc(v.available ? STR.add : STR.soldout) + '</span></button></div>' +
        '<a class="qv__link" href="' + esc(p.url) + '">' + esc(STR.details || 'View details') + ' →</a></div></div>';
      body.innerHTML = h; openLayer(modal, b); initSwatches(body);
      var picker = $('[data-qv-picker]', body), add = $('[data-qv-add]', body);
      if (picker) bindPicker(picker, p, function (nv) {
        setAtc(add, nv); if (!nv) return; add.setAttribute('data-id', nv.id);
        $('[data-price]', body).textContent = money(nv.price); var cp = $('[data-compare-price]', body); cp.hidden = !(nv.compare_at_price > nv.price); cp.textContent = cp.hidden ? '' : money(nv.compare_at_price);
        $('[data-qv-sku]', body).textContent = nv.sku || '—'; var im = vImg(nv); if (im) $('[data-qv-img]', body).src = im;
      });
      on(add, 'click', function () { Cart.add(add.getAttribute('data-id'), $('[data-qv-qty]', body).value, add); });
    });
  });
  /* share */
  on(document, 'click', function (e) {
    var b = e.target.closest('[data-share]'); if (!b) return; var url = abs(b.getAttribute('data-url') || location.href);
    if (navigator.share) { navigator.share({ title: document.title, url: url }).catch(function () {}); return; }
    (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { toast(STR.copied); }, function () { prompt('', url); });
  });
  /* ---------- wishlist + compare (localStorage, per browser) ---------- */
  function readData(el) {
    var d = el.dataset;
    return { handle: d.handle, title: d.title, url: d.url, image: d.image, price: +d.price || 0, compare: +d.was || 0, variant: d.variant, available: d.available === 'true', multi: d.multi === 'true', type: d.type || '', vendor: d.vendor || '', std: (d.std || '').split('|').filter(Boolean), specs: (d.specs || '').split('|').map(function (s) { return s.trim(); }).filter(Boolean) };
  }
  var WL = {
    key: 'ms_wishlist', all: function () { return store.get(WL.key, []); },
    has: function (h) { return WL.all().some(function (x) { return x.handle === h; }); },
    toggle: function (item) { var a = WL.all(), i = a.findIndex(function (x) { return x.handle === item.handle; }); if (i > -1) { a.splice(i, 1); toast(STR.wl_removed); } else { a.unshift(item); toast(STR.wl_added, ROUTES.wishlist ? { url: ROUTES.wishlist, label: '→' } : null); } store.set(WL.key, a); WL.sync(); },
    sync: function () {
      var a = WL.all(), hs = a.map(function (x) { return x.handle; });
      $$('[data-wish]').forEach(function (b) { b.setAttribute('aria-pressed', String(hs.indexOf(b.dataset.handle) > -1)); });
      $$('[data-wish-count]').forEach(function (c) { c.textContent = a.length; c.hidden = !a.length; });
      WL.page();
    },
    card: function (p) {
      var btn = p.multi ? '<button type="button" class="btn btn--primary btn--sm btn--block" data-quick-view="' + esc(p.handle) + '" data-url="' + esc(p.url) + '">' + esc(STR.choose) + '</button>'
        : '<button type="button" class="btn btn--primary btn--sm btn--block" data-quick-add="' + esc(p.variant) + '"' + (p.available ? '' : ' disabled') + '>' + esc(p.available ? STR.add : STR.soldout) + '</button>';
      return '<article class="card" data-card><div class="card__media"><a class="card__img" href="' + esc(p.url) + '"><img src="' + esc(p.image) + '" alt="' + esc(p.title) + '" loading="lazy" width="700" height="700"></a><div class="card__acts"><button type="button" class="act" style="opacity:1;transform:none" data-wl-rm="' + esc(p.handle) + '" aria-label="' + esc(STR.remove) + '"><svg class="ico" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div></div>' +
        '<div class="card__body"><div class="card__meta"><span class="card__type">' + esc(p.type) + '</span></div><h3 class="card__title"><a href="' + esc(p.url) + '">' + esc(p.title) + '</a></h3>' +
        '<div class="card__foot"><div class="price' + (p.compare > p.price ? ' price--sale' : '') + '"><span class="price__now">' + money(p.price) + '</span>' + (p.compare > p.price ? '<s class="price__was">' + money(p.compare) + '</s>' : '') + '</div></div>' + btn + '</div></article>';
    },
    page: function () {
      var pg = $('[data-wishlist-page]'); if (!pg) return; var a = WL.all();
      $('[data-wl-grid]', pg).innerHTML = a.map(WL.card).join(''); $('[data-wl-count]', pg).textContent = a.length;
      $('[data-wl-empty]', pg).hidden = !!a.length; $('[data-wl-actions]', pg).hidden = !a.length;
    }
  };
  on(document, 'click', function (e) {
    var w = e.target.closest('[data-wish]'); if (w) { e.preventDefault(); WL.toggle(readData(w)); return; }
    var r = e.target.closest('[data-wl-rm]'); if (r) { var h = r.getAttribute('data-wl-rm'); store.set(WL.key, WL.all().filter(function (x) { return x.handle !== h; })); WL.sync(); return; }
    if (e.target.closest('[data-wl-clear]')) { store.set(WL.key, []); WL.sync(); return; }
    if (e.target.closest('[data-wl-addall]')) {
      var items = WL.all().filter(function (x) { return !x.multi && x.available; }); var chain = Promise.resolve();
      items.forEach(function (x) { chain = chain.then(function () { return PREVIEW ? Promise.resolve(Cart.add(x.variant, 1)) : Cart.add(x.variant, 1); }); });
      if (!items.length) toast(STR.choose);
    }
  });
  var CMP = {
    key: 'ms_compare', max: B.compareMax || 4, all: function () { return store.get(CMP.key, []); },
    set: function (a) { store.set(CMP.key, a); CMP.sync(); },
    toggle: function (item, box) {
      var a = CMP.all(), i = a.findIndex(function (x) { return x.handle === item.handle; });
      if (i > -1) a.splice(i, 1);
      else { if (a.length >= CMP.max) { if (box) box.checked = false; toast(STR.cmp_full); return; } a.push(item); toast(STR.cmp_added); }
      CMP.set(a);
    },
    sync: function () {
      var a = CMP.all(), hs = a.map(function (x) { return x.handle; });
      $$('input[data-compare]').forEach(function (b) { b.checked = hs.indexOf(b.dataset.handle) > -1; });
      $$('[data-cmp-count]').forEach(function (c) { c.textContent = a.length; if (c.classList.contains('dot-count')) c.hidden = !a.length; });
      var bar = $('#compare-bar'), onPage = !!$('[data-compare-page]');
      if (bar) {
        var list = $('[data-cmp-items]', bar), slots = '';
        for (var k = a.length; k < CMP.max; k++) slots += '<li class="is-slot">' + esc(STR.slot) + '</li>';
        list.innerHTML = a.map(function (p) { return '<li><img src="' + esc(p.image) + '" alt="" width="44" height="44"><span>' + esc(p.title) + '</span><button type="button" data-cmp-rm="' + esc(p.handle) + '" aria-label="' + esc(STR.cmp_remove) + '"><svg class="ico ico--xs" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></li>'; }).join('') + slots;
        var go = $('[data-cmp-go]', bar); if (go && ROUTES.compare) go.href = ROUTES.compare;
        if (go) go.classList.toggle('is-disabled', a.length < 2);
        var show = a.length > 0 && !onPage; bar.hidden = false; bar.classList.toggle('is-show', show); document.body.classList.toggle('cmp-open', show);
        if (!show) setTimeout(function () { if (!bar.classList.contains('is-show')) bar.hidden = true; }, 500);
      }
      CMP.page();
    },
    page: function () {
      var pg = $('[data-compare-page]'); if (!pg) return; var a = CMP.all(), wrap = $('[data-cmp-table]', pg);
      $('[data-cmp-empty]', pg).hidden = !!a.length; $('[data-cmp-actions]', pg).hidden = !a.length;
      if (!a.length) { wrap.innerHTML = ''; wrap.hidden = true; return; } wrap.hidden = false;
      var labels = []; a.forEach(function (p) { p.specs.forEach(function (s) { var l = s.split(':')[0].trim(); if (l && labels.indexOf(l) < 0) labels.push(l); }); });
      var spec = function (p, l) { var hit = p.specs.filter(function (s) { return s.split(':')[0].trim() === l; })[0]; return hit ? hit.slice(hit.indexOf(':') + 1).trim() : '—'; };
      var rows = [[STR.price, function (p) { return money(p.price) + (p.compare > p.price ? ' <s class="muted">' + money(p.compare) + '</s>' : ''); }],
        [STR.type, function (p) { return esc(p.type || '—'); }],
        [STR.availability, function (p) { return p.available ? '<span class="cmp-yes">✓ ' + esc(STR.in_stock) + '</span>' : '<span class="cmp-no">' + esc(STR.out_stock) + '</span>'; }],
        [STR.standards, function (p) { return p.std.length ? p.std.map(function (s) { return '<span class="chip-std">' + esc(s) + '</span>'; }).join(' ') : '—'; }]]
        .concat(labels.map(function (l) { return [l, function (p) { return esc(spec(p, l)); }]; }));
      var h = '<table class="cmp-table"><thead><tr><th scope="col"><span class="visually-hidden">' + esc(STR.specs) + '</span></th>' + a.map(function (p) {
        var btn = p.multi ? '<button type="button" class="btn btn--primary btn--sm btn--block" data-quick-view="' + esc(p.handle) + '" data-url="' + esc(p.url) + '">' + esc(STR.choose) + '</button>' : '<button type="button" class="btn btn--primary btn--sm btn--block" data-quick-add="' + esc(p.variant) + '"' + (p.available ? '' : ' disabled') + '>' + esc(STR.add) + '</button>';
        return '<th scope="col"><div class="cmp-head"><button type="button" class="cmp-head__rm" data-cmp-rm="' + esc(p.handle) + '" aria-label="' + esc(STR.cmp_remove) + '"><svg class="ico ico--xs" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button><a class="cmp-head__img" href="' + esc(p.url) + '"><img src="' + esc(p.image) + '" alt="" width="300" height="300"></a><a class="cmp-head__t" href="' + esc(p.url) + '">' + esc(p.title) + '</a>' + btn + '</div></th>';
      }).join('') + '</tr></thead><tbody>' + rows.map(function (r) {
        var vals = a.map(r[1]); var diff = vals.some(function (v) { return v !== vals[0]; });
        return '<tr' + (diff ? ' data-diff' : '') + '><th scope="row">' + esc(r[0]) + '</th>' + vals.map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table>';
      wrap.innerHTML = h; CMP.diff();
    },
    diff: function () { var on_ = $('[data-cmp-diff]') && $('[data-cmp-diff]').checked; $$('.cmp-table tr[data-diff]').forEach(function (r) { r.classList.toggle('is-diff', !!on_); }); }
  };
  on(document, 'change', function (e) {
    var c = e.target.closest('input[data-compare]'); if (c) { CMP.toggle(readData(c), c); return; }
    if (e.target.closest('[data-cmp-diff]')) CMP.diff();
  });
  on(document, 'click', function (e) {
    var r = e.target.closest('[data-cmp-rm]'); if (r) { var h = r.getAttribute('data-cmp-rm'); CMP.set(CMP.all().filter(function (x) { return x.handle !== h; })); return; }
    if (e.target.closest('[data-cmp-clear]')) { CMP.set([]); return; }
    var g = e.target.closest('[data-cmp-go]'); if (g && CMP.all().length < 2) { e.preventDefault(); toast(STR.slot); }
  });
  /* ---------- collection + search: filters, sort, view ---------- */
  var scrim;
  function openFilters() { var f = $('[data-filters]'); if (!f) return; f.classList.add('is-open'); scrim = document.createElement('div'); scrim.className = 'filters-scrim'; document.body.appendChild(scrim); on(scrim, 'click', closeFilters); document.documentElement.classList.add('is-locked'); }
  function closeFilters() { var f = $('[data-filters]'); if (f) f.classList.remove('is-open'); if (scrim) { scrim.remove(); scrim = null; } if (!openStack.length) document.documentElement.classList.remove('is-locked'); }
  on(document, 'click', function (e) { if (e.target.closest('[data-filters-open]')) openFilters(); else if (e.target.closest('[data-filters-close]') && window.innerWidth < 990) { if (!PREVIEW && e.target.type === 'submit') return; e.preventDefault(); closeFilters(); } });
  $$('[data-shop]').forEach(function (shop) {
    var form = $('[data-filter-form]', shop), grid = $('[data-results]', shop), sort = $('[data-sort]', shop), countEl = $('[data-result-count]', shop), chips = $('[data-active-filters]', shop), empty = $('[data-empty]', shop);
    var countTpl = countEl ? countEl.textContent.replace(/\d+/, '#') : '#';
    var view = store.get('ms_view', 'grid');
    function setView(v) { if (!grid) return; grid.classList.toggle('is-list', v === 'list'); $$('[data-view]', shop).forEach(function (b) { var a = b.getAttribute('data-view') === v; b.classList.toggle('is-active', a); b.setAttribute('aria-pressed', String(a)); }); }
    setView(view);
    on(shop, 'click', function (e) { var b = e.target.closest('[data-view]'); if (b) { view = b.getAttribute('data-view'); store.set('ms_view', view); setView(view); } });
    if (!PREVIEW) {
      /* live store: Shopify Search & Discovery filters via URL */
      var go = function () { var fd = new FormData(form), p = new URLSearchParams(); fd.forEach(function (v, k) { if (v !== '') p.append(k, v); }); location.search = p.toString(); };
      if (form) {
        on(form, 'change', function () { if (window.innerWidth >= 990) go(); });
        on(form, 'submit', function (e) { e.preventDefault(); go(); });
      }
      on(sort, 'change', function () { var h = form && $('[data-sort-hidden]', form); if (h) { h.value = sort.value; go(); } else { var u = new URL(location.href); u.searchParams.set('sort_by', sort.value); location.href = u.toString(); } });
      return;
    }
    /* preview: client-side filtering of rendered cards */
    var cards = grid ? $$('[data-card]', grid) : []; cards.forEach(function (c, i) { c._i = i; });
    var params = new URLSearchParams(location.search);
    var q = (params.get('q') || '').trim().toLowerCase(), ptype = params.get('product_type') || '';
    if ($('[data-search-page]') ) {
      var inp = $('[data-search-page-input]'); if (inp) inp.value = params.get('q') || '';
      var hi = $('[data-search-input]'); if (hi) hi.value = params.get('q') || '';
      var h1 = $('.search-hero .h2'); if (h1 && q) h1.textContent = '“' + (params.get('q')) + '”';
      if (ptype && form) $$('input[data-fkey="filter.p.product_type"]', form).forEach(function (x) { x.checked = x.value === ptype; });
    }
    function getKey(k) { return /availability/.test(k) ? 'avail' : /product_type/.test(k) ? 'type' : /color|colour/.test(k) ? 'colors' : /size/.test(k) ? 'sizes' : /vendor/.test(k) ? 'vendor' : 'tags'; }
    function apply() {
      var groups = {};
      if (form) $$('input[type=checkbox][data-fkey]:checked', form).forEach(function (x) { (groups[x.getAttribute('data-fkey')] = groups[x.getAttribute('data-fkey')] || []).push(x.value); });
      var min = form && $('[data-price-min]', form), max = form && $('[data-price-max]', form);
      var lo = min && min.value !== '' ? parseFloat(min.value) * 100 : null, hiP = max && max.value !== '' ? parseFloat(max.value) * 100 : null;
      var n = 0;
      cards.forEach(function (c) {
        var ok = true;
        if (q) ok = ((c.getAttribute('data-title-sort') || '') + ' ' + c.dataset.type + ' ' + c.dataset.tags + ' ' + c.dataset.colors).toLowerCase().indexOf(q) > -1;
        Object.keys(groups).forEach(function (k) {
          if (!ok) return; var key = getKey(k), vals = groups[k];
          if (key === 'avail') { var av = c.dataset.avail === 'true'; ok = vals.some(function (v) { return /^(1|true|in stock)$/i.test(v) ? av : !av; }); return; }
          var have = (c.dataset[key] || '').split('|'); ok = vals.some(function (v) { return have.indexOf(v) > -1; });
        });
        var pr = +c.dataset.priceNum; if (ok && lo !== null && pr < lo) ok = false; if (ok && hiP !== null && pr > hiP) ok = false;
        c.hidden = !ok; if (ok) n++;
      });
      var s = sort ? sort.value : 'manual';
      var sorted = cards.slice().sort(function (a, b) {
        switch (s) {
          case 'price-ascending': return a.dataset.priceNum - b.dataset.priceNum;
          case 'price-descending': return b.dataset.priceNum - a.dataset.priceNum;
          case 'title-ascending': return a.dataset.titleSort.localeCompare(b.dataset.titleSort);
          case 'title-descending': return b.dataset.titleSort.localeCompare(a.dataset.titleSort);
          case 'created-descending': return b.dataset.created - a.dataset.created;
          case 'created-ascending': return a.dataset.created - b.dataset.created;
          default: return a._i - b._i;
        }
      });
      if (grid) sorted.forEach(function (c) { grid.appendChild(c); });
      if (countEl) countEl.textContent = countTpl.replace('#', n);
      if (empty) empty.hidden = n > 0;
      if (chips) {
        var list = [];
        Object.keys(groups).forEach(function (k) { groups[k].forEach(function (v) { list.push({ k: k, v: v }); }); });
        if (lo !== null || hiP !== null) list.push({ price: true, v: money(lo || 0) + ' – ' + (hiP !== null ? money(hiP) : '∞') });
        var clear = $('.chip--clear', chips);
        $$('.chip:not(.chip--clear)', chips).forEach(function (x) { x.remove(); });
        list.forEach(function (it) {
          var a = document.createElement('button'); a.type = 'button'; a.className = 'chip'; a.innerHTML = esc(it.v) + '<svg class="ico ico--xs" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>';
          on(a, 'click', function () { if (it.price) { min.value = ''; max.value = ''; } else $$('input[data-fkey]', form).forEach(function (x) { if (x.getAttribute('data-fkey') === it.k && x.value === it.v) x.checked = false; }); apply(); });
          chips.insertBefore(a, clear);
        });
        chips.hidden = !list.length;
      }
      $$('.fgroup', form || shop).forEach(function (g) { var n2 = $$('input:checked', g).length; var b = $('.fgroup__n', g); if (n2 && !b) { b = document.createElement('span'); b.className = 'fgroup__n'; $('summary', g).insertBefore(b, $('summary .ico', g)); } if (b) { b.textContent = n2; b.hidden = !n2; } });
    }
    if (form) { on(form, 'change', apply); on(form, 'input', function (e) { if (e.target.type === 'number') apply(); }); on(form, 'submit', function (e) { e.preventDefault(); apply(); closeFilters(); }); }
    on(sort, 'change', apply);
    $$('[data-filter-clear]', shop).forEach(function (a) { on(a, 'click', function (e) { e.preventDefault(); if (form) { form.reset(); $$('input[type=number]', form).forEach(function (x) { x.value = ''; }); } apply(); }); });
    apply();
  });
  /* ---------- announcement bar ---------- */
  $$('[data-ann]').forEach(function (ann) {
    var track = $('[data-ann-track]', ann), msgs = $$('.ann__msg', ann), idx = 0, timer = null, paused = false;
    var sec = (parseInt(ann.getAttribute('data-autoplay'), 10) || 0) * 1000, counter = $('[data-ann-index]', ann);
    if (RM) ann.classList.add('ann--fade');
    if (msgs.length < 2) return;
    function go(i) {
      idx = (i + msgs.length) % msgs.length;
      if (!RM) track.style.transform = 'translateX(' + (-idx * 100) + '%)';
      msgs.forEach(function (m, k) { var a = k === idx; m.classList.toggle('is-active', a); m.setAttribute('aria-hidden', String(!a)); $$('a', m).forEach(function (l) { l.tabIndex = a ? 0 : -1; }); });
      if (counter) counter.textContent = ('0' + (idx + 1)).slice(-2);
      restart();
    }
    function restart() {
      clearTimeout(timer); ann.classList.remove('is-running'); void ann.offsetWidth;
      if (sec && !paused) { ann.classList.add('is-running'); timer = setTimeout(function () { go(idx + 1); }, sec); }
    }
    function pause(p) { paused = p; ann.classList.toggle('is-paused', p); if (p) clearTimeout(timer); else restart(); }
    on($('[data-ann-prev]', ann), 'click', function () { go(idx - 1); });
    on($('[data-ann-next]', ann), 'click', function () { go(idx + 1); });
    on(ann, 'mouseenter', function () { pause(true); }); on(ann, 'mouseleave', function () { pause(false); });
    on(ann, 'focusin', function () { pause(true); }); on(ann, 'focusout', function () { pause(false); });
    swipe(ann, function () { go(idx + 1); }, function () { go(idx - 1); });
    on(document, 'visibilitychange', function () { pause(document.hidden); });
    go(0);
  });
  /* ---------- hero slider ---------- */
  $$('[data-hero]').forEach(function (hero) {
    var slides = $$('.hero__slide', hero), tabs = $$('[data-hero-go]', hero), cur = $('[data-hero-current]', hero), idx = 0, timer;
    var sec = (parseInt(hero.getAttribute('data-autoplay'), 10) || 0) * 1000; if (RM) sec = 0;
    hero.style.setProperty('--hero-dur', (sec / 1000 || 6) + 's');
    if (slides.length < 2) return;
    function go(i) {
      idx = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) { var a = k === idx; s.classList.toggle('is-active', a); s.setAttribute('aria-hidden', String(!a)); $$('a,button', s).forEach(function (x) { x.tabIndex = a ? 0 : -1; }); });
      tabs.forEach(function (t2, k) { t2.classList.remove('is-active'); void t2.offsetWidth; t2.classList.toggle('is-active', k === idx); t2.classList.toggle('is-done', k < idx); t2.setAttribute('aria-selected', String(k === idx)); });
      if (cur) cur.textContent = ('0' + (idx + 1)).slice(-2);
      clearTimeout(timer); if (sec && !hero.classList.contains('is-paused')) timer = setTimeout(function () { go(idx + 1); }, sec);
    }
    tabs.forEach(function (t2) { on(t2, 'click', function () { go(+t2.getAttribute('data-hero-go')); }); });
    on($('[data-hero-prev]', hero), 'click', function () { go(idx - 1); });
    on($('[data-hero-next]', hero), 'click', function () { go(idx + 1); });
    on(hero, 'mouseenter', function () { hero.classList.add('is-paused'); clearTimeout(timer); });
    on(hero, 'mouseleave', function () { hero.classList.remove('is-paused'); go(idx); });
    swipe(hero, function () { go(idx + 1); }, function () { go(idx - 1); });
    go(0);
  });
  /* ---------- generic scroll sliders ---------- */
  function initSliders(root) {
    $$('[data-slider]', root).forEach(function (sl) {
      if (sl._init) return; sl._init = true;
      var track = $('[data-slider-track]', sl); if (!track) return;
      var scope = sl.hasAttribute('data-nav-outside') ? sl.closest('section') || sl : sl;
      var prev = $('[data-slider-prev]', scope), next = $('[data-slider-next]', scope);
      var step = function () { var c = track.firstElementChild; return c ? c.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 16) : track.clientWidth * 0.8; };
      var upd = function () { var fit = track.scrollWidth <= track.clientWidth + 4; sl.classList.toggle('is-static', fit); if (prev) { prev.disabled = track.scrollLeft < 4; prev.hidden = fit; } if (next) { next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4; next.hidden = fit; } };
      on(prev, 'click', function () { track.scrollBy({ left: -step(), behavior: RM ? 'auto' : 'smooth' }); });
      on(next, 'click', function () { track.scrollBy({ left: step(), behavior: RM ? 'auto' : 'smooth' }); });
      on(track, 'scroll', upd, { passive: true }); on(window, 'resize', upd); upd();
    });
  }
  initSliders(document);
  /* ---------- tabs ---------- */
  $$('[data-tabs]').forEach(function (w) {
    var tabs = $$('[data-tab]', w);
    function look(i) { $$('[data-look-img]', w).forEach(function (im) { im.hidden = +im.getAttribute('data-look-img') !== i; }); }
    function sel(t2) { tabs.forEach(function (x) { var a = x === t2; x.classList.toggle('is-active', a); x.setAttribute('aria-selected', String(a)); x.tabIndex = a ? 0 : -1; var p = document.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !a; }); }
    tabs.forEach(function (t2, i) {
      on(t2, 'click', function () { sel(t2); look(i); });
      on(t2, 'keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { var ni = (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length, n = tabs[ni]; sel(n); look(ni); n.focus(); } });
    });
  });
  /* ---------- amenity kit builder ---------- */
  $$('[data-kit]').forEach(function (k) {
    var items = $$('[data-kit-item]', k), rooms = $('[data-kit-rooms]', k), tier = '';
    function calc() {
      var n = Math.max(1, parseInt(rooms.value, 10) || 1), per = 0, total = 0, packs = 0;
      items.forEach(function (it) {
        var on_ = $('[data-kit-check]', it).checked, price = +it.getAttribute('data-price') || 0, units = Math.max(1, +it.getAttribute('data-units') || 1), pr = +it.getAttribute('data-per') || 1;
        var each = price / units * pr; $('[data-kit-each]', it).textContent = money(Math.round(each));
        it.classList.toggle('is-off', !on_); var pk = Math.ceil(n * pr / units); it._packs = pk;
        if (on_) { per += each; total += pk * price; packs += pk; }
      });
      $('[data-kit-per]', k).textContent = money(Math.round(per)); $('[data-kit-total]', k).textContent = money(total); $('[data-kit-packs]', k).textContent = packs;
      k._packs = packs;
    }
    function setTier(t) {
      tier = t; $$('[data-kit-tier]', k).forEach(function (b) { var a = b.getAttribute('data-kit-tier') === t; b.classList.toggle('is-active', a); b.setAttribute('aria-checked', String(a)); });
      items.forEach(function (it) { var ts = (it.getAttribute('data-tiers') || '').toLowerCase().split(',').map(function (x) { return x.trim(); }).filter(Boolean); $('[data-kit-check]', it).checked = !ts.length || ts.indexOf(t.toLowerCase()) > -1; });
      calc();
    }
    $$('[data-kit-tier]', k).forEach(function (b) { on(b, 'click', function () { setTier(b.getAttribute('data-kit-tier')); }); });
    $$('[data-kit-check]', k).forEach(function (c) { on(c, 'change', calc); });
    on(rooms, 'input', calc);
    $$('[data-kit-step]', k).forEach(function (b) { on(b, 'click', function () { rooms.value = Math.max(1, (parseInt(rooms.value, 10) || 0) + parseInt(b.getAttribute('data-kit-step'), 10)); calc(); }); });
    on($('[data-kit-add]', k), 'click', function () {
      var list = items.filter(function (it) { return $('[data-kit-check]', it).checked && it.getAttribute('data-id'); }).map(function (it) { return { id: it.getAttribute('data-id'), quantity: it._packs }; });
      Cart.addMany(list);
    });
    var first = $('[data-kit-tier]', k); first ? setTier(first.getAttribute('data-kit-tier')) : calc();
  });
  /* ---------- linen par planner ---------- */
  $$('[data-par]').forEach(function (pp) {
    var par = +($('.par__p.is-active', pp) || { getAttribute: function () { return 3; } }).getAttribute('data-par-level') || 3;
    var rooms = $$('[data-par-room]', pp), lines = $$('[data-par-line]', pp), plan = [];
    function variantFor(vs, size, sized) {
      if (!sized) return vs[0]; var s = size.toLowerCase(), hit = null;
      vs.forEach(function (v) { if (!hit && v.t.toLowerCase().split(/\s*\/\s*/).indexOf(s) > -1) hit = v; });
      if (!hit) vs.forEach(function (v) { if (!hit && v.t.toLowerCase().indexOf(s) > -1) hit = v; });
      return hit || vs[0];
    }
    function calc() {
      plan = []; var units = 0, total = 0;
      lines.forEach(function (ln) {
        var vs = (ln.getAttribute('data-variants') || '').split('|').filter(Boolean).map(function (x) { var p = x.split('~'); return { id: p[0], t: p[1] || '', price: +p[2] || 0 }; });
        if (!vs.length) return; var per = +ln.getAttribute('data-per') || 1, sized = ln.getAttribute('data-sized') === 'true', q = 0, cost = 0, mix = {};
        rooms.forEach(function (r) { var n = Math.max(0, parseInt(r.value, 10) || 0); if (!n) return; var v = variantFor(vs, r.getAttribute('data-par-room'), sized); var qq = n * per * par;
          q += qq; cost += qq * v.price; mix[v.id] = mix[v.id] || { id: v.id, t: v.t, quantity: 0 }; mix[v.id].quantity += qq; });
        var mx = Object.keys(mix).map(function (k) { return mix[k]; }); plan = plan.concat(mx.map(function (m) { return { id: m.id, quantity: m.quantity }; }));
        $('[data-par-qty]', ln).textContent = q; $('[data-par-cost]', ln).textContent = money(cost);
        $('[data-par-mix]', ln).textContent = sized && mx.length ? mx.map(function (m) { return m.quantity + ' × ' + m.t; }).join(' · ') : '';
        units += q; total += cost;
      });
      $('[data-par-units]', pp).textContent = units; $('[data-par-total]', pp).textContent = money(total);
    }
    $$('[data-par-level]', pp).forEach(function (b) { on(b, 'click', function () { par = +b.getAttribute('data-par-level'); $$('[data-par-level]', pp).forEach(function (x) { x.classList.toggle('is-active', x === b); x.setAttribute('aria-checked', String(x === b)); }); calc(); }); });
    rooms.forEach(function (r) { on(r, 'input', calc); });
    on($('[data-par-add]', pp), 'click', function () { Cart.addMany(plan.filter(function (p) { return p.quantity > 0; })); });
    calc();
  });
  /* ---------- monogram studio ---------- */
  $$('[data-mono]').forEach(function (m) {
    var mark = $('[data-mono-mark]', m), txt = $('[data-mono-text]', m), desc = $('[data-mono-desc]', m), place = $('[data-mono-place]', m);
    function upd() {
      var v = (txt.value || '').toUpperCase().replace(/[^A-Z0-9&.]/g, '').slice(0, 3); if (txt.value !== v) txt.value = v; mark.textContent = v || '—';
      var th = $('[data-mono-thread]:checked', m), st = $('[data-mono-style]:checked', m);
      if (th) mark.style.setProperty('--thread', th.value);
      mark.className = 'mono__mark mono__mark--' + (st ? st.value : 'serif');
      desc.textContent = (v || '—') + ' · ' + (th ? th.getAttribute('data-name') : '') + ' · ' + (place ? place.value : '');
    }
    on(txt, 'input', upd); $$('[data-mono-thread],[data-mono-style]', m).forEach(function (x) { on(x, 'change', upd); }); on(place, 'change', upd);
    on($('[data-mono-form]', m), 'submit', function (e) {
      e.preventDefault(); var b = $('[data-mono-add]', m), id = b.getAttribute('data-id'); if (!id) return;
      var th = $('[data-mono-thread]:checked', m), st = $('[data-mono-style]:checked', m);
      Cart.addMany([{ id: id, quantity: Math.max(1, parseInt($('[data-mono-qty]', m).value, 10) || 1), properties: { Monogram: txt.value || '', Thread: th ? th.getAttribute('data-name') : '', Lettering: st ? st.nextElementSibling.textContent : '', Placement: place ? place.value : '' } }]);
    });
    upd();
  });
  /* ---------- gift shop shelf ---------- */
  $$('[data-gift]').forEach(function (g) {
    var spots = $$('[data-gift-spot]', g), rows = $$('[data-gift-row]', g);
    function sel(i, scroll) {
      spots.forEach(function (s, k) { s.classList.toggle('is-active', k === i); s.setAttribute('aria-pressed', String(k === i)); });
      rows.forEach(function (r, k) { r.classList.toggle('is-active', k === i); });
      if (scroll && rows[i] && window.matchMedia('(max-width: 989px)').matches) rows[i].scrollIntoView({ block: 'nearest', behavior: RM ? 'auto' : 'smooth' });
    }
    spots.forEach(function (s, i) { on(s, 'click', function () { sel(i, true); }); on(s, 'mouseenter', function () { sel(i); }); });
    rows.forEach(function (r, i) { on(r, 'mouseenter', function () { sel(i); }); on(r, 'focusin', function () { sel(i); }); });
  });
  /* ---------- copy promo code ---------- */
  on(document, 'click', function (e) {
    var b = e.target.closest('[data-copy]'); if (!b) return; var code = b.getAttribute('data-copy');
    var done = function () { b.classList.add('is-copied'); setTimeout(function () { b.classList.remove('is-copied'); }, 1800); toast((STR.code_copied || 'Code copied') + ': ' + code); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done, done);
    else { var ta = document.createElement('textarea'); ta.value = code; ta.setAttribute('readonly', ''); ta.style.position = 'absolute'; ta.style.left = '-9999px'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (er) {} ta.remove(); done(); }
  });
  /* ---------- stats count-up ---------- */
  $$('[data-count]').forEach(function (el) {
    var raw = el.getAttribute('data-count'), m = /^([^\d]*)([\d.,]+)(.*)$/.exec(raw); if (!m || RM) return;
    var num = parseFloat(m[2].replace(/,/g, '')), dec = (m[2].split('.')[1] || '').length, comma = m[2].indexOf(',') > -1;
    var fmt = function (v) { var s = v.toFixed(dec); if (comma) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); return m[1] + s + m[3]; };
    var io = inView(el, function (v) { if (!v) return; if (io) io.disconnect(); var t0 = performance.now(); (function f(now) { var p = Math.min(1, (now - t0) / 1400); el.textContent = fmt(num * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); else el.textContent = raw; })(t0); }, { threshold: 0.4 });
  });
  /* ---------- video ---------- */
  $$('[data-video]').forEach(function (w) {
    var v = $('video', w), b = $('[data-video-toggle]', w);
    if (v) { if (RM) { v.removeAttribute('autoplay'); v.pause(); if (b) b.setAttribute('aria-pressed', 'true'); }
      inView(w, function (vis) { if (!vis) v.pause(); else if (!RM && b && b.getAttribute('aria-pressed') !== 'true') { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } }, { threshold: 0.2 }); }
    on(b, 'click', function () { if (!v) return; if (v.paused) { v.play(); b.setAttribute('aria-pressed', 'false'); } else { v.pause(); b.setAttribute('aria-pressed', 'true'); } });
    on($('[data-embed-play]', w), 'click', function () {
      var e = $('[data-embed]', w), id = e.getAttribute('data-embed'), ty = e.getAttribute('data-type');
      var src = ty === 'vimeo' ? 'https://player.vimeo.com/video/' + id + '?autoplay=1' : 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
      e.innerHTML = '<iframe src="' + src + '" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="Video"></iframe>';
    });
  });
  /* ---------- page contents (TOC) ---------- */
  $$('[data-toc]').forEach(function (toc) {
    var body = toc.parentNode.querySelector('.rte--page'), hs = body ? $$('h2', body) : []; if (hs.length < 2) return;
    var list = $('[data-toc-list]', toc);
    list.innerHTML = hs.map(function (h, i) { if (!h.id) h.id = 's-' + (i + 1) + '-' + h.textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); return '<li><a href="#' + h.id + '">' + esc(h.textContent) + '</a></li>'; }).join('');
    toc.hidden = false; var links = $$('a', list);
    hs.forEach(function (h, i) { inView(h, function (v) { if (v) links.forEach(function (l, k) { l.classList.toggle('is-active', k === i); }); }, { rootMargin: '-20% 0px -70% 0px' }); });
  });
  /* ---------- misc ---------- */
  var bt = $('[data-back-top]');
  if (bt) { on(window, 'scroll', function () { bt.classList.toggle('is-show', window.scrollY > 700); }, { passive: true }); on(bt, 'click', function () { window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); }); }
  $$('[data-back-top-btn]').forEach(function (b) { on(b, 'click', function () { window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); var sk = $('.skip'); if (sk) sk.focus({ preventScroll: true }); }); });
  on(document, 'click', function (e) { var r = e.target.closest('[data-recover-toggle]'); if (r) { e.preventDefault(); var x = $('#recover'); if (x) x.hidden = !x.hidden; } });
  $$('[data-reveal]').forEach(function (el) { var io = inView(el, function (v) { if (v) { el.classList.add('is-in'); if (io) io.unobserve(el); } }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }); });
  $$('[data-recs]').forEach(function (r) {
    if (PREVIEW || $('.pslider', r) || !r.getAttribute('data-url')) return;
    fetch(r.getAttribute('data-url')).then(function (x) { return x.text(); }).then(function (html) {
      var d = document.createElement('div'); d.innerHTML = html; var n = d.querySelector('[data-recs]'); if (n && n.innerHTML.trim()) { r.innerHTML = n.innerHTML; initSliders(r); initSwatches(r); WL.sync(); CMP.sync(); }
    }).catch(function () {});
  });
  /* ---------- footer accordions: collapsed on small screens ---------- */
  var mqF = window.matchMedia('(max-width: 749px)');
  var syncFtr = function () { $$('.ftr__acc').forEach(function (d) { if (mqF.matches) d.removeAttribute('open'); else d.setAttribute('open', ''); }); };
  syncFtr(); if (mqF.addEventListener) mqF.addEventListener('change', syncFtr);
  /* ---------- boot ---------- */
  initSwatches(document);
  Cart.load().catch(function () {});
  WL.sync(); CMP.sync();
  window.Aisle.cart = Cart;
})();
