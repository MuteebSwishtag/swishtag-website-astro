/* Campus Store — Prestige-style behaviors. Original vanilla JS (no Prestige code). */
(function(){
'use strict';
let booted = false;
function boot(){
if (booted) return; booted = true;
const D = window.CAMPUS;
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const IMG = n => 'assets/img/' + n + '.webp';
const money = c => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(c/100);
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const byId = id => D.products.find(p => p.id === id);
const colorsOf = p => Object.entries(p.colors);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let io = null;
const unit = (p,size) => p.price + ((p.sizeFees||{})[size]||0);
const PURL = (id, color) => 'product.html?id=' + encodeURIComponent(id) + (color ? '&color=' + encodeURIComponent(color) : '');
const CURL = id => 'collection.html' + (id && id !== 'all' ? '?c=' + encodeURIComponent(id) : '');
const SRC = n => `src="${IMG(n)}" srcset="assets/img/v/${n}-480.webp 480w, ${IMG(n)} 1000w"`;
/* wishlist (localStorage, shared by every page) */
const WKEY = 'campus-store-wishlist';
let wishes = []; try { wishes = JSON.parse(localStorage.getItem(WKEY) || '[]'); } catch(_) { wishes = []; }
const wish = {
  has: id => wishes.includes(id),
  toggle(id){ const on = !wishes.includes(id); wishes = on ? [...wishes, id] : wishes.filter(x => x !== id); try { localStorage.setItem(WKEY, JSON.stringify(wishes)); } catch(_){} return on; },
  sync(root=document){ $$('[data-wish]', root).forEach(b => { const id = b.dataset.wish || (b.closest('[data-pcard]')||{}).dataset?.pcard; if (id) b.setAttribute('aria-pressed', wishes.includes(id)); }); }
};

/* ---------- toast ---------- */
const toastEl = $('[data-toast]'); let toastT;
function toast(msg){ toastEl.textContent = msg; toastEl.classList.add('is-visible'); clearTimeout(toastT); toastT = setTimeout(()=>toastEl.classList.remove('is-visible'), 2600); }

/* ---------- announcement ---------- */
(function(){
  const items = $$('.announcement__item'); let i = 0, t;
  const go = d => { const cur = items[i]; cur.classList.remove('is-active'); cur.classList.add('is-leaving');
    setTimeout(()=>cur.classList.remove('is-leaving'), 650);
    i = (i + d + items.length) % items.length; items[i].classList.add('is-active'); };
  const play = () => { if (reduce) return; clearInterval(t); t = setInterval(()=>go(1), 4500); };
  $$('[data-ann]').forEach(b => b.addEventListener('click', ()=>{ go(+b.dataset.ann); play(); }));
  play();
})();

/* ---------- header: transparent -> solid, hide on scroll down ---------- */
const header = $('#header');
(function(){
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    header.classList.toggle('is-solid', y > 40);
    if (y > 500 && y > lastY + 4 && !header.classList.contains('mega-open')) header.classList.add('is-hidden');
    else if (y < lastY - 4 || y < 500) header.classList.remove('is-hidden');
    lastY = y;
  };
  addEventListener('scroll', onScroll, {passive:true}); onScroll();
})();

/* ---------- mega menu ---------- */
(function(){
  $$('.has-mega').forEach(item => {
    const btn = $('.nav__link', item); let t;
    const open = () => { clearTimeout(t); $$('img[data-src]', item).forEach(i => { i.src = i.dataset.src; i.removeAttribute('data-src'); }); item.classList.add('is-open'); header.classList.add('mega-open'); btn.setAttribute('aria-expanded','true'); };
    const close = (now) => { clearTimeout(t); t = setTimeout(()=>{ item.classList.remove('is-open'); header.classList.remove('mega-open'); btn.setAttribute('aria-expanded','false'); }, now?0:180); };
    item.addEventListener('mouseenter', open); item.addEventListener('mouseleave', ()=>close());
    btn.addEventListener('click', ()=> item.classList.contains('is-open') ? close(true) : open());
    item.addEventListener('focusout', e => { if (!item.contains(e.relatedTarget)) close(true); });
    item.addEventListener('keydown', e => { if (e.key === 'Escape'){ close(true); btn.focus(); } });
    $$('a', item).forEach(a => a.addEventListener('click', ()=>close(true)));
  });
})();

/* ---------- drawers (menu / search / cart / quick) ---------- */
const overlay = $('[data-overlay]');
let openDrawer = null, lastFocus = null;
function showDrawer(id){
  const d = document.getElementById(id); if (!d) return;
  $$('img[data-src]', d).forEach(i => { i.src = i.dataset.src; i.removeAttribute('data-src'); });
  if (openDrawer && openDrawer !== d) hideDrawer(true);
  lastFocus = document.activeElement;
  overlay.hidden = false; requestAnimationFrame(()=>overlay.classList.add('is-visible'));
  d.classList.add('is-open'); d.setAttribute('aria-hidden','false'); document.body.classList.add('no-scroll');
  $$(`[aria-controls="${id}"]`).forEach(b => b.setAttribute('aria-expanded','true'));
  openDrawer = d;
  setTimeout(()=>{ const f = d.querySelector('input[type=search]') || d.querySelector('[data-close]'); f && f.focus(); }, 60);
}
function hideDrawer(keepOverlay){
  const d = openDrawer; if (!d) return;
  d.classList.remove('is-open'); d.setAttribute('aria-hidden','true');
  $$(`[aria-controls="${d.id}"]`).forEach(b => b.setAttribute('aria-expanded','false'));
  openDrawer = null;
  if (!keepOverlay){ overlay.classList.remove('is-visible'); setTimeout(()=>{ if(!openDrawer) overlay.hidden = true; }, 450); document.body.classList.remove('no-scroll'); lastFocus && lastFocus.focus && lastFocus.focus({preventScroll:true}); }
}
document.addEventListener('click', e => {
  const o = e.target.closest('[data-open]'); if (o){ e.preventDefault(); showDrawer(o.dataset.open); return; }
  if (e.target.closest('[data-close]')) hideDrawer();
});
overlay.addEventListener('click', ()=>hideDrawer());
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && openDrawer) hideDrawer();
  if (e.key === 'Tab' && openDrawer){ // focus trap
    const f = $$('a[href],button:not([disabled]),input:not([disabled]),textarea,select,summary,[tabindex]:not([tabindex="-1"])', openDrawer).filter(x => x.offsetParent !== null);
    if (!f.length) return; const first = f[0], last = f[f.length-1];
    if (e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
  }
});

