/* Quad theme JS — shared by the HTML preview (mode "preview", localStorage cart) and Shopify (mode "shopify", AJAX cart API). */
(function () {
  'use strict';
  var Q = window.Quad = window.Quad || {};
  Q.mode = Q.mode || 'shopify';
  Q.routes = Q.routes || { root: '/', cart: '/cart', cart_add: '/cart/add', cart_change: '/cart/change', search: '/search', predictive: '/search/suggest' };
  Q.str = Object.assign({ added: 'Added to cart', wl_added: 'Saved to wishlist', wl_removed: 'Removed from wishlist', soldout: 'Sold out', add: 'Add to cart', unavailable: 'Unavailable', empty: 'Your cart is empty', remove: 'Remove', no_results: 'No products found', view_all: 'View all results', free_ship_done: 'You have unlocked free shipping!', free_ship_left: 'You are {{ amount }} away from free shipping', in_stock: 'In stock, ready to ship', low_stock: 'Only {{ count }} left', out_stock: 'Out of stock', copied: 'Link copied' }, Q.str || {});
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ICON_HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.4C1.4 7.6 3.6 4 7.2 4c2 0 3.6 1.1 4.8 2.8C13.2 5.1 14.8 4 16.8 4c3.6 0 5.8 3.6 4.5 7.1-1.8 4.8-9.3 9.4-9.3 9.4z"/></svg>';
  var ICON_X = '<svg class="ico ico--sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  var ICON_BAG = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>';
  var ICON_CHECK = '<svg class="ico ico--sm" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>';

  /* ---------- money ---------- */
  Q.money = function (cents) {
    cents = Number(cents) || 0;
    var fmt = Q.moneyFormat || '${{amount}}';
    var f = function (n, d, ts, ds) { var s = (n / 100).toFixed(d).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ts); return s.join(d ? ds : ''); };
    return fmt.replace(/\{\{\s*(\w+)\s*\}\}/, function (m, k) {
      if (k === 'amount_no_decimals') return f(cents, 0, ',', '.');
      if (k === 'amount_with_comma_separator') return f(cents, 2, '.', ',');
      if (k === 'amount_no_decimals_with_comma_separator') return f(cents, 0, '.', ',');
      if (k === 'amount_with_apostrophe_separator') return f(cents, 2, "'", '.');
      return f(cents, 2, ',', '.');
    });
  };
  var toast = function (msg) {
    var t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.innerHTML = ICON_CHECK + '<span>' + esc(msg) + '</span>'; t.classList.add('is-on');
    clearTimeout(t._t); t._t = setTimeout(function () { t.classList.remove('is-on'); }, 2600);
  };
  Q.toast = toast;

  /* ---------- drawers ---------- */
  var openDrawer = function (id) { var d = document.getElementById(id); if (!d) return; d.classList.add('is-open'); d.setAttribute('aria-hidden', 'false'); document.documentElement.style.overflow = 'hidden'; var f = d.querySelector('button,a,input'); if (f) setTimeout(function () { f.focus(); }, 60); };
  var closeDrawers = function () { $$('.drawer.is-open').forEach(function (d) { d.classList.remove('is-open'); d.setAttribute('aria-hidden', 'true'); }); document.documentElement.style.overflow = ''; closeFilters(); };
  Q.openDrawer = openDrawer;
  document.addEventListener('click', function (e) {
    var o = e.target.closest('[data-open-drawer]'); if (o) { e.preventDefault(); openDrawer(o.getAttribute('data-open-drawer')); if (o.getAttribute('data-open-drawer') === 'cart-drawer') Cart.render(); }
    if (e.target.closest('[data-close-drawer]')) { e.preventDefault(); closeDrawers(); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeDrawers(); closeSearch(); $$('.modal.is-open').forEach(function (m) { m.classList.remove('is-open'); }); } });

  /* ---------- announcement ---------- */
  $$('[data-announce]').forEach(function (bar) {
    var msgs = $$('.announce__msg', bar); if (msgs.length < 2) return;
    var i = 0, speed = (parseInt(bar.getAttribute('data-speed'), 10) || 5) * 1000, timer;
    var show = function (n) { msgs[i].classList.remove('is-active'); i = (n + msgs.length) % msgs.length; msgs[i].classList.add('is-active'); };
    var play = function () { if (bar.getAttribute('data-autoplay') === 'false') return; clearInterval(timer); timer = setInterval(function () { show(i + 1); }, speed); };
    $$('[data-announce-prev]', bar).forEach(function (b) { b.addEventListener('click', function () { show(i - 1); play(); }); });
    $$('[data-announce-next]', bar).forEach(function (b) { b.addEventListener('click', function () { show(i + 1); play(); }); });
    bar.addEventListener('mouseenter', function () { clearInterval(timer); }); bar.addEventListener('mouseleave', play); play();
  });

  /* ---------- sticky header ---------- */
  var hdr = $('.site-header');
  var onScroll = function () { var y = window.scrollY; if (hdr) hdr.classList.toggle('is-scrolled', y > 10); var bt = $('.back-top'); if (bt) bt.classList.toggle('is-on', y > 900); var sa = $('.sticky-atc'), atc = $('[data-main-atc]'); if (sa && atc) { var r = atc.getBoundingClientRect(); sa.classList.toggle('is-visible', r.bottom < 0); } };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  document.addEventListener('click', function (e) { if (e.target.closest('.back-top')) window.scrollTo({ top: 0, behavior: 'smooth' }); });

  /* ---------- search + predictive ---------- */
  var sp = $('#search-panel');
  var closeSearch = function () { if (sp) { sp.classList.remove('is-open'); $$('[data-search-toggle]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); }); } };
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-search-toggle]');
    if (t && sp) { e.preventDefault(); var open = !sp.classList.contains('is-open'); sp.classList.toggle('is-open', open); t.setAttribute('aria-expanded', open); if (open) { var inp = $('input[type=search]', sp); setTimeout(function () { inp && inp.focus(); }, 30); } return; }
    if (sp && sp.classList.contains('is-open') && !e.target.closest('#search-panel') && !e.target.closest('.site-header')) closeSearch();
  });
  var previewSearch = function (q) {
    q = q.toLowerCase().trim(); var cat = window.QUAD_CATALOG || [];
    return cat.filter(function (p) { return (p.title + ' ' + p.type + ' ' + p.tags.join(' ') + ' ' + p.collection_titles.join(' ')).toLowerCase().indexOf(q) > -1; });
  };
  Q.previewSearch = previewSearch;
  $$('[data-predictive]').forEach(function (form) {
    var input = $('input[type=search]', form), out = $('[data-predictive-results]', form.parentNode) || $('[data-predictive-results]'), timer;
    if (!input || !out) return;
    var render = function (items, q) {
      if (!q) { out.innerHTML = ''; return; }
      if (!items.length) { out.innerHTML = '<p class="predictive__empty">' + esc(Q.str.no_results) + ' “' + esc(q) + '”</p>'; return; }
      out.innerHTML = items.slice(0, 6).map(function (p) { return '<a href="' + esc(p.url) + '"><img src="' + esc(p.image) + '" alt="" loading="lazy" width="56" height="56"><span><strong>' + esc(p.title) + '</strong><small>' + Q.money(p.price) + '</small></span></a>'; }).join('') +
        '<a href="' + esc(form.getAttribute('action')) + '?q=' + encodeURIComponent(q) + (Q.mode === 'shopify' ? '&type=product' : '') + '" class="chip" style="align-self:center;justify-content:center">' + esc(Q.str.view_all) + ' →</a>';
    };
    input.setAttribute('autocomplete', 'off');
    input.addEventListener('input', function () {
      var q = input.value.trim(); clearTimeout(timer);
      timer = setTimeout(function () {
        if (q.length < 2) { render([], ''); return; }
        if (Q.mode === 'preview') { render(previewSearch(q), q); return; }
        fetch(Q.routes.predictive + '.json?q=' + encodeURIComponent(q) + '&resources[type]=product&resources[limit]=6&resources[options][unavailable_products]=last').then(function (r) { return r.json(); }).then(function (j) {
          var ps = ((j.resources || {}).results || {}).products || [];
          render(ps.map(function (p) { return { url: p.url, title: p.title, image: p.featured_image && p.featured_image.url ? p.featured_image.url + (p.featured_image.url.indexOf('?') > -1 ? '&' : '?') + 'width=120' : p.image, price: Math.round(parseFloat(p.price) * 100) }; }), q);
        }).catch(function () { });
      }, 180);
    });
  });

  /* ---------- hero slideshow ---------- */
  $$('[data-hero]').forEach(function (hero) {
    var slides = $$('.hero__slide', hero), dots = $$('.hero__dot', hero), i = 0, timer;
    if (slides.length < 2) return;
    var speed = (parseInt(hero.getAttribute('data-speed'), 10) || 6) * 1000; hero.style.setProperty('--hero-speed', speed / 1000 + 's');
    var go = function (n) { slides[i].classList.remove('is-active'); dots[i] && dots[i].classList.remove('is-active'); i = (n + slides.length) % slides.length; slides[i].classList.add('is-active'); if (dots[i]) { dots[i].classList.remove('is-active'); void dots[i].offsetWidth; dots[i].classList.add('is-active'); } };
    var play = function () { if (hero.getAttribute('data-autoplay') === 'false') return; clearInterval(timer); timer = setInterval(function () { go(i + 1); }, speed); };
    dots.forEach(function (d, n) { d.addEventListener('click', function () { go(n); play(); }); });
    $$('[data-hero-prev]', hero).forEach(function (b) { b.addEventListener('click', function () { go(i - 1); play(); }); });
    $$('[data-hero-next]', hero).forEach(function (b) { b.addEventListener('click', function () { go(i + 1); play(); }); });
    hero.addEventListener('mouseenter', function () { hero.classList.add('is-paused'); clearInterval(timer); });
    hero.addEventListener('mouseleave', function () { hero.classList.remove('is-paused'); play(); });
    var sx = null; hero.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 45) { go(i + (dx < 0 ? 1 : -1)); play(); } sx = null; });
    play();
  });

  /* ---------- carousels (products / testimonials) ---------- */
  $$('[data-carousel]').forEach(function (c) {
    var track = $('[data-track]', c), prev = $('[data-prev]', c), next = $('[data-next]', c); if (!track) return;
    var step = function () { var it = track.children[0]; return it ? it.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 16) : 300; };
    var upd = function () { if (prev) prev.disabled = track.scrollLeft < 5; if (next) next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 5; };
    prev && prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
    next && next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: 'smooth' }); });
    track.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd();
  });

  /* ---------- tabs ---------- */
  $$('[data-tabs]').forEach(function (w) {
    var tabs = $$('.tab', w);
    tabs.forEach(function (t) { t.addEventListener('click', function () { tabs.forEach(function (x) { x.classList.toggle('is-active', x === t); x.setAttribute('aria-selected', x === t); }); $$('.tab-panel', w).forEach(function (p) { p.hidden = p.id !== t.getAttribute('aria-controls'); }); }); });
  });

  /* ---------- video ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-video-play]'); if (!b) return;
    var frame = b.closest('.video-frame'), src = frame.getAttribute('data-src') || '', type = frame.getAttribute('data-type');
    var v = frame.querySelector('video');
    if (v) { v.controls = true; v.play(); frame.classList.add('is-playing'); return; }
    var url = src;
    if (type === 'youtube') url = 'https://www.youtube-nocookie.com/embed/' + frame.getAttribute('data-id') + '?autoplay=1&rel=0&playsinline=1';
    if (type === 'vimeo') url = 'https://player.vimeo.com/video/' + frame.getAttribute('data-id') + '?autoplay=1';
    if (!url) return;
    var ifr = document.createElement('iframe'); ifr.src = url; ifr.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; ifr.allowFullscreen = true; ifr.title = frame.getAttribute('data-title') || 'Video';
    frame.appendChild(ifr); frame.classList.add('is-playing');
  });

  /* ---------- countdown ---------- */
  $$('[data-countdown]').forEach(function (el) {
    var end = new Date(el.getAttribute('data-countdown')).getTime(); if (isNaN(end)) { el.hidden = true; return; }
    var tick = function () { var d = Math.max(0, end - Date.now()); var p = [Math.floor(d / 864e5), Math.floor(d / 36e5) % 24, Math.floor(d / 6e4) % 60, Math.floor(d / 1e3) % 60]; $$('strong', el).forEach(function (s, n) { s.textContent = String(p[n]).padStart(2, '0'); }); };
    tick(); setInterval(tick, 1000);
  });

  /* ---------- quantity ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-qty-step]'); if (!b) return;
    var inp = b.parentNode.querySelector('input'); var v = Math.max(parseInt(inp.min || '1', 10), (parseInt(inp.value, 10) || 1) + parseInt(b.getAttribute('data-qty-step'), 10));
    if (inp.max && v > parseInt(inp.max, 10)) v = parseInt(inp.max, 10);
    inp.value = v; inp.dispatchEvent(new Event('change', { bubbles: true }));
  });
  document.addEventListener('change', function (e) { var i = e.target.closest('.qty input'); if (i) { var v = parseInt(i.value, 10); if (!v || v < 1) i.value = 1; } });

  /* ---------- wishlist (localStorage, no app needed) ---------- */
  var WL_KEY = 'quad:wishlist:' + (Q.shop || 'store');
  var WL = Q.wishlist = {
    all: function () { try { return JSON.parse(localStorage.getItem(WL_KEY)) || []; } catch (e) { return []; } },
    save: function (a) { localStorage.setItem(WL_KEY, JSON.stringify(a)); WL.sync(); },
    has: function (h) { return WL.all().some(function (x) { return x.handle === h; }); },
    toggle: function (item) { var a = WL.all(), i = -1; a.forEach(function (x, n) { if (x.handle === item.handle) i = n; }); if (i > -1) { a.splice(i, 1); WL.save(a); return false; } a.unshift(item); WL.save(a); return true; },
    sync: function () {
      var a = WL.all();
      $$('[data-wishlist-count]').forEach(function (c) { c.textContent = a.length; c.setAttribute('data-count', a.length); });
      $$('[data-wish]').forEach(function (b) { var on = WL.has(b.getAttribute('data-handle')); b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on); var l = b.querySelector('[data-wish-label]'); if (l) l.textContent = on ? (b.getAttribute('data-label-on') || 'Saved') : (b.getAttribute('data-label-off') || 'Save'); });
      renderWishlistPage();
    }
  };
  var wishItem = function (b) { return { handle: b.getAttribute('data-handle'), title: b.getAttribute('data-title'), url: b.getAttribute('data-url'), image: b.getAttribute('data-image'), price: +b.getAttribute('data-price'), compare: +b.getAttribute('data-compare') || 0, variant: b.getAttribute('data-variant'), available: b.getAttribute('data-available') !== 'false', multi: b.getAttribute('data-multi') === 'true', type: b.getAttribute('data-type') || '' }; };
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-wish]'); if (!b) return; e.preventDefault(); e.stopPropagation();
    var on = WL.toggle(wishItem(b)); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); toast(on ? Q.str.wl_added : Q.str.wl_removed);
  });
  Q.cardHTML = function (p, opts) {
    opts = opts || {};
    var sale = p.compare && p.compare > p.price;
    return '<div class="card"><div class="card__media">' + (sale ? '<div class="card__badges"><span class="badge badge--sale">Sale</span></div>' : '') +
      '<img src="' + esc(p.image) + '" alt="' + esc(p.title) + '" loading="lazy" width="600" height="600">' +
      '<button class="wish is-active" type="button" data-wish data-handle="' + esc(p.handle) + '" data-title="' + esc(p.title) + '" data-url="' + esc(p.url) + '" data-image="' + esc(p.image) + '" data-price="' + p.price + '" data-compare="' + (p.compare || 0) + '" data-variant="' + esc(p.variant) + '" data-available="' + p.available + '" data-multi="' + p.multi + '" aria-label="Remove from wishlist">' + ICON_HEART + '</button></div>' +
      '<div class="card__info">' + (p.type ? '<span class="card__vendor">' + esc(p.type) + '</span>' : '') + '<h3 class="card__title"><a href="' + esc(p.url) + '">' + esc(p.title) + '</a></h3><div class="card__price">' + (sale ? '<span class="sale">' + Q.money(p.price) + '</span><s>' + Q.money(p.compare) + '</s>' : Q.money(p.price)) + '</div>' +
      (opts.add ? (p.multi ? '<a class="btn btn--outline btn--sm card__add" href="' + esc(p.url) + '">Choose options</a>' : '<button type="button" class="btn btn--sm card__add" data-quick-add="' + esc(p.variant) + '"' + (p.available ? '' : ' disabled') + '>' + (p.available ? esc(Q.str.add) : esc(Q.str.soldout)) + '</button>') : '') + '</div></div>';
  };
  var renderWishlistPage = function () {
    var root = $('[data-wishlist-page]'); if (!root) return;
    var a = WL.all(), grid = $('[data-wishlist-grid]', root), empty = $('[data-wishlist-empty]', root), bar = $('[data-wishlist-bar]', root);
    empty.hidden = a.length > 0; bar.hidden = a.length === 0; grid.hidden = a.length === 0;
    $$('[data-wishlist-total]', root).forEach(function (t) { t.textContent = a.length; });
    grid.innerHTML = a.map(function (p) { return Q.cardHTML(p, { add: true }); }).join('');
  };
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-wishlist-clear]')) { e.preventDefault(); WL.save([]); }
    if (e.target.closest('[data-wishlist-share]')) { e.preventDefault(); var u = location.href.split('?')[0] + '?items=' + WL.all().map(function (x) { return x.handle; }).join(','); if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { toast(Q.str.copied); }); }
  });

  /* ---------- cart ---------- */
  var CART_KEY = 'quad:cart';
  var Cart = Q.cart = {
    local: function () { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { return []; } },
    saveLocal: function (a) { localStorage.setItem(CART_KEY, JSON.stringify(a)); },
    get: function () {
      if (Q.mode === 'preview') { var items = Cart.local(); return Promise.resolve({ items: items, item_count: items.reduce(function (s, x) { return s + x.quantity; }, 0), total_price: items.reduce(function (s, x) { return s + x.quantity * x.price; }, 0) }); }
      return fetch(Q.routes.cart + '.js', { headers: { Accept: 'application/json' } }).then(function (r) { return r.json(); }).then(function (c) { c.items = c.items.map(function (x) { return { key: x.key, id: x.variant_id, title: x.product_title, variant: x.variant_title && x.variant_title !== 'Default Title' ? x.variant_title : '', price: x.final_price, quantity: x.quantity, image: x.image ? x.image + (x.image.indexOf('?') > -1 ? '&' : '?') + 'width=200' : '', url: x.url }; }); return c; });
    },
    add: function (id, qty, meta) {
      qty = Math.max(1, parseInt(qty, 10) || 1);
      if (Q.mode === 'preview') {
        var a = Cart.local(), v = (window.QUAD_VARIANTS || {})[id] || meta || {}, f = null;
        a.forEach(function (x) { if (String(x.id) === String(id)) f = x; });
        if (f) f.quantity += qty; else a.push({ key: String(id), id: id, title: v.title, variant: v.variant || '', price: v.price, quantity: qty, image: v.image, url: v.url });
        Cart.saveLocal(a); return Promise.resolve();
      }
      return fetch(Q.routes.cart_add + '.js', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ items: [{ id: Number(id), quantity: qty }] }) }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.description || j.message || 'Error'); return j; }); });
    },
    change: function (key, qty) {
      if (Q.mode === 'preview') { var a = Cart.local().filter(function (x) { if (x.key === key) x.quantity = qty; return x.quantity > 0; }); Cart.saveLocal(a); return Promise.resolve(); }
      return fetch(Q.routes.cart_change + '.js', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ id: key, quantity: qty }) }).then(function (r) { return r.json(); });
    },
    render: function () {
      return Cart.get().then(function (c) {
        $$('[data-cart-count]').forEach(function (el) { el.textContent = c.item_count; el.setAttribute('data-count', c.item_count); });
        var body = $('[data-cart-body]'), foot = $('[data-cart-foot]');
        if (body) {
          if (!c.items.length) { body.innerHTML = '<div class="cart-empty">' + ICON_BAG + '<p>' + esc(Q.str.empty) + '</p><a class="btn" href="' + esc(Q.routes.all || Q.routes.root) + '">Start shopping</a></div>'; if (foot) foot.hidden = true; }
          else {
            if (foot) foot.hidden = false;
            body.innerHTML = c.items.map(function (x) {
              return '<div class="line" data-key="' + esc(x.key) + '"><a href="' + esc(x.url) + '"><img src="' + esc(x.image) + '" alt="" width="84" height="84" loading="lazy"></a><div><a class="line__title" href="' + esc(x.url) + '">' + esc(x.title) + '</a>' + (x.variant ? '<div class="line__meta">' + esc(x.variant) + '</div>' : '') +
                '<div style="margin-top:.6rem;display:flex;gap:.8rem;align-items:center"><div class="qty qty--sm"><button type="button" data-line-step="-1" aria-label="Decrease">−</button><input type="number" min="0" value="' + x.quantity + '" data-line-qty aria-label="Quantity"><button type="button" data-line-step="1" aria-label="Increase">+</button></div><button type="button" class="line__remove" data-line-remove>' + esc(Q.str.remove) + '</button></div></div><div class="line__price">' + Q.money(x.price * x.quantity) + '</div></div>';
            }).join('');
          }
        }
        $$('[data-cart-subtotal]').forEach(function (s) { s.textContent = Q.money(c.total_price); });
        var fs = $('[data-ship-bar]');
        if (fs) { var th = parseInt(fs.getAttribute('data-threshold'), 10) || 0; if (!th) fs.hidden = true; else { var left = th - c.total_price; $('[data-ship-text]', fs).textContent = left <= 0 ? Q.str.free_ship_done : Q.str.free_ship_left.replace(/\{\{ ?amount ?\}\}|\[amount\]/, Q.money(left)); $('.ship-bar__fill', fs).style.width = Math.min(100, c.total_price / th * 100) + '%'; } }
        var cp = $('[data-cart-page]'); if (cp && Q.mode === 'preview') renderCartPage(cp, c);
        return c;
      });
    }
  };
  var renderCartPage = function (cp, c) {
    var list = $('[data-cart-page-lines]', cp), empty = $('[data-cart-page-empty]', cp), grid = $('[data-cart-page-grid]', cp);
    empty.hidden = c.items.length > 0; grid.hidden = c.items.length === 0;
    list.innerHTML = c.items.map(function (x) { return '<div class="line" data-key="' + esc(x.key) + '"><a href="' + esc(x.url) + '"><img src="' + esc(x.image) + '" alt="" width="110" height="110"></a><div><a class="line__title" href="' + esc(x.url) + '">' + esc(x.title) + '</a><div class="line__meta">' + esc(x.variant) + (x.variant ? ' · ' : '') + Q.money(x.price) + '</div><div style="margin-top:.7rem;display:flex;gap:.9rem;align-items:center"><div class="qty qty--sm"><button type="button" data-line-step="-1" aria-label="Decrease">−</button><input type="number" min="0" value="' + x.quantity + '" data-line-qty aria-label="Quantity"><button type="button" data-line-step="1" aria-label="Increase">+</button></div><button type="button" class="line__remove" data-line-remove>' + esc(Q.str.remove) + '</button></div></div><div class="line__price">' + Q.money(x.price * x.quantity) + '</div></div>'; }).join('');
  };
  var lineChange = function (line, qty) { var key = line.getAttribute('data-key'); line.style.opacity = '.5'; Cart.change(key, qty).then(function () { if (Q.mode === 'shopify' && $('[data-cart-page]')) { location.reload(); return; } Cart.render(); }); };
  document.addEventListener('click', function (e) {
    var s = e.target.closest('[data-line-step]'); if (s) { var line = s.closest('.line'), inp = $('[data-line-qty]', line); lineChange(line, Math.max(0, (parseInt(inp.value, 10) || 0) + parseInt(s.getAttribute('data-line-step'), 10))); return; }
    var r = e.target.closest('[data-line-remove]'); if (r) { lineChange(r.closest('.line'), 0); return; }
    var qa = e.target.closest('[data-quick-add]'); if (qa) { e.preventDefault(); qa.disabled = true; Cart.add(qa.getAttribute('data-quick-add'), 1).then(function () { toast(Q.str.added); return Cart.render(); }).then(function () { if (Q.cartType !== 'page') openDrawer('cart-drawer'); }).catch(function (err) { toast(err.message); }).then(function () { qa.disabled = false; }); }
  });
  document.addEventListener('change', function (e) { var i = e.target.closest('[data-line-qty]'); if (i) lineChange(i.closest('.line'), Math.max(0, parseInt(i.value, 10) || 0)); });
  // product forms
  document.addEventListener('submit', function (e) {
    var f = e.target.closest('form[data-product-form]'); if (!f) return;
    e.preventDefault();
    var id = f.querySelector('[name=id]').value, qty = (f.querySelector('[name=quantity]') || { value: 1 }).value, btn = f.querySelector('[type=submit]');
    btn.disabled = true; btn.classList.add('is-loading');
    Cart.add(id, qty).then(function () { toast(Q.str.added); return Cart.render(); }).then(function () { if (Q.cartType === 'page') location.href = Q.routes.cart; else openDrawer('cart-drawer'); })
      .catch(function (err) { toast(err.message); }).then(function () { btn.disabled = false; btn.classList.remove('is-loading'); });
  });

  /* ---------- product page variants ---------- */
  $$('[data-product]').forEach(function (root) {
    var json = $('[data-product-json]', root); if (!json) return;
    var product = JSON.parse(json.textContent), form = $('form[data-product-form]', root), idInput = form && form.querySelector('[name=id]');
    var price = $('[data-price]', root), compare = $('[data-compare]', root), saveB = $('[data-save]', root), btn = $('[data-main-atc]', root), stock = $('[data-stock]', root), sel = $('[data-selected-variant-label]', root);
    var mainImg = $('[data-main-image]', root);
    var current = function () { return $$('.opt', root).map(function (fs) { var c = $('input:checked', fs); return c ? c.value : null; }); };
    var find = function (vals) { return product.variants.filter(function (v) { return v.options.every(function (o, n) { return vals[n] == null || o === vals[n]; }); })[0]; };
    var update = function () {
      var vals = current(), v = find(vals);
      $$('.opt', root).forEach(function (fs, n) { var leg = $('[data-opt-value]', fs); if (leg) leg.textContent = vals[n] || ''; $$('input', fs).forEach(function (inp) { var test = vals.slice(); test[n] = inp.value; var tv = find(test); inp.classList.toggle('is-unavailable', !tv || !tv.available); }); });
      if (!v) { if (btn) { btn.disabled = true; btn.querySelector('span').textContent = Q.str.unavailable; } return; }
      if (idInput) idInput.value = v.id;
      if (price) price.textContent = Q.money(v.price);
      if (compare) { compare.textContent = v.compare_at_price > v.price ? Q.money(v.compare_at_price) : ''; compare.hidden = !(v.compare_at_price > v.price); }
      if (saveB) { saveB.hidden = !(v.compare_at_price > v.price); if (v.compare_at_price > v.price) saveB.textContent = 'Save ' + Math.round((1 - v.price / v.compare_at_price) * 100) + '%'; }
      if (btn) { btn.disabled = !v.available; btn.querySelector('span').textContent = v.available ? Q.str.add : Q.str.soldout; }
      $$('.sticky-atc [data-sticky-price]').forEach(function (s) { s.textContent = Q.money(v.price); });
      $$('.sticky-atc button').forEach(function (b) { b.disabled = !v.available; });
      if (stock) { var inv = v.inventory; stock.className = 'stock' + (!v.available ? ' is-out' : (inv && inv < 10 ? ' is-low' : '')); $('span', stock).textContent = !v.available ? Q.str.out_stock : (inv && inv < 10 ? Q.str.low_stock.replace('{{ count }}', inv) : Q.str.in_stock); }
      if (sel) sel.textContent = v.title;
      if (v.featured_image && mainImg && v.featured_image !== mainImg.getAttribute('data-src-base')) { mainImg.src = v.featured_image; }
      var wb = $$('[data-wish]', root); wb.forEach(function (b) { b.setAttribute('data-variant', v.id); b.setAttribute('data-price', v.price); });
      if (Q.mode === 'shopify' && history.replaceState && product.variants.length > 1) { var u = new URL(location.href); u.searchParams.set('variant', v.id); history.replaceState({}, '', u.toString()); }
    };
    root.addEventListener('change', function (e) { if (e.target.closest('.opt')) update(); });
    update();
    // gallery
    $$('.gallery__thumb', root).forEach(function (t) { t.addEventListener('click', function () { $$('.gallery__thumb', root).forEach(function (x) { x.classList.toggle('is-active', x === t); }); mainImg.src = t.getAttribute('data-full'); }); });
    var gm = $('.gallery__main', root);
    if (gm && matchMedia('(hover:hover)').matches) {
      gm.addEventListener('click', function (e) { if (e.target.closest('.wish')) return; gm.classList.toggle('is-zoom'); });
      gm.addEventListener('mousemove', function (e) { if (!gm.classList.contains('is-zoom')) return; var r = gm.getBoundingClientRect(); mainImg.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%'; });
      gm.addEventListener('mouseleave', function () { gm.classList.remove('is-zoom'); });
    }
    $$('.sticky-atc button', document).forEach(function (b) { b.addEventListener('click', function () { if (form.requestSubmit) form.requestSubmit(); else form.submit(); }); });
    // recently viewed
    try { var rv = JSON.parse(localStorage.getItem('quad:recent') || '[]').filter(function (h) { return h !== product.handle; }); rv.unshift(product.handle); localStorage.setItem('quad:recent', JSON.stringify(rv.slice(0, 12))); } catch (e) { }
  });

  /* ---------- modal ---------- */
  document.addEventListener('click', function (e) {
    var o = e.target.closest('[data-modal-open]'); if (o) { e.preventDefault(); var m = document.getElementById(o.getAttribute('data-modal-open')); if (m) m.classList.add('is-open'); }
    if (e.target.closest('[data-modal-close]')) { var mm = e.target.closest('.modal'); mm && mm.classList.remove('is-open'); }
  });

  /* ---------- collection filters ---------- */
  var fov = null;
  var closeFilters = function () { var f = $('.filters.is-open'); if (f) f.classList.remove('is-open'); if (fov) fov.classList.remove('is-open'); };
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-filters-open]')) { e.preventDefault(); var f = $('.filters'); if (!fov) { fov = document.createElement('div'); fov.className = 'filters-overlay'; fov.setAttribute('data-filters-close', ''); document.body.appendChild(fov); } f.classList.add('is-open'); fov.classList.add('is-open'); }
    if (e.target.closest('[data-filters-close]')) { e.preventDefault(); closeFilters(); }
  });
  // Shopify: auto-submit storefront filter form on change (desktop); mobile uses the Apply button
  $$('form[data-filter-form]').forEach(function (form) {
    var submit = function () { var fd = new FormData(form), p = new URLSearchParams(); fd.forEach(function (v, k) { if (v !== '') p.append(k, v); }); var sort = $('[data-sort]'); if (sort && sort.value) p.set('sort_by', sort.value); var q = $('[data-filter-q]'); if (q) p.set('q', q.value); location.search = p.toString(); };
    form.addEventListener('change', function (e) { if (e.target.matches('[type=number]')) return; if (matchMedia('(min-width: 991px)').matches) submit(); });
    form.addEventListener('submit', function (e) { e.preventDefault(); submit(); });
  });
  $$('[data-sort]').forEach(function (s) { if (Q.mode !== 'shopify') return; s.addEventListener('change', function () { var u = new URL(location.href); u.searchParams.set('sort_by', s.value); location.href = u.toString(); }); });

  /* ---------- newsletter / contact in preview ---------- */
  if (Q.mode === 'preview') {
    document.addEventListener('submit', function (e) {
      var f = e.target.closest('form[data-demo-form]'); if (!f) return; e.preventDefault();
      var ok = f.parentNode.querySelector('[data-form-ok]'); if (ok) { ok.hidden = false; } f.reset(); toast(f.getAttribute('data-demo-form') || 'Thanks!');
    });
  }

  /* ---------- reveal on scroll ---------- */
  if ('IntersectionObserver' in window && document.documentElement.getAttribute('data-animate') !== 'false') {
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }); }, { rootMargin: '0px 0px -60px 0px' });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else { $$('.reveal').forEach(function (el) { el.classList.add('is-in'); }); }

  /* ---------- product recommendations (Shopify) ---------- */
  $$('[data-recos]').forEach(function (sec) {
    if (Q.mode !== 'shopify') return;
    fetch(sec.getAttribute('data-recos')).then(function (r) { return r.text(); }).then(function (t) {
      var d = document.createElement('div'); d.innerHTML = t; var g = d.querySelector('[data-recos-grid]'), cur = $('[data-recos-grid]', sec);
      if (g && cur && g.children.length) { cur.innerHTML = g.innerHTML; WL.sync(); }
    }).catch(function () { });
  });

  WL.sync(); Cart.render();
  document.addEventListener('shopify:section:load', function () { WL.sync(); });
})();
