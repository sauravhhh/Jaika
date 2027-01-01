/* Jaika Wallet — Balance, Top-Up & Transaction Ledger */
(() => {
  const KEY = 'jaika_wallet_v1';

  function defaultState() {
    return {
      balance: 250,
      cashback: 50,
      txns: [
        {
          id: 'TXN' + (Date.now() - 86400000 * 2).toString().slice(-7),
          type: 'credit',
          title: 'Welcome Cashback',
          note: 'Jaika Wallet bonus credit',
          amount: 50,
          at: Date.now() - 86400000 * 2,
          status: 'Completed'
        },
        {
          id: 'TXN' + (Date.now() - 86400000 * 1).toString().slice(-7),
          type: 'credit',
          title: 'Wallet Top-up',
          note: 'Added via UPI',
          amount: 200,
          at: Date.now() - 86400000 * 1,
          status: 'Completed'
        }
      ]
    };
  }

  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (s && typeof s.balance === 'number' && Array.isArray(s.txns)) return s;
    } catch {}
    const fresh = defaultState();
    save(fresh);
    return fresh;
  }

  function save(s) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {}
    updateBadges();
    document.dispatchEvent(new CustomEvent('jaika:walletchange', { detail: s }));
  }

  let state = load();

  function updateBadges() {
    const pill = document.getElementById('hWalletAmt');
    if (pill) pill.textContent = '₹' + Math.round(state.balance);
  }

  function esc(s) {
    return String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  function credit(amount, title, note) {
    const amt = Math.max(0, Math.round(Number(amount) || 0));
    if (!amt) return state;
    state.balance += amt;
    if (/cashback/i.test(title || '')) state.cashback = (state.cashback || 0) + amt;
    state.txns.unshift({
      id: 'TXN' + Date.now().toString().slice(-7),
      type: 'credit',
      title: title || 'Wallet Top-up',
      note: note || 'Instant credit',
      amount: amt,
      at: Date.now(),
      status: 'Completed'
    });
    save(state);
    return state;
  }

  function debit(amount, title, note) {
    const amt = Math.max(0, Math.round(Number(amount) || 0));
    if (!amt || amt > state.balance) return false;
    state.balance -= amt;
    state.txns.unshift({
      id: 'TXN' + Date.now().toString().slice(-7),
      type: 'debit',
      title: title || 'Order Payment',
      note: note || 'Paid via Jaika Wallet',
      amount: amt,
      at: Date.now(),
      status: 'Completed'
    });
    save(state);
    return true;
  }

  function render(container) {
    if (!container) return;
    const I_PLUS = '<svg class="jkSvgIcon" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>';
    const I_DOWN = '<svg class="jkSvgIcon" viewBox="0 0 24 24"><path d="M12 5v14M7 14l5 5 5-5"/></svg>';
    const I_UP = '<svg class="jkSvgIcon" viewBox="0 0 24 24"><path d="M12 19V5M7 10l5-5 5 5"/></svg>';
    const I_BACK = '<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>';

    const presets = [200, 500, 1000, 2000];
    let selectedAmt = 500;

    container.innerHTML = `
      <div class="jkPageHead">
        <button type="button" class="jkBackBtn" data-jk-go="home" aria-label="Back to home">${I_BACK}</button>
        <div>
          <h2>Jaika Wallet</h2>
          <p>Fast one-tap checkout, instant refunds &amp; order cashback</p>
        </div>
      </div>

      <div class="wlHero">
        <div>
          <div class="wlHeroLabel">Available Balance</div>
          <div class="wlBalance">₹${Math.round(state.balance).toLocaleString('en-IN')}</div>
          <div class="wlMetaRow">
            <span>Total cashback earned: ₹${Math.round(state.cashback || 0).toLocaleString('en-IN')}</span>
            <span>·</span>
            <span>Instant refunds enabled</span>
          </div>
        </div>
        <span class="jkBadge" style="background:rgba(255,255,255,.14);color:#fff">Jaika Pay</span>
      </div>

      <div class="jkCard">
        <h3>Add money to Wallet</h3>
        <p class="jkCardSub">Select an amount or enter your own</p>
        <div class="wlTopupChips" id="wlChips">
          ${presets.map(p => `<button type="button" class="wlChip${p === selectedAmt ? ' on' : ''}" data-amt="${p}">+ ₹${p.toLocaleString('en-IN')}</button>`).join('')}
        </div>
        <form id="wlTopupForm" class="wlTopupForm" novalidate>
          <input id="wlAmtInput" type="number" min="10" max="10000" value="${selectedAmt}" inputmode="numeric" aria-label="Top-up amount">
          <button type="submit" class="jkBtnPrimary">${I_PLUS}Add Money</button>
        </form>
        <p id="wlErr" style="color:#b91c1c;font-size:.8rem;font-weight:600;margin-top:8px;display:none"></p>
      </div>

      <div class="jkCard">
        <h3>Transaction history <span class="jkBadge">${state.txns.length}</span></h3>
        <div id="wlLedger">
          ${state.txns.length ? state.txns.map(tx => {
            const isCr = tx.type === 'credit';
            const dt = new Date(tx.at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
            return `<div class="wlTxn">
              <div class="wlTxnIcon ${isCr ? 'cr' : 'dr'}">${isCr ? I_DOWN : I_UP}</div>
              <div class="wlTxnBody">
                <b>${esc(tx.title)}</b>
                <span>${esc(tx.note)} · ${dt} · ${esc(tx.id)}</span>
              </div>
              <div class="wlTxnAmt ${isCr ? 'cr' : 'dr'}">${isCr ? '+' : '−'}₹${tx.amount.toLocaleString('en-IN')}</div>
            </div>`;
          }).join('') : '<p style="color:var(--jk-mut);font-size:.88rem">No transactions yet.</p>'}
        </div>
      </div>
    `;

    container.querySelector('[data-jk-go="home"]').onclick = () => window.JaikaApp && window.JaikaApp.go('home');

    const inp = document.getElementById('wlAmtInput');
    const err = document.getElementById('wlErr');
    container.querySelectorAll('[data-amt]').forEach(btn => {
      btn.onclick = () => {
        selectedAmt = Number(btn.dataset.amt);
        inp.value = selectedAmt;
        err.style.display = 'none';
        container.querySelectorAll('[data-amt]').forEach(x => x.classList.toggle('on', x === btn));
      };
    });
    inp.oninput = () => {
      const v = Number(inp.value);
      err.style.display = 'none';
      container.querySelectorAll('[data-amt]').forEach(x => x.classList.toggle('on', Number(x.dataset.amt) === v));
    };

    document.getElementById('wlTopupForm').onsubmit = e => {
      e.preventDefault();
      const amt = Math.round(Number(inp.value));
      if (!amt || amt < 10 || amt > 10000) {
        err.textContent = 'Enter an amount between ₹10 and ₹10,000.';
        err.style.display = 'block';
        return;
      }
      if (window.JaikaPayment) {
        window.JaikaPayment.open({
          amount: amt,
          title: 'Add money to Jaika Wallet',
          subtitle: 'Instant wallet balance top-up',
          allowWallet: false,
          allowCOD: false,
          onSuccess: res => {
            credit(amt, 'Wallet Top-up', 'Added via ' + res.methodLabel);
            render(container);
            if (window.JaikaToast) window.JaikaToast(`₹${amt} added to Jaika Wallet`);
          }
        });
      } else {
        credit(amt, 'Wallet Top-up', 'Added to wallet');
        render(container);
      }
    };
  }

  window.JaikaWallet = {
    getBalance: () => state.balance,
    getState: () => state,
    credit,
    debit,
    render,
    updateBadges,
    reset: () => {
      state = defaultState();
      save(state);
    }
  };
})();