/* ---------- slideshow ---------- */
(function(){
  const root = $('[data-slideshow]'); if (!root) return;
  const slides = $$('.slide', root), dots = $$('.dot', root); let i = 0, t; const DUR = 6500;
  root.style.setProperty('--slide-dur', DUR + 'ms');
  const promote = () => slides.forEach(s => { $$('[data-srcset]', s).forEach(x => { x.srcset = x.dataset.srcset; x.removeAttribute('data-srcset'); }); const img = $('img', s); if (img.dataset.src){ img.src = img.dataset.src; img.removeAttribute('data-src'); } });
  if (document.readyState === 'complete') setTimeout(promote, 300); else addEventListener('load', () => setTimeout(promote, 300));
  function go(n){
    promote();
    slides[i].classList.remove('is-active'); slides[i].setAttribute('aria-hidden','true');
    dots[i].classList.remove('is-active'); dots[i].setAttribute('aria-selected','false');
    i = (n + slides.length) % slides.length;
    slides[i].classList.add('is-active'); slides[i].removeAttribute('aria-hidden');
    const d = dots[i]; d.classList.remove('is-active'); void d.offsetWidth; d.classList.add('is-active'); d.setAttribute('aria-selected','true');
    schedule();
  }
  function schedule(){ clearTimeout(t); if (reduce || root.classList.contains('is-paused')) return; t = setTimeout(()=>go(i+1), DUR); }
  dots.forEach((d,n) => d.addEventListener('click', ()=>go(n)));
  $('[data-pause]', root).addEventListener('click', e => { root.classList.toggle('is-paused'); e.currentTarget.setAttribute('aria-label', root.classList.contains('is-paused') ? 'Play slideshow' : 'Pause slideshow'); schedule(); });
  root.addEventListener('keydown', e => { if (e.key==='ArrowRight') go(i+1); if (e.key==='ArrowLeft') go(i-1); });
  let x0 = null; root.addEventListener('pointerdown', e => x0 = e.clientX); root.addEventListener('pointerup', e => { if (x0!==null && Math.abs(e.clientX-x0) > 60) go(i + (e.clientX < x0 ? 1 : -1)); x0 = null; });
  if (reduce) root.classList.add('is-paused');
  schedule();
})();

/* ---------- product card ---------- */
function card(p, i=0){
  const cs = colorsOf(p); const [c0, img0] = cs[0];
  const alt = cs[1] ? cs[1][1] : (p.hover || null);
  const badge = p.badge ? `<span class="card__badge${p.badge==='New'?' card__badge--new':''}">${p.badge}</span>` : '';
  const sw = cs.length > 1 ? `<div class="card__swatches">${cs.map(([c],k)=>`<button type="button" class="swatch${k?'':' is-active'}" style="--c:${D.swatches[c]}" data-swatch="${esc(c)}" aria-label="${esc(c)}" aria-pressed="${k?'false':'true'}"></button>`).join('')}</div>` : '';
  return `<article class="card" data-reveal style="--i:${i}" data-card="${p.id}">
    <div class="card__media-wrap">
    <a class="card__media" href="${PURL(p.id)}" aria-label="${esc(p.name)}">
      ${badge}
      <img class="card__img1${alt?' has-alt':''}" src="${IMG(img0)}" alt="${esc(p.name)} in ${esc(c0)}" loading="lazy" width="1000" height="1250">
      ${alt ? `<img class="card__img2" src="${IMG(alt)}" alt="" loading="lazy" width="1000" height="1250">` : ''}
    </a>
    <button type="button" class="card__quick" data-quick="${p.id}" aria-label="Quick buy ${esc(p.name)}"><svg><use href="#i-plus"/></svg></button>
    </div>
    <div class="card__info">
      <span class="card__caption">${esc(p.caption||'')}</span>
      <span class="card__title"><a href="${PURL(p.id)}">${esc(p.name)}</a></span>
      <span class="card__price">${money(p.price)}</span>
      ${sw}
    </div>
  </article>`;
}
document.addEventListener('click', e => {
  const s = e.target.closest('[data-swatch]'); if (!s) return;
  const c = s.closest('.card'), p = byId(c.dataset.card);
  const img = $('.card__img1', c); img.src = IMG(p.colors[s.dataset.swatch]); img.alt = p.name + ' in ' + s.dataset.swatch;
  c.dataset.color = s.dataset.swatch;
  $$('.swatch', c).forEach(x => { x.classList.toggle('is-active', x===s); x.setAttribute('aria-pressed', x===s); });
});
document.addEventListener('mouseover', e => { // swatch hover preview
  const s = e.target.closest && e.target.closest('[data-swatch]'); if (!s) return;
  const c = s.closest('.card'), p = byId(c.dataset.card); $('.card__img1', c).src = IMG(p.colors[s.dataset.swatch]);
});
document.addEventListener('mouseout', e => {
  const s = e.target.closest && e.target.closest('[data-swatch]'); if (!s) return;
  const c = s.closest('.card'), p = byId(c.dataset.card); const cur = c.dataset.color || colorsOf(p)[0][0]; $('.card__img1', c).src = IMG(p.colors[cur]);
});

