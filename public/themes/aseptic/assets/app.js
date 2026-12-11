/* Aseptic theme JS — preview (localStorage) + Shopify (AJAX cart) */
(function(){
'use strict';
var d=document,w=window,$=function(s,c){return (c||d).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||d).querySelectorAll(s))};
var SHOP=!!(w.Shopify&&w.Shopify.shop);
var ROOT=(w.Shopify&&w.Shopify.routes&&w.Shopify.routes.root)||'/';
var CAT=w.CATALOG||{products:[],cats:[]};
if(SHOP&&w.LIVECAT)CAT={products:w.LIVECAT,cats:CAT.cats};
var BY={},SKU={};
CAT.products.forEach(function(p){BY[p.h]=p;SKU[p.sku]={p:p,vi:Math.min(2,p.vals.length-1)};p.codes.forEach(function(c,i){SKU[p.sku+'-'+c]={p:p,vi:i}})});
function money(v){return '$'+(Math.round(v*100)/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
function cents(v){return money(v/100)}
function tierPct(p,q){var o=0;(p.tiers||[]).forEach(function(t){if(q>=t[0])o=t[1]});return o}
function nextTier(p,q){var n=null;(p.tiers||[]).forEach(function(t){if(!n&&q<t[0])n=t});return n}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}
var toastT;function toast(m){var t=$('#toast');if(!t)return;t.textContent=m;t.classList.add('is-on');clearTimeout(toastT);toastT=setTimeout(function(){t.classList.remove('is-on')},2600)}
w.AsepticToast=toast;

/* ---------- drawers ---------- */
var lastFocus=null,openEl=null,ov=$('[data-overlay]');
function openDrawer(id){var el=d.getElementById(id);if(!el)return;lastFocus=d.activeElement;openEl=el;el.classList.add('is-open');el.setAttribute('aria-hidden','false');ov&&ov.classList.add('is-open');d.body.style.overflow='hidden';$$('[aria-controls="'+id+'"]').forEach(function(b){b.setAttribute('aria-expanded','true')});setTimeout(function(){var f=el.querySelector('button,a,input');(f||el).focus()},50)}
function closeDrawer(){if(!openEl)return;var id=openEl.id;openEl.classList.remove('is-open');openEl.setAttribute('aria-hidden','true');ov&&ov.classList.remove('is-open');d.body.style.overflow='';$$('[aria-controls="'+id+'"]').forEach(function(b){b.setAttribute('aria-expanded','false')});openEl=null;lastFocus&&lastFocus.focus&&lastFocus.focus()}
d.addEventListener('click',function(e){var o=e.target.closest('[data-open]');if(o){e.preventDefault();openDrawer(o.getAttribute('data-open'));return}if(e.target.closest('[data-close]')||e.target===ov)closeDrawer()});
d.addEventListener('keydown',function(e){if(e.key==='Escape'){closeDrawer();closeMega();closeSuggest()}if(e.key==='Tab'&&openEl){var f=$$('a[href],button:not([disabled]),input,select,textarea',openEl).filter(function(x){return x.offsetParent!==null});if(!f.length)return;var a=f[0],z=f[f.length-1];if(e.shiftKey&&d.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&d.activeElement===z){e.preventDefault();a.focus()}}});

/* ---------- mega menu ---------- */
var megaBtn=$('.nav__all'),mega=$('#mega');
function closeMega(){if(mega){mega.classList.remove('is-open');megaBtn&&megaBtn.setAttribute('aria-expanded','false')}}
if(megaBtn&&mega){megaBtn.addEventListener('click',function(){var o=!mega.classList.contains('is-open');mega.classList.toggle('is-open',o);megaBtn.setAttribute('aria-expanded',String(o))});
d.addEventListener('click',function(e){if(!e.target.closest('.nav'))closeMega()});
if(w.matchMedia('(hover:hover)').matches){var mt;[megaBtn,mega].forEach(function(el){el.addEventListener('mouseenter',function(){clearTimeout(mt);mega.classList.add('is-open');megaBtn.setAttribute('aria-expanded','true')});el.addEventListener('mouseleave',function(){mt=setTimeout(closeMega,180)})})}}

/* ---------- steppers ---------- */
d.addEventListener('click',function(e){var b=e.target.closest('[data-step]');if(!b)return;var i=b.parentNode.querySelector('input');if(!i)return;var min=+(i.min||0),v=Math.max(min,(+i.value||0)+(+b.getAttribute('data-step')));i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}))});

