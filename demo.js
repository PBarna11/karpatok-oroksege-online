// Próbajáték: a valódi játékfelület helyi (böngészőben futó) szimulátorral, semmi nem mentődik.
(() => {
  'use strict';
  const HPU = { gy: 120, ag: 80, lo: 100 }, TY = ['gy', 'ag', 'lo'], SPD = { gy: 1.3, ag: 0.8, lo: 2.6 }, UPK = { gy: 15, ag: 30, lo: 20 };
  const MA = [[5, 6, 6], [20, 11, 8], [5, 13, 9]], MD = [[8, 4, 6], [14, 15, 12], [12, 6, 10]];
  const TLV = ['vlow', 'low', 'normal', 'high', 'vhigh'], TMUL = [0.5, 0.7, 1, 1.35, 1.7], TREB = [0.5, 1, 4, 10, 18];
  const ME = 'nagyur', K = () => window.KarpatKezdo, RES = ['buza', 'fa', 'vas', 'szen', 'tegla'];
  let S = null, M = null, ADJ = null, NID = 1, NOTE = 1;
  const nid = () => NID++;
  const rnd = (a, b) => a + Math.random() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1));
  const err = m => { throw new Error(m); };
  const resKey = n => { n = String(n || ''); return n.indexOf('búza') >= 0 ? 'buza' : n.indexOf('fa') === 0 ? 'fa' : n.indexOf('vas') >= 0 ? 'vas' : n.indexOf('szén') >= 0 ? 'szen' : n.indexOf('tégla') >= 0 ? 'tegla' : 'barmi'; };
  function init(megyek) {
    M = {}; megyek.forEach(m => { M[m.id] = m; }); const byName = {}; megyek.forEach(m => { byName[m.nev] = m.id; });
    ADJ = {}; megyek.forEach(m => { ADJ[m.id] = (m.szomszedok || []).map(n => byName[n]).filter(Boolean); });
    const own = { gazdasagi: [38, 69, 65], penzugy: [42, 4, 60], nagyur: [15, 43, 5, 10, 18], belugy: [2, 29, 40, 25], igazsag: [71, 46, 64], had: [66, 48] };
    S = { round: 7, owner: {}, rebel: {}, rr: {}, bld: [], roads: [], units: {}, armies: [], transit: [], battles: [], notes: [], log: [], news: [], diplo: { had: 'peace', belugy: 'peace' },
      me: { money: 1800, res: { buza: 40, fa: 40, vas: 30, szen: 25, tegla: 25 }, workers: 22, tax: 'normal', tax_next: 'normal', tax_set: false, actions: 6, used: 0, produced: [], quota: {}, recruited: [] },
      sp: {}, sbuys: [], ledger: [], stats: { counties_conquered: 0 }, xn: 0, wpool: 12, articles: [] };
    Object.keys(own).forEach(r => own[r].forEach(c => { S.owner[c] = r; }));
    Object.keys(own).forEach(r => { own[r].forEach((c, i) => { S.bld.push(i === 0 ? { type: 'varos', level: 1, county: c } : null); }); });
    S.bld = S.bld.filter(Boolean); S.bld.push({ type: 'kaszarnya', level: 1, county: 43 });
    S.roads = [{ owner: ME, county: 43 }, { owner: ME, county: 15 }, { owner: ME, county: 18 }];
    const U = (c, o, gy, ag, lo) => { S.units[c + ':' + o] = { county: c, owner: o, gy, ag, lo, dmg_gy: 0, dmg_ag: 0, dmg_lo: 0, mv_gy: 0, mv_ag: 0, mv_lo: 0 }; };
    U(43, ME, 3, 1, 0); U(15, ME, 2, 0, 0); U(18, ME, 2, 0, 1); U(5, ME, 2, 0, 0); U(10, ME, 1, 0, 1);
    Object.keys(own).forEach(r => { if (r !== ME) own[r].forEach(c => U(c, r, c === 29 ? 1 : 2, 0, 0)); });
    S.armies.push({ id: nid(), county: 18, owner: ME, gy: 2, ag: 0, lo: 1, moved: false });
    RES.forEach(r => { S.sp[r] = { tot: 22, left: 22, mine: 0 }; });
    note('kez', '🎓 Ez a próbajáték: a valódi játék felülete, de semmi nem mentődik. Próbálj ki mindent! Az „Új kör” a „Befejeztem a körömet” gomb.');
  }
  const U = (c, o) => S.units[c + ':' + o];
  const nOf = u => u ? u.gy + u.ag + u.lo : 0;
  const unitsAt = c => Object.values(S.units).filter(u => u.county === c && nOf(u) > 0);
  const friend = () => false;
  const relOf = o => S.diplo[o] || 'peace';
  const note = (kind, msg, ref) => { S.notes.unshift({ id: NOTE++, msg, ref: ref || null, kind, read: false, round: S.round, at: new Date().toISOString() }); };
  const logm = msg => { S.log.unshift({ at: new Date().toISOString(), msg, round: S.round }); };
  const news = msg => { S.news.unshift({ at: new Date().toISOString(), msg, round: S.round }); };
  const nm = c => (M[c] || {}).nev || ('megye ' + c);
  const spend = n => { if (S.me.actions - S.me.used < n) err('Nincs akciód'); S.me.used += n; };
  const have = (k, q) => k === 'w' ? S.me.workers >= q : k === 'pb' ? S.me.money >= q : (S.me.res[k] || 0) >= q;
  function pay(c) { Object.keys(c).forEach(k => { if (!have(k, c[k])) err('Nincs elég ' + ({ w: 'munkaerő', pb: 'PB' }[k] || k)); }); Object.keys(c).forEach(k => { if (k === 'w') S.me.workers -= c[k]; else if (k === 'pb') S.me.money -= c[k]; else S.me.res[k] -= c[k]; }); }
  const effOf = (u, k) => Math.max(0, (u[k] || 0) - (u['dmg_' + k] || 0) / HPU[k]);
  const effAll = u => ({ gy: effOf(u, 'gy'), ag: effOf(u, 'ag'), lo: effOf(u, 'lo') });
  function powOf(e, o, att) { const Mx = att ? MA : MD, tot = o.gy + o.ag + o.lo, sh = tot > 1e-4 ? [o.gy / tot, o.ag / tot, o.lo / tot] : [1 / 3, 1 / 3, 1 / 3], ev = [e.gy, e.ag, e.lo]; return ev.reduce((q, n, i) => q + n * (Mx[i][0] * sh[0] + Mx[i][1] * sh[1] + Mx[i][2] * sh[2]), 0); }
  function hurt(u, hit, killed) { // sebzés fajták szerint arányosan, elesett egységek
    const hp = {}; let tot = 0; TY.forEach(k => { hp[k] = (u[k] || 0) * HPU[k] - (u['dmg_' + k] || 0); tot += Math.max(0, hp[k]); }); let lost = 0;
    if (tot <= 0) return 0;
    TY.forEach(k => { if (!u[k]) return; u['dmg_' + k] = (u['dmg_' + k] || 0) + hit * Math.max(0, hp[k]) / tot;
      while (u[k] > 0 && u['dmg_' + k] >= HPU[k]) { u[k]--; u['dmg_' + k] -= HPU[k]; lost++; killed[k]++; } if (!u[k]) u['dmg_' + k] = 0; });
    return lost;
  }
  function fixArmies(c, o) { const u = U(c, o); S.armies.filter(a => a.county === c && a.owner === o).forEach(a => { TY.forEach(k => { a[k] = Math.min(a[k], u ? u[k] : 0); }); }); S.armies = S.armies.filter(a => a.gy + a.ag + a.lo >= 2 || a.county !== c || a.owner !== o); const left = {}; TY.forEach(k => { left[k] = u ? u[k] : 0; });
    S.armies.filter(a => a.county === c && a.owner === o).forEach(a => { TY.forEach(k => { const t = Math.min(a[k], left[k]); a[k] = t; left[k] -= t; }); }); S.armies = S.armies.filter(a => a.gy + a.ag + a.lo >= 2 || a.county !== c || a.owner !== o); if (u && nOf(u) === 0) delete S.units[c + ':' + o]; }
  function declare(a, b, at) { if (relOf(b) === 'war' || a !== ME && b !== ME) return; S.diplo[b] = 'war'; note('war', '⚔️ Háborút üzentél: ' + K().ROLE_INFO[b].nev + '.'); }
  function conquer(c, o) {
    const prev = S.owner[c]; S.owner[c] = o; S.rebel[c] = false; S.roads = S.roads.filter(r => r.county !== c);
    if (o === ME) { S.stats.counties_conquered++; note('war', '🚩 ' + nm(c) + ' a tiéd lett!'); news('ZÁSZLÓCSERE ' + nm(c).toUpperCase() + ' VÁRÁBAN! ' + K().ROLE_INFO[o].nev + ' elfoglalta a megyét' + (prev ? ' (' + K().ROLE_INFO[prev].nev + ' elvesztette)' : '') + '.'); }
    else if (prev === ME) note('war', '💥 ' + nm(c) + ' elveszett!');
  }
  function startBattle(att, def, c, kind) {
    if (S.battles.some(b => b.status === 'active' && b.county === c && b.attacker === att && b.kind === kind && (kind === 'occ' || b.defender === def))) return;
    S.battles.push({ id: nid(), county: c, attacker: att, defender: def, kind, ops: 0, started: new Date().toISOString(), hp_a: 0, hp_d: 0, lost_a: 0, lost_d: 0, k_a: { gy: 0, ag: 0, lo: 0 }, k_d: { gy: 0, ag: 0, lo: 0 }, rhp_a: 0, rhp_d: 0, log: [], status: 'active' });
    if (att === ME || def === ME) note('war', kind === 'occ' ? '🚩 Megkezdődött ' + nm(c) + ' elfoglalása.' : '⚔️ Csata kezdődött: ' + nm(c));
  }
  function arrive(owner, to, g, army, atk) {
    const t = S.units[to + ':' + owner] || (S.units[to + ':' + owner] = { county: to, owner, gy: 0, ag: 0, lo: 0, dmg_gy: 0, dmg_ag: 0, dmg_lo: 0, mv_gy: 0, mv_ag: 0, mv_lo: 0 });
    TY.forEach(k => { t[k] += g[k]; t['dmg_' + k] += g['d' + k] || 0; });
    if (army && g.gy + g.ag + g.lo >= 2) S.armies.push({ id: nid(), county: to, owner, gy: g.gy, ag: g.ag, lo: g.lo, moved: false });
    const co = S.owner[to] || null; if (co === owner) return;
    if (!co) { if (atk) { const foe = unitsAt(to).find(u => u.owner !== owner); if (foe) startBattle(owner, foe.owner, to, 'battle'); else startBattle(owner, null, to, 'occ'); } return; }
    if (!(atk || relOf(co) === 'war')) return;
    if (owner === ME) declare(owner, co);
    const def = U(to, co);
    if (!def || nOf(def) === 0) conquer(to, owner); else startBattle(owner, co, to, 'battle');
  }
  function legOk(to, atk, final) {
    const o = S.owner[to] || null; if (!o) return null;
    if (o === ME) return atk ? 'Saját megyét nem támadhatsz' : null;
    if (atk) return null;
    return final ? 'Idegen területre csak támadással (hadüzenettel) lehet bevonulni' : 'Idegen területen nem vonulhatsz át (ott támadnod kell)';
  }
  const speedOf = g => { const n = Math.max(1, g.gy + g.ag + g.lo); return Math.round((g.gy * SPD.gy + g.ag * SPD.ag + g.lo * SPD.lo) / n * 1000) / 1000; };
  const roadAt = c => S.roads.some(r => r.county === c && r.owner === ME);
  function startLeg(from, route, g, army, atk, carry, tot, atkAt) {
    const to = route[0], rest = route.slice(1), last = !rest.length, flag = last ? atk : atkAt.includes(to);
    if (S.owner[to] === ME && !flag && roadAt(from) && roadAt(to)) { if (last) { arrive(ME, to, g, army, false); return false; } return startLeg(to, rest, g, army, atk, carry, tot, atkAt); }
    S.transit.push({ id: nid(), owner: ME, from, to, gy: g.gy, ag: g.ag, lo: g.lo, dgy: g.dgy, dag: g.dag, dlo: g.dlo, army, atk, progress: Math.max(0, carry), cost: M ? (window.__DEMO_MC[to] || 1) : 1, speed: speedOf(g), route: rest, tot, atk_at: atkAt });
    return true;
  }
  function doMove(from, route, take, army, atk, atkAt) {
    const u = U(from, ME); if (!u) err('Itt nincs egységed');
    if (cardOf(route) < 1 || route.length > 20) err('Az útvonal 1–20 megyéből állhat');
    let prev = from; route.forEach((c, i) => { if (!ADJ[prev].includes(c)) err('Az útvonal megyéi csak egymás szomszédai lehetnek'); const e = legOk(c, (i === route.length - 1 && atk) || atkAt.includes(c), i === route.length - 1); if (e) err(e); prev = c; });
    if (S.rebel[from]) err('Lázadó megyéből az egységeid nem mozdulhatnak');
    const bt = S.battles.find(b => b.status === 'active' && b.kind === 'battle' && b.county === from && (b.attacker === ME || b.defender === ME));
    if (bt && (atk || S.owner[route[0]] !== ME || route.length > 1)) err('Csatából visszavonulni csak egy saját szomszéd megyébe lehet');
    const g = { gy: take.gy, ag: take.ag, lo: take.lo, dgy: 0, dag: 0, dlo: 0 };
    TY.forEach(k => { g['d' + k] = u[k] ? (u['dmg_' + k] || 0) * g[k] / u[k] : 0; });
    const dg0 = { gy: g.dgy, ag: g.dag, lo: g.dlo }; let n = g.gy + g.ag + g.lo, lossn = 0;
    if (bt && n >= 2) { lossn = Math.ceil(n * 0.25); for (let i = 0; i < lossn; i++) { const k = g.gy >= g.ag && g.gy >= g.lo ? 'gy' : g.ag >= g.lo ? 'ag' : 'lo'; g['d' + k] *= (g[k] - 1) / g[k]; g[k]--; } n = g.gy + g.ag + g.lo; }
    spend(1);
    if (army) S.armies = S.armies.filter(a => a.id !== army);
    TY.forEach(k => { u[k] -= take[k]; u['dmg_' + k] = Math.max(0, (u['dmg_' + k] || 0) - dg0[k]); });
    fixArmies(from, ME);
    let sum = 0; route.forEach(c => { sum += (window.__DEMO_MC[c] || 1); });
    const waiting = startLeg(from, route, g, army != null && n >= 2, atk, 0, sum, atkAt);
    logm((atk ? 'Támadás: ' : 'Mozgatás: ') + n + ' egység, ' + nm(from) + ' → ' + nm(route[route.length - 1]));
    return { lost: lossn, cost: 1, instant: !waiting, periods: waiting ? Math.ceil(sum / Math.max(0.001, speedOf(g))) : 0 };
  }
  const cardOf = r => r.length;
  function moveCheck(from, atk) { if (S.rebel[from]) err('Lázadó megyéből az egységeid nem mozdulhatnak'); }
  // ----- egy periódus: úton lévők, csaták -----
  function stepTransit() {
    S.transit.slice().forEach(tr => {
      tr.progress += tr.speed; if (tr.progress < tr.cost) return;
      S.transit = S.transit.filter(x => x !== tr); const carry = tr.progress - tr.cost, g = { gy: tr.gy, ag: tr.ag, lo: tr.lo, dgy: tr.dgy, dag: tr.dag, dlo: tr.dlo };
      const mid = tr.route.length > 0 && tr.atk_at.includes(tr.to), co = S.owner[tr.to] || null;
      if (mid && co && co !== ME && !(U(tr.to, co) && nOf(U(tr.to, co)) > 0) && ADJ[tr.to].includes(tr.route[0]) && !legOk(tr.route[0], (tr.route.length === 1 && tr.atk) || tr.atk_at.includes(tr.route[0]), tr.route.length === 1)) {
        declare(ME, co); conquer(tr.to, ME); note('move', '🚩 ' + nm(tr.to) + ' védők nélkül esett el, a menet folytatódik.');
        startLeg(tr.to, tr.route, g, tr.army, tr.atk, carry, tr.tot, tr.atk_at); return;
      }
      if (!mid && tr.route.length > 0 && ADJ[tr.to].includes(tr.route[0]) && !legOk(tr.route[0], (tr.route.length === 1 && tr.atk) || tr.atk_at.includes(tr.route[0]), tr.route.length === 1)) { startLeg(tr.to, tr.route, g, tr.army, tr.atk, carry, tr.tot, tr.atk_at); return; }
      arrive(ME, tr.to, g, tr.army, (tr.atk && !tr.route.length) || tr.atk_at.includes(tr.to));
      note('move', '🚩 Megérkezett az egység: ' + nm(tr.to) + (tr.route.length ? ' (az útvonal további része nem járható, itt megállt)' : ''));
    });
  }
  function stepBattles() {
    S.battles.filter(b => b.status === 'active').forEach(b => {
      const A = U(b.county, b.attacker); if (!A || !nOf(A)) { b.status = 'done'; return; }
      b.ops++;
      if (b.kind === 'occ') {
        if (S.owner[b.county]) { b.status = 'done'; return; }
        const e = effAll(A), p = 1 - Math.pow(0.6, e.gy + e.ag + 1.5 * e.lo), dm = 6 + ((M[b.county] || {}).nepesseg || 2), kk = { gy: 0, ag: 0, lo: 0 };
        const lost = hurt(A, dm, kk); TY.forEach(k => { b.k_a[k] += kk[k]; }); b.lost_a += lost; b.hp_a += dm; b.rhp_a += dm; b.log.push({ n: b.ops, hit_a: dm, ka: kk });
        fixArmies(b.county, b.attacker);
        if (Math.random() < p && nOf(U(b.county, b.attacker))) { conquer(b.county, b.attacker); b.status = 'done'; } else if (!U(b.county, b.attacker)) b.status = 'done';
        return;
      }
      const D = U(b.county, b.defender); if (!D || !nOf(D)) { if (S.owner[b.county] === b.defender) conquer(b.county, b.attacker); b.status = 'done'; return; }
      const la = ri(80, 120), ld = ri(80, 120), ea = effAll(A), ed = effAll(D);
      const hitD = Math.round(powOf(ea, ed, true) * la / 100), hitA = Math.round(powOf(ed, ea, false) * ld / 100), kd = { gy: 0, ag: 0, lo: 0 }, ka = { gy: 0, ag: 0, lo: 0 };
      b.lost_d += hurt(D, hitD, kd); b.lost_a += hurt(A, hitA, ka);
      TY.forEach(k => { b.k_a[k] += ka[k]; b.k_d[k] += kd[k]; }); b.hp_a += hitA; b.hp_d += hitD; b.rhp_a += hitA; b.rhp_d += hitD;
      b.log.push({ n: b.ops, hit_a: hitA, hit_d: hitD, la, ld, ka, kd });
      fixArmies(b.county, b.attacker); fixArmies(b.county, b.defender);
      const aliveD = U(b.county, b.defender) && nOf(U(b.county, b.defender)), aliveA = U(b.county, b.attacker) && nOf(U(b.county, b.attacker));
      if (!aliveD) { if (aliveA && S.owner[b.county] === b.defender) conquer(b.county, b.attacker); b.status = 'done'; if (b.attacker === ME || b.defender === ME) note('war', '🏁 A csata véget ért: ' + nm(b.county)); }
      else if (!aliveA) { b.status = 'done'; if (b.attacker === ME || b.defender === ME) note('war', '🏁 A csata véget ért: ' + nm(b.county)); }
    });
  }
  const taxMul = () => TMUL[TLV.indexOf(S.me.tax)] || 1;
  const myC = () => Object.keys(S.owner).map(Number).filter(c => S.owner[c] === ME);
  const slots = c => ({ used: S.bld.filter(b => b.county === c && b.type !== 'varos').length, cap: ((M[c] || {}).nepesseg || 0) + ((S.bld.find(b => b.county === c && b.type === 'apatsag') || {}).level || 0) });
  function incomeRows() { return myC().map(c => { const pop = M[c].nepesseg, nb = S.bld.filter(b => b.county === c).length; return { pop, rebel: !!S.rebel[c], amount: S.rebel[c] ? 0 : Math.round((pop * 55 + nb * 25) * taxMul()), county: M[c].nev, buildings: nb }; }); }
  function econ() { const rows = incomeRows(), inc = rows.reduce((q, r) => q + r.amount, 0); let army = 0; Object.values(S.units).filter(u => u.owner === ME).forEach(u => { TY.forEach(k => { army += u[k] * UPK[k]; }); }); const build = S.bld.filter(b => S.owner[b.county] === ME).length * 15, admin = Math.max(0, myC().length - 3) * 8; return { rows, inc, army, build, admin }; }
  function endRound() {
    for (let p = 0; p < 5; p++) { stepTransit(); stepBattles(); }
    const e = econ(); S.me.money += e.inc - (e.army + e.build + e.admin); S.me.workers += myC().length;
    // gyógyulás
    Object.values(S.units).forEach(u => { if (S.battles.some(b => b.status === 'active' && b.county === u.county && (b.attacker === u.owner || b.defender === u.owner))) return; if (S.owner[u.county] !== u.owner) return; const kh = (S.bld.find(b => b.county === u.county && b.type === 'korhaz') || {}).level || 0, h = kh ? 20 + 10 * kh : 10; TY.forEach(k => { u['dmg_' + k] = Math.max(0, u['dmg_' + k] - h * u[k]); }); });
    // lázadás
    myC().forEach(c => { if (S.rebel[c]) { S.rr[c] = (S.rr[c] || 0) + 1; const n = nOf(U(c, ME)), pr = n === 0 ? 0.33 : Math.min(0.75, 0.5 + 0.125 * (n - 1)); if (Math.random() < pr) { S.rebel[c] = false; S.rr[c] = 0; note('rebel', '🛡️ A lázadás véget ért: ' + nm(c)); } else if (S.rr[c] >= 5) { delete S.owner[c]; note('rebel', '💥 ' + nm(c) + ' elszakadt!'); } } else if (Math.random() < TREB[TLV.indexOf(S.me.tax)] / 100) { S.rebel[c] = true; S.rr[c] = 0; note('rebel', '🔥 Lázadás tört ki: ' + nm(c) + '!'); } });
    S.round++; S.me.tax = S.me.tax_next; S.me.tax_set = false; S.me.used = 0; S.me.produced = []; S.me.quota = {}; S.me.recruited = []; S.sbuys = []; S.xn = 0; S.wpool = 12;
    RES.forEach(r => { S.sp[r] = { tot: 22, left: 22, mine: 0 }; });
    note('round', '🔔 Új kör kezdődött: ' + S.round + '. kör – újra van akciód!'); news('A ' + S.round + '. KÖR ELKEZDŐDÖTT. A vármegyékben ismét mozgás van.');
  }
  function view() {
    const K_ = K(), now = Date.now(), e = econ(), roles = K_.ROLES.map(r => {
      const cs = Object.keys(S.owner).filter(c => S.owner[c] === r).map(Number), pts = cs.reduce((q, c) => q + (S.rebel[c] ? 0 : 2 + M[c].nepesseg), 0), bn = S.bld.filter(b => S.owner[b.county] === r).length;
      const base = { role: r, score: pts + bn * 2 + (r === ME ? Math.floor(S.me.workers / 20) : 1), parts: { workers: r === ME ? Math.floor(S.me.workers / 20) : 1, counties: pts, buildings: bn * 2, counties_n: cs.length, buildings_n: bn }, stats: r === ME ? S.stats : {}, quota: {}, produced: [], is_bot: r !== ME, user_id: r === ME ? 'demo' : null, username: r === ME ? 'Te' : null, setup_done: true, ready: r !== ME };
      if (r !== ME) return Object.assign(base, { money: null, res: null, tax: null, tax_next: null, gy: null, ag: null, lo: null, income: null, upkeep: null, upk: null, workers: null, actions_left: null, actions_used: null });
      return Object.assign(base, { money: S.me.money, res: Object.assign({}, S.me.res), tax: S.me.tax, tax_next: S.me.tax_next, tax_set: S.me.tax_set, income: e.inc, upkeep: e.army + e.build + e.admin, upk: { army: e.army, build: e.build, admin: e.admin }, workers: S.me.workers, actions_left: S.me.actions - S.me.used, actions_used: S.me.used, produced: S.me.produced.slice(), quota: Object.assign({}, S.me.quota), ready: false, gy: 0, ag: 0, lo: 0 });
    });
    const mine = Object.values(S.units).filter(u => u.owner === ME && nOf(u) > 0), myCs = new Set(mine.map(u => u.county));
    const bt = S.battles.filter(b => b.status === 'active').map(b => ({ id: b.id, county: b.county, attacker: b.attacker, defender: b.defender, kind: b.kind, see: b.attacker === ME || b.defender === ME || myCs.has(b.county), mine: b.attacker === ME || b.defender === ME, ops: b.ops, started: b.started, a: U(b.county, b.attacker) || { gy: 0, ag: 0, lo: 0 }, d: b.defender ? (U(b.county, b.defender) || { gy: 0, ag: 0, lo: 0 }) : null, hp_a: b.hp_a, hp_d: b.hp_d, lost_a: b.lost_a, lost_d: b.lost_d, k_a: b.k_a, k_d: b.k_d, rhp_a: b.rhp_a, rhp_d: b.rhp_d, log: b.log.slice(-12) }));
    const banks = S.bld.filter(b => b.type === 'bank' && S.owner[b.county] === ME).map(b => ({ county: b.county, name: nm(b.county), level: b.level, span: 4 + b.level, rebel: !!S.rebel[b.county], slots: [] }));
    return { me: ME, game: { now: new Date(now).toISOString(), status: 'running', round_no: S.round, settings: { actions: 6, free_acts: [], prod_mult: 5, prod_sides: 6, rebel_mult: 1, income_mult: 1, worker_price: 50 }, round_days: 0, total_rounds: 35, round_minutes: 1440, round_started_at: new Date(now - 3600e3).toISOString(), round_deadline: new Date(now + 23 * 3600e3).toISOString() },
      roles, counties: Object.keys(S.owner).map(c => ({ id: Number(c), owner: S.owner[c], rebel: !!S.rebel[c], rr: S.rr[c] || 0 })), buildings: S.bld.filter(b => S.owner[b.county]).map(b => Object.assign({}, b)), roads: S.roads.slice(),
      units: mine.map(u => Object.assign({}, u)), armies: S.armies.filter(a => a.owner === ME).map(a => Object.assign({}, a)),
      enemy: Object.values(S.units).filter(u => u.owner !== ME && nOf(u) > 0 && myCs.has(u.county)).map(u => Object.assign({}, u)), battles: bt,
      transit: S.transit.map(t => ({ id: t.id, from: t.from, to: t.to, gy: t.gy, ag: t.ag, lo: t.lo, army: t.army, atk: t.atk, atk_at: t.atk_at, progress: t.progress, cost: t.cost, speed: t.speed, route: t.route, tot: t.tot, dgy: Math.round(t.dgy), dag: Math.round(t.dag), dlo: Math.round(t.dlo) })), mtransit: [],
      diplo: Object.keys(S.diplo).map(o => ({ other: o, status: S.diplo[o] })), proposals: [], orders: [], offers: [], notes: S.notes.slice(0, 40), news: S.news.slice(0, 40), mylog: S.log.slice(0, 60), articles: S.articles, ledger: S.ledger, moves: [], recruited: S.me.recruited.slice(),
      costs: DATA.costs, mcost: DATA.mcost, terr: DATA.terr, cmul: DATA.cmul, income_rows: e.rows, wpool: S.wpool, wprice: 50, bank_lvl: 0, bank: { banks }, sp: S.sp, sbuys: S.sbuys, xact: { n: S.xn, max: 6, price: 250 * (S.xn + 1) } };
  }
  const bankL = () => 0;
  const tier = (r, i) => Math.round(DATA.shop[r][Math.min(3, Math.floor(i / 10))] * (1 - 0.1 * bankL()));
  function reqOwn(c) { if (S.owner[c] !== ME) err('Nem a te megyéd'); if (S.rebel[c]) err('Lázadó megye'); }
  const NA = () => err('A próbajátékban ez a funkció nem érhető el.');
  const RPC = {
    game_view: () => view(),
    produce: a => { reqOwn(a.p_county); if (S.me.produced.includes(a.p_county)) err('Ez a megye már termelt'); spend(1); let k = resKey(M[a.p_county].nyersanyag); if (k === 'barmi') k = a.p_res && RES.includes(a.p_res) ? a.p_res : RES.slice().sort((x, y) => S.me.res[x] - S.me.res[y])[0]; const roll = ri(1, 6), am = roll * 5; S.me.res[k] += am; S.me.produced.push(a.p_county); S.ledger.unshift({ res: k, note: 'termelés: ' + nm(a.p_county), delta: am, round: S.round }); logm('Termelés: ' + nm(a.p_county) + ' +' + am + ' ' + k); return { county: nm(a.p_county), roll, amount: am, res: k }; },
    set_tax: a => { if (!TLV.includes(a.p_level)) err('Hibás szint'); if (!S.me.tax_set) { spend(1); S.me.tax_set = true; } S.me.tax_next = a.p_level; return null; },
    buy_state: a => { const r = a.p_res, q = a.p_qty, sp = S.sp[r]; if (!sp || q < 1 || q > sp.left) err('Nincs ennyi az állami készletben'); let c = 0; for (let i = sp.mine; i < sp.mine + q; i++) c += tier(r, i); if (S.me.money < c) err('Nincs elég PB'); if (sp.mine === 0) spend(1); S.me.money -= c; S.me.res[r] += q; sp.mine += q; sp.left -= q; const sb = S.sbuys.find(x => x.role === ME && x.res === r); if (sb) sb.qty += q; else S.sbuys.push({ role: ME, res: r, qty: q }); return null; },
    buy_worker: a => { const q = a.p_qty; if (q < 1 || q > S.wpool) err('Nincs ennyi munkaerő'); if (S.me.money < 50 * q) err('Nincs elég PB'); S.me.money -= 50 * q; S.me.workers += q; S.wpool -= q; return null; },
    buy_action: () => { const p = 250 * (S.xn + 1); if (S.xn >= 6) err('Több extra akció nem vehető'); if (S.me.money < p) err('Nincs elég PB'); S.me.money -= p; S.xn++; S.me.actions++; return null; },
    build: a => { reqOwn(a.p_county); const t = a.p_type, c = a.p_county, lv = (S.bld.find(b => b.county === c && b.type === t) || {}).level || 0, cs = DATA.costs[t]; if (!cs) err('Ismeretlen épület'); if (lv >= cs.length) err('Már a legmagasabb szinten van'); if (lv === 0) { if (['bank', 'kaszarnya'].includes(t) && !S.bld.some(b => b.county === c && b.type === 'varos')) err('Város kell hozzá'); const sl = slots(c); if (sl.used + 1 > sl.cap + (t === 'apatsag' ? 1 : 0)) err('Nincs szabad hely'); } spend(1); pay(cs[lv]); if (lv) S.bld.find(b => b.county === c && b.type === t).level++; else S.bld.push({ type: t, level: 1, county: c }); logm('Építés: ' + t + ' – ' + nm(c)); return null; },
    recruit: a => { reqOwn(a.p_county); const c = a.p_county, k = a.p_kind; if (!S.bld.some(b => b.county === c && b.type === 'kaszarnya')) err('Kaszárnya kell hozzá'); if (S.me.recruited.includes(c)) err('Ez a kaszárnya ebben a körben már gyártott'); spend(1); pay(DATA.costs[k]); const u = U(c, ME) || (S.units[c + ':' + ME] = { county: c, owner: ME, gy: 0, ag: 0, lo: 0, dmg_gy: 0, dmg_ag: 0, dmg_lo: 0, mv_gy: 0, mv_ag: 0, mv_lo: 0 }); u[k]++; S.me.recruited.push(c); logm('Toborzás: ' + nm(c)); return null; },
    build_road: a => { reqOwn(a.p_county); if (roadAt(a.p_county)) err('Itt már van út'); spend(1); pay(DATA.costs.ut[0]); S.roads.push({ owner: ME, county: a.p_county }); return null; },
    demolish: a => { reqOwn(a.p_county); const b = S.bld.find(x => x.county === a.p_county && x.type === a.p_type); if (!b) err('Nincs ilyen épület'); if (S.me.workers < b.level) err('Nincs elég munkaerő'); S.me.workers -= b.level; const cs = DATA.costs[b.type] || []; for (let l = 0; l < b.level; l++) Object.keys(cs[l] || {}).forEach(k => { const v = Math.floor(cs[l][k] * 0.3); if (k === 'w') S.me.workers += v; else if (k === 'pb') S.me.money += v; else S.me.res[k] += v; }); S.bld = S.bld.filter(x => x !== b); return null; },
    move_units: a => { const rt = [a.p_to].concat(a.p_more || []), take = { gy: a.p_gy, ag: a.p_ag, lo: a.p_lo || 0 }, u = U(a.p_from, ME); if (!u) err('Itt nincs egységed'); if (take.gy < 0 || take.ag < 0 || take.lo < 0 || take.gy + take.ag + take.lo < 1) err('Válaszd ki, mit mozgatsz'); const am = { gy: 0, ag: 0, lo: 0 }; S.armies.filter(x => x.county === a.p_from && x.owner === ME).forEach(x => TY.forEach(k => { am[k] += x[k]; })); if (TY.some(k => take[k] > u[k] - am[k])) err('Ennyi szabad egységed nincs itt'); return doMove(a.p_from, rt, take, null, !!a.p_attack, a.p_attack_at || []); },
    move_army: a => { const ar = S.armies.find(x => x.id === a.p_army); if (!ar) err('Nincs ilyen sereg'); return doMove(ar.county, [a.p_to].concat(a.p_more || []), { gy: ar.gy, ag: ar.ag, lo: ar.lo }, ar.id, !!a.p_attack, a.p_attack_at || []); },
    cancel_move: a => { const t = S.transit.find(x => x.id === a.p_transit); if (!t) err('Ez a mozgás már befejeződött'); t.route = []; t.atk = false; t.atk_at = []; return null; },
    merge_many: a => { const c = a.p_county, u = U(c, ME); let gy = a.p_gy, ag = a.p_ag, lo = a.p_lo; (a.p_armies || []).forEach(id => { const x = S.armies.find(y => y.id === id); if (x) { gy += x.gy; ag += x.ag; lo += x.lo; } }); S.armies = S.armies.filter(x => !(a.p_armies || []).includes(x.id)); const id = nid(); S.armies.push({ id, county: c, owner: ME, gy, ag, lo, moved: false }); return id; },
    split_army: a => { const ar = S.armies.find(x => x.id === a.p_army); if (!ar) err('Nincs ilyen sereg'); const t = { gy: a.p_gy, ag: a.p_ag, lo: a.p_lo }, n = t.gy + t.ag + t.lo; if (n < 1 || n >= ar.gy + ar.ag + ar.lo) err('A seregben legalább 1 egység maradjon'); TY.forEach(k => { ar[k] -= t[k]; }); if (ar.gy + ar.ag + ar.lo < 2) S.armies = S.armies.filter(x => x !== ar); let nidA = null; if (n >= 2) { nidA = nid(); S.armies.push({ id: nidA, county: ar.county, owner: ME, gy: t.gy, ag: t.ag, lo: t.lo, moved: false }); } return { county: ar.county, army: nidA, gy: t.gy, ag: t.ag, lo: t.lo }; },
    occupy: a => { const c = a.p_county, u = U(c, ME); if (S.owner[c]) err('Ez a megye nem gazdátlan'); if (!u) err('Itt nincs egységed'); spend(1); startBattle(ME, null, c, 'occ'); return null; },
    attack_here: a => { const c = a.p_county, t = a.p_target; if (!U(c, ME) || !U(c, t)) err('Itt nincs mit megtámadni'); spend(1); declare(ME, t); startBattle(ME, t, c, 'battle'); return null; },
    suppress_rebel: a => { reqOwn0(a.p_county); const cost = 150 + 100 * M[a.p_county].nepesseg; if (S.me.money < cost) err('Nincs elég PB'); spend(1); S.me.money -= cost; S.rebel[a.p_county] = false; S.rr[a.p_county] = 0; return null; },
    end_turn: () => { endRound(); return null; },
    mark_notes_read: () => { S.notes.forEach(n => { n.read = true; }); return null; },
    report_bug: () => null, publish_article: a => { S.articles.unshift({ role: ME, body: a.p_body, round: S.round }); return null; },
    declare_war: a => { if (relOf(a.p_target) === 'war') err('Már háborúban álltok'); declare(ME, a.p_target); S.diplo[a.p_target] = 'war'; return null; },
    get_messages: () => []
  };
  function reqOwn0(c) { if (S.owner[c] !== ME) err('Nem a te megyéd'); }
  const DATA = {"costs":{"ag":{"w":1,"fa":6,"pb":150,"vas":12,"szen":6},"gy":{"w":1,"fa":4,"pb":60,"vas":6,"buza":6},"lo":{"w":1,"fa":6,"pb":100,"vas":8,"buza":10},"ut":[{"fa":8,"pb":30,"tegla":5}],"bank":[{"w":1,"fa":8,"pb":300,"vas":5,"buza":8,"szen":5},{"w":1,"pb":500,"vas":15,"szen":8,"tegla":5},{"w":1,"fa":8,"pb":750,"vas":15,"buza":8,"tegla":8}],"shop":{"fa":[17,26,38,56],"vas":[34,51,77,112],"buza":[15,23,34,50],"szen":[21,32,47,69],"tegla":[21,32,47,69]},"varos":[{"w":1,"fa":5,"pb":250,"vas":5,"buza":15,"szen":5,"tegla":5},{"w":1,"fa":15,"pb":450,"vas":20,"buza":10,"szen":5,"tegla":5}],"korhaz":[{"w":1,"fa":15,"pb":300,"vas":5,"buza":10,"tegla":8},{"w":1,"fa":10,"pb":450,"vas":10,"buza":12,"tegla":10},{"w":1,"pb":700,"vas":20,"buza":15,"szen":8,"tegla":12}],"apatsag":[{"w":1,"fa":8,"pb":180,"vas":5,"buza":8,"szen":5,"tegla":5},{"w":1,"pb":350,"vas":12,"buza":8,"szen":10,"tegla":5},{"w":1,"pb":500,"vas":20,"szen":5,"tegla":8}],"kaszarnya":[{"w":1,"fa":15,"pb":250,"vas":12,"szen":5,"tegla":5}]},"mcost":{"1":5,"2":5,"3":4,"4":3,"5":5,"6":4,"7":3,"8":3,"9":5,"10":3,"11":5,"12":3,"13":6,"14":2,"15":1,"16":2,"17":3,"18":2,"19":1,"20":4,"21":3,"22":5,"23":1,"24":3,"25":5,"26":5,"27":3,"28":6,"29":3,"30":3,"31":5,"32":2,"33":8,"34":5,"35":3,"36":8,"37":3,"38":4,"39":2,"40":4,"41":5,"42":5,"43":6,"44":5,"45":4,"46":3,"47":5,"48":3,"49":4,"50":5,"51":3,"52":3,"53":5,"54":5,"55":4,"56":4,"57":3,"58":4,"59":5,"60":5,"61":2,"62":3,"63":1,"64":3,"65":3,"66":5,"67":5,"68":4,"69":6,"70":5,"71":6,"72":3},"terr":{"1":3,"2":3,"3":1,"4":3,"5":1,"6":2,"7":3,"8":1,"9":3,"10":3,"11":1,"12":2,"13":3,"14":3,"15":1,"16":1,"17":3,"18":1,"19":2,"20":2,"21":3,"22":3,"23":1,"24":1,"25":3,"26":3,"27":2,"28":3,"29":1,"30":2,"31":3,"32":1,"33":3,"34":2,"35":3,"36":3,"37":3,"38":2,"39":1,"40":2,"41":3,"42":2,"43":2,"44":2,"45":2,"46":3,"47":2,"48":2,"49":1,"50":1,"51":3,"52":3,"53":2,"54":3,"55":2,"56":1,"57":2,"58":2,"59":1,"60":3,"61":3,"62":2,"63":1,"64":3,"65":2,"66":3,"67":3,"68":2,"69":2,"70":3,"71":3,"72":3},"cmul":{"b":1,"u":1},"shop":{"fa":[17,26,38,56],"vas":[34,51,77,112],"buza":[15,23,34,50],"szen":[21,32,47,69],"tegla":[21,32,47,69]}};
  async function client() {
    if (!S) { const d = await fetch('terkep3_data.json?v=20261213a').then(r => r.json()); window.__DEMO_MC = DATA.mcost; init(d.megyek); }
    return { rpc: async (fn, args) => { try { const f = RPC[fn]; if (!f) return { data: null, error: { message: 'A próbajátékban ez a funkció nem érhető el.' } }; const d = f(args || {}); return { data: d === undefined ? null : JSON.parse(JSON.stringify(d)), error: null }; } catch (e) { return { data: null, error: { message: e.message || String(e) } }; } },
      from: () => { throw new Error('demo'); } };
  }
  window.KarpatDemo = { client, reset: () => { S = null; }, game: () => ({ id: 'demo', name: 'Próbajáték', status: 'running' }) };
})();
