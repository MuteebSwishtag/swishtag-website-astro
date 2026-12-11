/* Campus Store — collection page: faceted filters, sort, layout toggle, URL state, mobile filter sheet. Original code. */
(function(){
'use strict';
function init(){
const {D, $, $$, money, esc, pcard, observeReveal, showDrawer, hideDrawer, wish, byId, colorsOf} = window.CS;
const GEAR = ['backpacks','drinkware','notebooks'];
const APPAREL = D.collections.filter(c => !c.gear).map(c => c.id);
const CATS = D.collections.filter(c => !c.items); // real categories (Game Day is a curated set)
const catName = id => (D.collections.find(c => c.id === id) || {}).name || id;
const SIZE_ORDER = ['XS','S','M','L','XL','2XL','3XL','4XL'];
const allSizes = SIZE_ORDER.filter(s => D.products.some(p => (p.sizes||[]).includes(s)));
const allColors = Object.keys(D.swatches).filter(c => D.products.some(p => p.colors[c]));
const stars = r => `<span class="stars" aria-hidden="true">${[1,2,3,4,5].map(k=>`<svg class="${r >= k - .25 ? '' : 'is-off'}"><use href="#i-star"/></svg>`).join('')}</span>`;

/* ---------- state <-> URL ---------- */
const S = {set:null, cats:[], colors:[], sizes:[], roles:[], min:'', max:'', sort:'featured', view:'3'};
function readURL(){
  const q = new URLSearchParams(location.search);
  const c = (q.get('c') || '').split(',').filter(Boolean);
  S.set = null; S.cats = [];
  if (c.length === 1 && c[0] === 'all-apparel') S.cats = APPAREL.slice();
  else if (c.length === 1 && D.collections.find(x => x.id === c[0] && x.items)) S.set = c[0];
  else S.cats = c.filter(id => CATS.some(x => x.id === id));
  const list = k => (q.get(k) || '').split(',').filter(Boolean);
  S.colors = list('color').filter(c => allColors.includes(c));
  S.sizes = list('size').filter(s => allSizes.includes(s));
  S.roles = list('role').filter(r => D.roles.some(x => x.id === r));
  S.min = q.get('min') || ''; S.max = q.get('max') || '';
  S.sort = q.get('sort') || 'featured'; S.view = q.get('view') || (innerWidth > 1180 ? '3' : '3');
}
function cParam(){
  if (S.set) return S.set;
  if (S.cats.length === APPAREL.length && APPAREL.every(c => S.cats.includes(c))) return 'all-apparel';
  return S.cats.join(',');
}
function writeURL(){
  const q = new URLSearchParams();
  const c = cParam(); if (c) q.set('c', c);
  if (S.colors.length) q.set('color', S.colors.join(','));
  if (S.sizes.length) q.set('size', S.sizes.join(','));
  if (S.roles.length) q.set('role', S.roles.join(','));
  if (S.min) q.set('min', S.min); if (S.max) q.set('max', S.max);
  if (S.sort !== 'featured') q.set('sort', S.sort);
  if (S.view !== '3') q.set('view', S.view);
  const s = q.toString().replace(/%2C/g, ',');
  history.replaceState(null, '', location.pathname + (s ? '?' + s : ''));
}

/* ---------- filtering ---------- */
function base(){
  if (S.set){ const c = D.collections.find(x => x.id === S.set); return c.items.map(byId); }
  return D.products;
}
function match(p, skip){
  if (skip !== 'cat' && S.cats.length && !S.cats.includes(p.collection)) return false;
  if (skip !== 'color' && S.colors.length && !S.colors.some(c => p.colors[c])) return false;
  if (skip !== 'size' && S.sizes.length && !S.sizes.some(s => (p.sizes||[]).includes(s))) return false;
  if (skip !== 'role' && S.roles.length && !S.roles.some(r => (p.roles||[]).includes(r))) return false;
  const min = parseFloat(S.min), max = parseFloat(S.max);
  if (!isNaN(min) && p.price < min * 100) return false;
  if (!isNaN(max) && p.price > max * 100) return false;
  return true;
}
function results(){
  const list = base().filter(p => match(p));
  const by = {
    best: (a,b) => b.reviews - a.reviews, rating: (a,b) => b.rating - a.rating || b.reviews - a.reviews,
    'price-asc': (a,b) => a.price - b.price, 'price-desc': (a,b) => b.price - a.price, name: (a,b) => a.name.localeCompare(b.name)
  }[S.sort];
  return by ? list.slice().sort(by) : list;
}
const activeCount = () => S.cats.length + S.colors.length + S.sizes.length + S.roles.length + (S.min ? 1 : 0) + (S.max ? 1 : 0) + (S.set ? 1 : 0);

/* ---------- filter UI ---------- */
const form = $('[data-filters]');
function renderFilters(){
  const pool = base();
  $('[data-f-cat]').innerHTML = CATS.map(c => { const n = pool.filter(p => p.collection === c.id && match(p,'cat')).length;
    return `<label class="f-check${n?'':' is-zero'}"><input type="checkbox" name="cat" value="${c.id}" ${S.cats.includes(c.id)?'checked':''}><span>${esc(c.name)}</span><small>${n}</small></label>`; }).join('');
  $('[data-f-color]').innerHTML = allColors.map(c => `<label class="f-color"><input type="checkbox" name="color" value="${esc(c)}" ${S.colors.includes(c)?'checked':''}><i style="--c:${D.swatches[c]}" aria-hidden="true"></i>${esc(c)}</label>`).join('');
  $('[data-f-size]').innerHTML = allSizes.map(s => `<label class="f-size"><input type="checkbox" name="size" value="${s}" ${S.sizes.includes(s)?'checked':''} aria-label="Size ${s}"><span aria-hidden="true">${s}</span></label>`).join('');
  $('[data-f-role]').innerHTML = D.roles.map(r => { const n = pool.filter(p => (p.roles||[]).includes(r.id) && match(p,'role')).length;
    return `<label class="f-check${n?'':' is-zero'}"><input type="checkbox" name="role" value="${r.id}" ${S.roles.includes(r.id)?'checked':''}><span>${esc(r.name)}</span><small>${n}</small></label>`; }).join('');
  form.elements.min.value = S.min; form.elements.max.value = S.max;
}
function syncCounts(){ // refresh facet counts without rebuilding inputs (keeps focus)
  const pool = base();
  $$('[name=cat]', form).forEach(i => { const n = pool.filter(p => p.collection === i.value && match(p,'cat')).length; const l = i.closest('label'); $('small', l).textContent = n; l.classList.toggle('is-zero', !n); });
  $$('[name=role]', form).forEach(i => { const n = pool.filter(p => (p.roles||[]).includes(i.value) && match(p,'role')).length; const l = i.closest('label'); $('small', l).textContent = n; l.classList.toggle('is-zero', !n); });
}
form.addEventListener('change', e => {
  const t = e.target; if (!t.name) return;
  const key = {cat:'cats', color:'colors', size:'sizes', role:'roles'}[t.name];
  if (key){ if (key === 'cats') S.set = null; S[key] = $$(`[name=${t.name}]:checked`, form).map(i => i.value); }
  else { S[t.name] = t.value.trim(); }
  update();
});
form.addEventListener('submit', e => e.preventDefault());
let priceT; form.addEventListener('input', e => { if (!['min','max'].includes(e.target.name)) return; clearTimeout(priceT); priceT = setTimeout(()=>{ S[e.target.name] = e.target.value.trim(); update(); }, 350); });
$$('.f-toggle').forEach(b => b.addEventListener('click', () => { const open = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', open); document.getElementById(b.getAttribute('aria-controls')).hidden = !open; }));

/* role tiles */
$$('[data-role]').forEach(b => b.addEventListener('click', () => {
  const r = b.dataset.role; S.roles = S.roles.includes(r) ? S.roles.filter(x => x !== r) : [...S.roles, r];
  $$(`[name=role]`, form).forEach(i => i.checked = S.roles.includes(i.value)); update(true);
}));
/* sort + view */
const sortSel = $('[data-sort]');
sortSel.addEventListener('change', () => { S.sort = sortSel.value; update(true); });
$$('[data-cols]').forEach(b => b.addEventListener('click', () => { S.view = b.dataset.cols; update(true); }));
/* clear */
function clearAll(){ S.set = null; S.cats = []; S.colors = []; S.sizes = []; S.roles = []; S.min = ''; S.max = ''; renderFilters(); update(true); }
$$('[data-clear]').forEach(b => b.addEventListener('click', clearAll));
/* active pills */
$('[data-active]').addEventListener('click', e => {
  const b = e.target.closest('[data-rm]'); if (!b) return;
  const [k, v] = b.dataset.rm.split(':');
  if (k === 'all'){ clearAll(); return; }
  if (k === 'set') S.set = null; else if (k === 'min' || k === 'max') S[k] = ''; else S[k] = S[k].filter(x => x !== v);
  renderFilters(); update(true);
});
/* chips navigate in place (no reload) */
window.CS_onCollection = id => { location.href = 'collection.html' + (id && id !== 'all' ? '?c=' + id : ''); };
$('[data-chips]').addEventListener('click', e => {
  const a = e.target.closest('[data-chip]'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault();
  const id = a.dataset.chip; S.set = null; S.cats = [];
  if (id === 'all-apparel') S.cats = APPAREL.slice(); else if (D.collections.find(c => c.id === id && c.items)) S.set = id; else if (id !== 'all') S.cats = [id];
  renderFilters(); update(true);
});

/* mobile filter sheet */
const fbtn = $('[data-open-filters]'), sheet = $('#filters');
fbtn.addEventListener('click', () => showDrawer('filters'));
$('[data-apply]').addEventListener('click', () => { hideDrawer(); setTimeout(()=>$('[data-grid]').scrollIntoView({behavior: window.CS.reduce ? 'auto' : 'smooth', block:'start'}), 80); });
new MutationObserver(() => { if (sheet.getAttribute('aria-hidden') === 'true') sheet.removeAttribute('aria-hidden'); }).observe(sheet, {attributes:true, attributeFilter:['aria-hidden']});
sheet.removeAttribute('aria-hidden');

/* ---------- render ---------- */
const grid = $('[data-grid]'), empty = $('[data-empty]');
function titleInfo(){
  if (S.set){ const c = D.collections.find(x => x.id === S.set); return {name:c.name, blurb:'Curated for kickoff, pep rallies and the student section.'}; }
  if (S.cats.length === 1){ const c = D.collections.find(x => x.id === S.cats[0]); return {name:c.name, blurb:c.blurb ? c.blurb + '. Made to order with campus artwork on eligible styles.' : 'Campus gear, made to order with your artwork.'}; }
  if (cParam() === 'all-apparel') return {name:'All apparel', blurb:D.featured.blurb + ': tees, fleece, polos, outerwear and more.'};
  if (S.cats.length > 1) return {name:'Your selection', blurb:S.cats.map(catName).join(' · ')};
  return {name:'Shop all', blurb:'Made-to-order apparel and gear for students, clubs and university departments. Add campus artwork on eligible styles.'};
}
function card(p, i){
  const coll = catName(p.collection);
  let h = pcard(p, i);
  h = h.replace('<div class="pcard__info">', `<div class="pcard__info"><span class="pcard__eyebrow">${esc(coll)}</span>`);
  h = h.replace(/<\/div>\s*<\/article>$/, `<span class="pcard__rate">${stars(p.rating)}<span>${p.rating.toFixed(1)} (${p.reviews})</span></span><p class="pcard__desc">${esc(p.desc)}</p></div></article>`);
  return h;
}
const promo = `<aside class="c-promo" aria-labelledby="promo-title">
  <div class="c-promo__grid" aria-hidden="true">${['S','M','L','XL'].map((s,k)=>`<span><b>${s}</b>${[6,12,9,4][k]}</span>`).join('')}</div>
  <p class="eyebrow">Club, team &amp; department orders</p>
  <h2 id="promo-title">Ordering for a whole <em>club or class?</em></h2>
  <p>Use the size-run grid to enter quantities for every size in one go. Group pricing starts at 12 pieces.</p>
  <a class="btn btn--coral" href="product.html?id=campus-tee&amp;mode=bulk">Try the size-run grid</a>
</aside>`;
function update(scrollTop){
  writeURL();
  const list = results(), info = titleInfo();
  const words = info.name.split(' ');
  $('[data-c-title]').innerHTML = words.length > 1 ? `${esc(words.slice(0,-1).join(' '))} <em>${esc(words.slice(-1)[0])}</em>` : `<em>${esc(info.name)}</em>`;
  $('[data-c-blurb]').textContent = info.blurb;
  $('[data-crumb]').textContent = info.name;
  document.title = info.name + ' | Campus Store';
  $$('[data-chip]').forEach(a => a.setAttribute('aria-current', a.dataset.chip === (cParam() || 'all') ? 'true' : 'false'));
  $$('[data-role]').forEach(b => b.setAttribute('aria-pressed', S.roles.includes(b.dataset.role)));
  sortSel.value = S.sort;
  $$('[data-cols]').forEach(b => b.setAttribute('aria-pressed', b.dataset.cols === S.view));
  grid.classList.toggle('is-list', S.view === 'list');
  grid.style.setProperty('--cols', S.view === '4' ? 4 : 3);
  $('[data-count]').innerHTML = `<b>${list.length}</b> ${list.length === 1 ? 'product' : 'products'}`;
  $('[data-apply-n]').textContent = list.length;
  const n = activeCount(); const fc = $('[data-f-count]'); fc.textContent = n; fc.hidden = !n;
  // active pills
  const pills = [];
  if (S.set) pills.push(['set:'+S.set, catName(S.set)]);
  if (cParam() !== 'all-apparel') S.cats.forEach(c => pills.push(['cats:'+c, catName(c)])); else pills.push(['all:', 'All apparel']);
  S.colors.forEach(c => pills.push(['colors:'+c, c])); S.sizes.forEach(s => pills.push(['sizes:'+s, 'Size ' + s]));
  S.roles.forEach(r => pills.push(['roles:'+r, D.roles.find(x=>x.id===r).name]));
  if (S.min) pills.push(['min:', 'From $' + S.min]); if (S.max) pills.push(['max:', 'Up to $' + S.max]);
  $('[data-active]').innerHTML = pills.map(([k,l]) => `<button type="button" class="c-pill" data-rm="${esc(k)}" aria-label="Remove filter ${esc(l)}">${esc(l)}<svg aria-hidden="true"><use href="#i-close"/></svg></button>`).join('') + (pills.length > 1 ? `<button type="button" class="c-pill c-pill--clear" data-rm="all:">Clear all</button>` : '');
  syncCounts();
  // grid
  const put = () => {
    if (!list.length){ grid.innerHTML = ''; empty.hidden = false; }
    else {
      empty.hidden = true;
      const cards = list.map((p,i) => card(p, i));
      const at = Math.min(cards.length, S.view === '4' ? 4 : 3);
      if (cards.length >= 2) cards.splice(at, 0, promo);
      grid.innerHTML = cards.join('');
      observeReveal(grid); wish.sync(grid);
    }
    grid.classList.remove('is-busy');
  };
  if (initDone && !window.CS.reduce){ grid.classList.add('is-busy'); setTimeout(put, 180); } else put();
  if (scrollTop && initDone){ const top = $('.c-layout').getBoundingClientRect().top + scrollY - 90; if (scrollY > top) scrollTo({top, behavior: window.CS.reduce ? 'auto' : 'smooth'}); }
}
let initDone = false;
readURL(); renderFilters(); update(); initDone = true;
addEventListener('popstate', () => { readURL(); renderFilters(); update(); });
}
if (window.CS) init(); else document.addEventListener('cs:ready', init, {once:true});
})();