/* ---------- premium product card (featured rail): slider dots, hover image, swatches, quick add ---------- */
function slidesOf(p){ const imgs = colorsOf(p).map(([c,im]) => ({c, im})); if (p.hover) imgs.push({c:null, im:p.hover}); return imgs; }
function pcard(p, i=0){
  const cs = colorsOf(p), sl = slidesOf(p), MAX = 3;
  const badge = p.badge ? `<span class="pcard__badge${p.badge==='New'?' is-new':''}">${esc(p.badge)}</span>` : '';
  const sw = cs.length > 1 ? `<div class="pcard__sw">${cs.slice(0,MAX).map(([c],k)=>`<button type="button" class="swatch${k?'':' is-active'}" style="--c:${D.swatches[c]}" data-pswatch="${esc(c)}" aria-label="${esc(c)}" aria-pressed="${k?'false':'true'}"></button>`).join('')}${cs.length>MAX?`<span class="pcard__more">+${cs.length-MAX}</span>`:''}</div>` : `<div class="pcard__sw"><span class="pcard__one">${esc(cs[0][0])}</span></div>`;
  return `<article class="pcard" data-reveal style="--i:${i}" data-pcard="${p.id}" data-color="${esc(cs[0][0])}">
    <div class="pcard__media">
      ${badge}
      <button type="button" class="pcard__wish" aria-label="Save ${esc(p.name)} to wishlist" aria-pressed="${wish.has(p.id)}" data-wish="${p.id}"><svg><use href="#i-heart"/></svg></button>
      <a class="pcard__slides" href="${PURL(p.id)}" aria-label="${esc(p.name)}" style="--n:0">
        ${sl.map((s,k)=>`<img ${SRC(s.im)} sizes="(max-width:700px) 80vw, (max-width:1180px) 40vw, 25vw" alt="${k?'':esc(p.name)+' in '+esc(cs[0][0])}" loading="lazy" width="1000" height="1250">`).join('')}
      </a>
      ${sl.length>1?`<div class="pcard__dots" role="group" aria-label="Images">${sl.map((s,k)=>`<button type="button" class="${k?'':'is-active'}" data-pdot="${k}" aria-label="Image ${k+1}${s.c?' ('+esc(s.c)+')':''}"></button>`).join('')}</div>`:''}
      <button type="button" class="pcard__add" data-quick="${p.id}" aria-label="Quick add ${esc(p.name)}"><svg><use href="#i-plus"/></svg><span>Quick add</span></button>
    </div>
    <div class="pcard__info">
      <span class="pcard__cap">${esc(p.caption||'')}</span>
      <a class="pcard__title" href="${PURL(p.id)}">${esc(p.name)}</a>
      <div class="pcard__row"><span class="pcard__price">${money(p.price)}</span>${sw}</div>
    </div>
  </article>`;
}
function pcardGo(card, n){
  const track = $('.pcard__slides', card); const dots = $$('[data-pdot]', card); const max = $$('img', track).length - 1;
  n = Math.max(0, Math.min(max, n)); track.style.setProperty('--n', n); card.dataset.slide = n;
  dots.forEach((d,k)=>d.classList.toggle('is-active', k===n));
}
document.addEventListener('click', e => {
  const d = e.target.closest('[data-pdot]'); if (d){ e.preventDefault(); const c = d.closest('.pcard'); c.dataset.pin = d.dataset.pdot; pcardGo(c, +d.dataset.pdot); return; }
  const s = e.target.closest('[data-pswatch]'); if (s){ const c = s.closest('.pcard'), p = byId(c.dataset.pcard);
    const k = colorsOf(p).findIndex(([n])=>n===s.dataset.pswatch); c.dataset.color = s.dataset.pswatch; c.dataset.pin = k; pcardGo(c, k);
    $$('[data-pswatch]', c).forEach(x => { x.classList.toggle('is-active', x===s); x.setAttribute('aria-pressed', x===s); });
    $$('[data-quick]', c).forEach(q => q.dataset.color = s.dataset.pswatch); $$('a[href^="product.html"]', c).forEach(a => a.href = PURL(p.id, s.dataset.pswatch)); return; }
  const w = e.target.closest('[data-wish]'); if (w){ const id = w.dataset.wish || (w.closest('[data-pcard]')||{}).dataset?.pcard; const on = id ? wish.toggle(id) : w.getAttribute('aria-pressed') !== 'true'; if (id) wish.sync(); else w.setAttribute('aria-pressed', on); w.classList.remove('pop'); void w.offsetWidth; w.classList.add('pop'); toast(on ? 'Saved to wishlist' : 'Removed from wishlist'); }
});
// hover: show next image (second image on hover); leave: back to pinned slide
document.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const m = e.target.closest && e.target.closest('.pcard__media'); if (!m || m.contains(e.relatedTarget)) return;
  const c = m.closest('.pcard'); const pin = +(c.dataset.pin||0); const n = $$('.pcard__slides img', c).length; if (n > 1) pcardGo(c, pin + 1 < n ? pin + 1 : 0); });
document.addEventListener('pointerout', e => { const m = e.target.closest && e.target.closest('.pcard__media'); if (!m || m.contains(e.relatedTarget)) return; const c = m.closest('.pcard'); pcardGo(c, +(c.dataset.pin||0)); });
// touch swipe on card images
(function(){ let x0 = null, card = null;
  document.addEventListener('touchstart', e => { const t = e.target.closest && e.target.closest('.pcard__slides'); if (!t) return; card = t.closest('.pcard'); x0 = e.touches[0].clientX; }, {passive:true});
  document.addEventListener('touchend', e => { if (!card || x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40){ const n = +(card.dataset.slide||0) + (dx < 0 ? 1 : -1); card.dataset.pin = n; pcardGo(card, n); } x0 = null; card = null; }, {passive:true});
})();

/* ---------- collection list: scroll-snap rail with featured tile ---------- */
(function(){
  const el = $('[data-collection-grid]'); if (!el) return;
  const count = id => { const n = collectionItems(id).length; return n + (n===1 ? ' style' : ' styles'); };
  const tile = (c, i, feat) => `
  <a class="ct${feat?' ct--feature':''}" href="${CURL(c.id)}" data-reveal style="--i:${i}">
    <span class="ct__media"><img src="${IMG(c.photo)}" srcset="assets/img/v/${c.photo}-480.webp 480w, assets/img/v/${c.photo}-900.webp 900w, ${IMG(c.photo)} 1100w" sizes="(max-width:700px) 75vw, 30vw" alt="" loading="lazy" width="1100" height="1466"></span>
    ${c.image ? `<span class="ct__cut" aria-hidden="true"><img src="${IMG(c.image)}" alt="" loading="lazy" width="1000" height="1250"></span>` : ''}
    <span class="ct__count">${count(c.id)}</span>
    <span class="ct__body">
      <span class="ct__name">${esc(c.name)}</span>
      <span class="ct__blurb">${esc(c.blurb||'')}</span>
      <span class="ct__cta">${feat ? 'Browse campus essentials' : 'Shop now'}<span class="ct__arrow"><svg><use href="#i-arrow"/></svg></span></span>
    </span>
  </a>`;
  el.innerHTML = tile(D.featured, 0, true) + D.collections.filter(c=>!c.gear).map((c,i)=>tile(c, i+1)).join('');
})();

