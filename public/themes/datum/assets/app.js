/* Datum theme JS — no dependencies. Works in two modes:
   shopify: Ajax Cart API, predictive search, product .js endpoints, URL-driven filters.
   preview: static demo — localStorage cart and client-side filtering (window.DATUM_CATALOG). */
(function () {
  'use strict';
  var B = window.Datum || {}; var STR = B.str || {}; var ROUTES = B.routes || {};
  var PREVIEW = B.mode === 'preview';
  var CAT = window.DATUM_CATALOG || {};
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
  /* search panel */
  var sToggle = $('[data-search-toggle]'), sPanel = $('[data-psearch]');
  function openSearch() { if (!sPanel) return; closeMegas(); sPanel.classList.add('is-open'); document.body.classList.add('search-open'); if (sToggle) sToggle.setAttribute('aria-expanded', 'true'); var i = $('[data-search-input]', sPanel); if (i) setTimeout(function () { i.focus({ preventScroll: true }); }, 60); }
  function closeSearch() { if (!sPanel || !sPanel.classList.contains('is-open')) return; sPanel.classList.remove('is-open'); document.body.classList.remove('search-open'); if (sToggle) { sToggle.setAttribute('aria-expanded', 'false'); } }
  on(sToggle, 'click', function () { sPanel && sPanel.classList.contains('is-open') ? (closeSearch(), sToggle.focus()) : openSearch(); });
  $$('[data-search-close]').forEach(function (x) { on(x, 'click', function () { closeSearch(); if (sToggle) sToggle.focus({ preventScroll: true }); }); });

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
      var cs = (window.DATUM_COLLS || []).filter(function (c) { return c.title.toLowerCase().indexOf(ql) > -1; });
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
      var raw = store.get('datum_cart', []); var items = [], count = 0, total = 0;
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
        var raw = store.get('datum_cart', []); var ex = raw.filter(function (r) { return String(r.id) === String(id); })[0];
        if (ex) ex.qty += qty; else raw.push({ id: id, handle: h, qty: qty });
        store.set('datum_cart', raw); return Cart.load().then(done);
      }
      return fetch(ROUTES.cart_add + '.js', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ items: [{ id: id, quantity: qty }] }) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw j; return j; }); })
        .then(function () { return Cart.load(); }).then(done)
        .catch(function (err) { if (btn) btn.classList.remove('is-loading'); toast((err && (err.description || err.message)) || STR.unavailable); });
    },
    /* several lines at once (kit builder, LOTO station, zone kit, consumables). items: [{id, quantity, properties}] */
    addMany: function (items, btn) {
      items = (items || []).filter(function (i) { return i && i.id && i.quantity > 0; }); if (!items.length) return Promise.resolve();
      if (btn) btn.classList.add('is-loading');
      var done = function () { if (btn) btn.classList.remove('is-loading'); Cart.afterAdd(); };
      if (PREVIEW) {
        var raw = store.get('datum_cart', []);
        items.forEach(function (i) { var h = Cart.findHandle(i.id); if (!h) return; var ex = raw.filter(function (r) { return String(r.id) === String(i.id); })[0]; if (ex) ex.qty += i.quantity; else raw.push({ id: i.id, handle: h, qty: i.quantity }); });
        store.set('datum_cart', raw); return Cart.load().then(done);
      }
      return fetch(ROUTES.cart_add + '.js', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ items: items }) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw j; return j; }); })
        .then(function () { return Cart.load(); }).then(done)
        .catch(function (err) { if (btn) btn.classList.remove('is-loading'); toast((err && (err.description || err.message)) || STR.unavailable); });
    },
    change: function (key, qty) {
      qty = Math.max(0, parseInt(qty, 10) || 0);
      if (PREVIEW) {
        var raw = store.get('datum_cart', []).map(function (r) { if (String(r.id) === String(key)) r.qty = qty; return r; }).filter(function (r) { return r.qty > 0; });
        store.set('datum_cart', raw); return Cart.load();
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
      $$('[data-cart-count]').forEach(function (el) { el.textContent = c.item_count; });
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
    key: 'datum_wishlist', all: function () { return store.get(WL.key, []); },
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
        '<div class="card__body"><div class="card__meta"><span class="card__type">' + esc(p.type) + '</span></div><h3 class="card__title"><a href="' + esc(p.url) + '">' + esc(p.title) + '</a></h3><div class="card__std">' + p.std.slice(0, 2).map(function (s) { return '<span class="chip-std">' + esc(s) + '</span>'; }).join('') + '</div>' +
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
  /* the compare bar never appears on first load: it arms after a compare action or once the visitor scrolls past the first screen */
  var CMP = {
    key: 'datum_compare', max: B.compareMax || 4, all: function () { return store.get(CMP.key, []); },
    set: function (a) { store.set(CMP.key, a); CMP.sync(); },
    armed: false,
    toggle: function (item, box) {
      CMP.armed = true; var a = CMP.all(), i = a.findIndex(function (x) { return x.handle === item.handle; });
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
        var show = a.length > 0 && !onPage && CMP.armed; bar.hidden = false; bar.classList.toggle('is-show', show); document.body.classList.toggle('cmp-open', show);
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

  on(window, 'scroll', function armCmp() { if (!CMP.armed && window.scrollY > window.innerHeight * 0.9) { CMP.armed = true; CMP.sync(); window.removeEventListener('scroll', armCmp); } }, { passive: true });
  /* ---------- collection + search: filters, sort, view ---------- */
  var scrim;
  function openFilters() { var f = $('[data-filters]'); if (!f) return; f.classList.add('is-open'); scrim = document.createElement('div'); scrim.className = 'filters-scrim'; document.body.appendChild(scrim); on(scrim, 'click', closeFilters); document.documentElement.classList.add('is-locked'); }
  function closeFilters() { var f = $('[data-filters]'); if (f) f.classList.remove('is-open'); if (scrim) { scrim.remove(); scrim = null; } if (!openStack.length) document.documentElement.classList.remove('is-locked'); }
  on(document, 'click', function (e) { if (e.target.closest('[data-filters-open]')) openFilters(); else if (e.target.closest('[data-filters-close]') && window.innerWidth < 990) { if (!PREVIEW && e.target.type === 'submit') return; e.preventDefault(); closeFilters(); } });
  $$('[data-shop]').forEach(function (shop) {
    var form = $('[data-filter-form]', shop), grid = $('[data-results]', shop), sort = $('[data-sort]', shop), countEl = $('[data-result-count]', shop), chips = $('[data-active-filters]', shop), empty = $('[data-empty]', shop);
    var countTpl = countEl ? countEl.textContent.replace(/\d+/, '#') : '#';
    var view = store.get('datum_view', 'grid');
    function setView(v) { if (!grid) return; grid.classList.toggle('is-list', v === 'list'); $$('[data-view]', shop).forEach(function (b) { var a = b.getAttribute('data-view') === v; b.classList.toggle('is-active', a); b.setAttribute('aria-pressed', String(a)); }); }
    setView(view);
    on(shop, 'click', function (e) { var b = e.target.closest('[data-view]'); if (b) { view = b.getAttribute('data-view'); store.set('datum_view', view); setView(view); } });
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
  /* ---------- announcement "ops rail": vertical ticker ---------- */
  $$('[data-ann]').forEach(function (ann) {
    var track = $('[data-ann-track]', ann), msgs = $$('.ann__msg', ann), idx = 0, timer = null, paused = false;
    var sec = (parseInt(ann.getAttribute('data-autoplay'), 10) || 0) * 1000, counter = $('[data-ann-index]', ann);
    if (!track || msgs.length < 2) return;
    function go(i) {
      idx = (i + msgs.length) % msgs.length;
      track.style.transform = 'translateY(' + (-idx * 100) + '%)';
      msgs.forEach(function (m, k) { var a = k === idx; m.classList.toggle('is-active', a); m.setAttribute('aria-hidden', String(!a)); $$('a', m).forEach(function (l) { l.tabIndex = a ? 0 : -1; }); });
      if (counter) counter.textContent = ('0' + (idx + 1)).slice(-2);
      restart();
    }
    function restart() { clearTimeout(timer); if (sec && !paused) timer = setTimeout(function () { go(idx + 1); }, sec); }
    function pause(p) { paused = p; if (p) clearTimeout(timer); else restart(); }
    on(ann, 'mouseenter', function () { pause(true); }); on(ann, 'mouseleave', function () { pause(false); });
    on(ann, 'focusin', function () { pause(true); }); on(ann, 'focusout', function () { pause(false); });
    swipe(ann, function () { go(idx + 1); }, function () { go(idx - 1); });
    on(document, 'visibilitychange', function () { pause(document.hidden); });
    go(0);
  });
  /* same-day dispatch countdown */
  $$('[data-cutoff]').forEach(function (el) {
    var out = $('[data-cut-text]', el), hr = parseInt(el.getAttribute('data-cutoff'), 10) || 15;
    var days = (el.getAttribute('data-cut-days') || '1,2,3,4,5').split(',').map(function (d) { return parseInt(d, 10); });
    function tick() {
      var n = new Date(), cut = new Date(n); cut.setHours(hr, 0, 0, 0);
      var open = days.indexOf(n.getDay()) > -1 && n < cut;
      el.classList.toggle('is-closed', !open);
      if (open) { var m = Math.floor((cut - n) / 60000), h = Math.floor(m / 60); out.textContent = el.getAttribute('data-cut-before').replace('[time]', (h ? h + 'h ' : '') + (m % 60) + 'm'); }
      else out.textContent = el.getAttribute('data-cut-after');
    }
    tick(); setInterval(tick, 30000);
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
    function sel(t2) { tabs.forEach(function (x) { var a = x === t2; x.classList.toggle('is-active', a); x.setAttribute('aria-selected', String(a)); x.tabIndex = a ? 0 : -1; var p = document.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !a; }); }
    tabs.forEach(function (t2, i) {
      on(t2, 'click', function () { sel(t2); });
      on(t2, 'keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { var n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length]; sel(n); n.focus(); } });
    });
  });
  /* ---------- shoppable lookbook ---------- */
  $$('[data-lookbook]').forEach(function (lb) {
    var spots = $$('[data-spot]', lb), cards = $$('[data-lb-card]', lb), rows = $$('[data-lb-dot]', lb), track = $('[data-lb-track]', lb), idxEl = $('[data-lb-index]', lb), idx = 0;
    if (!cards.length) return;
    function go(i, fromSpot) {
      idx = (i + cards.length) % cards.length;
      track.style.transform = 'translateX(' + (-idx * 100) + '%)';
      cards.forEach(function (c, k) { var a = k === idx; c.classList.toggle('is-active', a); c.setAttribute('aria-hidden', String(!a)); $$('a,button', c).forEach(function (x) { x.tabIndex = a ? 0 : -1; }); });
      spots.forEach(function (s, k) { s.classList.toggle('is-active', k === idx); s.setAttribute('aria-pressed', String(k === idx)); });
      rows.forEach(function (r, k) { r.classList.toggle('is-active', k === idx); r.setAttribute('aria-current', String(k === idx)); });
      if (idxEl) idxEl.textContent = ('0' + (idx + 1)).slice(-2);
    }
    spots.forEach(function (s) { on(s, 'click', function () { go(+s.getAttribute('data-spot'), true); }); on(s, 'mouseenter', function () { if (window.matchMedia('(hover:hover)').matches) go(+s.getAttribute('data-spot')); }); });
    rows.forEach(function (r) { on(r, 'click', function () { go(+r.getAttribute('data-lb-dot')); }); });
    on($('[data-lb-prev]', lb), 'click', function () { go(idx - 1); });
    on($('[data-lb-next]', lb), 'click', function () { go(idx + 1); });
    swipe($('[data-lb-viewport]', lb), function () { go(idx + 1); }, function () { go(idx - 1); });
    on(lb, 'keydown', function (e) { if (e.target.closest('input,select,textarea')) return; if (e.key === 'ArrowRight') { go(idx + 1); } else if (e.key === 'ArrowLeft') { go(idx - 1); } });
    go(0);
  });
  /* ---------- shop by colour ---------- */
  $$('[data-cshop]').forEach(function (w) {
    var sws = $$('[data-cshop-sw]', w), figs = $$('[data-cshop-fig]', w), link = $('[data-cshop-link]', w), nm = $('[data-cshop-name]', w);
    function go(i) {
      sws.forEach(function (b, k) { var a = k === i; b.classList.toggle('is-active', a); b.setAttribute('aria-pressed', String(a)); });
      figs.forEach(function (f, k) { f.classList.toggle('is-active', k === i); });
      var b = sws[i]; if (link && b) link.href = b.getAttribute('data-href'); if (nm && b) nm.textContent = b.getAttribute('data-name');
    }
    sws.forEach(function (b, i) {
      on(b, 'click', function () { go(i); });
      on(b, 'mouseenter', function () { if (window.matchMedia('(hover:hover)').matches) go(i); });
    });
  });
  /* ---------- fabric technology hotspots ---------- */
  $$('[data-fab]').forEach(function (w) {
    var dots = $$('[data-fab-dot]', w), items = $$('[data-fab-item]', w), idx = 0, timer;
    if (!dots.length && !items.length) return;
    function go(i) {
      idx = i; dots.forEach(function (d, k) { d.classList.toggle('is-active', k === i); d.setAttribute('aria-pressed', String(k === i)); });
      items.forEach(function (x, k) { x.classList.toggle('is-active', k === i); });
    }
    function auto() { clearInterval(timer); if (RM) return; timer = setInterval(function () { go((idx + 1) % Math.max(items.length, dots.length)); }, 4200); }
    dots.forEach(function (d, i) { on(d, 'click', function () { go(i); auto(); }); on(d, 'mouseenter', function () { go(i); clearInterval(timer); }); });
    items.forEach(function (x, i) { on(x, 'mouseenter', function () { go(i); clearInterval(timer); }); });
    on(w, 'mouseleave', auto);
    inView(w, function (v) { if (v) auto(); else clearInterval(timer); }, { threshold: 0.3 });
    go(0);
  });
  /* ---------- build your set ---------- */
  $$('[data-bset]').forEach(function (w) {
    var fmt = w.getAttribute('data-money'); var mny = function (c) { if (!fmt) return money(c); var save = B.moneyFormat; B.moneyFormat = fmt; var r = money(c); B.moneyFormat = save; return r; };
    var slots = $$('[data-bset-slot]', w), msg = $('[data-bset-msg]', w), addBtn = $('[data-bset-add]', w);
    function cur(slot) { return $$('[data-bset-p]', slot).filter(function (p) { return !p.hidden; })[0]; }
    function variantOf(p) {
      var sel = $('[data-bset-variant]', p); if (!sel) return null;
      var opts = $$('[data-bset-opt]', p).map(function (s) { return s.value; });
      var match = null;
      $$('option', sel).forEach(function (o) { if (match) return; var vo = (o.getAttribute('data-opts') || '').split('|'); if (!opts.length || opts.every(function (v, i) { return vo[i] === v; })) match = o; });
      if (match) sel.value = match.value;
      return match;
    }
    function upd() {
      var total = 0, was = 0, ok = true;
      slots.forEach(function (slot, i) {
        var p = cur(slot); if (!p) { ok = false; return; } var o = variantOf(p);
        var title = $('.h4 a', p), line = $('[data-bset-line="' + i + '"]', w), lp = $('[data-bset-lp="' + i + '"]', w), pr = $('[data-bset-price]', p);
        if (!o || o.getAttribute('data-na')) { ok = false; if (pr) pr.textContent = STR.soldout || 'Sold out'; if (lp) lp.textContent = '—'; }
        else {
          var c = +o.getAttribute('data-price') || 0, cw = +o.getAttribute('data-was') || 0; total += c; was += Math.max(c, cw);
          if (pr) pr.textContent = mny(c); if (lp) lp.textContent = mny(c);
          var img = o.getAttribute('data-img'), im = $('.bset__img img', p); if (img && im) { im.removeAttribute('srcset'); im.src = img; }
        }
        if (line && title) line.textContent = title.textContent + (o ? ' · ' + (o.getAttribute('data-opts') || '').split('|').join(' / ') : '');
      });
      var t = $('[data-bset-total]', w), ws = $('[data-bset-was]', w);
      if (t) t.textContent = mny(total); if (ws) { ws.hidden = !(was > total); ws.textContent = mny(was); }
      if (addBtn) addBtn.disabled = !ok; return ok;
    }
    slots.forEach(function (slot) {
      var ps = $$('[data-bset-p]', slot), th = $$('[data-bset-pick]', slot);
      th.forEach(function (b, i) { on(b, 'click', function () { ps.forEach(function (p, k) { p.hidden = k !== i; p.classList.toggle('is-active', k === i); }); th.forEach(function (x, k) { x.classList.toggle('is-active', k === i); x.setAttribute('aria-pressed', String(k === i)); }); upd(); }); });
      $$('[data-bset-opt]', slot).forEach(function (s) { on(s, 'change', upd); });
    });
    on(addBtn, 'click', function () {
      if (!upd()) return; var ids = slots.map(function (slot) { var o = variantOf(cur(slot)); return o && o.value; }).filter(Boolean);
      addBtn.classList.add('is-loading'); if (msg) msg.textContent = '';
      var chain = Promise.resolve(); ids.forEach(function (id, i) { chain = chain.then(function () { return Cart.add(id, 1, i === ids.length - 1 ? addBtn : null); }); });
      chain.then(function () { addBtn.classList.remove('is-loading'); }).catch(function (e) { addBtn.classList.remove('is-loading'); if (msg) msg.textContent = (e && e.message) || STR.error || 'Something went wrong'; });
    });
    upd();
  });
  /* ---------- copy promo code ---------- */
  on(document, 'click', function (e) {
    var b = e.target.closest('[data-copy]'); if (!b) return; var code = b.getAttribute('data-copy');
    var done = function () { b.classList.add('is-copied'); setTimeout(function () { b.classList.remove('is-copied'); }, 1800); toast((STR.code_copied || 'Code copied') + ': ' + code); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done, done);
    else { var ta = document.createElement('textarea'); ta.value = code; ta.setAttribute('readonly', ''); ta.style.position = 'absolute'; ta.style.left = '-9999px'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (er) {} ta.remove(); done(); }
  });
  /* ---------- press strip ---------- */
  $$('[data-press]').forEach(function (w) {
    var qs = $$('.press__q', w), ls = $$('[data-press-go]', w), idx = 0, timer, sec = (parseInt(w.getAttribute('data-autoplay'), 10) || 0) * 1000;
    if (qs.length < 2) return; if (RM) sec = 0;
    function go(i) {
      idx = (i + qs.length) % qs.length;
      qs.forEach(function (q, k) { q.classList.toggle('is-active', k === idx); q.setAttribute('aria-hidden', String(k !== idx)); });
      ls.forEach(function (l, k) { l.classList.toggle('is-active', k === idx); l.setAttribute('aria-selected', String(k === idx)); l.tabIndex = k === idx ? 0 : -1; });
      clearTimeout(timer); if (sec && !w._paused) timer = setTimeout(function () { go(idx + 1); }, sec);
    }
    ls.forEach(function (l, i) {
      on(l, 'click', function () { go(i); });
      on(l, 'keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(idx + (e.key === 'ArrowRight' ? 1 : -1)); ls[idx].focus(); } });
    });
    on(w, 'mouseenter', function () { w._paused = true; clearTimeout(timer); }); on(w, 'mouseleave', function () { w._paused = false; go(idx); });
    go(0);
  });
  /* ---------- size finder ---------- */
  $$('[data-sf]').forEach(function (w) {
    function chart(s) { return (s || '').split(',').map(function (x) { var m = /^\s*([^:]+):\s*([\d.]+)\s*\/\s*([\d.]+)\s*$/.exec(x); return m ? { s: m[1].trim(), c: +m[2], w: +m[3] } : null; }).filter(Boolean); }
    var CH = { w: chart(w.getAttribute('data-chart-w')), m: chart(w.getAttribute('data-chart-m')) };
    var petite = +w.getAttribute('data-petite') || 63, tall = +w.getAttribute('data-tall') || 70, base = w.getAttribute('data-shop') || '#';
    var inp = { c: $('[data-sf-in="c"]', w), wa: $('[data-sf-in="wa"]', w), h: $('[data-sf-in="h"]', w) };
    var out = { c: $('[data-sf-out="c"]', w), wa: $('[data-sf-out="wa"]', w) };
    var r = { top: $('[data-sf-r="top"]', w), pant: $('[data-sf-r="pant"]', w), len: $('[data-sf-r="len"]', w) };
    var shop = $('[data-sf-shop]', w), sz = $('[data-sf-size]', w);
    function pick(list, key, v) { if (!list.length) return '—'; for (var i = 0; i < list.length; i++) if (list[i][key] >= v) return list[i].s; return list[list.length - 1].s; }
    function set(el, v) { if (!el || el.textContent === v) return; el.textContent = v; if (!RM) { el.classList.add('is-bump'); setTimeout(function () { el.classList.remove('is-bump'); }, 260); } }
    function calc() {
      var cut = ($('input[name^="sf-cut"]:checked', w) || {}).value || 'w', ease = parseFloat(($('input[name^="sf-fit"]:checked', w) || {}).value || 0);
      var c = +inp.c.value, wa = +inp.wa.value, h = +inp.h.value, L = CH[cut] || [];
      if (out.c) out.c.textContent = c + ' in'; if (out.wa) out.wa.textContent = wa + ' in';
      var top = pick(L, 'c', c + ease), pant = pick(L, 'w', wa + ease);
      var len = h <= petite ? r.len.getAttribute('data-l-p') : h >= tall ? r.len.getAttribute('data-l-t') : r.len.getAttribute('data-l-r');
      set(r.top, top); set(r.pant, pant); set(r.len, len || '');
      if (sz) sz.textContent = top; if (shop) shop.href = base + (base.indexOf('?') > -1 ? '&' : '?') + 'filter.v.option.size=' + encodeURIComponent(top);
    }
    $$('input,select', w).forEach(function (x) { on(x, 'input', calc); on(x, 'change', calc); });
    on($('[data-sf-form]', w), 'submit', function (e) { e.preventDefault(); });
    calc();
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
  var syncFtr = function () { $$('.df__acc').forEach(function (d) { if (mqF.matches) d.removeAttribute('open'); else d.setAttribute('open', ''); }); };
  syncFtr(); if (mqF.addEventListener) mqF.addEventListener('change', syncFtr);
  /* ---------- Datum header: scroll progress line, '/' shortcut, mobile drill-down ---------- */
  (function () {
    var bar = $('[data-scroll-progress]');
    if (bar) {
      var raf = 0;
      var upd = function () { raf = 0; var h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')'; };
      on(window, 'scroll', function () { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true }); upd();
    }
    on(document, 'keydown', function (e) {
      var tg = e.target, typing = tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.tagName === 'SELECT' || tg.isContentEditable);
      if (!typing && (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k'))) { var t = $('[data-search-toggle]'); if (t && t.offsetParent !== null) { e.preventDefault(); openSearch(); } else if (t) { e.preventDefault(); openSearch(); } }
    });
    var nav = $('[data-mnav]'); if (!nav) return;
    function show(id, back) {
      var cur = $('.mpanel.is-active', nav), next = $('[data-mpanel="' + id + '"]', nav); if (!next || cur === next) return;
      next.hidden = false; next.classList.add(back ? 'from-left' : 'from-right');
      requestAnimationFrame(function () { requestAnimationFrame(function () { next.classList.add('is-active'); next.classList.remove('from-left', 'from-right'); cur.classList.remove('is-active'); cur.classList.add(back ? 'to-right' : 'to-left'); }); });
      setTimeout(function () { cur.hidden = true; cur.classList.remove('to-left', 'to-right'); }, 380);
      nav.scrollTop = 0;
      var f = $(back ? '[data-mpanel-open="' + (show.last || '') + '"]' : '[data-mpanel-back]', next) || $('a,button', next); if (f) setTimeout(function () { f.focus({ preventScroll: true }); }, 60);
    }
    $$('[data-mpanel-open]', nav).forEach(function (b) { on(b, 'click', function () { show.last = b.getAttribute('data-mpanel-open'); show(show.last); }); });
    $$('[data-mpanel-back]', nav).forEach(function (b) { on(b, 'click', function () { show('root', true); }); });
    var dr = $('#menu-drawer'); if (dr && 'MutationObserver' in window) new MutationObserver(function () { if (dr.hidden) { $$('.mpanel', nav).forEach(function (p) { var r = p.getAttribute('data-mpanel') === 'root'; p.hidden = !r; p.classList.toggle('is-active', r); }); } }).observe(dr, { attributes: true, attributeFilter: ['hidden'] });
  })();
  /* ---------- Datum footer: live support-desk status, bulletin topics -> customer tags ---------- */
  $$('[data-desk]').forEach(function (d) {
    var o = parseInt(d.getAttribute('data-desk-open'), 10), c = parseInt(d.getAttribute('data-desk-close'), 10), days = (d.getAttribute('data-desk-days') || '').split(',').map(function (x) { return parseInt(x, 10); });
    var lab = $('[data-desk-label]', d);
    function tick() { var n = new Date(), h = n.getHours() + n.getMinutes() / 60, open = days.indexOf(n.getDay()) > -1 && h >= o && h < c; d.classList.toggle('is-closed', !open); if (lab) lab.textContent = lab.getAttribute(open ? 'data-open-label' : 'data-closed-label'); }
    tick(); setInterval(tick, 60000);
  });
  $$('.df__form').forEach(function (f) {
    var tags = $('[data-nl-tags]', f); if (!tags) return;
    function sync() { tags.value = ['newsletter'].concat($$('[data-nl-topic]:checked', f).map(function (c) { return 'topic-' + c.value; })).join(','); }
    $$('[data-nl-topic]', f).forEach(function (c) { on(c, 'change', sync); }); sync();
  });
  /* ================= Datum industry sections ================= */
  var J = function (el) { try { return el ? JSON.parse(el.textContent) : null; } catch (e) { return null; } };
  var int = function (v, d) { var n = parseInt(v, 10); return isNaN(n) ? (d || 0) : n; };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  function tabset(btns, panels, onPick, cls) {
    cls = cls || 'is-active';
    btns.forEach(function (b, i) {
      on(b, 'click', function () {
        btns.forEach(function (x, j) { var a = j === i; x.classList.toggle(cls, a); if (x.getAttribute('role') === 'tab') { x.setAttribute('aria-selected', a); x.tabIndex = a ? 0 : -1; } else x.setAttribute('aria-pressed', a); });
        panels.forEach(function (p, j) { p.hidden = j !== i; });
        if (onPick) onPick(i);
      });
      on(b, 'keydown', function (e) {
        var k = e.key, n = btns.length, to = -1;
        if (k === 'ArrowDown' || k === 'ArrowRight') to = (i + 1) % n; else if (k === 'ArrowUp' || k === 'ArrowLeft') to = (i - 1 + n) % n; else if (k === 'Home') to = 0; else if (k === 'End') to = n - 1;
        if (to > -1) { e.preventDefault(); btns[to].focus(); btns[to].click(); }
      });
    });
  }
  function pickVariant(p, opt1, opt2) {
    if (!p || !p.v) return null;
    var m = p.v.filter(function (v) { return (opt1 == null || v.o1 === opt1) && (opt2 == null || v.o2 === opt2); });
    return m.filter(function (v) { return v.a; })[0] || m[0] || null;
  }

  /* ---------- hazard finder ---------- */
  $$('[data-hf]').forEach(function (w) {
    var panels = $$('[data-hf-panel]', w);
    tabset($$('[data-hf-tab]', w), panels);
    panels.forEach(function (p) {
      var segs = $$('[data-hf-sev]', p), items = $$('.hf__item', p), cnt = $('[data-hf-count]', p), empty = $('[data-hf-empty]', p);
      function apply(min) {
        var n = 0;
        items.forEach(function (it) { var ok = int(it.getAttribute('data-level'), 1) >= min; it.hidden = !ok; if (ok) n++; it.classList.toggle('is-o3', ok && n > 3); it.classList.toggle('is-o4', ok && n > 4); });
        if (cnt) cnt.textContent = n + ' of ' + items.length + ' rated L' + min + '+';
        if (empty) empty.hidden = n > 0;
      }
      segs.forEach(function (s) { on(s, 'click', function () { segs.forEach(function (x) { var a = x === s; x.classList.toggle('is-on', a); x.setAttribute('aria-checked', a); }); apply(int(s.getAttribute('data-hf-sev'), 1)); }); });
      var cur = segs.filter(function (s) { return s.classList.contains('is-on'); })[0] || segs[0];
      if (cur) apply(int(cur.getAttribute('data-hf-sev'), 1));
    });
  });

  /* ---------- plant map ---------- */
  $$('[data-pm]').forEach(function (w) {
    var panels = $$('[data-pm-panel]', w);
    tabset($$('[data-pm-zone]', w), panels);
    panels.forEach(function (p) {
      var list = $('[data-kit]', p), btn = $('[data-kit-add]', p), tot = $('[data-kit-total]', p);
      var sel = function () { return $$('[data-kit-line]', list).filter(function (c) { return c.checked && !c.disabled; }); };
      function upd() { var s = sel(), t = 0; s.forEach(function (c) { t += int(c.getAttribute('data-price')); }); if (tot) tot.textContent = s.length ? s.length + ' · ' + money(t) : ''; if (btn) btn.disabled = !s.length; }
      on(list, 'change', upd); upd();
      on(btn, 'click', function () { Cart.addMany(sel().map(function (c) { return { id: int(c.getAttribute('data-id')), quantity: 1 }; }), btn); });
    });
  });

  /* ---------- kit builder by role ---------- */
  $$('[data-kb]').forEach(function (w) {
    var panels = $$('[data-kb-panel]', w), nIn = $('[data-kb-n]', w), tot = $('[data-kb-total]', w), lines = $('[data-kb-lines]', w), add = $('[data-kb-add]', w), cur = 0;
    var items = panels.map(function (p) {
      return $$('[data-kb-item]', p).map(function (li) {
        var d = J($('[data-kb-json]', li)) || { v: [] }, sel = $('[data-kb-variant]', li), chk = $('[data-kb-on]', li), pr = $('[data-kb-price]', li);
        var it = { chk: chk, variant: function () { var id = sel ? int(sel.value) : (d.v[0] && d.v[0].id); return d.v.filter(function (v) { return v.id === id; })[0] || d.v[0]; } };
        on(sel, 'change', function () { var v = it.variant(); if (v && pr) pr.textContent = money(v.p); calc(); });
        on(chk, 'change', function () { li.classList.toggle('is-off', !chk.checked); calc(); });
        return it;
      });
    });
    function n() { return clamp(int(nIn.value, 1), 1, 99); }
    function calc() {
      var t = 0, c = 0; (items[cur] || []).forEach(function (it) { var v = it.variant(); if (it.chk.checked && v && v.a !== false) { t += v.p; c++; } });
      tot.textContent = money(t * n()); if (lines) lines.textContent = c + ' × ' + n(); add.disabled = !c;
    }
    tabset($$('[data-kb-tab]', w), panels, function (i) { cur = i; calc(); });
    on($('[data-kb-minus]', w), 'click', function () { nIn.value = clamp(n() - 1, 1, 99); calc(); });
    on($('[data-kb-plus]', w), 'click', function () { nIn.value = clamp(n() + 1, 1, 99); calc(); });
    on(nIn, 'input', calc); on(nIn, 'change', function () { nIn.value = n(); calc(); });
    on(add, 'click', function () { var q = n(); Cart.addMany((items[cur] || []).filter(function (it) { return it.chk.checked; }).map(function (it) { var v = it.variant(); return v && v.a !== false ? { id: v.id, quantity: q } : null; }), add); });
    calc();
  });

  /* ---------- EN 388 decoder ---------- */
  $$('[data-sd]').forEach(function (w) {
    var sec = w.closest('section') || document, L = J($('[data-sd-labels]', sec)) || {};
    var inp = $('[data-sd-input]', w), rows = $('[data-sd-rows]', w), dg = $('[data-sd-digits]', w), err = $('[data-sd-err]', w), link = $('[data-sd-link]', w);
    var U = { abrasion: ['', '100 cycles', '500 cycles', '2,000 cycles', '8,000 cycles'], blade: ['', 'index 1.2', 'index 2.5', 'index 5.0', 'index 10', 'index 20'], tear: ['', '10 N', '25 N', '50 N', '75 N'], puncture: ['', '20 N', '60 N', '100 N', '150 N'], iso: ['', '2 N', '5 N', '10 N', '15 N', '22 N', '30 N'] };
    var SPEC = [{ k: 'abrasion', re: /[0-4X]/, max: 4 }, { k: 'blade', re: /[0-5X]/, max: 5 }, { k: 'tear', re: /[0-4X]/, max: 4 }, { k: 'puncture', re: /[0-4X]/, max: 4 }, { k: 'iso', re: /[A-FX]/, max: 6, iso: true }];
    function row(c, label, pct, note) { return '<div class="sd__row"><dt><span class="mono">' + esc(c) + '</span>' + esc(label) + '</dt><dd><span class="sd__bar" style="--p:' + pct + '%"><i></i></span><small>' + esc(note) + '</small></dd></div>'; }
    function render() {
      var code = (inp.value || '').toUpperCase().replace(/[^0-9A-FXP]/g, '').slice(0, 6);
      if (inp.value !== code) inp.value = code;
      var ok = code.length === 5 || code.length === 6;
      for (var i = 0; i < 5 && ok; i++) if (!SPEC[i].re.test(code[i] || '')) ok = false;
      if (ok && code.length === 6 && code[5] !== 'P') ok = false;
      err.hidden = ok || !code.length; dg.innerHTML = ''; rows.innerHTML = '';
      if (link) link.hidden = !ok; if (!ok) return;
      SPEC.forEach(function (s, i) {
        var c = code[i], lv = c === 'X' ? 0 : (s.iso ? 'ABCDEF'.indexOf(c) + 1 : int(c)), pct = Math.round(lv / s.max * 100);
        dg.insertAdjacentHTML('beforeend', '<span class="sd__d' + (c === 'X' ? ' is-x' : '') + '" style="--p:' + pct + '%">' + esc(c) + '</span>');
        rows.insertAdjacentHTML('beforeend', row(c, L[s.k] || s.k, pct, c === 'X' ? (L.untested || 'Not tested') : (s.iso ? c : lv + '/' + s.max) + (U[s.k][lv] ? ' · ' + U[s.k][lv] : '')));
      });
      if (code[5] === 'P') { dg.insertAdjacentHTML('beforeend', '<span class="sd__d is-p" style="--p:100%">P</span>'); rows.insertAdjacentHTML('beforeend', row('P', L.impact || 'Impact', 100, (L.passed || 'Passed') + ' · EN 13594')); }
    }
    on(inp, 'input', render);
    $$('[data-sd-ex]', w).forEach(function (b) { on(b, 'click', function () { inp.value = b.getAttribute('data-sd-ex'); render(); }); });
    render();
  });

  /* ---------- LOTO station builder ---------- */
  $$('[data-lo]').forEach(function (w) {
    var P = J($('[data-lo-json]', w)) || {}, rows = $('[data-lo-rows]', w), tot = $('[data-lo-total]', w), add = $('[data-lo-add]', w);
    var A = function (k) { return int(w.getAttribute('data-' + k)); };
    var st = { type: 'wall' }, lines = [];
    var cols = P.lock && P.lock.v ? P.lock.v.map(function (v) { return v.o1; }).filter(function (c, i, a) { return c && a.indexOf(c) === i; }) : [];
    st.colour = cols[0] || null;
    var cw = $('[data-lo-colours]', w), cn = $('[data-lo-colour-name]', w);
    cw.innerHTML = cols.map(function (c, i) { return '<button type="button" class="sw sw--lg' + (i ? '' : ' is-on') + '" style="background:' + esc(swatchColor(c)) + '" aria-pressed="' + (!i) + '" aria-label="' + esc(c) + '" data-c="' + esc(c) + '"></button>'; }).join('');
    var cbs = $$('[data-c]', cw);
    cbs.forEach(function (b) { on(b, 'click', function () { cbs.forEach(function (x) { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); }); st.colour = b.getAttribute('data-c'); calc(); }); });
    ['points', 'staff'].forEach(function (k) {
      var i = $('[data-lo-in="' + k + '"]', w); st[k] = int(i.value, 1);
      var set = function (v) { st[k] = clamp(v, 1, 200); i.value = st[k]; calc(); };
      on(i, 'input', function () { st[k] = clamp(int(i.value, 1), 1, 200); calc(); });
      on(i, 'change', function () { set(int(i.value, 1)); });
      on($('[data-lo-dec="' + k + '"]', w), 'click', function () { set(st[k] - 1); });
      on($('[data-lo-inc="' + k + '"]', w), 'click', function () { set(st[k] + 1); });
    });
    var segs = $$('[data-lo-type]', w);
    segs.forEach(function (s) { on(s, 'click', function () { segs.forEach(function (x) { var a = x === s; x.classList.toggle('is-on', a); x.setAttribute('aria-checked', a); }); st.type = s.getAttribute('data-lo-type'); calc(); }); });
    function calc() {
      var locks = Math.ceil(st.staff * (1 + A('spare') / 100)), single = P.lock && P.lock.v && P.lock.v[0] ? P.lock.v[0].o2 : null;
      var stn = st.type === 'box' ? P.box : P.wall;
      lines = [
        { p: P.lock, v: pickVariant(P.lock, st.colour, single), q: locks, note: st.colour || '' },
        { p: P.hasp, v: pickVariant(P.hasp), q: Math.ceil(st.points / Math.max(1, A('per-hasp'))) },
        { p: P.kit, v: pickVariant(P.kit), q: Math.ceil(st.points / Math.max(1, A('per-kit'))) },
        { p: P.tags, v: pickVariant(P.tags), q: Math.ceil(st.staff * A('tags-per') / Math.max(1, A('tag-pack'))) },
        { p: stn, v: pickVariant(stn), q: 1 }
      ].filter(function (l) { return l.p && l.v && l.q > 0; });
      var t = 0;
      rows.innerHTML = lines.map(function (l) { var s = l.v.p * l.q; t += s; return '<tr><th scope="row"><a href="' + esc(l.p.u) + '">' + esc(l.p.t) + '</a>' + (l.note ? '<small>' + esc(l.note) + '</small>' : '') + '</th><td class="mono">' + l.q + '</td><td class="mono">' + money(s) + '</td></tr>'; }).join('');
      if (cn) cn.textContent = st.colour ? st.colour + ' · ' + locks : '';
      tot.textContent = money(t); add.disabled = !lines.length;
    }
    on(add, 'click', function () { Cart.addMany(lines.map(function (l) { return { id: l.v.id, quantity: l.q }; }), add); });
    calc();
  });

  /* ---------- days-since counter ---------- */
  $$('[data-lti]').forEach(function (el) {
    var d = new Date(el.getAttribute('data-lti') + 'T00:00:00'), o = $('[data-lti-days]', el);
    if (isNaN(d.getTime())) { el.hidden = true; return; }
    o.textContent = Math.max(0, Math.floor((Date.now() - d.getTime()) / 864e5)).toLocaleString('en-US');
  });

  /* ---------- sign configurator ---------- */
  var PICTO = {
    mandatory: { 'Eye protection': '<path d="M4 11h16M5 11a3.2 3.2 0 0 0 6.4 0M12.6 11a3.2 3.2 0 0 0 6.4 0"/>', 'Ear protection': '<path d="M6 13v-2a6 6 0 0 1 12 0v2"/><rect x="4" y="12" width="4" height="6" rx="1.5"/><rect x="16" y="12" width="4" height="6" rx="1.5"/>', 'Gloves': '<path d="M8 20v-6l-2-3 1-1 2 2V5.5a1 1 0 0 1 2 0V10V4.5a1 1 0 0 1 2 0V10V5a1 1 0 0 1 2 0v5.5V7a1 1 0 0 1 2 0v7l-2 6z"/>', 'Safety footwear': '<path d="M5 6h5v7l7 2a2 2 0 0 1 2 2v1H5zM5 16h14"/>' },
    prohibition: { 'No entry': '<circle cx="12" cy="6" r="1.8"/><path d="M12 8.5v6M9 11h6M12 14.5l-2.5 5M12 14.5l2.5 5"/>', 'No smoking': '<rect x="4" y="11" width="13" height="3"/><path d="M19 11v3M17 5c0 2 2 2 2 4"/>', 'No mobile phones': '<rect x="8" y="4" width="8" height="16" rx="1.5"/><path d="M11 17h2"/>' },
    warning: { 'Electricity': '<path d="M13 4l-5 9h4l-1 7 5-9h-4z"/>', 'Forklift trucks': '<path d="M5 17v-7h5l2 4v3M15 6v11M15 15h4M4 17h11"/><circle cx="7" cy="18" r="1.5"/><circle cx="12" cy="18" r="1.5"/>', 'Hot surface': '<path d="M5 18h14M8 15c-1-2 1-3 0-6M12 15c-1-2 1-3 0-6M16 15c-1-2 1-3 0-6"/>', 'General warning': '<path d="M12 7v7M12 16.5v1"/>' },
    safe: { 'First aid': '<path d="M10 5h4v5h5v4h-5v5h-4v-5H5v-4h5z"/>', 'Eyewash': '<circle cx="12" cy="13" r="3"/><path d="M6 13c2-3 10-3 12 0-2 3-10 3-12 0M12 4v4M9 5l1 2M15 5l-1 2"/>', 'Emergency exit': '<circle cx="13" cy="5" r="1.6"/><path d="M8 11l3-3 3 2 2 3M11 8l-1 5 3 2v4M10 13l-3 5M16 13h3"/>' },
    fire: { 'Fire extinguisher': '<rect x="9" y="8" width="6" height="12" rx="2"/><path d="M12 8V5h-2M12 5l4-1v3M9 11H7l-1 3"/>', 'Fire alarm': '<rect x="6" y="6" width="12" height="12" rx="1"/><circle cx="12" cy="12" r="3"/>', 'Fire hose': '<circle cx="11" cy="12" r="6"/><circle cx="11" cy="12" r="2.5"/><path d="M17 12h3v4"/>' }
  };
  var SC_COLOUR = { mandatory: 'Blue', prohibition: 'Red', warning: 'Yellow', safe: 'Green', fire: 'Red' };
  var SC_DIM = { A4: '297 × 210 mm', A3: '420 × 297 mm', A2: '594 × 420 mm' };
  function chipGroup(grp, b) { grp.forEach(function (x) { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); }); }
  $$('[data-sc]').forEach(function (w) {
    var P = J($('[data-sc-json]', w)), sign = $('[data-sc-sign]', w), band = $('[data-sc-band]', w), pic = $('[data-sc-picto]', w), txt = $('[data-sc-text]', w), dim = $('[data-sc-dim]', w);
    var inp = $('[data-sc-input]', w), cnt = $('[data-sc-count]', w), pw = $('[data-sc-pictos]', w), sw = $('[data-sc-sizes]', w), price = $('[data-sc-price]', w), add = $('[data-sc-add]', w);
    var cats = $$('[data-sc-cat]', w), mats = $$('[data-sc-mat]', w);
    var sizes = P && P.v ? P.v.map(function (v) { return v.o2; }).filter(function (c, i, a) { return c && a.indexOf(c) === i; }) : [];
    if (!sizes.length) sizes = ['A4', 'A3', 'A2'];
    var st = { cat: 'mandatory', picto: null, size: sizes[1] || sizes[0], mat: mats[0] ? mats[0].getAttribute('data-sc-mat') : '' };
    function buildPictos() {
      var keys = Object.keys(PICTO[st.cat]); if (keys.indexOf(st.picto) < 0) st.picto = keys[0];
      pw.innerHTML = keys.map(function (k) { return '<button type="button" class="chip' + (k === st.picto ? ' is-on' : '') + '" aria-pressed="' + (k === st.picto) + '" data-k="' + esc(k) + '">' + esc(k) + '</button>'; }).join('');
      var bs = $$('[data-k]', pw); bs.forEach(function (b) { on(b, 'click', function () { chipGroup(bs, b); st.picto = b.getAttribute('data-k'); draw(); }); });
    }
    sw.innerHTML = sizes.map(function (s) { return '<button type="button" class="chip mono' + (s === st.size ? ' is-on' : '') + '" aria-pressed="' + (s === st.size) + '" data-s="' + esc(s) + '">' + esc(s) + '</button>'; }).join('');
    var sbs = $$('[data-s]', sw); sbs.forEach(function (b) { on(b, 'click', function () { chipGroup(sbs, b); st.size = b.getAttribute('data-s'); draw(); }); });
    cats.forEach(function (b) { on(b, 'click', function () { chipGroup(cats, b); st.cat = b.getAttribute('data-sc-cat'); band.textContent = b.textContent; buildPictos(); draw(); }); });
    mats.forEach(function (b) { on(b, 'click', function () { chipGroup(mats, b); st.mat = b.getAttribute('data-sc-mat'); }); });
    function variant() { return pickVariant(P, SC_COLOUR[st.cat], st.size) || pickVariant(P, null, st.size); }
    function draw() {
      sign.setAttribute('data-cat', st.cat); sign.setAttribute('data-size', st.size);
      pic.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (PICTO[st.cat][st.picto] || '') + '</svg>';
      txt.textContent = inp.value || '\u00a0'; if (cnt) cnt.textContent = (inp.value || '').length + '/40';
      if (dim) dim.textContent = st.size + ' · ' + (SC_DIM[st.size] || '');
      var v = variant(); if (v && price) price.textContent = money(v.p); if (add) add.disabled = !v || v.a === false;
    }
    on(inp, 'input', draw);
    on(add, 'click', function () {
      var v = variant(); if (!v) return; var cat = cats.filter(function (c) { return c.classList.contains('is-on'); })[0];
      Cart.addMany([{ id: v.id, quantity: 1, properties: { Category: cat ? cat.textContent.trim() : st.cat, Pictogram: st.picto, Wording: inp.value, Material: st.mat } }], add);
    });
    buildPictos(); draw();
  });

  /* ---------- consumables planner ---------- */
  $$('[data-cp]').forEach(function (w) {
    var items = $$('[data-cp-item]', w).map(J), weeks = int(w.getAttribute('data-weeks'), 4), cur = 0, packs = 0, v = null;
    var ins = {}; $$('[data-cp-in]', w).forEach(function (i) { ins[i.getAttribute('data-cp-in')] = i; });
    var out = function (k) { return $('[data-cp-out="' + k + '"]', w); };
    var packsEl = $('[data-cp-packs]', w), packsL = $('[data-cp-packs-label]', w), reo = $('[data-cp-reorder]', w), per = $('[data-cp-per]', w), add = $('[data-cp-add]', w), tot = $('[data-cp-total]', w), usesL = $('[data-cp-uses-label]', w);
    function calc() {
      var it = items[cur]; if (!it) return;
      var W = int(ins.workers.value), Uu = int(ins.uses.value), S = int(ins.shifts.value);
      out('workers').textContent = W; out('uses').textContent = Uu; out('shifts').textContent = S;
      var perMonth = W * Uu * it.per * S * weeks; packs = Math.max(1, Math.ceil(perMonth / Math.max(1, it.pack)));
      v = pickVariant(it.p); var pr = v ? v.p : 0;
      packsEl.textContent = packs; packsL.textContent = ' ' + it.unit;
      var perDay = perMonth / (weeks * 7), days = perDay ? Math.floor(packs * it.pack / perDay) : 0, lead = Math.max(0, days - 5);
      reo.textContent = new Date(Date.now() + lead * 864e5).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' · ' + lead + ' d';
      per.textContent = money(Math.round(packs * pr / Math.max(1, W)));
      tot.textContent = money(packs * pr); add.disabled = !v;
    }
    function setItem(i) { cur = i; var it = items[i]; if (it) { ins.uses.value = it.uses; if (usesL && it.usesLabel) usesL.textContent = it.usesLabel; } calc(); }
    tabset($$('[data-cp-tab]', w), [], setItem, 'is-on');
    Object.keys(ins).forEach(function (k) { on(ins[k], 'input', calc); });
    on(add, 'click', function () { if (v) Cart.addMany([{ id: v.id, quantity: packs }], add); });
    setItem(0);
  });
  /* ---------- boot ---------- */
  initSwatches(document);
  Cart.load().catch(function () {});
  WL.sync(); CMP.sync();
  window.Datum.cart = Cart;
})();