/* ---------- cart ---------- */
var Cart={
 items:function(){return store('aseptic-cart')||[]},
 save:function(a){store('aseptic-cart',a);Cart.render()},
 add:function(lines){ // lines: [{h,vi,pk,q}] preview  |  [{id,quantity}] shopify
  if(SHOP){lines=lines.map(function(l){if(l.id)return l;var p=BY[l.h];return p&&p.ids&&p.ids[l.vi]&&l.q>0?{id:p.ids[l.vi],quantity:l.q}:null}).filter(Boolean);if(!lines.length){toast('These items are not available in this store yet');return Promise.resolve()}
  return fetch(ROOT+'cart/add.js',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({items:lines})}).then(function(r){return r.json()}).then(function(j){if(j.status){toast(j.description||'Could not add to cart');return}Cart.render();openDrawer('cart')})}
  var a=Cart.items();lines.forEach(function(l){if(!BY[l.h]||!(l.q>0))return;var f=a.filter(function(x){return x.h===l.h&&x.vi===l.vi&&x.pk===l.pk})[0];if(f)f.q+=l.q;else a.push({h:l.h,vi:l.vi,pk:l.pk||1,q:l.q})});Cart.save(a);
  var n=lines.reduce(function(s,l){return s+(l.q||0)},0);toast(n+' unit'+(n===1?'':'s')+' added to your order');openDrawer('cart');return Promise.resolve()},
 setQty:function(i,q){if(SHOP){return fetch(ROOT+'cart/change.js',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({line:i+1,quantity:q})}).then(function(){Cart.render()})}var a=Cart.items();if(q<=0)a.splice(i,1);else a[i].q=q;Cart.save(a)},
 calc:function(){var a=Cart.items(),sub=0,list=0,cnt=0,lines=a.map(function(l){var p=BY[l.h];if(!p)return null;var pct=tierPct(p,l.q),each=p.p*l.pk,tot=each*l.q*(1-pct/100);list+=each*l.q;sub+=tot;cnt+=l.q;return{l:l,p:p,pct:pct,each:each,tot:tot}}).filter(Boolean);return{lines:lines,sub:sub,list:list,cnt:cnt}},
 render:function(){
  if(SHOP){fetch(ROOT+'cart.js').then(function(r){return r.json()}).then(function(c){
    $$('[data-cart-count]').forEach(function(e){e.textContent=c.item_count});$$('[data-cart-total],[data-cart-total2],[data-cart-sub]').forEach(function(e){e.textContent=cents(c.total_price)});
    $$('[data-cart-save]').forEach(function(e){e.textContent='−'+cents(c.total_discount||0)});
    var h=c.items.length?c.items.map(function(it,i){return '<div class="ci"><img src="'+(it.image||'')+'" alt="" width="64" height="64" loading="lazy"><div><h3>'+esc(it.product_title)+'</h3><span class="mono">'+esc(it.sku||'')+(it.variant_title?' · '+esc(it.variant_title):'')+'</span><div style="margin-top:.4rem"><div class="stepper"><button type="button" data-ci="'+i+'" data-d="-1" aria-label="Decrease">−</button><input type="number" min="0" value="'+it.quantity+'" data-ci-q="'+i+'" aria-label="Quantity"><button type="button" data-ci="'+i+'" data-d="1" aria-label="Increase">+</button></div></div></div><div class="ci__price">'+cents(it.final_line_price)+'<br><button class="ci__rm" type="button" data-ci-rm="'+i+'">Remove</button></div></div>'}).join(''):'<p class="empty">Your order is empty.</p>';
    $$('[data-cart-items]').forEach(function(e){e.innerHTML=h});Cart.tierbar(null)});return}
  var c=Cart.calc();
  $$('[data-cart-count]').forEach(function(e){e.textContent=c.cnt});
  $$('[data-cart-total],[data-cart-total2]').forEach(function(e){e.textContent=money(c.sub)});
  $$('[data-cart-sub]').forEach(function(e){e.textContent=money(c.list)});
  $$('[data-cart-save]').forEach(function(e){e.textContent='−'+money(c.list-c.sub)});
  var h=c.lines.length?c.lines.map(function(x,i){var p=x.p,v=p.vals[x.l.vi],pk=(p.packs.filter(function(k){return k[1]===x.l.pk})[0]||p.packs[0])[0];return '<div class="ci"><img src="'+p.img+'" alt="" width="64" height="64" loading="lazy"><div><h3><a href="'+p.url+'" style="text-decoration:none">'+esc(p.n)+'</a></h3><span class="mono">'+p.sku+'-'+p.codes[x.l.vi]+' · '+esc(v)+' · '+esc(pk)+'</span>'+(x.pct?'<div><span class="chip" style="margin-top:.3rem">Tier −'+x.pct+'%</span></div>':'')+'<div style="margin-top:.4rem"><div class="stepper"><button type="button" data-ci="'+i+'" data-d="-1" aria-label="Decrease">−</button><input type="number" min="0" value="'+x.l.q+'" data-ci-q="'+i+'" aria-label="Quantity for '+esc(p.n)+'"><button type="button" data-ci="'+i+'" data-d="1" aria-label="Increase">+</button></div></div></div><div class="ci__price">'+money(x.tot)+(x.pct?'<br><s class="muted" style="font-weight:400;font-size:.78rem">'+money(x.each*x.l.q)+'</s>':'')+'<br><button class="ci__rm" type="button" data-ci-rm="'+i+'">Remove</button></div></div>'}).join(''):'<div class="empty"><p>Your order is empty.</p><a class="btn btn--sm" href="collection.html">Shop supplies</a></div>';
  $$('[data-cart-items]').forEach(function(e){e.innerHTML=h});Cart.tierbar(c)},
 tierbar:function(c){var best=null;if(c)c.lines.forEach(function(x){var n=nextTier(x.p,x.l.q);if(n&&(!best||n[0]-x.l.q<best.gap))best={gap:n[0]-x.l.q,n:n,x:x}});
  $$('[data-tierbar]').forEach(function(tb){var m=tb.querySelector('[data-tiermsg]'),f=tb.querySelector('.tierbar__fill');if(!c||!c.lines.length){m.textContent='Volume tiers apply per line: 10+ units save 6%, 50+ save 12%.';f.style.width='0%';return}if(!best){m.textContent='Every line is at its best volume tier.';f.style.width='100%';return}m.innerHTML='Add <b>'+best.gap+'</b> more of '+esc(best.x.p.n.split(',')[0])+' to save <b>'+best.n[1]+'%</b> on that line.';f.style.width=Math.min(100,Math.round(best.x.l.q/best.n[0]*100))+'%'})}
};
w.AsepticCart=Cart;
d.addEventListener('click',function(e){var b=e.target.closest('[data-ci]');if(b){var i=+b.getAttribute('data-ci'),inp=d.querySelector('[data-ci-q="'+i+'"]');Cart.setQty(i,Math.max(0,(+inp.value||0)+(+b.getAttribute('data-d'))));return}var r=e.target.closest('[data-ci-rm]');if(r)Cart.setQty(+r.getAttribute('data-ci-rm'),0)});
d.addEventListener('change',function(e){var i=e.target.getAttribute&&e.target.getAttribute('data-ci-q');if(i!==null&&i!==undefined)Cart.setQty(+i,Math.max(0,+e.target.value||0))});
/* add from product cards */
d.addEventListener('click',function(e){var b=e.target.closest('[data-add]');if(!b)return;e.preventDefault();var card=b.closest('.pcard')||b.parentNode,qi=card.querySelector('[data-qty]'),q=Math.max(1,+(qi&&qi.value)||1);
 if(SHOP){var id=b.getAttribute('data-variant-id');if(id)Cart.add([{id:+id,quantity:q}]);return}
 var p=BY[b.getAttribute('data-add')];if(p)Cart.add([{h:p.h,vi:Math.min(2,p.vals.length-1),pk:1,q:q}])});
