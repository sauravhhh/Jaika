/* Jaika Locations & Hex Honeycomb Zones — Bhuragaon, Morigaon, Jagiroad (Assam) */
(() => {
  const STORAGE_ADDRS = 'jaika_addresses_v1';
  const STORAGE_ACTIVE = 'jaika_active_loc_v1';
  const HEX_RADIUS_KM = 1.65; // ~2.85 km flat-to-flat zone cells
  const KM_PER_DEG_LAT = 111.32;

  const TOWNS = {
    bhuragaon: {
      id: 'bhuragaon',
      name: 'Bhuragaon',
      code: 'BHG',
      pin: '782121',
      district: 'Morigaon, Assam',
      lat: 26.3510,
      lng: 92.2380,
      cells: [
        { q: 0, r: 0, label: 'Bazaar', area: 'Bhuragaon Bazaar', eta: 18 },
        { q: 1, r: 0, label: 'East', area: 'Dhing Road', eta: 22 },
        { q: 1, r: -1, label: 'NE', area: 'Bhuragaon Ghat', eta: 25 },
        { q: 0, r: -1, label: 'North', area: 'Riverbank Rd', eta: 24 },
        { q: -1, r: 0, label: 'West', area: 'Rajamaya', eta: 23 },
        { q: -1, r: 1, label: 'SW', area: 'Tengaguri', eta: 27 },
        { q: 0, r: 1, label: 'South', area: 'Bhuragaon HS Rd', eta: 21 }
      ]
    },
    morigaon: {
      id: 'morigaon',
      name: 'Morigaon',
      code: 'MRG',
      pin: '782105',
      district: 'Morigaon, Assam',
      lat: 26.2528,
      lng: 92.3414,
      cells: [
        { q: 0, r: 0, label: 'Town', area: 'Morigaon Town Centre', eta: 18 },
        { q: 1, r: 0, label: 'East', area: 'College Road', eta: 22 },
        { q: 1, r: -1, label: 'NE', area: 'Hospital Chowk', eta: 24 },
        { q: 0, r: -1, label: 'North', area: 'Police Point', eta: 20 },
        { q: -1, r: 0, label: 'West', area: 'Bhuragaon Rd', eta: 23 },
        { q: -1, r: 1, label: 'SW', area: 'Neli Link Rd', eta: 26 },
        { q: 0, r: 1, label: 'South', area: 'Gossaigaon', eta: 25 }
      ]
    },
    jagiroad: {
      id: 'jagiroad',
      name: 'Jagiroad',
      code: 'JGR',
      pin: '782410',
      district: 'Morigaon, Assam',
      lat: 26.1246,
      lng: 92.1923,
      cells: [
        { q: 0, r: 0, label: 'Station', area: 'Jagiroad Station Rd', eta: 18 },
        { q: 1, r: 0, label: 'East', area: 'NH-27 Crossing', eta: 22 },
        { q: 1, r: -1, label: 'NE', area: 'Morigaon Rd', eta: 24 },
        { q: 0, r: -1, label: 'North', area: 'Paper Mill Colony', eta: 21 },
        { q: -1, r: 0, label: 'West', area: 'Kagaj Nagar', eta: 23 },
        { q: -1, r: 1, label: 'SW', area: 'Amlighat Rd', eta: 27 },
        { q: 0, r: 1, label: 'South', area: 'Jagiroad College', eta: 22 }
      ]
    }
  };

  /* Pointy-top axial hex <-> lat/lng using same cosine-scaled planar formula */
  function axialToLatLng(town, q, r) {
    const kmX = HEX_RADIUS_KM * Math.sqrt(3) * (q + r / 2);
    const kmY = HEX_RADIUS_KM * 1.5 * r;
    const kmPerDegLng = KM_PER_DEG_LAT * Math.cos((town.lat * Math.PI) / 180);
    return {
      lat: town.lat - kmY / KM_PER_DEG_LAT,
      lng: town.lng + kmX / kmPerDegLng
    };
  }

  function cubeRound(fq, fr) {
    const fs = -fq - fr;
    let rq = Math.round(fq), rr = Math.round(fr), rs = Math.round(fs);
    const dq = Math.abs(rq - fq), dr = Math.abs(rr - fr), ds = Math.abs(rs - fs);
    if (dq > dr && dq > ds) rq = -rr - rs;
    else if (dr > ds) rr = -rq - rs;
    return { q: rq, r: rr };
  }

  function latLngToHex(town, lat, lng) {
    const kmPerDegLng = KM_PER_DEG_LAT * Math.cos((town.lat * Math.PI) / 180);
    const x = (lng - town.lng) * kmPerDegLng;
    const y = (town.lat - lat) * KM_PER_DEG_LAT;
    const fq = ((Math.sqrt(3) / 3) * x - (1 / 3) * y) / HEX_RADIUS_KM;
    const fr = ((2 / 3) * y) / HEX_RADIUS_KM;
    return cubeRound(fq, fr);
  }

  function hav(a, b, c, d) {
    const R = 6371, t = x => (x * Math.PI) / 180;
    const h = Math.sin(t(c - a) / 2) ** 2 + Math.cos(t(a)) * Math.cos(t(c)) * Math.sin(t(d - b) / 2) ** 2;
    return Math.max(0.2, Math.round(2 * R * Math.asin(Math.sqrt(h)) * 10) / 10);
  }

  /* Build flat list of all 21 honeycomb cells across Bhuragaon, Morigaon & Jagiroad */
  const ALL_CELLS = [];
  const CELL_BY_ID = {};
  Object.values(TOWNS).forEach(town => {
    town.cells.forEach((cell, idx) => {
      const pos = axialToLatLng(town, cell.q, cell.r);
      const id = `${town.code}-H${idx}`;
      const enriched = {
        id,
        townId: town.id,
        townName: town.name,
        pin: town.pin,
        q: cell.q,
        r: cell.r,
        label: cell.label,
        area: cell.area,
        sub: `${town.name}, Assam · ${town.pin}`,
        eta: cell.eta,
        lat: pos.lat,
        lng: pos.lng
      };
      cell.id = id;
      cell.lat = pos.lat;
      cell.lng = pos.lng;
      ALL_CELLS.push(enriched);
      CELL_BY_ID[id] = enriched;
    });
  });

  function nearestHexFromCoords(lat, lng) {
    let bestTown = TOWNS.morigaon;
    let bestTD = Infinity;
    Object.values(TOWNS).forEach(t => {
      const d = hav(lat, lng, t.lat, t.lng);
      if (d < bestTD) { bestTD = d; bestTown = t; }
    });
    const axial = latLngToHex(bestTown, lat, lng);
    const exact = ALL_CELLS.find(c => c.townId === bestTown.id && c.q === axial.q && c.r === axial.r);
    if (exact) return exact;
    let best = null, bestD = Infinity;
    ALL_CELLS.filter(c => c.townId === bestTown.id).forEach(c => {
      const d = hav(lat, lng, c.lat, c.lng);
      if (d < bestD) { bestD = d; best = c; }
    });
    return best;
  }

  function loadAddresses() {
    try {
      const list = JSON.parse(localStorage.getItem(STORAGE_ADDRS) || '[]');
      if (Array.isArray(list)) return list;
    } catch {}
    return [];
  }
  function saveAddresses(list) {
    try { localStorage.setItem(STORAGE_ADDRS, JSON.stringify(list)); } catch {}
  }

  function loadActive() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_ACTIVE) || 'null');
      if (saved && saved.townId && TOWNS[saved.townId]) return saved;
    } catch {}
    return {
      townId: 'morigaon',
      hexId: 'MRG-H0',
      area: 'Morigaon Town Centre',
      label: 'Morigaon Town',
      pin: '782105',
      lat: TOWNS.morigaon.lat,
      lng: TOWNS.morigaon.lng,
      addressId: null
    };
  }

  let addresses = loadAddresses();
  let active = loadActive();
  let modalMode = 'list'; // 'list' | 'form'
  let editingId = null;
  let sheetTownId = active.townId || 'morigaon';

  function esc(s) {
    return String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  const ICONS = {
    pin: '<svg class="jkSvgIcon" viewBox="0 0 24 24"><path d="M12 21s-6-5.3-6-10a6 6 0 1112 0c0 4.7-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/></svg>',
    gps: '<svg class="jkSvgIcon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="8" stroke-dasharray="2 2"/></svg>',
    plus: '<svg class="jkSvgIcon" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    home: '<svg class="jkSvgIcon" viewBox="0 0 24 24"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/></svg>',
    work: '<svg class="jkSvgIcon" viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>',
    edit: '<svg class="jkSvgIcon" style="width:14px;height:14px" viewBox="0 0 24 24"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/></svg>',
    trash: '<svg class="jkSvgIcon" style="width:14px;height:14px" viewBox="0 0 24 24"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>',
    x: '<svg class="jkSvgIcon" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg>'
  };

  function getActiveAddress() {
    if (active.addressId) {
      const found = addresses.find(a => a.id === active.addressId);
      if (found) return found;
    }
    return null;
  }

  function formatFullAddress(a) {
    if (!a) return '';
    return [a.house, a.landmark, a.area, a.townName + ', Assam - ' + a.pin].filter(Boolean).join(', ');
  }

  function syncHeaderAndStores() {
    const locName = document.getElementById('locName');
    const restHeading = document.getElementById('restHeading');
    const town = TOWNS[active.townId] || TOWNS.morigaon;
    const addr = getActiveAddress();

    if (locName) {
      locName.textContent = (addr ? `${addr.tag} · ${addr.townName}` : `${town.name}, Assam`) + ' ▾';
    }
    if (restHeading) {
      restHeading.textContent = `Restaurants delivering to ${town.name}`;
    }

    /* Update restaurant distances from selected location's internal honeycomb cell */
    if (typeof RESTS !== 'undefined' && Array.isArray(RESTS)) {
      RESTS.forEach(r => {
        const cell = ALL_CELLS.find(c => c.area === r.area || c.townName === r.area);
        if (cell) r.dist = hav(active.lat, active.lng, cell.lat, cell.lng);
      });
      if (typeof renderRests === 'function') renderRests();
    }

    /* Keep hidden legacy checkout inputs synced for compatibility */
    const caddr = document.getElementById('caddr');
    const cname = document.getElementById('cname');
    const cphone = document.getElementById('cphone');
    if (addr) {
      if (caddr) caddr.value = formatFullAddress(addr);
      if (cname && addr.receiver) cname.value = addr.receiver;
      if (cphone && addr.phone) cphone.value = addr.phone;
    } else if (caddr) {
      caddr.value = `${active.area}, ${town.name}, Assam - ${town.pin}`;
    }

    try { localStorage.setItem(STORAGE_ACTIVE, JSON.stringify(active)); } catch {}
    document.dispatchEvent(new CustomEvent('jaika:locationchange', { detail: getState() }));
  }

  function getState() {
    const addr = getActiveAddress();
    const town = TOWNS[active.townId] || TOWNS.morigaon;
    const cell = CELL_BY_ID[active.hexId] || ALL_CELLS.find(c => c.townId === town.id);
    return {
      active,
      town,
      cell,
      address: addr,
      fullAddress: addr ? formatFullAddress(addr) : `${active.area}, ${town.name}, Assam - ${town.pin}`,
      addresses
    };
  }

  /* Ensure overlay exists and replace old Guwahati modal cleanly */
  function ensureSheet() {
    let overlay = document.getElementById('locOverlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'locOverlay';
      overlay.className = 'locOverlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      document.body.appendChild(overlay);
    }
    overlay.innerHTML = `<div class="locSheet" id="locSheetInner"></div>`;
    overlay.onclick = e => { if (e.target === overlay) closeSheet(); };
    return overlay;
  }

  function renderListView() {
    modalMode = 'list';
    const inner = document.getElementById('locSheetInner');
    const town = TOWNS[sheetTownId] || TOWNS.morigaon;
    const savedHTML = addresses.length
      ? addresses.map(a => {
        const isOn = active.addressId === a.id;
        const ic = a.tag === 'Work' ? ICONS.work : (a.tag === 'Home' ? ICONS.home : ICONS.pin);
        return `<div class="savedAddrCard${isOn ? ' on' : ''}" data-pick-addr="${a.id}" tabindex="0" role="button">
          <div class="jkAddrIcon" style="width:36px;height:36px;border-radius:10px">${ic}</div>
          <div class="savedAddrBody">
            <b>${esc(a.tag)} <span class="jkBadge${isOn ? ' red' : ''}">${esc(a.townName)}</span></b>
            <p>${esc(formatFullAddress(a))}</p>
            ${a.phone ? `<p>${esc(a.receiver || '')}${a.receiver ? ' · ' : ''}${esc(a.phone)}</p>` : ''}
          </div>
          <div class="savedAddrActs">
            <button type="button" data-edit-addr="${a.id}" aria-label="Edit address">${ICONS.edit}</button>
            <button type="button" class="del" data-del-addr="${a.id}" aria-label="Delete address">${ICONS.trash}</button>
          </div>
        </div>`;
      }).join('')
      : `<p style="font-size:.83rem;color:var(--jk-mut);margin:4px 0 8px">No saved addresses yet. Add your Home or Work address for one-tap checkout.</p>`;

    inner.innerHTML = `
      <div class="locSheetHandle"></div>
      <div class="locSheetHead">
        <h3 id="locTitle">Select delivery location</h3>
        <button type="button" class="locCloseBtn" id="locCloseX" aria-label="Close">${ICONS.x}</button>
      </div>
      <div class="jkField">
        <input id="locSearchNew" placeholder="Search Bhuragaon, Morigaon, Jagiroad, locality or PIN" aria-label="Search area">
      </div>
      <div class="locActionRow">
        <button type="button" class="locActBtn gps" id="locGpsNew">${ICONS.gps}Use current location</button>
        <button type="button" class="locActBtn add" id="locAddNew">${ICONS.plus}Add new address</button>
      </div>
      <p class="locMsg" id="locMsgNew" style="min-height:0;margin:0 0 6px;font-size:.8rem;color:var(--jk-green);font-weight:650"></p>
      <div class="locSecLabel">Saved addresses</div>
      <div id="savedAddrList">${savedHTML}</div>
      <div class="locSecLabel">Select town &amp; locality</div>
      <div class="locTownTabs">
        ${Object.values(TOWNS).map(t => `<button type="button" class="locTownTab${t.id === sheetTownId ? ' on' : ''}" data-town="${t.id}">${t.name}<small>${t.pin}</small></button>`).join('')}
      </div>
      <div id="locCellList"></div>
    `;

    document.getElementById('locCloseX').onclick = closeSheet;
    document.getElementById('locAddNew').onclick = () => renderFormView(null);
    document.getElementById('locGpsNew').onclick = handleGPS;

    inner.querySelectorAll('[data-town]').forEach(b => {
      b.onclick = () => {
        sheetTownId = b.dataset.town;
        renderListView();
      };
    });

    const searchEl = document.getElementById('locSearchNew');
    const renderCells = () => {
      const q = (searchEl.value || '').trim().toLowerCase();
      const rows = ALL_CELLS.filter(c => q ? `${c.area} ${c.townName} ${c.pin}`.toLowerCase().includes(q) : c.townId === sheetTownId);
      const listEl = document.getElementById('locCellList');
      listEl.innerHTML = rows.length
        ? rows.map(c => {
          const on = !active.addressId && active.hexId === c.id;
          return `<button type="button" class="locItem${on ? ' on' : ''}" data-pick-cell="${c.id}">
            <span class="pin">${ICONS.pin}</span>
            <span><b>${esc(c.area)}</b><span>${esc(c.sub)} · ~${c.eta} min</span></span>
            <span class="tick">✓</span>
          </button>`;
        }).join('')
        : `<p style="font-size:.84rem;color:var(--jk-mut);padding:12px 2px">No matching area. Currently delivering in Bhuragaon, Morigaon &amp; Jagiroad.</p>`;
      listEl.querySelectorAll('[data-pick-cell]').forEach(b => {
        b.onclick = () => {
          const c = CELL_BY_ID[b.dataset.pickCell];
          if (!c) return;
          active = { townId: c.townId, hexId: c.id, area: c.area, label: c.label, pin: c.pin, lat: c.lat, lng: c.lng, addressId: null };
          sheetTownId = c.townId;
          syncHeaderAndStores();
          closeSheet();
        };
      });
    };
    renderCells();
    searchEl.oninput = renderCells;

    inner.querySelectorAll('[data-pick-addr]').forEach(card => {
      card.onclick = e => {
        if (e.target.closest('button')) return;
        const a = addresses.find(x => x.id === card.dataset.pickAddr);
        if (!a) return;
        active = { townId: a.townId, hexId: a.hexId, area: a.area, label: a.tag, pin: a.pin, lat: a.lat, lng: a.lng, addressId: a.id };
        sheetTownId = a.townId;
        syncHeaderAndStores();
        closeSheet();
      };
    });
    inner.querySelectorAll('[data-edit-addr]').forEach(btn => {
      btn.onclick = e => { e.stopPropagation(); renderFormView(btn.dataset.editAddr); };
    });
    inner.querySelectorAll('[data-del-addr]').forEach(btn => {
      btn.onclick = e => {
        e.stopPropagation();
        const id = btn.dataset.delAddr;
        addresses = addresses.filter(x => x.id !== id);
        saveAddresses(addresses);
        if (active.addressId === id) active.addressId = null;
        syncHeaderAndStores();
        renderListView();
      };
    });
  }

  function renderFormView(editId) {
    modalMode = 'form';
    editingId = editId;
    const existing = editId ? addresses.find(a => a.id === editId) : null;
    const defaultTown = existing ? existing.townId : (sheetTownId || 'morigaon');
    const townObj = TOWNS[defaultTown] || TOWNS.morigaon;
    const defaultProfile = (() => {
      try { return JSON.parse(localStorage.getItem('jaika_settings_v1') || '{}'); } catch { return {}; }
    })();
    let tag = existing ? existing.tag : 'Home';
    let selectedHex = existing ? existing.hexId : (active.townId === defaultTown ? active.hexId : townObj.cells[0].id);

    const inner = document.getElementById('locSheetInner');
    inner.innerHTML = `
      <div class="locSheetHandle"></div>
      <div class="locSheetHead">
        <h3>${existing ? 'Edit delivery address' : 'Add complete address'}</h3>
        <button type="button" class="locCloseBtn" id="locCloseX" aria-label="Close">${ICONS.x}</button>
      </div>
      <form id="jkAddrForm" class="addrFormGrid" novalidate>
        <div class="jkField">
          <label>Save address as</label>
          <div class="tagRow">
            ${['Home', 'Work', 'Other'].map(t => `<button type="button" class="tagPill${tag === t ? ' on' : ''}" data-tag="${t}">${t === 'Home' ? ICONS.home : (t === 'Work' ? ICONS.work : ICONS.pin)}${t}</button>`).join('')}
          </div>
        </div>
        <div class="addrFormTwo">
          <div class="jkField">
            <label for="afTown">Town *</label>
            <select id="afTown">
              ${Object.values(TOWNS).map(t => `<option value="${t.id}"${t.id === defaultTown ? ' selected' : ''}>${t.name} (${t.pin})</option>`).join('')}
            </select>
          </div>
          <div class="jkField">
            <label for="afZone">Locality *</label>
            <select id="afZone"></select>
          </div>
        </div>
        <div class="jkField">
          <label for="afHouse">House / Flat / Floor No. *</label>
          <input id="afHouse" placeholder="e.g. House 14, 1st Floor" value="${esc(existing ? existing.house : '')}">
          <span class="jkFieldErr" id="errAfHouse">Enter house or building number.</span>
        </div>
        <div class="addrFormTwo">
          <div class="jkField">
            <label for="afArea">Area / Locality *</label>
            <input id="afArea" placeholder="e.g. College Road" value="${esc(existing ? existing.area : '')}">
            <span class="jkFieldErr" id="errAfArea">Enter your locality or road.</span>
          </div>
          <div class="jkField">
            <label for="afLandmark">Nearby Landmark</label>
            <input id="afLandmark" placeholder="e.g. Near SBI Branch" value="${esc(existing ? existing.landmark : '')}">
          </div>
        </div>
        <div class="addrFormTwo">
          <div class="jkField">
            <label for="afPin">PIN Code</label>
            <input id="afPin" value="${esc(existing ? existing.pin : townObj.pin)}" inputmode="numeric" maxlength="6">
          </div>
          <div class="jkField">
            <label for="afReceiver">Receiver Name *</label>
            <input id="afReceiver" placeholder="Full name" value="${esc(existing ? existing.receiver : (defaultProfile.name || document.getElementById('cname')?.value || ''))}">
            <span class="jkFieldErr" id="errAfRec">Enter receiver name.</span>
          </div>
        </div>
        <div class="jkField">
          <label for="afPhone">Mobile Number *</label>
          <input id="afPhone" placeholder="10-digit mobile number" inputmode="numeric" maxlength="10" value="${esc(existing ? existing.phone : (defaultProfile.phone || document.getElementById('cphone')?.value || ''))}">
          <span class="jkFieldErr" id="errAfPhone">Enter valid 10-digit Indian mobile number.</span>
        </div>
        <div style="display:flex;gap:10px;margin-top:4px">
          <button type="button" class="jkBtnSecondary" id="afBack">Back</button>
          <button type="submit" class="jkBtnPrimary" style="flex:1">${existing ? 'Update Address' : 'Save &amp; Deliver Here'}</button>
        </div>
      </form>
    `;

    document.getElementById('locCloseX').onclick = closeSheet;
    document.getElementById('afBack').onclick = renderListView;

    inner.querySelectorAll('[data-tag]').forEach(b => {
      b.onclick = () => {
        tag = b.dataset.tag;
        inner.querySelectorAll('[data-tag]').forEach(x => x.classList.toggle('on', x === b));
      };
    });

    const townSel = document.getElementById('afTown');
    const zoneSel = document.getElementById('afZone');
    const pinInp = document.getElementById('afPin');
    const areaInp = document.getElementById('afArea');

    const syncZones = (keepExisting) => {
      const tw = TOWNS[townSel.value] || TOWNS.morigaon;
      zoneSel.innerHTML = tw.cells.map(c => `<option value="${c.id}"${c.id === selectedHex ? ' selected' : ''}>${esc(c.area)}</option>`).join('');
      if (!keepExisting) {
        pinInp.value = tw.pin;
        selectedHex = tw.cells[0].id;
        areaInp.value = tw.cells[0].area;
      }
    };
    syncZones(!!existing);
    townSel.onchange = () => syncZones(false);
    zoneSel.onchange = () => {
      const cell = CELL_BY_ID[zoneSel.value];
      if (cell) {
        selectedHex = cell.id;
        if (!areaInp.value.trim() || ALL_CELLS.some(c => c.area === areaInp.value.trim())) areaInp.value = cell.area;
      }
    };

    document.getElementById('jkAddrForm').onsubmit = e => {
      e.preventDefault();
      const house = document.getElementById('afHouse').value.trim();
      const area = areaInp.value.trim();
      const landmark = document.getElementById('afLandmark').value.trim();
      const pin = pinInp.value.trim() || TOWNS[townSel.value].pin;
      const receiver = document.getElementById('afReceiver').value.trim();
      const phone = document.getElementById('afPhone').value.trim();
      const cell = CELL_BY_ID[zoneSel.value] || TOWNS[townSel.value].cells[0];

      const eH = house.length < 2;
      const eA = area.length < 2;
      const eR = receiver.length < 2;
      const eP = !/^[6-9]\d{9}$/.test(phone);
      document.getElementById('errAfHouse').classList.toggle('show', eH);
      document.getElementById('errAfArea').classList.toggle('show', eA);
      document.getElementById('errAfRec').classList.toggle('show', eR);
      document.getElementById('errAfPhone').classList.toggle('show', eP);
      if (eH || eA || eR || eP) return;

      const tw = TOWNS[townSel.value];
      const rec = {
        id: existing ? existing.id : 'addr_' + Date.now().toString(36),
        tag,
        townId: tw.id,
        townName: tw.name,
        hexId: cell.id,
        house,
        area,
        landmark,
        pin,
        receiver,
        phone,
        lat: cell.lat,
        lng: cell.lng
      };
      if (existing) addresses = addresses.map(a => a.id === existing.id ? rec : a);
      else addresses.unshift(rec);
      saveAddresses(addresses);
      active = { townId: rec.townId, hexId: rec.hexId, area: rec.area, label: rec.tag, pin: rec.pin, lat: rec.lat, lng: rec.lng, addressId: rec.id };
      sheetTownId = rec.townId;
      syncHeaderAndStores();
      closeSheet();
      if (window.JaikaToast) window.JaikaToast('Address saved for ' + rec.townName);
    };
  }

  function handleGPS() {
    const msg = document.getElementById('locMsgNew');
    if (!navigator.geolocation) {
      msg.style.color = '#b91c1c';
      msg.textContent = 'Location access is unavailable. Please choose your area below.';
      return;
    }
    msg.style.color = '#6b7280';
    msg.textContent = 'Finding your nearest delivery area…';
    navigator.geolocation.getCurrentPosition(pos => {
      const cell = nearestHexFromCoords(pos.coords.latitude, pos.coords.longitude);
      active = {
        townId: cell.townId,
        hexId: cell.id,
        area: cell.area,
        label: cell.label,
        pin: cell.pin,
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        addressId: null
      };
      sheetTownId = cell.townId;
      syncHeaderAndStores();
      closeSheet();
      if (window.JaikaToast) window.JaikaToast(`Delivering to ${cell.area}, ${cell.townName}`);
    }, () => {
      msg.style.color = '#b91c1c';
      msg.textContent = 'Could not read GPS. Please select your town & locality below.';
    }, { timeout: 9000, maximumAge: 60000 });
  }

  function openSheet(startInForm) {
    const ov = ensureSheet();
    ov.classList.add('open');
    if (startInForm) renderFormView(null);
    else renderListView();
  }
  function closeSheet() {
    const ov = document.getElementById('locOverlay');
    if (ov) ov.classList.remove('open');
  }

  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });

  /* Public API */
  window.JaikaLocations = {
    TOWNS,
    ALL_CELLS,
    CELL_BY_ID,
    open: () => openSheet(false),
    openAddAddress: () => openSheet(true),
    close: closeSheet,
    getState,
    formatFullAddress,
    nearestHexFromCoords,
    sync: syncHeaderAndStores,
    clearAll: () => {
      addresses = [];
      saveAddresses(addresses);
      active = { townId: 'morigaon', hexId: 'MRG-H0', area: 'Morigaon Town Centre', label: 'Morigaon Town', pin: '782105', lat: TOWNS.morigaon.lat, lng: TOWNS.morigaon.lng, addressId: null };
      syncHeaderAndStores();
    }
  };
})();
