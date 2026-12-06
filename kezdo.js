// Kezdő területek (tisztségenként 3 szomszédos megye) véletlenszerű, kiegyensúlyozott kiosztása.
// KarpatKezdo.general(megyek, n) -> [{role, megyek:[id,id,id]}]
(function (root) {
  'use strict';
  const ROLES = ['nagyur', 'penzugy', 'had', 'igazsag', 'belugy', 'gazdasagi', 'allam'];
  const ROLE_INFO = {
    nagyur: { nev: 'Nagyúr', rovid: 'Az országgyűlés összehívója, egyenlő szavazásnál az övé a döntés. Budapest (bármilyen nyersanyagból fél tonna termelés) és Pest-Pilis-Solt-Kiskun mindig az övé.' },
    penzugy: { nev: 'Pénzügyminiszter', rovid: 'A pénzt irányítja. Képessége: a hatályos rendeletek közül egyet figyelmen kívül hagyhat, új rendeletnél változtathat.' },
    had: { nev: 'Hadügyminiszter', rovid: 'Külső támadáskor körönként 1 idegen egységet küldhet védekezésre beleegyezés nélkül, és +1 egységet mozgathat út nélküli megyék között.' },
    igazsag: { nev: 'Igazságügy-miniszter', rovid: 'Megpróbálhatja érvényteleníteni a felhúzott akciókártyát (5–6-os dobásra sikerül). Figyeli a határidőket.' },
    belugy: { nev: 'Belügyminiszter', rovid: 'Minden kör elején akciókártyát húz, eldönti a nagyberuházások sorrendjét, és lázadáskor egy saját megyéjét egy körre megóvhatja.' },
    gazdasagi: { nev: 'Gazdasági biztos', rovid: 'Körönként 1 értékkel változtathatja a kereskedelmi árakat (amit módosít, az számára abban a körben 1-gyel olcsóbb).' },
    allam: { nev: 'Állami játékos', rovid: 'Az állami pénzt kezeli, rendeleteket hoz az ország stabilitásáért, mér és követ. Nincs kezdő megyéje, saját pontrendszer szerint játszik.' }
  };
  function mulberry(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function general(megyek, n, seed) {
    const rnd = seed == null ? Math.random : mulberry(seed);
    const by = {}, byName = {}; megyek.forEach(m => { by[m.id] = m; byName[m.nev] = m; });
    const nb = {}; megyek.forEach(m => { nb[m.id] = new Set((m.szomszedok || []).map(x => byName[x] && byName[x].id).filter(Boolean)); });
    const bp = byName['Budapest'].id, pest = byName['Pest-Pilis-Solt-Kiskun'].id;
    const groupN = Math.min(n, 6);
    const pick = a => a[Math.floor(rnd() * a.length)];
    const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const dist = (a, b) => Math.hypot(a.cx - b.cx, a.cy - b.cy);
    const gc = g => ({ cx: g.reduce((s, i) => s + by[i].cx, 0) / g.length, cy: g.reduce((s, i) => s + by[i].cy, 0) / g.length });
    const pop = g => g.reduce((s, i) => s + (by[i].nepesseg || 0), 0);
    // jelöltek: összefüggő hármasok, 3 különböző nyersanyaggal (Budapest és Pest szomszédai nélkül)
    const banned = new Set([bp, pest, ...nb[pest]]);
    const seen = new Set(), cand = [];
    megyek.forEach(a => { if (banned.has(a.id)) return; nb[a.id].forEach(b => { if (banned.has(b)) return; new Set([...nb[a.id], ...nb[b]]).forEach(c => {
      if (banned.has(c) || c === a.id || c === b) return; const g = [a.id, b, c].sort((x, y) => x - y), k = g.join(',');
      if (seen.has(k)) return; seen.add(k); if (new Set(g.map(i => by[i].nyersanyag)).size === 3) cand.push(g); }); }); });
    const xs = [...nb[pest]].filter(i => i !== bp && by[i].nyersanyag !== 'tégla');
    let best = [];
    for (let t = 0; t < 1500; t++) {
      const x = pick(xs), nagy = [bp, pest, x];
      const block = new Set(); const addBlock = g => g.forEach(i => { block.add(i); nb[i].forEach(j => block.add(j)); });
      addBlock(nagy); const groups = [];
      let ok = true;
      for (let k = 1; k < groupN; k++) {
        const opts = shuffle(cand.filter(g => !g.some(i => block.has(i))));
        // az eddigiektől legtávolabbi néhány jelölt közül választunk
        const cs = [nagy, ...groups].map(gc);
        const sc = opts.slice(0, 40).map(g => { const c = gc(g); return [Math.min(...cs.map(q => Math.hypot(q.cx - c.cx, q.cy - c.cy))), g]; }).sort((a, b) => b[0] - a[0]);
        if (!sc.length) { ok = false; break; }
        const g = sc[Math.floor(rnd() * Math.min(4, sc.length))][1]; groups.push(g); addBlock(g);
      }
      if (!ok) continue;
      const all = [nagy, ...groups], sums = all.map(pop), spread = Math.max(...sums) - Math.min(...sums), cs = all.map(gc);
      let md = 1e9; for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) md = Math.min(md, Math.hypot(cs[i].cx - cs[j].cx, cs[i].cy - cs[j].cy));
      best.push({ all, spread, md, score: (groupN > 1 ? md : 0) - spread * 400 });
    }
    if (!best.length) throw new Error('Nem sikerült kezdő területeket találni');
    const minSp = Math.min(...best.map(b => b.spread));
    const pool = best.filter(b => b.spread <= minSp + 1).sort((a, b) => b.md - a.md);
    const top = pool[Math.floor(rnd() * Math.min(Math.max(6, Math.floor(pool.length * .25)), pool.length))];
    const [nagy, ...rest] = top.all, order = shuffle(ROLES.slice(1, 6));
    const out = [{ role: 'nagyur', megyek: nagy }];
    rest.forEach((g, i) => out.push({ role: order[i], megyek: g }));
    if (n >= 7) out.push({ role: 'allam', megyek: [] });
    return out;
  }
  const api = { ROLES, ROLE_INFO, general };
  if (typeof module !== 'undefined') module.exports = api; else root.KarpatKezdo = api;
})(this);
