/* Jaika App Orchestrator — Navigation, Upgraded Checkout, Delivery Box, Wallet, Settings, Confirm & Tracking */
(() => {
  const I = {
    home: '<svg viewBox="0 0 24 24"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/></svg>',
    orders: '<svg viewBox="0 0 24 24"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/></svg>',
    cart: '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 016 0v2"/></svg>',
    wallet: '<svg viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="14" rx="2"/><path d="M16 13h4M2 10h20"/></svg>',
    settings: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 11-4 0v-.09a1.65 1.65 0 00-1-1.51 1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 110-4h.09a1.65 1.65 0 001.51-1 1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33h.09a1.65 1.65 0 001-1.51V3a2 2 0 114 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82v.09a1.65 1.65 0 001.51 1H21a2 2 0 110 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>',
    pin: '<svg class="jkSvgIcon" viewBox="0 0 24 24"><path d="M12 21s-6-5.3-6-10a6 6 0 1112 0c0 4.7-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/></svg>',
    work: '<svg class="jkSvgIcon" viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>',
    homeSm: '<svg class="jkSvgIcon" viewBox="0 0 24 24"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/></svg>',
    lock: '<svg class="jkSvgIcon" style="width:16px;height:16px" viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>'
  };

  function esc(s) {
    return String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }
  function inr(n) { return '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN'); }

  /* Toast notification */
  let toastEl = null, toastTimer = null;
  window.JaikaToast = msg => {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'stToast';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
  };

  function init() {
    const main = document.querySelector('main');
    const checkoutForm = document.getElementById('checkoutForm');
    if (!main || !checkoutForm) return;
    const checkoutPanel = checkoutForm.parentElement;
    checkoutPanel.id = 'checkoutPanelWrap';
    checkoutForm.classList.add('jkEnhanced');

    /* Create dedicated page containers for Confirm, Wallet & Settings */
    const confirmPage = document.createElement('div');
    confirmPage.id = 'confirmPage';
    confirmPage.className = 'jkPage';
    const walletPage = document.createElement('div');
    walletPage.id = 'walletPage';
    walletPage.className = 'jkPage';
    const settingsPage = document.createElement('div');
    settingsPage.id = 'settingsPage';
    settingsPage.className = 'jkPage';
    const trackPage = document.createElement('div');
    trackPage.id = 'trackPage';
    trackPage.className = 'jkPage';

    main.append(confirmPage, walletPage, settingsPage, trackPage);

    /* Hide legacy raw #track panel permanently (replaced by #trackPage) */
    const oldTrack = document.getElementById('track');
    if (oldTrack) oldTrack.style.display = 'none';

    /* Upgrade Header Navigation cleanly */
    const hnav = document.querySelector('.hnav');
    if (hnav) {
      const authBtn = document.getElementById('authBtn');
      const cartBtn = document.getElementById('hCartBtn');
      hnav.innerHTML = `
        <button type="button" class="hnavBtn hdesk" data-jk-nav="orders">${I.orders}Orders</button>
        <button type="button" class="hnavBtn hdesk" data-jk-nav="wallet">${I.wallet}Wallet <span class="hWalletPill" id="hWalletAmt">₹0</span></button>
        <button type="button" class="hnavBtn hdesk" data-jk-nav="settings">${I.settings}Settings</button>
      `;
      if (cartBtn) hnav.appendChild(cartBtn);
      if (authBtn) hnav.appendChild(authBtn);
      hnav.querySelectorAll('[data-jk-nav]').forEach(b => b.onclick = () => go(b.dataset.jkNav));
    }

    /* Upgrade Mobile Bottom Tabbar (5 clean tabs) */
    const tabbar = document.querySelector('.tabbar');
    if (tabbar) {
      tabbar.innerHTML = `
        <button type="button" data-tab="home" class="on">${I.home}Home</button>
        <button type="button" data-tab="cart">${I.cart}Cart</button>
        <button type="button" data-tab="orders">${I.orders}Orders</button>
        <button type="button" data-tab="wallet">${I.wallet}Wallet</button>
        <button type="button" data-tab="settings">${I.settings}Settings</button>
      `;
      tabbar.querySelectorAll('button').forEach(b => {
        b.onclick = () => go(b.dataset.tab);
      });
    }

    /* Wire header location button to new Blinkit/Zomato-style Locations sheet */
    const locBtn = document.getElementById('locBtn');
    if (locBtn) locBtn.onclick = () => window.JaikaLocations && window.JaikaLocations.open();

    /* Remove cheap sample note if injected */
    document.querySelectorAll('.sampleNote').forEach(el => el.remove());

    /* Apply Pure Veg default setting if enabled */
    const st = window.JaikaSettings ? window.JaikaSettings.get() : {};
    if (st.pureVegDefault && typeof filters !== 'undefined') {
      filters.veg = true;
      document.querySelector('[data-f="veg"]')?.classList.add('on');
    }

    /* Build Production Checkout UI inside #checkoutPanelWrap */
    let selectedInstr = [];
    let useWallet = st.autoWallet !== false;

    const jkCheckoutBox = document.createElement('div');
    jkCheckoutBox.id = 'jkCheckoutBox';
    jkCheckoutBox.className = 'jkCheckoutGrid';
    checkoutForm.parentElement.insertBefore(jkCheckoutBox, checkoutForm);
    checkoutForm.style.display = 'none';

    function renderCheckoutBox() {
      const hasItems = typeof cartCount === 'function' && cartCount() > 0;
      jkCheckoutBox.style.display = hasItems ? 'grid' : 'none';
      if (!hasItems) return;

      const t = typeof totals === 'function' ? totals() : { sub: 0, del: 0, disc: 0, total: 0 };
      const locSt = window.JaikaLocations ? window.JaikaLocations.getState() : null;
      const addr = locSt && locSt.address;
      const walletBal = window.JaikaWallet ? window.JaikaWallet.getBalance() : 0;
      const settings = window.JaikaSettings ? window.JaikaSettings.get() : {};
      const walletDed = (useWallet && walletBal > 0) ? Math.min(Math.round(walletBal), t.total) : 0;
      const toPay = Math.max(0, t.total - walletDed);

      const addrHtml = addr
        ? `<div class="jkAddrBox">
            <div class="jkAddrIcon">${addr.tag === 'Work' ? I.work : (addr.tag === 'Home' ? I.homeSm : I.pin)}</div>
            <div class="jkAddrBody">
              <div class="jkAddrTop">
                <b>Deliver to ${esc(addr.tag)}</b>
                <span class="jkBadge">${esc(addr.townName)}</span>
              </div>
              <div class="jkAddrText">${esc(window.JaikaLocations.formatFullAddress(addr))}</div>
              <div class="jkAddrMeta">
                <span>${esc(addr.receiver)}</span>
                <span>${esc(addr.phone)}</span>
              </div>
            </div>
            <button type="button" class="jkBtnLink" id="jkChangeAddr">Change</button>
          </div>`
        : `<div class="jkAddrBox missing">
            <div class="jkAddrIcon">${I.pin}</div>
            <div class="jkAddrBody">
              <div class="jkAddrTop"><b>Add delivery address</b><span class="jkBadge red">Required</span></div>
              <div class="jkAddrText">${locSt ? esc(locSt.fullAddress) : 'Bhuragaon, Morigaon or Jagiroad, Assam'}</div>
              <div class="jkAddrMeta"><span>Add house no., landmark &amp; mobile number</span></div>
            </div>
            <button type="button" class="jkBtnPrimary" style="width:auto;min-height:38px;padding:0 14px;font-size:.82rem" id="jkAddAddrInline">Add</button>
          </div>`;

      jkCheckoutBox.innerHTML = `
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
            <b style="font-size:.94rem">Delivery Address</b>
            ${addr ? `<button type="button" class="jkBtnLink" id="jkNewAddrLink">+ Add new</button>` : ''}
          </div>
          ${addrHtml}
        </div>

        <div>
          <b style="font-size:.94rem;display:block;margin-bottom:8px">Delivery Instructions</b>
          <div class="jkInstrChips">
            ${['Call on arrival', 'Leave at door', 'Avoid ringing bell', 'Hand to security'].map(txt =>
              `<button type="button" class="jkChipBtn${selectedInstr.includes(txt) ? ' on' : ''}" data-ic="${txt}">${txt}</button>`
            ).join('')}
          </div>
        </div>

        ${walletBal > 0 ? `<label class="jkWalletToggleRow" for="jkUseWalletChk">
          <div>
            <b>Use Jaika Wallet balance</b>
            <span>Available: ${inr(walletBal)}${walletDed ? ` · Applying −${inr(walletDed)}` : ''}</span>
          </div>
          <input type="checkbox" id="jkUseWalletChk"${useWallet ? ' checked' : ''}>
        </label>` : ''}

        <div style="background:#f8f9fb;border:1px solid var(--jk-line);border-radius:13px;padding:14px">
          <div class="cline" style="padding:5px 0;border:0"><span>Order total</span><b>${inr(t.total)}</b></div>
          ${walletDed ? `<div class="cline" style="padding:5px 0;border:0;color:var(--jk-green)"><span>Jaika Wallet applied</span><b>−${inr(walletDed)}</b></div>` : ''}
          <div class="cline total" style="padding:8px 0 0;border-top:1px solid var(--jk-line);border-bottom:0;margin-top:4px;font-size:1.05rem">
            <span>Amount Payable</span><span>${inr(toPay)}</span>
          </div>
        </div>

        <button type="button" class="jkBtnPrimary" id="jkProceedPayBtn" style="min-height:52px;font-size:1rem">
          ${I.lock}${toPay === 0 ? `Place Order · Paid via Wallet` : `Proceed to Payment · ${inr(toPay)}`}
        </button>
        <p style="font-size:.76rem;color:var(--jk-mut);text-align:center;margin:-4px 0 0">UPI, Cards, Netbanking, Jaika Wallet &amp; Cash on Delivery</p>
      `;

      const chBtn = document.getElementById('jkChangeAddr');
      if (chBtn) chBtn.onclick = () => window.JaikaLocations.open();
      const addBtn = document.getElementById('jkAddAddrInline');
      if (addBtn) addBtn.onclick = () => window.JaikaLocations.openAddAddress();
      const newLink = document.getElementById('jkNewAddrLink');
      if (newLink) newLink.onclick = () => window.JaikaLocations.openAddAddress();

      jkCheckoutBox.querySelectorAll('[data-ic]').forEach(b => {
        b.onclick = () => {
          const val = b.dataset.ic;
          selectedInstr = selectedInstr.includes(val) ? selectedInstr.filter(x => x !== val) : [...selectedInstr, val];
          b.classList.toggle('on', selectedInstr.includes(val));
        };
      });

      const wChk = document.getElementById('jkUseWalletChk');
      if (wChk) wChk.onchange = () => { useWallet = wChk.checked; renderCheckoutBox(); };

      document.getElementById('jkProceedPayBtn').onclick = () => startOrderCheckout(toPay, walletDed);
    }

    async function finalizeOrder(payRes, walletDed) {
      const locSt = window.JaikaLocations.getState();
      const addr = locSt.address;
      const t = totals();
      const rest = (typeof RESTS !== 'undefined' && RESTS.find(x => x.id === cart.rest)) || null;
      const itemDetails = Object.entries(cart.items).map(([id, qty]) => {
        const d = dishById(id);
        return { id, name: d ? d.name : id, price: d ? d.price : 0, qty };
      });
      const orderId = 'JK' + Date.now().toString().slice(-6);

      if (walletDed > 0 && window.JaikaWallet) {
        window.JaikaWallet.debit(walletDed, `Order ${orderId}`, rest ? rest.name : 'Jaika Food');
      }
      if (payRes.method === 'wallet' && payRes.amountPaid > 0 && window.JaikaWallet) {
        window.JaikaWallet.debit(payRes.amountPaid, `Order ${orderId}`, rest ? rest.name : 'Jaika Food');
      }

      const fullAddr = window.JaikaLocations.formatFullAddress(addr);
      const order = {
        id: orderId,
        restaurant_id: cart.rest,
        restaurant_name: rest ? rest.name : 'Jaika Kitchen',
        fromArea: rest ? rest.area : locSt.town.name,
        items: { ...cart.items },
        itemDetails,
        name: addr.receiver,
        phone: addr.phone,
        addr: fullAddr,
        addrTag: addr.tag,
        town: addr.townName,
        hexId: addr.hexId,
        instructions: selectedInstr.join(', '),
        pay: walletDed > 0 && payRes.amountPaid > 0 ? `Wallet + ${payRes.methodLabel}` : (walletDed > 0 ? 'Jaika Wallet' : payRes.methodLabel),
        paid: payRes.paid || (payRes.amountPaid === 0 && walletDed > 0),
        txnId: payRes.txnId || ('WL' + Date.now().toString().slice(-7)),
        walletUsed: walletDed + (payRes.method === 'wallet' ? payRes.amountPaid : 0),
        sub: t.sub,
        del: t.del,
        disc: t.disc,
        total: t.total,
        eta: (locSt.cell && locSt.cell.eta) || (rest && rest.time) || 26,
        placedAt: Date.now(),
        status: 0
      };

      /* Mirror order to backend API non-blockingly so order always succeeds cleanly */
      try {
        if (typeof API !== 'undefined') {
          fetch(API + '/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              restaurantId: order.restaurant_id,
              items: order.items,
              promo: promo ? promo.code : '',
              name: order.name,
              phone: order.phone,
              addr: order.addr,
              pay: order.pay,
              hexId: order.hexId,
              town: order.town
            })
          }).catch(() => {});
        }
      } catch {}

      const list = window.JaikaOrders.getOrders();
      list.unshift(order);
      window.JaikaOrders.saveOrders(list);

      /* Clear cart */
      cart = { rest: null, items: {} };
      promo = null;
      selectedInstr = [];
      if (document.getElementById('promo')) document.getElementById('promo').value = '';
      if (document.getElementById('promoMsg')) document.getElementById('promoMsg').textContent = '';
      saveCart();
      renderCart();
      if (curRest && typeof renderMenu === 'function') renderMenu();
      if (typeof renderRests === 'function') renderRests();

      go('confirm', { order });
    }

    function startOrderCheckout(toPay, walletDed) {
      const locSt = window.JaikaLocations.getState();
      if (!locSt.address) {
        if (window.JaikaToast) window.JaikaToast('Please add a delivery address first');
        window.JaikaLocations.openAddAddress();
        return;
      }
      if (toPay === 0) {
        finalizeOrder({ method: 'wallet_full', methodLabel: 'Jaika Wallet', paid: true, txnId: 'WL' + Date.now().toString().slice(-8), amountPaid: 0 }, walletDed);
        return;
      }
      window.JaikaPayment.open({
        amount: toPay,
        title: 'Jaika Food',
        subtitle: `Delivering to ${locSt.address.townName}`,
        allowWallet: walletDed === 0,
        allowCOD: true,
        walletUsed: walletDed,
        onSuccess: res => finalizeOrder(res, walletDed)
      });
    }

    /* Unified Single-Page Router */
    function go(view, payload) {
      document.body.dataset.view = view;
      const show = (id, on) => { const el = document.getElementById(id); if (el) el.style.display = on ? '' : 'none'; };

      const isHome = view === 'home';
      const isRest = view === 'rest';
      const isCart = view === 'cart';

      if (!isRest) { curRest = null; show('restView', false); }
      show('homeView', isHome);
      const hero = document.querySelector('.hero'); if (hero) hero.style.display = isHome ? '' : 'none';
      const partner = document.getElementById('partner'); if (partner) partner.style.display = isHome ? '' : 'none';
      const legal = document.querySelector('.legal'); if (legal) legal.style.display = isHome ? '' : 'none';
      show('cartPanel', isCart);
      show('checkoutPanelWrap', isCart);
      if (oldTrack) oldTrack.style.display = 'none';

      confirmPage.classList.toggle('is-active', view === 'confirm');
      walletPage.classList.toggle('is-active', view === 'wallet');
      settingsPage.classList.toggle('is-active', view === 'settings');
      trackPage.classList.toggle('is-active', view === 'orders');

      if (view === 'confirm') window.JaikaOrders.renderConfirm(confirmPage, payload && payload.order);
      if (view === 'orders') window.JaikaOrders.renderTracking(trackPage, payload && payload.order);
      if (view === 'wallet') window.JaikaWallet.render(walletPage);
      if (view === 'settings') window.JaikaSettings.render(settingsPage);
      if (isCart) renderCheckoutBox();

      const navTab = isRest ? 'home' : (view === 'confirm' ? 'orders' : view);
      document.querySelectorAll('.tabbar button').forEach(b => b.classList.toggle('on', b.dataset.tab === navTab));
      document.querySelectorAll('[data-jk-nav]').forEach(b => b.classList.toggle('on', b.dataset.jkNav === navTab));

      if (!isRest) window.scrollTo({ top: 0, behavior: 'instant' });
    }

    /* Hook existing actions into our router */
    if (typeof openRest === 'function') {
      const prevOpen = openRest;
      openRest = async id => { await prevOpen(id); go('rest'); };
    }
    const backBtn = document.getElementById('backBtn'); if (backBtn) backBtn.onclick = () => go('home');
    const brandHome = document.getElementById('brandHome'); if (brandHome) brandHome.onclick = e => { e.preventDefault(); go('home'); };
    const cartbarBtn = document.getElementById('cartbarBtn'); if (cartbarBtn) cartbarBtn.onclick = () => go('cart');
    const hCartBtn = document.getElementById('hCartBtn'); if (hCartBtn) hCartBtn.onclick = () => go('cart');

    /* Re-render checkout box whenever cart, wallet, or location updates */
    const prevRenderCart = renderCart;
    renderCart = function () {
      prevRenderCart();
      const ct = document.querySelector('.tabbar button[data-tab="cart"]');
      if (ct) ct.dataset.n = cartCount() || '';
      if (document.body.dataset.view === 'cart') renderCheckoutBox();
    };
    document.addEventListener('jaika:locationchange', () => {
      if (document.body.dataset.view === 'cart') renderCheckoutBox();
    });
    document.addEventListener('jaika:walletchange', () => {
      if (document.body.dataset.view === 'cart') renderCheckoutBox();
    });

    /* Initial sync */
    window.JaikaApp = { go, renderCheckoutBox };
    if (window.JaikaWallet) window.JaikaWallet.updateBadges();
    if (window.JaikaLocations) window.JaikaLocations.sync();
    renderCart();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(init, 20));
  else setTimeout(init, 20);
})();
