/* Realistic product photography renderer.
   Product photos: AI-generated blank studio shots (front + back for apparel), background removed and
   recolored per colorway with a luminance-preserving tint, composited on one consistent warm studio
   backdrop (see images/CREDITS.md). Overlays: subtle brand chest mark + live personalization preview. */
(function () {
  const D = window.NL_DATA;
  const IMG = 'images/products/';

  // Which views exist as photos
  const HAS_BACK = new Set(['qzip', 'polo', 'hoodie', 'softshell', 'scrubtop']);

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
    scrubtop:    { front: { 'left-chest': [60, 37, 9], 'right-chest': [40, 37, 9], 'sleeve': [83, 30, 5] }, back: { 'back': [50, 30, 20] }, brand: ['front', 'left-chest'] },
    scrubset:    { front: { 'left-chest': [30, 30, 5.5], 'right-chest': [18, 30, 5.5], 'sleeve': [40, 26, 3.5] }, brand: ['front', 'left-chest'] },
    labcoat:     { front: { 'left-chest': [63, 31, 8], 'right-chest': [37, 31, 8], 'sleeve': [74, 30, 4.5] }, brand: ['front', 'left-chest'] },
    studentcoat: { front: { 'left-chest': [63, 35, 8], 'right-chest': [37, 35, 8], 'sleeve': [76, 34, 4.5] }, brand: ['front', 'left-chest'] },
    scrubjacket: { front: { 'left-chest': [62, 33, 7], 'right-chest': [38, 33, 7], 'sleeve': [76, 36, 4.5] }, brand: ['front', 'left-chest'] },
    underscrub:  { front: { 'left-chest': [61, 31, 7], 'right-chest': [39, 31, 7], 'sleeve': [76, 40, 4.5] }, brand: ['front', 'left-chest'] },
    fleece:      { front: { 'left-chest': [61, 36, 7], 'right-chest': [39, 36, 7], 'sleeve': [75, 38, 4.5] }, brand: ['front', 'left-chest'] },
    scrubpant:   { front: { c: [42, 30, 7] } },
    jogger:      { front: { c: [62, 30, 7] } },
    socks:       { front: { c: [40, 30, 6] } },
    clogs:       { front: { c: [50, 50, 8] } },
    badgereel:   { front: { c: [50, 30, 9] } },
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
      <svg viewBox="8 14 34 24" focusable="false"><path d="M8.5 35.5c1.5-6.5 6-10.3 12.3-10.3 2.6 0 4.7.7 6.4 2l3.3-6.4c1.2-2.3 3-3.6 5.4-3.8l3.6-.3-2.3 2.2 3.3 1.6-3.6 1c-.3 2.3-1.4 4.3-3.3 5.9l-6.8 5.6c-2.6 2.1-5.9 3.2-9.9 3.2H8.5Z"/><path d="M19.5 27.8c2.7-.2 5 .6 6.8 2.4-2.5 2-5.6 3-9.3 3 1.5-1.6 2.3-3.4 2.5-5.4Z" class="wing"/></svg></span>`;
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
