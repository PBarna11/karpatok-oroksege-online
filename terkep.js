// A Kárpátok öröksége – interaktív térkép (nagyítás, mozgatás, megyék kiválasztása)
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  let cache = null;

  async function load() {
    if (cache) return cache;
    const [svgText, data] = await Promise.all([
      fetch('terkep3.svg').then(r => { if (!r.ok) throw new Error('terkep3.svg nem tölthető be'); return r.text(); }),
      fetch('terkep3_data.json').then(r => { if (!r.ok) throw new Error('terkep3_data.json nem tölthető be'); return r.json(); })
    ]);
    cache = { svgText, data };
    return cache;
  }

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  async function mount(host, opts) {
    opts = opts || {};
    host.innerHTML = '<p class="muted">A térkép betöltése…</p>';
    const { svgText, data } = await load();
    const byName = {};
    data.megyek.forEach(m => { byName[m.nev] = m; });
    const regs = data.regiok || {};

    host.innerHTML = `
      <div class="kmap">
        <div class="kmap-view"></div>
        <div class="kmap-tools">
          <button type="button" data-z="in" aria-label="Nagyítás">＋</button>
          <button type="button" data-z="out" aria-label="Kicsinyítés">－</button>
          <button type="button" data-z="reset" aria-label="Teljes térkép">⌂</button>
        </div>
      </div>
      <div class="kmap-info card muted">Koppints egy megyére az adataiért.</div>`;
    const view = host.querySelector('.kmap-view');
    const info = host.querySelector('.kmap-info');
    view.innerHTML = svgText;
    const svg = view.querySelector('svg');
    const vb0 = svg.getAttribute('viewBox').split(/\s+/).map(Number);
    svg.removeAttribute('width'); svg.removeAttribute('height');
    svg.style.width = '100%'; svg.style.height = 'auto'; svg.style.display = 'block';
    svg.style.touchAction = 'none'; svg.style.userSelect = 'none';

    // átlátszó kattintási réteg + kijelölés a térkép tetején
    const top = document.createElementNS(NS, 'g');
    const sel = document.createElementNS(NS, 'path');
    sel.setAttribute('fill', 'rgba(255,214,90,.30)');
    sel.setAttribute('stroke', '#b8860b'); sel.setAttribute('stroke-width', '5');
    sel.setAttribute('stroke-linejoin', 'round'); sel.style.pointerEvents = 'none';
    const hits = document.createElementNS(NS, 'g');
    svg.querySelectorAll('#megyek path').forEach(p => {
      const h = document.createElementNS(NS, 'path');
      h.setAttribute('d', p.getAttribute('d')); h.setAttribute('fill', 'transparent');
      h.dataset.nev = p.dataset.nev; h.style.cursor = 'pointer';
      hits.appendChild(h);
    });
    top.appendChild(sel); top.appendChild(hits); svg.appendChild(top);

    // ---------- nagyítás / mozgatás ----------
    let vb = vb0.slice();
    const apply = () => svg.setAttribute('viewBox', vb.map(v => v.toFixed(1)).join(' '));
    const clamp = () => {
      vb[2] = Math.min(vb0[2], Math.max(vb0[2] / 8, vb[2])); vb[3] = vb[2] * vb0[3] / vb0[2];
      vb[0] = Math.min(vb0[0] + vb0[2] - vb[2], Math.max(vb0[0], vb[0]));
      vb[1] = Math.min(vb0[1] + vb0[3] - vb[3], Math.max(vb0[1], vb[1]));
    };
    const toSvg = (cx, cy) => {
      const r = svg.getBoundingClientRect();
      return [vb[0] + (cx - r.left) / r.width * vb[2], vb[1] + (cy - r.top) / r.height * vb[3]];
    };
    function zoomAt(f, cx, cy) {
      const [sx, sy] = toSvg(cx, cy);
      const nw = vb[2] / f; vb[0] = sx - (sx - vb[0]) / f; vb[1] = sy - (sy - vb[1]) / f; vb[2] = nw;
      clamp(); apply();
    }
    host.querySelector('.kmap-tools').addEventListener('click', e => {
      const z = e.target.closest('button')?.dataset.z; if (!z) return;
      const r = svg.getBoundingClientRect();
      if (z === 'reset') { vb = vb0.slice(); apply(); }
      else zoomAt(z === 'in' ? 1.5 : 1 / 1.5, r.left + r.width / 2, r.top + r.height / 2);
    });
    svg.addEventListener('wheel', e => { e.preventDefault(); zoomAt(e.deltaY < 0 ? 1.2 : 1 / 1.2, e.clientX, e.clientY); }, { passive: false });

    const ptrs = new Map(); let moved = 0, pinch0 = 0, downName = null;
    svg.addEventListener('pointerdown', e => {
      svg.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      moved = 0; downName = e.target.dataset ? e.target.dataset.nev : null;
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); }
    });
    svg.addEventListener('pointermove', e => {
      if (!ptrs.has(e.pointerId)) return;
      const prev = ptrs.get(e.pointerId); const cur = [e.clientX, e.clientY]; ptrs.set(e.pointerId, cur);
      if (ptrs.size === 1) {
        const r = svg.getBoundingClientRect(); const dx = cur[0] - prev[0], dy = cur[1] - prev[1];
        moved += Math.abs(dx) + Math.abs(dy);
        vb[0] -= dx / r.width * vb[2]; vb[1] -= dy / r.height * vb[3]; clamp(); apply();
      } else if (ptrs.size === 2) {
        const [a, b] = [...ptrs.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (pinch0) { zoomAt(d / pinch0, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); moved += 99; }
        pinch0 = d;
      }
    });
    const up = e => {
      const wasTap = ptrs.size === 1 && moved < 8;
      ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch0 = 0;
      if (wasTap && downName) select(downName); else if (wasTap) select(null);
    };
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', e => { ptrs.delete(e.pointerId); });

    // ---------- kijelölés ----------
    function select(name) {
      if (!name || !byName[name]) { sel.setAttribute('d', ''); info.className = 'kmap-info card muted';
        info.textContent = 'Koppints egy megyére az adataiért.'; if (opts.onSelect) opts.onSelect(null); return; }
      const m = byName[name];
      sel.setAttribute('d', svg.querySelector(`#m${m.id}`).getAttribute('d'));
      const rg = regs[m.regio]; const rn = rg && rg.nev ? rg.nev : m.regio;
      info.className = 'kmap-info card';
      info.innerHTML = `<h3 style="margin:0 0 4px">${esc(m.nev)}</h3>
        <div class="muted">${esc(rn)} · ${esc(m.terep || '')}</div>
        <div style="margin-top:6px"><b>Nyersanyag:</b> ${esc(m.nyersanyag)} · <b>Népesség:</b> ${esc(m.nepesseg)}</div>
        <div style="margin-top:4px"><b>Szomszédok:</b> ${(m.szomszedok || []).map(esc).join(', ')}</div>
        ${opts.extra ? opts.extra(m) : ''}`;
      if (opts.onSelect) opts.onSelect(m);
    }
    return { select };
  }

  window.KarpatMap = { mount };
})();
