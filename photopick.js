/* FitX Accounts — every "add photo" asks first: 📷 Camera (opens the camera directly) or 🖼️ Gallery.
   Works for photo pickers made in code (input.click()) and for <label><input type="file" accept="image/*"></label>. */
(function () {
  'use strict';
  const nativeClick = HTMLInputElement.prototype.click;
  const SKIP = new Set(['logoFile', 'stUp', 'importFile']);   // logo / stamp uploads keep the plain file picker
  const want = el => el && el.tagName === 'INPUT' && el.type === 'file' && /image/.test(el.accept || '') && !SKIP.has(el.id) && !el._pp;
  const css = document.createElement('style');
  css.textContent = `.ppk{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:9999;display:flex;align-items:flex-end;justify-content:center;animation:ppkf .15s}
  .ppk-b{background:var(--card,#fff);width:100%;max-width:480px;border-radius:18px 18px 0 0;padding:14px 16px max(16px,env(safe-area-inset-bottom));display:grid;grid-template-columns:1fr 1fr;gap:10px;font-family:inherit}
  .ppk-b b{grid-column:1/-1;text-align:center;font-size:15px;color:var(--text,#111);margin:2px 0 4px}
  .ppk-b button{border:1px solid var(--line,#e3e5ea);background:var(--card,#fff);border-radius:14px;padding:16px 8px;font:inherit;font-weight:700;font-size:15px;color:var(--text,#111);cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px}
  .ppk-b button span{font-size:30px;line-height:1}
  .ppk-b button[data-c="1"]{border-color:var(--orange,#ff6a00);color:var(--orange,#ff6a00);background:#fff6ef}
  .ppk-b button[data-x]{grid-column:1/-1;flex-direction:row;justify-content:center;padding:12px;font-weight:600;color:var(--muted,#666)}
  @keyframes ppkf{from{opacity:0}to{opacity:1}}`;
  document.head.appendChild(css);
  function choose(inp) {
    if (inp._mult === undefined) inp._mult = inp.multiple;
    const ov = document.createElement('div'); ov.className = 'ppk'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Add photo');
    ov.innerHTML = `<div class="ppk-b"><b>Add photo</b><button type="button" data-c="1"><span>📷</span>Camera</button><button type="button" data-c="0"><span>🖼️</span>Gallery</button><button type="button" data-x>Cancel</button></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.addEventListener('click', e => {
      e.stopPropagation();
      const b = e.target.closest('button');
      if (!b) { if (e.target === ov) close(); return; }
      if (b.hasAttribute('data-x')) { close(); return; }
      if (b.dataset.c === '1') { inp.multiple = false; inp.setAttribute('capture', 'environment'); }
      else { inp.removeAttribute('capture'); inp.multiple = !!inp._mult; }
      close();
      inp._pp = true; try { nativeClick.call(inp); } finally { setTimeout(() => { inp._pp = false; }, 0); }
    });
  }
  HTMLInputElement.prototype.click = function () { if (want(this)) { choose(this); return; } return nativeClick.call(this); };
  // a tap on a <label> that wraps a hidden photo input, or on a visible photo input
  document.addEventListener('click', e => {
    const t = e.target; if (!t || !t.closest) return;
    let inp = t.tagName === 'INPUT' ? t : null;
    if (!inp) { const lab = t.closest('label'); if (lab) inp = lab.control || lab.querySelector('input[type=file]'); }
    if (want(inp)) { e.preventDefault(); e.stopPropagation(); choose(inp); }
  }, true);
  window.FitxPhotoPick = {choose};
})();
