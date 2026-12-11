/* Home page sections */
(function () {
  const D = window.NL_DATA, { qs, qsa, esc, money } = NL, I = NLIcons;

  document.addEventListener('DOMContentLoaded', () => {
    // Hero visual
    const qz = D.byId.qzip;
    const hero = qs('#hero-visual');
    hero.insertAdjacentHTML('afterbegin', `<div class="hero__photos" aria-hidden="true">
      <img class="hero__photo" data-for="corporate" src="images/lifestyle/hero-logistics.webp" width="1400" height="1764" alt="" fetchpriority="high" decoding="async">
      <img class="hero__photo" data-for="hospital" src="images/lifestyle/hero-hospital.webp" width="1600" height="1066" alt="" loading="lazy" decoding="async">
      <img class="hero__photo" data-for="campus" src="images/lifestyle/hero-campus.webp" width="1600" height="1212" alt="" loading="lazy" decoding="async">
    </div>`);
    hero.setAttribute('role', 'img');
    const heroAlt = {
      corporate: 'Diverse Northline warehouse team standing between pallet racks in a distribution center',
      hospital: 'Cedarview Health care team of nurses and physicians in scrubs and white coats smiling at the camera',
      campus: 'Lakemont State students walking across a sunny campus lawn with backpacks'
    };
    const syncHero = () => hero.setAttribute('aria-label', heroAlt[NL.currentPalette()] || heroAlt.corporate);
    syncHero(); document.addEventListener('palette:change', syncHero);

    // Category tiles
    const tiles = [
      { title: 'Apparel', sub: 'Tees, polos, fleece', href: 'collection.html?c=apparel', id: 'tee', color: 'navy' },
      { title: 'Outerwear', sub: 'Jackets & quarter-zips', href: 'collection.html?c=outerwear', id: 'softshell', color: 'black' },
      { title: 'Drinkware', sub: 'Tumblers, mugs, bottles', href: 'collection.html?c=drinkware', id: 'tumbler', color: 'navy' },
      { title: 'Bags & kits', sub: 'Totes, backpacks, kits', href: 'collection.html?c=bags', id: 'backpack', color: 'slate' }
    ];
    qs('#tiles').innerHTML = tiles.map(t => `<a class="tile" href="${t.href}">
      <div class="tile__media">${NLArt.art(D.byId[t.id], t.color)}</div>
      <div class="tile__body"><div><h3>${t.title}</h3><span>${t.sub}</span></div><span class="tile__arrow" aria-hidden="true">${I.arrow}</span></div>
    </a>`).join('');

    // Monthly special media: two products side by side
    qs('#special-media').innerHTML = `<div style="display:grid;grid-template-columns:1.2fr .8fr;height:100%;align-items:end">
      <div style="height:100%">${NLArt.art(qz, 'forest')}</div>
      <div style="height:80%">${NLArt.art(D.byId.beanie, 'navy')}</div></div>`;
    qs('#bundle-add').addEventListener('click', () => {
      NL.Cart.add([
        { id: 'qzip', color: 'forest', size: 'L', qty: 1 },
        { id: 'beanie', color: 'forest', size: 'One size', qty: 1 }
      ]);
      NL.layout.renderCartDrawer();
      NL.openDrawer(qs('#cart-drawer'));
    });

    // Tabs
    const panel = qs('#panel-featured');
    const tabs = qsa('[role=tab]');
    const fill = (key) => {
      const list = D.products.filter(p => p.collections.includes(key)).slice(0, 4);
      panel.innerHTML = list.map(p => NLCards.card(p)).join('');
      NL.syncCounts();
    };
    const select = (tab) => {
      tabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
      panel.setAttribute('aria-labelledby', tab.id);
      fill(tab.dataset.tab);
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
          n.focus(); select(n);
        }
      });
    });
    fill('bestsellers');

    // Context scenes
    qs('#ctx-onsite').insertAdjacentHTML('afterbegin', `<img class="art scene-bg" src="images/lifestyle/context-onsite.webp" width="1400" height="934" alt="" loading="lazy" decoding="async">`);
    qs('#ctx-office').insertAdjacentHTML('afterbegin', `<img class="art scene-bg" src="images/lifestyle/context-office.webp" width="1152" height="864" alt="" loading="lazy" decoding="async">`);

    // Shop the look
    initLook();

    // Kit stack
    qs('#kit-stack').innerHTML = [['tee', 'navy', 'Apparel'], ['tumbler', 'navy', 'Drinkware'], ['backpack', 'black', 'Bag'], ['beanie', 'rust', 'Headwear']]
      .map(([id, c, l]) => `<figure class="art-wrap" style="margin:0">${NLArt.art(D.byId[id], c)}<figcaption>${l}</figcaption></figure>`).join('');

    // Newsletter
    qs('#newsletter-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = qs('#newsletter-email'), msg = qs('#newsletter-msg');
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
      msg.textContent = ok ? 'Thanks — you are on the list (prototype, nothing was sent).' : 'Please enter a valid email address.';
      msg.className = 'form-msg ' + (ok ? 'is-ok' : 'is-err');
      if (!ok) input.focus();
    });
  });

  function initLook() {
    const items = [
      { id: 'oxford', color: 'white', x: 13, y: 50 },
      { id: 'qzip', color: 'navy', x: 50, y: 40 },
      { id: 'tumbler', color: 'navy', x: 38, y: 82 }
    ];
    const scene = qs('#look-scene');
    scene.innerHTML = `<img class="scene-bg look__photo" src="images/lifestyle/context-office.webp" width="1152" height="864" alt="Dispatch team in branded oxfords, button-downs and a navy quarter-zip gathered around route maps, with a navy tumbler and canvas tote on the desk" loading="lazy" decoding="async">` +
      items.map((it, i) => `<button class="hotspot" type="button" style="left:${it.x}%;top:${it.y}%" data-hotspot="${i}" aria-expanded="false" aria-label="Show ${esc(D.byId[it.id].title)}"><span class="hotspot__dot"></span></button>`).join('');
    const list = qs('#look-list');
    list.innerHTML = items.map((it, i) => {
      const p = D.byId[it.id];
      return `<div class="look-item" data-look="${i}">
        <a class="look-item__thumb" href="${NL.productUrl(p.id, it.color)}" tabindex="-1" aria-hidden="true">${NLArt.art(p, it.color, { label: false })}</a>
        <div><h3><a class="title" href="${NL.productUrl(p.id, it.color)}">${esc(p.title)}</a></h3><div class="muted small">${esc(D.COLORS[it.color].name)} · ${money(p.price)}</div></div>
        <button class="btn btn--outline" type="button" data-quick-add="${p.id}">Add</button>
      </div>`;
    }).join('');
    const activate = (i) => {
      qsa('[data-hotspot]').forEach((h, k) => h.setAttribute('aria-expanded', String(k === i)));
      qsa('[data-look]').forEach((h, k) => h.classList.toggle('is-active', k === i));
    };
    scene.addEventListener('click', (e) => { const h = e.target.closest('[data-hotspot]'); if (h) activate(+h.dataset.hotspot); });
    list.addEventListener('mouseover', (e) => { const h = e.target.closest('[data-look]'); if (h) activate(+h.dataset.look); });
  }
})();
