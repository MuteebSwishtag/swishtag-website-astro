/* Crewmark — product page (PDP): gallery + zoom dialog, color state in URL hash, size validation,
   Single / Multiple-size ordering, "Make it yours" logo studio, live estimate, Request-a-quote validation.
   Reads prices/sizes from window.CATALOG (assets/js/catalog.js). Nothing is sent anywhere.
   Shopify: sections/main-product.liquid blocks; logo/location/method become line-item properties. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = $('[data-product-handle]'); if (!root) return;
  const P = (window.CATALOG && window.CATALOG.products[root.dataset.productHandle]) || {};
  const tiers = (window.CATALOG && window.CATALOG.tiers) || [[12, .1], [24, .15], [50, .22]];
  const form = $('[data-quote-form]');
  const mainBox = $('[data-gallery-main]'), mainImg = $('[data-main-img]'), zoomImg = $('[data-zoom-img]');
  const thumbs = $$('[data-thumb]');
  const money = v => '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const title = $('h1', form).textContent.trim();

  /* ---- Color: image, label, ANSI badge, URL hash (#color=key) ---- */
  const colorInputs = $$('input[name=color]', form);
  let view = 'main';
  const setView = (v) => {
    view = v;
    const c = colorInputs.find(i => i.checked);
    if (v === 'alt' && !c.dataset.alt) v = view = 'main';
    thumbs.forEach(t => t.setAttribute('aria-pressed', String(t.dataset.thumb === v)));
    const src = v === 'alt' ? c.dataset.alt : c.dataset.img;
    mainBox.classList.toggle('is-detail', v === 'detail');
    if (mainImg.getAttribute('src') !== src) {
      mainImg.classList.add('is-swapping');
      const n = new Image(); n.onload = n.onerror = () => { mainImg.src = src; mainImg.classList.remove('is-swapping'); }; n.src = src;
    }
    mainImg.alt = v === 'alt' ? `${title} in ${c.dataset.name}, second view` : `${title} in ${c.dataset.name}`;
    zoomImg.src = src; zoomImg.alt = mainImg.alt + ', enlarged';
  };
  const applyColor = (push) => {
    const c = colorInputs.find(i => i.checked); if (!c) return;
    $('[data-color-name]', form).textContent = c.dataset.name;
    $$('[data-thumb-img]').forEach(i => (i.src = c.dataset.card || c.dataset.img));
    const at = $('[data-thumb=alt]');   // second real angle of the SAME colour; hidden when that colour has none
    if (at) { at.hidden = !c.dataset.alt; if (c.dataset.alt) $('[data-alt-thumb-img]', at).src = c.dataset.altCard; }
    const b = $('[data-ansi-badge]'); if (b) b.textContent = c.dataset.hivis === 'true' ? b.dataset.ansi : 'Non-ANSI color';
    setView(view);
    if (push) { try { history.replaceState(null, '', location.pathname + location.search + '#color=' + c.value); } catch (e) { /* file:// sandbox */ } }
  };
  const fromHash = () => {
    const k = new URLSearchParams(location.hash.slice(1)).get('color');
    const i = colorInputs.find(x => x.value === k); if (i) { i.checked = true; applyColor(false); }
  };
  colorInputs.forEach(i => i.addEventListener('change', () => applyColor(true)));
  addEventListener('hashchange', fromHash);
  thumbs.forEach(t => t.addEventListener('click', () => setView(t.dataset.thumb)));
  fromHash();

  /* ---- Dialogs (native <dialog>; Esc + backdrop click close) ---- */
  const openDlg = (d, from) => { d._from = from; d.showModal(); };
  $$('dialog').forEach(d => {
    $$('[data-dlg-close]', d).forEach(b => b.addEventListener('click', () => d.close()));
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    d.addEventListener('close', () => { d._from?.focus(); const s = $('[data-zoom-stage]', d); if (s) s.classList.remove('is-zoomed'); });
  });
  const fit = $('#fit-dialog');
  $$('[data-fit-open]').forEach(b => b.addEventListener('click', () => {
    const s = $('input[name=size]:checked', form)?.value;
    $$('tr[data-row]', fit).forEach(r => r.classList.toggle('is-current', r.dataset.row === s));
    openDlg(fit, b);
  }));
  const zoom = $('#zoom-dialog'), stage = $('[data-zoom-stage]');
  $('[data-zoom-open]').addEventListener('click', e => openDlg(zoom, e.currentTarget));
  const origin = e => { const r = stage.getBoundingClientRect(); zoomImg.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`; };
  stage.addEventListener('click', e => { origin(e); stage.classList.toggle('is-zoomed'); });
  stage.addEventListener('mousemove', e => { if (stage.classList.contains('is-zoomed')) origin(e); });

  /* ---- Ordering format: single size vs size grid ---- */
  const fmt = () => $('input[name=format]:checked', form).value;
  const qtyIn = $('[data-qty]'), cells = $$('[data-qsize]', form);
  const gridTotal = () => cells.reduce((a, i) => a + Math.max(0, parseInt(i.value, 10) || 0), 0);
  const unitFor = n => { if (n >= 100) return P.bulk; let d = 0; tiers.forEach(([q, pct]) => { if (n >= q) d = pct; }); return P.price * (1 - d); };
  const estimate = () => {
    const n = fmt() === 'multi' ? gridTotal() : Math.max(1, parseInt(qtyIn.value, 10) || 1);
    const est = $('[data-estimate]');
    if (!P.price || !n) { est.textContent = ''; return; }
    const u = unitFor(n);
    est.innerHTML = `Estimated <b>${money(u)}</b> / piece · <b>${money(u * n)}</b> for ${n} pcs before decoration${n < 24 ? ' · add ' + (24 - n) + ' more for free logo setup' : ''}`;
  };
  const syncFormat = () => {
    const m = fmt() === 'multi';
    $$('[data-single]', form).forEach(e => (e.hidden = m));
    $$('[data-multi]', form).forEach(e => (e.hidden = !m));
    estimate();
  };
  $$('input[name=format]', form).forEach(i => i.addEventListener('change', () => { syncFormat(); clearErr(); }));
  cells.forEach(i => i.addEventListener('input', () => {
    i.classList.toggle('has-qty', (parseInt(i.value, 10) || 0) > 0);
    const n = gridTotal(); const used = cells.filter(c => (parseInt(c.value, 10) || 0) > 0);
    $('[data-grid-total]').textContent = `${n} pcs`; $('[data-buy-multi]').textContent = `${n} pcs total`;
    $('[data-grid-summary]').textContent = used.length ? used.map(c => `${c.dataset.qsize}×${parseInt(c.value, 10)}`).join(' · ') : 'No sizes entered yet';
    if (n) $('#f-grid').classList.remove('is-invalid');
    estimate();
  }));
  $('[data-qty-dec]').addEventListener('click', () => { qtyIn.value = Math.max(1, (parseInt(qtyIn.value, 10) || 1) - 1); estimate(); });
  $('[data-qty-inc]').addEventListener('click', () => { qtyIn.value = Math.min(9999, (parseInt(qtyIn.value, 10) || 0) + 1); estimate(); });
  qtyIn.addEventListener('input', estimate);

  /* ---- Logo studio ---- */
  const upload = $('[data-upload]'), file = $('#logo-file');
  $$('input[name=logo]', form).forEach(i => i.addEventListener('change', () => { upload.hidden = i.value !== 'custom' || !i.checked; $('#f-logo').classList.remove('is-invalid'); }));
  file.addEventListener('change', () => $('#f-logo').classList.remove('is-invalid'));
  ['size', 'location', 'method'].forEach(n => $$(`input[name=${n}]`, form).forEach(i => i.addEventListener('change', () => i.closest('.field').classList.remove('is-invalid'))));

  /* ---- Validation + demo confirmation ---- */
  const alertBox = $('[data-alert]'), alertList = $('[data-alert-list]'), confirmBox = $('[data-confirm]');
  const clearErr = () => { alertBox.classList.remove('is-shown'); $$('.field.is-invalid', form).forEach(f => f.classList.remove('is-invalid')); };
  form.addEventListener('submit', e => {
    e.preventDefault(); clearErr(); confirmBox.classList.remove('is-shown');
    const errs = [];
    const need = (ok, id, msg) => { if (!ok) { $('#' + id).classList.add('is-invalid'); errs.push([id, msg]); } };
    if (fmt() === 'single') need($('input[name=size]:checked', form), 'f-size', 'Size');
    else need(gridTotal() > 0, 'f-grid', 'Quantities by size');
    const logo = $('input[name=logo]:checked', form);
    need(logo && (logo.value !== 'custom' || file.files.length), 'f-logo', logo && logo.value === 'custom' ? 'Custom logo artwork' : 'Logo');
    need($('input[name=location]:checked', form), 'f-location', 'Logo location');
    need($('input[name=method]:checked', form), 'f-method', 'Decoration method');
    if (errs.length) {
      alertList.innerHTML = errs.map(([id, m]) => `<li><a href="#${id}">${m}</a></li>`).join('');
      $$('a', alertList).forEach(a => a.addEventListener('click', ev => { ev.preventDefault(); const f = $(a.getAttribute('href')); f.scrollIntoView({ behavior: 'smooth', block: 'center' }); $('input', f)?.focus({ preventScroll: true }); }));
      alertBox.classList.add('is-shown'); alertBox.scrollIntoView({ behavior: 'smooth', block: 'center' }); alertBox.focus({ preventScroll: true });
      return;
    }
    const c = $('input[name=color]:checked', form);
    const sizes = fmt() === 'multi' ? cells.filter(i => (parseInt(i.value, 10) || 0) > 0).map(i => `${i.dataset.qsize} × ${parseInt(i.value, 10)}`).join(', ') : `${$('input[name=size]:checked', form).value} × ${Math.max(1, parseInt(qtyIn.value, 10) || 1)}`;
    const rows = [['Product', title], ['Color', c.dataset.name], ['Sizes', sizes], ['Logo', logo.closest('.logo-card').querySelector('.logo-card__name').textContent + (logo.value === 'custom' ? ` (${file.files[0].name})` : '')],
      ['Location', $('input[name=location]:checked', form).value], ['Method', $('input[name=method]:checked', form).value]];
    $('[data-confirm-list]').innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${String(v).replace(/[<>&]/g, '')}</dd>`).join('');
    confirmBox.classList.add('is-shown'); confirmBox.scrollIntoView({ behavior: 'smooth', block: 'center' }); confirmBox.focus({ preventScroll: true });
  });

  syncFormat();
})();