/* ---------- generic rails: arrows + progress + drag ---------- */
function railStep(rail, dir){
  const first = rail.firstElementChild; if (!first) return;
  const gap = parseFloat(getComputedStyle(rail).columnGap) || 0;
  const w = first.nextElementSibling ? first.nextElementSibling.getBoundingClientRect().width : first.getBoundingClientRect().width;
  rail.scrollBy({left: dir * (w + gap) * (innerWidth > 960 ? 2 : 1), behavior: reduce ? 'auto' : 'smooth'});
}
function railSync(rail){
  const max = rail.scrollWidth - rail.clientWidth;
  const nav = $(`[data-rail-nav="${rail.id}"]`);
  if (nav){ const [p, n] = $$('[data-rail-step]', nav); p.disabled = rail.scrollLeft <= 2; n.disabled = rail.scrollLeft >= max - 2; nav.classList.toggle('is-static', max <= 2); }
  const bar = $(`[data-rail-progress="${rail.id}"]`);
  if (bar){ const vis = rail.clientWidth / rail.scrollWidth; bar.style.width = (vis*100) + '%'; bar.style.transform = `translateX(${max>0 ? rail.scrollLeft / max * (1/vis - 1) * 100 : 0}%)`; }
}
$$('[data-rail-nav]').forEach(nav => {
  const rail = document.getElementById(nav.dataset.railNav); if (!rail) return;
  $$('[data-rail-step]', nav).forEach(b => b.addEventListener('click', ()=>railStep(rail, +b.dataset.railStep)));
});
$$('.rail').forEach(rail => {
  rail.addEventListener('scroll', ()=>railSync(rail), {passive:true});
  rail.addEventListener('keydown', e => { if (e.target !== rail) return; if (e.key==='ArrowRight'){ e.preventDefault(); railStep(rail,1); } if (e.key==='ArrowLeft'){ e.preventDefault(); railStep(rail,-1); } });
  // mouse drag-to-scroll on desktop (touch uses native swipe)
  let down = null, moved = false;
  rail.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button !== 0) return; down = {x:e.clientX, l:rail.scrollLeft}; moved = false; });
  addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - down.x; if (Math.abs(dx) > 6){ moved = true; rail.classList.add('is-dragging'); } if (moved) rail.scrollLeft = down.l - dx; });
  addEventListener('pointerup', ()=>{ if (!down) return; down = null; setTimeout(()=>rail.classList.remove('is-dragging'), 0); });
  rail.addEventListener('click', e => { if (moved){ e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  addEventListener('resize', ()=>railSync(rail));
  requestAnimationFrame(()=>railSync(rail));
});

/* ---------- featured collections (tabs + dynamic collection tab) ---------- */
const tabsEl = $('[data-tabs]'), gridEl = $('[data-featured-grid]');
let dynamicTab = null;
function collectionItems(id){
  const c = D.collections.find(x => x.id === id); if (c && c.items) return c.items.slice();
  if (id === 'all-apparel') return D.products.filter(p => !['backpacks','drinkware','notebooks'].includes(p.collection)).map(p=>p.id);
  return D.products.filter(p => p.collection === id).map(p=>p.id);
}
function renderTabs(active){
  const tabs = [...D.tabs]; if (dynamicTab) tabs.push(dynamicTab);
  tabsEl.innerHTML = tabs.map(t => `<button type="button" class="ptab" role="tab" id="tab-${t.id}" aria-controls="featured-grid" aria-selected="${t.id===active}" tabindex="${t.id===active?0:-1}" data-tab="${t.id}">${esc(t.name)}<span class="ptab__n">${t.items.length}</span></button>`).join('');
  gridEl.setAttribute('aria-labelledby','tab-'+active);
}
function renderGrid(id, animate){
  if (!gridEl) return; const t = [...D.tabs, dynamicTab].find(x => x && x.id === id);
  const html = t.items.map((pid,i)=>pcard(byId(pid), i)).join('');
  const put = () => { gridEl.innerHTML = html; gridEl.scrollLeft = 0; $$('[data-reveal]', gridEl).forEach(el => el.classList.add('is-revealed')); gridEl.classList.remove('is-switching'); gridEl.classList.add('is-entering'); requestAnimationFrame(()=>requestAnimationFrame(()=>gridEl.classList.remove('is-entering'))); railSync(gridEl); };
  if (animate && !reduce){ gridEl.classList.add('is-switching'); setTimeout(put, 260); } else { gridEl.innerHTML = html; observeReveal(gridEl); railSync(gridEl); }
}
function selectTab(id, animate=true){ renderTabs(id); renderGrid(id, animate); }
if (tabsEl) tabsEl.addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) selectTab(b.dataset.tab); });
if (tabsEl) tabsEl.addEventListener('keydown', e => { if (!['ArrowRight','ArrowLeft'].includes(e.key)) return; const bs = $$('.ptab', tabsEl); const k = bs.indexOf(document.activeElement); if (k<0) return; const n = bs[(k + (e.key==='ArrowRight'?1:-1) + bs.length) % bs.length]; n.focus(); n.click(); });
function openCollection(id){
  const c = D.collections.find(x => x.id === id);
  const name = id === 'all-apparel' ? 'All apparel' : (c ? c.name : 'Collection');
  const items = collectionItems(id); if (!items.length) return;
  dynamicTab = {id:'c-'+id, name, items};
  selectTab(dynamicTab.id);
  if (openDrawer) hideDrawer();
  $('#featured').scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block:'start'});
  toast(name + ' · ' + items.length + (items.length===1?' product':' products'));
}
document.addEventListener('click', e => { const a = e.target.closest('[data-collection]'); if (!a) return; e.preventDefault();
  if (window.CS_onCollection) window.CS_onCollection(a.dataset.collection); else location.href = CURL(a.dataset.collection); });
if (tabsEl) selectTab('everyday', false);

/* product lists */
$$('[data-product-list]').forEach(el => { el.innerHTML = el.dataset.productList.split(',').map((id,i)=>card(byId(id),i)).join(''); });

