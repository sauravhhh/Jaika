/* Jaika Orders — Confirm Order Page & Live Tracking Page (Assam: Bhuragaon, Morigaon, Jagiroad) */
(() => {
  const I = {
    check: '<svg class="jkSvgIcon" style="width:32px;height:32px;stroke-width:2.8" viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>',
    pin: '<svg class="jkSvgIcon" viewBox="0 0 24 24"><path d="M12 21s-6-5.3-6-10a6 6 0 1112 0c0 4.7-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/></svg>',
    card: '<svg class="jkSvgIcon" viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>',
    clock: '<svg class="jkSvgIcon" style="width:15px;height:15px" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    copy: '<svg class="jkSvgIcon" style="width:14px;height:14px" viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>',
    phone: '<svg class="jkSvgIcon" style="width:15px;height:15px" viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6A19.79 19.79 0 012.12 4.18 2 2 0 014.11 2h3a2 2 0 012 1.72c.12.86.32 1.7.59 2.5a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.58-1.16a2 2 0 012.11-.45c.8.27 1.64.47 2.5.59A2 2 0 0122 16.92z"/></svg>',
    bike: '<svg class="jkSvgIcon" style="width:24px;height:24px" viewBox="0 0 24 24"><circle cx="5.5" cy="17.5" r="3"/><circle cx="18.5" cy="17.5" r="3"/><path d="M15 6h3l2 5M5.5 17.5L10 9h5l3.5 8.5M10 9l-2-3"/></svg>',
    chef: '<svg class="jkSvgIcon" style="width:22px;height:22px" viewBox="0 0 24 24"><path d="M6 13.87A4 4 0 017.41 6a5.11 5.11 0 019.18 0A4 4 0 0118 13.87V21H6z"/><line x1="6" y1="17" x2="18" y2="17"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>'
  };

  function esc(s) {
    return String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }
  function inr(n) { return '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN'); }

  function getOrders() {
    try { return JSON.parse(localStorage.getItem('jaika_orders') || '[]'); } catch { return []; }
  }
  function saveOrders(list) {
    try { localStorage.setItem('jaika_orders', JSON.stringify(list)); } catch {}
  }

  function statusIndex(o) {
    if (typeof o.status === 'number') return Math.min(3, Math.max(0, o.status));
    const m = (Date.now() - (o.placedAt || Date.now())) / 60000;
    return m < 0.7 ? 0 : m < 2.2 ? 1 : m < 5.0 ? 2 : 3;
  }

  function getTownLabel(o) {
    const raw = (o.town || o.addr || '').toLowerCase();
    if (raw.includes('bhuragaon')) return 'Bhuragaon, Assam';
    if (raw.includes('jagiroad')) return 'Jagiroad, Assam';
    return 'Morigaon, Assam';
  }

  function getItemRows(o) {
    if (o.itemDetails && Array.isArray(o.itemDetails) && o.itemDetails.length) {
      return o.itemDetails.map(it => `<div class="sumLine"><span>${esc(it.name)} × ${it.qty}</span><b>${inr(it.price * it.qty)}</b></div>`).join('');
    }
    if (o.items && typeof dishById === 'function') {
      return Object.entries(o.items).map(([id, q]) => {
        const d = dishById(id);
        return `<div class="sumLine"><span>${esc(d ? d.name : id)} × ${q}</span><b>${d ? inr(d.price * q) : ''}</b></div>`;
      }).join('');
    }
    return '';
  }

  /* ---------------- Confirm Order Page ---------------- */
  function renderConfirm(container, order) {
    if (!container) return;
    const o = order || getOrders()[0];
    if (!o) {
      container.innerHTML = `<div class="jkCard" style="text-align:center;padding:42px 20px"><h3>No recent order</h3><p class="jkCardSub">Add dishes from a restaurant to place your order.</p><button type="button" class="jkBtnPrimary" style="max-width:220px;margin:10px auto 0" id="cfHomeEmpty">Browse restaurants</button></div>`;
      document.getElementById('cfHomeEmpty').onclick = () => window.JaikaApp && window.JaikaApp.go('home');
      return;
    }

    const eta = (o.route && o.route.eta_min) || o.eta || 26;
    const placed = o.placedAt ? new Date(o.placedAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : 'Just now';

    container.innerHTML = `
      <div class="cfHero">
        <div class="cfCheck">${I.check}</div>
        <h2>Order Confirmed</h2>
        <p>Your food from <b>${esc(o.restaurant_name || 'Jaika Partner Kitchen')}</b> has been received and sent to the kitchen.</p>
        <div class="cfPills">
          <button type="button" class="cfPill cfCopyBtn" id="cfCopyId" aria-label="Copy Order ID">
            ${esc(o.id)} ${I.copy}
          </button>
          <span class="cfPill">${I.clock}Est. ${eta}–${eta + 6} mins</span>
          <span class="cfPill">${o.paid ? 'Paid' : 'Pay on Delivery'}</span>
        </div>
      </div>

      <div class="cfGrid">
        <div class="jkCard">
          <h3>Delivery Address</h3>
          <div class="jkAddrBox">
            <div class="jkAddrIcon">${I.pin}</div>
            <div class="jkAddrBody">
              <div class="jkAddrTop">
                <b>${esc(o.addrTag || 'Delivery')}</b>
                <span class="jkBadge">${esc(o.town || 'Morigaon')}</span>
              </div>
              <div class="jkAddrText">${esc(o.addr || getTownLabel(o))}</div>
              <div class="jkAddrMeta">
                ${o.name ? `<span>${esc(o.name)}</span>` : ''}
                ${o.phone ? `<span>${esc(o.phone)}</span>` : ''}
              </div>
            </div>
          </div>
          ${o.instructions ? `<p style="margin:10px 2px 0;font-size:.81rem;color:var(--jk-mut)"><b>Note:</b> ${esc(o.instructions)}</p>` : ''}
        </div>

        <div class="jkCard">
          <h3>Payment Summary</h3>
          <div class="jkPayRow" style="margin-bottom:10px">
            <div class="left">
              <div class="payMethodIcon" style="background:${o.paid ? '#eef8f2' : '#fef3c7'};color:${o.paid ? '#0a7a45' : '#92400e'}">${I.card}</div>
              <div>
                <b>${esc(o.pay || 'UPI')}</b>
                <span>${o.txnId ? 'Ref: ' + esc(o.txnId) : placed}</span>
              </div>
            </div>
            <span class="jkBadge ${o.paid ? 'green' : ''}">${o.paid ? 'PAID' : 'DUE'}</span>
          </div>
          ${o.walletUsed > 0 ? `<div class="sumLine" style="color:var(--jk-green)"><span>Paid via Jaika Wallet</span><b>−${inr(o.walletUsed)}</b></div>` : ''}
          ${o.disc > 0 ? `<div class="sumLine" style="color:var(--jk-green)"><span>Coupon Savings</span><b>−${inr(o.disc)}</b></div>` : ''}
          <div class="sumLine total"><span>Order Total</span><b>${inr(o.total)}</b></div>
        </div>
      </div>

      <div class="jkCard">
        <h3>Order Items <span class="jkBadge">${placed}</span></h3>
        ${getItemRows(o)}
        <div class="sumLine"><span>Delivery Fee</span><b>${o.del ? inr(o.del) : '<span style="color:var(--jk-green)">FREE</span>'}</b></div>
        <div class="sumLine total"><span>Total Amount</span><b>${inr(o.total)}</b></div>
      </div>

      <div class="cfActions">
        <button type="button" class="jkBtnPrimary" id="cfTrackBtn">Track Order Live</button>
        <button type="button" class="jkBtnSecondary" id="cfHomeBtn">Back to Restaurants</button>
      </div>
    `;

    document.getElementById('cfCopyId').onclick = () => {
      navigator.clipboard?.writeText(o.id).catch(() => {});
      if (window.JaikaToast) window.JaikaToast(`Copied Order ID ${o.id}`);
    };
    document.getElementById('cfTrackBtn').onclick = () => {
      if (window.JaikaApp) window.JaikaApp.go('orders', { order: o });
    };
    document.getElementById('cfHomeBtn').onclick = () => {
      if (window.JaikaApp) window.JaikaApp.go('home');
    };
  }

  /* ---------------- Upgraded Live Tracking Page ---------------- */
  let trackTimer = null;
  let activeTrackId = null;

  function renderTracking(container, targetOrder) {
    if (!container) return;
    const orders = getOrders();
    const o = targetOrder || (activeTrackId && orders.find(x => x.id === activeTrackId)) || orders[0] || null;
    if (o) activeTrackId = o.id;

    const recentHTML = orders.length
      ? `<div class="jkRecentOrders" role="tablist" aria-label="Recent orders">
          ${orders.slice(0, 6).map(x => `<button type="button" class="jkOrderChip${o && x.id === o.id ? ' on' : ''}" data-pick-ord="${esc(x.id)}">
            <b>${esc(x.id)} · ${inr(x.total)}</b>
            <span>${esc(x.restaurant_name || 'Jaika order')}</span>
          </button>`).join('')}
        </div>`
      : '';

    const headHTML = `
      <div class="jkPageHead">
        <button type="button" class="jkBackBtn" id="trkBackHome" aria-label="Back to home">${I.back}</button>
        <div>
          <h2>Track Order</h2>
          <p>Live status, delivery route &amp; partner updates</p>
        </div>
      </div>
      <div class="jkCard" style="padding:14px 16px">
        <form id="jkTrackLookup" style="display:flex;gap:10px;align-items:center">
          <div class="jkField" style="flex:1">
            <input id="jkTrackInput" placeholder="Enter Order ID (e.g. JK123456)" value="${esc(o ? o.id : '')}" aria-label="Order ID">
          </div>
          <button type="submit" class="jkBtnPrimary" style="width:auto;min-height:44px;padding:0 20px;background:#14161a">Track</button>
        </form>
        <p id="jkTrackErr" style="display:none;color:#b91c1c;font-size:.8rem;font-weight:600;margin-top:8px">Order not found. Check your order ID and try again.</p>
      </div>
      ${recentHTML}
      <div id="jkTrackStage"></div>
    `;

    container.innerHTML = headHTML;
    document.getElementById('trkBackHome').onclick = () => window.JaikaApp && window.JaikaApp.go('home');

    container.querySelectorAll('[data-pick-ord]').forEach(btn => {
      btn.onclick = () => {
        const found = orders.find(x => x.id === btn.dataset.pickOrd);
        if (found) renderTracking(container, found);
      };
    });

    document.getElementById('jkTrackLookup').onsubmit = async e => {
      e.preventDefault();
      const id = document.getElementById('jkTrackInput').value.trim().toUpperCase();
      let found = getOrders().find(x => x.id === id) || null;
      if (!found && typeof API !== 'undefined') {
        try {
          const r = await fetch(API + '/orders/' + encodeURIComponent(id));
          if (r.ok) found = await r.json();
        } catch {}
      }
      const err = document.getElementById('jkTrackErr');
      if (!found) {
        err.style.display = 'block';
        document.getElementById('jkTrackStage').innerHTML = '';
        return;
      }
      err.style.display = 'none';
      renderTracking(container, found);
    };

    const stage = document.getElementById('jkTrackStage');
    if (!o) {
      stage.innerHTML = `<div class="jkCard" style="text-align:center;padding:38px 20px">
        <div style="width:52px;height:52px;margin:0 auto 12px;border-radius:50%;background:var(--jk-bg);display:grid;place-items:center;color:var(--jk-mut)">${I.bike}</div>
        <h4 style="justify-content:center;margin-bottom:4px">No active orders</h4>
        <p style="font-size:.88rem;color:var(--jk-mut);margin:0 0 14px">Place an order to track your delivery live across Bhuragaon, Morigaon &amp; Jagiroad.</p>
        <button type="button" class="jkBtnPrimary" style="max-width:210px" id="trkBrowse">Browse Restaurants</button>
      </div>`;
      document.getElementById('trkBrowse').onclick = () => window.JaikaApp && window.JaikaApp.go('home');
      return;
    }

    const steps = ['Order confirmed', 'Preparing in kitchen', 'Out for delivery', 'Delivered'];
    const heads = ['Order is confirmed', 'Preparing your order', 'Rider is on the way', 'Delivered'];
    const subs = ['Restaurant received your order', 'Freshly cooking your dishes', 'Headed to your delivery address', 'Hope you enjoy your meal'];
    const idx = statusIndex(o);
    const prog = [14, 42, 76, 100][idx];
    const etaBase = (o.route && o.route.eta_min) || o.eta || 26;
    const eta = [etaBase, Math.max(8, Math.ceil(etaBase * 0.7)), Math.max(4, Math.ceil(etaBase * 0.4)), 0][idx];

    const townLoc = getTownLabel(o);
    const originArea = (o.route && o.route.from_area) || o.fromArea || townLoc.split(',')[0];
    const originCell = window.JaikaLocations && Array.isArray(window.JaikaLocations.ALL_CELLS)
      ? window.JaikaLocations.ALL_CELLS.find(c => c.area === originArea || c.townName === originArea)
      : null;
    const origin = originCell
      ? `${originArea}, ${originCell.townName}, Assam`
      : `${originArea}, ${townLoc.includes('Assam') ? townLoc : 'Morigaon, Assam'}`;
    const dest = o.addr || townLoc;
    const gmapEmbed = `https://maps.google.com/maps?saddr=${encodeURIComponent(origin)}&daddr=${encodeURIComponent(dest)}&output=embed`;
    const gmapOpen = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(dest)}&travelmode=driving`;

    let tip = 0;
    try { tip = Number(localStorage.getItem('jaika_tip_' + o.id)) || 0; } catch {}
    let instr = o.instructions || '';
    try { const sv = localStorage.getItem('jaika_instr_' + o.id); if (sv != null) instr = sv; } catch {}

    const g = o.delivery_guy || (idx >= 2 ? { name: 'Bikram Das', vehicle: 'AS-21 · Bike', rating: 4.9, phone: '9864012345' } : null);
    const placed = o.placedAt ? new Date(o.placedAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '';

    stage.innerHTML = `
      <div class="trackHero" style="background:linear-gradient(135deg,#111827,#0b5c34)!important;border-radius:18px;padding:22px;color:#fff;margin-bottom:14px">
        <div class="thTop" style="display:flex;justify-content:space-between;align-items:center;font-size:.86rem;opacity:.92">
          <span>${heads[idx]}</span>
          <span class="thId" style="background:rgba(255,255,255,.15);padding:3px 10px;border-radius:99px;font-weight:700">${esc(o.id)}</span>
        </div>
        <div class="thBig" style="font-size:clamp(1.5rem,5vw,2rem);font-weight:800;margin:8px 0 3px">${idx >= 3 ? 'Order Delivered' : 'Arriving in ' + eta + ' mins'}</div>
        <div class="thSub" style="font-size:.9rem;opacity:.88">${subs[idx]}</div>
        <div class="segBar" style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:16px">
          ${steps.map((_, i) => `<span style="height:5px;border-radius:99px;background:${i <= idx ? '#4ade80' : 'rgba(255,255,255,.22)'}"></span>`).join('')}
        </div>
      </div>

      <div class="jkCard" style="padding:12px">
        <div class="mapArea" style="height:230px;border-radius:12px;overflow:hidden;position:relative;background:#eef2f3">
          <iframe class="gmapFrame" title="Delivery route map" src="${esc(gmapEmbed)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" style="width:100%;height:100%;border:0"></iframe>
        </div>
        <div class="routeBar" style="margin:12px 4px 6px"><div class="routeFill" style="width:${prog}%;background:var(--jk-green)"></div></div>
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:4px 2px 0">
          <span class="jkBadge green">${steps[idx]}</span>
          <div style="display:flex;gap:8px;align-items:center">
            <a href="${esc(gmapOpen)}" target="_blank" rel="noopener" class="jkBtnSecondary" style="min-height:34px;font-size:.78rem;padding:0 12px">Open in Maps ↗</a>
            <button type="button" class="jkBtnSecondary" id="jkTrkRefresh" style="min-height:34px;font-size:.78rem;padding:0 12px">Refresh</button>
          </div>
        </div>
      </div>

      <div class="jkCard">
        <div style="display:flex;gap:13px;align-items:center">
          <div style="width:46px;height:46px;border-radius:50%;background:${idx >= 2 ? 'var(--jk-green-soft)' : '#f3f4f6'};color:${idx >= 2 ? 'var(--jk-green)' : '#111827'};display:grid;place-items:center;flex-shrink:0">
            ${idx >= 2 ? I.bike : I.chef}
          </div>
          <div style="flex:1;min-width:0">
            <b style="display:block;font-size:.95rem">${idx >= 2 && g ? esc(g.name) : 'Assigning delivery partner'}</b>
            <span style="font-size:.82rem;color:var(--jk-mut)">${idx >= 2 && g ? `${esc(g.vehicle)} · ${g.rating} rating` : 'Will be assigned as soon as food is packed'}</span>
          </div>
          ${idx >= 2 && g && g.phone ? `<a href="tel:${esc(g.phone)}" class="jkBtnSecondary" style="min-height:36px;padding:0 12px;font-size:.8rem">${I.phone}Call</a>` : ''}
        </div>
        ${idx >= 2 ? `<div style="border-top:1px solid #f0f2f5;margin-top:14px;padding-top:12px">
          <span style="font-size:.8rem;font-weight:700;color:var(--jk-ink-2);display:block;margin-bottom:8px">Add a tip for your delivery partner</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            ${[20, 30, 50, 0].map(n => `<button type="button" class="jkChipBtn${tip === n ? ' on' : ''}" data-jk-tip="${n}">${n ? '₹' + n : 'No tip'}</button>`).join('')}
          </div>
        </div>` : ''}
      </div>

      <div class="jkCard">
        <h3>Delivery Address</h3>
        <div class="jkAddrBox">
          <div class="jkAddrIcon">${I.pin}</div>
          <div class="jkAddrBody">
            <div class="jkAddrTop"><b>${esc(o.addrTag || 'Delivery')}</b><span class="jkBadge">${esc(o.town || 'Morigaon')}</span></div>
            <div class="jkAddrText">${esc(dest)}</div>
            <div class="jkAddrMeta">${o.name ? `<span>${esc(o.name)}</span>` : ''}${o.phone ? `<span>${esc(o.phone)}</span>` : ''}</div>
          </div>
        </div>
        <div class="jkField" style="margin-top:12px">
          <label for="jkTrkInstr">Delivery instructions</label>
          <div style="display:flex;gap:8px">
            <input id="jkTrkInstr" placeholder="e.g. Call on arrival, near gate" value="${esc(instr)}">
            <button type="button" class="jkBtnSecondary" id="jkSaveInstr">Save</button>
          </div>
        </div>
      </div>

      <div class="jkCard">
        <h3>Order progress</h3>
        <div class="steps" style="margin:0">
          ${steps.map((st, i) => `<div class="step${i <= idx ? ' done' : ''}" style="padding:8px 0">
            <span class="dot">${i <= idx ? '✓' : i + 1}</span>
            <div><b>${st}</b>${i === idx && idx < 3 ? '<div style="color:var(--jk-mut);font-size:.82rem">In progress…</div>' : ''}</div>
          </div>`).join('')}
        </div>
      </div>

      <div class="jkCard">
        <h3>Order Summary <span class="jkBadge ${o.paid ? 'green' : ''}">${o.paid ? 'PAID' : esc(o.pay || 'COD')}</span></h3>
        ${getItemRows(o)}
        <div class="sumLine total"><span>Total · ${esc(o.pay || 'Cash on Delivery')}</span><b>${inr(o.total)}</b></div>
        ${placed ? `<p style="font-size:.78rem;color:var(--jk-mut);margin-top:8px">Placed ${placed} · ${esc(o.id)}${o.txnId ? ' · Ref ' + esc(o.txnId) : ''}</p>` : ''}
      </div>

      ${idx >= 3 ? `<div class="jkCard">
        <h3>Rate your order</h3>
        <div class="stars" id="jkStars">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-jk-star="${n}" class="${(o.stars || 0) >= n ? 'on' : ''}" aria-label="Rate ${n} star">★</button>`).join('')}</div>
        <p id="jkRateMsg" style="font-size:.84rem;color:var(--jk-mut)">${o.stars ? 'Thanks! You rated ' + o.stars + ' ★' : 'Tap a star to rate your meal.'}</p>
      </div>` : ''}
    `;

    document.getElementById('jkTrkRefresh').onclick = async () => {
      if (typeof API !== 'undefined') {
        try {
          const r = await fetch(API + '/orders/' + encodeURIComponent(o.id));
          if (r.ok) {
            const fresh = await r.json();
            renderTracking(container, fresh);
            return;
          }
        } catch {}
      }
      renderTracking(container, o);
      if (window.JaikaToast) window.JaikaToast('Status refreshed');
    };

    stage.querySelectorAll('[data-jk-tip]').forEach(b => {
      b.onclick = () => {
        const n = Number(b.dataset.jkTip);
        try { n ? localStorage.setItem('jaika_tip_' + o.id, String(n)) : localStorage.removeItem('jaika_tip_' + o.id); } catch {}
        stage.querySelectorAll('[data-jk-tip]').forEach(x => x.classList.toggle('on', x === b));
        if (window.JaikaToast) window.JaikaToast(n ? `₹${n} tip added` : 'Tip removed');
      };
    });

    document.getElementById('jkSaveInstr').onclick = () => {
      const v = document.getElementById('jkTrkInstr').value.trim();
      try { v ? localStorage.setItem('jaika_instr_' + o.id, v) : localStorage.removeItem('jaika_instr_' + o.id); } catch {}
      if (window.JaikaToast) window.JaikaToast('Instructions saved');
    };

    stage.querySelectorAll('[data-jk-star]').forEach(b => {
      b.onclick = async () => {
        const stars = Number(b.dataset.jkStar);
        o.stars = stars;
        const list = getOrders().map(x => x.id === o.id ? { ...x, stars } : x);
        saveOrders(list);
        stage.querySelectorAll('[data-jk-star]').forEach(x => x.classList.toggle('on', Number(x.dataset.jkStar) <= stars));
        document.getElementById('jkRateMsg').textContent = `Thanks! You rated ${stars} ★`;
        if (typeof API !== 'undefined') {
          try { await fetch(API + '/orders/' + o.id + '/rate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ stars }) }); } catch {}
        }
      };
    });

    if (idx < 3) {
      clearInterval(trackTimer);
      trackTimer = setInterval(async () => {
        if (document.body.dataset.view !== 'orders') return;
        const freshList = getOrders();
        const cur = freshList.find(x => x.id === o.id);
        if (cur && statusIndex(cur) !== idx) renderTracking(container, cur);
      }, 15000);
    }
  }

  window.JaikaOrders = {
    getOrders,
    saveOrders,
    renderConfirm,
    renderTracking
  };
})();
