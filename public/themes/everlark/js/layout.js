/* Global layout: announcement, header + mega menu, predictive search, mobile menu, cart drawer, footer, palette switcher */
(function () {
  const D = window.NL_DATA, { qs, qsa, esc, money, money2 } = NL, I = NLIcons;

  const MARK_PATHS = `<path d="M8.5 35.5c1.5-6.5 6-10.3 12.3-10.3 2.6 0 4.7.7 6.4 2l3.3-6.4c1.2-2.3 3-3.6 5.4-3.8l3.6-.3-2.3 2.2 3.3 1.6-3.6 1c-.3 2.3-1.4 4.3-3.3 5.9l-6.8 5.6c-2.6 2.1-5.9 3.2-9.9 3.2H8.5Z" fill="var(--mark-bird, #F2A28E)"/><path d="M19.5 27.8c2.7-.2 5 .6 6.8 2.4-2.5 2-5.6 3-9.3 3 1.5-1.6 2.3-3.4 2.5-5.4Z" fill="var(--mark-wing, #FBF7F1)"/>`;
  const logoMark = () => `<svg class="logo__mark" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="15" fill="var(--color-brand)"/>${MARK_PATHS}<circle cx="34.1" cy="19.6" r=".9" fill="var(--color-brand)"/></svg>`;
  const logo = () => `<a class="logo" href="index.html" aria-label="Everlark Health Company Store — home">${logoMark()}<span class="logo__text"><span class="logo__name">Everlark</span><span class="logo__sub">Health · Company Store</span></span></a>`;

  const MEGA = {
    scrubs: {
      label: 'Scrubs',
      cols: [
        { h: 'Shop by role', links: [
          ['<strong>Students</strong><small>Nursing · Medical · PA &amp; allied health</small>', 'collection.html?c=students'],
          ['<strong>Doctors &amp; Physicians</strong><small>Attendings · Residents · Fellows</small>', 'collection.html?c=doctors'],
          ['<strong>Nurses</strong><small>RN · LPN · CNA</small>', 'collection.html?c=nurses'],
          ['<strong>Allied Health &amp; Techs</strong><small>Imaging · Lab · Respiratory · Surgical</small>', 'collection.html?c=allied']
        ], cls: 'mega__col--roles' },
        { h: 'Shop by item', links: [['All scrubs', 'collection.html?c=scrubs'], ['Scrub tops', 'collection.html?c=scrub-tops'], ['Scrub pants', 'collection.html?c=scrub-pants'], ['Scrub sets', 'collection.html?c=scrub-sets'], ['Jogger scrubs', 'collection.html?c=joggers']] },
        { h: 'Coats &amp; layers', links: [['Lab coats', 'collection.html?c=lab-coats'], ['Student short coat', 'product.html?id=studentcoat'], ['Physician long coat', 'product.html?id=labcoat'], ['Underscrubs', 'collection.html?c=underscrubs'], ['Scrub jackets', 'collection.html?c=scrub-jackets']] },
        { h: 'Feet &amp; extras', links: [['Compression socks', 'collection.html?c=socks'], ['Clogs &amp; footwear', 'collection.html?c=footwear'], ['Badge reels', 'collection.html?c=accessories'], ['Student starter bundles', 'collection.html?c=students']] }
      ],
      promo: { img: 'images/lifestyle/students.webp', title: 'Student starter bundle', text: 'Program-color scrubs, short coat &amp; badge reel from $59', cta: 'Shop students', href: 'collection.html?c=students' }
    },
    apparel: {
      label: 'Apparel',
      cols: [
        { h: 'Tops &amp; layers', links: [['All apparel', 'collection.html?c=apparel'], ['Polos', 'collection.html?c=polos'], ['Sweatshirts &amp; hoodies', 'collection.html?c=sweats'], ['Quarter-zips', 'product.html?id=qzip']] },
        { h: 'Outerwear', links: [['All outerwear', 'collection.html?c=outerwear'], ['Sherpa fleece jackets', 'product.html?id=fleece'], ['Softshell jackets', 'product.html?id=softshell'], ['Scrub jackets', 'collection.html?c=scrub-jackets']] },
        { h: 'Headwear', links: [['All headwear', 'collection.html?c=headwear'], ['Beanies', 'product.html?id=beanie'], ['Caps', 'product.html?id=cap']] }
      ],
      promo: { img: 'images/lifestyle/special-fleece.webp', title: 'Off-shift layers', text: 'Sherpa fleece for the walk to the car', cta: 'Shop outerwear', href: 'collection.html?c=outerwear' }
    },
    accessories: {
      label: 'Accessories',
      cols: [
        { h: 'Badge reels', links: [['All badge reels &amp; accessories', 'collection.html?c=accessories'], ['Retractable badge reel', 'product.html?id=badgereel']] },
        { h: 'Drinkware', links: [['All drinkware', 'collection.html?c=drinkware'], ['Insulated tumblers', 'product.html?id=tumbler'], ['Water bottles', 'product.html?id=bottle'], ['Ceramic mugs', 'product.html?id=mug']] },
        { h: 'Bags', links: [['All bags', 'collection.html?c=bags'], ['Canvas totes', 'product.html?id=tote'], ['Clinical backpacks', 'product.html?id=backpack']] }
      ],
      promo: { img: 'images/lifestyle/nurses.webp', title: 'Nurses’ station essentials', text: 'Tumblers, badge reels and totes', cta: 'Shop accessories', href: 'collection.html?c=drinkware' }
    },
    kits: {
      label: 'Onboarding Kits',
      cols: [
        { h: 'Kits', links: [['New-hire onboarding kit', 'index.html#kits'], ['Student cohort kit', 'collection.html?c=students'], ['Residency welcome kit', 'collection.html?c=doctors']] },
        { h: 'Programs', links: [['Department &amp; unit orders', 'collection.html?c=all'], ['Size-run bulk ordering', 'product.html?id=scrubtop'], ['Request a quote', 'index.html#advisor']] }
      ],
      promo: { img: 'images/lifestyle/kit.webp', title: 'Welcome new hires', text: 'Scrubs, coat, tumbler, tote &amp; badge reel', cta: 'See the kit', href: 'index.html#kits' }
    }
  };

  function megaPanel(key) {
    const m = MEGA[key];
    const pr = m.promo;
    return `<div class="mega" id="mega-${key}" role="region" aria-label="${m.label} menu">
      <div class="container mega__inner mega__inner--${m.cols.length}">
        ${m.cols.map(c => `<div class="mega__col ${c.cls || ''}"><h3>${c.h}</h3><ul>${c.links.map(([t, h]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul></div>`).join('')}
        <a class="mega__promo mega__promo--photo" href="${pr.href}"><img src="${pr.img}" alt="" loading="lazy" decoding="async"><div class="mega__promo-copy"><h3>${pr.title}</h3><p>${pr.text}</p><span>${pr.cta} →</span></div></a>
      </div>
    </div>`;
  }

  function header() {
    return `
    <div class="announce" role="region" aria-label="Announcements">
      <div class="container announce__inner">
        <button class="icon-btn announce__prev" type="button" aria-label="Previous announcement">${I.left}</button>
        <div class="announce__track" aria-live="off">
          <div class="announce__msg is-active"><span><span class="hide-sm">All decorated orders ship in about 10 business days · Free shipping over $75</span><span class="show-sm">Ships in ~10 business days · Free over $75</span></span> <a href="collection.html?c=scrubs">Shop scrubs</a></div>
          <div class="announce__msg"><span>Student starter bundles from $59 · program-color scrubs</span> <a href="collection.html?c=students">Shop students</a></div>
          <div class="announce__msg"><span>Add your name + credentials (e.g. “Jane Doe, RN”) with live preview</span> <a href="product.html?id=scrubtop">Personalize</a></div>
        </div>
        <button class="icon-btn announce__toggle" type="button" aria-label="Pause announcements">${I.pause}</button>
      </div>
    </div>
    <header class="header" id="site-header">
      <div class="container header__inner">
        <button class="icon-btn mobile-only menu-toggle" type="button" data-open="menu-drawer" aria-controls="menu-drawer" aria-expanded="false" aria-label="Open menu">${I.menu}</button>
        ${logo()}
        <nav class="nav" aria-label="Main">
          ${Object.keys(MEGA).map(k => `<div class="nav__item"><button class="nav__link" type="button" aria-expanded="false" aria-controls="mega-${k}" data-mega="${k}">${MEGA[k].label} ${I.chevron}</button></div>`).join('')}
          <a class="nav__link" href="collection.html?c=new">New &amp; Featured</a>
          <a class="nav__link" href="index.html#advisor">Custom Embroidery</a>
        </nav>
        <div class="header__search" data-search-wrap>
          <form class="search-field" role="search" action="collection.html" method="get">
            <input type="hidden" name="c" value="all">
            ${I.search}
            <label class="visually-hidden" for="site-search">Search products</label>
            <input id="site-search" name="q" type="search" placeholder="Search scrubs…" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="predictive" aria-autocomplete="list">
          </form>
          <div class="predictive" id="predictive" hidden></div>
        </div>
        <div class="header__actions">
          <button class="icon-btn mobile-only" type="button" data-open="search-drawer" aria-label="Search">${I.search}</button>
          <a class="icon-btn hide-mobile" href="index.html#advisor" aria-label="Account and Brand Advisor">${I.user}</a>
          <a class="icon-btn" href="wishlist.html" aria-label="Wishlist"><span class="wish-icon">${I.heart}</span><span class="count-badge" data-wish-count data-count="0">0</span></a>
          <button class="icon-btn" type="button" data-open="cart-drawer" aria-controls="cart-drawer" aria-expanded="false" aria-label="Cart">${I.bag}<span class="count-badge" data-cart-count data-count="0">0</span></button>
        </div>
      </div>
      ${Object.keys(MEGA).map(megaPanel).join('')}
    </header>
    <div class="mega-backdrop" id="mega-backdrop"></div>`;
  }

  function mobileMenu() {
    return `<div class="drawer drawer--left" id="menu-drawer" aria-hidden="true">
      <div class="drawer__backdrop" data-close></div>
      <div class="drawer__panel" role="dialog" aria-modal="true" aria-label="Menu">
        <div class="drawer__head">${logo()}<button class="icon-btn" type="button" data-close data-autofocus aria-label="Close menu">${I.close}</button></div>
        <div class="drawer__body mnav">
          ${Object.keys(MEGA).map(k => `<details><summary>${MEGA[k].label} ${I.chevron}</summary><div class="mnav__sub">${MEGA[k].cols.map(c => `<div class="lbl">${c.h}</div>${c.links.map(([t, h]) => c.cls === 'mega__col--roles' ? `<a class="mnav__role" href="${h}">${t}</a>` : `<a href="${h}">${t}</a>`).join('')}`).join('')}</div></details>`).join('')}
          <a class="mnav__top" href="collection.html?c=new">New &amp; Featured</a>
          <a class="mnav__top" href="index.html#advisor">Custom Embroidery</a>
          <a class="mnav__top" href="wishlist.html">Wishlist</a>
        </div>
        <div class="drawer__foot"><a class="btn btn--outline btn--block" href="index.html#advisor">${I.chat} Contact your Brand Advisor</a></div>
      </div>
    </div>
    <div class="drawer drawer--left" id="search-drawer" aria-hidden="true">
      <div class="drawer__backdrop" data-close></div>
      <div class="drawer__panel" role="dialog" aria-modal="true" aria-label="Search">
        <div class="drawer__head"><h2>Search</h2><button class="icon-btn" type="button" data-close aria-label="Close search">${I.close}</button></div>
        <div class="drawer__body" data-search-wrap>
          <form class="search-field" role="search" action="collection.html" method="get">
            <input type="hidden" name="c" value="all">
            ${I.search}
            <label class="visually-hidden" for="mobile-search">Search products</label>
            <input id="mobile-search" name="q" type="search" placeholder="Search scrubs…" autocomplete="off" data-autofocus role="combobox" aria-expanded="false" aria-controls="predictive-mobile" aria-autocomplete="list">
          </form>
          <div class="predictive" id="predictive-mobile" hidden style="position:static;margin-top:12px;min-width:0;box-shadow:none"></div>
        </div>
      </div>
    </div>`;
  }

  function cartDrawer() {
    return `<div class="drawer drawer--right cart-drawer" id="cart-drawer" aria-hidden="true">
      <div class="drawer__backdrop" data-close></div>
      <div class="drawer__panel" role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title">
        <div class="drawer__head"><h2 id="cart-drawer-title">Your cart <span class="muted" data-cart-count-text></span></h2><button class="icon-btn" type="button" data-close data-autofocus aria-label="Close cart">${I.close}</button></div>
        <div class="drawer__body" id="cart-drawer-body"></div>
        <div class="drawer__foot" id="cart-drawer-foot"></div>
      </div>
    </div>`;
  }

  function footer() {
    return `<footer class="footer" id="site-footer">
      <div class="container footer__top">
        <div class="footer__club">
          <p class="eyebrow footer__eyebrow">Join Our Everlark Circle</p>
          <h2>Shift perks, new drops &amp; student specials</h2>
          <p>Monthly emails with new arrivals, allowance reminders and cohort bundles. No spam.</p>
          <form id="footer-newsletter" class="footer__form" onsubmit="return false" data-demo-disabled="true">
            <label class="visually-hidden" for="footer-email">Email address</label>
            <input class="input" id="footer-email" type="text" placeholder="Enter your email" autocomplete="off" disabled aria-disabled="true">
            <button class="btn btn--coral" type="submit" disabled aria-disabled="true">Subscribe</button>
          </form>
          <p class="form-msg" id="footer-newsletter-msg" role="status"></p>
        </div>
        <div class="footer__advisor">
          <p class="eyebrow footer__eyebrow">Need assistance? We are here to help</p>
          <h3>Dana Whitfield <span>· Everlark Brand Advisor</span></h3>
          <ul class="advisor__links">
            <li><a href="mailto:advisor@example.com">(555) 010-0142</a></li>
            <li><a href="mailto:advisor@example.com">advisor@example.com</a></li>
          </ul>
          <a class="btn btn--outline-light" href="#advisor" data-quote>Request a quote</a>
        </div>
      </div>
      <div class="container footer__grid">
        <div class="footer__brand">
          ${logo()}
          <p>The company store for Everlark Health staff, physicians and students — scrubs, lab coats and branded essentials, embroidered to brand standards and delivered to your unit, campus or home.</p>
        </div>
        <div><h3>Scrubs</h3><ul><li><a href="collection.html?c=students">Students</a></li><li><a href="collection.html?c=doctors">Doctors &amp; Physicians</a></li><li><a href="collection.html?c=nurses">Nurses</a></li><li><a href="collection.html?c=allied">Allied Health &amp; Techs</a></li><li><a href="collection.html?c=lab-coats">Lab coats</a></li></ul></div>
        <div><h3>Shop</h3><ul><li><a href="collection.html?c=apparel">Apparel</a></li><li><a href="collection.html?c=outerwear">Outerwear</a></li><li><a href="collection.html?c=accessories">Badge reels &amp; accessories</a></li><li><a href="index.html#kits">Onboarding kits</a></li><li><a href="wishlist.html">Wishlist</a></li></ul></div>
        <div><h3>Quick links</h3><ul><li><a href="index.html#advisor">Brand Advisor</a></li><li><a href="product.html?id=scrubtop#size-chart">Size chart</a></li><li><a href="cart.html">Cart</a></li><li><a href="#">Shipping &amp; returns</a></li><li><a href="#">Privacy policy</a></li></ul></div>
      </div>
      <div class="container footer__bottom">
        <div>© 2026 Everlark Health Company Store · Design prototype. Everlark Health is a fictional hospital system; lifestyle photos are AI-generated.</div>
      </div>
    </footer>`;
  }

  // ---------- Announcement ----------
  function initAnnouncement() {
    const msgs = qsa('.announce__msg');
    let i = 0, paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches, timer;
    const show = (n) => { i = (n + msgs.length) % msgs.length; msgs.forEach((m, k) => m.classList.toggle('is-active', k === i)); };
    const start = () => { clearInterval(timer); if (!paused) timer = setInterval(() => show(i + 1), 5000); };
    const btn = qs('.announce__toggle');
    const syncBtn = () => { btn.innerHTML = paused ? I.play : I.pause; btn.setAttribute('aria-label', paused ? 'Play announcements' : 'Pause announcements'); };
    btn.addEventListener('click', () => { paused = !paused; syncBtn(); start(); });
    qs('.announce__prev').addEventListener('click', () => show(i - 1));
    syncBtn(); start();
  }

  // ---------- Mega menu ----------
  function initMega() {
    const backdrop = qs('#mega-backdrop');
    let openKey = null, hoverTimer, closeTimer;
    const setOpen = (key, focusFirst) => {
      openKey = key;
      qsa('[data-mega]').forEach(b => b.setAttribute('aria-expanded', String(b.dataset.mega === key)));
      qsa('.mega').forEach(p => p.classList.toggle('is-open', p.id === 'mega-' + key));
      backdrop.classList.toggle('is-open', !!key);
      if (key && focusFirst) { const f = qs('#mega-' + key + ' a'); f && f.focus(); }
    };
    qsa('[data-mega]').forEach(btn => {
      const key = btn.dataset.mega;
      btn.addEventListener('click', () => setOpen(openKey === key ? null : key));
      btn.addEventListener('mouseenter', () => { clearTimeout(closeTimer); hoverTimer = setTimeout(() => setOpen(key), 250); });
      btn.addEventListener('mouseleave', () => { clearTimeout(hoverTimer); });
      btn.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(key, true); } });
    });
    const headerEl = qs('#site-header');
    headerEl.addEventListener('mouseleave', () => { closeTimer = setTimeout(() => setOpen(null), 300); });
    headerEl.addEventListener('mouseenter', () => clearTimeout(closeTimer));
    backdrop.addEventListener('click', () => setOpen(null));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && openKey) { const b = qs(`[data-mega="${openKey}"]`); setOpen(null); b && b.focus(); }
    });
    document.addEventListener('focusin', (e) => { if (openKey && !headerEl.contains(e.target)) setOpen(null); });
    // sticky shadow
    const onScroll = () => headerEl.classList.toggle('is-scrolled', window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  // ---------- Drawers ----------
  function initDrawers() {
    document.addEventListener('click', (e) => {
      const opener = e.target.closest('[data-open]');
      if (opener) {
        const d = document.getElementById(opener.dataset.open);
        if (d) { NL.openDrawer(d, opener); opener.setAttribute('aria-expanded', 'true'); if (d.id === 'cart-drawer') renderCartDrawer(); }
      }
      const closer = e.target.closest('[data-close]');
      if (closer) {
        const d = closer.closest('.drawer');
        NL.closeDrawer(d);
        qsa(`[data-open="${d.id}"]`).forEach(b => b.setAttribute('aria-expanded', 'false'));
      }
    });
    document.addEventListener('keydown', (e) => {
      const d = qs('.drawer.is-open');
      if (!d) return;
      if (e.key === 'Escape') { NL.closeDrawer(d); qsa(`[data-open="${d.id}"]`).forEach(b => b.setAttribute('aria-expanded', 'false')); }
      NL.trapFocus(qs('.drawer__panel', d), e);
    });
  }

  // ---------- Predictive search ----------
  function searchIndex() {
    const cols = Object.entries(D.collections).map(([k, c]) => ({ kind: 'Collection', title: c.title, href: 'collection.html?c=' + k }));
    const prods = D.products.map(p => ({ kind: p.category, title: p.title, href: NL.productUrl(p.id), product: p }));
    return [...prods, ...cols];
  }
  function initSearch() {
    const index = searchIndex();
    qsa('[data-search-wrap]').forEach(wrap => {
      const input = qs('input[type=search]', wrap);
      const panel = qs('.predictive', wrap);
      let active = -1;
      const render = () => {
        const q = input.value.trim().toLowerCase();
        let html = '';
        if (!q) {
          html = `<div class="predictive__label">Popular searches</div><div class="predictive__chips">
            ${[['Quarter-zip', 'qzip'], ['Hoodie', 'hoodie'], ['Tumbler', 'tumbler'], ['Hi-vis vest', 'vest'], ['Polo', 'polo']].map(([t, id]) => `<a class="chip-link" href="${NL.productUrl(id)}">${t}</a>`).join('')}
          </div><div class="predictive__label">Collections</div>
          ${['apparel', 'merch', 'new', 'onsite'].map(k => `<a href="collection.html?c=${k}" role="option">${I.arrow}<span class="predictive__title">${D.collections[k].title}</span></a>`).join('')}`;
        } else {
          const hits = index.filter(x => (x.title + ' ' + x.kind).toLowerCase().includes(q));
          const prods = hits.filter(h => h.product).slice(0, 5);
          const cols = hits.filter(h => !h.product).slice(0, 3);
          if (!hits.length) html = `<p class="muted" style="padding:8px">No results for “${esc(input.value)}”. Try “polo”, “tumbler” or “jacket”.</p>`;
          if (prods.length) html += `<div class="predictive__label">Products</div>` + prods.map(h => `<a href="${h.href}" role="option"><span class="predictive__thumb">${NLArt.art(h.product, h.product.colors[0], { label: false })}</span><span><span class="predictive__title">${esc(h.title)}</span><br><span class="predictive__meta">${esc(h.kind)} · ${money(h.product.price)}</span></span></a>`).join('');
          if (cols.length) html += `<div class="predictive__label">Collections</div>` + cols.map(h => `<a href="${h.href}" role="option">${I.arrow}<span class="predictive__title">${esc(h.title)}</span></a>`).join('');
          if (hits.length) html += `<a class="predictive__all" href="collection.html?c=all&q=${encodeURIComponent(input.value)}" role="option"><span>See all results for “${esc(input.value)}”</span>${I.arrow}</a>`;
        }
        panel.innerHTML = html; panel.setAttribute('role', 'listbox');
        active = -1;
      };
      const open = () => { render(); panel.hidden = false; input.setAttribute('aria-expanded', 'true'); };
      const close = () => { panel.hidden = true; input.setAttribute('aria-expanded', 'false'); };
      input.addEventListener('focus', open);
      input.addEventListener('input', open);
      input.addEventListener('keydown', (e) => {
        const opts = qsa('a', panel);
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault(); if (panel.hidden) open();
          active = e.key === 'ArrowDown' ? Math.min(active + 1, opts.length - 1) : Math.max(active - 1, 0);
          opts.forEach((o, k) => o.classList.toggle('is-active', k === active));
          opts[active] && opts[active].scrollIntoView({ block: 'nearest' });
        } else if (e.key === 'Enter' && active >= 0 && opts[active]) { e.preventDefault(); location.href = opts[active].href; }
        else if (e.key === 'Escape') { close(); }
      });
      document.addEventListener('click', (e) => { if (!wrap.contains(e.target)) close(); });
    });
  }

  // ---------- Counts ----------
  function syncCounts() {
    const wc = NL.Wishlist.count(), cc = NL.Cart.count();
    qsa('[data-wish-count]').forEach(el => { el.textContent = wc; el.dataset.count = wc; });
    qsa('[data-cart-count]').forEach(el => { el.textContent = cc; el.dataset.count = cc; });
    qsa('[data-cart-count-text]').forEach(el => { el.textContent = cc ? `(${cc})` : ''; });
    qsa('.wish-btn[data-wish-id], .wish-inline[data-wish-id]').forEach(b => {
      const on = NL.Wishlist.has(b.dataset.wishId);
      b.setAttribute('aria-pressed', String(on));
      const p = D.byId[b.dataset.wishId];
      b.setAttribute('aria-label', (on ? 'Remove ' : 'Add ') + p.title + (on ? ' from wishlist' : ' to wishlist'));
    });
  }

  // ---------- Wishlist buttons (delegated) ----------
  function initWishlistButtons() {
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-wish-id]');
      if (!b) return;
      e.preventDefault();
      const id = b.dataset.wishId;
      const added = NL.Wishlist.toggle(id);
      b.classList.remove('is-pop'); void b.offsetWidth; if (added) b.classList.add('is-pop');
      const p = D.byId[id];
      NL.toast(added ? `<strong>${esc(p.title)}</strong> saved to your wishlist` : `<strong>${esc(p.title)}</strong> removed from wishlist`, added ? { action: { href: 'wishlist.html', label: 'View' } } : {});
    });
    window.addEventListener('storage', () => { document.dispatchEvent(new CustomEvent('wishlist:change')); document.dispatchEvent(new CustomEvent('cart:change')); });
  }

  // ---------- Palette ----------
  function initPalette() {
    NL.applyPalette('everlark');
    qsa('[data-palette-btn]').forEach(b => b.addEventListener('click', () => { NL.applyPalette(b.dataset.paletteBtn); }));
    // URL override ?palette=hospital
    const p = new URLSearchParams(location.search).get('palette');
    if (p) NL.applyPalette(p);
  }

  function quoteDialog() {
    return `<dialog class="modal quote-modal" id="quote-modal" aria-labelledby="quote-title">
      <div class="modal__head"><h2 id="quote-title">Request a quote</h2><button class="icon-btn" type="button" data-quote-close aria-label="Close quote form">${I.close}</button></div>
      <div class="modal__body">
        <p class="muted">Tell us about your unit, cohort or department order. Your Brand Advisor replies within one business day (prototype — nothing is sent).</p>
        <form id="quote-form" onsubmit="return false" data-demo-disabled="true">
          <div class="quote-grid">
            <div><label class="field-label" for="q-name">Name</label><input class="input" id="q-name" autocomplete="off" disabled aria-disabled="true"></div>
            <div><label class="field-label" for="q-email">Work email</label><input class="input" id="q-email" type="text" autocomplete="off" disabled aria-disabled="true"></div>
            <div><label class="field-label" for="q-dept">Unit / program</label><input class="input" id="q-dept" placeholder="e.g. ICU, Nursing Class of 2028"></div>
            <div><label class="field-label" for="q-qty">Estimated quantity</label><input class="input" id="q-qty" type="number" min="1" inputmode="numeric" placeholder="e.g. 48"></div>
          </div>
          <label class="field-label" for="q-msg">What do you need?</label>
          <textarea class="input" id="q-msg" rows="3" placeholder="Items, colors, embroidery (name + credentials), in-hands date" disabled aria-disabled="true"></textarea>
          <p class="form-error" id="quote-error" role="alert"></p>
          <button class="btn btn--primary btn--lg" type="submit" disabled aria-disabled="true">Send quote request</button>
        </form>
        <div id="quote-done" hidden><p><strong>Thanks!</strong> Your quote request is ready for your Brand Advisor (prototype only).</p></div>
      </div>
    </dialog>`;
  }

  function initQuote() {
    document.body.insertAdjacentHTML('beforeend', quoteDialog());
    const dlg = qs('#quote-modal');
    document.addEventListener('click', (e) => {
      const t = e.target.closest('[data-quote], a[href="#advisor"], a[href="index.html#advisor"]');
      if (t && (t.tagName === 'A' || t.hasAttribute('data-quote'))) {
        e.preventDefault(); dlg.showModal();
      }
      if (e.target.closest('[data-quote-close]') || e.target === dlg) dlg.close();
    });
    qs('#quote-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = qs('#q-name').value.trim(), email = qs('#q-email').value.trim();
      const err = qs('#quote-error');
      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.textContent = 'Please add your name and a valid email.'; return; }
      err.textContent = '';
      qs('#quote-form').hidden = true; qs('#quote-done').hidden = false;
    });
  }

  function initFooterNewsletter() {
    const form = qs('#footer-newsletter'); if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = qs('#footer-email'), msg = qs('#footer-newsletter-msg');
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
      msg.textContent = ok ? 'Thanks — you are on the list (prototype, nothing was sent).' : 'Please enter a valid email address.';
      msg.className = 'form-msg ' + (ok ? 'is-ok' : 'is-err');
    });
  }

  function mount() {
    document.body.insertAdjacentHTML('afterbegin', `<a class="skip-link" href="#main">Skip to content</a>` + header());
    document.body.insertAdjacentHTML('beforeend', mobileMenu() + cartDrawer() + footer());
    initAnnouncement(); initMega(); initDrawers(); initSearch(); initWishlistButtons(); initPalette(); initQuote(); initFooterNewsletter();
    syncCounts();
    document.addEventListener('wishlist:change', syncCounts);
    document.addEventListener('cart:change', () => { syncCounts(); renderCartDrawer(); });
    NL.syncCounts = syncCounts;
  }

  // ---------- Shared: progress + line item rendering ----------
  function progressHtml() {
    const { subtotal } = NL.cartTotals();
    const allowance = NL.ALLOWANCE;
    const used = Math.min(subtotal, allowance);
    const remaining = Math.max(allowance - subtotal, 0);
    const pct = Math.min(100, (subtotal / allowance) * 100);
    const shipLeft = Math.max(NL.FREE_SHIP - subtotal, 0);
    return `<div class="progress ${remaining === 0 ? 'is-complete' : ''}">
      <div class="progress__text">${remaining > 0 ? `You have <strong>${money(remaining)}</strong> of your <strong>${money(allowance)}</strong> employee allowance left` : `<strong>Allowance fully used.</strong> ${money(subtotal - allowance)} will be charged at checkout`}</div>
      <div class="progress__track" role="progressbar" aria-valuemin="0" aria-valuemax="${allowance}" aria-valuenow="${used.toFixed(0)}" aria-label="Employee allowance used"><div class="progress__fill" style="width:${pct}%"></div></div>
      <div class="progress__legend"><span>Allowance used: ${money(used)}</span><span>${shipLeft > 0 ? `${money(shipLeft)} away from free shipping` : 'Free standard shipping unlocked'}</span></div>
    </div>`;
  }

  function lineProps(l) {
    const props = [];
    if (l.deco && l.deco.method) props.push(`${esc(l.deco.method)}${l.deco.location ? ' · ' + esc(l.deco.location) : ''}`);
    if (l.personal && l.personal.name) props.push(`Name: ${esc(l.personal.name)}`);
    if (l.personal && l.personal.logoName) props.push(`Logo: ${esc(l.personal.logoName)}`);
    return props.length ? `<ul class="line__props">${props.map(p => `<li>${p}</li>`).join('')}</ul>` : '';
  }

  function lineHtml(l, cart, page) {
    const p = D.byId[l.id];
    const unit = NL.lineUnitPrice(l, cart);
    const color = D.COLORS[l.color];
    return `<li class="line ${page ? 'line--page' : ''}" data-line="${l.key}">
      <a class="line__media" href="${NL.productUrl(l.id, l.color)}" tabindex="-1" aria-hidden="true">${NLArt.art(p, l.color, { label: false, personal: l.personal && (l.personal.name || l.personal.logo) ? { name: l.personal.name, logo: l.personal.logo, location: 'left-chest' } : null })}</a>
      <div>
        <a class="line__title" href="${NL.productUrl(l.id, l.color)}">${esc(p.title)}</a>
        <div class="line__variant">${esc(color ? color.name : '')}${l.size && l.size !== 'One size' ? ' / ' + esc(l.size) : ''}</div>
        ${lineProps(l)}
        <div class="line__row">
          <div class="qty" role="group" aria-label="Quantity for ${esc(p.title)}">
            <button type="button" data-line-dec aria-label="Decrease quantity">${I.minus}</button>
            <input type="number" min="0" value="${l.qty}" data-line-qty aria-label="Quantity">
            <button type="button" data-line-inc aria-label="Increase quantity">${I.plus}</button>
          </div>
          <button type="button" class="line__remove" data-line-remove>Remove<span class="visually-hidden"> ${esc(p.title)}</span></button>
          ${page ? '' : `<div class="line__price">${money2(unit * l.qty)}${l.qty > 1 ? `<small>${money2(unit)} each</small>` : ''}</div>`}
        </div>
      </div>
      ${page ? `<div class="line__price">${money2(unit * l.qty)}${l.qty > 1 ? `<small>${money2(unit)} each</small>` : ''}</div>` : ''}
    </li>`;
  }

  function extrasHtml(prefix) {
    const a = NL.Cart.attrs();
    return `<div class="cart-extras">
      <details ${a.po ? 'open' : ''}><summary>PO number ${I.chevron}</summary><div class="field"><label class="field-label" for="${prefix}-po">Purchase order number</label><input class="input" id="${prefix}-po" data-cart-attr="po" value="${esc(a.po)}" placeholder="e.g. PO-48213"></div></details>
      <details ${a.note ? 'open' : ''}><summary>Order notes ${I.chevron}</summary><div class="field"><label class="field-label" for="${prefix}-note">Notes for production</label><textarea class="input" id="${prefix}-note" data-cart-attr="note" placeholder="Department, delivery dock, in-hands date…">${esc(a.note)}</textarea></div></details>
    </div>`;
  }

  function renderCartDrawer() {
    const body = qs('#cart-drawer-body'), foot = qs('#cart-drawer-foot');
    if (!body) return;
    const cart = NL.Cart.all();
    if (!cart.length) {
      body.innerHTML = `<div class="cart-empty">${I.bag}<h3>Your cart is empty</h3><p class="muted">Browse the store and add branded gear for your team.</p><a class="btn btn--primary" href="collection.html?c=all">Shop all products</a></div>`;
      foot.innerHTML = '';
      return;
    }
    body.innerHTML = progressHtml() + `<ul class="lines">${cart.map(l => lineHtml(l, cart)).join('')}</ul>` + extrasHtml('drawer');
    const { subtotal } = NL.cartTotals();
    foot.innerHTML = `<div class="summary-rows"><div><span>Subtotal</span><strong>${money2(subtotal)}</strong></div><div class="muted"><span>Shipping & taxes</span><span>Calculated at checkout</span></div></div>
      <button class="btn btn--primary btn--lg btn--block" type="button" data-checkout>Checkout</button>
      <div class="cart-actions-row"><a href="cart.html">View cart page</a><button type="button" data-share-cart>${I.share} Share cart</button></div>`;
  }

  function initCartEvents() {
    document.addEventListener('click', (e) => {
      const li = e.target.closest('[data-line]');
      if (li) {
        const key = li.dataset.line;
        const line = NL.Cart.all().find(c => c.key === key);
        if (e.target.closest('[data-line-dec]')) NL.Cart.update(key, line.qty - 1);
        if (e.target.closest('[data-line-inc]')) NL.Cart.update(key, line.qty + 1);
        if (e.target.closest('[data-line-remove]')) { NL.Cart.remove(key); NL.toast('Item removed from cart'); }
      }
      if (e.target.closest('[data-share-cart]')) shareLink(NL.Cart.shareUrl(), 'Cart link copied');
      if (e.target.closest('[data-checkout]')) NL.toast('Prototype only — checkout is not connected.');
    });
    document.addEventListener('change', (e) => {
      const q = e.target.closest('[data-line-qty]');
      if (q) { const li = q.closest('[data-line]'); NL.Cart.update(li.dataset.line, Math.max(0, parseInt(q.value, 10) || 0)); }
      const a = e.target.closest('[data-cart-attr]');
      if (a) { NL.Cart.setAttr(a.dataset.cartAttr, a.value); qsa(`[data-cart-attr="${a.dataset.cartAttr}"]`).forEach(o => { if (o !== a) o.value = a.value; }); }
    });
  }

  async function shareLink(url, okMsg) {
    try { await navigator.clipboard.writeText(url); NL.toast(okMsg); }
    catch (e) { window.prompt('Copy this link', url); }
  }

  NL.layout = { mount, progressHtml, lineHtml, extrasHtml, renderCartDrawer, initCartEvents, shareLink, logo };
  document.addEventListener('DOMContentLoaded', () => { mount(); initCartEvents(); });
})();