/* ---------- quick buy ---------- */
const qbBody = $('[data-quick-body]');
function quickBuy(id, color){
  const p = byId(id); if (!p) return;
  const cs = colorsOf(p); color = (color && p.colors[color]) ? color : cs[0][0];
  const sizes = p.sizes || null;
  qbBody.innerHTML = `
    <div class="qb__gallery"><img src="${IMG(p.colors[color])}" alt="${esc(p.name)} in ${esc(color)}" data-qb-img></div>
    <p class="qb__sku">Item #${p.sku}</p>
    <h2 class="qb__title">${esc(p.name)}</h2>
    <p class="qb__price" data-qb-price>${money(p.price)}</p>
    <p class="qb__stock">${p.stock} in stock · made to order</p>
    <p class="qb__desc">${esc(p.desc)}</p>
    <form data-qb-form novalidate>
      <fieldset class="opt"><legend>Color <b data-qb-color>${esc(color)}</b></legend><div class="opt__choices">
        ${cs.map(([c])=>`<label title="${esc(c)}"><input type="radio" name="color" value="${esc(c)}" ${c===color?'checked':''} aria-label="${esc(c)}"><span class="swatch-lg" style="--c:${D.swatches[c]}"></span></label>`).join('')}
      </div></fieldset>
      ${sizes ? `<fieldset class="opt"><legend>Size <b>(required)</b></legend><div class="opt__choices">
        ${sizes.map(s=>`<label><input type="radio" name="size" value="${s}"><span class="chip">${s}${(p.sizeFees||{})[s]?`<small>+${money(p.sizeFees[s])}</small>`:''}</span></label>`).join('')}
      </div></fieldset>
      <button type="button" class="size-link" data-size-chart><svg><use href="#i-ruler"/></svg>Size chart &amp; fit guide</button>` : `<p class="qb__desc">One size</p>`}
      <div class="qb__row">
        <div class="qty" aria-label="Quantity"><button type="button" data-qb-step="-1" aria-label="Decrease quantity"><svg><use href="#i-minus"/></svg></button><input name="qty" type="number" min="1" max="${p.stock}" value="1" inputmode="numeric" aria-label="Quantity"><button type="button" data-qb-step="1" aria-label="Increase quantity"><svg><use href="#i-plus"/></svg></button></div>
        <button class="btn btn--coral" type="submit">Add to cart</button>
      </div>
      <p class="qb__error" role="alert" data-qb-error></p>
    </form>`;
  const form = $('[data-qb-form]', qbBody), img = $('[data-qb-img]', qbBody);
  form.addEventListener('change', e => {
    if (e.target.name === 'color'){ const v = e.target.value; $('[data-qb-color]', qbBody).textContent = v;
      img.classList.add('is-out'); setTimeout(()=>{ img.src = IMG(p.colors[v]); img.alt = p.name+' in '+v; img.classList.remove('is-out'); }, 220); }
    if (e.target.name === 'size'){ $('[data-qb-price]', qbBody).textContent = money(unit(p, e.target.value)); $('[data-qb-error]', qbBody).textContent=''; }
  });
  $$('[data-qb-step]', qbBody).forEach(b => b.addEventListener('click', ()=>{ const q = form.elements.qty; q.value = Math.max(1, Math.min(p.stock, (+q.value||1) + +b.dataset.qbStep)); }));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const size = sizes ? (form.elements.size.value || '') : '';
    if (sizes && !size){ $('[data-qb-error]', qbBody).textContent = 'Please choose a size.'; $('input[name=size]', form).focus(); return; }
    const qty = Math.max(1, +form.elements.qty.value || 1);
    addToCart(p.id, form.elements.color.value, size, qty);
  });
  qbBody.scrollTop = 0;
  showDrawer('quick-drawer');
}
document.addEventListener('click', e => { const q = e.target.closest('[data-quick]'); if (!q) return; e.preventDefault(); quickBuy(q.dataset.quick, q.dataset.color || (q.closest('.card') && q.closest('.card').dataset.color)); });

