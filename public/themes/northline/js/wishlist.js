/* Wishlist page */
(function () {
  const D = window.NL_DATA, { qs, esc } = NL, I = NLIcons;
  const params = new URLSearchParams(location.search);
  const shared = (params.get('items') || '').split(',').filter(id => D.byId[id]);
  const isShared = shared.length > 0 && params.has('items');

  function list() { return isShared ? shared : NL.Wishlist.all(); }

  function render() {
    const ids = list().filter(id => D.byId[id]);
    const grid = qs('#wish-grid');
    grid.innerHTML = ids.map(id => {
      const p = D.byId[id];
      const c = NLCards.card(p);
      // add move-to-cart action
      const i = c.lastIndexOf('</article>');
      return c.slice(0, i) + `<div class="wish-card-actions"><button class="btn btn--primary" type="button" data-wish-move="${p.id}">Move to cart</button></div>` + c.slice(i);
    }).join('');
    qs('#wish-empty').hidden = ids.length > 0 || isShared;
    qs('#wish-actions').hidden = ids.length === 0;
    qs('#wish-count').textContent = ids.length ? `(${ids.length})` : '';
    NL.syncCounts();
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (isShared) {
      qs('#shared-banner').hidden = false;
      qs('#shared-text').innerHTML = `You are viewing a <strong>shared wishlist</strong> with ${shared.length} item${shared.length === 1 ? '' : 's'}.`;
    }
    render();
  });
  document.addEventListener('wishlist:change', () => { if (!isShared) render(); });

  document.addEventListener('click', (e) => {
    const mv = e.target.closest('[data-wish-move]');
    if (mv) {
      const card = mv.closest('.pcard');
      NLCards.openQuickAdd(mv.dataset.wishMove, card && card.dataset.color);
      return;
    }
    if (e.target.closest('#wish-share')) { NL.layout.shareLink(NL.Wishlist.shareUrl(), 'Wishlist link copied'); return; }
    if (e.target.closest('#wish-add-all')) {
      const lines = list().map(id => { const p = D.byId[id]; return { id, color: p.colors[0], size: p.sizes.length > 1 ? 'M' : p.sizes[0], qty: 1 }; });
      NL.Cart.add(lines);
      NL.toast(`${lines.length} item${lines.length === 1 ? '' : 's'} added to cart (default size M)`);
      NL.layout.renderCartDrawer();
      NL.openDrawer(qs('#cart-drawer'));
      return;
    }
    if (e.target.closest('#shared-save')) {
      shared.forEach(id => { if (!NL.Wishlist.has(id)) NL.Wishlist.toggle(id); });
      location.href = 'wishlist.html';
    }
  });
})();