/* kits */
d.addEventListener('click',function(e){var b=e.target.closest('[data-kit]');if(!b)return;if(SHOP){var ids=(b.getAttribute('data-kit-ids')||'').split(',').filter(Boolean).map(function(x){var k=x.split(':');return{id:+k[0],quantity:+(k[1]||1)}});if(ids.length){Cart.add(ids);return}}
 Cart.add(b.getAttribute('data-kit').split(',').map(function(h){var p=BY[h];return p?{h:h,vi:Math.min(2,p.vals.length-1),pk:1,q:p.moq}:null}).filter(Boolean))});
/* cart -> quote */
d.addEventListener('click',function(e){var b=e.target.closest('[data-cart-to-quote]');if(!b||SHOP)return;var a=Cart.items().map(function(l){var p=BY[l.h];return p?{s:p.sku+'-'+p.codes[l.vi],q:l.q,u:(p.packs.filter(function(k){return k[1]===l.pk})[0]||p.packs[0])[0]}:null}).filter(Boolean);store('aseptic-quote',a)});
/* generic demo toasts */
d.addEventListener('submit',function(e){var f=e.target;if(f.hasAttribute('data-toast')){e.preventDefault();toast(f.getAttribute('data-toast'));f.reset&&f.reset()}});
d.addEventListener('click',function(e){var a=e.target.closest('a[data-toast],button[data-toast]');if(a){e.preventDefault();toast(a.getAttribute('data-toast'))}});
Cart.render();

/* ---------- search with SKU lookup ---------- */
var sForm=$('[data-search]'),sIn=$('#q'),sug=$('#suggest'),mode='all',selIdx=-1;
function closeSuggest(){if(sug){sug.classList.remove('is-open');sIn&&sIn.setAttribute('aria-expanded','false')}}
function localMatch(q){q=q.trim().toLowerCase();if(!q)return[];var up=q.toUpperCase();return CAT.products.map(function(p){var sk=null,score=0;if(p.sku.indexOf(up)===0||up.indexOf(p.sku)===0){score=3;p.codes.forEach(function(c,i){var f=p.sku+'-'+c;if(f===up||f.indexOf(up)===0&&up.length>p.sku.length)sk={i:i,f:f}})}else if(mode!=='sku'&&(p.n.toLowerCase().indexOf(q)>-1))score=2;else if(mode!=='sku'&&(p.c.indexOf(q)>-1||JSON.stringify(p.specs).toLowerCase().indexOf(q)>-1))score=1;return score?{p:p,s:score,sk:sk}:null}).filter(Boolean).sort(function(a,b){return b.s-a.s}).slice(0,6)}
function renderSuggest(list,q){if(!sug)return;if(!q){closeSuggest();return}selIdx=-1;
 var exact=SKU[q.trim().toUpperCase()];
 var h=(exact?'<div class="suggest__label">Exact SKU match</div>':'<div class="suggest__label">'+(mode==='sku'?'SKU lookup':'Products')+'</div>')+(list.length?list.map(function(r){var p=r.p;return '<a href="'+(r.url||p.url)+'" role="option" aria-selected="false"><img src="'+(r.img||p.img)+'" alt="" width="44" height="44"><span><strong>'+esc(r.title||p.n)+'</strong><span class="mono">'+esc(r.sk?r.sk.f+' · '+p.vals[r.sk.i]:(p.sku||''))+'</span></span><b style="font-size:.85rem">'+(r.price||money(p.p))+'</b></a>'}).join(''):'<p class="suggest__empty">No matches for “'+esc(q)+'”. Try a base SKU like CV-GL-4100.</p>')+'<a href="search.html?q='+encodeURIComponent(q)+'" style="grid-template-columns:1fr;font-weight:600;color:var(--pine2)">See all results for “'+esc(q)+'” →</a>';
 sug.innerHTML=h;sug.classList.add('is-open');sIn.setAttribute('aria-expanded','true')}