/* ---------- cart ---------- */
const KEY = 'campus-store-prestige-cart';
let cart = []; try { cart = JSON.parse(localStorage.getItem(KEY) || '[]').filter(l => byId(l.id)); } catch(_) { cart = []; }
const FREE = 7500;
function saveCart(){ try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch(_){} }
const lineEach = l => l.each != null ? l.each : unit(byId(l.id), l.size);
const lim = p => p.maxOrder || p.stock;
function addToCart(id, color, size, qty, opts){
  const p = byId(id); opts = opts || {};
  const each = opts.each != null ? opts.each : null, note = opts.note || '';
  const line = cart.find(l => l.id===id && l.color===color && l.size===size && (l.note||'')===note && (l.each!=null?l.each:null)===each);
  const inCart = cart.filter(l=>l.id===id).reduce((s,l)=>s+l.qty,0);
  if (inCart + qty > lim(p)){ toast('Only ' + lim(p) + ' available'); return false; }
  if (line) line.qty += qty; else cart.push(Object.assign({id, color, size, qty}, each!=null?{each}:{}, note?{note}:{}));
  saveCart(); renderCart(true); if (!opts.silent) showDrawer('cart-drawer'); return true;
}
function renderCart(bump){
  const count = cart.reduce((s,l)=>s+l.qty,0), sub = cart.reduce((s,l)=>s+lineEach(l)*l.qty,0);
  $$('[data-cart-count]').forEach(el => { el.textContent = count; el.classList.toggle('has-items', count>0); if (bump){ el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); } });
  $('[data-cart-count-label]').textContent = count ? '(' + count + ')' : '';
  $$('.cart-btn').forEach(b => b.setAttribute('aria-label', 'Cart, ' + count + (count === 1 ? ' item' : ' items')));
  const body = $('[data-cart-body]'), foot = $('[data-cart-foot]');
  if (!cart.length){
    body.innerHTML = `<div class="cart-empty"><p>Your cart is empty.</p><a class="btn btn--navy" href="collection.html?c=all-apparel">Shop apparel</a></div>`;
    foot.hidden = true; return;
  }
  foot.hidden = false;
  const left = Math.max(0, FREE - sub);
  const recIds = ['campus-cap','tumbler','campus-tee','notebook','campus-hoodie'].filter(id => !cart.some(l=>l.id===id)).slice(0,2);
  body.innerHTML = `
    <div class="ship-bar">${left ? `Spend <strong>${money(left)}</strong> more for free campus delivery (demo)` : 'You qualify for free campus delivery (demo)'}<div class="ship-bar__track"><div class="ship-bar__fill" style="transform:scaleX(${Math.min(1, sub/FREE)})"></div></div></div>
    <div>${cart.map((l,k)=>{ const p = byId(l.id); return `<div class="cart-line">
      <a href="${PURL(p.id, l.color)}" tabindex="-1" aria-hidden="true"><img src="assets/img/v/${p.colors[l.color]}-480.webp" alt="" width="480" height="600"></a>
      <div><a href="${PURL(p.id, l.color)}"><strong>${esc(p.name)}</strong></a><span class="meta">${esc(l.color)}${l.size?' · '+l.size:''} · ${money(lineEach(l))}</span>${l.note?`<span class="meta meta--note">${esc(l.note)}</span>`:''}
        <div class="cart-line__row"><div class="qty"><button type="button" data-line="${k}" data-step="-1" aria-label="Decrease quantity of ${esc(p.name)}"><svg><use href="#i-minus"/></svg></button><span>${l.qty}</span><button type="button" data-line="${k}" data-step="1" aria-label="Increase quantity of ${esc(p.name)}"><svg><use href="#i-plus"/></svg></button></div>
        <button type="button" class="cart-line__remove" data-remove="${k}">Remove</button></div></div></div>`; }).join('')}</div>
    ${recIds.length ? `<div class="complete"><p class="mini-title">Complete with</p>${recIds.map(id=>{ const p = byId(id); return `<div class="complete__item"><img src="assets/img/v/${colorsOf(p)[0][1]}-480.webp" alt="" width="480" height="600"><div><strong>${esc(p.name)}</strong><span>${money(p.price)}</span></div><button type="button" class="link-underline" data-quick="${p.id}" aria-label="Add ${esc(p.name)}">Add</button></div>`; }).join('')}</div>` : ''}`;
  foot.innerHTML = `
    <details class="cart-note"><summary>Add order note</summary><label class="visually-hidden" for="cart-note">Order note</label><textarea id="cart-note" placeholder="Club name, department or delivery notes"></textarea></details>
    <div class="cart-sub"><span>Subtotal</span><span>${money(sub)}</span></div>
    <p class="cart-tax">Taxes and shipping calculated at checkout.</p>
    <button class="btn btn--navy btn--block" type="button" data-checkout>Demo checkout · ${money(sub)}</button>`;
}
document.addEventListener('click', e => {
  const s = e.target.closest('[data-step][data-line]'); const r = e.target.closest('[data-remove]');
  if (s){ const l = cart[+s.dataset.line]; const p = byId(l.id); const total = cart.filter(x=>x.id===l.id).reduce((a,x)=>a+x.qty,0);
    if (+s.dataset.step > 0 && total >= lim(p)){ toast('Stock limit reached'); return; }
    l.qty += +s.dataset.step; if (l.qty < 1) cart.splice(+s.dataset.line,1); saveCart(); renderCart(); const b = $(`[data-line="${s.dataset.line}"][data-step="${s.dataset.step}"]`); (b||$('#cart-drawer [data-close]')).focus(); }
  if (r){ cart.splice(+r.dataset.remove,1); saveCart(); renderCart(); $('#cart-drawer [data-close]').focus(); }
  if (e.target.closest('[data-checkout]')) toast('Demo checkout is disabled in this preview.');
});
renderCart();

/* ---------- predictive search ---------- */
(function(){
  const input = $('#search-input'), out = $('[data-search-results]');
  const mark = (txt,q) => esc(txt).replace(new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&') + ')','ig'), '<mark>$1</mark>');
  function run(){
    const q = input.value.trim().toLowerCase();
    if (!q){ out.innerHTML = ''; return; }
    const ps = D.products.filter(p => (p.name+' '+p.collection+' '+Object.keys(p.colors).join(' ')).toLowerCase().includes(q)).slice(0,6);
    const cs = D.collections.filter(c => c.name.toLowerCase().includes(q));
    out.innerHTML = (cs.length ? `<p class="mini-title">Collections</p><div class="s-collections chips">${cs.map(c=>`<button type="button" data-collection="${c.id}">${esc(c.name)}</button>`).join('')}</div>` : '') +
      (ps.length ? `<p class="mini-title">Products</p>${ps.map(p=>`<a class="s-result" href="${PURL(p.id)}"><img src="assets/img/v/${colorsOf(p)[0][1]}-480.webp" alt="" width="480" height="600"><span><strong>${mark(p.name,q)}</strong><span>${money(p.price)} · ${Object.keys(p.colors).length} color${Object.keys(p.colors).length>1?'s':''}</span></span></a>`).join('')}` : (cs.length ? '' : `<p class="muted">No results for “${esc(input.value)}”. Try hoodie, polo or cap.</p>`));
  }
  let t; input.addEventListener('input', ()=>{ clearTimeout(t); t = setTimeout(run, 120); });
  $$('[data-q]').forEach(b => b.addEventListener('click', ()=>{ input.value = b.dataset.q; run(); input.focus(); }));
})();

/* ---------- size chart + help modals ---------- */
const sizeDlg = $('#size-chart'), helpDlg = $('#help-modal');
function openSize(){ $('[data-size-rows]').innerHTML = Object.entries(D.sizeChart).map(([s,[c,l]])=>`<tr><th scope="row">${s}</th><td>${c}</td><td>${l}</td></tr>`).join(''); sizeDlg.showModal(); }
function openHelp(k){ const h = D.help[k]; if (!h) return; $('#help-title').textContent = h[0]; $('[data-help-body]').textContent = h[1]; if (openDrawer) hideDrawer(); helpDlg.showModal(); }
document.addEventListener('click', e => {
  if (e.target.closest('[data-size-chart]')){ e.preventDefault(); openSize(); }
  const h = e.target.closest('[data-help]'); if (h){ e.preventDefault(); openHelp(h.dataset.help); }
  const c = e.target.closest('[data-dialog-close]'); if (c) c.closest('dialog').close();
});
[sizeDlg, helpDlg].forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));

