/* Core: storage, palettes/brand reskin, cart, wishlist, toasts, helpers */
(function () {
  const D = window.NL_DATA;
  const store = {
    get(key, fallback) { try { const v = localStorage.getItem(key); return v == null ? fallback : JSON.parse(v); } catch (e) { return fallback; } },
    set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* private mode */ } }
  };

  const PALETTES = {
    corporate: { name: 'Northline', mark: 'N', sub: 'Logistics BrandShop', full: 'Northline Logistics BrandShop', advisor: 'Morgan Hale', advisorRole: 'Northline Brand Advisor' },
    hospital:  { name: 'Cedarview', mark: 'C', sub: 'Health Uniform Store', full: 'Cedarview Health Uniform Store', advisor: 'Priya Raman', advisorRole: 'Cedarview Brand Advisor' },
    campus:    { name: 'Lakemont', mark: 'L', sub: 'State Campus Store', full: 'Lakemont State Campus Store', advisor: 'Jordan Ellis', advisorRole: 'Lakemont Brand Advisor' }
  };

  const money = (n) => '$' + Number(n).toFixed(2).replace(/\.00$/, '');
  const money2 = (n) => '$' + Number(n).toFixed(2);
  const esc = (s) => NLArt.escapeXml(s == null ? '' : s);
  const qs = (s, r = document) => r.querySelector(s);
  const qsa = (s, r = document) => Array.from(r.querySelectorAll(s));
  const uid = () => Math.random().toString(36).slice(2, 9);
  const productUrl = (id, color) => `product.html?id=${encodeURIComponent(id)}${color ? '&color=' + encodeURIComponent(color) : ''}`;

  // ---------- Palette ----------
  function applyPalette(key) {
    if (!PALETTES[key]) key = 'corporate';
    document.documentElement.setAttribute('data-palette', key);
    store.set('nl_palette', key);
    const p = PALETTES[key];
    qsa('[data-brand-name]').forEach(el => el.textContent = p.name);
    qsa('[data-brand-sub]').forEach(el => el.textContent = p.sub);
    qsa('[data-brand-full]').forEach(el => el.textContent = p.full);
    qsa('[data-brand-mark]').forEach(el => el.textContent = p.mark);
    qsa('[data-advisor]').forEach(el => el.textContent = p.advisor);
    qsa('[data-advisor-role]').forEach(el => el.textContent = p.advisorRole);
    qsa('[data-palette-btn]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.paletteBtn === key)));
    document.title = document.title.replace(/\|.*$/, '| ' + p.full);
    document.dispatchEvent(new CustomEvent('palette:change', { detail: key }));
  }
  function currentPalette() { return document.documentElement.getAttribute('data-palette') || 'corporate'; }
  function brand() { return PALETTES[currentPalette()]; }

  // ---------- Wishlist ----------
  const Wishlist = {
    all() { return store.get('nl_wishlist', []); },
    has(id) { return this.all().includes(id); },
    toggle(id) {
      let list = this.all();
      const added = !list.includes(id);
      list = added ? [...list, id] : list.filter(x => x !== id);
      store.set('nl_wishlist', list);
      document.dispatchEvent(new CustomEvent('wishlist:change'));
      return added;
    },
    remove(id) { store.set('nl_wishlist', this.all().filter(x => x !== id)); document.dispatchEvent(new CustomEvent('wishlist:change')); },
    count() { return this.all().length; },
    shareUrl() { const u = new URL('wishlist.html', location.href); u.searchParams.set('items', this.all().join(',')); return u.href; }
  };

  // ---------- Cart ----------
  // line: { key, id, color, size, qty, deco:{method, methodUp, location}, personal:{name, logoName, logo} }
  const Cart = {
    all() { return store.get('nl_cart', []); },
    save(lines) { store.set('nl_cart', lines); document.dispatchEvent(new CustomEvent('cart:change')); },
    signature(l) { return [l.id, l.color, l.size, l.deco?.method || '', l.deco?.location || '', l.personal?.name || '', l.personal?.logoName || ''].join('|'); },
    add(lines) {
      const cart = this.all();
      lines.forEach(n => {
        const sig = this.signature(n);
        const found = cart.find(c => this.signature(c) === sig);
        if (found) found.qty += n.qty; else cart.push(Object.assign({ key: uid() }, n));
      });
      this.save(cart);
    },
    update(key, qty) {
      let cart = this.all();
      cart = qty <= 0 ? cart.filter(c => c.key !== key) : cart.map(c => c.key === key ? Object.assign({}, c, { qty }) : c);
      this.save(cart);
    },
    remove(key) { this.save(this.all().filter(c => c.key !== key)); },
    clear() { this.save([]); },
    count() { return this.all().reduce((s, l) => s + l.qty, 0); },
    attrs() { return store.get('nl_cart_attrs', { note: '', po: '' }); },
    setAttr(k, v) { const a = this.attrs(); a[k] = v; store.set('nl_cart_attrs', a); },
    shareUrl() {
      const compact = this.all().map(l => [l.id, l.color, l.size, l.qty].join('~')).join(',');
      const u = new URL('cart.html', location.href); u.searchParams.set('shared', compact); return u.href;
    }
  };

  // Quantity breaks (per product, across sizes/colors in cart)
  const BREAKS = [
    { min: 1, max: 11, mult: 1 },
    { min: 12, max: 47, mult: 0.92 },
    { min: 48, max: 143, mult: 0.85 },
    { min: 144, max: Infinity, mult: 0.78 }
  ];
  function breakFor(units) { return BREAKS.find(b => units >= b.min && units <= b.max) || BREAKS[0]; }
  function unitPrice(product, unitsInOrder) {
    const base = product.price * breakFor(unitsInOrder).mult;
    return Math.round(base * 100) / 100;
  }
  function lineUnitPrice(line, cart) {
    const p = D.byId[line.id];
    const units = cart.filter(c => c.id === line.id).reduce((s, c) => s + c.qty, 0);
    let price = unitPrice(p, units);
    if (line.deco && line.deco.methodUp) price += line.deco.methodUp;
    if (line.personal && line.personal.name) price += 3;
    return price;
  }
  function cartTotals() {
    const cart = Cart.all();
    const subtotal = cart.reduce((s, l) => s + lineUnitPrice(l, cart) * l.qty, 0);
    return { subtotal, count: cart.reduce((s, l) => s + l.qty, 0) };
  }

  // Allowance demo
  const ALLOWANCE = 250;
  const FREE_SHIP = 75;

  // ---------- Toasts ----------
  function toast(html, opts = {}) {
    let region = qs('.toasts');
    if (!region) { region = document.createElement('div'); region.className = 'toasts'; region.setAttribute('role', 'status'); region.setAttribute('aria-live', 'polite'); document.body.appendChild(region); }
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = `<span>${html}</span>${opts.action ? `<a class="toast__action" href="${opts.action.href}">${opts.action.label}</a>` : ''}<button class="icon-btn" type="button" aria-label="Dismiss notification">${NLIcons.close}</button>`;
    t.querySelector('.icon-btn').addEventListener('click', () => t.remove());
    region.appendChild(t);
    setTimeout(() => t.remove(), opts.duration || 4500);
  }

  // ---------- Focus trap for dialogs / drawers ----------
  function trapFocus(container, e) {
    if (e.key !== 'Tab') return;
    const f = qsa('a[href], button:not([disabled]), input:not([disabled]), select, textarea, summary, [tabindex]:not([tabindex="-1"])', container).filter(el => el.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  // ---------- Drawer helper ----------
  function openDrawer(drawer, trigger) {
    drawer._trigger = trigger || document.activeElement;
    drawer.classList.add('is-open');
    drawer.removeAttribute('aria-hidden');
    document.body.classList.add('no-scroll');
    const panel = qs('.drawer__panel', drawer);
    setTimeout(() => { const f = qs('[data-autofocus]', drawer) || qs('button, a', panel); f && f.focus(); }, 50);
  }
  function closeDrawer(drawer) {
    if (!drawer.classList.contains('is-open')) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    if (!qs('.drawer.is-open') && !qs('dialog[open]')) document.body.classList.remove('no-scroll');
    drawer._trigger && drawer._trigger.focus && drawer._trigger.focus();
  }

  // ---------- Dates ----------
  function addBusinessDays(date, days) {
    const d = new Date(date);
    while (days > 0) { d.setDate(d.getDate() + 1); const wd = d.getDay(); if (wd !== 0 && wd !== 6) days--; }
    return d;
  }
  const fmtDate = (d) => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  window.NL = { store, PALETTES, applyPalette, currentPalette, brand, Wishlist, Cart, BREAKS, breakFor, unitPrice, lineUnitPrice, cartTotals, ALLOWANCE, FREE_SHIP, toast, trapFocus, openDrawer, closeDrawer, money, money2, esc, qs, qsa, uid, productUrl, addBusinessDays, fmtDate };
})();


/* Palette-aware demo copy: demo products carry the corporate brand name in titles/descriptions. */
(function () {
  const D = window.NL_DATA;
  const baseTitles = Object.fromEntries(D.products.map(p => [p.id, p.title]));
  const baseDesc = Object.fromEntries(D.products.map(p => [p.id, p.desc]));
  document.addEventListener('palette:change', () => {
    const name = NL.brand().name;
    D.products.forEach(p => {
      p.title = baseTitles[p.id].replace(/Northline/g, name);
      p.desc = baseDesc[p.id].replace(/Northline/g, name);
    });
    Object.values(D.collections).forEach(c => { if (!c._base) c._base = c.desc; c.desc = c._base.replace(/Northline/g, name); });
  });
})();