if(sIn){var st;sIn.addEventListener('input',function(){clearTimeout(st);var q=sIn.value;st=setTimeout(function(){
 if(SHOP){fetch(ROOT+'search/suggest.json?q='+encodeURIComponent(q)+'&resources[type]=product&resources[limit]=6&resources[options][fields]=title,variants.sku,product_type,tag').then(function(r){return r.json()}).then(function(j){var ps=(j.resources&&j.resources.results.products)||[];renderSuggest(ps.map(function(p){return{p:{n:p.title,url:p.url,img:p.image,sku:(p.variants&&p.variants[0]&&p.variants[0].sku)||p.type},title:p.title,url:p.url,img:p.image,price:p.price?money(+p.price):''}}),q)}).catch(function(){})}else renderSuggest(localMatch(q),q)},120)});
 sIn.addEventListener('keydown',function(e){var a=$$('a[role=option]',sug);if(e.key==='ArrowDown'||e.key==='ArrowUp'){if(!a.length)return;e.preventDefault();selIdx=(selIdx+(e.key==='ArrowDown'?1:-1)+a.length)%a.length;a.forEach(function(x,i){x.setAttribute('aria-selected',String(i===selIdx))});a[selIdx].scrollIntoView({block:'nearest'})}else if(e.key==='Enter'&&selIdx>-1&&a[selIdx]){e.preventDefault();location.href=a[selIdx].href}});
 d.addEventListener('click',function(e){if(!e.target.closest('.search'))closeSuggest()})}
if(sForm){sForm.addEventListener('submit',function(e){var q=sIn.value.trim().toUpperCase(),m=SKU[q];if(m&&!SHOP){e.preventDefault();location.href=m.p.url}});
 $$('[data-mode]',sForm).forEach(function(b){b.addEventListener('click',function(){mode=b.getAttribute('data-mode');$$('[data-mode]',sForm).forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});sIn.placeholder=mode==='sku'?'Enter SKU, e.g. CV-GL-4100-M':'Search products or SKU (e.g. CV-GL-4100)';sIn.focus();if(sIn.value)sIn.dispatchEvent(new Event('input'))})})}

/* ---------- compare ---------- */
var cmp=store('aseptic-cmp')||[],cbar=$('#cmpbar'),cdlg=$('#cmpdlg');
function cardData(h){var c=d.querySelector('.pcard[data-handle="'+h+'"]');if(!c){var p=BY[h];return p?{h:h,n:p.n,sku:p.sku,price:money(p.p),unit:p.u,cat:p.c,lf:p.lf,st:p.st,img:p.img,stock:p.stock.reduce(function(a,b){return a+b},0),url:p.url}:null}var i=c.querySelector('img');return{h:h,n:c.dataset.name,sku:c.dataset.sku,price:money(+c.dataset.price),unit:c.dataset.unit||'',cat:c.dataset.catname||c.dataset.cat,lf:c.dataset.latex==='1',st:c.dataset.sterile==='1',img:i?i.currentSrc||i.src:'',stock:+c.dataset.stock||0,url:(c.querySelector('a')||{}).href}}
function syncCmp(){store('aseptic-cmp',cmp);$$('[data-cmp]').forEach(function(x){x.checked=cmp.indexOf(x.getAttribute('data-cmp'))>-1});if(!cbar)return;cbar.classList.toggle('is-open',cmp.length>0);$('[data-cmp-n]',cbar).textContent=cmp.length;$('[data-cmp-items]',cbar).innerHTML=cmp.map(function(h){var c=cardData(h);return c?'<img src="'+c.img+'" alt="'+esc(c.n)+'" width="40" height="40">':''}).join('')}
d.addEventListener('change',function(e){var h=e.target.getAttribute&&e.target.getAttribute('data-cmp');if(!h)return;if(e.target.checked){if(cmp.length>=4){e.target.checked=false;toast('Compare up to 4 products');return}cmp.push(h)}else cmp=cmp.filter(function(x){return x!==h});syncCmp()});
d.addEventListener('click',function(e){if(e.target.closest('[data-cmp-clear]')){cmp=[];syncCmp()}if(e.target.closest('[data-cmp-close]'))cdlg.close();if(e.target.closest('[data-cmp-open]')&&cdlg){var cs=cmp.map(cardData).filter(Boolean);var row=function(l,f){return '<tr><th scope="row">'+l+'</th>'+cs.map(function(c){return '<td>'+f(c)+'</td>'}).join('')+'</tr>'};
 $('[data-cmp-body]',cdlg).innerHTML='<table class="cmptable"><tbody>'+row('',function(c){return '<img src="'+c.img+'" alt="" width="110" height="110"><br><a class="link" href="'+c.url+'">'+esc(c.n)+'</a>'})+row('SKU',function(c){return '<span class="mono">'+esc(c.sku)+'</span>'})+row('List price',function(c){return '<b>'+c.price+'</b> / '+esc(c.unit)})+row('Category',function(c){return esc(c.cat)})+row('Latex-free',function(c){return c.lf?'Yes':'No'})+row('Sterile',function(c){return c.st?'Yes':'No'})+row('In stock',function(c){return c.stock?c.stock.toLocaleString()+' units':'Made to order'})+row('',function(c){return '<button class="btn btn--sm" type="button" data-add="'+c.h+'" data-variant-id="'+(((d.querySelector('.pcard[data-handle="'+c.h+'"] [data-add]')||{}).dataset||{}).variantId||'')+'">Add to cart</button>'})+'</tbody></table>';cdlg.showModal()}});
