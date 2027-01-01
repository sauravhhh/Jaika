/* Jaika Settings — Profile, Preferences, Default Payment & Account */
(() => {
  const KEY = 'jaika_settings_v1';

  const DEFAULTS = {
    name: '',
    phone: '',
    email: '',
    orderUpdates: true,
    whatsappAlerts: true,
    emailReceipts: false,
    pureVegDefault: false,
    autoWallet: true,
    defaultPay: 'upi'
  };

  function load() {
    try { return Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { return { ...DEFAULTS }; }
  }
  function save(s) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {}
    document.dispatchEvent(new CustomEvent('jaika:settingschange', { detail: s }));
  }

  let settings = load();

  function esc(s) {
    return String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  function render(container) {
    if (!container) return;
    const authObj = (() => {
      try { return JSON.parse(localStorage.getItem('jaika_auth') || 'null'); } catch { return null; }
    })();
    const u = authObj && authObj.user;
    const nameVal = settings.name || (u && u.name) || '';
    const phoneVal = settings.phone || (u && u.phone) || '';
    const emailVal = settings.email || (u && u.email) || '';
    const locState = window.JaikaLocations ? window.JaikaLocations.getState() : null;
    const addrCount = locState ? locState.addresses.length : 0;

    const I_BACK = '<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>';

    container.innerHTML = `
      <div class="jkPageHead">
        <button type="button" class="jkBackBtn" data-jk-go="home" aria-label="Back to home">${I_BACK}</button>
        <div>
          <h2>Settings</h2>
          <p>Account profile, delivery defaults &amp; notifications</p>
        </div>
      </div>

      <div class="jkCard">
        <h3>Profile</h3>
        <form id="stProfileForm" class="addrFormGrid" novalidate>
          <div class="addrFormTwo">
            <div class="jkField">
              <label for="stName">Full Name</label>
              <input id="stName" placeholder="Your full name" value="${esc(nameVal)}">
            </div>
            <div class="jkField">
              <label for="stPhone">Mobile Number</label>
              <input id="stPhone" inputmode="numeric" maxlength="10" placeholder="10-digit mobile" value="${esc(phoneVal)}">
            </div>
          </div>
          <div class="jkField">
            <label for="stEmail">Email Address</label>
            <input id="stEmail" type="email" placeholder="you@example.com" value="${esc(emailVal)}">
          </div>
          <div style="display:flex;gap:10px;align-items:center;margin-top:2px">
            <button type="submit" class="jkBtnPrimary" style="width:auto;min-height:42px;padding:0 22px">Save Profile</button>
            <button type="button" class="jkBtnSecondary" id="stAccountBtn">${u ? 'Manage Account' : 'Sign in'}</button>
          </div>
        </form>
      </div>

      <div class="jkCard">
        <h3>Delivery &amp; Addresses</h3>
        <div class="stRow">
          <div>
            <b>Saved Addresses</b>
            <small>${addrCount ? `${addrCount} saved address${addrCount > 1 ? 'es' : ''} in Assam` : 'Add Home or Work for one-tap checkout'}</small>
          </div>
          <button type="button" class="jkBtnSecondary" id="stManageAddr">Manage</button>
        </div>
        <div class="stRow">
          <div>
            <b>Pure Veg mode by default</b>
            <small>Show only vegetarian kitchens when opening Jaika</small>
          </div>
          <label class="jkSwitch">
            <input type="checkbox" data-st-bool="pureVegDefault"${settings.pureVegDefault ? ' checked' : ''}>
            <span class="jkSwitchTrack"></span>
          </label>
        </div>
      </div>

      <div class="jkCard">
        <h3>Payments &amp; Wallet</h3>
        <div class="stRow">
          <div>
            <b>Auto-apply Jaika Wallet</b>
            <small>Automatically use wallet balance during checkout</small>
          </div>
          <label class="jkSwitch">
            <input type="checkbox" data-st-bool="autoWallet"${settings.autoWallet ? ' checked' : ''}>
            <span class="jkSwitchTrack"></span>
          </label>
        </div>
        <div class="stRow" style="flex-wrap:wrap">
          <div>
            <b>Preferred Payment Method</b>
            <small>Pre-selected option when opening Payment</small>
          </div>
          <select id="stDefaultPay" style="border:1.5px solid #dcdfe6;border-radius:10px;padding:8px 12px;font:inherit;font-size:.86rem;font-weight:650">
            <option value="upi"${settings.defaultPay === 'upi' ? ' selected' : ''}>UPI</option>
            <option value="wallet"${settings.defaultPay === 'wallet' ? ' selected' : ''}>Jaika Wallet</option>
            <option value="card"${settings.defaultPay === 'card' ? ' selected' : ''}>Credit / Debit Card</option>
            <option value="cod"${settings.defaultPay === 'cod' ? ' selected' : ''}>Cash on Delivery</option>
          </select>
        </div>
        <div class="stRow">
          <div>
            <b>Jaika Wallet Balance</b>
            <small>View transactions or add money</small>
          </div>
          <button type="button" class="jkBtnSecondary" id="stOpenWallet">Open Wallet</button>
        </div>
      </div>

      <div class="jkCard">
        <h3>Notifications</h3>
        <div class="stRow">
          <div><b>Order status updates</b><small>Kitchen confirmation, dispatch &amp; arrival</small></div>
          <label class="jkSwitch"><input type="checkbox" data-st-bool="orderUpdates"${settings.orderUpdates ? ' checked' : ''}><span class="jkSwitchTrack"></span></label>
        </div>
        <div class="stRow">
          <div><b>WhatsApp &amp; SMS alerts</b><small>Delivery partner updates on your mobile</small></div>
          <label class="jkSwitch"><input type="checkbox" data-st-bool="whatsappAlerts"${settings.whatsappAlerts ? ' checked' : ''}><span class="jkSwitchTrack"></span></label>
        </div>
        <div class="stRow">
          <div><b>Email receipts</b><small>Send itemized bills after delivery</small></div>
          <label class="jkSwitch"><input type="checkbox" data-st-bool="emailReceipts"${settings.emailReceipts ? ' checked' : ''}><span class="jkSwitchTrack"></span></label>
        </div>
      </div>

      <div class="jkCard">
        <h3>Support &amp; Data</h3>
        <div class="stRow">
          <div><b>Customer Support</b><small>mail@sauravhhh.com · Assam</small></div>
          <a href="mailto:mail@sauravhhh.com?subject=Jaika%20Support" class="jkBtnSecondary">Email</a>
        </div>
        <div class="stRow">
          <div><b>Reset local data</b><small>Clears saved cart, addresses, and preferences on this browser</small></div>
          <button type="button" class="jkBtnSecondary" id="stResetData" style="color:#b91c1c;border-color:#fecaca">Reset</button>
        </div>
      </div>
    `;

    container.querySelector('[data-jk-go="home"]').onclick = () => window.JaikaApp && window.JaikaApp.go('home');
    document.getElementById('stManageAddr').onclick = () => window.JaikaLocations && window.JaikaLocations.open();
    document.getElementById('stOpenWallet').onclick = () => window.JaikaApp && window.JaikaApp.go('wallet');
    document.getElementById('stAccountBtn').onclick = () => document.getElementById('authBtn')?.click();

    document.getElementById('stProfileForm').onsubmit = e => {
      e.preventDefault();
      const name = document.getElementById('stName').value.trim();
      const phone = document.getElementById('stPhone').value.trim();
      const email = document.getElementById('stEmail').value.trim();
      if (phone && !/^[6-9]\d{9}$/.test(phone)) {
        if (window.JaikaToast) window.JaikaToast('Enter a valid 10-digit mobile number');
        return;
      }
      settings.name = name;
      settings.phone = phone;
      settings.email = email;
      save(settings);
      if (document.getElementById('cname') && name) document.getElementById('cname').value = name;
      if (document.getElementById('cphone') && phone) document.getElementById('cphone').value = phone;
      if (window.JaikaToast) window.JaikaToast('Profile saved');
    };

    container.querySelectorAll('[data-st-bool]').forEach(chk => {
      chk.onchange = () => {
        settings[chk.dataset.stBool] = chk.checked;
        save(settings);
        if (window.JaikaToast) window.JaikaToast('Preference updated');
      };
    });

    document.getElementById('stDefaultPay').onchange = e => {
      settings.defaultPay = e.target.value;
      save(settings);
      if (window.JaikaToast) window.JaikaToast('Default payment updated');
    };

    document.getElementById('stResetData').onclick = () => {
      if (!confirm('Reset saved cart, addresses, and preferences on this browser?')) return;
      ['jaika_cart', 'jaika_orders', 'jaika_addresses_v1', 'jaika_active_loc_v1', 'jaika_settings_v1', 'jaika_wallet_v1'].forEach(k => {
        try { localStorage.removeItem(k); } catch {}
      });
      settings = { ...DEFAULTS };
      if (window.JaikaWallet) window.JaikaWallet.reset();
      if (window.JaikaLocations) window.JaikaLocations.clearAll();
      if (window.JaikaToast) window.JaikaToast('Local data reset');
      render(container);
    };
  }

  window.JaikaSettings = {
    get: () => settings,
    save,
    render
  };
})();
