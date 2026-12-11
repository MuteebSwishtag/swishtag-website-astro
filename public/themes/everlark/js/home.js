/* Everlark home: hero slideshow, category tiles, trending, tabbed carousel, compare slider, brand marquee, shop the look, recently viewed */
(function () {
  const D = window.NL_DATA, { qs, qsa, esc, money } = NL, I = NLIcons;
  const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.addEventListener('DOMContentLoaded', () => {
    initHero();
    initTiles();
    initBanner();
    initTrend();
    initTabs();
    initCompare();
    initBrands();
    initLook();
    initRecent();
    initCarousels();
    initReveal();
  });

  // ---------- Hero slideshow ----------
  function initHero() {
    const slides = qsa('.eh-hero__slide');
    const dots = qsa('[data-hero-dot]');
    const content = {
      0: { eyebrow: 'Everlark Cares · Staff &amp; Student Store', headline: 'Made for every shift.<br><em>Worn with heart.</em>', lead: 'One company store for Everlark Health staff, physicians and students. Choose your scrubs, add your name and credentials, and order by the size run.', cta: 'Shop Everlark Cares', href: 'collection.html?c=scrubs', cta2: 'Shop students', href2: 'collection.html?c=students' },
      1: { eyebrow: 'Student program · Class of 2028', headline: 'First scrubs.<br><em>Big first day.</em>', lead: 'Program-color scrubs, student short coats and starter bundles at student-friendly prices for nursing, medical and PA students.', cta: 'Shop students', href: 'collection.html?c=students', cta2: 'Student starter bundles', href2: 'collection.html?c=kits' },
      2: { eyebrow: 'Physicians &amp; residents', headline: 'The white coat,<br><em>made yours.</em>', lead: 'Physician long lab coats and tailored scrubs with embroidered name and credentials — MD, DO, PA-C or NP.', cta: 'Shop physicians', href: 'collection.html?c=doctors', cta2: 'Shop lab coats', href2: 'collection.html?c=lab-coats' }
    };
    let i = 0, timer = null, paused = reduce();
    const show = (n) => {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => { s.classList.toggle('is-active', k === i); s.setAttribute('aria-hidden', String(k !== i)); });
      dots.forEach((d, k) => d.setAttribute('aria-selected', String(k === i)));
      const c = content[i];
      qs('#hero-eyebrow').innerHTML = c.eyebrow;
      qs('#hero-headline').innerHTML = c.headline;
      qs('#hero-lead').textContent = c.lead;
      const cta = qs('#hero-cta'); cta.textContent = c.cta; cta.href = c.href;
      const cta2 = qs('#hero-cta2'); if (cta2) { cta2.textContent = c.cta2; cta2.href = c.href2; }
      const copy = qs('.eh-hero__copy');
      if (!reduce()) { copy.classList.remove('is-swap'); void copy.offsetWidth; copy.classList.add('is-swap'); }
    };
    const start = () => { clearInterval(timer); if (!paused) timer = setInterval(() => show(i + 1), 6500); };
    qs('[data-hero-prev]').addEventListener('click', () => { show(i - 1); start(); });
    qs('[data-hero-next]').addEventListener('click', () => { show(i + 1); start(); });
    dots.forEach(d => d.addEventListener('click', () => { show(+d.dataset.heroDot); start(); }));
    const pauseBtn = qs('[data-hero-pause]');
    const syncPause = () => {
      pauseBtn.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
      pauseBtn.innerHTML = paused
        ? '<svg class="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>'
        : '<svg class="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
    };
    pauseBtn.addEventListener('click', () => { paused = !paused; syncPause(); start(); });
    syncPause(); start();
  }

  // ---------- Category carousel ----------
  function initTiles() {
    const C = D.COLORS;
    const sw = (a, b) => [C[a].hex, C[b].hex];
    const cats = [
      { title: 'Scrub Tops', href: 'collection.html?c=scrub-tops', img: 'cat-scrubtops', colors: ['Everlark Teal', 'Ceil Blue'], sw: sw('teal', 'ceil'), alt: 'Smiling woman in an Everlark Teal V-neck scrub top with the coral lark logo' },
      { title: 'Scrub Pants', href: 'collection.html?c=scrub-pants', img: 'cat-scrubpants', colors: ['Everlark Teal', 'Pewter'], sw: sw('teal', 'pewter'), alt: 'Man wearing Everlark Teal drawstring scrub pants with the lark logo on the thigh' },
      { title: 'Scrub Sets', href: 'collection.html?c=scrub-sets', img: 'cat-scrubsets', colors: ['Everlark Teal', 'Navy'], sw: sw('teal', 'navy'), alt: 'Woman in a full Everlark Teal scrub set with stethoscope' },
      { title: 'Jogger Scrubs', href: 'collection.html?c=joggers', img: 'cat-joggers', colors: ['Navy', 'Wine'], sw: sw('navy', 'wine'), alt: 'Navy jogger scrub pants with ribbed cuffs and white clogs' },
      { title: 'Students', href: 'collection.html?c=students', img: 'cat-students', colors: ['Ceil Blue', 'Navy'], sw: sw('ceil', 'navy'), alt: 'Nursing student in ceil-blue scrubs holding a textbook' },
      { title: 'Doctors &amp; Physicians', href: 'collection.html?c=doctors', img: 'cat-doctors', colors: ['White', 'Everlark Teal'], sw: sw('white', 'teal'), alt: 'Physician in a white long lab coat over evergreen-teal scrubs' },
      { title: 'Nurses', href: 'collection.html?c=nurses', img: 'cat-nurses', colors: ['Everlark Teal', 'Black'], sw: sw('teal', 'black'), alt: 'Nurse in evergreen-teal scrubs holding a tablet' },
      { title: 'Lab Coats', href: 'collection.html?c=lab-coats', img: 'cat-labcoats', colors: ['White', 'Navy'], sw: sw('white', 'navy'), alt: 'Woman in a white lab coat over navy scrubs' },
      { title: 'Underscrubs', href: 'collection.html?c=underscrubs', img: 'cat-underscrubs', colors: ['Heather Grey', 'Black'], sw: ['#8C9096', C.black.hex], alt: 'Woman in a heather-grey long-sleeve underscrub with the coral lark logo' },
      { title: 'Scrub Jackets', href: 'collection.html?c=scrub-jackets', img: 'cat-scrubjackets', colors: ['Navy', 'Everlark Teal'], sw: sw('navy', 'teal'), alt: 'Man in a navy zip-front scrub jacket' },
      { title: 'Compression Socks', href: 'collection.html?c=socks', img: 'cat-compression', colors: ['Coral', 'Everlark Teal'], sw: sw('coral', 'teal'), alt: 'Coral knee-high compression socks with the lark logo and white clogs' },
      { title: 'Clogs &amp; Footwear', href: 'collection.html?c=footwear', img: 'cat-clogs', colors: ['Everlark Teal', 'White'], sw: sw('teal', 'white'), alt: 'Everlark Teal clogs with a coral lark charm' },
      { title: 'Outerwear &amp; Fleece', href: 'collection.html?c=outerwear', img: 'cat-outerwear', colors: ['Everlark Teal', 'Sand'], sw: sw('teal', 'sand'), alt: 'Woman in an Everlark Teal sherpa fleece jacket with cream lining' },
      { title: 'Polos &amp; Quarter-Zips', href: 'collection.html?c=polos', img: 'cat-polos', colors: ['Cream', 'Navy'], sw: ['#EFE6D6', C.navy.hex], alt: 'Physician in a cream quarter-zip pullover with stethoscope' },
      { title: 'Scrub Caps &amp; Headwear', href: 'collection.html?c=headwear', img: 'cat-headwear', colors: ['Everlark Teal', 'Coral'], sw: sw('teal', 'coral'), alt: 'Nurse wearing an Everlark Teal scrub cap with the coral lark logo' },
      { title: 'Bags &amp; Totes', href: 'collection.html?c=bags', img: 'cat-bags', colors: ['Natural', 'Navy'], sw: ['#E3D5BC', C.navy.hex], alt: 'Woman carrying a natural canvas tote with a large coral lark logo' },
      { title: 'Drinkware', href: 'collection.html?c=drinkware', img: 'cat-drinkware', colors: ['Coral', 'Everlark Teal'], sw: sw('coral', 'teal'), alt: 'Nurse holding a coral insulated tumbler with the lark logo' },
      { title: 'Onboarding Kits', href: 'collection.html?c=kits', img: 'cat-onboarding', colors: ['Everlark Teal', 'Coral'], sw: sw('teal', 'coral'), alt: 'New-hire nurse holding a gift box with a folded teal scrub top and coral tumbler' }
    ];
    const list = qs('#tiles'); if (!list) return;
    list.innerHTML = cats.map((c, i) => `<li class="eh-cat">
      <a class="eh-cat__link" href="${c.href}" draggable="false">
        <div class="eh-cat__media"><img src="images/categories/${c.img}.webp" width="864" height="1152" alt="${esc(c.alt)}" loading="${i < 4 ? 'eager' : 'lazy'}" decoding="async" draggable="false"></div>
        <div class="eh-cat__body">
          <h3 class="eh-cat__title"><span>${c.title}</span><svg class="eh-cat__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></h3>
          <p class="eh-cat__colors">${c.colors.join(' · ')}</p>
          <div class="eh-cat__swatches" aria-hidden="true">${c.sw.map(h => `<i style="--sw:${h}"></i>`).join('')}</div>
        </div>
      </a>
    </li>`).join('');
    initCatCarousel(cats.length);
  }

  function initCatCarousel(total) {
    const car = qs('#cat-car'), track = qs('#tiles');
    if (!car || !track) return;
    const prev = qs('[data-cat-prev]'), next = qs('[data-cat-next]');
    const bar = qs('#cat-progress'), now = qs('#cat-now');
    const tot = qs('#cat-total'); if (tot) tot.textContent = String(total).padStart(2, '0');
    const items = () => Array.from(track.children);
    const step = () => { const it = items(); return it.length > 1 ? it[1].offsetLeft - it[0].offsetLeft : 300; };
    const pad = () => parseFloat(getComputedStyle(track).paddingLeft) || 0;
    const perView = () => Math.max(1, Math.round(car.clientWidth / step()));
    const update = () => {
      const max = car.scrollWidth - car.clientWidth;
      const x = car.scrollLeft;
      if (prev) prev.disabled = x <= 2;
      if (next) next.disabled = x >= max - 2;
      // progress: visible fraction
      const frac = car.scrollWidth ? car.clientWidth / car.scrollWidth : 1;
      const pos = max > 0 ? x / max : 0;
      if (bar) { const w = Math.max(frac, 0.18); bar.style.width = (w * 100) + '%'; bar.style.left = (pos * (1 - w) * 100) + '%'; }
      if (now) {
        const maxS = car.scrollWidth - car.clientWidth;
        let idx = Math.round(x / step());
        if (maxS - x <= 2) idx = items().length - 1;
        idx = Math.min(items().length - 1, idx);
        now.textContent = String(idx + 1).padStart(2, '0');
      }
    };
    const go = (dir) => {
      const s = step();
      const n = perView() > 2 ? Math.max(1, perView() - 1) : 1;
      car.scrollBy({ left: dir * s * n, behavior: reduce() ? 'auto' : 'smooth' });
    };
    prev && prev.addEventListener('click', () => go(-1));
    next && next.addEventListener('click', () => go(1));
    car.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
    window.addEventListener('resize', update);
    // keyboard
    car.addEventListener('keydown', (e) => {
      if (e.target !== car) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      if (e.key === 'Home') { e.preventDefault(); car.scrollTo({ left: 0, behavior: reduce() ? 'auto' : 'smooth' }); }
      if (e.key === 'End') { e.preventDefault(); car.scrollTo({ left: car.scrollWidth, behavior: reduce() ? 'auto' : 'smooth' }); }
    });
    // mouse drag (touch uses native scrolling)
    let down = false, startX = 0, startLeft = 0, moved = 0;
    car.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = 0; startX = e.clientX; startLeft = car.scrollLeft;
    });
    car.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4 && !car.classList.contains('is-dragging')) { car.classList.add('is-dragging'); car.setPointerCapture(e.pointerId); }
      if (car.classList.contains('is-dragging')) { car.scrollLeft = startLeft - dx; moved = Math.abs(dx); }
    });
    const end = () => {
      if (!down) return; down = false;
      if (car.classList.contains('is-dragging')) {
        car.classList.remove('is-dragging');
        // settle to nearest snap point
        const s = step(); const idx = Math.round(car.scrollLeft / s);
        car.scrollTo({ left: Math.max(0, idx * s), behavior: reduce() ? 'auto' : 'smooth' });
      }
    };
    car.addEventListener('pointerup', end);
    car.addEventListener('pointercancel', end);
    car.addEventListener('click', (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);
    car.addEventListener('dragstart', (e) => e.preventDefault());
    update();
  }

  // ---------- Dark banner media ----------
  function initBanner() {
    const el = qs('#banner-media'); if (!el) return;
    el.innerHTML = `<figure class="eh-kitshot">
      <img src="images/banner-kit.webp" width="1152" height="864" alt="Flat lay of an open cream Everlark onboarding gift box with a folded teal scrub top and coral tumbler both printed with the coral lark logo, a canvas tote with an embroidered coral lark, teal clogs, and a badge reel with a photo ID on a deep teal surface" loading="lazy" decoding="async">
      <figcaption class="eh-kitshot__tag"><span class="eh-kitshot__mark" aria-hidden="true"></span><span><strong>New-hire kit</strong><small>Scrubs · Tumbler · Tote · Badge</small></span></figcaption>
    </figure>`;
  }

  // ---------- Trending ----------
  function initTrend() {
    const cards = [
      { img: 'images/lifestyle/students.webp', alt: 'American nursing and medical students in teal scrubs on a university medical campus', kicker: 'Student edit', title: 'Clinical Rotation Ready', text: 'Jogger scrubs, short coats and backpacks that go from lecture hall to clinical rotation.', cta: 'Shop students', href: 'collection.html?c=students', cta2: 'Student starter bundles', href2: 'collection.html?c=kits' },
      { img: 'images/lifestyle/nurses.webp', alt: 'Diverse American nursing team in teal scrubs at a nurses’ station', kicker: 'Nurses’ picks', title: 'Twelve-Hour Comfort', text: 'Four-way stretch scrub sets, compression socks and clogs built for long shifts.', cta: 'Shop nurses', href: 'collection.html?c=nurses' },
      { img: 'images/lifestyle/allied.webp', alt: 'American allied health technician in teal scrubs and scrub jacket at an imaging workstation', kicker: 'Layer up', title: 'Cool Corridors', text: 'Scrub jackets and underscrubs for cold units, imaging suites and overnight shifts.', cta: 'Shop layers', href: 'collection.html?c=scrub-jackets' }
    ];
    qs('#trend').innerHTML = cards.map(c => `<article class="eh-trend__card reveal">
      <a class="eh-trend__media" href="${c.href}" tabindex="-1" aria-hidden="true"><img src="${c.img}" width="864" height="1152" alt="" loading="lazy" decoding="async"></a>
      <div class="eh-trend__body">
        <p class="eyebrow">${c.kicker}</p>
        <h3><a href="${c.href}">${c.title}</a></h3>
        <p class="muted">${c.text}</p>
        <a class="link-arrow" href="${c.href}">${c.cta} ${I.arrow}</a>
      </div>
    </article>`).join('');
  }

  // ---------- Tabbed bestsellers carousel ----------
  function initTabs() {
    const panel = qs('#panel-featured');
    const tabs = qsa('.eh-tabs [role=tab]');
    const fill = (key) => {
      let list = D.products.filter(p => p.collections.includes(key));
      if (key === 'accessories') list = D.products.filter(p => ['accessories', 'drinkware', 'bags'].some(k => p.collections.includes(k)));
      panel.innerHTML = list.slice(0, 8).map(p => NLCards.card(p)).join('');
      panel.parentElement.scrollTo({ left: 0 });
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
    fill('scrubs');
  }

  function initCarousels() {
    qsa('[data-car-prev], [data-car-next]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.carPrev || btn.dataset.carNext;
        const car = document.getElementById(id);
        const item = car.querySelector('.pcard');
        const step = item ? item.getBoundingClientRect().width + 20 : 300;
        car.scrollBy({ left: btn.hasAttribute('data-car-prev') ? -step : step, behavior: reduce() ? 'auto' : 'smooth' });
      });
    });
  }

  // ---------- Compare slider: On Shift / Off Shift (same model, 3 looks) ----------
  const LOOKS = {
    nurse: {
      altOn: 'American nurse on shift in a bright hospital corridor, wearing Everlark teal scrubs with a stethoscope and tablet',
      altOff: 'The same nurse off shift on a tree-lined street at golden hour, wearing an Everlark sherpa fleece jacket and holding a coffee',
      whereOn: 'Hospital corridor · morning rounds', whereOff: 'Coffee run · golden hour',
      on: { id: 'scrubset', color: 'teal', name: 'Everlark Scrub Set' },
      off: { id: 'fleece', color: 'teal', name: 'Sherpa Fleece Jacket' }
    },
    doctor: {
      altOn: 'American physician on shift in a bright hospital corridor, wearing a white long lab coat over teal scrubs',
      altOff: 'The same physician off shift on an autumn park path at golden hour, wearing a navy quarter-zip pullover',
      whereOn: 'Hospital corridor · attending rounds', whereOff: 'Autumn park · coffee kiosk',
      on: { id: 'labcoat', color: 'white', name: 'Physician Long Lab Coat' },
      off: { id: 'qzip', color: 'navy', name: 'Quarter-Zip Pullover' }
    },
    student: {
      altOn: 'American nursing student on shift in a bright hospital corridor, wearing ceil-blue scrubs and holding a textbook',
      altOff: 'The same student off shift on a university campus quad at golden hour, wearing a coral crewneck sweatshirt, jeans and a coral beanie with a canvas tote',
      whereOn: 'Clinical rotation · hospital corridor', whereOff: 'Campus quad · after class',
      on: { id: 'scrubset', color: 'ceil', name: 'Scrub Set · Ceil Blue' },
      off: { id: 'hoodie', color: 'coral', name: 'Fleece Crewneck Sweatshirt' }
    }
  };
  function initCompare() {
    const cmp = qs('#cmp'), range = qs('#cmp-range');
    if (!cmp || !range) return;
    const set = (v) => {
      v = Math.max(0, Math.min(100, v));
      cmp.style.setProperty('--pos', v + '%');
      range.value = v;
      range.setAttribute('aria-valuetext', `${Math.round(v)}% On Shift, ${Math.round(100 - v)}% Off Shift`);
    };
    range.addEventListener('input', () => set(+range.value));
    // pointer drag anywhere on the panel (mouse + touch); links/buttons keep their clicks
    let dragging = false;
    const fromEvent = (e) => { const r = cmp.getBoundingClientRect(); return ((e.clientX - r.left) / r.width) * 100; };
    cmp.addEventListener('pointerdown', (e) => {
      if (e.target.closest('a, button, .eh-chip')) return;
      dragging = true; cmp.classList.add('is-dragging'); cmp.setPointerCapture(e.pointerId); set(fromEvent(e));
    });
    cmp.addEventListener('pointermove', (e) => { if (dragging) set(fromEvent(e)); });
    const stop = () => { dragging = false; cmp.classList.remove('is-dragging'); };
    cmp.addEventListener('pointerup', stop);
    cmp.addEventListener('pointercancel', stop);
    range.addEventListener('focus', () => cmp.classList.add('is-focused'));
    range.addEventListener('blur', () => cmp.classList.remove('is-focused'));

    // look tabs
    const tabs = qsa('[data-look-tab]');
    const chip = (it, side) => {
      const p = D.byId[it.id]; if (!p) return '';
      const cname = D.COLORS[it.color] ? D.COLORS[it.color].name : it.color;
      const thumb = NLArt.art(p, it.color, { label: false });
      return `<span class="eh-chip__thumb">${thumb}</span>
        <span class="eh-chip__info">
          <span class="eh-chip__kicker">${side === 'on' ? 'On-shift look' : 'Off-shift look'}</span>
          <a class="eh-chip__name" href="${NL.productUrl(p.id, it.color)}">${esc(it.name)}</a>
          <span class="eh-chip__meta">${esc(cname)} · <strong>${money(p.price)}</strong></span>
        </span>
        <button class="eh-chip__add" type="button" data-quick-add="${p.id}" data-chip-color="${it.color}">Add look</button>`;
    };
    const applyLook = (key) => {
      const L = LOOKS[key]; if (!L) return;
      const base = `images/compare/cmp-${key}`;
      const imgOn = qs('[data-cmp-img="on"]', cmp), imgOff = qs('[data-cmp-img="off"]', cmp);
      imgOn.src = `${base}-on.webp`; imgOn.alt = L.altOn;
      imgOn.parentElement.querySelector('source').srcset = `${base}-on-m.webp`;
      imgOff.src = `${base}-off.webp`; imgOff.alt = L.altOff;
      imgOff.parentElement.querySelector('source').srcset = `${base}-off-m.webp`;
      qs('[data-cmp-where="on"]', cmp).textContent = L.whereOn;
      qs('[data-cmp-where="off"]', cmp).textContent = L.whereOff;
      qs('[data-cmp-chip="on"]', cmp).innerHTML = chip(L.on, 'on');
      qs('[data-cmp-chip="off"]', cmp).innerHTML = chip(L.off, 'off');
      tabs.forEach(t => { const on = t.dataset.lookTab === key; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
      cmp.setAttribute('aria-labelledby', `look-tab-${key}`);
      cmp.dataset.look = key;
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => applyLook(t.dataset.lookTab));
      t.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        n.focus(); applyLook(n.dataset.lookTab);
      });
    });
    // chip "Add look" opens the quick-add (size/color) modal with the shown color
    cmp.addEventListener('click', (e) => {
      const b = e.target.closest('.eh-chip__add') || (e.target.closest('.eh-chip') && !e.target.closest('a') ? e.target.closest('.eh-chip').querySelector('.eh-chip__add') : null);
      if (b && window.NLCards) { e.stopPropagation(); NLCards.openQuickAdd(b.dataset.quickAdd, b.dataset.chipColor); }
    }, true);
    cmp.addEventListener('keydown', (e) => {
      const chipEl = e.target.closest('.eh-chip[role="button"]');
      if (chipEl && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const b = chipEl.querySelector('.eh-chip__add'); if (b && window.NLCards) NLCards.openQuickAdd(b.dataset.quickAdd, b.dataset.chipColor); }
    });
    applyLook('nurse');
    set(50);
  }

  // ---------- Brand marquee (plain styled text wordmarks) ----------
  function initBrands() {
    const brands = [
      { name: 'Cherokee', style: 'font-family:var(--font-display);font-weight:600;letter-spacing:-.01em' },
      { name: 'WonderWink', style: 'font-family:var(--font-body);font-weight:800;letter-spacing:-.03em' },
      { name: 'LANDAU', style: 'font-family:var(--font-body);font-weight:600;letter-spacing:.28em' },
      { name: 'Healing Hands', style: 'font-family:var(--font-serif-italic);font-style:italic;font-weight:400' },
      { name: 'Dickies', style: 'font-family:var(--font-body);font-weight:800;text-transform:uppercase;letter-spacing:.02em' },
      { name: 'BARCO', style: 'font-family:var(--font-display);font-weight:500;letter-spacing:.18em' },
      { name: 'Carhartt', style: 'font-family:var(--font-body);font-weight:700;letter-spacing:-.02em' }
    ];
    const one = brands.map(b => `<span class="eh-brand" style="${b.style}">${b.name}</span>`).join('');
    qs('#brand-track').innerHTML = one + `<span aria-hidden="true" style="display:contents">${one}</span>` + `<span aria-hidden="true" style="display:contents">${one}</span>`;
  }

  // ---------- Shop the look ----------
  function initLook() {
    const items = [
      { id: 'scrubtop', color: 'teal', x: 50, y: 36 },
      { id: 'badgereel', color: 'orig', x: 58, y: 45 },
      { id: 'jogger', color: 'teal', x: 53, y: 68 },
      { id: 'tumbler', color: 'white', x: 40, y: 47 },
      { id: 'clogs', color: 'teal', x: 53, y: 92 }
    ];
    const scene = qs('#look-scene');
    scene.innerHTML = `<img class="scene-bg look__photo" src="images/lifestyle/shop-the-look.webp" width="864" height="1152" alt="American nurse in a teal V-neck scrub top and teal jogger scrub pants with teal clogs, a stethoscope, badge reel and an insulated tumbler in a bright hospital corridor" loading="lazy" decoding="async">` +
      items.map((it, i) => `<button class="hotspot" type="button" style="left:${it.x}%;top:${it.y}%" data-hotspot="${i}" aria-expanded="false" aria-label="Show ${esc(D.byId[it.id].title)}"><span class="hotspot__dot"></span></button>`).join('');
    const list = qs('#look-list');
    list.innerHTML = items.map((it, i) => {
      const p = D.byId[it.id];
      const cname = it.color === 'orig' ? 'Everlark Teal' : (D.COLORS[it.color].name);
      return `<div class="look-item" data-look="${i}">
        <a class="look-item__thumb" href="${NL.productUrl(p.id, it.color)}" tabindex="-1" aria-hidden="true">${NLArt.art(p, it.color, { label: false })}</a>
        <div><h3><a class="title" href="${NL.productUrl(p.id, it.color)}">${esc(p.title)}</a></h3><div class="muted small">${esc(cname)} · ${money(p.price)}</div></div>
        <button class="btn btn--outline" type="button" data-quick-add="${p.id}">Add</button>
      </div>`;
    }).join('');
    const activate = (i) => {
      qsa('[data-hotspot]').forEach((h, k) => h.setAttribute('aria-expanded', String(k === i)));
      qsa('[data-look]').forEach((h, k) => h.classList.toggle('is-active', k === i));
    };
    scene.addEventListener('click', (e) => { const h = e.target.closest('[data-hotspot]'); if (h) activate(+h.dataset.hotspot); });
    list.addEventListener('mouseover', (e) => { const h = e.target.closest('[data-look]'); if (h) activate(+h.dataset.look); });
    list.addEventListener('focusin', (e) => { const h = e.target.closest('[data-look]'); if (h) activate(+h.dataset.look); });
  }

  // ---------- Recently viewed ----------
  function initRecent() {
    const sec = qs('#recent'); if (!sec) return;
    let ids = NL.store.get('ev_recent', []);
    ids = [...new Set(ids)].filter(id => D.byId[id]);
    const seen = ids.length;
    const fill = ['scrubtop', 'jogger', 'labcoat', 'fleece', 'tumbler', 'scrubset', 'tote', 'socks']; // demo picks so the row always fills
    for (const id of fill) { if (ids.length >= 6) break; if (!ids.includes(id)) ids.push(id); }
    qs('#recent-track').innerHTML = ids.slice(0, 8).map((id, i) => {
      const tag = seen && i >= seen ? '<span class="pcard__suggest">You might also like</span>' : '';
      return NLCards.card(D.byId[id]).replace(/(<\/div>\s*<div class="pcard__body">)/, `${tag}$1`).replace('<article class="pcard"', `<article class="pcard${tag ? ' pcard--suggest' : ''}"`);
    }).join('');
    const title = qs('#recent-title');
    if (title && !seen) title.innerHTML = 'You might <em>also like</em>';
    sec.hidden = false;
  }

  // ---------- Scroll reveal ----------
  function initReveal() {
    const els = qsa('.reveal');
    if (reduce() || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('is-in')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(e => io.observe(e));
  }
})();