syncCmp();

/* ---------- collection filters ---------- */
var coll=$('[data-coll]');
if(coll){var grid=$('[data-grid]',coll),cards=$$('.pcard',grid),fl=$('#filters'),params=new URLSearchParams(location.search);
 var pc=params.get('cat');if(pc){var cb=$('input[name=cat][value="'+pc+'"]',fl);if(cb)cb.checked=true;var cc=CAT.cats.filter(function(c){return c.h===pc})[0];if(cc){var t=$('[data-coll-title]');t&&(t.textContent=cc.n);var l=$('[data-coll-lead]');l&&(l.textContent=cc.d+'. Tiered pricing on every line.');var eb=$('[data-coll-eyebrow]');eb&&(eb.textContent='Category');var cr=$('.crumbs li:last-child');cr&&(cr.textContent=cc.n)}}
 function vals(n){return $$('input[name="'+n+'"]:checked',fl).map(function(x){return x.value})}
 function apply(){var cats=vals('cat'),packs=vals('pack'),lx=vals('latex').length,stl=vals('sterile').length,stk=vals('stock').length,pr=(vals('price')[0]||'').split('-'),n=0;
  cards.forEach(function(c){var ok=(!cats.length||cats.indexOf(c.dataset.cat)>-1)&&(!packs.length||packs.some(function(p){return (' '+c.dataset.packs+' ').indexOf(p)>-1}))&&(!lx||c.dataset.latex==='1')&&(!stl||c.dataset.sterile==='1')&&(!stk||+c.dataset.stock>0)&&(pr.length<2||(+c.dataset.price>=+pr[0]&&+c.dataset.price<+pr[1]));c.hidden=!ok;if(ok)n++});
  $('[data-count]').textContent=n+' product'+(n===1?'':'s');$('[data-empty]').hidden=n>0;
  var chips=[];$$('input:checked',fl).forEach(function(x){if(x.type==='radio'&&!x.value)return;var lab=x.closest('label');chips.push('<button type="button" data-unfilter="'+x.name+'|'+x.value+'">'+esc(lab.textContent.replace(/\d+$/,'').trim())+' ×</button>')});$('[data-active]').innerHTML=chips.join('')}
 fl.addEventListener('change',apply);
 d.addEventListener('click',function(e){var u=e.target.closest('[data-unfilter]');if(u){var k=u.getAttribute('data-unfilter').split('|'),x=$('input[name="'+k[0]+'"][value="'+k[1]+'"]',fl);if(x){x.checked=false;if(x.type==='radio')$('input[name=price][value=""]',fl).checked=true}apply()}
  if(e.target.closest('[data-filter-reset]')){$$('input',fl).forEach(function(x){x.checked=x.type==='radio'&&!x.value});apply()}
  if(e.target.closest('[data-filter-open]')){fl.classList.add('is-open');d.body.style.overflow='hidden';$('input',fl).focus()}
  if(e.target.closest('[data-filter-close]')){fl.classList.remove('is-open');d.body.style.overflow=''}});
 var so=$('[data-sort]',coll);so&&so.addEventListener('change',function(){var v=so.value,arr=cards.slice();var k={pa:function(a,b){return a.dataset.price-b.dataset.price},pd:function(a,b){return b.dataset.price-a.dataset.price},az:function(a,b){return a.dataset.name.localeCompare(b.dataset.name)},sku:function(a,b){return a.dataset.sku.localeCompare(b.dataset.sku)}}[v];if(k)arr.sort(k);arr.forEach(function(c){grid.appendChild(c)})});
 $$('[data-view]',coll).forEach(function(b){b.addEventListener('click',function(){var l=b.getAttribute('data-view')==='list';coll.classList.toggle('is-list',l);$$('[data-view]',coll).forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});store('aseptic-view',l?'list':'grid')})});
 if(store('aseptic-view')==='list'){var lb=$('[data-view=list]',coll);lb&&lb.click()}
 apply()}

/* ---------- search page ---------- */
var sg=$('[data-search-grid]');
if(sg&&!SHOP){var q=(new URLSearchParams(location.search).get('q')||'').trim();if(q){$('#sq').value=q;$('[data-search-title]').textContent='Results for “'+q+'”';var ql=q.toLowerCase(),QU=q.toUpperCase(),n=0;$$('.pcard',sg).forEach(function(c){var p=BY[c.dataset.handle],ok=p&&(p.n.toLowerCase().indexOf(ql)>-1||p.sku.indexOf(QU)===0||QU.indexOf(p.sku)===0||p.c.indexOf(ql)>-1);c.hidden=!ok;if(ok)n++});$('[data-empty]').hidden=n>0}}