/* ---------- shop the look ---------- */
(function(){
  const root = $('[data-look]'); if (!root) return;
  const slides = $$('[data-look-slide]', root); let cur = 0;
  slides.forEach(slide => {
    const spots = $$('[data-hotspot]', slide), box = $('[data-look-products]', slide);
    box.innerHTML = spots.map((s,k) => { const p = byId(s.dataset.hotspot); const col = s.dataset.color || colorsOf(p)[0][0]; return `
      <div class="look-card${k?'':' is-active'}" data-look-card="${k}">
        <a class="look-card__media" href="${PURL(p.id, col)}" aria-label="${esc(p.name)}"><img src="${IMG(p.colors[col])}" alt="${esc(p.name)} in ${esc(col)}" loading="lazy"></a>
        <span class="card__caption">${esc(p.caption)}</span><span class="card__title">${esc(p.name)}</span><span class="card__price">${money(p.price)}</span>
        <button class="btn btn--navy" type="button" data-quick="${p.id}" data-color="${esc(col)}">Quick buy</button>
      </div>`; }).join('');
    spots.forEach((s,k) => s.addEventListener('click', ()=>{
      spots.forEach(x => x.classList.toggle('is-active', x===s));
      $$('.look-card', box).forEach((c,j) => c.classList.toggle('is-active', j===k));
    }));
  });
  function go(n){ slides[cur].hidden = true; cur = (n + slides.length) % slides.length; slides[cur].hidden = false; }
  $$('[data-look-step]', root).forEach(b => b.addEventListener('click', ()=>go(cur + +b.dataset.lookStep)));
})();

/* ---------- before / after: drag, keyboard, touch, floating mini cards ---------- */
(function(){
  const root = $('[data-compare]'); if (!root) return; const range = $('.compare__range', root);
  const set = v => { v = Math.max(0, Math.min(100, +v)); root.style.setProperty('--split', v + '%'); range.value = v;
    root.style.setProperty('--l', Math.max(0, Math.min(1, (v - 30) / 22)).toFixed(3));
    root.style.setProperty('--r', Math.max(0, Math.min(1, (70 - v) / 22)).toFixed(3));
    range.setAttribute('aria-valuetext', Math.round(v) + '% presentation day');
    root.classList.toggle('hide-l', v < 34); root.classList.toggle('hide-r', v > 66); };
  const touched = () => { root.classList.add('is-touched'); };
  range.addEventListener('input', ()=>{ set(range.value); touched(); });
  let drag = false;
  const fromEvent = e => { const r = root.getBoundingClientRect(); set(Math.round((e.clientX - r.left) / r.width * 1000) / 10); };
  root.addEventListener('pointerdown', e => { if (e.target.closest('button,.mini')) return; drag = true; touched(); root.classList.add('is-dragging'); fromEvent(e); });
  addEventListener('pointermove', e => { if (drag) fromEvent(e); });
  addEventListener('pointerup', ()=>{ drag = false; root.classList.remove('is-dragging'); });
  set(50);
  // one-time hint wiggle when the slider first scrolls into view
  if (!reduce && 'IntersectionObserver' in window){
    const ob = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; ob.disconnect();
      if (root.classList.contains('is-touched')) return;
      const seq = [50,42,58,50]; let k = 0; root.classList.add('is-hinting');
      const step = () => { if (root.classList.contains('is-touched') || k >= seq.length){ root.classList.remove('is-hinting'); return; } set(seq[k++]); setTimeout(step, 520); };
      setTimeout(step, 700); }, {threshold:.5});
    ob.observe(root);
  }
  // swatches on mini cards swap the thumbnail and the quick-add color
  $$('[data-mini]', root).forEach(m => { const p = byId(m.dataset.mini), img = $('[data-mini-img]', m), add = $('[data-quick]', m);
    $$('[data-mini-sw]', m).forEach(b => b.addEventListener('click', ()=>{ const c = b.dataset.miniSw; img.src = 'assets/img/v/' + p.colors[c] + '-480.webp'; add.dataset.color = c; const nm = $('.mini__name', m); if (nm && nm.href) nm.href = PURL(p.id, c);
      $$('[data-mini-sw]', m).forEach(x => { x.classList.toggle('is-active', x===b); x.setAttribute('aria-pressed', x===b); }); })); });
})();

/* ---------- campaign banner: drifting rotated card grid ---------- */
(function(){
  const g = $('[data-campaign-grid]'); if (!g) return;
  const items = D.gameDay; const cols = [[],[],[]];
  items.forEach((it,k) => cols[k%3].push(it));
  const cardH = ([im,label]) => `<figure class="gd-card"><img src="${IMG(im)}" alt="" loading="lazy" width="900" height="1125"><figcaption>${esc(label)}</figcaption></figure>`;
  g.innerHTML = cols.map((c,k) => `<div class="campaign__col campaign__col--${k}"><div class="campaign__track">${c.map(cardH).join('')}${c.map(cardH).join('')}</div></div>`).join('');
})();

