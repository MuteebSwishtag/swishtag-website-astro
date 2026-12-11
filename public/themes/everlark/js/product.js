/* Product page: gallery, options, size run, decoration, personalization, breaks, delivery, sticky ATC */
(function () {
  const D = window.NL_DATA, { qs, qsa, esc, money, money2 } = NL, I = NLIcons;
  const params = new URLSearchParams(location.search);
  const p = D.byId[params.get('id')] || D.byId.qzip;
  const isApparel = p.sizes.length > 1;

  const S = {
    color: p.colors.includes(params.get('color')) ? params.get('color') : p.colors[0],
    size: null,
    mode: 'single',
    qty: 1,
    run: {},           // run[color][size] = qty
    decoMethod: 'embroidery',
    location: 'left-chest',
    personal: false,
    name: '',
    logo: null,
    logoName: '',
    cred: '',
    approved: 'primary',
    view: 0
  };
  p.colors.forEach(c => { S.run[c] = {}; p.sizes.forEach(s => S.run[c][s] = 0); });

  const METHODS = {
    embroidery: { label: 'Embroidery', up: 0, note: 'Included' },
    screen: { label: 'Screen print', up: 1.5, note: '+$1.50 / item' },
    heat: { label: 'Heat transfer', up: 2.0, note: '+$2.00 / item' }
  };
  const LOCATIONS = [
    { key: 'left-chest', label: 'Left chest', up: 0 },
    { key: 'right-chest', label: 'Right chest', up: 0 },
    { key: 'sleeve', label: 'Left sleeve', up: 1.5 },
    { key: 'back', label: 'Full back', up: 3 }
  ];
  const viewsFor = (pp) => (pp.views && !pp.views.includes('back')) ? ['front', 'detail'] : ['front', 'back', 'detail'];
  let VIEWS = viewsFor(p);
  const locUp = () => (LOCATIONS.find(l => l.key === S.location) || {}).up || 0;
  const extras = () => METHODS[S.decoMethod].up + locUp() + (S.personal && S.name.trim() ? 3 : 0);


  // Approved logo library (original Everlark marks; in Shopify these are approved-artwork metafields / an app)
  const lark = (bird, wing) => `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8.5 35.5c1.5-6.5 6-10.3 12.3-10.3 2.6 0 4.7.7 6.4 2l3.3-6.4c1.2-2.3 3-3.6 5.4-3.8l3.6-.3-2.3 2.2 3.3 1.6-3.6 1c-.3 2.3-1.4 4.3-3.3 5.9l-6.8 5.6c-2.6 2.1-5.9 3.2-9.9 3.2H8.5Z" fill="${bird}"/><path d="M19.5 27.8c2.7-.2 5 .6 6.8 2.4-2.5 2-5.6 3-9.3 3 1.5-1.6 2.3-3.4 2.5-5.4Z" fill="${wing}"/></svg>`;
  const APPROVED = [
    { key: 'primary', label: 'Everlark Health', svg: `<span class="approved__mark" style="background:#0E3B38">${lark('#F2A28E', '#FBF7F1')}</span>` },
    { key: 'wordmark', label: 'Everlark wordmark', svg: `<span class="approved__word">Everlark</span>` },
    { key: 'nursing', label: 'College of Nursing', svg: `<span class="approved__seal">CN<small>est. 1962</small></span>` },
    { key: 'residency', label: 'Residency program', svg: `<span class="approved__seal approved__seal--coral">RP<small>program</small></span>` }
  ];
  const approvedSvgData = (key) => {
    if (key === 'primary') return 'assets/inline/everlark-primary.svg';
    if (key === 'wordmark') return 'assets/inline/everlark-wordmark.svg';
    if (key === 'nursing') return 'assets/inline/everlark-nursing.svg';
    if (key === 'residency') return 'assets/inline/everlark-residency.svg';
    return null;
  };

  const soldOut = (c, s) => p.soldOut.some(x => x.color === c && x.size === s);

  function totalUnits() {
    if (S.mode === 'sizerun') return Object.values(S.run).reduce((a, row) => a + Object.values(row).reduce((x, y) => x + y, 0), 0);
    return S.qty;
  }
  function unit() { return NL.unitPrice(p, totalUnits()) + extras(); }
  function total() { return unit() * totalUnits(); }

  // ---------- Gallery ----------
  function personalOpt(forView) {
    if (!S.personal) return null;
    const nm = S.name.trim();
    return { name: nm && S.cred ? `${nm}, ${S.cred}` : (nm || (S.cred ? S.cred : '')), logo: S.logo, location: S.location };
  }
  function galleryHtml() {
    return `<div class="gallery">
      <div class="gallery__thumbs" role="tablist" aria-label="Product images">
        ${VIEWS.map((v, i) => `<button class="gallery__thumb" type="button" role="tab" data-view="${i}" aria-current="${i === S.view}" aria-label="${v === 'detail' ? 'Decoration detail' : v + ' view'}">${NLArt.art(p, S.color, { view: v === 'back' ? 'back' : 'front', label: false })}</button>`).join('')}
      </div>
      <div class="gallery__main" id="gallery-main">
        <span class="gallery__count" id="gallery-count"></span>
        <button class="gallery__nav gallery__nav--prev" type="button" data-gal="-1" aria-label="Previous image">${I.left}</button>
        <button class="gallery__nav gallery__nav--next" type="button" data-gal="1" aria-label="Next image">${I.right}</button>
      </div>
    </div>`;
  }
  function renderGallery() {
    const main = qs('#gallery-main');
    qsa('.gallery__nav, .gallery__count', main).forEach(() => {});
    const v = VIEWS[S.view];
    const art = NLArt.art(p, S.color, { view: v === 'back' ? 'back' : 'front', personal: personalOpt() });
    main.querySelectorAll('.art, .detail-zoom').forEach(n => n.remove());
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:absolute;inset:0;' + (v === 'detail' ? 'transform:scale(2.1);transform-origin:62% 26%;' : '');
    wrap.innerHTML = art;
    wrap.firstElementChild.style.cssText = 'width:100%;height:100%';
    main.prepend(wrap);
    qsa('.gallery__thumb').forEach((t, i) => {
      t.setAttribute('aria-current', String(i === S.view));
      t.innerHTML = NLArt.art(p, S.color, { view: VIEWS[i] === 'back' ? 'back' : 'front', label: false });
    });
    qs('#gallery-count').textContent = `${S.view + 1} / ${VIEWS.length}`;
    const st = qs('#sticky-thumb'); if (st) st.innerHTML = NLArt.art(p, S.color, { label: false, personal: personalOpt() });
  }

  // ---------- Option icons for locations ----------
  function locIcon(key) {
    const dot = { 'left-chest': [126, 58], 'right-chest': [74, 58], 'sleeve': [166, 62], 'back': [100, 100] }[key];
    return `<svg viewBox="0 0 200 240" aria-hidden="true"><path d="M70 30 C78 44 122 44 130 30 L160 40 L186 64 L170 92 L152 80 L152 210 L48 210 L48 80 L30 92 L14 64 L40 40 Z" fill="#EEECE6" stroke="#6B7280" stroke-width="5" stroke-linejoin="round"/><rect x="${dot[0] - 14}" y="${dot[1] - 9}" width="28" height="18" rx="3" fill="var(--color-accent)"/></svg>`;
  }

  // ---------- Buy panel ----------
  function buyHtml() {
    return `<div class="buy">
      <div class="buy__head">
        <div class="pcard__cat">${esc(p.category)}</div>
        <h1>${esc(p.title)}</h1>
        <div class="buy__meta">
          <span class="rating"><span class="stars" aria-hidden="true">★★★★★</span> ${p.rating} <span class="muted">(${p.reviews} reviews)</span></span>
          <span>SKU EV-${p.id.toUpperCase()}-001</span>
        </div>
      </div>
      <div>
        <div class="price-lg" id="unit-price"></div>
        <div class="price-note">Per item, decoration included for left/right chest embroidery. Volume pricing below.</div>
      </div>

      <div class="opt">
        <div class="opt__label"><span>Color: <span class="val" id="color-name"></span></span></div>
        <div class="swatches swatches--lg" role="radiogroup" aria-label="Color" style="margin-left:-6px">
          ${p.colors.map(c => `<button class="swatch" type="button" role="radio" data-color="${c}" aria-checked="${c === S.color}" style="--sw:${D.COLORS[c].hex}" aria-label="${esc(D.COLORS[c].name)}" title="${esc(D.COLORS[c].name)}"></button>`).join('')}
        </div>
      </div>

      ${isApparel ? `<div class="seg" role="group" aria-label="Ordering mode">
        <button type="button" data-mode="single" aria-pressed="true">Single size</button>
        <button type="button" data-mode="sizerun" aria-pressed="false">Size run (bulk)</button>
      </div>` : ''}

      <div id="single-block">
        ${isApparel ? `<div class="opt">
          <div class="opt__label"><span>Size: <span class="val" id="size-name">Select a size</span></span><button class="opt__link" type="button" data-open-sizechart id="size-chart-link">${I.ruler} Size chart</button></div>
          <div class="sizes" role="group" aria-label="Size" id="size-buttons"></div>
        </div>` : ''}
        <div class="opt" style="margin-top:14px">
          <div class="opt__label"><label for="qty-input">Quantity</label></div>
          <div class="qty"><button type="button" data-qty="-1" aria-label="Decrease quantity">${I.minus}</button><input id="qty-input" type="number" min="1" value="1" inputmode="numeric"><button type="button" data-qty="1" aria-label="Increase quantity">${I.plus}</button></div>
        </div>
      </div>

      <div id="sizerun-block" hidden>
        <div class="opt__label" style="margin-bottom:8px"><span>Enter quantities for each color and size</span><button class="opt__link" type="button" data-open-sizechart>${I.ruler} Size chart</button></div>
        <div class="sizerun"><table>
          <thead><tr><th scope="col">Color</th>${p.sizes.map(s => `<th scope="col">${s}</th>`).join('')}<th scope="col">Total</th></tr></thead>
          <tbody>${p.colors.map(c => `<tr><th scope="row"><span class="cdot" style="--sw:${D.COLORS[c].hex}"></span>${esc(D.COLORS[c].name)}</th>${p.sizes.map(s => `<td>${soldOut(c, s) ? `<input type="number" disabled aria-label="${esc(D.COLORS[c].name)} ${s} sold out" placeholder="—">` : `<input type="number" min="0" inputmode="numeric" data-run-color="${c}" data-run-size="${s}" aria-label="Quantity ${esc(D.COLORS[c].name)} size ${s}" value="">`}</td>`).join('')}<td data-row-total="${c}">0</td></tr>`).join('')}</tbody>
          <tfoot><tr><th scope="row">Total units</th><td colspan="${p.sizes.length}"></td><td id="run-total">0</td></tr></tfoot>
        </table></div>
        <div class="sizerun-summary muted"><span>Dashed cells are sold out.</span><span id="run-tier"></span></div>
      </div>

      <fieldset class="opt">
        <legend class="opt__label" style="margin-bottom:8px"><span>Decoration method</span></legend>
        <div class="optcards">
          ${Object.entries(METHODS).map(([k, m]) => `<div class="optcard"><input type="radio" name="deco" id="deco-${k}" value="${k}" ${k === S.decoMethod ? 'checked' : ''}><label for="deco-${k}"><strong>${m.label}</strong><span class="upcharge">${m.note}</span></label></div>`).join('')}
        </div>
      </fieldset>

      <fieldset class="opt">
        <legend class="opt__label" style="margin-bottom:8px"><span>Decoration location</span></legend>
        <div class="loc-grid">
          ${LOCATIONS.map(l => `<div class="loc"><input type="radio" name="loc" id="loc-${l.key}" value="${l.key}" ${l.key === S.location ? 'checked' : ''}><label for="loc-${l.key}">${locIcon(l.key)}<span>${l.label}</span><span class="upcharge">${l.up ? '+$' + l.up.toFixed(2) : 'Included'}</span></label></div>`).join('')}
        </div>
      </fieldset>

      <details class="personal" id="personal" open>
        <summary><span>Personalization <span class="muted" style="font-weight:500">· name + credentials +$3.00, approved logo free</span></span>${I.chevron}</summary>
        <div class="personal__body">
          <label class="switch"><input type="checkbox" id="personal-toggle"><span class="track" aria-hidden="true"></span><span>Add embroidery and preview it on the product</span></label>
          <div id="personal-fields" class="personal__fields" hidden>
            <div class="personal__names">
              <div>
                <label class="field-label" for="pname">Name (max 18 characters)</label>
                <input class="input" id="pname" maxlength="18" placeholder="e.g. Jane Doe" autocomplete="off">
                <div class="char-count"><span id="pname-count">0</span>/18</div>
              </div>
              <div>
                <label class="field-label" for="pcred">Credentials / title</label>
                <select class="select" id="pcred">
                  <option value="">None</option>
                  <option>RN</option><option>BSN, RN</option><option>LPN</option><option>CNA</option>
                  <option>MD</option><option>DO</option><option>PA-C</option><option>NP</option>
                  <option>RT</option><option>Student Nurse</option><option>Medical Student</option>
                </select>
              </div>
            </div>
            <div>
              <span class="field-label" id="approved-label">Approved logos</span>
              <div class="approved" role="radiogroup" aria-labelledby="approved-label">
                ${APPROVED.map(l => `<label class="approved__opt"><input type="radio" name="approved-logo" value="${l.key}" ${S.approved === l.key ? 'checked' : ''}><span class="approved__box">${l.svg}<small>${l.label}</small></span></label>`).join('')}
                <label class="approved__opt"><input type="radio" name="approved-logo" value="none" ${S.approved === 'none' ? 'checked' : ''}><span class="approved__box approved__box--none"><small>No logo</small></span></label>
              </div>
            </div>
            <div class="upload">
              <input type="file" id="plogo" accept="image/png,image/jpeg,image/svg+xml">
              <label class="btn btn--outline" for="plogo">${I.upload} Upload a department logo</label>
              <span class="small muted" id="plogo-name">PNG, JPG or SVG · reviewed by your Brand Advisor</span>
            </div>
          </div>
        </div>
      </details>

      <div class="opt">
        <div class="opt__label"><span>Volume pricing</span><span class="val" id="tier-note"></span></div>
        <table class="breaks" id="breaks"><thead><tr><th scope="col">Quantity</th><th scope="col">Price per item</th><th scope="col">You save</th></tr></thead><tbody></tbody></table>
      </div>

      <div class="order-total" aria-live="polite"><span id="order-units"></span><strong id="order-total"></strong></div>
      <p class="form-error" id="buy-error" role="alert"></p>
      <div class="buy-row">
        <button class="btn btn--primary btn--lg" type="button" id="main-atc">Add to cart</button>
        <button class="wish-inline" type="button" data-wish-id="${p.id}" aria-pressed="false">${I.heart}</button>
      </div>

      <div class="moq-line" id="moq-line">
        <span>${I.info}<span><strong>Minimum order:</strong> 1 for staff · 12 per design for department &amp; cohort orders</span></span>
        <span>${I.truck}<span><strong>Production:</strong> 7–10 business days after proof approval</span></span>
      </div>
      <button class="quote-link" type="button" data-quote>${I.chat || ''} Need bulk pricing for a unit or student cohort? <u>Request a quote</u></button>

      <div class="delivery">
        ${I.truck}
        <div><strong id="delivery-est"></strong><span class="small muted">Includes 5–7 business days production for decorated items. Order by 2 PM CT.</span></div>
      </div>
      <ul class="policies">
        <li>${I.info}<span>Customized and personalized items are final sale unless defective.</span></li>
        <li>${I.info}<span>Decoration follows <span data-brand-name>Everlark</span> brand guidelines; proofs are sent for orders over 48 units.</span></li>
        <li>${I.info}<span>Department orders can add a PO number in the cart.</span></li>
      </ul>
    </div>`;
  }

  function renderSizes() {
    const box = qs('#size-buttons'); if (!box) return;
    box.innerHTML = p.sizes.map(s => {
      const so = soldOut(S.color, s);
      return `<button class="size-btn ${so ? 'is-soldout' : ''}" type="button" data-size="${s}" aria-pressed="${S.size === s}" ${so ? 'aria-disabled="true"' : ''}>${s}${so ? '<span class="visually-hidden"> (sold out)</span>' : ''}</button>`;
    }).join('');
  }

  function renderBreaks() {
    const units = totalUnits();
    const active = NL.breakFor(units);
    qs('#breaks tbody').innerHTML = NL.BREAKS.map(b => {
      const price = p.price * b.mult;
      const save = Math.round((1 - b.mult) * 100);
      return `<tr class="${b === active ? 'is-active' : ''}"><th scope="row">${b.max === Infinity ? b.min + '+' : b.min + '–' + b.max}</th><td>${money2(price)}${extras() ? ` <span class="muted">+ ${money2(extras())} options</span>` : ''}</td><td>${save ? save + '%' : '—'}</td></tr>`;
    }).join('');
    qs('#tier-note').textContent = units > 0 ? `${units} unit${units === 1 ? '' : 's'} in this order` : '';
  }

  function renderPrices() {
    const units = totalUnits();
    qs('#unit-price').textContent = money2(unit());
    qs('#color-name').textContent = D.COLORS[S.color].name;
    qs('#order-units').textContent = `${units} item${units === 1 ? '' : 's'} · ${money2(unit())} each`;
    qs('#order-total').textContent = 'Total ' + money2(total());
    renderBreaks();
    // sticky sync
    const sp = qs('#sticky-price'); if (sp) sp.textContent = money2(S.mode === 'sizerun' ? total() : unit());
    const sv = qs('#sticky-variant');
    if (sv) {
      const parts = [D.COLORS[S.color].name];
      if (S.mode === 'sizerun') parts.push(`Size run · ${units} unit${units === 1 ? '' : 's'}`);
      else if (isApparel) parts.push(S.size || 'Select a size');
      parts.push(METHODS[S.decoMethod].label);
      const mob = [D.COLORS[S.color].name];
      if (S.mode === 'sizerun') mob.push(`${units} units`); else if (isApparel) mob.push(S.size || 'Select size');
      sv.innerHTML = `<span class="hide-sm">${esc(parts.join(' · '))}</span><span class="show-sm">${esc(mob.join(' · '))} · ${money2(S.mode === 'sizerun' ? total() : unit())}</span>`;
    }
    const sp2 = qs('#sticky-price'); if (sp2) sp2.classList.add('hide-sm');
    const sq = qs('#sticky-qty'); if (sq) sq.value = S.qty;
    const sa = qs('#sticky-add'); if (sa) sa.textContent = S.mode === 'sizerun' ? `Add ${units} to cart` : 'Add to cart';
    qs('#main-atc').textContent = S.mode === 'sizerun' ? `Add ${units} to cart` : 'Add to cart';
  }

  function renderRunTotals() {
    let all = 0;
    p.colors.forEach(c => { const t = Object.values(S.run[c]).reduce((a, b) => a + b, 0); all += t; const cell = qs(`[data-row-total="${c}"]`); if (cell) cell.textContent = t; });
    const rt = qs('#run-total'); if (rt) rt.textContent = all;
  }

  function deliveryText() {
    const now = new Date();
    const a = NL.addBusinessDays(now, 5 + 2), b = NL.addBusinessDays(now, 7 + 3);
    return `Estimated delivery ${NL.fmtDate(a)} – ${NL.fmtDate(b)}`;
  }

  // ---------- Add to cart ----------
  function validate() {
    const err = qs('#buy-error');
    if (S.mode === 'single' && isApparel && !S.size) {
      err.textContent = 'Please choose a size.';
      const first = qs('#size-buttons .size-btn');
      qs('#single-block').scrollIntoView({ block: 'center', behavior: reduce() ? 'auto' : 'smooth' });
      first && first.focus({ preventScroll: true });
      return false;
    }
    if (S.mode === 'sizerun' && totalUnits() === 0) {
      err.textContent = 'Enter at least one quantity in the size-run grid.';
      const first = qs('[data-run-color]');
      qs('#sizerun-block').scrollIntoView({ block: 'center', behavior: reduce() ? 'auto' : 'smooth' });
      first && first.focus({ preventScroll: true });
      return false;
    }
    if (S.personal && !S.name.trim() && !S.logo) {
      err.textContent = 'Add a name or upload a logo, or turn personalization off.';
      qs('#pname').focus();
      return false;
    }
    err.textContent = '';
    return true;
  }
  const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function addToCart() {
    if (!validate()) return;
    const deco = { method: METHODS[S.decoMethod].label, methodUp: METHODS[S.decoMethod].up + locUp(), location: (LOCATIONS.find(l => l.key === S.location) || {}).label };
    const po = personalOpt();
    const personal = S.personal ? { name: po.name, logo: S.logo, logoName: S.logoName } : null;
    const lines = [];
    if (S.mode === 'sizerun') {
      p.colors.forEach(c => p.sizes.forEach(s => { const q = S.run[c][s]; if (q > 0) lines.push({ id: p.id, color: c, size: s, qty: q, deco, personal }); }));
    } else {
      lines.push({ id: p.id, color: S.color, size: isApparel ? S.size : 'One size', qty: S.qty, deco, personal });
    }
    NL.Cart.add(lines);
    NL.layout.renderCartDrawer();
    NL.openDrawer(qs('#cart-drawer'));
  }

  // ---------- Sticky ATC via IntersectionObserver ----------
  function initSticky() {
    const bar = qs('#sticky-atc');
    qs('#sticky-inner').innerHTML = `
      <div class="sticky-atc__thumb" id="sticky-thumb"></div>
      <div class="sticky-atc__info"><div class="sticky-atc__title">${esc(p.title)}</div><div class="sticky-atc__variant" id="sticky-variant"></div></div>
      <div class="sticky-atc__price" id="sticky-price"></div>
      <div class="qty" id="sticky-qty-wrap"><button type="button" data-sqty="-1" aria-label="Decrease quantity">${I.minus}</button><input id="sticky-qty" type="number" min="1" value="1" aria-label="Quantity"><button type="button" data-sqty="1" aria-label="Increase quantity">${I.plus}</button></div>
      <button class="btn btn--primary" type="button" id="sticky-add">Add to cart</button>`;
    const main = qs('#main-atc');
    const footer = qs('#site-footer');
    let mainPassed = false, footerVisible = false;
    const update = () => {
      const show = mainPassed && !footerVisible;
      bar.classList.toggle('is-visible', show);
      bar.setAttribute('aria-hidden', String(!show));
      qsa('button, input', bar).forEach(el => { if (show) el.removeAttribute('tabindex'); else el.setAttribute('tabindex', '-1'); });
      document.body.classList.toggle('has-sticky-atc', show);
    };
    new IntersectionObserver((entries) => {
      entries.forEach(en => { mainPassed = !en.isIntersecting && en.boundingClientRect.top < 0; });
      update();
    }, { threshold: 0 }).observe(main);
    new IntersectionObserver((entries) => {
      entries.forEach(en => { footerVisible = en.isIntersecting; });
      update();
    }, { threshold: 0 }).observe(footer);
    update();
    qs('#sticky-add').addEventListener('click', addToCart);
  }

  // ---------- Size chart ----------
  const SC = {
    in: [['Size', 'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'], ['A · Chest', '34–36', '36–38', '38–40', '42–44', '46–48', '50–52', '54–56'], ['B · Length', '26', '27', '28', '29', '30', '31', '32']],
    cm: [['Size', 'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'], ['A · Chest', '86–91', '91–97', '97–102', '107–112', '117–122', '127–132', '137–142'], ['B · Length', '66', '69', '71', '74', '76', '79', '81']]
  };
  function renderSizeChart(unit) {
    const rows = SC[unit];
    qs('#sc-table').innerHTML = `<thead><tr>${rows[0].map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(r => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>`;
  }

  // Sample brand logo (original SVG) for the "use brand logo" option
  function brandLogoData() {
    return 'assets/inline/everlark-mark.svg';
  }

  document.addEventListener('DOMContentLoaded', () => {
    // recently viewed
    try { let r = NL.store.get('ev_recent', []).filter(x => x !== p.id && D.byId[x]); r.unshift(p.id); NL.store.set('ev_recent', r.slice(0, 8)); } catch (e) {}
    qs('#bc-product').textContent = p.title;
    const bcGroup = { scrubs: ['Scrubs', 'scrubs'], apparel: ['Apparel', 'apparel'], outerwear: ['Outerwear', 'outerwear'], headwear: ['Headwear', 'headwear'], drinkware: ['Drinkware', 'drinkware'], bags: ['Bags', 'bags'], accessories: ['Badge Reels & Accessories', 'accessories'] };
    const gk = Object.keys(bcGroup).find(k => (p.collections || []).includes(k));
    if (gk) { const a = qs('#bc-coll'); a.textContent = bcGroup[gk][0]; a.href = 'collection.html?c=' + bcGroup[gk][1]; }
    document.title = p.title + ' | ' + NL.brand().full;
    qs('#pdp').innerHTML = galleryHtml() + buyHtml();
    qs('#desc-text').textContent = p.desc;
    renderSizes();
    renderGallery();
    renderPrices();
    qs('#delivery-est').textContent = deliveryText();
    initSticky();
    renderPrices();
    renderGallery();
    NL.syncCounts();

    // recommendations
    const recs = D.products.filter(x => x.id !== p.id && (x.nav === p.nav || x.dept.some(d => p.dept.includes(d)))).slice(0, 4);
    qs('#recs').innerHTML = recs.map(x => NLCards.card(x)).join('');

    // detail tabs
    const tabs = qsa('.pdp-tabs [role=tab]');
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => {
        tabs.forEach(o => { const on = o === t; o.setAttribute('aria-selected', String(on)); o.tabIndex = on ? 0 : -1; document.getElementById(o.getAttribute('aria-controls')).hidden = !on; });
      });
    });

    renderSizeChart('in');
    if (location.hash === '#size-chart') qs('#size-chart').showModal();
  });

  document.addEventListener('click', (e) => {
    const c = e.target.closest('[data-color]');
    if (c) {
      S.color = c.dataset.color;
      if (S.size && soldOut(S.color, S.size)) S.size = null;
      qsa('[data-color]').forEach(b => b.setAttribute('aria-checked', String(b === c)));
      renderSizes(); renderGallery(); renderPrices();
      const u = new URL(location.href); u.searchParams.set('color', S.color); history.replaceState(null, '', u);
      return;
    }
    const sz = e.target.closest('[data-size]');
    if (sz) {
      if (sz.getAttribute('aria-disabled') === 'true') { qs('#buy-error').textContent = `Size ${sz.dataset.size} is sold out in ${D.COLORS[S.color].name}.`; return; }
      S.size = sz.dataset.size;
      qsa('[data-size]').forEach(b => b.setAttribute('aria-pressed', String(b === sz)));
      qs('#size-name').textContent = S.size;
      qs('#buy-error').textContent = '';
      renderPrices();
      return;
    }
    const m = e.target.closest('[data-mode]');
    if (m) {
      S.mode = m.dataset.mode;
      qsa('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b === m)));
      qs('#single-block').hidden = S.mode !== 'single';
      qs('#sizerun-block').hidden = S.mode !== 'sizerun';
      qs('#sticky-qty-wrap').hidden = S.mode === 'sizerun';
      qs('#buy-error').textContent = '';
      renderPrices();
      return;
    }
    const q = e.target.closest('[data-qty], [data-sqty]');
    if (q) {
      const d = +(q.dataset.qty || q.dataset.sqty);
      S.qty = Math.max(1, S.qty + d);
      qs('#qty-input').value = S.qty;
      renderPrices();
      return;
    }
    const g = e.target.closest('[data-gal]');
    if (g) { S.view = (S.view + +g.dataset.gal + VIEWS.length) % VIEWS.length; renderGallery(); return; }
    const t = e.target.closest('.gallery__thumb');
    if (t) { S.view = +t.dataset.view; renderGallery(); return; }
    if (e.target.closest('[data-open-sizechart]')) { qs('#size-chart').showModal(); return; }
    if (e.target.closest('[data-modal-close]')) { e.target.closest('dialog').close(); return; }
    const un = e.target.closest('[data-unit]');
    if (un) { qsa('[data-unit]').forEach(b => b.setAttribute('aria-pressed', String(b === un))); renderSizeChart(un.dataset.unit); return; }
    if (e.target.closest('#main-atc')) { addToCart(); return; }
    if (e.target.closest('#use-brand-logo')) {
      S.logo = brandLogoData(); S.logoName = NL.brand().name + ' logo';
      qs('#plogo-name').textContent = S.logoName;
      if (!S.personal) { S.personal = true; qs('#personal-toggle').checked = true; qs('#personal-fields').hidden = false; }
      renderGallery(); renderPrices();
      return;
    }
  });

  document.addEventListener('change', (e) => {
    if (e.target.name === 'deco') { S.decoMethod = e.target.value; renderPrices(); }
    if (e.target.name === 'loc') {
      S.location = e.target.value;
      S.view = (S.location === 'back' && VIEWS.includes('back')) ? 1 : 0;
      renderGallery(); renderPrices();
    }
    if (e.target.name === 'approved-logo') {
      S.approved = e.target.value;
      const a = APPROVED.find(x => x.key === S.approved);
      S.logo = a ? approvedSvgData(a.key) : null;
      S.logoName = a ? a.label : '';
      if (S.logo && !S.personal) { S.personal = true; qs('#personal-toggle').checked = true; qs('#personal-fields').hidden = false; }
      renderGallery(); renderPrices();
    }
    if (e.target.id === 'pcred') { S.cred = e.target.value; renderGallery(); renderPrices(); }
    if (e.target.id === 'personal-toggle') {
      S.personal = e.target.checked;
      if (S.personal && S.approved !== 'none' && !S.logo) { S.logo = approvedSvgData(S.approved); S.logoName = (APPROVED.find(x => x.key === S.approved) || {}).label || ''; }
      qs('#personal-fields').hidden = !S.personal;
      renderGallery(); renderPrices();
    }
    if (e.target.id === 'plogo' && e.target.files[0]) {
      const f = e.target.files[0];
      const r = new FileReader();
      r.onload = () => { S.logo = r.result; S.logoName = f.name; qs('#plogo-name').textContent = f.name; renderGallery(); };
      r.readAsDataURL(f);
    }
    const run = e.target.closest('[data-run-color]');
    if (run) {
      const v = Math.max(0, parseInt(run.value, 10) || 0);
      S.run[run.dataset.runColor][run.dataset.runSize] = v;
      run.value = v || '';
      renderRunTotals(); renderPrices();
    }
  });

  document.addEventListener('input', (e) => {
    if (e.target.id === 'pname') {
      S.name = e.target.value;
      qs('#pname-count').textContent = S.name.length;
      renderGallery(); renderPrices();
    }
    if (e.target.id === 'qty-input' || e.target.id === 'sticky-qty') {
      S.qty = Math.max(1, parseInt(e.target.value, 10) || 1);
      qs('#qty-input').value = S.qty;
      renderPrices();
    }
    const run = e.target.closest('[data-run-color]');
    if (run) {
      S.run[run.dataset.runColor][run.dataset.runSize] = Math.max(0, parseInt(run.value, 10) || 0);
      renderRunTotals(); renderPrices();
    }
  });
})();