/* ---------- PDP ---------- */
var pdp=$('[data-pdp]');
if(pdp){var P=BY[pdp.getAttribute('data-pdp')],tt=$('[data-tiers]',pdp),tiers=tt?JSON.parse(tt.getAttribute('data-tiers')):(P?P.tiers:[[1,0]]);
 var base=P?P.p:(+pdp.getAttribute('data-price')||0)/100;
 function mult(){var r=$('input[name=pack]:checked',pdp);return r?+r.value:1}
 function upd(){var m=mult(),tq=0,tot=0;$$('[data-row]',pdp).forEach(function(r){var q=+($('[data-mqty]',r).value)||0;tq+=q});var pct=0;tiers.forEach(function(t){if(tq>=t[0])pct=t[1]});
  $$('[data-row]',pdp).forEach(function(r){var b=r.hasAttribute('data-price')?(+r.getAttribute('data-price')/100):base*m,q=+($('[data-mqty]',r).value)||0;tot+=b*q*(1-pct/100);var e=$('[data-each]',r);if(e)e.textContent=money(b*(1-pct/100))});
  var up=$('[data-unit-price]',pdp);if(up&&P)up.textContent=money(base*m);var pn=$('[data-pack-name]',pdp),pr=$('input[name=pack]:checked',pdp);if(pn&&pr)pn.textContent=pr.getAttribute('data-pack-label');
  if(tt){$$('tbody tr',tt).forEach(function(r,i){r.classList.toggle('is-active',tq>=tiers[i][0]&&(!tiers[i+1]||tq<tiers[i+1][0]));var c=r.children[1];if(c&&P)c.textContent=money(base*m*(1-tiers[i][1]/100))})}
  var ti=0;tiers.forEach(function(t,i){if(tq>=t[0])ti=i});var a=$('[data-mtotal-qty]',pdp),b2=$('[data-mtier]',pdp),c2=$('[data-mtotal]',pdp);a&&(a.textContent=tq);b2&&(b2.textContent=(ti+1)+(tiers[ti][1]?' (−'+tiers[ti][1]+'%)':''));c2&&(c2.textContent=money(tot))}
 pdp.addEventListener('input',upd);pdp.addEventListener('change',upd);upd();
 var am=$('[data-add-matrix]',pdp);am&&am.addEventListener('click',function(){var lines=[];$$('[data-row]',pdp).forEach(function(r){var q=+($('[data-mqty]',r).value)||0;if(q>0)lines.push(SHOP?{id:+r.getAttribute('data-variant-id'),quantity:q}:{h:P.h,vi:+r.getAttribute('data-row'),pk:mult(),q:q})});if(!lines.length){toast('Enter a quantity for at least one option');return}Cart.add(lines)});
 $$('[data-thumb]',pdp).forEach(function(b){b.addEventListener('click',function(){$('[data-gmain]',pdp).src=b.getAttribute('data-thumb');$$('[data-thumb]',pdp).forEach(function(x){x.setAttribute('aria-current',String(x===b))})})})}
/* tabs */
$$('[data-tabs]').forEach(function(t){var tabs=$$('[role=tab]',t);function sel(b){tabs.forEach(function(x){var on=x===b;x.setAttribute('aria-selected',String(on));x.tabIndex=on?0:-1;d.getElementById(x.getAttribute('aria-controls')).hidden=!on})}
 tabs.forEach(function(b,i){b.addEventListener('click',function(){sel(b)});b.addEventListener('keydown',function(e){var k={ArrowRight:1,ArrowLeft:-1}[e.key];if(k){e.preventDefault();var n=tabs[(i+k+tabs.length)%tabs.length];sel(n);n.focus()}})})});

