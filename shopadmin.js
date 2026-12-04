/* FitX Accounts — Online shop (fitx.qa/shop): orders, delivery fees, shop settings.
   Orders come from the public shop page (via the bookings inbox, src=shop) into db.shoporders:
   {id, number, ref, status: new|confirmed|out|delivered|cancelled, created, cust:{name,phone,area,address}, lines:[{itemId,name,qty,price}],
    fee, zone, note, src, driver, log:[{s,at}]}. An invoice made from an order carries shopId = order id; when it is paid the order shows Paid.
   Settings S().shop = {open, fees:[{area, fee}], other, freeOver, title, text}. Products: item.shop (true/false; WalkingPad group on by default),
   item.salePrice, item.shopCat, item.descrAr. Menu → Shop. */
(function () {
  'use strict';
  window.FITX_EXTRA_COLS = (window.FITX_EXTRA_COLS || []).concat(['shoporders']);
  const O = () => (db.shoporders = db.shoporders || []);
  const SH = () => { const s = S(); s.shop = s.shop || {open: true, fees: [{area: 'Doha', fee: 0}, {area: 'Al Rayyan', fee: 0}, {area: 'Al Wakra', fee: 50}, {area: 'Lusail', fee: 0}, {area: 'Al Khor', fee: 75}], other: 75, freeOver: 0, title: 'WalkingPad treadmills', text: 'Official WalkingPad / Kingsmith products. Order online – we call you to confirm, deliver and set up.'}; return s.shop; };
  const ST = {new: ['New', 'b-orange'], confirmed: ['Confirmed', 'b-blue'], out: ['Out for delivery', 'b-purple'], delivered: ['Delivered', 'b-green'], paid: ['Paid', 'b-green'], cancelled: ['Cancelled', 'b-grey']};
  const FLOW = ['new', 'confirmed', 'out', 'delivered', 'paid'];
  const n2 = v => Number(v) || 0;
  const q = s => String(s == null ? '' : s);
  const digits = s => q(s).replace(/\D/g, '');
  const waNum = p => { const d = digits(p); return d.length === 8 ? '974' + d : d; };
  const sub = o => (o.lines || []).reduce((t, l) => t + n2(l.qty) * n2(l.price), 0);
  const total = o => sub(o) + n2(o.fee);
  const inv = o => (db.docs || []).find(d => d.shopId === o.id && d.type === 'INV' && !d.cancelled);
  const st = o => { if (o.status === 'cancelled') return 'cancelled'; const d = inv(o); if (d && invStatus(d)[0] === 'Paid') return 'paid'; if (d && FLOW.indexOf(o.status) < 3) return 'delivered'; return o.status || 'new'; };
  const item = id => (db.items || []).find(i => i.id === id) || {};
  const pic = l => { const it = item(l.itemId); return window.prodIco && it.id ? prodIco(it) : '🛒'; };
  const coName = () => S().name || 'FitX';
  const nextNo = () => { const s = S(); const n = s.nextSO || 1; s.nextSO = n + 1; return `SO-${new Date().getFullYear()}-${String(n).padStart(4, '0')}`; };
  const when = t => { const d = new Date(+t || Date.now()); const dd = today(); const iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); return (iso === dd ? 'today' : dfmt(iso)) + ' ' + d.toTimeString().slice(0, 5); };

  /* ---------- products & settings published to the shop page ---------- */
  const inShop = i => i && !i.service && n2(i.price) > 0 && (i.shop === true || (i.shop !== false && /walkingpad/i.test(i.category || i.cat || '')));
  const tracked = i => (db.moves || []).some(m => m.itemId === i.id) || (typeof stockQty === 'function' && stockQty(i.id) !== 0);
  function stockState(i) { if (!tracked(i)) return 'in'; const s = stockQty(i.id); return s <= 0 ? 'out' : s <= 2 ? 'low' : 'in'; }
  function items() {
    return (db.items || []).filter(inShop).map(i => ({id: i.id, name: i.name, price: n2(i.price), sale: n2(i.salePrice) > 0 && n2(i.salePrice) < n2(i.price) ? n2(i.salePrice) : 0,
      photo: /^https:\/\//.test(i.photo || '') ? i.photo : '', descr: q(i.descr).slice(0, 300), descrAr: q(i.descrAr).slice(0, 300), cat: i.shopCat || 'Treadmills', stock: stockState(i), left: tracked(i) ? Math.max(0, stockQty(i.id)) : null}))
      .sort((a, b) => (a.sale || a.price) - (b.sale || b.price)).slice(0, 200);
  }
  const config = () => { const s = SH(); return {open: s.open !== false, fees: (s.fees || []).filter(f => f.area), other: n2(s.other), freeOver: n2(s.freeOver), title: s.title || '', text: s.text || ''}; };
  const feeFor = (zone, subtotal) => { const s = config(); if (s.freeOver && subtotal >= s.freeOver) return 0; const f = s.fees.find(x => x.area.toLowerCase() === q(zone).toLowerCase()); return f ? n2(f.fee) : s.other; };

  /* ---------- order arrives from the shop page ---------- */
  function fromBooking(b, id) {
    let data = {}; try { data = JSON.parse(b.brand || '[]'); } catch (e) {}
    const rows = Array.isArray(data) ? data : (data.l || []);
    const ref = (q(b.maps).match(/^src=shop\s+(\S+)/) || [])[1] || id;
    if (O().some(o => o.ref === ref) || (db.docs || []).some(d => d.shopId === ref)) return false;
    const lines = rows.map(([iid, qt, pr]) => { const it = item(iid); return {itemId: it.id || '', name: it.name || q(iid), qty: n2(qt) || 1, price: n2(pr) || n2(it.price)}; }).filter(l => l.name);
    if (!lines.length) lines.push({itemId: '', name: q(b.problem || 'Shop order').slice(0, 120), qty: 1, price: 0});
    const zone = q(data.z || ''), subT = lines.reduce((t, l) => t + l.qty * l.price, 0);
    const note = q(b.problem).split(' | ').filter(x => /^Note:/.test(x)).join(' ').replace(/^Note:\s*/, '');
    const srcTag = (q(b.maps).match(/^src=shop\s+\S+\s+(\S+)/) || [])[1] || '';
    O().push({id: uid(), number: nextNo(), ref, status: 'new', created: String(b.created || Date.now()), cust: {name: q(b.name).slice(0, 60), phone: q(b.phone).slice(0, 20), area: zone, address: q(b.area).slice(0, 160)},
      lines, fee: data.f != null ? n2(data.f) : feeFor(zone, subT), zone, note, src: srcTag, coupon: q(data.c || ''), log: [{s: 'new', at: Date.now()}]});
    return true;
  }

  /* ---------- WhatsApp messages (English + Arabic) ---------- */
  function msg(o, kind) {
    const nm = o.cust.name || '', items = o.lines.map(l => l.qty + ' × ' + l.name).join(', '), t = 'QAR ' + fmt(total(o));
    const M = {
      confirmed: `Hello ${nm}, thank you for your order ${o.number} from ${coName()} ✅\n${items}\nTotal ${t} (pay on delivery).\nWe will contact you to arrange the delivery time.\n\nمرحباً ${nm}، شكراً لطلبك ${o.number} ✅ المجموع ${t} (الدفع عند الاستلام). سنتواصل معك لتحديد موعد التوصيل.`,
      out: `Hello ${nm}, your order ${o.number} is on the way 🚚 Our team will call you before arrival.\n\nمرحباً ${nm}، طلبك ${o.number} في الطريق إليك 🚚 سيتصل بك فريقنا قبل الوصول.`,
      delivered: `Hello ${nm}, your order ${o.number} has been delivered. Thank you for choosing ${coName()}! For service or spare parts, just message us here.\n\nمرحباً ${nm}، تم توصيل طلبك ${o.number}. شكراً لاختيارك ${coName()}!`,
      cancelled: `Hello ${nm}, your order ${o.number} has been cancelled. Please contact us if you have any questions.\n\nمرحباً ${nm}، تم إلغاء طلبك ${o.number}. يرجى التواصل معنا لأي استفسار.`,
      new: `Hello ${nm}, this is ${coName()} about your order ${o.number} (${items}, ${t}).\n\nمرحباً ${nm}، معك ${coName()} بخصوص طلبك ${o.number}.`};
    return M[kind] || M.new;
  }
  const wa = (o, kind) => 'https://wa.me/' + waNum(o.cust.phone) + '?text=' + encodeURIComponent(msg(o, kind));

  /* ---------- styles ---------- */
  const css = document.createElement('style');
  css.textContent = `.shk{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px}.shk .card{margin:0;padding:12px}.shk b{font-size:22px;display:block;line-height:1.2}.shk small{color:var(--muted)}
  .shf{display:flex;gap:6px;overflow-x:auto;margin:0 0 12px;padding-bottom:2px}.shf button{flex:none;padding:7px 12px;border-radius:999px;border:1px solid var(--line);font:inherit;font-weight:600;font-size:13px;background:var(--card);color:var(--text);cursor:pointer}.shf button.on{background:var(--orange);color:#fff;border-color:var(--orange)}
  .sho{display:flex;gap:10px;align-items:center;min-width:0}.sho .pi{flex:0 0 48px;height:48px;border-radius:10px;border:1px solid var(--line);overflow:hidden;display:grid;place-items:center;background:#fff}.sho .pi .pico{width:48px;height:48px}
  .shs{display:flex;margin:4px 0 12px}.shs div{flex:1;text-align:center;font-size:10.5px;font-weight:600;color:var(--muted,#999);position:relative;padding-top:22px}.shs div:before{content:'';position:absolute;top:5px;left:50%;transform:translateX(-50%);width:13px;height:13px;border-radius:50%;background:var(--line2,#ddd);z-index:1;box-sizing:border-box}.shs div:after{content:'';position:absolute;top:10px;left:-50%;width:100%;height:3px;background:var(--line2,#ddd)}.shs div:first-child:after{display:none}.shs .ok{color:var(--text)}.shs .ok:before,.shs .ok:after,.shs .now:after{background:var(--orange)}.shs .now{color:var(--orange)}.shs .now:before{background:var(--card,#fff);border:3px solid var(--orange)}
  .shfee{display:grid;grid-template-columns:1fr 110px 40px;gap:8px;align-items:end;margin-bottom:6px}`;
  document.head.appendChild(css);

  /* ---------- dashboard / orders list ---------- */
  let filt = 'new';
  function open() {
    importNow();
    openSheet('🛒 Shop', '<div id="shBody"></div>', el => {
      const draw = () => {
        const all = O().slice().sort((a, b) => n2(b.created) - n2(a.created)), cnt = k => all.filter(o => st(o) === k).length;
        const mStart = today().slice(0, 8) + '01', month = all.filter(o => st(o) !== 'cancelled' && new Date(+o.created).toISOString().slice(0, 10) >= mStart);
        const sales = month.filter(o => ['delivered', 'paid'].includes(st(o))).reduce((t, o) => t + total(o), 0);
        const top = {}; month.forEach(o => o.lines.forEach(l => { top[l.name] = (top[l.name] || 0) + n2(l.qty); }));
        const best = Object.entries(top).sort((a, b) => b[1] - a[1])[0];
        const list = filt === 'all' ? all : all.filter(o => st(o) === filt);
        const shopOn = config().open;
        el.querySelector('#shBody').innerHTML = `${shopOn ? '' : '<div class="card" style="border-color:#c0392b;color:#c0392b;font-weight:600">The shop is closed – customers cannot order. Turn it on in Shop settings.</div>'}
          <div class="shk"><div class="card"><small>New orders</small><b style="color:var(--orange)">${cnt('new')}</b></div><div class="card"><small>To deliver</small><b>${cnt('confirmed') + cnt('out')}</b></div>
          <div class="card"><small>Delivered · this month</small><b>QAR ${fmt(sales)}</b></div><div class="card"><small>Top product · this month</small><b style="font-size:15px">${best ? esc(best[0]) : '—'}</b>${best ? `<small>${best[1]} ordered</small>` : ''}</div></div>
          <div class="shf">${[['new', 'New'], ['confirmed', 'Confirmed'], ['out', 'Out for delivery'], ['delivered', 'Delivered'], ['paid', 'Paid'], ['cancelled', 'Cancelled'], ['all', 'All']].map(([k, t]) => `<button type="button" data-f="${k}" class="${filt === k ? 'on' : ''}">${t}${k !== 'all' ? ' (' + cnt(k) + ')' : ''}</button>`).join('')}</div>
          <div class="list">${list.length ? list.map(o => { const s = ST[st(o)]; return `<button type="button" class="item" data-o="${o.id}"><div class="main sho"><span class="pi">${pic(o.lines[0] || {})}</span><div style="min-width:0"><div class="t">${esc(o.cust.name || o.cust.phone || 'Customer')} · ${esc(o.number)}</div><div class="s">${esc([o.zone || o.cust.address, o.lines.map(l => l.qty + ' × ' + l.name).join(', '), when(o.created)].filter(Boolean).join(' · '))}</div></div></div><div style="text-align:right;flex:none"><div class="amt">${fmt(total(o))}</div><span class="badge ${s[1]}">${s[0]}</span></div></button>`; }).join('')
            : `<p class="hint" style="padding:14px">${filt === 'new' ? 'No new orders. Share your shop link: www.fitx.qa/shop' : 'Nothing here.'}</p>`}</div>
          <div class="btns" style="margin-top:12px"><button type="button" class="btn pri" id="shSet">⚙️ Shop settings · delivery fees</button><button type="button" class="btn" id="shLink">🔗 Share shop link</button></div>`;
        el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { filt = b.dataset.f; draw(); });
        el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => view(b.dataset.o, draw));
        el.querySelector('#shSet').onclick = () => settings(draw);
        el.querySelector('#shLink').onclick = shareLink;
      };
      draw();
    });
  }

  /* ---------- one order ---------- */
  function view(id, after) {
    const o = O().find(x => x.id === id); if (!o) return;
    const reopen = () => { closeSheet(() => view(id, after)); };
    const s = st(o), d = inv(o), emp = (db.employees || []).find(e => e.id === o.driver);
    const step = s === 'cancelled' ? -1 : FLOW.indexOf(s);
    const maps = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([o.cust.address, o.zone, 'Qatar'].filter(Boolean).join(', '));
    const next = {new: ['confirmed', '✔ Confirm order'], confirmed: ['out', '🚚 Out for delivery'], out: ['delivered', '📦 Delivered']}[s];
    openSheet('Order ' + o.number, `<div class="card"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b>${esc(o.cust.name || 'Customer')}</b><span class="badge ${ST[s][1]}">${ST[s][0]}</span></div>
        <div class="hint">📞 ${esc(o.cust.phone)}${o.zone ? ' · 📍 ' + esc(o.zone) : ''}${o.cust.address ? '<br>' + esc(o.cust.address) : ''}<br>Ordered ${esc(when(o.created))} · online shop${o.src ? ' · source: ' + esc(o.src) : ''}${o.ref ? ' · ref ' + esc(o.ref) : ''}${emp ? '<br>Driver: <b>' + esc(emp.name) + '</b>' : ''}</div></div>
      ${step >= 0 ? `<div class="shs">${['New', 'Confirmed', 'Out for delivery', 'Delivered', 'Paid'].map((x, i) => `<div class="${i < step ? 'ok' : i === step ? 'now' : ''}">${x}</div>`).join('')}</div>` : ''}
      <div class="list">${o.lines.map(l => { const it = item(l.itemId); return `<div class="item"><div class="main sho"><span class="pi">${pic(l)}</span><div><div class="t">${esc(l.name)}</div><div class="s">${l.qty} × QAR ${fmt(l.price)}${it.id && !it.service && tracked(it) ? ' · stock ' + (+stockQty(it.id) || 0) : ''}</div></div></div><div class="amt">${fmt(l.qty * l.price)}</div></div>`; }).join('')}
        <div class="item"><div class="main"><div class="t">Delivery${o.zone ? ' – ' + esc(o.zone) : ''}</div></div><div class="amt">${n2(o.fee) ? fmt(o.fee) : 'Free'}</div></div>
        <div class="item"><div class="main"><div class="t"><b>Total</b></div><div class="s">${d ? 'Invoice ' + esc(d.number) + ' · ' + esc(invStatus(d)[0]) : 'Pay on delivery'}</div></div><div class="amt"><b>QAR ${fmt(total(o))}</b></div></div></div>
      ${o.note ? `<p class="hint" style="margin:8px 0">Customer note: “${esc(o.note)}”</p>` : ''}
      <div class="btns" style="margin-top:10px">
        ${next ? `<button type="button" class="btn pri" id="soNext">${next[1]}</button>` : ''}
        ${s !== 'cancelled' && !d ? `<button type="button" class="btn${s === 'delivered' ? ' pri' : ''}" id="soInv">🧾 Make invoice</button>` : ''}
        ${d ? `<button type="button" class="btn" id="soOpenInv">🧾 Open invoice</button>` : ''}
        <a class="btn" target="_blank" rel="noopener" href="${wa(o, s === 'new' ? 'new' : s)}">💬 WhatsApp</a>
        <a class="btn" href="tel:${esc(digits(o.cust.phone))}">📞 Call</a>
        <a class="btn" target="_blank" rel="noopener" href="${maps}">📍 Maps</a>
        ${s !== 'cancelled' && s !== 'paid' ? `<button type="button" class="btn" id="soDrv">🚚 ${emp ? 'Change driver' : 'Assign driver'}</button>` : ''}
        <button type="button" class="btn" id="soEdit">✏️ Edit</button>
        ${s !== 'cancelled' && !d ? `<button type="button" class="btn danger" id="soCan">✕ Cancel</button>` : ''}
      </div>`, el => {
      const set = k => { o.status = k; (o.log = o.log || []).push({s: k, at: Date.now()}); save(); if (after) after(); };
      const b = s2 => el.querySelector(s2);
      if (b('#soNext')) b('#soNext').onclick = () => { set(next[0]); window.open(wa(o, next[0]), '_blank'); reopen(); toast(ST[next[0]][0] + ' – WhatsApp message ready to send'); };
      if (b('#soInv')) b('#soInv').onclick = () => closeSheet(() => makeInvoice(o, after));
      if (b('#soOpenInv')) b('#soOpenInv').onclick = () => closeSheet(() => viewDoc(d.id));
      if (b('#soCan')) b('#soCan').onclick = () => { if (!confirm('Cancel order ' + o.number + '?')) return; set('cancelled'); window.open(wa(o, 'cancelled'), '_blank'); reopen(); };
      if (b('#soDrv')) b('#soDrv').onclick = () => openSheet('Assign driver', `<div class="list">${(db.employees || []).filter(e => !e.left).map(e => `<button type="button" class="item" data-e="${e.id}"><div class="main"><div class="t">${esc(e.name)}</div><div class="s">${esc(e.role || e.designation || '')}</div></div>${e.id === o.driver ? '<span class="badge b-green">Assigned</span>' : ''}</button>`).join('') || '<p class="hint" style="padding:12px">Add employees in Parties → Employees.</p>'}</div>`, e2 => {
        e2.querySelectorAll('[data-e]').forEach(x => x.onclick = () => { o.driver = x.dataset.e; save(); const em = (db.employees || []).find(e => e.id === o.driver) || {};
          const t = `Delivery ${o.number}\n${o.lines.map(l => l.qty + ' × ' + l.name).join('\n')}\nCustomer: ${o.cust.name} ${o.cust.phone}\n${[o.zone, o.cust.address].filter(Boolean).join(' – ')}\n${maps}\nCollect: QAR ${fmt(total(o))}`;
          if (em.phone) window.open('https://wa.me/' + waNum(em.phone) + '?text=' + encodeURIComponent(t), '_blank');
          closeSheet(() => { closeSheet(() => view(id, after)); }); toast('Driver assigned' + (em.phone ? ' – job sent on WhatsApp' : '')); });
      });
      b('#soEdit').onclick = () => editOrder(o, () => view(id, after));
    });
  }
  function editOrder(o, after) {
    openSheet('Edit ' + o.number, `<form id="soF"><div class="row"><label class="f"><span>Name</span><input class="in" name="name" value="${esc(o.cust.name)}"></label><label class="f"><span>Mobile</span><input class="in" name="phone" value="${esc(o.cust.phone)}"></label></div>
      <div class="row"><label class="f"><span>Delivery area</span><input class="in" name="zone" value="${esc(o.zone)}" list="soZ"></label><label class="f"><span>Delivery fee (QAR)</span><input class="in" name="fee" type="number" step="any" min="0" value="${n2(o.fee)}"></label></div>
      <datalist id="soZ">${config().fees.map(f => `<option value="${esc(f.area)}">`).join('')}</datalist>
      <label class="f"><span>Address</span><input class="in" name="address" value="${esc(o.cust.address)}"></label>
      ${o.lines.map((l, i) => `<div class="row"><label class="f"><span>${esc(l.name)} – qty</span><input class="in" name="q${i}" type="number" min="0" step="1" value="${l.qty}"></label><label class="f"><span>Price</span><input class="in" name="p${i}" type="number" min="0" step="any" value="${l.price}"></label></div>`).join('')}
      <label class="f"><span>Note</span><input class="in" name="note" value="${esc(o.note || '')}"></label>
      <div class="btns"><button type="submit" class="btn pri">Save</button></div></form>`, el => {
      el.querySelector('#soF').onsubmit = e => { e.preventDefault(); const f = e.target;
        Object.assign(o.cust, {name: f.name.value.trim(), phone: f.phone.value.trim(), address: f.address.value.trim()}); o.zone = f.zone.value.trim(); o.cust.area = o.zone; o.fee = n2(f.fee.value); o.note = f.note.value.trim();
        o.lines.forEach((l, i) => { l.qty = n2(f['q' + i].value); l.price = n2(f['p' + i].value); }); o.lines = o.lines.filter(l => l.qty > 0);
        save(); closeSheet(() => closeSheet(after)); toast('Order saved'); };
    });
  }
  function makeInvoice(o, after) {
    const hc = window.FitxWO && FitxWO.homeAccount ? FitxWO.homeAccount() : null;
    const lines = o.lines.map(l => { const it = item(l.itemId); return {kind: 'part', itemId: it.id || '', desc: l.name, qty: l.qty, price: l.price, cost: n2(it.cost)}; });
    if (n2(o.fee)) lines.push({kind: 'service', desc: 'Delivery' + (o.zone ? ' – ' + o.zone : ''), qty: 1, price: n2(o.fee)});
    const draft = {type: 'INV', customerId: hc ? hc.id : '', date: today(), lines, discount: 0, notes: 'Online shop order ' + o.number, subject: 'Online shop order ' + o.number, shopId: o.id,
      walkin: {name: o.cust.name, phone: o.cust.phone, building: '', street: '', zone: '', area: [o.zone, o.cust.address].filter(Boolean).join(' – ').slice(0, 120), maps: ''}};
    if (FLOW.indexOf(o.status) < 3) { o.status = 'delivered'; (o.log = o.log || []).push({s: 'delivered', at: Date.now()}); save(); }
    editDoc('INV', null, draft);
    if (after) setTimeout(after, 500);
  }

  /* ---------- settings ---------- */
  function settings(after) {
    const s = SH(); const fees = (s.fees || []).map(f => Object.assign({}, f));
    openSheet('Shop settings', `<form id="ssF">
      <label class="check" style="display:flex;gap:10px;align-items:center;font-weight:600;margin-bottom:10px"><input type="checkbox" name="open" ${s.open !== false ? 'checked' : ''}> Shop is open (customers can order)</label>
      <label class="f"><span>Banner title</span><input class="in" name="title" value="${esc(s.title || '')}"></label>
      <label class="f"><span>Banner text</span><textarea class="in" name="text" rows="2">${esc(s.text || '')}</textarea></label>
      <div class="sec"><h2>Delivery fees</h2><span class="hint">QAR · 0 = free</span></div>
      <div id="ssFees"></div><button type="button" class="btn full" id="ssAdd">＋ Add area</button>
      <div class="row" style="margin-top:10px"><label class="f"><span>Other areas (QAR)</span><input class="in" name="other" type="number" min="0" step="any" value="${n2(s.other)}"></label><label class="f"><span>Free delivery above (QAR, 0 = off)</span><input class="in" name="freeOver" type="number" min="0" step="any" value="${n2(s.freeOver)}"></label></div>
      <p class="hint">Products: open any product and switch on <b>Show in online shop</b>. WalkingPad products are shown by default.</p>
      <div class="btns"><button type="submit" class="btn pri">Save</button></div></form>`, el => {
      const box = el.querySelector('#ssFees');
      const drawF = () => { box.innerHTML = fees.map((f, i) => `<div class="shfee"><label class="f" style="margin:0"><span>Area</span><input class="in" data-a="${i}" value="${esc(f.area)}"></label><label class="f" style="margin:0"><span>Fee</span><input class="in" data-v="${i}" type="number" min="0" step="any" value="${n2(f.fee)}"></label><button type="button" class="btn danger" data-x="${i}" aria-label="Remove" style="min-height:44px;padding:0">✕</button></div>`).join('');
        box.querySelectorAll('[data-a]').forEach(x => x.oninput = () => { fees[+x.dataset.a].area = x.value; });
        box.querySelectorAll('[data-v]').forEach(x => x.oninput = () => { fees[+x.dataset.v].fee = n2(x.value); });
        box.querySelectorAll('[data-x]').forEach(x => x.onclick = () => { fees.splice(+x.dataset.x, 1); drawF(); }); };
      drawF();
      el.querySelector('#ssAdd').onclick = () => { fees.push({area: '', fee: 0}); drawF(); };
      el.querySelector('#ssF').onsubmit = e => { e.preventDefault(); const f = e.target;
        Object.assign(s, {open: f.open.checked, title: f.title.value.trim(), text: f.text.value.trim(), other: n2(f.other.value), freeOver: n2(f.freeOver.value), fees: fees.filter(x => String(x.area).trim()).map(x => ({area: String(x.area).trim(), fee: n2(x.fee)}))});
        save(); closeSheet(after); toast('Shop settings saved – the shop updates in a few seconds'); };
    });
  }
  function shareLink() {
    const url = 'https://www.fitx.qa/shop', m = `🛒 ${coName()} online shop – WalkingPad treadmills, delivery across Qatar, pay on delivery:\n${url}\n\n🛒 متجر ${coName()} – أجهزة المشي WalkingPad مع التوصيل في قطر والدفع عند الاستلام:\n${url}`;
    openSheet('Shop link', `<div class="card" style="font-weight:600">${url}</div><div class="btns"><a class="btn pri" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(m)}">💬 Send on WhatsApp</a><button type="button" class="btn" id="slC">Copy link</button><a class="btn" target="_blank" rel="noopener" href="${url}">Open shop</a></div>`, el => {
      el.querySelector('#slC').onclick = () => { (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => toast('Link copied')).catch(() => prompt('Copy this link', url)); };
    });
  }
  const importNow = () => { try { if (window.FitxSchedule && FitxSchedule.importBookings) FitxSchedule.importBookings(); } catch (e) {} };

  window.FitxShop = {open, view, settings, fromBooking, items, config, newCount: () => O().filter(o => st(o) === 'new').length};
})();
