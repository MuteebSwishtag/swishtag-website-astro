/* Product card + quick add */
(function () {
  const D = window.NL_DATA, { esc, money, qs, qsa } = NL, I = NLIcons;

  function badgeHtml(p) {
    return p.badges.map(b => `<span class="badge ${b === 'New' ? 'badge--new' : ''}">${esc(b)}</span>`).join('') + (p.sale ? `<span class="badge">Sale</span>` : '');
  }

  function swatchesHtml(p, active) {
    if (p.colors.length < 2) return '';
    return `<div class="swatches" role="group" aria-label="Colors for ${esc(p.title)}">${p.colors.map(c => `<button class="swatch" type="button" data-card-swatch="${c}" aria-pressed="${c === active}" style="--sw:${D.COLORS[c].hex}" aria-label="${esc(D.COLORS[c].name)}" title="${esc(D.COLORS[c].name)}"></button>`).join('')}</div>`;
  }

  function card(p, opts = {}) {
    const color = opts.color || p.colors[0];
    const hasAlt = p.views && p.views.includes('back');
    return `<article class="pcard" data-card="${p.id}" data-color="${color}">
      <div class="pcard__media">
        <a href="${NL.productUrl(p.id, color)}" tabindex="-1" aria-hidden="true" data-card-link>
          <div class="pcard__img pcard__img--main" data-card-img="front">${NLArt.art(p, color, { view: 'front' })}</div>
          ${hasAlt ? `<div class="pcard__img pcard__img--alt" data-card-img="back">${NLArt.art(p, color, { view: 'back' })}</div>` : ''}
        </a>
        <div class="pcard__badges">${badgeHtml(p)}</div>
        <button class="wish-btn" type="button" data-wish-id="${p.id}" aria-pressed="${NL.Wishlist.has(p.id)}">${I.heart}</button>
        <button class="pcard__quick" type="button" data-quick-add="${p.id}">${I.plus} Quick add</button>
      </div>
      <div class="pcard__body">
        <div class="pcard__cat"><span>${esc(p.category)}</span></div>
        <h3 class="pcard__title"><a href="${NL.productUrl(p.id, color)}" data-card-link>${esc(p.title)}</a></h3>
        <div class="pcard__price">${money(p.price)}${p.compare ? ` <s>${money(p.compare)}</s>` : ''}</div>
        ${swatchesHtml(p, color)}
      </div>
    </article>`;
  }

  function setCardColor(cardEl, color) {
    const p = D.byId[cardEl.dataset.card];
    cardEl.dataset.color = color;
    qs('[data-card-img="front"]', cardEl).innerHTML = NLArt.art(p, color, { view: 'front' });
    const back = qs('[data-card-img="back"]', cardEl);
    if (back) back.innerHTML = NLArt.art(p, color, { view: 'back' });
    qsa('[data-card-link]', cardEl).forEach(a => a.href = NL.productUrl(p.id, color));
    qsa('[data-card-swatch]', cardEl).forEach(s => s.setAttribute('aria-pressed', String(s.dataset.cardSwatch === color)));
  }

  // Quick add modal
  let qaState = null;
  function ensureModal() {
    let d = qs('#quick-add');
    if (d) return d;
    d = document.createElement('dialog');
    d.className = 'modal'; d.id = 'quick-add'; d.setAttribute('aria-labelledby', 'qa-title');
    d.innerHTML = `<div class="modal__head"><h2 id="qa-title">Quick add</h2><button class="icon-btn" type="button" data-modal-close aria-label="Close quick add">${I.close}</button></div><div class="modal__body" id="qa-body"></div>`;
    document.body.appendChild(d);
    d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-modal-close]')) d.close(); });
    return d;
  }

  function renderQuickAdd() {
    const { p, color } = qaState;
    const body = qs('#qa-body');
    body.innerHTML = `<div class="qa">
      <div class="qa__media">${NLArt.art(p, color)}</div>
      <div>
        <div class="pcard__cat"><span>${esc(p.category)}</span></div>
        <h3>${esc(p.title)}</h3>
        <div class="price-lg">${money(p.price)}</div>
        <div class="opt" style="margin-top:16px"><div class="opt__label"><span>Color: <span class="val">${esc(D.COLORS[color].name)}</span></span></div>
          <div class="swatches swatches--lg" style="margin-left:-6px">${p.colors.map(c => `<button class="swatch" type="button" data-qa-color="${c}" aria-pressed="${c === color}" style="--sw:${D.COLORS[c].hex}" aria-label="${esc(D.COLORS[c].name)}"></button>`).join('')}</div></div>
        ${p.sizes.length > 1 ? `<div class="opt" style="margin-top:12px"><div class="opt__label"><span>Size</span><a class="opt__link" href="${NL.productUrl(p.id)}#size-chart">${I.ruler} Size chart</a></div>
          <div class="sizes">${p.sizes.map(s => { const so = p.soldOut.some(x => x.color === color && x.size === s); return `<button class="size-btn ${so ? 'is-soldout' : ''}" type="button" data-qa-size="${s}" aria-pressed="${qaState.size === s}" ${so ? 'disabled aria-label="' + s + ' (sold out)"' : ''}>${s}</button>`; }).join('')}</div></div>` : ''}
        <p class="form-error" id="qa-error" role="alert"></p>
        <div class="buy-row" style="margin-top:16px"><button class="btn btn--primary btn--lg" type="button" data-qa-add>Add to cart</button><a class="btn btn--outline btn--lg" href="${NL.productUrl(p.id, color)}">Full details</a></div>
        <p class="small muted" style="margin-top:12px">Need decoration, personalization or a full size run? Open full details.</p>
      </div>
    </div>`;
  }

  function openQuickAdd(id, color) {
    const p = D.byId[id];
    qaState = { p, color: color || p.colors[0], size: p.sizes.length > 1 ? null : p.sizes[0] };
    const d = ensureModal();
    renderQuickAdd();
    d.showModal();
  }

  document.addEventListener('click', (e) => {
    const sw = e.target.closest('[data-card-swatch]');
    if (sw) { setCardColor(sw.closest('.pcard'), sw.dataset.cardSwatch); return; }
    const qa = e.target.closest('[data-quick-add]');
    if (qa) { const c = qa.closest('.pcard'); openQuickAdd(qa.dataset.quickAdd, c && c.dataset.color); return; }
    if (!qaState) return;
    const qc = e.target.closest('[data-qa-color]');
    if (qc) { qaState.color = qc.dataset.qaColor; renderQuickAdd(); return; }
    const qsz = e.target.closest('[data-qa-size]');
    if (qsz) { qaState.size = qsz.dataset.qaSize; qsa('[data-qa-size]').forEach(b => b.setAttribute('aria-pressed', String(b === qsz))); qs('#qa-error').textContent = ''; return; }
    if (e.target.closest('[data-qa-add]')) {
      if (!qaState.size) { qs('#qa-error').textContent = 'Please choose a size.'; return; }
      NL.Cart.add([{ id: qaState.p.id, color: qaState.color, size: qaState.size, qty: 1 }]);
      qs('#quick-add').close();
      NL.layout.renderCartDrawer();
      NL.openDrawer(qs('#cart-drawer'));
    }
  });

  NLCards = window.NLCards = { card, setCardColor, openQuickAdd, badgeHtml };
})();