/* ---------- quick order ---------- */
var qb=$('[data-qo-body]');
if(qb){var dl=$('#skus');if(dl&&!SHOP)dl.innerHTML=Object.keys(SKU).map(function(k){var m=SKU[k];return '<option value="'+k+'">'+esc(m.p.n)+' · '+esc(m.p.vals[m.vi])+'</option>'}).join('');
 function row(sku,q){var tr=d.createElement('tr');tr.innerHTML='<td><label class="sr">SKU</label><input type="text" list="skus" value="'+esc(sku||'')+'" placeholder="CV-…" data-qs autocomplete="off" spellcheck="false"></td><td data-qp><span class="muted">—</span></td><td class="num" data-qe>—</td><td><div class="stepper"><button type="button" data-step="-1" aria-label="Decrease">−</button><input type="number" min="0" value="'+(q||1)+'" data-qq aria-label="Quantity"><button type="button" data-step="1" aria-label="Increase">+</button></div></td><td class="num" data-qt>—</td><td><button class="qo__rm" type="button" data-qrm aria-label="Remove line">✕</button></td>';qb.appendChild(tr);look(tr);return tr}
 function look(tr){var s=$('[data-qs]',tr),v=s.value.trim().toUpperCase(),m=SKU[v],q=+$('[data-qq]',tr).value||0;s.classList.toggle('is-bad',!!v&&!m);s.classList.toggle('is-good',!!m);tr._m=m;
  if(!m){$('[data-qp]',tr).innerHTML=v?'<span style="color:var(--coral);font-size:.85rem">SKU not found</span>':'<span class="muted">—</span>';$('[data-qe]',tr).textContent='—';$('[data-qt]',tr).textContent='—';return}
  var p=m.p,pct=tierPct(p,q),e=p.p*(1-pct/100),stk=p.stock[m.vi];$('[data-qp]',tr).innerHTML='<div class="qo__prod"><img src="'+p.img+'" alt="" width="40" height="40"><span>'+esc(p.n)+'<small>'+esc(p.opt)+': '+esc(p.vals[m.vi])+' · '+(stk?stk.toLocaleString()+' in stock':'made to order')+(q&&q<p.moq?' · <b style="color:var(--amber)">MOQ '+p.moq+'</b>':'')+(pct?' · <b style="color:var(--pine2)">tier −'+pct+'%</b>':'')+'</small></span></div>';$('[data-qe]',tr).textContent=money(e);$('[data-qt]',tr).textContent=money(e*q)}
 function totals(){var L=0,U=0,T=0;$$('tr',qb).forEach(function(tr){if(tr._m){var q=+$('[data-qq]',tr).value||0;if(q>0){L++;U+=q;T+=tr._m.p.p*q*(1-tierPct(tr._m.p,q)/100)}}});$('[data-qo-lines]').textContent=L;$('[data-qo-units]').textContent=U;$('[data-qo-total]').textContent=money(T)}
 qb.addEventListener('input',function(e){var tr=e.target.closest('tr');if(tr){look(tr);totals()}});
 qb.addEventListener('click',function(e){if(e.target.closest('[data-qrm]')){e.target.closest('tr').remove();totals()}});
 function parse(txt){return txt.split(/[\n;]+/).map(function(l){var m=l.trim().match(/^([A-Za-z0-9-]+)\s*(?:[,\t x×*]+\s*(\d+))?/i);return m&&!/^sku$/i.test(m[1])?{s:m[1].toUpperCase(),q:+(m[2]||1)}:null}).filter(Boolean)}
 function addLines(ls){$$('tr',qb).forEach(function(tr){if(!$('[data-qs]',tr).value.trim())tr.remove()});ls.forEach(function(l){row(l.s,l.q)});for(var i=qb.children.length;i<5;i++)row();totals();var bad=ls.filter(function(l){return !SKU[l.s]}).length;toast(ls.length+' line'+(ls.length===1?'':'s')+' added'+(bad?' · '+bad+' SKU'+(bad>1?'s':'')+' not found':''))}
 var pre=new URLSearchParams(location.search).get('skus');if(pre)addLines(parse(pre.replace(/,\s*(?=CV-)/gi,'\n')));else for(var i=0;i<5;i++)row();totals();
 d.addEventListener('click',function(e){
  if(e.target.closest('[data-qo-add]')){for(var i=0;i<5;i++)row();totals()}
  if(e.target.closest('[data-qo-clear]')){qb.innerHTML='';for(var j=0;j<5;j++)row();totals()}
  if(e.target.closest('[data-qo-sample]'))addLines(parse('CV-GL-4100-M, 60\nCV-WC-1144-4X4, 24\nCV-PP-2203-BLU, 12\nCV-DX-3140-ADU, 5\nCV-IN-5210-10, 3'));
  if(e.target.closest('[data-qo-paste]')){var ta=$('#paste');addLines(parse(ta.value));ta.value=''}
  if(e.target.closest('[data-qo-cart]')){var ls=[];$$('tr',qb).forEach(function(tr){var q=+$('[data-qq]',tr).value||0;if(tr._m&&q>0)ls.push({h:tr._m.p.h,vi:tr._m.vi,pk:1,q:q})});if(ls.length)Cart.add(ls);else toast('Add at least one valid SKU')}
  if(e.target.closest('[data-qo-quote]')){var qs=[];$$('tr',qb).forEach(function(tr){var q=+$('[data-qq]',tr).value||0,s=$('[data-qs]',tr).value.trim();if(s&&q>0)qs.push({s:s.toUpperCase(),q:q,u:tr._m?tr._m.p.packs[0][0]:'Each'})});store('aseptic-quote',qs)}
  if(e.target.closest('[data-pad-add]')){var pl=[];$$('[data-pad]').forEach(function(i){var q=+i.value||0,p=BY[i.getAttribute('data-pad')];if(q>0&&p){pl.push({h:p.h,vi:Math.min(2,p.vals.length-1),pk:1,q:q});i.value=0}});if(pl.length)Cart.add(pl);else toast('Set a quantity on the order pad first')}});
 var csv=$('[data-qo-csv]');csv&&csv.addEventListener('change',function(){var f=csv.files[0];if(!f)return;var r=new FileReader();r.onload=function(){addLines(parse(String(r.result)))};r.readAsText(f)})}

/* ---------- quote form ---------- */
var ql=$('[data-quote-lines]');
if(ql){function qrow(s,q,u){var tr=d.createElement('tr');tr.innerHTML='<td><label class="sr">SKU or description</label><input type="text" list="skus" value="'+esc(s||'')+'" placeholder="SKU or item description" style="text-transform:none"></td><td><label class="sr">Quantity</label><input type="text" inputmode="numeric" value="'+(q||'')+'" placeholder="Qty" style="text-transform:none"></td><td><label class="sr">Unit</label><input type="text" value="'+esc(u||'Case')+'" style="text-transform:none"></td><td><button class="qo__rm" type="button" aria-label="Remove line" data-qrm2>✕</button></td>';ql.appendChild(tr)}
 var saved=store('aseptic-quote'),ps=new URLSearchParams(location.search).get('sku');
 if(saved&&saved.length){saved.forEach(function(l){qrow(l.s,l.q,l.u)});store('aseptic-quote',[])}else if(ps){var m=SKU[ps];qrow(ps,m?m.p.tiers[1][0]:'',m?m.p.packs[0][0]:'Case');qrow()}else{qrow();qrow();qrow()}
 d.addEventListener('click',function(e){if(e.target.closest('[data-quote-add]'))qrow();if(e.target.closest('[data-qrm2]'))e.target.closest('tr').remove()})}
