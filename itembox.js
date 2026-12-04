/* FitX Accounts — searchable part picker. Turns long part drop-downs (work order "Parts used", …) into a box
   where you type a few letters of the name, part number or group. The original <select> stays (hidden) and is kept in step. */
(function () {
  'use strict';
  const SEL = '#woParts select[data-p], select.itemsel';
  const css = document.createElement('style');
  css.textContent = `
  .ibx{position:relative;width:100%}
  .ibx-in{display:flex;align-items:center;gap:8px;width:100%;min-height:44px;border:1px solid var(--line,#dcdfe5);border-radius:10px;padding:6px 12px;background:var(--card,#fff);color:var(--text,#111);font-family:inherit;font-weight:600;font-size:15px;text-align:left;cursor:pointer}
  .ibx-in .v{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ibx-in .v.ph{color:var(--muted,#888);font-weight:500}
  .ibx.open .ibx-in{border:2px solid var(--orange);padding:5px 11px}
  .ibx-dd{display:none;position:absolute;left:0;right:0;top:calc(100% + 6px);background:var(--card,#fff);border:1px solid var(--line,#e3e5ea);border-radius:12px;box-shadow:0 14px 34px rgba(0,0,0,.18);z-index:60;overflow:hidden;width:min(92vw,380px)}
  .ibx.open .ibx-dd{display:block}
  .ibx-s{display:block;width:calc(100% - 16px);margin:8px;border:1px solid var(--line,#e3e5ea);border-radius:9px;padding:10px;font:inherit;font-weight:500;font-size:15px;outline-color:var(--orange);background:var(--bg,#fff);color:var(--text,#111)}
  .ibx-l{max-height:300px;overflow-y:auto}
  .ibx-r{display:flex;align-items:center;gap:10px;padding:8px 12px;cursor:pointer;border-top:1px solid var(--line,#f0f0f0)}
  .ibx-r:hover,.ibx-r.kb{background:#fff5ee}.ibx-r.sel b{color:var(--orange)}
  .ibx-r .pic{flex:0 0 36px;height:36px;border-radius:8px;overflow:hidden;display:grid;place-items:center;background:#f4f5f7}.ibx-r .pic .pico{width:36px;height:36px}
  .ibx-r .nm{flex:1;min-width:0}.ibx-r b{display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .ibx-r small{display:block;color:var(--muted,#888);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .ibx-r mark{background:#ffe2cc;color:inherit;border-radius:3px;padding:0 1px}
  .ibx-none{padding:14px;color:var(--muted,#888);font-size:13.5px}
  select.ibx-hid{display:none!important}`;
  document.head.appendChild(css);
  const low = s => String(s || '').toLowerCase();
  const item = id => (db.items || []).find(i => i.id === id);
  let openBox = null;
  const closeOpen = () => { if (openBox) { openBox.classList.remove('open'); openBox = null; } };
  const hl = (t, words) => { let h = esc(t); words.forEach(w => { if (w.length > 1) h = h.replace(new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); }); return h; };

  function enhance(sel) {
    if (sel.dataset.ibx) return; sel.dataset.ibx = '1';
    const box = document.createElement('div'); box.className = 'ibx';
    box.innerHTML = `<button type="button" class="ibx-in"><span class="v"></span><span aria-hidden="true">▾</span></button><div class="ibx-dd"><input class="ibx-s" type="search" placeholder="Type part name, number or group…" autocomplete="off"><div class="ibx-l"></div></div>`;
    sel.insertAdjacentElement('afterend', box); sel.classList.add('ibx-hid');
    const v = box.querySelector('.v'), s = box.querySelector('.ibx-s'), l = box.querySelector('.ibx-l');
    const show = () => { const o = sel.selectedOptions[0]; const it = o && o.value && item(o.value);
      if (!o || !o.value) { v.className = 'v ph'; v.textContent = 'Choose part…'; } else { v.className = 'v'; v.textContent = it ? it.name : o.textContent; } };
    const draw = () => {
      const words = low(s.value).split(/\s+/).filter(Boolean);
      const rows = [...sel.options].filter(o => o.value).map(o => ({o, it: item(o.value)})).filter(({o, it}) => {
        if (!words.length) return true;
        const hay = low([o.textContent, it && it.sku, it && (it.category || it.cat), it && it.descr].join(' '));
        return words.every(w => hay.includes(w));
      });
      const start = rows.filter(r => words.length && low(r.it ? r.it.name : r.o.textContent).startsWith(words[0]));
      const list = (start.length ? start.concat(rows.filter(r => !start.includes(r))) : rows).slice(0, 80);
      l.innerHTML = list.length ? list.map(({o, it}, i) => `<div class="ibx-r${o.value === sel.value ? ' sel' : ''}${i === 0 && words.length ? ' kb' : ''}" data-id="${esc(o.value)}"><span class="pic">${it && window.prodIco ? prodIco(it) : ''}</span><span class="nm"><b>${hl(it ? it.name : o.textContent, words)}</b><small>${esc([it && (it.category || it.cat), it && it.sku, it && typeof stockQty === 'function' ? 'stock ' + (+stockQty(it.id) || 0) : ''].filter(Boolean).join(' · '))}</small></span></div>`).join('') + (rows.length > 80 ? `<div class="ibx-none">${rows.length - 80} more – type more letters</div>` : '')
        : `<div class="ibx-none">No part found for “${esc(s.value)}”. Add it in Products & services first.</div>`;
    };
    const pick = id => { sel.value = id; show(); closeOpen(); sel.dispatchEvent(new Event('change', {bubbles: true})); };
    box.querySelector('.ibx-in').onclick = e => { e.preventDefault(); if (box.classList.contains('open')) { closeOpen(); return; } closeOpen(); box.classList.add('open'); openBox = box; s.value = ''; draw(); setTimeout(() => { try { s.focus({preventScroll: true}); } catch (er) {} }, 0); };
    s.oninput = draw;
    s.onkeydown = e => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeOpen(); return; }
      if (e.key === 'Enter') { e.preventDefault(); const r = l.querySelector('.ibx-r.kb') || l.querySelector('.ibx-r'); if (r) pick(r.dataset.id); return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const rs = [...l.querySelectorAll('.ibx-r')]; if (!rs.length) return; let i = rs.findIndex(r => r.classList.contains('kb')); rs.forEach(r => r.classList.remove('kb')); i = e.key === 'ArrowDown' ? Math.min(rs.length - 1, i + 1) : Math.max(0, i - 1); rs[i].classList.add('kb'); rs[i].scrollIntoView({block: 'nearest'}); }
    };
    l.addEventListener('click', e => { const r = e.target.closest('.ibx-r'); if (r) pick(r.dataset.id); });
    sel.addEventListener('change', show); show();
  }
  document.addEventListener('click', e => { if (openBox && !openBox.contains(e.target)) closeOpen(); }, true);
  const scan = root => { if (root.querySelectorAll) root.querySelectorAll(SEL).forEach(enhance); };
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) { if (n.matches && n.matches(SEL)) enhance(n); else scan(n); } }))).observe(document.body, {childList: true, subtree: true});
  scan(document);
  window.FitxItemBox = {enhance};
})();