/* ---------- styled for campus: hotspots + synced list ---------- */
(function(){
  const root = $('#styled'); if (!root) return;
  const looks = [{id:'campus-hoodie',color:'Navy'},{id:'zip-pack',color:'Black'},{id:'notebook',color:'Black'}];
  const spots = $$('[data-stl-spot]', root), pops = $('[data-stl-pops]', root), list = $('[data-stl-list]', root);
  pops.innerHTML = looks.map((l,k) => { const p = byId(l.id), s = spots[k]; const right = parseFloat(s.style.getPropertyValue('--x')) > 55, up = parseFloat(s.style.getPropertyValue('--y')) > 72;
    return `<div class="stl-pop${right?' stl-pop--left':''}${up?' stl-pop--up':''}" style="--x:${s.style.getPropertyValue('--x')};--y:${s.style.getPropertyValue('--y')}" data-stl-pop="${k}" role="dialog" aria-label="${esc(p.name)}">
      <img src="${IMG(p.colors[l.color])}" alt="" width="1000" height="1250" loading="lazy">
      <div><span class="stl-pop__name">${esc(p.name)}</span><span class="stl-pop__price">${money(p.price)}</span>
      <button type="button" class="stl-pop__add" data-quick="${p.id}" data-color="${esc(l.color)}">Quick add <svg><use href="#i-plus"/></svg></button></div>
      <button type="button" class="stl-pop__x" data-stl-close aria-label="Close"><svg><use href="#i-close"/></svg></button></div>`; }).join('');
  list.innerHTML = looks.map((l,k) => { const p = byId(l.id); return `<li><button type="button" class="stl-item" data-stl-item="${k}">
      <span class="stl-item__n">0${k+1}</span><span class="stl-item__img"><img src="${IMG(p.colors[l.color])}" alt="" width="1000" height="1250" loading="lazy"></span>
      <span class="stl-item__txt"><span class="stl-item__name">${esc(p.name)}</span><span class="stl-item__cap">${esc(p.caption)}</span></span>
      <span class="stl-item__price">${money(p.price)}</span></button></li>`; }).join('');
  $('[data-stl-total]', root).innerHTML = `The full look <b>${money(looks.reduce((s,l)=>s+byId(l.id).price,0))}</b>`;
  let cur = -1;
  const show = (k, open) => { cur = k;
    spots.forEach((s,j)=>{ s.classList.toggle('is-active', j===k); s.setAttribute('aria-expanded', j===k && open); });
    $$('[data-stl-pop]', pops).forEach((p,j)=>p.classList.toggle('is-open', j===k && open));
    $$('[data-stl-item]', list).forEach((b,j)=>b.classList.toggle('is-active', j===k)); };
  spots.forEach((s,k) => s.addEventListener('click', ()=> show(k, !(cur===k && s.getAttribute('aria-expanded')==='true'))));
  $$('[data-stl-item]', list).forEach((b,k) => { b.addEventListener('click', ()=>show(k, true)); b.addEventListener('mouseenter', ()=>show(k, true)); b.addEventListener('focus', ()=>show(k, true)); });
  pops.addEventListener('click', e => { if (e.target.closest('[data-stl-close]')) show(cur, false); });
  root.addEventListener('keydown', e => { if (e.key === 'Escape') show(cur, false); });
  show(0, innerWidth > 700);
})();

/* ---------- testimonials ---------- */
(function(){
  const root = $('[data-testimonials]'); if (!root) return;
  const items = $$('.testimonial', root), dots = $('.testimonials__dots', root); let i = 0, t;
  dots.innerHTML = items.map((_,k)=>`<button type="button" role="tab" aria-label="Testimonial ${k+1}" aria-selected="${!k}"></button>`).join('');
  const bs = $$('button', dots);
  const go = n => { items[i].classList.remove('is-active'); bs[i].setAttribute('aria-selected','false'); i = (n+items.length)%items.length; items[i].classList.add('is-active'); bs[i].setAttribute('aria-selected','true'); play(); };
  const play = () => { clearTimeout(t); if (!reduce) t = setTimeout(()=>go(i+1), 7000); };
  bs.forEach((b,k)=>b.addEventListener('click', ()=>go(k)));
  play();
})();

/* ---------- newsletter ---------- */
const nl = $('[data-newsletter]'); if (nl) nl.addEventListener('submit', e => {
  e.preventDefault(); const f = e.currentTarget, inp = $('input', f), st = $('[role=status]', f);
  if (!inp.value || !inp.checkValidity()){ st.textContent = 'Please enter a valid email address.'; inp.focus(); return; }
  st.textContent = 'Thanks! This is a demo, so nothing was sent.'; inp.value = '';
});

/* ---------- reveal on scroll + parallax ---------- */
function observeReveal(root=document){
  const els = $$('[data-reveal]:not(.is-revealed),[data-reveal-img]:not(.is-revealed)', root);
  if (reduce || !('IntersectionObserver' in window)){ els.forEach(el => el.classList.add('is-revealed')); return; }
  if (!io) io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting){ en.target.classList.add('is-revealed'); io.unobserve(en.target); } }), {rootMargin:'0px 0px -8% 0px', threshold:.12});
  els.forEach(el => io.observe(el));
}
observeReveal();
if (!reduce){
  const par = $$('[data-parallax]'), parY = $$('[data-parallax-y]');
  const tick = () => {
    const vh = innerHeight;
    par.forEach(el => { const r = el.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return; const p = (r.top + r.height/2 - vh/2) / vh; el.style.transform = `translate3d(0,${p * -60}px,0)`; });
    parY.forEach(el => { const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return; const p = (r.top + r.height/2 - vh/2) / vh; el.style.transform = `translate3d(0,${p * +el.dataset.parallaxY}px,0)`; });
  };
  let raf = 0; addEventListener('scroll', ()=>{ if (!raf) raf = requestAnimationFrame(()=>{ raf = 0; tick(); }); }, {passive:true}); tick();
}

/* marquee: duplicate content for a seamless loop */
$$('[data-marquee]').forEach(m => { m.innerHTML += m.innerHTML; $$(':scope > *', m).slice(m.children.length/2).forEach(x => x.setAttribute('aria-hidden','true')); });

/* brand strips: duplicate for seamless loop */
$$('[data-loop]').forEach(m => { const n = m.children.length; m.innerHTML += m.innerHTML; $$(':scope > *', m).slice(n).forEach(x => { x.setAttribute('aria-hidden','true'); const im = $('img', x); if (im) im.alt = ''; }); });

/* in-page anchors close drawers */
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]:not([data-collection]):not([data-help]):not([data-quick]):not([data-size-chart])'); if (a && openDrawer) hideDrawer(); });

/* deep links: #collection=…, #quick=…, #help=… */
function route(){
  const h = decodeURIComponent(location.hash.slice(1));
  if (h.startsWith('collection=')) location.replace(CURL(h.split('=')[1]));
  else if (h.startsWith('quick=')) quickBuy(h.split('=')[1]);
  else if (h.startsWith('help=')) openHelp(h.split('=')[1]);
}
route();
wish.sync();
window.CS = {D, $, $$, IMG, money, esc, byId, colorsOf, unit, toast, showDrawer, hideDrawer, addToCart, quickBuy, openSize, openHelp, observeReveal, pcard, railSync, collectionItems, wish, PURL, CURL, reduce};
document.dispatchEvent(new CustomEvent('cs:ready'));
document.body.classList.remove('is-loading');
}
// Let the browser paint the static page (hero, header) first, then wire up behaviours.
requestAnimationFrame(() => setTimeout(boot, 0));
setTimeout(boot, 400); // fallback for background tabs where rAF is paused
})();