$$('[data-quote-form]').forEach(function(f){f.addEventListener('submit',function(e){var ser=f.querySelector('[data-quote-serial]');if(ser&&ql){ser.value=$$('tr',ql).map(function(tr){var v=$$('input',tr).map(function(i){return i.value.trim()});return v[0]?v[0]+' | qty '+(v[1]||'?')+' | '+v[2]:''}).filter(Boolean).join('\n')}if(f.getAttribute('action')&&f.getAttribute('action')!=='#'&&SHOP)return;e.preventDefault();f.hidden=true;var s=f.parentNode.querySelector('[data-success]');s.classList.add('is-on');s.focus();s.scrollIntoView({behavior:'smooth',block:'center'})})});

/* ---------- trade application wizard ---------- */
var wz=$('[data-wizard]');
if(wz){var steps=$$('.fstep',wz),lis=$$('[data-steps] li'),cur=0,prev=$('[data-prev]',wz),next=$('[data-next]',wz),sub=$('[data-submit]',wz);
 function go(i){cur=i;steps.forEach(function(s,k){s.hidden=k!==i});lis.forEach(function(l,k){if(k===i)l.setAttribute('aria-current','step');else l.removeAttribute('aria-current');l.classList.toggle('is-done',k<i)});prev.hidden=i===0;next.hidden=i===steps.length-1;sub.hidden=i!==steps.length-1;
  if(i===steps.length-1){var g=function(id){var e=d.getElementById(id);return e?esc(e.value||'—'):'—'},at=$('input[name*=account_type]:checked',wz),tx=$('input[name*=tax]:checked',wz),cf=$('#ta-cert');$('[data-review]',wz).innerHTML='<b>'+g('ta-name')+'</b> · '+(at?esc(at.value):'')+'<br>'+g('ta-contact')+' · '+g('ta-email')+' · '+g('ta-phone')+'<br>NPI '+g('ta-npi')+' · License '+g('ta-lic')+' ('+g('ta-state')+')<br>Tax: '+(tx?esc(tx.value):'')+' · Certificate: '+(cf&&cf.files&&cf.files[0]?esc(cf.files[0].name):'not uploaded')+' · Terms: '+g('ta-terms')}
  var h=steps[i].querySelector('legend');h&&h.scrollIntoView({behavior:'smooth',block:'nearest'})}
 function valid(){var bad=$$('input[required],select[required]',steps[cur]).filter(function(x){return !x.checkValidity()});if(bad.length){bad[0].reportValidity();bad[0].focus();return false}return true}
 next.addEventListener('click',function(){if(valid())go(cur+1)});prev.addEventListener('click',function(){go(cur-1)});
 wz.addEventListener('submit',function(e){if(!valid()){e.preventDefault();return}if(SHOP&&wz.getAttribute('action')!=='#')return;e.preventDefault();wz.hidden=true;$('[data-steps]').hidden=true;var s=wz.parentNode.querySelector('[data-success]');s.classList.add('is-on');s.focus()});go(0)}

/* ---------- locator ---------- */
var ll=$('[data-loc-list]');
if(ll){var items=$$('[data-loc]',ll),pins=$$('[data-pin]');
 function act(i){items.forEach(function(x){x.classList.toggle('is-active',x.getAttribute('data-loc')==i)});pins.forEach(function(p){p.classList.toggle('is-active',p.getAttribute('data-pin')==i)});var it=ll.querySelector('[data-loc="'+i+'"]');it&&it.scrollIntoView({block:'nearest',behavior:'smooth'})}
 items.forEach(function(it){it.addEventListener('click',function(e){if(e.target.closest('a'))return;act(it.getAttribute('data-loc'))});it.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();act(it.getAttribute('data-loc'))}})});
 pins.forEach(function(p){p.addEventListener('click',function(){act(p.getAttribute('data-pin'))})});
 function lf(){var q=($('[data-loc-q]').value||'').toLowerCase().trim(),t=$('[data-loc-t]').value,n=0;items.forEach(function(it){var ok=(!q||it.getAttribute('data-q').indexOf(q)>-1)&&(!t||it.getAttribute('data-type')===t);it.hidden=!ok;var pin=d.querySelector('[data-pin="'+it.getAttribute('data-loc')+'"]');if(pin)pin.style.display=ok?'':'none';if(ok)n++});$('[data-loc-count]').textContent=n+' location'+(n===1?'':'s')}
 $('[data-loc-q]').addEventListener('input',lf);$('[data-loc-t]').addEventListener('change',lf);act(0)}

/* ---------- par-level guide ---------- */
var par=$('[data-par]');
if(par){par.addEventListener('input',function(e){var tr=e.target.closest('tr');if(!tr)return;var r=Math.max(0,(+$('[data-par-v]',tr).textContent)-(+e.target.value||0));$('[data-reorder]',tr).innerHTML='<b>'+r+'</b>'});
 var pa=$('[data-par-add]');pa&&pa.addEventListener('click',function(){var ls=[];$$('tr',par).forEach(function(tr){var r=+$('[data-reorder]',tr).textContent||0,i=$('[data-onhand]',tr),h=i&&i.getAttribute('data-h'),p=BY[h];if(r>0&&p)ls.push({h:h,vi:Math.min(2,p.vals.length-1),pk:1,q:r});});if(ls.length)Cart.add(ls);else toast('Nothing to reorder — all items are at par')})}
})();
