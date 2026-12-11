/* Realistic product photography renderer.
   Product photos: AI-generated blank studio shots (front + back for apparel), background removed and
   recolored per colorway with a luminance-preserving tint, composited on one consistent warm studio
   backdrop (see images/CREDITS.md). Overlays: subtle brand chest mark + live personalization preview. */
(function () {
  const D = window.NL_DATA;
  const IMG = 'images/products/';

  // Which views exist as photos
  const HAS_BACK = new Set(['qzip', 'tee', 'polo', 'hoodie', 'softshell', 'oxford']);

  function lum(hex) {
    const h = hex.replace('#', '');
    const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
      .map(c => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  const isLight = (hex) => lum(hex) > 0.35;

  /* Anchor points in % of the 5:6 image canvas.
     left-chest = wearer's left chest = viewer's right. sleeve = wearer's left sleeve = viewer's right sleeve. */
  const A = {
    qzip:      { front: { 'left-chest': [63, 30, 8], 'right-chest': [37, 30, 8], 'sleeve': [76, 26, 4.5] }, back: { 'back': [50, 33, 20] }, brand: ['front', 'left-chest'] },
    tee:       { front: { 'left-chest': [62, 31, 8], 'right-chest': [38, 31, 8], 'sleeve': [73, 30, 4.5] }, back: { 'back': [50, 36, 20] }, brand: ['front', 'left-chest'] },
    polo:      { front: { 'left-chest': [61, 33, 7.5], 'right-chest': [39, 33, 7.5], 'sleeve': [72, 30, 4.5] }, back: { 'back': [50, 36, 20] }, brand: ['front', 'left-chest'] },
    hoodie:    { front: { 'left-chest': [61, 34, 8], 'right-chest': [39, 34, 8], 'sleeve': [71, 34, 4.5] }, back: { 'back': [50, 42, 20] }, brand: ['front', 'left-chest'] },
    softshell: { front: { 'left-chest': [62, 32, 8], 'right-chest': [38, 32, 8], 'sleeve': [75, 30, 4.5] }, back: { 'back': [50, 34, 20] }, brand: ['front', 'left-chest'] },
    oxford:    { front: { 'left-chest': [61, 29, 7], 'right-chest': [39, 29, 7], 'sleeve': [75, 32, 4.5] }, back: { 'back': [50, 32, 20] }, brand: ['front', 'left-chest'] },
    vest:      { front: { 'left-chest': [61, 32, 6], 'right-chest': [39, 32, 6], 'sleeve': [61, 32, 6] }, back: { 'back': [50, 40, 20] }, brand: ['front', 'left-chest'] },
    beanie:    { front: { c: [50, 62, 13] } },
    cap:       { front: { c: [40, 45, 11] } },
    tumbler:   { front: { c: [43, 52, 15] } },
    mug:       { front: { c: [44, 50, 15] } },
    bottle:    { front: { c: [50, 52, 12] } },
    tote:      { front: { c: [50, 60, 18] } },
    backpack:  { front: { c: [50, 66, 13] } }
  };

  function anchor(pid, view, key) {
    const a = A[pid] || A.tee;
    if (a.front.c) return view === 'front' ? a.front.c : null; // hard goods: one imprint spot on front
    const v = a[view];
    return v && v[key] ? v[key] : null;
  }

  function brandMark(pid, view, light) {
    const a = A[pid] || A.tee;
    let pos;
    if (a.front.c) pos = view === 'front' ? a.front.c : null;
    else pos = (a[view] && a.brand && a.brand[0] === view) ? a[view][a.brand[1]] : null;
    if (!pos) return '';
    const [x, y, w] = pos;
    return `<span class="pimg__brand ${light ? 'is-on-light' : 'is-on-dark'}" style="left:${x}%;top:${y}%;width:${w}%" aria-hidden="true">
      <svg viewBox="0 0 40 30" focusable="false"><path d="M2 22 20 3l18 19h-9.5L20 12.2 11.5 22H2Z"/><rect x="12" y="25" width="16" height="3.2"/></svg></span>`;
  }

  function personalOverlay(pid, view, p, light) {
    const loc = p.location || 'left-chest';
    const key = (loc === 'back') ? 'back' : loc;
    const onView = (key === 'back') ? 'back' : 'front';
    if (onView !== view) return '';
    const pos = anchor(pid, view, key);
    if (!pos) return '';
    const [x, y, w] = pos;
    const big = key === 'back';
    let html = `<span class="pimg__personal ${light ? 'is-on-light' : 'is-on-dark'}" style="left:${x}%;top:${y}%;--pw:${w}%">`;
    if (p.logo) html += `<img class="pimg__plogo" src="${p.logo}" alt="" style="width:100%">`;
    if (p.name) html += `<span class="pimg__pname ${big ? 'is-big' : ''}">${escapeXml(p.name)}</span>`;
    html += `</span>`;
    return html;
  }

  /**
   * Render a product photo.
   * opts: { view: 'front'|'back', personal: {name, logo, location}, eager: bool, sizes }
   */
  function art(product, colorKey, opts = {}) {
    const pid = product.id;
    const color = product.colors.includes(colorKey) ? colorKey : product.colors[0];
    const hex = (D.COLORS[color] || D.COLORS.navy).hex;
    const light = isLight(hex);
    let view = opts.view === 'back' ? 'back' : 'front';
    if (view === 'back' && !HAS_BACK.has(pid)) view = 'front';
    const src = `${IMG}${pid}-${color}-${view}.webp`;
    const cname = (D.COLORS[color] || {}).name || '';
    const viewName = (opts.view === 'back' && HAS_BACK.has(pid)) ? 'back view' : 'front view';
    const p = opts.personal || null;
    const hasPersonal = p && (p.name || p.logo);
    const overlay = hasPersonal ? personalOverlay(pid, view, p, light) : brandMark(pid, view, light);
    const loading = opts.eager ? 'eager' : 'lazy';
    return `<div class="art pimg" data-pid="${pid}" data-view="${view}">
      <img class="pimg__img" src="${src}" width="1000" height="1200" alt="${escapeXml(product.title)} in ${escapeXml(cname)}, ${viewName}" loading="${loading}" decoding="async">
      ${overlay}
    </div>`;
  }

  function escapeXml(s) {
    return String(s).replace(/[<>&"']/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  window.NLArt = { art, isLight, escapeXml, HAS_BACK };
})();
