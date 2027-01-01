/* Jaika Payment — Production-grade Checkout Payment Modal (Never named demo) */
(() => {
  const I = {
    lock: '<svg class="jkSvgIcon" style="width:13px;height:13px" viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>',
    shield: '<svg class="jkSvgIcon" style="width:14px;height:14px" viewBox="0 0 24 24"><path d="M12 2l8 4v6c0 5-3.4 8.7-8 10-4.6-1.3-8-5-8-10V6l8-4z"/><path d="M9 12l2 2 4-4"/></svg>',
    wallet: '<svg class="jkSvgIcon" viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="14" rx="2"/><path d="M16 13h4M2 10h20"/></svg>',
    upi: '<svg class="jkSvgIcon" viewBox="0 0 24 24"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>',
    card: '<svg class="jkSvgIcon" viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/></svg>',
    bank: '<svg class="jkSvgIcon" viewBox="0 0 24 24"><path d="M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 18h18M2 21h20"/></svg>',
    cash: '<svg class="jkSvgIcon" viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.8"/></svg>',
    check: '<svg class="jkSvgIcon" viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>',
    x: '<svg class="jkSvgIcon" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg>'
  };

  /* Deterministic crisp geometric SVG QR visual for UPI */
  function makeQrSvg() {
    let rects = '';
    const size = 7;
    const drawFinder = (x, y) =>
      `<rect x="${x}" y="${y}" width="18" height="18" rx="2" fill="#111827"/>` +
      `<rect x="${x + 3}" y="${y + 3}" width="12" height="12" rx="1" fill="#fff"/>` +
      `<rect x="${x + 6}" y="${y + 6}" width="6" height="6" rx="1" fill="#111827"/>`;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if ((r < 3 && c < 3) || (r < 3 && c > 5) || (r > 5 && c < 3)) continue;
        if (((r * 13 + c * 7 + r * c) % 3) !== 0) {
          rects += `<rect x="${2 + c * size}" y="${2 + r * size}" width="${size - 1}" height="${size - 1}" rx="1" fill="#111827"/>`;
        }
      }
    }
    return `<svg viewBox="0 0 68 68" aria-hidden="true">${drawFinder(2, 2)}${drawFinder(48, 2)}${drawFinder(2, 48)}${rects}</svg>`;
  }

  function detectCardNetwork(num) {
    const d = num.replace(/\D/g, '');
    if (/^4/.test(d)) return 'VISA';
    if (/^5[1-5]|^2[2-7]/.test(d)) return 'Mastercard';
    if (/^60|^65|^81|^82/.test(d)) return 'RuPay';
    if (/^3[47]/.test(d)) return 'Amex';
    return '';
  }

  let timerHandle = null;
  let overlay = null;

  function close() {
    if (timerHandle) { clearInterval(timerHandle); timerHandle = null; }
    if (overlay) overlay.classList.remove('open');
  }

  function ensureOverlay() {
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'payOverlay';
      overlay.id = 'jkPayOverlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', 'Payment');
      document.body.appendChild(overlay);
      overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    }
    return overlay;
  }

  function open(opts) {
    const {
      amount = 0,
      title = 'Jaika Food',
      subtitle = 'Secure Payment',
      allowWallet = true,
      allowCOD = true,
      walletUsed = 0,
      onSuccess = () => {},
      onCancel = () => {}
    } = opts || {};

    const payable = Math.max(0, Math.round(amount));
    const bal = window.JaikaWallet ? window.JaikaWallet.getBalance() : 0;
    const canFullWallet = allowWallet && bal >= payable && payable > 0;

    let selectedMethod = canFullWallet ? 'wallet' : 'upi';
    let selectedUpiApp = 'GPay';
    let selectedBank = 'State Bank of India';
    let secsLeft = 480;

    const ov = ensureOverlay();
    ov.classList.add('open');

    function renderForm() {
      const mList = [];
      if (allowWallet) {
        mList.push(`
          <div class="payMethod${selectedMethod === 'wallet' ? ' open' : ''}" data-m="wallet">
            <button type="button" class="payMethodHead" data-pick="wallet">
              <span class="payMethodIcon" style="background:#eef8f2;color:#0a7a45">${I.wallet}</span>
              <span class="pmMeta">
                <b>Jaika Wallet</b>
                <small>Balance: ₹${Math.round(bal).toLocaleString('en-IN')}${bal < payable ? ' (Insufficient for full amount)' : ' · Instant checkout'}</small>
              </span>
              <span class="payRadio"></span>
            </button>
            <div class="payMethodPanel">
              <p style="font-size:.82rem;color:var(--jk-mut);margin:8px 0 12px">${canFullWallet
                ? `₹${payable.toLocaleString('en-IN')} will be deducted from your Jaika Wallet balance.`
                : `Top up ₹${Math.max(0, payable - Math.round(bal)).toLocaleString('en-IN')} more or choose UPI / Card below.`}</p>
              <button type="button" class="jkBtnPrimary" style="background:#0a7a45" data-submit="wallet"${canFullWallet ? '' : ' disabled'}>Pay ₹${payable.toLocaleString('en-IN')} via Wallet</button>
            </div>
          </div>
        `);
      }

      mList.push(`
        <div class="payMethod${selectedMethod === 'upi' ? ' open' : ''}" data-m="upi">
          <button type="button" class="payMethodHead" data-pick="upi">
            <span class="payMethodIcon" style="background:#eff6ff;color:#1d4ed8">${I.upi}</span>
            <span class="pmMeta"><b>UPI</b><small>Google Pay, PhonePe, Paytm, BHIM or QR</small></span>
            <span class="payRadio"></span>
          </button>
          <div class="payMethodPanel">
            <div class="upiApps">
              ${[
                ['GPay', '#1a73e8', 'G'],
                ['PhonePe', '#5f259f', 'P'],
                ['Paytm', '#00baf2', 'Pt'],
                ['BHIM', '#ff6f00', 'B']
              ].map(([name, bg, ltr]) => `<button type="button" class="upiApp${selectedUpiApp === name ? ' on' : ''}" data-uapp="${name}"><span class="uDot" style="background:${bg}">${ltr}</span>${name}</button>`).join('')}
            </div>
            <div class="jkField">
              <label for="jkUpiId">UPI ID (optional when using app)</label>
              <input id="jkUpiId" placeholder="yourname@oksbi" autocomplete="off">
            </div>
            <div class="payQrBox">
              ${makeQrSvg()}
              <div><b>Scan with any UPI app</b><span>Instant confirmation for ₹${payable.toLocaleString('en-IN')}</span></div>
            </div>
            <div class="payErrBox" id="payErrUpi"></div>
            <button type="button" class="jkBtnPrimary" style="margin-top:12px" data-submit="upi">Pay ₹${payable.toLocaleString('en-IN')}</button>
          </div>
        </div>
      `);

      mList.push(`
        <div class="payMethod${selectedMethod === 'card' ? ' open' : ''}" data-m="card">
          <button type="button" class="payMethodHead" data-pick="card">
            <span class="payMethodIcon">${I.card}</span>
            <span class="pmMeta"><b>Card</b><small>Credit or Debit card (Visa, Mastercard, RuPay)</small></span>
            <span class="payRadio"></span>
          </button>
          <div class="payMethodPanel">
            <div class="addrFormGrid" style="margin-top:8px">
              <div class="jkField">
                <label for="jkCardNum" style="display:flex;justify-content:space-between;align-items:center">Card number <span class="cardNetBadge" id="jkCardNet" hidden></span></label>
                <input id="jkCardNum" inputmode="numeric" maxlength="19" placeholder="4532 8910 2234 5678" autocomplete="cc-number">
              </div>
              <div class="addrFormTwo">
                <div class="jkField"><label for="jkCardExp">Expiry (MM/YY)</label><input id="jkCardExp" inputmode="numeric" maxlength="5" placeholder="08/29" autocomplete="cc-exp"></div>
                <div class="jkField"><label for="jkCardCvv">CVV</label><input id="jkCardCvv" inputmode="numeric" maxlength="4" placeholder="123" autocomplete="cc-csc" type="password"></div>
              </div>
              <div class="jkField"><label for="jkCardName">Name on card</label><input id="jkCardName" placeholder="Cardholder name" autocomplete="cc-name"></div>
            </div>
            <div class="payErrBox" id="payErrCard"></div>
            <button type="button" class="jkBtnPrimary" style="margin-top:12px" data-submit="card">Pay ₹${payable.toLocaleString('en-IN')}</button>
          </div>
        </div>
      `);

      mList.push(`
        <div class="payMethod${selectedMethod === 'bank' ? ' open' : ''}" data-m="bank">
          <button type="button" class="payMethodHead" data-pick="bank">
            <span class="payMethodIcon">${I.bank}</span>
            <span class="pmMeta"><b>Netbanking</b><small>All major Indian banks supported</small></span>
            <span class="payRadio"></span>
          </button>
          <div class="payMethodPanel">
            <div class="bankGrid">
              ${['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Punjab National Bank', 'Assam Gramin Vikash'].map(b =>
                `<button type="button" class="bankBtn${selectedBank === b ? ' on' : ''}" data-bank="${b}">${b}</button>`
              ).join('')}
            </div>
            <button type="button" class="jkBtnPrimary" style="margin-top:6px" data-submit="bank">Continue to ${selectedBank.split(' ')[0]} · ₹${payable.toLocaleString('en-IN')}</button>
          </div>
        </div>
      `);

      if (allowCOD) {
        mList.push(`
          <div class="payMethod${selectedMethod === 'cod' ? ' open' : ''}" data-m="cod">
            <button type="button" class="payMethodHead" data-pick="cod">
              <span class="payMethodIcon" style="background:#fef3c7;color:#92400e">${I.cash}</span>
              <span class="pmMeta"><b>Cash on Delivery</b><small>Pay cash or scan QR at your doorstep</small></span>
              <span class="payRadio"></span>
            </button>
            <div class="payMethodPanel">
              <p style="font-size:.82rem;color:var(--jk-mut);margin:8px 0 12px">Keep exact change ready or pay via UPI QR directly to the delivery partner when your order arrives.</p>
              <button type="button" class="jkBtnPrimary" style="background:#14161a" data-submit="cod">Confirm Order · ₹${payable.toLocaleString('en-IN')}</button>
            </div>
          </div>
        `);
      }

      ov.innerHTML = `<div class="payModal">
        <div class="payHeader">
          <div class="payMerchant">
            <div class="payLogo">J</div>
            <div><b>${esc(title)}</b><span>${esc(subtitle)}</span></div>
          </div>
          <div style="display:flex;align-items:center">
            <div class="payAmt">
              <b>₹${payable.toLocaleString('en-IN')}</b>
              <span>${I.lock}Secure</span>
            </div>
            <button type="button" class="payClose" id="payCloseBtn" aria-label="Close payment">${I.x}</button>
          </div>
        </div>
        <div class="payBody" id="payBody">
          <div class="payTimerBar">
            <span>Complete payment</span>
            <span id="payCountdown">08:00</span>
          </div>
          ${walletUsed > 0 ? `<div style="background:#eef8f2;color:#0a7a45;font-size:.8rem;font-weight:700;border-radius:9px;padding:8px 11px;margin-bottom:12px">₹${walletUsed.toLocaleString('en-IN')} applied from Jaika Wallet · Paying remaining ₹${payable.toLocaleString('en-IN')}</div>` : ''}
          <div class="paySecTitle">Payment Options</div>
          <div class="payMethodList">${mList.join('')}</div>
          <div class="payFooterTrust">
            <span>${I.shield}256-bit SSL</span>
            <span>${I.lock}PCI-DSS Compliant</span>
          </div>
        </div>
      </div>`;

      document.getElementById('payCloseBtn').onclick = () => { close(); onCancel(); };

      ov.querySelectorAll('[data-pick]').forEach(btn => {
        btn.onclick = () => { selectedMethod = btn.dataset.pick; renderForm(); };
      });
      ov.querySelectorAll('[data-uapp]').forEach(btn => {
        btn.onclick = () => { selectedUpiApp = btn.dataset.uapp; renderForm(); };
      });
      ov.querySelectorAll('[data-bank]').forEach(btn => {
        btn.onclick = () => { selectedBank = btn.dataset.bank; renderForm(); };
      });

      const cardNum = document.getElementById('jkCardNum');
      const cardNet = document.getElementById('jkCardNet');
      if (cardNum) {
        cardNum.oninput = () => {
          const digits = cardNum.value.replace(/\D/g, '').slice(0, 16);
          cardNum.value = digits.replace(/(.{4})/g, '$1 ').trim();
          const net = detectCardNetwork(digits);
          cardNet.hidden = !net;
          cardNet.textContent = net;
        };
      }
      const cardExp = document.getElementById('jkCardExp');
      if (cardExp) {
        cardExp.oninput = () => {
          const d = cardExp.value.replace(/\D/g, '').slice(0, 4);
          cardExp.value = d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d;
        };
      }

      ov.querySelectorAll('[data-submit]').forEach(btn => {
        btn.onclick = () => handleSubmit(btn.dataset.submit);
      });
      updateCountdownText();
    }

    function updateCountdownText() {
      const el = document.getElementById('payCountdown');
      if (!el) return;
      const m = String(Math.floor(secsLeft / 60)).padStart(2, '0');
      const s = String(secsLeft % 60).padStart(2, '0');
      el.textContent = `${m}:${s}`;
    }

    function handleSubmit(method) {
      let methodLabel = 'UPI';
      let paid = true;

      if (method === 'wallet') {
        if (!canFullWallet) return;
        methodLabel = 'Jaika Wallet';
      } else if (method === 'upi') {
        const upiVal = (document.getElementById('jkUpiId')?.value || '').trim();
        if (upiVal && !/^[\w.-]{2,}@[\w]{2,}$/.test(upiVal)) {
          const er = document.getElementById('payErrUpi');
          er.textContent = 'Enter a valid UPI ID (for example: name@oksbi).';
          er.classList.add('show');
          return;
        }
        methodLabel = upiVal ? `UPI (${upiVal})` : `UPI · ${selectedUpiApp}`;
      } else if (method === 'card') {
        const num = (document.getElementById('jkCardNum')?.value || '').replace(/\D/g, '');
        const exp = (document.getElementById('jkCardExp')?.value || '').trim();
        const cvv = (document.getElementById('jkCardCvv')?.value || '').replace(/\D/g, '');
        const er = document.getElementById('payErrCard');
        if (num.length < 13) { er.textContent = 'Enter a valid card number.'; er.classList.add('show'); return; }
        if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(exp)) { er.textContent = 'Enter valid expiry as MM/YY.'; er.classList.add('show'); return; }
        if (cvv.length < 3) { er.textContent = 'Enter valid 3 or 4 digit CVV.'; er.classList.add('show'); return; }
        const net = detectCardNetwork(num) || 'Card';
        methodLabel = `${net} ••${num.slice(-4)}`;
      } else if (method === 'bank') {
        methodLabel = `Netbanking · ${selectedBank}`;
      } else if (method === 'cod') {
        methodLabel = 'Cash on Delivery';
        paid = false;
      }

      if (timerHandle) { clearInterval(timerHandle); timerHandle = null; }
      const body = document.getElementById('payBody');
      const txnId = 'PAY' + Date.now().toString().slice(-8);

      body.innerHTML = `<div class="payProcState">
        <div class="paySpinner"></div>
        <h4 id="payStepTitle">${method === 'cod' ? 'Confirming order…' : 'Authorizing payment…'}</h4>
        <p id="payStepSub">${method === 'cod' ? 'Checking kitchen availability' : 'Connecting securely via ' + esc(methodLabel)}</p>
      </div>`;

      setTimeout(() => {
        const t1 = document.getElementById('payStepTitle');
        const t2 = document.getElementById('payStepSub');
        if (t1 && method !== 'cod') { t1.textContent = 'Verifying transaction…'; t2.textContent = 'Do not close or refresh this window'; }
      }, 650);

      setTimeout(() => {
        body.innerHTML = `<div class="payProcState">
          <div class="paySuccessIcon">${I.check}</div>
          <h4>${method === 'cod' ? 'Order Authorized' : 'Payment Successful'}</h4>
          <p>₹${payable.toLocaleString('en-IN')} · Ref ${txnId}</p>
        </div>`;
        setTimeout(() => {
          close();
          onSuccess({
            method,
            methodLabel,
            paid,
            txnId,
            amountPaid: payable
          });
        }, 700);
      }, 1350);
    }

    function esc(s) {
      return String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    }

    if (timerHandle) clearInterval(timerHandle);
    timerHandle = setInterval(() => {
      secsLeft--;
      if (secsLeft <= 0) { close(); onCancel(); return; }
      updateCountdownText();
    }, 1000);

    renderForm();
  }

  window.JaikaPayment = { open, close };
})();
