/* Campus Store — data-driven product detail page: gallery + zoom, options, size-run grid, decoration,
   personalization preview, volume pricing, cart, wishlist, recently viewed, sticky add to cart. Original code. */
(function(){
'use strict';
function init(){
const CS = window.CS, {D, $, $$, IMG, money, esc, byId, colorsOf, toast, addToCart, openSize, openHelp, pcard, observeReveal, wish, PURL, CURL} = CS;
const q = new URLSearchParams(location.search);
const p = byId(q.get('id')) || byId('campus-hoodie');
const cs = colorsOf(p);
const coll = D.collections.find(c => c.id === p.collection) || {id:'all', name:'Shop all'};
const T = D.decor[p.type] || D.decor.shirt;
const sizes = p.sizes || null;
const st = {
  color: (q.get('color') && p.colors[q.get('color')]) ? q.get('color') : cs[0][0],
  mode: sizes && q.get('mode') === 'bulk' ? 'bulk' : 'single',
  size: '', qty: 1, run: {}, method: T.methods[0][0], locs: [T.locations[0][0]],
  pers: false, text: '', thread: null, font: 'block', slide: 0
};
st.thread = (p.threadBy && p.threadBy[st.color]) || p.thread || 'White';
const stars = r => `<span class="stars" aria-hidden="true">${[1,2,3,4,5].map(k=>`<svg class="${r >= k - .25 ? '' : 'is-off'}"><use href="#i-star"/></svg>`).join('')}</span>`;
const pct = d => Math.round(d * 100) + '%';
const isApparel = p.type === 'shirt';

/* ---------- gallery model ---------- */
function slides(){
  const im = p.colors[st.color];
  return [
    {kind:'cut', src:IMG(im), set:`assets/img/v/${im}-760.webp 760w, ${IMG(im)} 1000w`, thumb:`assets/img/v/${im}-480.webp`, alt:`${p.name} in ${st.color}`, w:1000, h:1250},
    {kind:'photo', src:IMG(p.life), set:`assets/img/v/${p.life}-480.webp 480w, assets/img/v/${p.life}-900.webp 900w, ${IMG(p.life)} 1400w`, thumb:`assets/img/v/${p.life}-480.webp`, alt:p.lifeAlt, cap:'On campus', w:900, h:1125},
    {kind:'cut', src:`assets/img/v/d-${im.slice(2)}.webp`, set:`assets/img/v/d-${im.slice(2)}-480.webp 480w, assets/img/v/d-${im.slice(2)}.webp 520w`, thumb:`assets/img/v/d-${im.slice(2)}-480.webp`, alt:`Close-up detail of the ${p.name} in ${st.color}`, cap:'Detail', w:520, h:650}
  ];
}

/* ---------- decoration icons ---------- */
const SHAPES = {
  shirt:'<path d="M17 6 8 10l3 8 4-1.5V42h18V16.5l4 1.5 3-8-9-4a7 7 0 0 1-14 0Z"/>',
  cap:'<path d="M7 30c0-11 7-19 17-19s17 8 17 19Z"/><path d="M7 30h34c-2 4-10 6-17 6S9 34 7 30Z"/><path d="M24 11v19"/>',
  bag:'<rect x="11" y="10" width="26" height="32" rx="7"/><path d="M18 10V7a6 6 0 0 1 12 0v3"/><rect x="16" y="28" width="16" height="10" rx="3"/>',
  cup:'<path d="M14 9h18l-2 33H16Z"/><path d="M32 15h4a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-5"/><path d="M13 9h20M25 9l3-5"/>',
  book:'<rect x="12" y="6" width="25" height="36" rx="2.5"/><path d="M16 6v36M33 6v36"/>'
};
function locIcon(id, at){
  const [x, y] = at; const big = /full|wrap|back$/.test(id) && id !== 'back';
  const mk = big ? `<rect class="mk" x="${x*0.48-6}" y="${y*0.48-6}" width="12" height="11" rx="1.5"/>` : `<rect class="mk" x="${x*0.48-2.6}" y="${y*0.48-2}" width="5.2" height="3.6" rx=".8"/>`;
  return `<svg viewBox="0 0 48 48" aria-hidden="true">${SHAPES[p.type] || SHAPES.shirt}${mk}</svg>`;
}

/* ---------- pricing ---------- */
const tierFor = n => { let t = D.tiers[0]; D.tiers.forEach(x => { if (n >= x[0]) t = x; }); return t; };
const addons = () => {
  const m = (T.methods.find(x => x[0] === st.method) || [0,0,0])[2];
  const l = st.locs.reduce((s,id) => s + ((T.locations.find(x => x[0] === id) || [0,0,0])[2]), 0);
  const pz = st.pers && st.text.trim() ? D.persFee : 0;
  return {m, l, pz, sum: m + l + pz};
};
const sizeFee = s => (p.sizeFees || {})[s] || 0;
function lines(){ // [{size, qty}]
  if (!sizes) return [{size:'', qty: st.qty}];
  if (st.mode === 'single') return [{size: st.size, qty: st.qty}];
  return sizes.map(s => ({size:s, qty:+st.run[s] || 0})).filter(l => l.qty > 0);
}
function calc(){
  const ls = lines(), n = ls.reduce((s,l) => s + l.qty, 0) || 0;
  const [, disc] = tierFor(Math.max(1, n)), a = addons();
  const per = ls.map(l => ({...l, each: Math.round((p.price + sizeFee(l.size)) * (1 - disc)) + a.sum}));
  const total = per.reduce((s,l) => s + l.each * l.qty, 0);
  const full = ls.reduce((s,l) => s + (p.price + sizeFee(l.size) + a.sum) * l.qty, 0);
  const unitNow = Math.round(p.price * (1 - disc)) + a.sum;
  return {n, disc, a, per, total, saved: full - total, unitNow};
}

/* ---------- render ---------- */
const root = $('[data-pdp-root]');
const methodCards = T.methods.map(([id, name, fee]) => `<label class="ocard"><input type="radio" name="method" value="${id}" ${id===st.method?'checked':''}><span class="ocard__in"><span class="ocard__name">${esc(name)}</span><span class="ocard__fee">${fee ? '+' + money(fee) + ' / item' : 'Included'}</span></span></label>`).join('');
const locCards = T.locations.map(([id, name, fee, at]) => `<label class="ocard ocard--loc"><input type="checkbox" name="loc" value="${id}" ${st.locs.includes(id)?'checked':''}><span class="ocard__in">${locIcon(id, at)}<span class="ocard__name">${esc(name)}</span><span class="ocard__fee">${fee ? '+' + money(fee) : 'Included'}</span></span><span class="ocard__tick" aria-hidden="true"><svg><use href="#i-check"/></svg></span></label>`).join('');
const prodDays = {shirt:[7,10], cap:[7,10], bag:[8,12], cup:[5,7], book:[5,7]}[p.type] || [7,10];
function addBiz(d, n){ const x = new Date(d); while (n > 0){ x.setDate(x.getDate() + 1); if (x.getDay() % 6) n--; } return x; }
const fmt = d => d.toLocaleDateString('en-US', {weekday:'short', month:'short', day:'numeric'});
const eta = [addBiz(new Date(), prodDays[0] + 3), addBiz(new Date(), prodDays[1] + 5)];
const persLabel = {shirt:'name or initials', cap:'initials or year', bag:'name or initials', cup:'name', book:'name or initials'}[p.type];
const maxChars = p.type === 'cap' ? 10 : 16;
const recIds = D.products.filter(x => x.id !== p.id).sort((a,b) => (b.collection === p.collection) - (a.collection === p.collection) || ((b.roles||[]).filter(r => (p.roles||[]).includes(r)).length - (a.roles||[]).filter(r => (p.roles||[]).includes(r)).length) || b.reviews - a.reviews).slice(0,4);

root.classList.remove('is-pending');
$('[data-info]').innerHTML = `
    <p class="pdp__eyebrow"><a href="${CURL(coll.id)}">${esc(coll.name)}</a></p>
    <h1 class="pdp__title" id="pdp-title">${esc(p.name)}</h1>
    <div class="pdp__meta">${stars(p.rating)}<span><a href="#reviews" data-tab-go="tab-desc">${p.rating.toFixed(1)} (${p.reviews} reviews)</a></span><span class="sep" aria-hidden="true"></span><span>SKU ${esc(p.sku)}</span></div>
    <div class="pdp__price" aria-live="polite"><strong data-unit>${money(p.price)}</strong><s data-was hidden></s><span class="pdp__save" data-save hidden></span></div>
    <p class="pdp__note">Per item${T.methods[0][2] === 0 ? ', ' + T.methods[0][1].toLowerCase() + ' in one location included' : ''}. Group pricing from 12 pieces.</p>
    <p class="pdp__desc">${esc(p.desc)}</p>
    <form class="pdp-form" data-form novalidate>
      <fieldset class="o-group"><legend class="o-label"><span>Color <b data-color-name>${esc(st.color)}</b></span></legend>
        <div class="o-swatches">${cs.map(([c]) => `<label class="o-swatch" title="${esc(c)}"><input type="radio" name="color" value="${esc(c)}" ${c===st.color?'checked':''} aria-label="${esc(c)}"><span style="--c:${D.swatches[c]}"></span></label>`).join('')}</div>
      </fieldset>
      ${sizes ? `
      <fieldset class="o-group"><legend class="visually-hidden">Order type</legend>
        <div class="seg" role="presentation"><label><input type="radio" name="mode" value="single" ${st.mode==='single'?'checked':''}><span>Single size</span></label><label><input type="radio" name="mode" value="bulk" ${st.mode==='bulk'?'checked':''}><span>Size run (bulk)</span></label></div>
      </fieldset>
      <fieldset class="o-group" data-single ${st.mode==='bulk'?'hidden':''}><legend class="o-label"><span>Size <b data-size-name>Select a size</b></span><button type="button" class="size-link" data-size-chart><svg aria-hidden="true"><use href="#i-ruler"/></svg>Size chart</button></legend>
        <div class="o-sizes">${sizes.map(s => `<label class="o-size"><input type="radio" name="size" value="${s}" aria-label="${s}${sizeFee(s)?', plus '+money(sizeFee(s)):''}"><span aria-hidden="true">${s}${sizeFee(s)?`<small>+${money(sizeFee(s))}</small>`:''}</span></label>`).join('')}</div>
      </fieldset>
      <fieldset class="o-group" data-bulk ${st.mode==='single'?'hidden':''}><legend class="o-label"><span>Size run <b>Enter a quantity for each size</b></span><button type="button" class="size-link" data-size-chart><svg aria-hidden="true"><use href="#i-ruler"/></svg>Size chart</button></legend>
        <div class="run">
          <div class="run__grid">${sizes.map(s => `<div class="run__cell" data-run-cell="${s}"><label for="run-${s}">${s}${sizeFee(s)?`<small>+${money(sizeFee(s))}</small>`:''}</label><input id="run-${s}" type="number" inputmode="numeric" min="0" max="999" placeholder="0" data-run="${s}" aria-label="Quantity in size ${s}"></div>`).join('')}</div>
          <div class="run__foot"><span><b data-run-total>0</b> pieces · <span data-run-tier>add 12+ for group pricing</span></span>
            <span class="run__quick"><button type="button" data-run-fill="12">Fill 12</button><button type="button" data-run-fill="48">Fill 48</button><button type="button" data-run-fill="0">Reset</button></span></div>
        </div>
      </fieldset>` : `<p class="o-group o-label">Size <b>One size fits most</b></p>`}
      <div class="o-group" data-single-qty ${st.mode==='bulk'?'hidden':''}><label class="o-label" for="qty">Quantity</label>
        <div class="stepper"><button type="button" data-qty="-1" aria-label="Decrease quantity"><svg><use href="#i-minus"/></svg></button><input id="qty" name="qty" type="number" inputmode="numeric" min="1" max="999" value="1"><button type="button" data-qty="1" aria-label="Increase quantity"><svg><use href="#i-plus"/></svg></button></div>
      </div>
      <fieldset class="o-group"><legend class="o-label"><span>Decoration method</span></legend><div class="cards" style="--n:${T.methods.length}">${methodCards}</div></fieldset>
      <fieldset class="o-group"><legend class="o-label"><span>Decoration location <b data-loc-name></b></span></legend><div class="cards cards--loc" style="--n:${Math.min(4, T.locations.length)}">${locCards}</div></fieldset>
      <details class="acc" data-pers-acc>
        <summary><span><b>Personalization</b> · ${persLabel} +${money(D.persFee)}, campus logo free</span><svg aria-hidden="true"><use href="#i-down"/></svg></summary>
        <div class="acc__body">
          <label class="switch"><input type="checkbox" role="switch" name="pers" aria-describedby="pers-hint"><span>Add ${p.type === 'cup' ? 'engraving' : p.type === 'book' ? 'a debossed name' : 'embroidery'} and preview it on the product</span></label>
          <div class="pers-fields" data-pers-fields hidden>
            <div class="field"><label for="pers-text">Your text</label><input id="pers-text" type="text" name="text" maxlength="${maxChars}" autocomplete="off" placeholder="${p.type==='cap' ? 'CLASS 27' : 'ALEX RIVERA'}"><p class="field__hint" id="pers-hint"><span>Preview updates on the main photo</span><span data-pers-count>0/${maxChars}</span></p></div>
            <div class="pers-row">
              <fieldset class="o-group" style="margin:0"><legend class="field__label">${p.type === 'cup' ? 'Finish' : 'Thread color'}</legend><div class="threads">${Object.entries(D.threads).map(([n,c]) => `<label class="thread" title="${n}"><input type="radio" name="thread" value="${n}" ${n===st.thread?'checked':''} aria-label="${n}"><span style="--c:${c}"></span></label>`).join('')}</div></fieldset>
              <fieldset class="o-group" style="margin:0"><legend class="field__label">Lettering</legend><div class="seg fonts"><label><input type="radio" name="font" value="block" checked><span>Block</span></label><label><input type="radio" name="font" value="script"><span>Serif</span></label></div></fieldset>
            </div>
          </div>
        </div>
      </details>
      <table class="tiers" data-tiers><caption>Volume pricing <span>Price drops automatically</span></caption>
        <thead><tr><th scope="col">Quantity</th><th scope="col">Price per item</th><th scope="col">You save</th></tr></thead><tbody></tbody></table>
      <div class="total"><div class="total__lines" data-total-lines></div><div class="total__sum"><span>Total</span><strong data-total>${money(p.price)}</strong></div></div>
      <div class="buy"><button class="btn btn--coral" type="submit" data-atc>Add to cart</button><button class="pdp-wish" type="button" data-wish="${p.id}" aria-pressed="${wish.has(p.id)}" aria-label="Save ${esc(p.name)} to wishlist"><svg><use href="#i-heart"/></svg></button></div>
      <p class="pdp-error" role="alert" data-error></p>
    </form>
    <div class="notes">
      <p><svg aria-hidden="true"><use href="#i-box"/></svg><span><b>Minimum order:</b> 1 piece. Group pricing starts at 12 pieces in any size mix.</span></p>
      <p><svg aria-hidden="true"><use href="#i-clock"/></svg><span><b>Production:</b> ${prodDays[0]}–${prodDays[1]} business days after artwork proof approval.</span></p>
    </div>
    <p class="quote-link"><svg aria-hidden="true"><use href="#i-users"/></svg><span>Need bulk pricing for a club or department? <button type="button" data-help="contact">Request a quote</button></span></p>
    <div class="ship"><svg aria-hidden="true"><use href="#i-truck"/></svg><div><b>Estimated delivery ${fmt(eta[0])} – ${fmt(eta[1])}</b>Includes ${prodDays[0]}–${prodDays[1]} business days of production plus standard shipping. Order by 2 PM CT.</div></div>
    <ul class="trust">
      <li><svg aria-hidden="true"><use href="#i-check"/></svg>Campus artwork applied to university brand standards.</li>
      <li><svg aria-hidden="true"><use href="#i-check"/></svg>Free digital proof before anything goes into production.</li>
      <li><svg aria-hidden="true"><use href="#i-check"/></svg>Club and department PO numbers accepted in the cart note.</li>
    </ul>
  `;
$('[data-pdp-rest]').innerHTML = `<section class="ptabs-sec" aria-label="Product information" id="reviews">
  <div class="tabs" role="tablist" aria-label="Product information">
    <button class="tab" role="tab" id="tab-desc" aria-controls="panel-desc" aria-selected="true">Description</button>
    <button class="tab" role="tab" id="tab-deco" aria-controls="panel-deco" aria-selected="false" tabindex="-1">Decoration options</button>
    <button class="tab" role="tab" id="tab-ship" aria-controls="panel-ship" aria-selected="false" tabindex="-1">Shipping &amp; returns</button>
  </div>
  <div class="tabpanel" role="tabpanel" id="panel-desc" aria-labelledby="tab-desc" tabindex="0">
    <div><h2>${esc(p.caption)}</h2><p>${esc(p.desc)}</p><p>Rated ${p.rating.toFixed(1)} out of 5 from ${p.reviews} sample reviews. Colors: ${cs.map(c => c[0]).join(', ')}.${sizes ? ' Sizes ' + sizes[0] + '–' + sizes[sizes.length-1] + '.' : ' One size.'}</p></div>
    <table class="specs"><caption class="visually-hidden">Specifications</caption><tbody>${Object.entries(p.specs || {}).map(([k,v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}<tr><th scope="row">Item</th><td>${esc(p.sku)}</td></tr></tbody></table>
  </div>
  <div class="tabpanel" role="tabpanel" id="panel-deco" aria-labelledby="tab-deco" tabindex="0" hidden>
    <div><h2>Decoration options</h2><p>Every order includes one ${T.methods[0][1].toLowerCase()} location. Your campus logo, club mark or department lock-up is digitized and proofed before production.</p></div>
    <table class="specs"><tbody>${T.methods.map(([,n,f]) => `<tr><th scope="row">${esc(n)}</th><td>${f ? '+' + money(f) + ' per item' : 'Included'}</td></tr>`).join('')}${T.locations.map(([,n,f]) => `<tr><th scope="row">${esc(n)}</th><td>${f ? '+' + money(f) + ' per item' : 'Included location'}</td></tr>`).join('')}<tr><th scope="row">Personalization</th><td>+${money(D.persFee)} per item</td></tr></tbody></table>
  </div>
  <div class="tabpanel" role="tabpanel" id="panel-ship" aria-labelledby="tab-ship" tabindex="0" hidden>
    <div><h2>Shipping &amp; returns</h2><p>Made-to-order items ship ${prodDays[0]}–${prodDays[1]} business days after proof approval. Club and department orders can ship to one campus address.</p></div>
    <ul><li>Free campus delivery on orders over $75 (demo).</li><li>Decorated items can be exchanged for a size swap within 30 days.</li><li>Defects or decoration errors are reprinted at no cost.</li><li>Personalized items are final sale unless there is a production error.</li></ul>
  </div>
</section>
<section class="rec" aria-labelledby="rec-title">
  <div class="rec__head"><div><p class="eyebrow">Pairs well with</p><h2 id="rec-title">Complete the <em>look</em></h2></div><a class="link-underline" href="${CURL(coll.id)}">Shop ${esc(coll.name)}</a></div>
  <div class="rec__grid">${recIds.map((x,i) => pcard(x, i)).join('')}</div>
</section>
<section class="rec" aria-labelledby="recent-title" data-recent hidden>
  <div class="rec__head"><div><p class="eyebrow">Picked up where you left off</p><h2 id="recent-title">Recently <em>viewed</em></h2></div></div>
  <div class="rec__grid" data-recent-grid></div>
</section>`;

/* breadcrumbs + meta */
$('[data-crumbs]').innerHTML = `<li><a href="index.html">Home</a></li><li><a href="${CURL(coll.id)}">${esc(coll.name)}</a></li><li><span aria-current="page">${esc(p.name)}</span></li>`;
document.title = p.name + ' | ' + coll.name + ' | Campus Store';
const md = $('meta[name=description]'); if (md) md.content = p.desc + ' Made to order with campus decoration and group pricing.';

/* ---------- gallery behaviour ---------- */
const track = $('[data-track]'), thumbs = $('[data-thumbs]'), count = $('[data-g-count]'), dots = $('[data-g-dots]');
function persPos(){ const at = (p.persBy && p.persBy[st.color]) || p.pers || [50,40]; return at; }
function renderGallery(){
  const sl = slides();
  if (!track.dataset.built){ // first run: keep the server-painted slide 0 image (LCP), add the rest around it
    const f0 = $('[data-slide="0"]', track), i0 = $('img', f0);
    if (i0.getAttribute('src') !== sl[0].set.split(' ')[0]){ i0.srcset = sl[0].set; i0.src = sl[0].set.split(' ')[0]; }
    i0.alt = sl[0].alt; i0.removeAttribute('id'); f0.setAttribute('aria-label', 'Photo 1 of ' + sl.length);
    f0.insertAdjacentHTML('beforeend', '<span class="pers-preview" data-pers-preview aria-hidden="true"></span>');
    track.insertAdjacentHTML('beforeend', sl.slice(1).map((s,j) => { const k = j + 1; return `<figure class="g-slide${s.kind==='photo'?' is-photo':''}" data-slide="${k}" aria-label="Photo ${k+1} of ${sl.length}">
      <img src="${s.src}" srcset="${s.set}" sizes="(max-width:960px) 100vw, 46vw" alt="${esc(s.alt)}" width="${s.w}" height="${s.h}" loading="lazy" draggable="false">
      ${s.cap ? `<figcaption>${s.cap}</figcaption>` : ''}</figure>`; }).join(''));
    thumbs.innerHTML = sl.map((s,k) => `<button type="button" class="g-thumb${s.kind==='cut'?' is-cut':''}" data-thumb="${k}" aria-label="Show photo ${k+1} of ${sl.length}" aria-current="${k===0}"><img src="${s.thumb}" alt="" width="84" height="105" loading="lazy"></button>`).join('');
    track.dataset.built = '1';
  } else { // color change: swap sources in place
    $$('.g-slide', track).forEach((f,k) => { const i = $('img', f), s = sl[k]; if (i.getAttribute('src') === s.src) return;
      i.classList.add('is-swap'); i.srcset = s.set; i.src = k === 0 ? s.set.split(' ')[0] : s.src; i.alt = s.alt; i.onload = () => i.classList.remove('is-swap'); });
    $$('[data-thumb] img', thumbs).forEach((i,k) => { i.src = sl[k].thumb; });
  }
  paintPers(); syncDots();
}
function go(n, instant){
  const max = slides().length - 1; n = Math.max(0, Math.min(max, n)); st.slide = n;
  const x = track.clientWidth * n;
  if (instant) track.scrollTo({left:x, behavior:'auto'}); else track.scrollTo({left:x, behavior: CS.reduce ? 'auto' : 'smooth'});
  syncDots();
}
function syncDots(){
  const n = st.slide, max = slides().length;
  count.textContent = (n + 1) + ' / ' + max;
  $$('[data-thumb]', thumbs).forEach((b,k) => b.setAttribute('aria-current', k === n));
  $$('span', dots).forEach((d,k) => d.classList.toggle('is-active', k === n));
  $('[data-g-step="-1"]').disabled = n === 0; $('[data-g-step="1"]').disabled = n === max - 1;
}
let scrollT; track.addEventListener('scroll', () => { clearTimeout(scrollT); scrollT = setTimeout(() => { const n = Math.round(track.scrollLeft / track.clientWidth); if (n !== st.slide){ st.slide = n; syncDots(); } }, 60); }, {passive:true});
thumbs.addEventListener('click', e => { const b = e.target.closest('[data-thumb]'); if (b) go(+b.dataset.thumb); });
$$('[data-g-step]').forEach(b => b.addEventListener('click', () => go(st.slide + +b.dataset.gStep)));
track.addEventListener('keydown', e => { if (e.key === 'ArrowRight'){ e.preventDefault(); go(st.slide + 1); } if (e.key === 'ArrowLeft'){ e.preventDefault(); go(st.slide - 1); } if (e.key === 'Enter') openZoom(st.slide); });
addEventListener('resize', () => go(st.slide, true));
// click on main photo (no drag) opens zoom on desktop
let down = null;
track.addEventListener('pointerdown', e => { down = {x:e.clientX, y:e.clientY}; });
track.addEventListener('click', e => { if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) return; if (e.target.closest('.g-slide')) openZoom(st.slide); });

/* ---------- personalization preview ---------- */
function paintPers(){
  const el = $('[data-pers-preview]'); if (!el) return;
  const [x, y] = persPos(); const txt = st.text.trim();
  el.style.setProperty('--x', x + '%'); el.style.setProperty('--y', y + '%'); el.style.setProperty('--r', (p.persRot || 0) + 'deg');
  el.style.setProperty('--t', D.threads[st.thread] || '#fff'); el.style.setProperty('--fs', p.persSize || 1);
  el.textContent = txt || (p.type === 'cap' ? 'CLASS 27' : 'YOUR NAME');
  el.classList.toggle('is-serif', st.font === 'script');
  el.classList.toggle('is-on', st.pers);
}

/* ---------- form behaviour ---------- */
const form = $('[data-form]');
function setColor(c){
  st.color = c; $('[data-color-name]').textContent = c;
  if (!st.persTouched){ st.thread = (p.threadBy && p.threadBy[c]) || p.thread || 'White'; const r = $(`[name=thread][value="${st.thread}"]`, form); if (r) r.checked = true; }
  const url = new URL(location.href); url.searchParams.set('color', c); history.replaceState(null, '', url);
  renderGallery(); if (st.slide === 1) go(0);
  stickyImg();
}
form.addEventListener('change', e => {
  const t = e.target;
  if (t.name === 'color') setColor(t.value);
  if (t.name === 'mode'){ st.mode = t.value; $('[data-single]').hidden = st.mode === 'bulk'; $('[data-bulk]').hidden = st.mode !== 'bulk'; $('[data-single-qty]').hidden = st.mode === 'bulk'; err(''); if (st.mode === 'bulk') setTimeout(() => { const f = $('[data-run]'); f && f.focus({preventScroll:true}); }, 30); }
  if (t.name === 'size'){ st.size = t.value; $('[data-size-name]').textContent = t.value + (sizeFee(t.value) ? ' (+' + money(sizeFee(t.value)) + ')' : ''); $('[data-single]').classList.remove('has-error'); err(''); }
  if (t.name === 'method') st.method = t.value;
  if (t.name === 'loc'){ st.locs = $$('[name=loc]:checked', form).map(i => i.value); if (!st.locs.length){ t.checked = true; st.locs = [t.value]; toast('Choose at least one decoration location'); } }
  if (t.name === 'pers'){ st.pers = t.checked; $('[data-pers-fields]').hidden = !st.pers; if (st.pers){ go(0); setTimeout(() => $('#pers-text').focus({preventScroll:true}), 50); } paintPers(); }
  if (t.name === 'thread'){ st.thread = t.value; st.persTouched = true; paintPers(); }
  if (t.name === 'font'){ st.font = t.value; paintPers(); }
  refresh();
});
form.addEventListener('input', e => {
  const t = e.target;
  if (t.name === 'text'){ st.text = t.value.replace(/[<>]/g, ''); $('[data-pers-count]').textContent = st.text.length + '/' + maxChars; paintPers(); refresh(); }
  if (t.dataset.run){ const v = Math.max(0, Math.min(999, parseInt(t.value, 10) || 0)); st.run[t.dataset.run] = v; t.closest('.run__cell').classList.toggle('has-qty', v > 0); refresh(); }
  if (t.name === 'qty'){ st.qty = Math.max(1, Math.min(999, parseInt(t.value, 10) || 1)); refresh(); }
});
form.addEventListener('focusout', e => { if (e.target.name === 'qty') e.target.value = st.qty; });
$$('[data-qty]', form).forEach(b => b.addEventListener('click', () => { st.qty = Math.max(1, Math.min(999, st.qty + +b.dataset.qty)); $('#qty').value = st.qty; refresh(); }));
$$('[data-run-fill]', form).forEach(b => b.addEventListener('click', () => {
  const n = +b.dataset.runFill; const w = {XS:.04,S:.18,M:.3,L:.26,XL:.14,'2XL':.05,'3XL':.02,'4XL':.01};
  const tot = sizes.reduce((s,z) => s + (w[z] || .1), 0); let left = n;
  sizes.forEach((z,k) => { const v = k === sizes.length - 1 ? left : Math.round(n * (w[z] || .1) / tot); st.run[z] = Math.max(0, Math.min(left, v)); left -= st.run[z]; });
  $$('[data-run]', form).forEach(i => { const v = st.run[i.dataset.run] || 0; i.value = v || ''; i.closest('.run__cell').classList.toggle('has-qty', v > 0); });
  refresh();
}));
const errEl = $('[data-error]'); const err = m => { errEl.textContent = m; };

/* ---------- live totals ---------- */
const tbody = $('[data-tiers] tbody'), totalEl = $('[data-total]');
let lastTotal = null;
function refresh(){
  const c = calc(), a = c.a;
  tbody.innerHTML = D.tiers.map(([min, d], k) => { const nx = D.tiers[k+1]; const range = nx ? `${min}–${nx[0]-1}` : `${min}+`;
    const cur = tierFor(Math.max(1, c.n))[0] === min;
    return `<tr class="${cur?'is-current':''}"${cur?' aria-current="true"':''}><td>${range}</td><td>${money(Math.round(p.price*(1-d)))}${a.sum ? ` <small>+ ${money(a.sum)} options</small>` : ''}</td><td>${d ? pct(d) : '—'}</td></tr>`; }).join('');
  $('[data-unit]').textContent = money(c.unitNow);
  const was = $('[data-was]'), save = $('[data-save]');
  was.hidden = save.hidden = !c.disc; if (c.disc){ was.textContent = money(p.price + a.sum); save.textContent = 'Group price · save ' + pct(c.disc); }
  const n = c.n;
  const L = [];
  L.push(`${n || 0} ${n === 1 ? 'item' : 'items'} × ${money(Math.round(p.price*(1-c.disc)))}${c.disc ? ' (' + pct(c.disc) + ' off)' : ''}`);
  if (a.m) L.push(`${T.methods.find(x=>x[0]===st.method)[1]} +${money(a.m)} / item`);
  if (a.l) L.push(`Extra locations +${money(a.l)} / item`);
  if (a.pz) L.push(`Personalization +${money(a.pz)} / item`);
  if (sizes && st.mode === 'bulk' && sizes.some(s => sizeFee(s) && st.run[s])) L.push('Extended sizes priced per size');
  if (c.saved > 0) L.push(`<b style="color:var(--navy)">You save ${money(c.saved)}</b>`);
  $('[data-total-lines]').innerHTML = L.join('<br>');
  totalEl.textContent = money(c.total);
  if (lastTotal !== null && lastTotal !== c.total && !CS.reduce){ totalEl.classList.remove('tick'); void totalEl.offsetWidth; totalEl.classList.add('tick'); }
  lastTotal = c.total;
  $('[data-loc-name]').textContent = st.locs.map(id => T.locations.find(x => x[0]===id)[1]).join(', ');
  if (sizes){ const rt = $('[data-run-total]'); rt.textContent = st.mode === 'bulk' ? n : Object.values(st.run).reduce((s,v)=>s+(+v||0),0);
    const nt = D.tiers.find(t => t[0] > n); $('[data-run-tier]').textContent = c.disc ? `${pct(c.disc)} group pricing applied${nt ? ` · ${nt[0]-n} more for ${pct(nt[1])}` : ''}` : `add ${12 - n > 0 ? 12 - n : 0} more for group pricing`; }
  // sticky bar text
  $('[data-sticky-total]').textContent = money(c.total);
  $('[data-sticky-sel]').textContent = [st.color, sizes ? (st.mode === 'bulk' ? n + ' pcs size run' : (st.size || 'Select size')) : 'One size', st.pers && st.text.trim() ? '“' + st.text.trim() + '”' : ''].filter(Boolean).join(' · ');
}

/* ---------- add to cart ---------- */
form.addEventListener('submit', e => {
  e.preventDefault();
  if (sizes && st.mode === 'single' && !st.size){ err('Please choose a size.'); const g = $('[data-single]'); g.classList.remove('has-error'); void g.offsetWidth; g.classList.add('has-error'); $('[name=size]', form).focus(); return; }
  const c = calc();
  if (!c.n){ err('Enter a quantity for at least one size.'); $('[data-run]', form).focus(); return; }
  if (st.pers && !st.text.trim()){ err('Type the text for your personalization, or switch it off.'); $('#pers-text').focus(); return; }
  err('');
  const method = T.methods.find(x => x[0] === st.method)[1];
  const locs = st.locs.map(id => T.locations.find(x => x[0] === id)[1]).join(' + ');
  const note = [method + ' · ' + locs, st.pers ? `“${st.text.trim()}” in ${st.thread}` : '', c.disc ? `Group price ${pct(c.disc)} off` : ''].filter(Boolean).join(' · ');
  let ok = true;
  c.per.forEach((l, k) => { ok = addToCart(p.id, st.color, l.size, l.qty, {each: l.each, note, silent: k < c.per.length - 1}) && ok; });
  if (ok){ const b = $('[data-atc]'); b.textContent = 'Added ✓'; setTimeout(() => b.textContent = 'Add to cart', 1600); }
});
$('[data-sticky-add]').addEventListener('click', () => {
  if (sizes && st.mode === 'single' && !st.size){ $('[data-single]').scrollIntoView({behavior: CS.reduce ? 'auto' : 'smooth', block:'center'}); }
  form.requestSubmit();
});
$('[data-tab-go]') && $('[data-tab-go]').addEventListener('click', () => selectTab('tab-desc'));

/* ---------- tabs ---------- */
const tabs = $$('[role=tab]');
function selectTab(id, focus){ tabs.forEach(t => { const on = t.id === id; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; document.getElementById(t.getAttribute('aria-controls')).hidden = !on; if (on && focus) t.focus(); }); }
tabs.forEach((t,k) => { t.addEventListener('click', () => selectTab(t.id)); t.addEventListener('keydown', e => {
  const m = {ArrowRight:1, ArrowLeft:-1}[e.key]; if (m){ e.preventDefault(); selectTab(tabs[(k + m + tabs.length) % tabs.length].id, true); }
  if (e.key === 'Home'){ e.preventDefault(); selectTab(tabs[0].id, true); } if (e.key === 'End'){ e.preventDefault(); selectTab(tabs[tabs.length-1].id, true); } }); });

/* ---------- sticky add to cart ---------- */
const sticky = $('[data-sticky]'), atc = $('[data-atc]'), sAdd = $('[data-sticky-add]');
$('[data-sticky-name]').textContent = p.name;
function stickyImg(){ const i = $('[data-sticky-img]'); i.src = `assets/img/v/${p.colors[st.color]}-480.webp`; }
stickyImg();
if ('IntersectionObserver' in window){
  let atcVisible = true, footVisible = false, priceGone = false;
  const set = () => { const on = priceGone && !atcVisible && !footVisible && !$('#zoom-dialog').open; sticky.classList.toggle('is-visible', on); sAdd.tabIndex = on ? 0 : -1; document.body.classList.toggle('has-sticky', on); };
  new IntersectionObserver(es => { atcVisible = es[0].isIntersecting; set(); }).observe(atc);
  new IntersectionObserver(es => { priceGone = !es[0].isIntersecting && es[0].boundingClientRect.top < 0; set(); }).observe($('.pdp__price'));
  new IntersectionObserver(es => { footVisible = es[0].isIntersecting; set(); }).observe($('.footer'));
  CS._stickySet = set;
}

/* ---------- recently viewed ---------- */
const RKEY = 'campus-store-recent';
let recent = []; try { recent = JSON.parse(localStorage.getItem(RKEY) || '[]').filter(id => byId(id)); } catch(_) {}
const others = recent.filter(id => id !== p.id).slice(0, 4);
if (others.length){ $('[data-recent]').hidden = false; $('[data-recent-grid]').innerHTML = others.map((id,i) => pcard(byId(id), i)).join(''); }
try { localStorage.setItem(RKEY, JSON.stringify([p.id, ...recent.filter(id => id !== p.id)].slice(0, 8))); } catch(_) {}

/* ---------- zoom dialog ---------- */
const dlg = $('#zoom-dialog'), stage = $('[data-zoom-stage]'), zimg = $('[data-zoom-img]'), zcount = $('[data-zoom-count]');
$('[data-zoom-title]').textContent = p.name;
const Z = {i:0, s:1, x:0, y:0, base:{w:0, h:0, l:0, t:0}};
const ZMAX = 4, ZSTEP = 2.5;
function fit(){
  const W = stage.clientWidth, H = stage.clientHeight, iw = zimg.naturalWidth || 1000, ih = zimg.naturalHeight || 1250;
  const r = Math.min(W / iw, H / ih); const w = iw * r, h = ih * r;
  Z.base = {w, h, l:(W - w) / 2, t:(H - h) / 2};
  zimg.style.width = w + 'px'; zimg.style.height = h + 'px';
}
function clamp(){
  const W = stage.clientWidth, H = stage.clientHeight, b = Z.base;
  const w = b.w * Z.s, h = b.h * Z.s;
  const minX = Math.min(b.l, W - w - b.l * 0) , maxX = Math.max(b.l, 0);
  // keep image covering the stage when larger than it, else centered
  if (w <= W){ Z.x = (W - w) / 2; } else { Z.x = Math.min(0, Math.max(W - w, Z.x)); }
  if (h <= H){ Z.y = (H - h) / 2; } else { Z.y = Math.min(0, Math.max(H - h, Z.y)); }
  void minX; void maxX;
}
function paint(){ clamp(); zimg.style.transform = `translate3d(${Z.x}px,${Z.y}px,0) scale(${Z.s})`; stage.classList.toggle('is-zoomed', Z.s > 1); }
function zoomAt(s, cx, cy){ // keep point (cx,cy) in stage coords fixed
  s = Math.max(1, Math.min(ZMAX, s));
  const ix = (cx - Z.x) / Z.s, iy = (cy - Z.y) / Z.s;
  Z.s = s; Z.x = cx - ix * s; Z.y = cy - iy * s; paint();
}
function reset(){ Z.s = 1; Z.x = Z.base.l; Z.y = Z.base.t; paint(); }
function loadZoom(i){
  const sl = slides(); Z.i = (i + sl.length) % sl.length; const s = sl[Z.i];
  stage.classList.add('no-anim');
  zimg.onload = () => { fit(); reset(); requestAnimationFrame(() => stage.classList.remove('no-anim')); };
  zimg.src = s.src; zimg.alt = s.alt; stage.setAttribute('aria-label', s.alt);
  zcount.textContent = (Z.i + 1) + ' / ' + sl.length;
  if (zimg.complete && zimg.naturalWidth){ fit(); reset(); requestAnimationFrame(() => stage.classList.remove('no-anim')); }
}
let zLast = null;
function openZoom(i){ zLast = document.activeElement; loadZoom(i); dlg.showModal(); document.body.classList.add('no-scroll'); requestAnimationFrame(() => { fit(); reset(); }); CS._stickySet && CS._stickySet(); $('[data-zoom-close]').focus(); }
function closeZoom(){ if (dlg.open) dlg.close(); }
dlg.addEventListener('close', () => { document.body.classList.remove('no-scroll'); go(Z.i, true); CS._stickySet && CS._stickySet(); (zLast && zLast.focus) ? zLast.focus({preventScroll:true}) : null; });
$('[data-zoom-open]').addEventListener('click', () => openZoom(st.slide));
$('[data-zoom-close]').addEventListener('click', closeZoom);
dlg.addEventListener('click', e => { if (e.target === dlg) closeZoom(); });
$$('[data-zoom-step]').forEach(b => b.addEventListener('click', () => loadZoom(Z.i + +b.dataset.zoomStep)));
$('[data-zoom-in]').addEventListener('click', () => zoomAt(Z.s >= ZSTEP ? ZMAX : ZSTEP, stage.clientWidth / 2, stage.clientHeight / 2));
$('[data-zoom-out]').addEventListener('click', () => { if (Z.s <= ZSTEP) reset(); else zoomAt(ZSTEP, stage.clientWidth / 2, stage.clientHeight / 2); });
addEventListener('resize', () => { if (dlg.open){ fit(); reset(); } });
dlg.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight' && Z.s === 1){ e.preventDefault(); loadZoom(Z.i + 1); }
  else if (e.key === 'ArrowLeft' && Z.s === 1){ e.preventDefault(); loadZoom(Z.i - 1); }
  else if (Z.s > 1 && ['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key)){ e.preventDefault(); const d = 60; Z.x += {ArrowRight:-d, ArrowLeft:d}[e.key] || 0; Z.y += {ArrowDown:-d, ArrowUp:d}[e.key] || 0; paint(); }
  else if (e.key === '+' || e.key === '='){ zoomAt(Math.min(ZMAX, Z.s + 1), stage.clientWidth/2, stage.clientHeight/2); }
  else if (e.key === '-'){ Z.s - 1 <= 1 ? reset() : zoomAt(Z.s - 1, stage.clientWidth/2, stage.clientHeight/2); }
  else if (e.key === 'Tab'){ // focus trap
    const f = $$('button:not([disabled])', dlg).filter(x => x.offsetParent !== null); const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
  }
});
// pointer: click/tap toggles zoom; mouse move pans (zoomed); touch/pen drag pans; two pointers pinch
const ptrs = new Map(); let drag = null, pinch = null, moved = false;
const local = e => { const r = stage.getBoundingClientRect(); return {x:e.clientX - r.left, y:e.clientY - r.top}; };
stage.addEventListener('pointerdown', e => {
  stage.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, local(e)); moved = false;
  if (ptrs.size === 2){ const [a, b] = [...ptrs.values()]; pinch = {d:Math.hypot(a.x-b.x, a.y-b.y), s:Z.s}; drag = null; stage.classList.add('is-dragging'); }
  else drag = {...local(e), x0:Z.x, y0:Z.y, type:e.pointerType};
});
stage.addEventListener('pointermove', e => {
  const pt = local(e);
  if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, pt);
  if (pinch && ptrs.size === 2){ const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x-b.x, a.y-b.y); moved = true; zoomAt(pinch.s * d / pinch.d, (a.x+b.x)/2, (a.y+b.y)/2); return; }
  if (drag && ptrs.size === 1){ const dx = pt.x - drag.x, dy = pt.y - drag.y; if (Math.hypot(dx, dy) > 6) moved = true;
    if (moved && Z.s > 1){ stage.classList.add('is-dragging'); Z.x = drag.x0 + dx; Z.y = drag.y0 + dy; paint(); } return; }
  // mouse hover pan when zoomed (no button pressed): image follows the cursor
  if (e.pointerType === 'mouse' && Z.s > 1 && !ptrs.size){
    const W = stage.clientWidth, H = stage.clientHeight, w = Z.base.w * Z.s, h = Z.base.h * Z.s;
    Z.x = w > W ? -(pt.x / W) * (w - W) : Z.x; Z.y = h > H ? -(pt.y / H) * (h - H) : Z.y;
    stage.classList.add('no-anim'); paint();
  }
});
const end = e => {
  const wasPinch = !!pinch; ptrs.delete(e.pointerId);
  if (ptrs.size < 2) pinch = null;
  stage.classList.remove('is-dragging');
  if (!ptrs.size){
    if (!moved && !wasPinch && e.type === 'pointerup'){ const pt = local(e); stage.classList.remove('no-anim'); Z.s > 1 ? reset() : zoomAt(ZSTEP, pt.x, pt.y); }
    if (Z.s < 1.05 && wasPinch) reset();
    drag = null;
  }
};
stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
stage.addEventListener('wheel', e => { e.preventDefault(); const pt = local(e); stage.classList.add('no-anim'); zoomAt(Z.s * (e.deltaY < 0 ? 1.15 : 1/1.15), pt.x, pt.y); if (Z.s <= 1.01) reset(); }, {passive:false});

/* ---------- go ---------- */
renderGallery(); refresh(); paintPers(); go(0, true);
$$('[data-reveal]').forEach(el => el.classList.add('is-revealed'));
observeReveal(root); wish.sync();
}
if (window.CS) init(); else document.addEventListener('cs:ready', init, {once:true});
})();
