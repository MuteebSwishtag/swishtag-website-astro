/* Cart page */
(function () {
  const D = window.NL_DATA, { qs, money2, esc } = NL, I = NLIcons;

  function render() {
    const root = qs('#cart-page');
    const cart = NL.Cart.all();
    if (!cart.length) {
      root.innerHTML = `<div class="wish-empty" style="grid-column:1/-1"><div class="heart-illo">${I.bag}</div><h2>Your cart is empty</h2><p>Add branded gear for yourself or your department.</p><a class="btn btn--primary btn--lg" href="collection.html?c=all">Browse products</a></div>`;
      return;
    }
    const { subtotal, count } = NL.cartTotals();
    const allowanceLeft = Math.max(NL.ALLOWANCE - subtotal, 0);
    const due = Math.max(subtotal - NL.ALLOWANCE, 0);
    root.innerHTML = `
      <div>
        ${NL.layout.progressHtml()}
        <ul class="lines" style="margin-top:8px">${cart.map(l => NL.layout.lineHtml(l, cart, true)).join('')}</ul>
      </div>
      <aside class="cart-summary" aria-labelledby="sum-title">
        <h2 id="sum-title">Order summary</h2>
        <div class="summary-rows">
          <div><span>Items (${count})</span><span>${money2(subtotal)}</span></div>
          <div><span>Employee allowance applied</span><span>−${money2(Math.min(subtotal, NL.ALLOWANCE))}</span></div>
          <div class="muted"><span>Shipping</span><span>${subtotal >= NL.FREE_SHIP ? 'Free' : 'Calculated at checkout'}</span></div>
          <div class="total"><span>Estimated due</span><span>${money2(due)}</span></div>
        </div>
        ${NL.layout.extrasHtml('page')}
        <button class="btn btn--primary btn--lg btn--block" type="button" data-checkout>Checkout</button>
        <button class="btn btn--outline btn--block" type="button" data-share-cart>${I.share} Share cart</button>
        <p class="small muted" style="margin:0">Customized items are produced in 5–7 business days. Taxes calculated at checkout.</p>
      </aside>`;
  }

  document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(location.search);
    if (params.has('shared')) {
      const lines = params.get('shared').split(',').map(s => s.split('~')).filter(a => D.byId[a[0]])
        .map(([id, color, size, qty]) => ({ id, color, size, qty: Math.max(1, parseInt(qty, 10) || 1) }));
      const b = qs('#shared-cart-banner');
      if (lines.length) {
        b.hidden = false;
        b.innerHTML = `<div class="progress"><div class="progress__text">You opened a <strong>shared cart</strong> with ${lines.length} line${lines.length === 1 ? '' : 's'}.</div><button class="btn btn--outline" type="button" id="shared-cart-add" style="margin-top:8px">Add shared items to my cart</button></div>`;
        qs('#shared-cart-add').addEventListener('click', () => { NL.Cart.add(lines); location.href = 'cart.html'; });
      }
    }
    render();
    qs('#cart-recs').innerHTML = ['beanie', 'tumbler', 'tote', 'cap'].map(id => NLCards.card(D.byId[id])).join('');
  });
  document.addEventListener('cart:change', render);
})();
