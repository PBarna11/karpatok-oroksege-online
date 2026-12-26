/* A Kárpátok öröksége – Tanuló mód (interaktív bemutató).  Használat: KarpatTanulo.mount(elem, { onBack }) */
(function () {
  'use strict';
  const MA = [[5, 6, 6], [20, 11, 8], [5, 13, 9]], MD = [[8, 4, 6], [14, 15, 12], [12, 6, 10]];
  const HP = { gy: 120, ag: 80, lo: 100 }, TY = ['gy', 'ag', 'lo'];
  const NM = { gy: 'Puskás', ag: 'Ágyús', lo: 'Lovas' }, EM = { gy: '🪖', ag: '💣', lo: '🐎' }, IC = { gy: 'gyalogos', ag: 'agyus', lo: 'lovas' };
  const SPEED = { gy: 1.3, ag: 0.8, lo: 2.6 }, UPK = { gy: 15, ag: 30, lo: 20 };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ico = (name, col, sz) => (window.KARPAT_IKONOK && window.KARPAT_IKONOK[name]) ? `<svg viewBox="-3 -5 38 38" width="${sz || 28}" height="${sz || 28}" style="overflow:visible;flex:none">${window.KARPAT_IKONOK[name].replace(/__C__/g, col || '#7a2e1d')}</svg>` : '';
  const uico = (k, sz) => ico(IC[k], '#7a2e1d', sz || 26);
  const img = (f, cap) => `<figure class="tn-fig"><img src="${f}.webp" alt="${esc(cap || '')}" loading="lazy">${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
  const note = (t, c) => `<div class="tn-note ${c || ''}">${t}</div>`;
  const $ = (r, s) => r.querySelector(s), $$ = (r, s) => [...r.querySelectorAll(s)];
  const fmt = n => Math.round(n).toLocaleString('hu-HU');

  const CSS = `
  .tn{max-width:640px;margin:0 auto;padding-bottom:30px}
  .tn h2{margin:6px 0 2px}.tn p{margin:8px 0}
  .tn-top{display:flex;align-items:center;gap:10px;padding:6px 0 10px;border-bottom:1px solid var(--line);margin-bottom:10px}
  .tn-top .back{background:none;border:0;color:var(--accent);font-size:1.5rem;cursor:pointer;padding:0 8px}
  .tn-top b{font-size:1.1rem;flex:1}
  .tn-ch{display:flex;align-items:center;gap:12px;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:8px 0;cursor:pointer}
  .tn-ch .e{font-size:1.8rem;width:2.2rem;text-align:center}.tn-ch b{display:block}.tn-ch small{color:var(--muted)}.tn-ch .ok{color:#2e9e4f;font-weight:700;margin-left:auto}
  .tn-bar{height:8px;background:var(--line);border-radius:4px;overflow:hidden;margin:6px 0 12px}.tn-bar i{display:block;height:100%;background:var(--accent)}
  .tn-card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin:8px 0}
  .tn-card h3{margin:0 0 4px;font-size:1.15rem}
  .tn-fig{margin:10px 0;text-align:center}.tn-fig img{max-width:100%;border-radius:12px;border:1px solid var(--line);box-shadow:0 2px 8px #0003}.tn-fig figcaption{font-size:.85rem;color:var(--muted);margin-top:4px}
  .tn-note{border-left:4px solid var(--gold);background:var(--bg);padding:8px 10px;border-radius:0 8px 8px 0;margin:10px 0;font-size:.95rem}.tn-note.good{border-color:#2e9e4f}.tn-note.warn{border-color:#d90429}
  .tn-pager{display:flex;align-items:center;gap:8px;position:sticky;bottom:0;background:var(--bg);padding:10px 0;border-top:1px solid var(--line);margin-top:14px}
  .tn-pager button{flex:1;padding:12px}.tn-pager .dots{display:flex;gap:5px;justify-content:center;flex:2}.tn-pager .dots i{width:9px;height:9px;border-radius:50%;background:var(--line)}.tn-pager .dots i.on{background:var(--accent)}
  .tn-demo{background:var(--card);border:2px solid var(--accent);border-radius:14px;padding:10px 12px;margin:12px 0}.tn-demo>.hd{font-size:.78rem;letter-spacing:.08em;text-transform:uppercase;color:var(--accent);font-weight:700;margin-bottom:6px}
  .tn-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:6px 0}.tn-row button{padding:8px 12px;font-size:.92rem}
  .tn-big{font-size:1.5rem;font-weight:700;color:var(--accent)}
  .tn-dots{display:flex;gap:6px;margin:6px 0}.tn-dots i{width:22px;height:22px;border-radius:50%;border:2.5px solid var(--accent)}.tn-dots i.on{background:var(--accent)}
  .tn-tbl{width:100%;border-collapse:collapse;font-size:.92rem}.tn-tbl th,.tn-tbl td{padding:5px 6px;border-bottom:1px solid var(--line);text-align:center}.tn-tbl th:first-child,.tn-tbl td:first-child{text-align:left}.tn-tbl td.hl{background:#f2c94c55;font-weight:700}
  .tn-g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.tn-g3>*{min-width:0}.tn-g3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
  .tn-t{background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:6px;text-align:center}.tn-t small{display:block;color:var(--muted);font-size:.75rem}.tn-t b{font-size:1.15rem}
  .tn-side{border:2px solid var(--line);border-radius:12px;padding:6px;min-width:0}.tn-side small{font-size:.78rem}.tn-side.a{border-color:#2e9e4f}.tn-side.d{border-color:#d90429}
  .tn-st{display:flex;align-items:center;gap:6px;margin:3px 0}.tn-st span.l{flex:1;min-width:0;display:flex;align-items:center;gap:3px;white-space:nowrap}.tn-st{font-size:.88rem}.tn-st button{width:30px;height:30px;padding:0;font-size:1.1rem;flex:none}
  .tn-hp{height:11px;border-radius:6px;background:#e3d6b5;overflow:hidden;margin:4px 0}.tn-hp i{display:block;height:100%;background:linear-gradient(90deg,#d94b3d,#e8a33a,#4a9d46)}
  .tn-log{font-size:.85rem;max-height:240px;overflow:auto}.tn-log div{padding:4px 0;border-bottom:1px solid var(--line)}
  .tn-q button{display:block;width:100%;text-align:left;margin:6px 0;background:var(--bg);color:var(--ink);border-color:var(--line)}.tn-q button.right{background:#2e9e4f;color:#fff;border-color:#2e9e4f}.tn-q button.wrong{background:#d90429;color:#fff;border-color:#d90429}
  .tn input[type=range]{width:100%;accent-color:var(--accent)}
  .pg{background:var(--card);border:2px solid var(--accent);border-radius:14px;padding:8px}
  .pg-res{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;font-size:.9rem;padding:4px 2px;border-bottom:1px solid var(--line)}.pg-res .big{font-size:1.15rem;font-weight:700;color:var(--accent)}
  .pg-ctl{display:flex;justify-content:space-between;align-items:center;padding:6px 2px}
  .pg-msg{background:var(--bg);border-left:4px solid var(--gold);border-radius:0 8px 8px 0;padding:6px 8px;font-size:.88rem;margin:4px 0 8px}
  .pg-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}
  .pg-t{border:2px solid var(--line);border-radius:10px;padding:4px;text-align:center;font-size:.78rem;line-height:1.2;min-height:78px;background:var(--bg);cursor:pointer}.pg-t b{display:block;font-size:.8rem}.pg-t small{display:block;color:var(--muted)}
  .pg-t.me{border-color:#2e9e4f;background:#2e9e4f1f}.pg-t.en{border-color:#d90429;background:#d904291a}.pg-t.fr{border-color:#8a8f98}.pg-t.on{outline:3px solid var(--gold)}
  .pg-ic{min-height:20px;display:flex;justify-content:center;align-items:center;gap:1px}.pg-n{font-weight:700;font-size:.8rem}
  .pg-tabs{display:flex;gap:4px;margin:8px 0}.pg-tabs button{flex:1;padding:8px 2px;font-size:.82rem;background:var(--bg);color:var(--ink);border-color:var(--line)}.pg-tabs button.on{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}
  .pg-h{margin-bottom:4px}.pg-pill{font-size:.75rem;color:#fff;border-radius:99px;padding:1px 9px}.pg-pill.me{background:#2e9e4f}.pg-pill.en{background:#d90429}.pg-pill.fr{background:#8a8f98}
  .pg-s{margin:12px 0 4px;font-size:.78rem;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
  .pg-row{display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid var(--line)}
  .pg-b{padding:9px 12px;font-size:.9rem}.pg-b.sm{padding:6px 10px;font-size:.85rem}.pg-b.atk{background:#b3261e;border-color:#b3261e}.pg-b:not(.sm){width:100%}.pg-row .pg-b,.pg-ctl .pg-b{width:auto}
  .pg-cs{display:inline-flex;flex-wrap:wrap;gap:3px;font-size:.78rem}.pg-cs span{background:var(--bg);border:1px solid var(--line);border-radius:99px;padding:0 6px}.pg-cs span.lack{border-color:#d90429;color:#d90429}
  .pg-why{display:block;color:#d90429;font-size:.74rem}.pg small.ok{display:block;color:#2e9e4f}
  .tn-slot{display:inline-flex;width:46px;height:46px;border:2px dashed var(--line);border-radius:10px;align-items:center;justify-content:center;margin:3px}.tn-slot.f{border-style:solid;border-color:var(--accent);background:var(--bg)}
  `;

  // ---------- szimulációs segédek (a szerverrel azonos képletek) ----------
  const effOf = (s, k) => Math.max(0, s.n[k] - s.d[k] / HP[k]);
  function dmgVec(own, enemy, M) { const e = TY.map(k => effOf(own, k)), o = TY.map(k => effOf(enemy, k)), tot = o[0] + o[1] + o[2], sh = tot > 1e-6 ? o.map(x => x / tot) : [1 / 3, 1 / 3, 1 / 3];
    return [0, 1, 2].map(y => e.reduce((q, n, x) => q + n * M[x][y] * sh[y], 0)); }
  function applyDmg(side, vec) { let lost = 0; TY.forEach((k, i) => { let d = vec[i]; if (side.n[k] <= 0) return; const before = side.n[k] * HP[k] - side.d[k]; d = Math.min(d, before); lost += d; side.d[k] += d; while (side.d[k] >= HP[k] - 1e-9 && side.n[k] > 0) { side.n[k]--; side.d[k] -= HP[k]; } if (side.n[k] <= 0) side.d[k] = 0; }); return lost; }
  const hpOfSide = s => ({ hp: TY.reduce((q, k) => q + s.n[k] * HP[k] - s.d[k], 0), max: TY.reduce((q, k) => q + s.max[k] * HP[k], 0) });
  const total = s => s.n.gy + s.n.ag + s.n.lo;

  // ---------- fejezetek ----------
  const CH = [];
  const add = (id, em, name, sub, pages) => CH.push({ id, em, name, sub, pages });

  add('cel', '🎯', 'A játék célja', 'Mit nyersz, és mi ér pontot?', [
    { h: 'Mi ez a játék?', html: () => `<p>Te a <b>történelmi Magyar Királyság</b> egyik vezetője vagy. A térképen <b>72 vármegye</b> van, ezeken osztozol a többi játékossal. Mindenkinek más <b>tisztsége</b> van (nagyúr, pénzügyminiszter, hadügyminiszter…), de a cél közös: a végén <b>a legtöbb pontot</b> gyűjtse össze az ember.</p>
      ${img('tan_terkep', 'A játékképernyő: fent a készleteid, alatta a kör és az akcióid, középen a térkép, alul a fülek.')}
      <p>A játék <b>aszinkron</b>: nem kell egyszerre ott ülni. Minden kör néhány óráig vagy napig tart, ezalatt bármikor lépsz, a gép gyűjti a többiek lépéseit.</p>` },
    { h: 'Mi ér pontot?', html: () => `<div class="tn-card"><div class="tn-g2"><div class="tn-t"><small>🗺️ Megye</small><b>2 + népesség</b></div><div class="tn-t"><small>🏛️ Épület</small><b>külön pont</b></div><div class="tn-t"><small>👷 Munkaerő</small><b>20 fő = 1 pont</b></div><div class="tn-t"><small>🪖 Egység</small><b>nem ér pontot</b></div></div></div>
      <p>A megyék a legfontosabbak: egy megye <b>3–7 pontot</b> ér a népességétől függően. Az épületek is pontot adnak (város 3, vár 5, kaszárnya 2, bank 1 + szint, apátság 2 + szint).</p>
      ${note('A <b>lázadó</b> megye nem ér pontot. A katonák önmagukban sem, de a hódításhoz és a védelemhez kellenek.', 'warn')}
      <p>A pontok állását a <b>🤝 Diplomácia</b> fül <b>Ranglistáján</b> látod. Mások pénzét és készletét nem látod, csak a pontjukat.</p>` },
    { h: 'Hogyan kezdődik?', html: () => `<p>A játék elején <b>3 megyéd</b> van (a nagyúrnak 2 fix + 1). A <b>letelepedéskor</b> megjelölöd a térképen, hol legyen a <b>városod</b>, és hova tegyél egy <b>extra puskást</b>. Minden megyédben már van 1 puskás.</p>
      ${note('Az indulás kb.: <b>500 PB</b> pénz (a PB a játék pénze), néhány nyersanyag és munkaerő. Ezt a készlet-sávon látod a képernyő tetején.', 'good')}
      ${img('tan_felso', 'Fent: pénz (PB), búza, fa, vasérc, szén, tégla, munkaerő. Alatta a kör és az akcióid.')}` }
  ]);

  add('kor', '⏱️', 'Kör és akciók', 'Mennyit tehetsz egy körben?', [
    { h: 'A kör', html: () => `<p>A játék <b>körökre</b> oszlik. Egy körnek van <b>határideje</b> (a játék szervezője állítja be: pár óra, 1 nap, vagy akár 2 nap). Amikor lejár, vagy mindenki befejezte, <b>új kör</b> indul, és újra van akciód.</p>
      <p>Ha <b>naponta</b> vagy <b>kétnaponta</b> váltó játékot kapsz, az új kör mindig <b>éjfélkor</b> indul.</p>
      ${note('Nem kell végig a telefonodat nézned. Lépj, amikor ráérsz, és a „Befejeztem a körömet” gombbal jelezd, ha végeztél. Értesítést kapsz, ha új kör kezdődik.', 'good')}` },
    { h: 'Az akciók', html: () => `<p>Egy körben <b>korlátozott számú akciód</b> van (általában 6). Az akció a tetteid „ára”. Ami nem fogy el, a kör végén <b>elvész</b>, tehát érdemes kihasználni.</p>
      <div class="tn-demo" id="d1"><div class="hd">Próbáld ki</div><div class="tn-dots" id="d1d"></div><div class="tn-row" id="d1b"></div><div id="d1m" class="tn-note">Koppints egy tevékenységre!</div><div class="tn-row"><button class="ghost" id="d1r">↺ Új kör (újra 6 akció)</button></div></div>`,
      init: r => { let left = 6; const acts = [['🎲 Termelés', 1], ['➜ Mozgatás', 1], ['🏗️ Építés', 1], ['⚖️ Állami vásárlás', 1], ['⚑ Egyesítés', 0], ['📦 Közös piac', 0], ['🏦 Bankbetét', 0]];
        const paint = (m) => { $(r, '#d1d').innerHTML = Array.from({ length: 6 }, (_, i) => `<i class="${i < left ? 'on' : ''}"></i>`).join(''); if (m) $(r, '#d1m').innerHTML = m; };
        $(r, '#d1b').innerHTML = acts.map((a, i) => `<button data-i="${i}">${a[0]}</button>`).join('');
        $$(r, '#d1b button').forEach(b => b.onclick = () => { const a = acts[b.dataset.i]; if (a[1] > left) return paint('Elfogyott az akciód! Várd meg az új kört, vagy végezz akció nélküli dolgot.'); left -= a[1]; paint(a[1] ? `${a[0]}: <b>−1 akció</b>. Marad: ${left}.` : `${a[0]}: <b>ingyen van</b>, nem fogy akció.`); });
        $(r, '#d1r').onclick = () => { left = 6; paint('Új kör: újra van 6 akciód.'); }; paint(); } },
    { h: 'Mi kerül akcióba?', html: () => `<div><div class="tn-card"><h3>⚡ Akció kell hozzá</h3><ul style="margin:0;padding-left:18px"><li>termelés (megyénként 1)</li><li>az adószint első rögzítése a körben</li><li>állami vásárlás (nyersanyagonként az első)</li><li>építés, fejlesztés, út, toborzás</li><li>minden mozgatás és támadás</li><li>személyközi ajánlat feladása / elfogadása</li><li>lázadás lepénzelése, lebontás</li></ul></div>
      <div class="tn-card"><h3>✅ Ingyen van</h3><ul style="margin:0;padding-left:18px"><li>egységek egyesítése, szétválasztása</li><li>közös piac</li><li>bank betét és kivétel</li><li>az adó további módosítása</li><li>diplomácia, üzenet, hírlapcikk</li></ul></div></div>
      ${note('Kell több akció? Az <b>➕ gombbal PB-ért</b> vehetsz extrát (körönként legfeljebb 6, egyre drágábban).', 'good')}` }
  ]);

  add('terkep', '🗺️', 'A térkép és a megyék', 'Hol mi van, és mit jelentenek a jelek?', [
    { h: 'Mozgás a térképen', html: () => `<p>A térképet <b>ujjal húzod</b>, <b>két ujjal nagyítod</b>. A <b>Megye keresése</b> mezőbe beírhatod egy megye nevét, és odaugrik. A <b>RÉTEGEK</b> gombbal ki- és bekapcsolhatod a domborzatot, a vizeket és a nyersanyag-jeleket.</p>
      ${img('tan_terkep', 'A saját megyéid zöldek. Más színek: más játékosok. A piros keret ellenséget jelent.')}
      <ul><li>🟢 <b>Zöld</b>: a te megyéid (a lovagrendi társaké más árnyalatú zöld).</li><li>🔴 <b>Piros</b>: háborús ellenfél.</li><li>🔵 <b>Kék</b>: békés szomszéd.</li><li>⚔️ <b>Keresztezett kardok</b>: itt csata folyik.</li><li>🔥 <b>Láng</b>: lázadás tört ki.</li></ul>` },
    { h: 'A megyepanel', html: () => `<p>Koppints egy megyére: <b>alulról feljön a panelje</b>. Itt látod a tulajdonost, a nyersanyagot, a népességet, a pontértéket, az adót, az épületeket és az egységeket. A fülei: <b>Alap</b>, <b>Építés</b>, <b>Toborzás</b>.</p>
      ${img('tan_megye', 'A megyepanel teteje. Lejjebb görgetve az épületek és az egységek listája jön.')}
      ${note('Az „i” betűs körökre koppintva mindig rövid magyarázatot kapsz. Ha egy szó vagy szám nem világos, nézd meg az „i”-t!', 'good')}` },
    { h: 'Népesség = építési hely', html: () => `<p>Minden megyének van <b>népessége</b> (1–5). Ez három dolgot jelent:</p><ul><li>annyi <b>épület</b> állhat benne, amennyi a népessége (az apátság bővíti),</li><li>a megye <b>adóját</b> és <b>pontértékét</b> is ez növeli,</li><li>a <b>gazdátlan megye elfoglalása</b> annál több sebzést okoz.</li></ul>
      ${note('Egy nagy népességű megye tehát értékesebb: több pont, több adó, több hely.', 'good')}` }
  ]);

  add('termeles', '🎲', 'Termelés', 'Honnan jön a nyersanyag?', [
    { h: 'Minden megye egy nyersanyagot ad', html: () => `<p>A megyéd <b>egyféle</b> nyersanyagot termel: 🌾 <b>búzát</b>, 🪵 <b>fát</b>, 🔩 <b>vasércet</b>, 🪨 <b>szenet</b> vagy 🧱 <b>téglát</b> (<b>Budapest</b> bármilyet adhat, te választod). A nyersanyag az építéshez és az egységekhez kell.</p>
      <p>A termeléshez a <b>🎲 Termelés</b> fülön a megye mellett a „Termel” gombot nyomod. <b>Megyénként körönként egyszer</b> lehet, és <b>1 akcióba</b> kerül.</p>
      ${img('tan_termeles', 'A Termelés fül: fent az adószint, lent a megyéid és a „Termel” gombok.')}` },
    { h: 'Kockadobás', html: () => `<p>A mennyiséget <b>kocka dönti el</b>: a dobás értékét megszorozzuk <b>5-tel</b> (alapbeállításban). Egy hatoldalú kockával tehát <b>5–30 tonna</b> jön. Néha több, néha kevesebb: ez a kockázat.</p>
      <div class="tn-demo"><div class="hd">Dobj te is!</div><div style="text-align:center"><div style="font-size:4rem;line-height:1" id="d2f">🎲</div><div class="tn-big" id="d2t">?</div></div><div class="tn-row" style="justify-content:center"><button id="d2b">🎲 Termelek (1 akció)</button></div><div class="muted" id="d2s" style="text-align:center;font-size:.88rem"></div></div>
      <p class="muted">A játék szervezője a szorzót és a kocka oldalszámát módosíthatja.</p>`,
      init: r => { const faces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅']; let sum = 0, n = 0; $(r, '#d2b').onclick = () => { let i = 0; const iv = setInterval(() => { $(r, '#d2f').textContent = faces[i++ % 6]; }, 70); setTimeout(() => { clearInterval(iv); const d = 1 + Math.floor(Math.random() * 6); $(r, '#d2f').textContent = faces[d - 1]; $(r, '#d2t').textContent = `${d} × 5 = ${d * 5} tonna`; sum += d * 5; n++; $(r, '#d2s').textContent = `${n} dobás átlaga: ${(sum / n).toFixed(1)} tonna`; }, 600); }; } },
    { h: 'Lázadó megye nem termel', html: () => `${note('Ha egy megyében <b>lázadás</b> tört ki, nem termel, nem ad adót és pontot. Erről a Lázadás fejezetben van szó.', 'warn')}<p>Érdemes <b>minden körben minden megyédet</b> termeltetni, amíg van akciód. Ez az egyik legjobb befektetés.</p>${note('Ha nincs elég akciód mindenre, a <b>vas</b> és a <b>szén</b> a ritkább: az építéshez és az ágyúsokhoz kell, ezek a legdrágábbak.', 'good')}` }
  ]);

  add('penz', '🪙', 'Pénz és adó', 'Honnan jön, és mire megy el?', [
    { h: 'A pénz folyamatosan csorog', html: () => `<p>A pénzt <b>PB</b>-nek hívjuk. Nem a kör végén kapod egyben: <b>folyamatosan csörgedezik</b> a készletedbe, ahogy telik az idő. Ezért a számláló mozog. A pénzre kattintva látod az <b>összesítőt</b>: mennyi a bevétel, és mennyi a kiadás.</p>
      <div class="tn-card"><h3>📈 Bevétel</h3><p style="margin:0">Minden megyéd <b>adója</b>: <b>népesség × 55 + épületek × 25</b> PB körönként (az adószinttől függően szorozva).</p><h3 style="margin-top:8px">📉 Kiadás</h3><ul style="margin:0;padding-left:18px"><li>⚔️ <b>hadsereg fenntartása</b>: puskás 15, ágyús 30, lovas 20 PB / kör</li><li>🏛️ <b>épületek fenntartása</b></li><li>🗺️ <b>közigazgatás</b>: a 3. megye fölött egyre drágább</li></ul></div>
      ${note('Nagy sereg = nagy kiadás. Ha túl sok katonád van és kevés az adód, a pénzed elfogy.', 'warn')}` },
    { h: 'Az adószint', html: () => `<p>Az adószintet a <b>🎲 Termelés</b> fül tetején a csúszkán állítod, <b>5 szint</b> közül. Magasabb adó = több pénz, de nagyobb eséllyel tör ki <b>lázadás</b>.</p>
      <div class="tn-demo"><div class="hd">Próbáld ki: egy 4 népességű megye, 1 épülettel</div><input type="range" min="0" max="4" value="2" id="d3r"><div class="tn-g3" style="margin-top:8px"><div class="tn-t"><small>Szint</small><b id="d3n"></b></div><div class="tn-t"><small>Bevétel / kör</small><b id="d3i"></b></div><div class="tn-t"><small>Lázadás esélye</small><b id="d3p"></b></div></div><div id="d3x" class="tn-note"></div></div>`,
      init: r => { const N = ['Nagyon alacsony', 'Alacsony', 'Normál', 'Magas', 'Nagyon magas'], MU = [0.5, 0.7, 1, 1.35, 1.7], RB = [0.5, 1, 4, 10, 18], base = 4 * 55 + 25; const p = () => { const i = +$(r, '#d3r').value; $(r, '#d3n').textContent = N[i]; $(r, '#d3i').textContent = fmt(base * MU[i]) + ' PB'; $(r, '#d3p').textContent = RB[i] + '%'; $(r, '#d3x').innerHTML = `Ha 6 megyéd van, 10 kör alatt várhatóan <b>${(6 * 10 * RB[i] / 100).toFixed(1).replace('.', ',')}</b> lázadás tör ki. A bevételed körönként ennyi: <b>${fmt(6 * base * MU[i])} PB</b>.`; }; $(r, '#d3r').oninput = p; p(); } },
    { h: 'Az adó beállítása', html: () => `<ul><li>A csúszkát húzd a kívánt szintre, majd nyomd meg az <b>OK – rögzítés</b> gombot.</li><li>Az első rögzítés a körben <b>1 akció</b>, utána a körben ingyen módosíthatod.</li><li>Az új adó <b>a következő körtől</b> hat.</li><li>A lázadás esélye <b>megyénként és körönként</b> külön számolódik.</li></ul>${note('Kezdőként a <b>Normál</b> szint biztonságos. Magas adót akkor használj, ha van katonád, aki leveri a lázadást, vagy szükséged van gyors pénzre.', 'good')}` }
  ]);

  add('bolt', '⚖️', 'Bolt és kereskedelem', 'Nyersanyag vétele, eladása, cseréje', [
    { h: 'Állami bolt', html: () => `<p>Az <b>⚖️ Kereskedelem</b> fül <b>Állami bolt</b> részén az államtól vehetsz nyersanyagot és munkaerőt. A készlet <b>nem végtelen</b>: a gazdátlan megyékből folyik be, és <b>mindenki közös</b> készletéből fogy. Minél többet vesz valaki, annál <b>drágább</b> lesz.</p>
      ${img('tan_kereskedelem', 'Állami bolt: nyersanyagonként a maradék készlet, az egységár és a vásárolt mennyiség.')}` },
    { h: 'Árlépcsők', html: () => `<p>Az ár <b>10 tonnánként lépcsőzik felfelé</b> abból, amit az adott körben vettél. A <b>bank</b> szintenként 10%-ot enged.</p>
      <div class="tn-demo"><div class="hd">Számold ki: mennyibe kerül?</div><div class="tn-row"><select id="d4s" style="flex:1"><option value="17,26,38,56">🪵 Fa</option><option value="34,51,77,112">🔩 Vasérc</option><option value="15,23,34,50">🌾 Búza</option><option value="21,32,47,69">🪨 Szén / 🧱 Tégla</option></select><input id="d4q" type="number" min="1" max="40" value="15" style="width:80px"> t</div><div class="tn-row">Bank szintje: <select id="d4b"><option value="0">nincs</option><option value="1">I. (−10%)</option><option value="2">II. (−20%)</option><option value="3">III. (−30%)</option></select></div><div class="tn-g2"><div class="tn-t"><small>Összesen</small><b id="d4t"></b></div><div class="tn-t"><small>Átlagár / tonna</small><b id="d4a"></b></div></div><small class="muted">Az alapárak ezek; a játék szervezője módosíthatja őket, az aktuálisat az Állami bolt fülön látod. Egy nyersanyagnál az első vásárlás a körben 1 akció, akárhány tonnára.</small></div>`,
      init: r => { const p = () => { const t = $(r, '#d4s').value.split(',').map(Number), q = Math.max(1, Math.min(40, +$(r, '#d4q').value || 1)), bk = +$(r, '#d4b').value; let c = 0; for (let i = 0; i < q; i++) c += Math.round(t[Math.min(3, Math.floor(i / 10))] * (1 - 0.1 * bk)); $(r, '#d4t').textContent = fmt(c) + ' PB'; $(r, '#d4a').textContent = (c / q).toFixed(1).replace('.', ',') + ' PB'; }; ['#d4s', '#d4q', '#d4b'].forEach(s => $(r, s).oninput = p); p(); } },
    { h: 'Munkaerő', html: () => `<p>Az <b>👷 munkaerő</b> kell minden épülethez és egységhez (1 fő mindegyikhez, és az építésnél több). Magától is jön: <b>minden saját megyéd után +1 fő</b> körönként. Az államtól is vehetsz, de <b>drágán</b>, és az ár nő, ahogy fogynak a gazdátlan megyék.</p>${note('A munkaerő is ér pontot: 20 fő = 1 pont.', 'good')}` },
    { h: 'Játékosok közti kereskedelem', html: () => `<div class="tn-g2"><div class="tn-card"><h3>🤝 Személyközi</h3><p style="margin:0">Ajánlatot küldesz <b>egy kiszemelt játékosnak</b>. Amit adsz, a feladáskor <b>zárolódik</b>. Ha a másik elfogadja, azonnal cserélődik. Feladás és elfogadás <b>1 akció</b>.</p></div><div class="tn-card"><h3>📦 Közös piac</h3><p style="margin:0"><b>Nyílt hirdetés</b>, bárki elfogadhatja. <b>Nem kerül akcióba.</b></p></div></div>
      <ul><li>Három kör után, ha senki nem fogadja el, visszakapod az árut.</li><li>Az államnak <b>5% illeték</b> jár (20 egység alatt nincs).</li><li>Legfeljebb 5 nyitott ajánlatod lehet.</li><li>A <b>lovagrendi társak</b> egymás között akció nélkül kereskednek.</li></ul>` }
  ]);

  add('epites', '🏗️', 'Építés', 'Mit érdemes építeni, és hova?', [
    { h: 'Az épületek', html: () => `<div class="tn-card" style="padding:6px 12px">${[['varos', 'Város', 'Alap épület. Bank, kaszárnya, kórház csak városba építhető. Tovább fejleszthető várrá.'], ['kaszarnya', 'Kaszárnya', 'Nélküle nem toborozhatsz egységet. Körönként 1 egységet tud felállítani.'], ['korhaz', 'Kórház', 'A sebesült egységek gyorsabban gyógyulnak (30 / 40 / 50 katona körönként, 10 helyett).'], ['bank', 'Bank', 'Betét pénzből vagy nyersanyagból kamattal, olcsóbb állami vásárlás.'], ['apatsag', 'Apátság', 'Több építési hely, segít leverni a lázadást, a 3. szinten a megye nem lázad fel.'], ['ut', 'Út', 'Két szomszédos, utas saját megye között azonnali a mozgás.']].map(x => `<div style="display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)">${ico(x[0], '#7a2e1d', 40)}<div><b>${x[1]}</b><br><small class="muted">${x[2]}</small></div></div>`).join('')}</div>
      ${img('tan_epites', 'Az Építés fül: koppints egy épületre a részletekért és az építéshez.')}` },
    { h: 'Építési hely', html: () => `<p>Egy megyében <b>annyi épület</b> állhat, amennyi a <b>népessége</b>. Az <b>apátság</b> bővíti a helyet. A <b>bank, kaszárnya és kórház</b> csak olyan megyébe építhető, ahol már van <b>város</b>.</p>
      <div class="tn-demo"><div class="hd">Építs ebben a megyében!</div><div class="tn-row">Népesség: <input type="range" min="1" max="5" value="3" id="d5p" style="flex:1"> <b id="d5n">3</b></div><div id="d5s"></div><div class="tn-row" id="d5b"></div><div id="d5m" class="tn-note">Építési hely a megyében: népesség = hely.</div><button class="ghost" id="d5r">↺ Lebontom mindet</button></div>`,
      init: r => { let b = []; const T = { varos: 'Város', kaszarnya: 'Kaszárnya', korhaz: 'Kórház', bank: 'Bank', apatsag: 'Apátság' };
        const cap = () => +$(r, '#d5p').value + b.filter(x => x === 'apatsag').length;
        const paint = m => { const c = cap(); $(r, '#d5n').textContent = $(r, '#d5p').value; $(r, '#d5s').innerHTML = Array.from({ length: c }, (_, i) => `<span class="tn-slot ${b[i] ? 'f' : ''}">${b[i] ? ico(b[i], '#7a2e1d', 34) : ''}</span>`).join(''); $(r, '#d5b').innerHTML = Object.keys(T).map(k => `<button data-k="${k}">${T[k]}</button>`).join(''); if (m) $(r, '#d5m').innerHTML = m;
          $$(r, '#d5b button').forEach(x => x.onclick = () => { const k = x.dataset.k; if (b.includes(k) && k !== 'apatsag') return paint('Ebből megyénként csak egy lehet.'); if (b.length >= cap() + (k === 'apatsag' ? 1 : 0)) return paint('<b>Nincs szabad hely.</b> Építs apátságot, vagy bontsd le valamelyik épületet.'); if (['kaszarnya', 'korhaz', 'bank'].includes(k) && !b.includes('varos')) return paint('<b>Városra</b> van szükség hozzá.'); b.push(k); paint(`${T[k]} megépült. Szabad hely: ${cap() - b.length}.`); }); };
        $(r, '#d5p').oninput = () => { b = b.slice(0, cap()); paint(); }; $(r, '#d5r').onclick = () => { b = []; paint('Minden lebontva.'); }; paint(); } },
    { h: 'Szintek, ár, lebontás', html: () => `<ul><li>A <b>szintes</b> épületek (város, kórház, bank, apátság) <b>fejleszthetők</b>: a szintek egymás után építhetők.</li><li>Építés ára: <b>PB + nyersanyag + munkaerő</b>. A pontos árat az épület <b>részletek</b> lapján látod, a hiányzó tétel pirosan jelenik meg.</li><li>Minden épület <b>fenntartása</b> pénzbe kerül.</li><li>Építés, fejlesztés, út: <b>1 akció</b>.</li><li><b>Lebontás</b>: 1 akció, a befektetés kb. <b>30%</b>-át visszakapod, és helyet szabadítasz.</li></ul>${note('Jó kezdés: <b>város → kaszárnya → bank</b>. A kaszárnya nélkül nincs seregfejlesztés, a bank pedig olcsóbbá teszi a vásárlást.', 'good')}` }
  ]);

  add('egysegek', '🪖', 'Egységek', 'Puskás, ágyús, lovas', [
    { h: 'A három egység', html: () => `<div class="tn-card" style="padding:6px 12px">${[['gy', 'Olcsó, kitartó, a hadsereg gerince. Védekezésben erős, de az ágyús támadása ellen gyenge.'], ['ag', 'Lassú és törékeny, de ő a legnagyobb tűzerejű: a puskásokat pusztítja. Drága, védd olcsóbb egységekkel.'], ['lo', 'Gyors, az ágyúsok réme. Puskások ellen gyenge. Gazdátlan megyét is jobb eséllyel foglal.']].map(x => `<div style="display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)">${uico(x[0], 44)}<div><b>${NM[x[0]]}</b> <span class="muted">· ${HP[x[0]]} katona · fenntartás ${UPK[x[0]]} PB/kör</span><br><small class="muted">${x[1]}</small></div></div>`).join('')}</div>
      <p><b>1 egység = egy „csapat”</b>, katonákból áll: a puskás 120, az ágyús 80, a lovas 100 katonából. A csatában a <b>katonák</b> esnek el, és amikor egy egységnyi katona elfogyott, az egység kiesik.</p>
      ${img('tan_egyseg', 'Az egységpanel: gombok (mozgatás, támadás, egyesítés, szétválasztás), életerő, részletek.')}` },
    { h: 'Ki kit győz le?', html: () => `<p>Minden egység <b>más értékkel</b> támad és védekezik az ellenfél mindhárom fajtája ellen. Az érték azt jelenti: <b>hány katonát pusztít el egy hadműveletben</b>.</p>
      <div class="tn-demo"><div class="hd">Válaszd ki az egységedet</div><div class="tn-row" id="d6b">${TY.map(k => `<button data-k="${k}">${EM[k]} ${NM[k]}</button>`).join('')}</div><table class="tn-tbl" id="d6t"></table><div id="d6m" class="tn-note"></div></div>`,
      init: r => { let sel = 'ag'; const paint = () => { const i = TY.indexOf(sel); $(r, '#d6t').innerHTML = `<tr><th>Ellenfél</th><th>⚔️ támadás</th><th>🛡️ védekezés</th></tr>` + TY.map((k, j) => `<tr><td>${uico(k, 22)} ${NM[k]}</td><td class="${MA[i].every(v => v <= MA[i][j]) ? 'hl' : ''}">${MA[i][j]}</td><td class="${MD[i].every(v => v <= MD[i][j]) ? 'hl' : ''}">${MD[i][j]}</td></tr>`).join('');
        const bestA = TY.map((_, j) => TY[MA.reduce((bi, row, x) => row[j] > MA[bi][j] ? x : bi, 0)]); $(r, '#d6m').innerHTML = `A <b>${NM[sel]}</b> a legerősebben a <b>${NM[TY[MA[i].indexOf(Math.max(...MA[i]))]].toLowerCase()}</b> ellen támad. Ellene a legjobb támadó: puskás ellen <b>${NM[bestA[0]].toLowerCase()}</b>, ágyús ellen <b>${NM[bestA[1]].toLowerCase()}</b>, lovas ellen <b>${NM[bestA[2]].toLowerCase()}</b>.`;
        $$(r, '#d6b button').forEach(b => b.style.outline = b.dataset.k === sel ? '3px solid var(--gold)' : ''); };
        $$(r, '#d6b button').forEach(b => b.onclick = () => { sel = b.dataset.k; paint(); }); paint(); } },
    { h: 'Összetett seregek', html: () => `<p>Az egységeket <b>egyesítheted</b> egy sereggé (ingyen). A sereg <b>értékei összeadódnak</b>, és gyorsaságuk az egységek átlaga. A csatában viszont <b>minden fajta külön számolódik</b>: külön életereje van, külön sérül.</p>${note('Ne tégy mindent egy lapra! Vegyes sereg (puskás védelem + ágyús tűzerő + lovas az ágyúk ellen) általában jobb, mint tiszta sereg.', 'good')}<p>A sereg összetételére (a színes sávra) koppintva az <b>egységenkénti részletek</b> nyílnak meg.</p>` }
  ]);

  add('mozgas', '➜', 'Mozgás', 'Hogyan jutnak el az egységek?', [
    { h: 'A mozgatás', html: () => `<p>Mozgatni így lehet: koppints az egységedre, <b>Mozgatás</b>, majd a kiemelt szomszéd megyékre. Több úticélt is adhatsz egymás után. Az egész útvonal <b>1 akció</b>. Idegen területre bevonulni <b>mindig támadás</b> (hadüzenet), kivéve társ területét.</p>
      <p>Az egység <b>nem azonnal ér oda</b>. Egy kör <b>5 szakaszra</b> oszlik, és minden szakasz végén az egység előrébb lép a nyíl mentén. Útközben <b>a sáv mutatja</b>, mennyi van hátra.</p>
      ${note('Útközben bármikor <b>leállíthatod</b> (⏹): az egység a következő megyében megáll.', 'good')}` },
    { h: 'Mennyi idő alatt ér oda?', html: () => `<p>Minden megyének van <b>átkelési költsége</b> (a terep és a megye mérete adja: hegyvidéken, nagy megyében több). Az egység <b>gyorsasága</b> megmondja, hány pontot tesz meg egy szakaszban.</p>
      <div class="tn-demo"><div class="hd">Számold ki</div><div class="tn-row">Megye költsége: <input type="range" id="d7c" min="1" max="8" value="3" style="flex:1"> <b id="d7cn"></b> pont</div><div class="tn-g3">${TY.map(k => `<div class="tn-t"><small>${uico(k, 22)} ${NM[k]}</small><input type="number" min="0" max="9" value="${k === 'gy' ? 2 : 0}" data-n="${k}" style="padding:4px;text-align:center"></div>`).join('')}</div><div class="tn-g3" style="margin-top:8px"><div class="tn-t"><small>Átlag-sebesség</small><b id="d7v"></b></div><div class="tn-t"><small>Szakasz</small><b id="d7s"></b></div><div class="tn-t"><small>Kör</small><b id="d7k"></b></div></div></div>`,
      init: r => { const p = () => { const c = +$(r, '#d7c').value, n = {}; $$(r, '[data-n]').forEach(i => n[i.dataset.n] = +i.value || 0); const t = TY.reduce((q, k) => q + n[k], 0); $(r, '#d7cn').textContent = c; if (!t) { $(r, '#d7v').textContent = '–'; $(r, '#d7s').textContent = '–'; $(r, '#d7k').textContent = '–'; return; } const v = TY.reduce((q, k) => q + n[k] * SPEED[k], 0) / t, per = Math.ceil(c / v - 1e-9); $(r, '#d7v').textContent = v.toFixed(2).replace('.', ','); $(r, '#d7s').textContent = per; $(r, '#d7k').textContent = '≈ ' + (per / 5).toFixed(1).replace('.', ','); }; $(r, '#d7c').oninput = p; $$(r, '[data-n]').forEach(i => i.oninput = p); p(); } },
    { h: 'Utak és átvonulás', html: () => `<ul><li><b>Út</b>: ha két szomszédos saját megyédben van út, köztük az egységek <b>azonnal</b> átérnek.</li><li><b>Társ</b> vagy <b>lovagrendi tag</b> területén hadüzenet nélkül átvonulhatsz.</li><li>Gazdátlan területen szabadon mozoghatsz. Békés átvonulásból nem lesz csata.</li><li><b>Visszavonulni</b> csatából mindig lehet, de csak <b>saját megyébe</b>, és menekülés közben az egységek kb. negyede elvész.</li></ul>` }
  ]);

  add('csata', '⚔️', 'Csata', 'Hogyan zajlik, és hogyan olvasd?', [
    { h: 'Hogyan indul a csata?', html: () => `<p>Csata akkor kezdődik, ha az egységed <b>ellenséges területre érkezik</b> (támadás), vagy ha két nem szövetséges játékos egysége <b>ugyanabba a gazdátlan megyébe</b> ér és valamelyikük támad. A térképen <b>keresztezett kardok</b> jelzik.</p><p>A csata <b>folyamatosan zajlik</b>, a kör váltásán át is. <b>Körönként 5 hadművelet</b> van, egyenletesen elosztva. Minden hadműveletben mindkét oldal <b>egyszerre</b> sebzi a másikat.</p>${img('tan_csata', 'A csatapanel teteje: kezdési idő, a következő hadművelet ideje, a két oldal.')}` },
    { h: 'Hadiszerencse', html: () => `<p>Minden hadművelet előtt mindkét oldal <b>±20%</b>-ot „dob” az erejére. Ezért a csata nem teljesen kiszámítható, még erősebb sereggel sem. A csatapanelen az <b>Összecsapások</b> listában látod, ki hány katonával sebzett többet (<b>+</b>) vagy kevesebbet (<b>−</b>) emiatt.</p>${img('tan_csata2', 'A veszteség, az elesett egységek, a Haderő lenyíló és az összecsapások listája.')}` },
    { h: 'Csatázz te is!', html: () => `<p>Ez a szimulátor <b>ugyanazokkal a képletekkel</b> számol, mint a játék. Állítsd össze a két sereget, és nézd, mi történik.</p>
      <div class="tn-demo" id="sim"><div class="hd">Csata-szimulátor</div><div class="tn-row" id="sp"><button data-p="1">⚖️ Egyenlő</button><button data-p="2">💣 Ágyús a puskások ellen</button><button data-p="3">🐎 Lovas az ágyúsok ellen</button><button data-p="4">🪖 Sok puskás</button></div><div class="tn-g2" id="ss"></div><div class="tn-row" style="margin-top:8px"><button id="s1">⚔️ 1 hadművelet</button><button id="s5">⏩ 1 kör (5)</button><button class="ghost" id="s0">↺ Újra</button></div><div id="sw" class="tn-note" style="display:none"></div><div class="tn-log" id="sl"></div></div>`,
      init: r => { let cfg = { a: { gy: 3, ag: 1, lo: 0 }, d: { gy: 2, ag: 1, lo: 1 } }, A, D, n = 0, logs = [];
        const mk = c => ({ n: { ...c }, max: { ...c }, d: { gy: 0, ag: 0, lo: 0 } });
        const reset = () => { A = mk(cfg.a); D = mk(cfg.d); n = 0; logs = []; $(r, '#sw').style.display = 'none'; paint(); };
        const sideH = (s, who, cl) => { const h = hpOfSide(s); return `<div class="tn-side ${cl}"><b>${who}</b><div class="tn-hp"><i style="width:${h.max ? Math.max(0, h.hp / h.max * 100) : 0}%"></i></div><small>❤️ ${fmt(h.hp)} / ${fmt(h.max)} katona</small>${TY.map(k => `<div class="tn-st"><span class="l">${uico(k, 20)} ${NM[k].slice(0,3)}.: <b>${s.n[k]}</b></span><button data-s="${cl}:${k}:-1" ${n ? 'disabled' : ''}>−</button><button data-s="${cl}:${k}:1" ${n ? 'disabled' : ''}>+</button></div>`).join('')}</div>`; };
        function paint() { $(r, '#ss').innerHTML = sideH(A, '⚔️ Támadó', 'a') + sideH(D, '🛡️ Védő', 'd'); $(r, '#sl').innerHTML = logs.slice().reverse().join(''); $$(r, '[data-s]').forEach(b => b.onclick = () => { const [cl, k, d] = b.dataset.s.split(':'), c = cfg[cl === 'a' ? 'a' : 'd']; c[k] = Math.max(0, Math.min(9, c[k] + +d)); reset(); }); }
        function op() { if (!total(A) || !total(D)) return false; n++; const la = 0.8 + 0.4 * Math.random(), ld = 0.8 + 0.4 * Math.random(), ea = dmgVec(A, D, MA).map(x => x * la), ed = dmgVec(D, A, MD).map(x => x * ld);
          const lD = applyDmg(D, ea), lA = applyDmg(A, ed), f = (hit, l) => { const b = Math.round(hit - hit / l); return (b >= 0 ? '+' : '−') + Math.abs(b); };
          logs.push(`<div><b>#${n}. hadművelet</b><br>⚔️ Támadó vesztesége: <b>${Math.round(lA)} katona</b><br>🛡️ Védő vesztesége: <b>${Math.round(lD)} katona</b><br>🍀 hadiszerencse: támadó <b>${f(lD, la)}</b>, védő <b>${f(lA, ld)}</b> katona</div>`);
          if (!total(A) || !total(D)) { const w = $(r, '#sw'); w.style.display = 'block'; w.innerHTML = !total(A) && !total(D) ? 'Mindkét sereg elpusztult.' : !total(D) ? '🏆 A <b>támadó</b> nyert!' : '🏆 A <b>védő</b> nyert!'; return false; } return true; }
        $(r, '#s1').onclick = () => { op(); paint(); }; $(r, '#s5').onclick = () => { for (let i = 0; i < 5; i++) if (!op()) break; paint(); }; $(r, '#s0').onclick = reset;
        const P = { 1: [{ gy: 3, ag: 1, lo: 0 }, { gy: 3, ag: 1, lo: 0 }], 2: [{ gy: 0, ag: 3, lo: 0 }, { gy: 4, ag: 0, lo: 0 }], 3: [{ gy: 0, ag: 0, lo: 3 }, { gy: 0, ag: 3, lo: 0 }], 4: [{ gy: 6, ag: 0, lo: 0 }, { gy: 2, ag: 2, lo: 0 }] };
        $$(r, '[data-p]').forEach(b => b.onclick = () => { cfg = { a: { ...P[b.dataset.p][0] }, d: { ...P[b.dataset.p][1] } }; reset(); }); reset(); } },
    { h: 'Veszteség, gyógyulás', html: () => `<ul><li>A veszteséget <b>katonában</b> számoljuk. Amikor egy egységnyi katona elfogyott egy fajtából (puskás 120, ágyús 80, lovas 100), az egység <b>kiesik</b>.</li><li>A sérült egység <b>gyengébben harcol</b>: az értékei az életerejével arányosan csökkennek.</li><li><b>Gyógyulás</b>: saját megyében, csata nélkül körönként <b>10 katona</b> egységenként, <b>kórházzal</b> 30 / 40 / 50.</li><li>Ha ketten támadják ugyanazt a védőt, a védő <b>tüze megoszlik</b> köztük.</li><li><b>Utánpótlást</b> küldhetsz a csatába szomszéd megyéből.</li><li><b>Terep</b> csak a mozgást befolyásolja, a csatát nem.</li></ul>${note('Védd a megyéidet <b>kaszárnyával és kórházzal</b>: a gyors utánpótlás és gyógyulás gyakran többet ér, mint a puszta létszám.', 'good')}` }
  ]);

  add('foglalas', '🏴', 'Gazdátlan megye elfoglalása', 'Terjeszkedés harc nélkül', [
    { h: 'Hogyan működik?', html: () => `<p>Ha egy megyének <b>nincs gazdája</b>, elfoglalhatod. Állj bele az egységeddel, majd az egység panelén nyomd meg az <b>Elfoglalás megkezdése</b> gombot. Ez nem csata, hanem <b>próbálkozások sora</b>: körönként 5 hadművelet, és mindegyik <b>külön esély</b> a sikerre.</p><p>Minden próbálkozás <b>megsebzi a seregedet</b> (6 + a megye népessége katona), tehát nem ingyenes. Egy nagyobb sereg előbb végez, és kevesebbet sebződik.</p>
      <div class="tn-demo"><div class="hd">Számold ki az esélyt</div><div class="tn-g3">${TY.map(k => `<div class="tn-t"><small>${uico(k, 22)} ${NM[k]}</small><input type="number" min="0" max="9" value="${k === 'gy' ? 2 : 0}" data-o="${k}" style="padding:4px;text-align:center"></div>`).join('')}</div><div class="tn-row">Megye népessége: <input type="range" min="1" max="5" value="3" id="d8p" style="flex:1"> <b id="d8n">3</b></div><div class="tn-g3"><div class="tn-t"><small>Esély / próbálkozás</small><b id="d8e"></b></div><div class="tn-t"><small>Várható próbálkozás</small><b id="d8a"></b></div><div class="tn-t"><small>Várható veszteség</small><b id="d8l"></b></div></div></div>`,
      init: r => { const p = () => { const o = {}; $$(r, '[data-o]').forEach(i => o[i.dataset.o] = +i.value || 0); const pop = +$(r, '#d8p').value; $(r, '#d8n').textContent = pop; const e = 1 - Math.pow(0.6, o.gy + o.ag + 1.5 * o.lo); if (e <= 0) { ['#d8e', '#d8a', '#d8l'].forEach(s => $(r, s).textContent = '–'); return; } $(r, '#d8e').textContent = Math.round(e * 100) + '%'; $(r, '#d8a').textContent = (1 / e).toFixed(1).replace('.', ','); $(r, '#d8l').textContent = Math.round((1 / e) * (6 + pop)) + ' katona'; }; $$(r, '[data-o]').forEach(i => i.oninput = p); $(r, '#d8p').oninput = p; p(); } },
    { h: 'Mire figyelj?', html: () => `<ul><li>A <b>lovas</b> többet számít (1,5 egységnek), ezért gazdátlan megyét ő foglal a leggyorsabban.</li><li>Egy-egy egységgel nem érdemes sorra elfoglalni a megyéket: a sebzés összeadódik.</li><li>A kész elfoglalás után a megye <b>a tiéd</b>: termel, adót ad, pontot ér. Ha többen akarják ugyanazt, <b>csata</b> lesz belőle.</li><li>Az elfoglalás közben a panelen látod a <b>próbálkozások számát</b> és a visszaszámlálást.</li></ul>` }
  ]);

  add('lazadas', '🔥', 'Lázadás', 'Mi történik, ha elégedetlen a nép?', [
    { h: 'Mi a lázadás?', html: () => `<p>Minden körben, <b>minden megyédre külön</b> dobunk, kitör-e lázadás. Az esélyt az <b>adószint</b> adja (0,5%–18%). A lázadó megye:</p><ul><li>nem termel, nem ad adót, nem ér pontot,</li><li>épületei nem működnek,</li><li>a benne álló egységek nem mozdulnak, és körönként sebződnek,</li><li>a szomszéd megyéidre <b>átterjedhet</b>,</li><li>ha <b>5 körig</b> nem verik le, <b>elszakad</b>, gazdátlan lesz.</li></ul>${note('A megyepanelen mindig látod: hányadik kör az 5-ből, a leverés esélyét és az átterjedés esélyét. A térképen 🔥 jelzi.', 'warn')}` },
    { h: 'Leverés', html: () => `<p>Két módon vetheted le:</p><ul><li><b>Magától</b>: a kör végén esély van rá, és <b>egységekkel jobb</b>.</li><li><b>Pénzzel</b>: <b>azonnal</b>, 1 akcióval: <b>150 + 100 × népesség</b> PB.</li></ul>
      <div class="tn-demo"><div class="hd">Számold ki</div><div class="tn-row">Egységek a megyében: <input type="range" min="0" max="4" value="1" id="d9u" style="flex:1"> <b id="d9n"></b></div><div class="tn-row">Népesség: <input type="range" min="1" max="5" value="3" id="d9p" style="flex:1"> <b id="d9q"></b></div><div class="tn-g2"><div class="tn-t"><small>Leverés esélye / kör</small><b id="d9e"></b></div><div class="tn-t"><small>Lecsendesítés pénzzel</small><b id="d9c"></b></div></div></div>
      ${note('Az <b>apátság</b> segít a leverésben, a 3. szinten pedig a megye <b>soha többé nem lázad fel</b>.', 'good')}`,
      init: r => { const p = () => { const u = +$(r, '#d9u').value, pop = +$(r, '#d9p').value; $(r, '#d9n').textContent = u; $(r, '#d9q').textContent = pop; $(r, '#d9e').textContent = (u === 0 ? 33 : Math.min(75, 50 + 12.5 * (u - 1))).toString().replace('.', ',') + '%'; $(r, '#d9c').textContent = (150 + 100 * pop) + ' PB'; }; $(r, '#d9u').oninput = p; $(r, '#d9p').oninput = p; p(); } }
  ]);

  add('diplo', '🤝', 'Diplomácia és hírek', 'Béke, háború, szövetség', [
    { h: 'Három állapot', html: () => `<div class="tn-card"><div class="tn-g3"><div class="tn-t" style="border-color:#2f6fe0"><b style="color:#2f6fe0">🕊️ Béke</b><small>alapállapot, nincs harc</small></div><div class="tn-t" style="border-color:#84cc16"><b style="color:#65a30d">🤝 Társ</b><small>átvonulhatsz egymáson</small></div><div class="tn-t" style="border-color:#d90429"><b style="color:#d90429">⚔️ Háború</b><small>egyoldalúan üzenhető</small></div></div></div><ul><li><b>Béke</b>: az alapállapot mindenkivel. Békés területre bevonulni hadüzenetet jelent.</li><li><b>Társ</b>: közös megegyezéssel jön létre. Átvonulhatsz egymás területén, de az egységeit nem látod.</li><li><b>Háború</b>: a másik hozzájárulása nélkül is üzenhető. Utána béke csak közös megegyezéssel lehet.</li></ul><p>Mindezt a <b>🤝 Diplomácia</b> fülön, a játékosra koppintva állítod.</p>` },
    { h: 'Lovagrend', html: () => `<p>A <b>lovagrend</b> a játékosok szorosabb szövetsége (legfeljebb <b>3 tag</b>). Jelentkezni lehet, az alapító dönt a felvételről. A tagok:</p><ul><li>látják egymás egységeit (úton lévőket is),</li><li>átvonulhatnak egymás területén,</li><li>egymás között <b>akció nélkül</b> kereskednek,</li><li>nem üzenhetnek háborút egymásnak (ehhez előbb ki kell lépni).</li></ul>${note('A térképen a lovagrendi társ egysége más árnyalatú zöld, a mozgása szaggatott vonal.', 'good')}` },
    { h: 'Hírlap és üzenetek', html: () => `<ul><li>A <b>📰 Napló</b> fülön <b>körönként</b> újságcikk-formában olvasod a fontos eseményeket: nagy vásárlások, lázadások, csaták.</li><li>Te is írhatsz <b>cikket</b> (körönként legfeljebb 3-at), amit mindenki lát.</li><li>A <b>saját napló</b> csak neked szól: termeléseid, vásárlásaid.</li><li>Játékosoknak <b>személyes üzenetet</b> a Ranglistáról küldhetsz.</li><li>A <b>🔔 csengő</b> az értesítéseket gyűjti: új kör, lázadás, békejavaslat.</li></ul>` }
  ]);

  add('start', '✅', 'Az első köröd', 'Összefoglaló és kvíz', [
    { h: 'Mit tegyél az első körben?', html: () => `<div class="tn-card"><ol style="margin:0;padding-left:20px"><li><b>Telepedj le</b>: jelöld meg a városod és az extra puskásod helyét.</li><li><b>Termelj</b> minden megyédben (🎲 fül).</li><li>Állítsd az <b>adót Normálra</b>.</li><li>Ha van pénzed és nyersanyagod: <b>kaszárnya</b> a városba.</li><li>Nézd át a <b>szomszédaidat</b> és a gazdátlan megyéket.</li><li>Fejezd be a köröd: <b>Befejeztem a körömet</b>.</li></ol></div>${note('Egy jó <b>arány</b>: kb. a pénz fele építésre és termelésre, negyede seregre, a maradék tartalék.', 'good')}<p>A későbbiekben a <b>Profilom</b>-ból bármikor visszajöhetsz ide.</p>` },
    { h: 'Kvíz', html: () => `<div class="tn-demo tn-q" id="q"></div>`,
      init: r => { const Q = [
        ['Mit tehetsz akció nélkül?', ['Építhetsz egy kaszárnyát', 'Egyesíthetsz két egységet', 'Mozgathatsz egy sereget'], 1, 'Az egyesítés és a szétválasztás ingyenes.'],
        ['Mit adhat egy megye termeléskor (alapbeállítás)?', ['1–6 tonnát', '5–30 tonnát', '50–100 tonnát'], 1, 'A dobás (1–6) szorzódik 5-tel.'],
        ['Mi történik magas adónál?', ['Kevesebb pénz, kevesebb lázadás', 'Több pénz, nagyobb lázadási esély', 'Semmi'], 1, 'Magasabb adó = több PB, de több lázadás.'],
        ['Hány épület állhat egy megyében?', ['Annyi, amennyi a népessége', 'Mindig 3', 'Korlátlan'], 0, 'Az apátság bővíti a helyet.'],
        ['Ki ellen a legerősebb az ágyús?', ['Puskás', 'Ágyús', 'Lovas'], 0, 'Az ágyús puskásokat pusztítja (20).'],
        ['Hová vonulhatsz vissza a csatából?', ['Bárhová', 'Csak saját megyébe', 'Sehová'], 1, 'És a menekülő egységek kb. negyede elvész.']];
        let i = 0, ok = 0; const show = () => { const q = Q[i]; if (!q) { $(r, '#q').innerHTML = `<div class="tn-big" style="text-align:center">${ok} / ${Q.length}</div><p style="text-align:center">${ok >= 5 ? '🏆 Remek, készen állsz a játékra!' : ok >= 3 ? 'Jó alap. Nézd át újra, ami kimaradt.' : 'Nézd át újra a fejezeteket, aztán próbáld újra!'}</p><div class="tn-row" style="justify-content:center"><button id="qr">↺ Újra</button></div>`; $(r, '#qr').onclick = () => { i = 0; ok = 0; show(); }; return; }
          $(r, '#q').innerHTML = `<div class="hd">${i + 1}. kérdés / ${Q.length}</div><b>${q[0]}</b>` + q[1].map((a, k) => `<button data-k="${k}">${a}</button>`).join('') + '<div id="qm"></div>';
          $$(r, '#q button[data-k]').forEach(b => b.onclick = () => { const k = +b.dataset.k; $$(r, '#q button[data-k]').forEach(x => { x.disabled = true; if (+x.dataset.k === q[2]) x.classList.add('right'); }); if (k !== q[2]) b.classList.add('wrong'); else ok++; $(r, '#qm').innerHTML = `<div class="tn-note ${k === q[2] ? 'good' : 'warn'}">${k === q[2] ? '✔ Helyes! ' : '✘ Nem egészen. '}${q[3]}</div><button id="qn">${i + 1 < Q.length ? 'Tovább ›' : 'Eredmény'}</button>`; $(r, '#qn').onclick = () => { i++; show(); }; }); };
        show(); } }
  ]);


  // ---------- próbajáték (lebutított, működő minta) ----------
  function miniGame(host) {
    const RI = { pb: '🪙', buza: '🌾', fa: '🪵', vas: '🔩', szen: '🪨', tegla: '🧱', w: '👷' }, RN = { buza: 'búza', fa: 'fa', vas: 'vasérc', szen: 'szén', tegla: 'tégla', pb: 'PB', w: 'munkaerő' };
    const BN = { varos: 'Város', kaszarnya: 'Kaszárnya', apatsag: 'Apátság' }, TN = ['Nagyon alacsony', 'Alacsony', 'Normál', 'Magas', 'Nagyon magas'], TM = [0.5, 0.7, 1, 1.35, 1.7], TR = [0.5, 1, 4, 10, 18];
    const BC = { varos: { pb: 200, buza: 2, szen: 1, tegla: 1, w: 1 }, kaszarnya: { pb: 150, fa: 2, vas: 1, szen: 1, tegla: 1, w: 1 }, apatsag: { pb: 200, buza: 1, fa: 1, szen: 1, tegla: 1, w: 1 } };
    const UC = { gy: { pb: 100, buza: 1, fa: 1, vas: 1, w: 1 }, ag: { pb: 200, fa: 1, vas: 2, szen: 1, w: 1 }, lo: { pb: 150, buza: 2, fa: 1, vas: 1, w: 1 } };
    const SHOPD = { buza: [15, 23, 34, 50], fa: [17, 26, 38, 56], vas: [34, 51, 77, 112], szen: [21, 32, 47, 69], tegla: [21, 32, 47, 69] };
    const U = (gy, ag, lo) => ({ n: { gy, ag, lo }, max: { gy, ag, lo }, d: { gy: 0, ag: 0, lo: 0 } });
    const C = (id, nev, res, pop, owner, b, u) => ({ id, nev, res, pop, owner, b, u, att: null, rebel: 0, prod: false, rec: false, occ: false, ops: 0 });
    let S;
    const fresh = () => ({ round: 7, left: 6, money: 1200, res: { buza: 20, fa: 25, vas: 15, szen: 20, tegla: 20 }, workers: 18, tax: 2, taxSet: false, bought: {}, bq: { buza: 5, fa: 5, vas: 5, szen: 5, tegla: 5 }, sel: 5, tab: 'megye', log: [], snd: { gy: 0, ag: 0, lo: 0 }, tv: null,
      msg: 'Ez egy mintaállás a 7. körből. Koppints egy megyére, és próbálj ki bármit!',
      c: [C(0, 'Komárom', 'szen', 2, 'me', [], U(1, 0, 0)), C(1, 'Pest', 'buza', 4, 'me', ['varos'], U(2, 0, 0)), C(2, 'Heves', 'fa', 3, null, [], U(0, 0, 0)), C(3, 'Borsod', 'vas', 3, 'en', ['varos'], U(2, 1, 0)),
        C(4, 'Veszprém', 'tegla', 2, 'me', [], U(1, 0, 0)), C(5, 'Fejér', 'fa', 3, 'me', ['varos', 'kaszarnya'], U(2, 1, 0)), C(6, 'Tolna', 'buza', 2, null, [], U(0, 0, 0)), C(7, 'Bács', 'vas', 3, 'en', [], U(2, 0, 0))] });
    S = fresh();
    const nbr = (a, b) => { const ca = a % 4, cb = b % 4, ra = Math.floor(a / 4), rb = Math.floor(b / 4); return Math.abs(ca - cb) + Math.abs(ra - rb) === 1; };
    const mine = c => c.owner === 'me', myU = c => c.owner === 'en' ? c.att : c.u, tot = u => u ? u.n.gy + u.n.ag + u.n.lo : 0;
    const have = k => k === 'pb' ? Math.floor(S.money) : k === 'w' ? S.workers : S.res[k];
    const lack = cost => Object.keys(cost).filter(k => have(k) < cost[k]);
    const pay = cost => Object.keys(cost).forEach(k => { if (k === 'pb') S.money -= cost.pb; else if (k === 'w') S.workers -= cost.w; else S.res[k] -= cost[k]; });
    const chips = cost => '<span class="pg-cs">' + Object.keys(cost).map(k => `<span class="${have(k) < cost[k] ? 'lack' : ''}">${RI[k]}${cost[k]}</span>`).join('') + '</span>';
    const cap = c => c.pop + (c.b.includes('apatsag') ? 1 : 0);
    const log = t => { S.log.unshift('<b>' + S.round + '. kör</b> · ' + t); S.log = S.log.slice(0, 40); };
    const say = t => { S.msg = t; };
    const spend = () => { if (S.left < 1) { say('⚠️ Elfogyott az akciód! Nyomd meg az „Új kör” gombot.'); return false; } S.left--; return true; };
    const hpT = u => hpOfSide(u);
    const unitLine = u => u && tot(u) ? TY.filter(k => u.n[k]).map(k => `${uico(k, 18)}<b>${u.n[k]}</b>`).join(' ') : '<span class="muted">nincs egység</span>';
    function tierPrice(res, used) { return SHOPD[res][Math.min(3, Math.floor(used / 10))]; }
    function op(c) {
      const A = c.att, D = c.u; if (!tot(A) || !tot(D)) return false;
      const la = 0.8 + 0.4 * Math.random(), ld = 0.8 + 0.4 * Math.random(), ea = dmgVec(A, D, MA).map(x => x * la), ed = dmgVec(D, A, MD).map(x => x * ld);
      const lD = applyDmg(D, ea), lA = applyDmg(A, ed); c.ops++;
      log(`⚔️ ${c.nev}, ${c.ops}. hadművelet: a te veszteséged <b>${Math.round(lA)}</b>, az ellenfélé <b>${Math.round(lD)}</b> katona.`);
      if (!tot(D)) { c.owner = 'me'; ['gy', 'ag', 'lo'].forEach(k => { D.n[k] = A.n[k]; D.max[k] = A.max[k]; D.d[k] = A.d[k]; }); c.att = null; c.ops = 0; c.rebel = 0; log(`🏆 <b>${c.nev}</b> a tiéd lett!`); say(`🏆 Elfoglaltad: ${c.nev}!`); return false; }
      if (!tot(A)) { c.att = null; c.ops = 0; log(`💀 A támadásod elbukott: ${c.nev}.`); say(`💀 A seregedet legyőzték itt: ${c.nev}.`); return false; }
      return true;
    }
    function occupy(c) {
      for (let i = 0; i < 5 && c.occ && !c.owner; i++) {
        const u = c.u, e = TY.map(k => effOf(u, k)), p = 1 - Math.pow(0.6, e[0] + e[1] + 1.5 * e[2]);
        if (Math.random() < p) { c.owner = 'me'; c.occ = false; log(`🏴 Elfoglaltad: <b>${c.nev}</b> (${i + 1}. próbálkozásra).`); say(`🏴 Elfoglaltad: ${c.nev}!`); return; }
        const et = e[0] + e[1] + e[2], dm = 6 + c.pop; applyDmg(u, e.map(x => dm * x / et));
        if (!tot(u)) { c.occ = false; log(`💀 Az elfoglaláshoz küldött seregedet felőrölte a vidék: ${c.nev}.`); say('💀 A sereged elfogyott.'); return; }
      }
      if (c.occ) { log(`🏴 ${c.nev}: az elfoglalás nem sikerült még, folytatódik.`); say('🏴 Nem sikerült még. Az elfoglalás az új körben automatikusan folytatódik.'); }
    }
    function newRound() {
      let inc = 0, upk = 0; const ev = [];
      S.c.forEach(c => { if (c.att) { for (let i = 0; i < 5; i++) if (!op(c)) break; } if (!c.owner && c.occ) occupy(c); });
      S.c.forEach(c => { if (mine(c) && !c.rebel) inc += (c.pop * 55 + c.b.length * 25) * TM[S.tax]; });
      S.c.forEach(c => { [c.u, c.att].forEach(u => { if (u && (mine(c) || !c.owner || c.owner === 'en' && u === c.att)) upk += u.n.gy * 15 + u.n.ag * 30 + u.n.lo * 20; }); });
      S.money = Math.max(0, S.money + inc - upk); const own = S.c.filter(mine); S.workers += own.length;
      own.forEach(c => {
        if (c.rebel) { const n = tot(c.u), pr = n === 0 ? 0.33 : Math.min(0.75, 0.5 + 0.125 * (n - 1)); if (Math.random() < pr) { c.rebel = 0; ev.push(`🛡️ ${c.nev}: a lázadást leverték.`); } else { c.rebel++; if (c.rebel >= 5) { c.owner = null; c.rebel = 0; ev.push(`💔 ${c.nev} elszakadt!`); } else ev.push(`🔥 ${c.nev}: a lázadás folytatódik (${c.rebel}/5).`); } }
        else if (Math.random() < TR[S.tax] / 100 * (c.b.includes('apatsag') ? 0.5 : 1)) { c.rebel = 1; ev.push(`🔥 Lázadás tört ki: ${c.nev}!`); }
      });
      S.c.forEach(c => { [c.u, c.att].forEach(u => { if (u && (mine(c) || !c.owner)) TY.forEach(k => { u.d[k] = Math.max(0, u.d[k] - 10 * u.n[k]); }); }); c.prod = false; c.rec = false; });
      S.round++; S.left = 6; S.taxSet = false; S.bought = {}; S.tv = null;
      log(`🔔 Új kör: bevétel <b>+${fmt(inc)}</b> PB, fenntartás <b>−${fmt(upk)}</b> PB, +${own.length} munkaerő.` + (ev.length ? ' ' + ev.join(' ') : ''));
      say(`🔔 ${S.round}. kör: újra 6 akciód van. Bevétel +${fmt(inc)} PB, fenntartás −${fmt(upk)} PB.` + (ev.length ? ' ' + ev.join(' ') : ''));
    }
    const sel = () => S.c[S.sel];
    function act(a) {
      const c = sel(), [k, x, y] = a.split(':');
      if (k === 'newround') return newRound();
      if (k === 'reset') { S = fresh(); return; }
      if (k === 'tab') { S.tab = x; return; }
      if (k === 'sel') { S.sel = +x; S.snd = { gy: 0, ag: 0, lo: 0 }; return; }
      if (k === 'prod') { if (c.prod || c.rebel || !mine(c)) return; if (!spend()) return; const d = 1 + Math.floor(Math.random() * 6); S.res[c.res] += d * 5; c.prod = true; log(`🎲 ${c.nev}: dobás ${d} → +${d * 5} t ${RN[c.res]}.`); return say(`🎲 Dobás: ${d} → +${d * 5} t ${RN[c.res]} (${c.nev}).`); }
      if (k === 'build') { const cost = BC[x]; if (lack(cost).length) return say('Nincs elég: ' + lack(cost).map(z => RN[z]).join(', ') + '.'); if (!spend()) return; pay(cost); c.b.push(x); log(`🏗️ ${c.nev}: ${BN[x]} megépült.`); return say(`🏗️ Megépült: ${BN[x]} (${c.nev}).`); }
      if (k === 'rec') { const cost = UC[x]; if (lack(cost).length) return say('Nincs elég: ' + lack(cost).map(z => RN[z]).join(', ') + '.'); if (!spend()) return; pay(cost); c.u.n[x]++; c.u.max[x]++; c.rec = true; log(`🪖 ${c.nev}: új ${NM[x].toLowerCase()} toborozva.`); return say(`🪖 Toborozva: ${NM[x]} (${c.nev}).`); }
      if (k === 'sup') { const cost = 150 + 100 * c.pop; if (S.money < cost) return say('Nincs elég PB.'); if (!spend()) return; S.money -= cost; c.rebel = 0; log(`💰 ${c.nev}: lázadás lecsendesítve (${cost} PB).`); return say('💰 A lázadás véget ért.'); }
      if (k === 'snd') { const u = myU(c), cur = S.snd[x] + (+y); S.snd[x] = Math.max(0, Math.min(u ? u.n[x] : 0, cur)); return; }
      if (k === 'move') { const t = S.c[+x], src = myU(c), n = tot(src); const q = S.snd; const q0 = q.gy + q.ag + q.lo; if (!q0) return say('Előbb válaszd ki, hány egységet küldesz (+ gombok).'); if (c.owner === 'en' && t.owner !== 'me') return say('Csatából csak saját megyébe vonulhatsz vissza.');
        if (!spend()) return;
        const part = U(0, 0, 0); TY.forEach(z => { const m = q[z], on = src.n[z]; if (!m) return; const dm = on ? src.d[z] * m / on : 0; part.n[z] = m; part.max[z] = m; part.d[z] = dm; src.n[z] -= m; src.max[z] -= m; src.d[z] -= dm; if (src.n[z] <= 0) src.d[z] = 0; });
        S.snd = { gy: 0, ag: 0, lo: 0 }; const addTo = (dst, u) => TY.forEach(z => { dst.n[z] += u.n[z]; dst.max[z] += u.max[z]; dst.d[z] += u.d[z]; });
        if (t.owner === 'en') { if (!t.att) { t.att = U(0, 0, 0); t.ops = 0; } addTo(t.att, part); log(`⚔️ Megtámadtad: ${t.nev}.`); say(`⚔️ Támadás: ${t.nev}. A csata a „Hadművelet” gombbal (vagy az új körben) zajlik.`); } else { addTo(t.u, part); log(`➜ Egység átmozgatva: ${t.nev}.`); say(`➜ Az egység megérkezett: ${t.nev}. (A játékban ez több szakaszig tart.)`); }
        S.sel = t.id; return; }
      if (k === 'occ') { if (tot(c.u) < 1) return; if (!spend()) return; c.occ = true; return occupy(c); }
      if (k === 'opstep') { if (c.att) op(c); return; }
      if (k === 'taxok') { const lv = S.tv == null ? S.tax : S.tv; if (lv === S.tax) return say('Húzd a csúszkát másik szintre, utána nyomd meg az OK-t.'); if (!S.taxSet && !spend()) return; S.taxSet = true; S.tax = lv; log(`💰 Adószint: ${TN[lv]}.`); return say(`Adószint: ${TN[lv]}. (A mintában azonnal hat, a játékban a következő körtől.)`); }
      if (k === 'buy') { const q = Math.max(1, Math.floor(+S.bq[x] || 1)), used = S.bought[x] || 0; let cost = 0; for (let i = used; i < used + q; i++) cost += tierPrice(x, i); if (S.money < cost) return say('Nincs elég PB.'); if (used === 0 && !spend()) return; S.money -= cost; S.res[x] += q; S.bought[x] = used + q; log(`⚖️ Vásároltál ${q} t ${RN[x]}-t ${fmt(cost)} PB-ért.`); return say(`⚖️ +${q} t ${RN[x]} (${fmt(cost)} PB).` + (used === 0 ? '' : ' (Ez a nyersanyag már vásárolt a körben, ezért nem fogyott akció.)')); }
    }
    function paint() {
      const c = sel(), bt = S.tab;
      const tiles = S.c.map(t => {
        const cl = t.owner === 'me' ? 'me' : t.owner === 'en' ? 'en' : 'fr', u = myU(t), n = tot(u) + (t.owner === 'en' ? tot(t.u) : 0);
        return `<div class="pg-t ${cl} ${t.id === S.sel ? 'on' : ''}" data-pa="sel:${t.id}"><b>${t.nev}</b><small>${RI[t.res] || ''} · 👥${t.pop}</small><div class="pg-ic">${t.b.map(b => ico(b, '#7a2e1d', 18)).join('')}${t.rebel ? '🔥' : ''}${t.att ? '⚔️' : ''}${t.occ ? '🏴' : ''}</div><div class="pg-n">${tot(myU(t)) ? '🪖' + tot(myU(t)) : ''}${t.owner === 'en' ? ' <span style="color:#d90429">🪖' + tot(t.u) + '</span>' : ''}</div></div>`; }).join('');
      let body = '';
      if (bt === 'megye') {
        const own = mine(c), mu = myU(c), up = c.owner === 'en' ? c.u : null, st = c.owner === 'me' ? 'a tiéd' : c.owner === 'en' ? 'ellenség' : 'gazdátlan';
        body += `<div class="pg-h"><b>${c.nev}</b> <span class="pg-pill ${c.owner === 'me' ? 'me' : c.owner === 'en' ? 'en' : 'fr'}">${st}</span> <small class="muted">${RI[c.res]} ${RN[c.res]} · 👥 ${c.pop} népesség · ⭐ ${2 + c.pop} pont</small></div>`;
        if (c.rebel) body += note(`🔥 <b>Lázadás</b> (${c.rebel}/5): nem termel, nem ad adót.`, 'warn') + `<button data-pa="sup" class="pg-b">💰 Lecsendesítés: ${150 + 100 * c.pop} PB · 1 akció</button>`;
        if (own) {
          const why = c.rebel ? 'lázadás miatt nem termel' : c.prod ? 'ebben a körben már termelt' : '';
          body += `<h4 class="pg-s">Termelés</h4><button class="pg-b" data-pa="prod" ${why ? 'disabled' : ''}>🎲 Termel: ${RI[c.res]} ${RN[c.res]} · 1 akció</button>${why ? `<small class="pg-why">${why}</small>` : ''}`;
          body += `<h4 class="pg-s">Építés <small class="muted">(hely: ${c.b.length}/${cap(c)})</small></h4>` + Object.keys(BC).map(b => { const dup = c.b.includes(b), full = c.b.length >= cap(c) + (b === 'apatsag' ? 1 : 0), needC = b === 'kaszarnya' && !c.b.includes('varos'), l = lack(BC[b]); const why = c.rebel ? 'lázadó megye' : dup ? 'már megvan' : needC ? 'városra van szükség' : full ? 'nincs szabad hely' : l.length ? 'hiányzik: ' + l.map(z => RN[z]).join(', ') : '';
            return `<div class="pg-row">${ico(b, '#7a2e1d', 30)}<div style="flex:1"><b>${BN[b]}</b> ${dup ? '' : chips(BC[b])}${why && !dup ? `<small class="pg-why">${why}</small>` : ''}${dup ? '<small class="ok">✓ megvan</small>' : ''}</div><button class="pg-b sm" data-pa="build:${b}" ${why ? 'disabled' : ''}>Épít</button></div>`; }).join('');
          if (c.b.includes('kaszarnya')) body += `<h4 class="pg-s">Toborzás <small class="muted">(kaszárnyánként körönként 1)</small></h4>` + TY.map(k => { const l = lack(UC[k]), why = c.rec ? 'ebben a körben már toborzott' : c.rebel ? 'lázadó megye' : l.length ? 'hiányzik: ' + l.map(z => RN[z]).join(', ') : '';
            return `<div class="pg-row">${uico(k, 30)}<div style="flex:1"><b>${NM[k]}</b> ${chips(UC[k])}${why ? `<small class="pg-why">${why}</small>` : ''}</div><button class="pg-b sm" data-pa="rec:${k}" ${why ? 'disabled' : ''}>Toboroz</button></div>`; }).join('');
        }
        body += `<h4 class="pg-s">Egységek itt</h4><div>${own || !c.owner ? unitLine(c.u) : (c.att ? 'Te: ' + unitLine(c.att) + '<br>Ellenfél: ' + unitLine(c.u) : 'Ellenfél: ' + unitLine(c.u))}</div>`;
        if (mu && tot(mu)) {
          const hp = hpT(mu); body += `<div class="tn-hp"><i style="width:${hp.max ? hp.hp / hp.max * 100 : 0}%"></i></div><small class="muted">❤️ ${fmt(hp.hp)} / ${fmt(hp.max)} katona</small>`;
          body += `<h4 class="pg-s">Mozgatás / támadás <small class="muted">· 1 akció</small></h4><div class="pg-snd">${TY.filter(k => mu.n[k]).map(k => `<div class="tn-st"><span class="l">${uico(k, 20)} ${NM[k]}: <b>${S.snd[k]}</b> / ${mu.n[k]}</span><button data-pa="snd:${k}:-1">−</button><button data-pa="snd:${k}:1">+</button></div>`).join('')}</div>`;
          body += '<div class="pg-row" style="flex-wrap:wrap">' + S.c.filter(t => nbr(t.id, c.id)).map(t => `<button class="pg-b sm ${t.owner === 'en' ? 'atk' : ''}" data-pa="move:${t.id}">${t.owner === 'en' ? '⚔️ Támad: ' : t.owner === 'me' ? '➜ ' : '➜ '}${t.nev}${t.owner === null ? ' (gazdátlan)' : ''}</button>`).join('') + '</div>';
          if (!c.owner) body += `<button class="pg-b" data-pa="occ" style="margin-top:6px">🏴 Elfoglalás megkezdése · 1 akció</button><small class="muted" style="display:block">Esély / próbálkozás: <b>${Math.round((1 - Math.pow(0.6, effOf(c.u, 'gy') + effOf(c.u, 'ag') + 1.5 * effOf(c.u, 'lo'))) * 100)}%</b>, körönként 5 próbálkozás.${c.occ ? ' <b>Folyamatban.</b>' : ''}</small>`;
        }
        if (c.att && c.owner === 'en') { const a = hpT(c.att), d = hpT(c.u);
          body += `<h4 class="pg-s">⚔️ Csata folyik</h4><div class="tn-g2"><div class="tn-side a"><b>Te</b><div class="tn-hp"><i style="width:${a.max ? a.hp / a.max * 100 : 0}%"></i></div><small>❤️ ${fmt(a.hp)} / ${fmt(a.max)}</small><div>${unitLine(c.att)}</div></div><div class="tn-side d"><b>Ellenfél</b><div class="tn-hp"><i style="width:${d.max ? d.hp / d.max * 100 : 0}%"></i></div><small>❤️ ${fmt(d.hp)} / ${fmt(d.max)}</small><div>${unitLine(c.u)}</div></div></div><button class="pg-b" data-pa="opstep" style="margin-top:6px">⚔️ 1 hadművelet (ingyen, a próbában)</button><small class="muted" style="display:block">A játékban a hadműveletek maguktól zajlanak, körönként 5.</small>`; }
      } else if (bt === 'ado') {
        const lv = S.tv == null ? S.tax : S.tv, base = S.c.filter(t => mine(t) && !t.rebel).reduce((q, t) => q + t.pop * 55 + t.b.length * 25, 0);
        body += `<h4 class="pg-s">Adószint</h4><input type="range" min="0" max="4" value="${lv}" id="pgtax"><div class="tn-g3" style="margin-top:6px"><div class="tn-t"><small>Szint</small><b id="pgt1">${TN[lv]}</b></div><div class="tn-t"><small>Bevétel / kör</small><b id="pgt2">${fmt(base * TM[lv])}</b></div><div class="tn-t"><small>Lázadás / megye</small><b id="pgt3">${TR[lv]}%</b></div></div><button class="pg-b" data-pa="taxok" style="margin-top:8px">OK – rögzítés · ${S.taxSet ? 'ingyen (már rögzítettél)' : '1 akció'}</button>`;
        body += `<small class="muted" style="display:block;margin-top:6px">Fenntartás: puskás 15, ágyús 30, lovas 20 PB / kör.</small>`;
      } else if (bt === 'bolt') {
        body += `<p class="muted" style="margin:6px 0">Az első vásárlás egy nyersanyagból a körben 1 akció, utána ugyanabból ingyen. Az ár 10 tonnánként lép.</p>` + Object.keys(SHOPD).map(r => { const used = S.bought[r] || 0, q = Math.max(1, Math.floor(+S.bq[r] || 1)); let cost = 0; for (let i = used; i < used + q; i++) cost += tierPrice(r, i);
          return `<div class="pg-row">${RI[r]}<div style="flex:1"><b>${RN[r]}</b> <small class="muted">egységár ${tierPrice(r, used)} PB/t · vásárolt ${used} t</small></div><input type="number" min="1" max="40" value="${S.bq[r]}" data-bq="${r}" style="width:62px;padding:6px"><button class="pg-b sm" data-pa="buy:${r}" ${S.money < cost ? 'disabled' : ''}>${fmt(cost)} PB</button></div>`; }).join('');
      } else body += `<div class="tn-log" style="max-height:320px">${S.log.map(l => `<div>${l}</div>`).join('') || '<p class="muted">Még nincs bejegyzés.</p>'}</div>`;
      const dots = Array.from({ length: 6 }, (_, i) => `<i class="${i < S.left ? 'on' : ''}"></i>`).join('');
      host.innerHTML = `<div class="pg"><div class="pg-res"><span class="big">🪙 ${fmt(S.money)}</span>${Object.keys(S.res).map(k => `<span>${RI[k]} ${S.res[k]}</span>`).join('')}<span>👷 ${S.workers}</span></div>
        <div class="pg-ctl"><div><b>${S.round}. kör</b><div class="tn-dots" style="margin:2px 0">${dots}</div></div><div style="text-align:right"><b>${S.left}/6</b> akció<br><button data-pa="newround" class="pg-b sm">🔔 Új kör</button></div></div>
        <div class="pg-msg">${S.msg}</div><div class="pg-grid">${tiles}</div>
        <div class="pg-tabs">${[['megye', '📍 Megye'], ['ado', '🎲 Adó'], ['bolt', '⚖️ Bolt'], ['naplo', '📰 Napló']].map(t => `<button data-pa="tab:${t[0]}" class="${bt === t[0] ? 'on' : ''}">${t[1]}</button>`).join('')}</div>
        <div class="pg-body">${body}</div><div class="tn-row" style="margin-top:8px"><button class="ghost" data-pa="reset">↺ Újrakezdem a mintát</button></div></div>`;
    }
    host.addEventListener('click', e => { const b = e.target.closest('[data-pa]'); if (!b || b.disabled) return; act(b.dataset.pa); paint(); });
    host.addEventListener('change', e => { if (e.target.dataset.bq) { S.bq[e.target.dataset.bq] = Math.max(1, Math.min(40, Math.floor(+e.target.value || 1))); paint(); } });
    host.addEventListener('input', e => { if (e.target.id === 'pgtax') { S.tv = +e.target.value; const lv = S.tv, base = S.c.filter(t => mine(t) && !t.rebel).reduce((q, t) => q + t.pop * 55 + t.b.length * 25, 0); host.querySelector('#pgt1').textContent = TN[lv]; host.querySelector('#pgt2').textContent = fmt(base * TM[lv]); host.querySelector('#pgt3').textContent = TR[lv] + '%'; } });
    paint();
  }
  add('proba', '🎮', 'Próbajáték', 'Lebutított, működő minta: próbáld ki!', [
    { h: 'Játssz egy kört', html: () => `<p>Ez egy <b>mintaállás a 7. körből</b>: van négy megyéd, egy kaszárnyád, sereged, pénzed és nyersanyagod. Szemben ellenség, mellette gazdátlan megyék. <b>Termelj, építs, toborozz, adózz, vásárolj, foglalj el, támadj</b>, és nyomd meg az <b>Új kör</b> gombot, ha elfogytak az akcióid.</p>${note('Ez csak <b>próba</b>: semmit nem ment el, és a számok, árak egyszerűsítettek (a valódi árakat az Építés fülön látod). A mozgás itt azonnali, az ellenség nem lép.', 'good')}<div id="pg"></div>`, init: r => miniGame($(r, '#pg')) }
  ]);

  // ---------- megjelenítés ----------
  function mount(host, opts) {
    opts = opts || {};
    if (!document.getElementById('tn-css')) { const s = document.createElement('style'); s.id = 'tn-css'; s.textContent = CSS; document.head.appendChild(s); }
    const KEY = 'karpat_tanulo'; let done = [];
    try { done = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) {} };
    let ci = null, pi = 0;
    function list() {
      host.innerHTML = `<div class="tn"><div class="tn-top"><button class="back" id="tnb" aria-label="Vissza">←</button><b>🎓 Tanuló mód</b></div>
        <p>Itt <b>lépésről lépésre</b> megtanulhatod a játékot. Minden fejezetben vannak <b>kipróbálható példák</b>. Haladj a saját tempódban, a fejezetek bármilyen sorrendben nézhetők.</p>
        <div class="tn-bar"><i style="width:${done.length / CH.length * 100}%"></i></div><small class="muted">${done.length} / ${CH.length} fejezet kész</small>
        ${CH.map((c, i) => `<div class="tn-ch" data-c="${i}"><span class="e">${c.em}</span><div><b>${i + 1}. ${c.name}</b><small>${c.sub}</small></div>${done.includes(c.id) ? '<span class="ok">✓</span>' : ''}</div>`).join('')}</div>`;
      $(host, '#tnb').onclick = () => opts.onBack && opts.onBack();
      $$(host, '[data-c]').forEach(e => e.onclick = () => { ci = +e.dataset.c; pi = 0; page(); });
    }
    function page() {
      const c = CH[ci], p = c.pages[pi], last = pi === c.pages.length - 1;
      host.innerHTML = `<div class="tn"><div class="tn-top"><button class="back" id="tnb" aria-label="Vissza a fejezetekhez">←</button><b>${c.em} ${c.name}</b><small class="muted">${pi + 1}/${c.pages.length}</small></div>
        <h2>${p.h}</h2><div id="tnc">${p.html()}</div>
        <div class="tn-pager"><button class="ghost" id="tnp" ${pi ? '' : 'disabled'}>‹ Előző</button><div class="dots">${c.pages.map((_, i) => `<i class="${i === pi ? 'on' : ''}"></i>`).join('')}</div><button id="tnn">${last ? 'Kész ✓' : 'Tovább ›'}</button></div></div>`;
      if (p.init) p.init($(host, '#tnc'));
      $(host, '#tnb').onclick = () => { ci = null; list(); scrollTo(0, 0); };
      $(host, '#tnp').onclick = () => { pi--; page(); scrollTo(0, 0); };
      $(host, '#tnn').onclick = () => { if (last) { if (!done.includes(c.id)) { done.push(c.id); save(); } ci = null; list(); } else { pi++; page(); } scrollTo(0, 0); };
    }
    list();
  }
  window.KarpatTanulo = { mount, chapters: CH };
})();
