// Rechenlogik und Zustand der App. Eins zu eins aus dem Prototyp übernommen, ergänzt um das, was die Animationen brauchen.
// renderVals() liefert alles, was die Screens anzeigen. Nichts hier hängt von React ab.
class Store {
  constructor(props) { this.props = props; this.listeners = new Set(); this.version = 0; }
  setState(patch) { this.state = { ...this.state, ...patch }; this.version++; this.listeners.forEach((f) => f()); }
  subscribe = (f) => { this.listeners.add(f); return () => this.listeners.delete(f); };
  snapshot = () => this.version;
}

export class Planner extends Store {
  constructor(p) {
    super(p);
    const st = p.start || 'start', done = !['start', 's1', 's1edit', 's2', 's2route', 's2zeit', 's3', 's4', 's5', 's5neu', 'rechnen', 'sportarten'].includes(st);
    this.state = { s: null, done, from: 'start', sport: st === 'packenlauf' ? 'lauf' : 'rad', gpx: st !== 's2' && st !== 'sportarten' && st !== 'packenlauf', day: 1, clock: '09:00', time: st === 's2zeit', sw: 1, adj: false, add: st === 's5neu' ? { name: 'Haferkeks', g: '19', z: '8', n: 3, cat: 'Riegel' } : null, stock: {}, extra: [], own: {}, lvl: 2, temp: null, t: 90, packed: {}, mix: st === 'plan' || st === 'startfertig' ? 4 : null, sheet: { s1edit: 'sweat', senden: 'send', fragen: 'ask', infowasser: 'wasser', infogramm: 'gramm', produkt: 'prod', sportarten: 'sports' }[st] || null, pid: 'banane', del: null, mine: ['rad', 'lauf'], botN: null, frO: {}, boost: 0, drafts: [], plans: [], pre: null, fbs: { magen: 1, fbende: 2 }[st] || 0, fbA: st === 'fbende' ? 1 : null, fbM: null, fbBase: null, sent: null, talk: st === 'fragen' ? [0] : [], qa: '', p: st === 'rechnen' ? 0.72 : 0, cat: 'Alle', q: '', sel: { bot: 'mix' }, ort: null, last: 4, edit: false, wi: null };
    this.state.snap = done ? this.keep(this.state) : null;
    if (st === 'startfertig' || st === 'plaene') Object.assign(this.state, { done: false, sport: 'lauf', gpx: false, last: 2 });
    if (st === 'anpassen') Object.assign(this.state, { edit: true, lvl: 1 });
    if (st === 'fbende') Object.assign(this.state, this.learn(1, 1, this.state));
    this.SP = { rad: ['Radfahren', 28, 0.0145, 85, 900, 'rad', 'fährst', 'Wie hart fährst du?'], lauf: ['Laufen', 10, 0.01, 32, 300, 'lauf', 'läufst', 'Wie hart läufst du?'], berg: ['Wandern', 4.8, 0.012, 14, 600, 'berg', 'gehst', 'Wie anstrengend wird es?'], ski: ['Langlauf', 11, 0.012, 25, 300, 'lauf', 'läufst', 'Wie hart läufst du?'] };
    this.L = [
      { name: 'Locker', desc: 'Du kannst dich durchgehend unterhalten', f: 0.17, sweat: 0.75, pct: 0.54 },
      { name: 'Zügig', desc: 'Reden geht nur in kurzen Sätzen', f: 0.33, sweat: 0.9, pct: 0.67 },
      { name: 'Hart', desc: 'Sprechen fällt dir schwer', f: 0.5, sweat: 1, pct: 0.79 },
      { name: 'Wettkampf', desc: 'Volle Belastung, kaum Reserven', f: 1, sweat: 1.15, pct: 0.92 }];
    this.products = [
      ['hafer', 'Riegel', 'riegel', 'Riegel Hafer', 'Riegel', 24, 'pro Riegel', 6, 7], ['dattelr', 'Riegel', 'riegel', 'Riegel Dattel', 'Dattelriegel', 28, 'pro Riegel', 3, 12], ['reis', 'Riegel', 'riegel', 'Reisriegel', 'Reisriegel', 30, 'pro Riegel', 0, 6],
      ['zitrone', 'Gels', 'gel', 'Gel Zitrone', 'Gel', 22, 'pro Gel', 8, 7, 1], ['colag', 'Gels', 'gel', 'Gel Cola', 'Gel Cola', 25, 'pro Gel, mit Koffein', 4, 8, 1], ['neutral', 'Gels', 'gel', 'Gel neutral', 'Gel neutral', 40, 'pro Gel', 2, 18, 1],
      ['banane', 'Obst', 'banane', 'Banane', 'Banane', 23, 'pro Stück', 5, 8], ['feigen', 'Obst', 'feige', 'Trockenfeigen', 'Feige', 18, 'pro Stück', 12, 8], ['datteln', 'Obst', 'dattel', 'Datteln', 'Dattel', 16, 'pro Stück', 15, 8],
      ['cola', 'Snacks', 'dose', 'Cola', 'Cola', 26, 'pro 250 ml', 0, 13], ['gummi', 'Snacks', 'tuete', 'Gummibärchen', 'Gummib.', 23, 'pro Handvoll', 4, 6], ['brezel', 'Snacks', 'tuete', 'Salzbrezeln', 'Brezeln', 22, 'pro Handvoll', 3, 0]
    ].map((a) => ({ id: a[0], cat: a[1], kind: a[2], name: a[3], short: a[4], g: a[5], per: a[6], n: a[7], fr: a[8], label: !!a[9] }));
    const Y = '#FFE01B', W = '#FFFFFF', B = '#A9D0F2', N = '#141D38';
    this.K = {
      riegel: ['M14 6 l4 5 l4 -5 l4 5 l5 -5 l5 5 l4 -5 l4 5 l4 -5 V98 l-4 -5 l-4 5 l-4 -5 l-5 5 l-5 -5 l-4 5 l-4 -5 l-4 5Z', W, 'M14 36 H48 V70 H14Z', Y],
      gel: ['M25 5 H37 V20 L46 30 V97 H16 V30 L25 20Z', W, 'M25 14 H37 M16 48 H46 V80 H16Z', Y],
      banane: ['M41 12 L50 9 C60 38 54 78 25 95 C18 99 9 98 7 91 C6 87 9 85 13 83 C33 72 43 44 41 12Z', Y, 'M46 14 C51 44 41 76 13 90', 'none', 'M40 4 L49 2 L50 11 L41 13Z M7 91 C6 87 9 85 13 83 L17 91 C14 95 9 96 7 91Z', '#E9B800'],
      feige: ['M24 10 C25 22 5 34 5 60 A22 24 0 0 0 42 78 C50 66 44 40 32 28 C29 24 29 16 30 10Z', '#7F89A8', 'M37 50 A20 23 0 1 0 37 96 A20 23 0 1 0 37 50Z', W, 'M37 58 A13 15 0 1 0 37 88 A13 15 0 1 0 37 58Z M32 68 v2 M41 66 v2 M37 74 v2 M31 78 v2 M43 77 v2', Y],
      dattel: ['M20 8 C32 6 38 20 36 38 C35 54 29 62 21 62 C12 62 6 52 6 36 C6 20 10 9 20 8Z', '#E9B800', 'M42 40 C53 39 58 52 56 70 C55 87 50 97 42 97 C33 97 28 86 28 70 C28 53 32 41 42 40Z', '#E9B800', 'M17 20 C14 30 15 42 19 50 M26 20 C28 30 27 40 25 46 M39 52 C36 62 37 76 41 85 M48 52 C50 62 49 72 47 80 M20 8 V3 M42 40 V35', 'none'],
      frucht: ['M31 32 C38 24 57 28 56 54 C55 78 43 97 31 91 C19 97 7 78 6 54 C5 28 24 24 31 32Z', Y, 'M33 20 C36 8 48 6 55 9 C52 20 42 25 33 20Z', W, 'M31 32 C31 24 29 18 25 12 M15 48 C16 42 19 39 23 38', 'none'],
      dose: ['M9 24 L16 12 H46 L53 24 V86 L46 97 H16 L9 86Z', Y, 'M9 54 C22 40 38 72 53 54 V74 C38 92 22 60 9 74Z M16 12 C16 6 46 6 46 12 C46 17 16 17 16 12Z', W, 'M9 24 H53 M9 86 H53 M27 11 H36', 'none'],
      tuete: ['M9 14 H53 L50 96 H12Z', W, 'M9 14 H53 L52 28 H10Z M16 48 H46 V76 H16Z', Y],
      flasche: ['M14 25 H48 V46 C44 50 44 54 48 58 V100 H14 V58 C18 54 18 50 14 46Z', B, 'M25 4 H37 V13 H45 V24 H17 V13 H25Z', W],
      softflask: ['M20 18 H42 C49 40 50 80 45 100 H17 C12 80 13 40 20 18Z', B, 'M26 3 H36 V10 H42 V18 H20 V10 H26Z', W] };
    this.pts = [[0,150],[30,140,45,120,70,118],[100,115,110,140,140,132],[175,122,185,60,215,52],[240,46,250,88,275,92],[300,96,310,66,335,78],[360,90,370,130,390,128]];
  }
  // Route als Rundkurs, daraus Gegen-, Seiten- und Rückenwind nach Fahrtrichtung
  route() {
    const K = [[20,78],[12,58],[22,38],[16,20],[36,10],[58,18],[74,8],[96,22],[88,42],[102,60],[90,82],[66,76],[48,92]], n = K.length, pts = [];
    for (let i = 0; i < n; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map((k) => K[(i + k + n) % n]);
      for (let j = 0; j < 8; j++) { const u = j / 8, f = (k) => 0.5 * (2*b[k] + (c[k]-a[k])*u + (2*a[k]-5*b[k]+4*c[k]-d[k])*u*u + (3*b[k]-a[k]-3*c[k]+d[k])*u*u*u); pts.push([f(0), f(1)]); } }
    pts.push(pts[0]);
    const len = [0, 0, 0], d = ['', '', ''], seg = []; let old = -1, sum = 0;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i-1], [x1, y1] = pts[i], l = Math.hypot(x1-x0, y1-y0), cos = -(x1-x0) / l, k = cos > Math.SQRT1_2 ? 0 : cos < -Math.SQRT1_2 ? 2 : 1;
      len[k] += l; sum += l; seg.push([l, cos]);
      d[k] += (k === old ? '' : 'M' + x0.toFixed(1) + ' ' + y0.toFixed(1)) + 'L' + x1.toFixed(1) + ' ' + y1.toFixed(1); old = k;
    }
    return { d, all: 'M' + pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L') + 'Z', part: len.map((l) => l / sum), seg: seg.map(([l, c]) => [l / sum, c]) };
  }
  // Mehrzeit durch Wind bei gleicher Leistung. Wind auf Körperhöhe etwa 60 % der Vorhersage
  windCost(seg, kmh, wind, mass) {
    const w = wind * 0.6 / 3.6, P = (v, c) => { const a = v + w * c, s = w * Math.sqrt(1 - c * c); return (0.2 * Math.hypot(a, s) * a + 0.005 * mass * 9.81) * v; };
    const v0 = kmh / 3.6, P0 = (0.2 * v0 * v0 + 0.005 * mass * 9.81) * v0;
    return seg.reduce((t, [l, c]) => { let lo = 0.5, hi = 25; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (P(m, c) < P0) lo = m; else hi = m; } return t + l * v0 / lo; }, 0) - 1;
  }
  air(h) { const o = [-2, 0, 1, -3, -5, -1, 2][(this.view || this.state).day]; return o + (h < 9 ? 21 - 1.3 * (9 - h) : h < 13 ? 21 + 1.7 * (h - 9) : h < 16 ? 27.8 : Math.max(17, 27.8 - 1.2 * (h - 16))); }
  figure(i, kind, ph) {
    const run = kind !== 'rad', berg = kind === 'berg', ski = kind === 'ski', slope = berg ? [0, 0.14, 0.3, 0.48][i] : 0, gy = (x) => 88 - (x - 57) * slope;
    const hike = () => { const l = [2, 6, 11, 17][i], hy = 45 - slope * 6, f1 = [73, gy(73) - 4], f2 = [40, gy(40) - 4]; return [[54, hy], [54 + l, hy - 27 + l / 4], [57 + l * 1.45, hy - 44 + l / 2.2], [66 + l, hy - 12], [80 + l / 2, hy - 13], [71, (hy + f1[1]) / 2 - 3], f1, [52, (hy + f2[1]) / 2 + 3], f2]; };
    const J = berg ? hike() : ski ? [[[56,47],[60,21],[63,4],[68,36],[82,32],[68,65],[68,85],[48,68],[34,82]], [[54,48],[63,23],[69,7],[72,38],[86,32],[71,64],[72,85],[46,68],[28,81]], [[52,50],[68,28],[77,13],[78,42],[92,32],[73,64],[76,85],[42,68],[22,79]], [[49,51],[71,33],[83,20],[82,47],[97,35],[74,64],[80,85],[38,67],[15,76]]][i]
      : run ? [[[56,48],[57,20],[59,3],[66,35],[78,30],[69,62],[65,84],[52,67],[37,78]], [[54,48],[60,21],[65,4],[66,37],[80,31],[73,58],[72,81],[49,66],[31,73]], [[51,48],[63,23],[71,7],[70,40],[85,32],[76,55],[80,79],[44,65],[24,67]], [[48,47],[66,25],[78,11],[74,43],[91,33],[77,49],[93,68],[38,64],[15,58]]][i]
      : [[[46,45],[52,16],[55,-1],[70,30],[87,42],[69,55],[60,82],[56,62],[52,70]], [[46,45],[62,20],[69,4],[72,36],[88,43],[70,54],[60,82],[56,62],[52,70]], [[46,44],[71,28],[83,15],[74,45],[91,51],[70,52],[60,82],[56,60],[52,70]], [[56,34],[80,22],[94,11],[82,40],[90,46],[75,52],[60,84],[58,56],[48,70]]][i];
    if (ph != null && !run) {
      const h = J[0], leg = (a) => { const f = [56 + 8 * Math.cos(a), 76 + 8 * Math.sin(a)], d = Math.min(54, Math.hypot(f[0] - h[0], f[1] - h[1])), b = Math.atan2(f[1] - h[1], f[0] - h[0]) - Math.acos((676 + d * d - 841) / (52 * d)); return [[h[0] + 26 * Math.cos(b), h[1] + 26 * Math.sin(b)], f]; };
      [J[5], J[6]] = leg(ph); [J[7], J[8]] = leg(ph + Math.PI);
    } else if (ph != null) {
      const w = (1 - Math.cos(ph)) / 2, mix = (a, b, u, up) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - up], [k1, f1, k2, f2] = J.slice(5), l1 = Math.max(0, -Math.sin(ph)) * 7, l2 = Math.max(0, Math.sin(ph)) * 7;
      J[5] = mix(k1, k2, w, l1 / 2); J[6] = mix(f1, f2, w, l1); J[7] = mix(k2, k1, w, l2 / 2); J[8] = mix(f2, f1, w, l2);
    }
    const [hip, sh, hd, el, ha, k1, f1, k2, f2] = J, p = (...a) => 'M' + a.map((v) => v.join(' ')).join('L'), [x, y] = hd, at = (dx, dy) => (x + dx) + ' ' + (y + dy);
    const wave = i === 0 && ph == null ? 'M' + sh.join(' ') + (run ? 'L45 33L53 43' : 'L40 6L33 -9') : run ? p(sh, [sh[0] - 13, sh[1] + 12], [sh[0] - 17 + i * 2, sh[1] + 25 - i * 2]) : 'M0 0';
    const mouth = ['M' + at(1, 4) + 'Q' + at(5, 8) + ' ' + at(9, 3), 'M' + at(3, 5) + 'H' + (x + 9), 'M' + at(3, 3) + 'Q' + at(10, 2) + ' ' + at(8, 8) + 'Q' + at(2, 9) + ' ' + at(3, 3) + 'Z', 'M' + at(0, 3.5) + 'H' + (x + 8) + 'V' + (y + 7) + 'H' + x + 'ZM' + at(4, 3.5) + 'V' + (y + 7)][i];
    const eye = i < 2 ? 'M' + at(5, -1) + 'v0.5' : i === 2 ? 'M' + at(3, -2) + 'l5 1' : 'M' + at(3, -3.5) + 'l4 1.8l-4 1.8';
    const drop = (a, b) => 'M' + at(a, b) + 'c3 4 4 5 4 7a4 4 0 0 1-8 0c0-2 1-3 4-7Z';
    return { far: p(hip, k2, f2) + wave, near: p(hip, k1, f1), body: p(hip, sh), arm: p(sh, el, ha), x, y, mouth, eye,
      cap: run ? 'M' + at(-10, -3) + 'Q' + at(0, -8) + ' ' + at(10, -4) : 'M' + at(-12, -2) + 'C' + at(-12, -17) + ' ' + at(9, -18) + ' ' + at(12, -4) + 'Z', capW: run ? 5 : 2.5,
      pack: berg ? 'M' + (sh[0] - 15) + ' ' + (sh[1] + 5) + 'L' + (hip[0] - 14) + ' ' + (hip[1] - 7) : 'M0 0',
      bike: berg ? p(ha, [ha[0] + 6, gy(ha[0] + 6)]) : ski ? p(ha, [ha[0] - 30, 88]) + p([f1[0] - 26, 88], [f1[0] + 26, 88], [f1[0] + 32, 84]) + p([f2[0] - 20, f2[1] + 1], [f2[0] + 22, 88]) : run ? 'M0 0' : 'M11 78a17 17 0 1 0 34 0a17 17 0 1 0-34 0M75 78a17 17 0 1 0 34 0a17 17 0 1 0-34 0M28 78L46 52H82L56 80H28M46 52L56 80M92 78L81 46H92', ground: berg ? p([6, gy(6) + 1], [114, gy(114) + 1]) : run ? 'M8 ' + (ski ? 92 : 89) + 'H112' : 'M4 96H116',
      sweat: i < 2 ? 'M0 0' : drop(-20, -9) + (i > 2 ? drop(-32, -14) + drop(-17, -24) : ''), speed: i < 3 || berg ? 'M0 0' : run ? 'M2 30H26M0 42H20' : 'M4 36H34M0 48H24' };
  }
  // Alles, was einen fertigen Plan ausmacht. Spätere Änderungen in Profil, Vorrat oder einer neuen Tour lassen ihn stehen
  keep(s) { return Object.fromEntries(['sport', 'gpx', 'day', 'clock', 'sw', 'lvl', 'temp', 'own', 'stock', 'extra', 'sel', 'ort', 'botN', 'frO', 'boost'].map((k) => [k, s[k]])); }
  // Offene Entwürfe werden zur Seite gelegt, nie überschrieben
  stash(s) { return s.done || s.edit ? {} : { done: true, drafts: [{ ...this.keep(s), last: s.last }, ...s.drafts] }; }
  // Ein gemerkter Stand bekommt immer die aktuellen Werte aus Profil und Vorrat
  load(d, s) { return { ...d, own: { ...d.own, ...Object.fromEntries(['kg', 'ftp', 'sweat', 'na', 'tol'].map((k) => [k, s.own[k]])) }, sw: s.sw, stock: s.stock, extra: s.extra, frO: s.frO, boost: s.boost }; }
  promote(s) { return s.drafts.length ? { ...this.load(s.drafts[0], s), done: false, edit: false, drafts: s.drafts.slice(1) } : { done: true, edit: false }; }
  // Ein anderer fertiger Plan, durchgerechnet für die Übersicht
  peek(snap) { const c = Object.create(this); c.state = { ...this.state, snap, s: 'plaene', plans: [], drafts: [], done: true, edit: false, sheet: null }; return c.renderVals(); }
  // Rückmeldung nach der Tour: a = hat es gereicht, m = Magen. Am Sonntag waren es 60 g pro Stunde
  learn(a, m, s) {
    const base = s.fbBase || { sweat: parseFloat(String(s.own.sweat ?? [0.6, 0.8, 1.1][s.sw]).replace(',', '.')), tol: s.own.tol ?? null }, t = parseFloat(base.tol) || 90;
    return { fbA: a, fbM: m, fbs: 2, fbBase: base, boost: a > 1 && m === 0 ? 5 : 0, own: { ...s.own, sweat: (base.sweat + (a % 2 ? 0.1 : 0)).toFixed(1).replace('.', ','), tol: m ? String(Math.min(t, 60 - 5 * m)) : base.tol } };
  }
  calm() { return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches; }
  y(x) {
    let a = this.pts[0];
    for (const p of this.pts.slice(1)) {
      if (x <= p[4]) {
        let lo = 0, hi = 1, b = (u, i) => (1-u)**3*a[i] + 3*(1-u)**2*u*p[i] + 3*(1-u)*u*u*p[i+2] + u**3*p[i+4];
        for (let k = 0; k < 24; k++) { const m = (lo+hi)/2; if (b(m, 0) < x) lo = m; else hi = m; }
        return b(lo, 1);
      }
      a = [p[4], p[5]];
    }
    return 128;
  }
  have() { const S = this.view || this.state; return [...S.extra, ...this.products].map((p) => { const n = S.stock[p.id] ?? p.n; return { ...p, fr: S.frO[p.id] ?? p.fr, own: S.frO[p.id] != null, n, on: n > 0 && S.sel[p.id] !== 0 }; }); }
  choose(max) {
    const on = this.have().filter((p) => p.on), first = [], rest = [];
    on.forEach((p) => (first.some((f) => f.cat === p.cat) ? rest : first).push(p));
    return [...first, ...rest].slice(0, max);
  }
  plan(total, foods, cap, nb) {
    let best = null;
    const m = [0, 1, 2].map((i) => foods[i] ? Math.min(8, foods[i].n) : 0), g = [0, 1, 2].map((i) => foods[i] ? foods[i].g : 0);
    for (let a = 0; a <= m[0]; a++) for (let b = 0; b <= m[1]; b++) for (let c = 0; c <= m[2]; c++) {
      const solid = a * g[0] + b * g[1] + c * g[2], bottle = cap ? Math.max(0, Math.min(cap, Math.round((total - solid) / nb))) : 0, q = [a, b, c].slice(0, foods.length);
      const sum = solid + nb * bottle, spread = q.length ? Math.max(...q) - Math.min(...q) : 0;
      const cost = Math.abs(total - sum) * 20 + (a + b + c) * 3 + (cap - bottle) * 2.5 + q.filter((v) => !v).length * 25 + spread * 12;
      if (!best || cost < best.cost) best = { cost, q, bottle, sum };
    }
    return best;
  }
  calc(extra = {}) {
    cancelAnimationFrame(this.raf);
    const o = this.state, old = o.snap && !(extra.edit ?? o.edit) ? [{ snap: o.snap, packed: o.packed, mix: o.mix, sent: o.sent, sweet: o.sweet }] : [];
    this.setState({ ...extra, plans: [...old, ...o.plans], s: 'rechnen', p: this.calm() ? 1 : 0, packed: {}, mix: null, sent: null, sweet: null, sheet: null, t: 0, wi: null });
    if (this.calm()) { this.to = setTimeout(() => this.reveal(), 1200); return; }
    let t0 = null;
    const step = (n) => { t0 = t0 ?? n; const p = Math.min(1, (n - t0) / 3400); this.setState({ p }); if (p < 1) this.raf = requestAnimationFrame(step); else this.reveal(); };
    this.raf = requestAnimationFrame(step);
  }
  // Die Zahl steht schon fertig da, wenn das Gelb darüber hochläuft. Deshalb zählt sie hier nicht noch einmal
  reveal() { this.setState({ s: 'plan', from: 'start', last: 1, pre: null, snap: this.keep(this.state), ...this.promote(this.state) }); }
  renderVals() {
    const live = this.state, st = this.props.start || 'start', tall = st === 'warumlang' && !live.s;
    const scr = live.s ?? ({ anpassen: 'anpassen', infowasser: 'plan', infogramm: 'plan', produkt: 'vorrat', magen: 'danach', fbende: 'danach', sportarten: 's2', startfertig: 'start', packenlauf: 'packen', warumlang: 'warum', s2route: 's2', s2zeit: 's2', s1edit: 's1', senden: 'fahrt', fragen: 'warum', s5neu: 's5' }[st] || st), calm = this.calm(), N = '#141D38', Y = '#FFE01B', P = '#F0EEE8', G = '#E3E1DA', W = '#FFFFFF';
    const inPlan = ['plan', 'mix', 'packen', 'fahrt', 'warum'].includes(scr), frozen = live.snap && (inPlan || scr === 'plaene' || scr === 'start');
    const S = this.view = frozen ? { ...live, ...live.snap } : live;
    const de = (n, d = 1) => n.toFixed(d).replace('.', ','), r1 = (n) => Math.round(n * 10 + 1e-6) / 10, hm = (m) => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
    const go = (s) => () => this.setState({ s, wi: null, ...(/^s[1-5]$/.test(s) ? { last: +s[1] } : {}) });
    // Tour: Distanz, Tempo und Zeit hängen zusammen
    const sp = this.SP[S.sport], lauf = sp[5] === 'lauf', berg = sp[5] === 'berg', pn = (v, f) => { const x = parseFloat(String(v ?? '').replace(',', '.')); return x > 0 ? x : f; }, short1 = (x) => de(x).replace(',0', '');
    const km = pn(S.own.km, sp[3]), hmDef = Math.round(km * sp[4] / sp[3] / 10) * 10, climb = pn(S.own.hm, S.own.hm === '0' ? 0 : hmDef), vEst = sp[1] / (1 + climb / km * sp[2]), speed = pn(S.own.v, vEst);
    const D = Math.max(30, Math.min(600, Math.round(km / speed * 12) * 5));
    const setDur = (step) => () => { const d = Math.max(30, Math.min(600, (step > 0 ? Math.floor(D / 15) : Math.ceil(D / 15)) * 15 + step)); this.setState({ own: S.gpx ? { ...S.own, v: short1(km / (d / 60)) } : { ...S.own, km: ((x) => (x >= 100 ? String(Math.round(x)) : short1(x)))(speed * d / 60), hm: S.own.hm == null ? null : String(Math.round(climb * d / D / 10) * 10) } }); };
    const h0 = +S.clock.slice(0, 2) + S.clock.slice(3) / 60 || 0, clk = (h) => Math.floor(h % 24) + ':' + String(Math.round(h * 60) % 60).padStart(2, '0'), cap = (s) => s[0].toUpperCase() + s.slice(1), WD = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
    const dates = [0, 1, 2, 3, 4, 5, 6].map((i) => { const d = new Date(2026, 5, 19); d.setDate(d.getDate() + i); return d; }), dayN = S.day === 0 ? 'heute' : S.day === 1 ? 'morgen' : WD[dates[S.day].getDay()], dayT = S.day > 1 ? 'am ' + dayN : dayN;
    const hh = +S.clock.slice(0, 2), mm = +S.clock.slice(3), two = (n) => String(n).padStart(2, '0');
    // Das Zeitrad selbst (ziehen, Schwung, Mausrad, Pfeiltasten) steckt in ui.jsx
    const wheel = (name, list, i, set) => ({ name, items: list.map(two), index: i, pick: (n) => this.setState({ clock: set(list[n]), temp: null, adj: false }) });
    let mean = 0; for (let i = 0; i <= 20; i++) mean += this.air(h0 + D / 60 * i / 20) / 21;
    const auto = Math.round(mean), off = S.temp == null ? 0 : S.temp - auto;
    const hN = Math.ceil(D / 60 / 5), hrs = []; for (let i = 0; i * 60 <= D; i += hN) hrs.push(i);
    const tv = hrs.map((i) => this.air(h0 + i) + off), tx0 = (i) => 30 + i / Math.max(1, D / 60) * 330, ty0 = (v) => 66 - (v - Math.min(...tv)) / Math.max(4, Math.max(...tv) - Math.min(...tv)) * 28;
    const RT = this.rt || (this.rt = this.route()), part = S.gpx ? RT.part : [0.25, 0.5, 0.25], cost = Math.round(this.windCost(S.gpx ? RT.seg : Array.from({ length: 36 }, (_, i) => [1 / 36, Math.cos(i * Math.PI / 18)]), speed, 15, pn(S.own.kg, 74) + 9) * D);
    // Spanne nach Dauer (Thomas u. a. 2016), Platz darin nach Intensität
    const lo = D < 60 ? 0 : 30, hi = D < 60 ? 30 : D <= 150 ? 60 : Math.min(90, 60 + (D - 150) / 2), tolMax = pn(S.own.tol, 90), boost = D < 60 ? 0 : S.boost;
    const Lv = this.L.map((l) => ({ ...l, rate: Math.min(tolMax, Math.round((lo + (hi - lo) * l.f) / 5) * 5 + boost) })), L = Lv[S.lvl], ml = lauf ? 500 : 750, bot0 = S.sel.bot, hasBot = !!bot0, hasMix = (bot0 === 'mix' || bot0 === 'pulver') && L.rate * D / 60 >= 19.5, own2 = bot0 === 'mix';
    // Wasser: Schweißverlust minus das, was am Ende fehlen darf
    const def = { kg: '74', cm: '181', ftp: '240', sweat: ['0,6', '0,8', '1,1'][S.sw], na: '800', tol: '90', km: String(sp[3]), hm: String(hmDef), v: short1(vEst), watt: String(Math.round(pn(S.own.ftp, 240) * L.pct / 5) * 5) }, num = (k) => parseFloat(String(S.own[k] ?? def[k]).replace(',', '.')) || parseFloat(def[k].replace(',', '.'));
    const setOwn = (k, v) => { const w = k === 'watt' && parseFloat(v) / num('ftp'); return { own: { ...S.own, [k]: v }, ...(w > 0 ? { lvl: this.L.reduce((n, l, i) => (Math.abs(l.pct - w) < Math.abs(this.L[n].pct - w) ? i : n), 0) } : {}) }; };
    const T = S.temp ?? auto, warm = T <= 24 ? 0.875 + (T - 18) / 48 : 1 + (T - 24) / 32, sweat = num('sweat') * warm * L.sweat, kg = num('kg'), limit = kg * 0.02;
    const lost = r1(sweat * D / 60), lit = r1(Math.max(lost * 0.4, lost - r1(limit * 0.88))), spare = r1(lost - lit);
    const wiL = (() => { const t = S.wi ?? T, f = t <= 24 ? 0.875 + (t - 18) / 48 : 1 + (t - 24) / 32, l = r1(num('sweat') * f * L.sweat * D / 60); return r1(Math.max(l * 0.4, l - r1(limit * 0.88))); })();
    const nAuto = lit <= ml / 1000 * 1.1 ? 1 : 2, nB = S.botN ?? nAuto;
    const raw = Math.round(L.rate * D / 60), tiny = raw < 20, need = tiny ? 0 : raw, foods = tiny ? [] : this.choose(3), R = this.plan(need, foods, hasMix ? ml * 0.08 : 0, nB);
    const sFood = foods.reduce((x, f, i) => x + R.q[i] * f.fr, 0), clampN = (v, a, z) => Math.max(a, Math.min(z, v));
    // Der eigene Mix gleicht die Snacks aus, Ziel ist zwei Teile Glukose auf einen Teil Fruktose
    const frAuto = own2 ? clampN(Math.round((R.sum / 3 - sFood) / nB), Math.round(R.bottle * 0.2), Math.round(R.bottle * 0.5)) : Math.round(R.bottle / 3);
    // Süße verschieben. Es zählt der ganze Plan samt Snacks: höchstens etwa 60 g Glukose pro Stunde, höchstens so viel Fruktose wie Glukose
    const frMin = Math.min(frAuto, Math.max(Math.round(R.bottle * 0.1), Math.ceil((R.sum - D - sFood) / nB))), frMax = Math.max(frAuto, Math.min(Math.round(R.bottle * 0.7), Math.floor((R.sum / 2 - sFood) / nB)));
    const frB = own2 && S.sweet != null ? clampN(S.sweet, frMin, frMax) : frAuto, malto = R.bottle - frB, frS = sFood + nB * frB, glS = R.sum - frS, gluH = glS / D * 60;
    const ratio = (g, f) => (!g && !f ? '' : !f ? 'nur Glukose' : !g ? 'nur Fruktose' : f > g ? '1 : ' + short1(f / g) : short1(g / f) + ' : 1');
    const split = (g, f, e = '') => ({ g: e + g + '\u00a0' + 'g', f: e + f + '\u00a0' + 'g', w: g + f ? Math.max(3, Math.min(97, g / (g + f) * 100)) + '%' : '50%', label: g + ' g Glukose, ' + f + ' g Fruktose' });
    const unit = { kg: 'kg', cm: 'cm', ftp: 'W', sweat: 'l/h', km: 'km', hm: 'm', v: 'km/h', watt: 'W', na: 'mg/l', tol: 'g/h' }, est = ['ftp', 'sweat', 'watt', 'v', 'na', 'tol'], prof = {};
    Object.keys(def).forEach((k) => { const e = est.includes(k) && (S.own[k] == null || (k === 'sweat' && live.fbM != null && live.fbA % 2 === 1)); prof[k] = { v: S.own[k] ?? def[k], unit: unit[k], sign: e ? '≈\u00a0' : '', ro: S.gpx && (k === 'km' || k === 'hm'), bg: S.gpx && (k === 'km' || k === 'hm') ? 'transparent' : P, note: e ? (k === 'watt' ? '(geschätzt)' : 'geschätzt') : (k === 'watt' ? '(dein Wert)' : 'dein Wert'), set: (ev) => (S.gpx && (k === 'km' || k === 'hm')) || this.setState(setOwn(k, ev.target.value.replace(/[^\d,.]/g, '').slice(0, 5))) }; });
    const guess = (S.own.watt == null) + !!prof.sweat.sign;
    const line = 'M0 150 ' + this.pts.slice(1).map((p) => 'C' + p.join(' ')).join(' '), X = (m) => m / D * 390;
    const icon = (k, dark) => ({ d1: this.K[k][0], f1: this.K[k][1], d2: this.K[k][2], f2: this.K[k][3], d3: this.K[k][4] || 'M0 0', f3: this.K[k][5] || 'none', line: dark ? W : N });
    const food = [], pool = foods.map((f, i) => [f, R.q[i]]).filter((x) => x[1]);
    while (pool.some((f) => f[1] > 0)) pool.forEach((f) => { if (f[1] > 0) { f[1]--; food.push(f[0]); } });
    const ev = food.map((f, i) => ({ m: food.length === 1 ? Math.round(D / 10) * 5 : Math.round((Math.min(25, D / 3) + Math.max(5, D - 55) * i / (food.length - 1)) / 5) * 5, name: f.name, g: f.g }));
    const bn = lauf ? 'Softflask' : 'Flasche', half = Math.round(D / 10) * 5, bot = hasBot ? Array.from({ length: nB }, (_, i) => ({ m: i * half, name: bn + (nB > 1 ? ' ' + (i + 1) : '') + ' anfangen', g: R.bottle, b: 1 })) : [];
    const all = [...bot, ...ev].sort((a, b) => a.m - b.m);
    const t = Math.min(S.t, D), got = all.reduce((n, e) => n + (e.b ? e.g * Math.max(0, Math.min(1, (t - e.m) / (D / nB - 10))) : t >= e.m ? e.g : 0), 0);
    let cur = null, next = null;
    all.forEach((e) => { if (e.m <= t) cur = e; else if (!next) next = e; });
    const now = cur && cur.m === t, focus = now ? cur : next || cur;
    const nowText = t >= D ? 'Angekommen, alles verbraucht' : now ? (cur.b ? cur.name : 'Jetzt: ' + cur.name) : next ? 'In ' + (next.m - t) + ' min: ' + next.name : !all.length ? 'Nichts zu essen geplant' : bn + (nB > 1 ? ' 2' : '') + ' austrinken';
    const slots = lauf ? (R.q.filter(Boolean).length > 2 ? [[76, 395], [120, 395], [226, 395]] : [[102, 395], [226, 395], [226, 395]]) : berg ? [[106, 372], [164, 372], [222, 372]] : [[101, 376], [164, 376], [228, 376]], bs = lauf ? [[102, 286], [226, 286]] : berg ? [[40, 330], [288, 330]] : [[22, 392], [306, 392]];
    const defs = foods.map((f, i) => ({ id: f.id, short: R.q[i] + ' × ' + f.short, g: R.q[i] * f.g + ' g', kind: f.kind, q: R.q[i], pos: slots[i] })).filter((d) => d.q);
    if (hasBot) for (let i = 0; i < nB; i++) defs.push({ id: 'f' + (i + 1), short: (lauf ? 'Flask' : 'Flasche') + (nB > 1 ? ' ' + (i + 1) : ''), g: hasMix ? R.bottle + ' g' : 'Wasser', kind: lauf ? 'softflask' : 'flasche', pos: bs[i] });
    const n = defs.length, w = 366 / Math.max(1, n), start = scr === 'packen' && !S.s && !Object.keys(S.packed).length ? { [defs[0].id]: 1, f1: 1 } : S.packed;
    const items = defs.map((d, i) => { const on = !!start[d.id]; return { ...d, ...icon(d.kind), line: d.id[0] === 'f' && d.id.length === 2 && !((lauf || berg) && on) ? W : N, on, label: d.short + (on ? ', eingepackt' : ' einpacken'), x: on ? d.pos[0] : 12 + w * i + (w - 62) / 2, y: on ? d.pos[1] : 580, ink: on ? '#C3CADB' : W, toggle: () => this.setState({ packed: { ...start, [d.id]: !on } }) }; });
    const left = items.filter((i) => !i.on).length;
    const mixN = S.mix ?? 0, salt = de(ml * num('na') / 1e6), koch = de(ml * num('na') / 1e6 / 0.393), chk = (on) => ({ dot: on ? N : 'transparent', tick: on ? W : 'transparent' });
    const steps = (own2 ? [[malto + ' g', 'Maltodextrin, wird zu Glukose'], [frB + ' g', 'Fruktose'], [koch + ' g', 'Kochsalz, darin ' + salt + '\u00a0g Natrium'], ['Wasser', 'bis ' + ml + ' ml']] : [[Math.round(R.bottle / 0.9) + ' g', 'Fertigpulver'], ['Wasser', 'bis ' + ml + ' ml']]).map((s, i) => { const on = i < mixN; return { amount: s[0], name: s[1], on, ...chk(on), tap: () => this.setState({ mix: on ? i : i + 1 }) }; });
    const h = R.bottle * 1.25 * 750 / ml, lvY = [390 - h * (malto / (R.bottle || 1)), 390 - h, 390 - h - 8], fit = hasBot ? nB * ml / 1000 : 0, gap = r1(lit - fit);
    const stN = steps.length, mixDone = mixN >= stN, sentOk = S.sent === 'garmin' || S.sent === 'handy', dev = S.sport === 'rad' ? 'Garmin Edge' : 'Garmin Uhr', allPacked = Object.fromEntries(defs.map((d) => [d.id, true]));
    const tasks = [hasMix && ['mix', 'Mischen', mixDone, mixDone ? 'fertig' : mixN ? mixN + ' von ' + stN + ' drin' : (nB > 1 ? 'zwei ' : 'eine ') + (lauf ? 'Softflask' : 'Flasche') + (nB > 1 ? (lauf ? 's' : 'n') : ''), () => this.setState({ mix: mixDone ? 0 : 4 })], ['packen', 'Packen', !left, left ? n - left + ' von ' + n + ' dabei' : 'alles dabei', () => this.setState({ packed: left ? allPacked : { none: 1 } })], ['fahrt', 'Fahrplan', sentOk, S.sent === 'garmin' ? 'auf ' + (S.sport === 'rad' ? 'dem Edge' : 'der Uhr') : S.sent === 'handy' ? 'auf dem Handy' : 'noch nicht gesendet', () => (sentOk ? this.setState({ sent: null }) : this.setState({ s: 'fahrt', sheet: 'send' }))]].filter(Boolean), doneN = tasks.filter((x) => x[2]).length;
    const QA = [['Warum zählt mein Gewicht nicht?', 'Weil dein Darm die Grenze setzt, nicht deine Muskeln. Er nimmt bei großen und kleinen Menschen ähnlich viel auf. Beim Wasser zählt dein Gewicht aber mit.'], ['Was mache ich, wenn mir übel wird?', 'Nimm Tempo raus und trink erst mal nur Wasser. Danach kleinere Portionen, dafür öfter. Plane beim nächsten Mal etwas weniger als ' + L.rate + ' g pro Stunde.'], ['Kann ich Cola statt Gel nehmen?', 'Ja. 250 ml Cola haben 26 g Kohlenhydrate, etwa so viel wie ein Gel. Schüttel vorher die Kohlensäure raus.']];
    // Vorrat
    const ql = S.q.trim().toLowerCase(), inv = this.have(), shownP = inv.filter((p) => (S.cat === 'Alle' || S.cat === p.cat) && (!ql || (p.name + ' ' + p.cat).toLowerCase().includes(ql)));
    const addFr = (a) => Math.min(+a.g, Math.round(a.z !== '' && a.z != null ? Math.min(+a.z, +a.g) / 2 : +a.g * { Riegel: 0.3, Gels: 0.33, Obst: 0.4, Snacks: 0.3 }[a.cat])), blank = (name = '') => ({ name, g: '', z: '', n: 1, cat: 'Riegel' }), refill = (id, n) => ({ stock: { ...S.stock, [id]: n }, sel: { ...S.sel, [id]: 1 } });
    const tog = (id) => () => { const p = inv.find((q) => q.id === id); this.setState(p && !p.n ? refill(id, 1) : { sel: { ...S.sel, [id]: (p ? p.on : S.sel[id]) ? 0 : 1 } }); }, rowOf = (id, kind, name, note, l) => { const pr = inv.find((q) => q.id === id), on = pr ? pr.on : !!S.sel[id]; return { ...icon(kind), name, note, left: l, prod: !!pr, fix: !pr, detail: () => this.setState({ sheet: 'prod', pid: id }), on, bg: on ? W : P, ...chk(on), toggle: tog(id) }; };
    const groups = ['Riegel', 'Gels', 'Obst', 'Snacks'].map((c) => ({ name: c, ps: shownP.filter((p) => p.cat === c) })).filter((g) => g.ps.length).map((g) => { const k = g.ps.filter((p) => p.on).length; return { name: g.name, count: scr === 's5' ? k + ' von ' + g.ps.length + ' dabei' : g.ps.length + (g.ps.length === 1 ? ' Produkt' : ' Produkte'), rows: g.ps.map((p) => rowOf(p.id, p.kind, p.name, scr === 's5' ? (p.n ? p.n + ' Stück, je ' + p.g + ' g' : 'Leer. Antippen, wenn wieder da') : p.g + ' g, ' + (p.label || p.own ? '' : '≈'+'\u00a0') + p.fr + '\u00a0g'+'\u00a0Fruktose', p.n ? p.n + ' Stück' : 'leer')) }; });
    if (S.cat === 'Alle' && (!ql || 'eigener mix fertigpulver isopulver nur wasser flaschen'.includes(ql))) {
      const m = scr === 's5' ? [['mix', lauf ? 'softflask' : 'flasche', 'Eigener Mix', 'Maltodextrin und Fruktose'], ['pulver', 'tuete', 'Fertigpulver', 'Dein Isopulver aus der Dose'], ['wasser', lauf ? 'softflask' : 'flasche', 'Nur Wasser', 'Alle Kohlenhydrate kommen aus Snacks']].map((o) => { const on = bot0 === o[0]; return { ...icon(o[1]), name: o[2], note: o[3], left: '', on, bg: on ? W : P, ...chk(on), toggle: () => this.setState({ sel: { ...S.sel, bot: on ? null : o[0] } }) }; }) : [rowOf('x', 'flasche', 'Trinkflasche', '750 ml', '2 Stück'), rowOf('x', 'softflask', 'Softflask', '500 ml', '2 Stück')];
      groups.unshift({ name: scr === 's5' ? 'Was kommt in die Flaschen?' : 'Flaschen', count: scr === 's5' ? (hasBot ? nB + ' × ' + ml + ' ml' : 'keine dabei') : '4 Flaschen', rows: m, bot: scr === 's5' && hasBot });
    }
    const frame = (k) => k.map((x) => JSON.stringify(x ?? null)).join(), OWN = (s, ks) => ks.map((k) => s.own[k]), parts = (s) => ({ s1: frame([s.boost, pn(s.own.kg, 74), pn(s.own.sweat, [0.6, 0.8, 1.1][s.sw]), pn(s.own.na, 800), pn(s.own.tol, 90)]), s2: frame([s.sport, s.gpx, ...OWN(s, ['km', 'hm', 'v'])]), zeit: frame([s.day, s.clock, s.ort]), s3: frame([s.temp]), s4: frame([s.lvl, s.own.watt]), s5: frame([Object.entries(s.sel).filter(([k, x]) => k === 'bot' || !x).sort(), s.botN]) });
    const adjusting = scr === 'anpassen', now2 = live.snap ? parts(live) : {}, was = live.snap ? parts(live.snap) : {}, diff = (k) => now2[k] !== was[k], old = adjusting ? this.peek(live.snap) : null, nDiff = Object.keys(now2).filter(diff).length, started = !!live.sent || live.mix > 0 || Object.values(live.packed).some(Boolean);
    const inEdit = live.edit && /^s[1-5]$/.test(scr), stepName = ['', 'Daten', 'Tour', 'Wetter', 'Intensität', 'Vorrat'];
    const P1 = inv.find((p) => p.id === live.pid) || inv[0], allDrafts = [...(live.done || live.edit ? [] : [{ ...this.keep(live), last: live.last }]), ...live.drafts], setFr = (d) => () => this.setState({ frO: { ...live.frO, [P1.id]: clampN(P1.fr + d, 0, P1.g) } }), setN = (d) => () => this.setState({ stock: { ...live.stock, [P1.id]: clampN(P1.n + d, 0, 30) } });
    const openDraft = (i) => () => (i === 0 && !live.done ? this.setState({ s: 's' + live.last }) : this.setState({ ...this.stash(live), ...this.load(allDrafts[i], live), done: false, edit: false, drafts: allDrafts.filter((_, n) => n !== i), s: 's' + allDrafts[i].last }));
    const openPlan = (i) => () => this.setState({ s: 'plan', from: 'plaene', ...(i < 0 ? {} : { ...live.plans[i], plans: [{ snap: live.snap, packed: live.packed, mix: live.mix, sent: live.sent, sweet: live.sweet }, ...live.plans.filter((_, n) => n !== i)] }) });
    const killDraft = (i) => { const rest = { ...live, drafts: allDrafts.filter((_, n) => n !== i) }; this.setState({ sheet: null, del: null, drafts: [], ...this.promote(rest) }); };
    const killPlan = () => { const [p, ...plans] = live.plans; this.setState({ sheet: null, del: null, s: 'plaene', snap: null, packed: {}, mix: null, sent: null, sweet: null, ...(p || {}), plans, ...this.promote(live) }); };
    const adjust = (k) => () => (k === 'zeit' ? this.setState({ time: true }) : this.setState({ s: k, cat: 'Alle', q: '', pre: this.keep(live) }));
    const isStale = !!live.snap && (diff('s1'));
    const hasPlan = !!live.snap, draftN = allDrafts.length;
    const SPT = [['rad', 'M20 40m-14 0a14 14 0 1 0 28 0a14 14 0 1 0-28 0M76 40m-14 0a14 14 0 1 0 28 0a14 14 0 1 0-28 0M20 40L34 16H64L48 40H20M34 16L48 40M76 40L62 10H72C78 10 78 18 72 18M28 12H40'], ['lauf', 'M6 48H88C92 36 78 32 66 29L46 10L38 16C32 22 22 20 16 14C8 22 6 36 6 48ZM44 26L52 19M52 32L60 24M6 39H34C46 39 50 48 60 48'], ['berg', 'M4 52L32 10L48 34L62 14L92 52ZM22 26L31 30L40 23M54 26L62 30L70 24'], ['ski', 'M4 50H78C86 50 90 47 92 42M12 40H70C78 40 82 37 84 32M30 32L46 4M40 6L51 11M24 27L36 33M58 32L74 4M68 6L79 11M52 27L64 33']].map((v) => { const on = v[0] === S.sport, has = live.mine.includes(v[0]); return { has, ...chk(has), rowBg: has ? W : P, swap: () => { const mine = has ? live.mine.filter((k) => k !== v[0]) : ['rad', 'lauf', 'berg', 'ski'].filter((k) => k === v[0] || live.mine.includes(k)); if (!mine.length) return; this.setState({ mine, ...(scr === 's2' && !mine.includes(live.sport) ? { sport: mine[0], gpx: false, botN: null } : {}) }); }, name: this.SP[v[0]][0], icon: v[1], on, bg: on ? Y : P, pick: () => this.setState({ sport: v[0], gpx: false, botN: null, own: { ...S.own, km: null, hm: null, v: null } }) }; });
    const pickN = inv.filter((p) => p.on).length, stockEmpty = !pickN && !hasMix, short = need - R.sum > 6;
    const stepN = { s1: 1, s2: 2, s3: 3, s4: 4, s5: 5 }[scr] || 0, tourLine = hm(D) + ' h, ' + short1(km) + ' km, ' + climb + ' Höhenmeter';
    const tabOn = inPlan ? S.from : scr === 'danach' ? 'start' : scr;
    return {
      scr, calm, y: (x) => this.y(x), figure: (...a) => this.figure(...a),
      is: { [scr]: true }, go: Object.fromEntries(['start', 's1', 's2', 's3', 's4', 's5', 'plan', 'mix', 'packen', 'fahrt', 'warum', 'plaene', 'vorrat', 'profil', 'danach'].map((s) => [s, go(s)])),
      nx: Object.fromEntries([['s1', 'Stimmt, weiter zur Tour', 's2'], ['s2', 'Weiter zum Wetter', 's3'], ['s3', 'Weiter zur Intensität', 's4'], ['s4', 'Weiter zum Vorrat', 's5'], ['s5', 'Plan berechnen']].map((x) => [x[0], { t: inEdit ? 'Übernehmen' : x[1], go: inEdit ? () => this.setState({ s: 'anpassen', pre: null }) : x[2] ? go(x[2]) : () => this.calc() }])), inWiz: !inEdit, inEdit,
      adj2: { rows: adjusting ? [['s1', 'Deine Daten', prof.kg.v + ' kg, Schweißrate ' + prof.sweat.sign + prof.sweat.v + ' l/h'], ['s2', 'Tour', sp[0] + ', ' + short1(km) + ' km, ' + hm(D) + ' h'], ['zeit', 'Start', (S.ort ?? 'Kiel') + ', ' + dayN + ' um ' + clk(h0)], ['s3', 'Wetter', T + ' °C' + (S.temp == null ? ' laut Vorhersage' : ', von dir angepasst')], ['s4', 'Intensität', L.name], ['s5', 'Vorrat und Flaschen', (pickN === 1 ? '1 Produkt' : pickN + ' Produkte') + ', ' + (hasBot ? nB + ' × ' + { mix: 'eigener Mix', pulver: 'Fertigpulver', wasser: 'Wasser' }[bot0] : 'keine Flasche')]].map((r) => ({ name: r[1], v: r[2], changed: diff(r[0]), tag: diff(r[0]) ? 'geändert' : '', go: adjust(r[0]) })) : [],
        head: !nDiff ? 'Noch nichts geändert' : 'Neu: ' + R.sum + '\u00a0g und ≈\u00a0' + de(lit) + '\u00a0l', sub: !nDiff ? 'Tippe an, was anders ist.' : 'Bisher ' + (old ? old.sum + '\u00a0g und ≈\u00a0' + old.litres + '\u00a0l.' : '') + (started ? ' Mischen und Packen fangen dann neu an.' : ''),
        cta: nDiff ? 'Plan aktualisieren' : 'Zurück zum Plan', save: () => (nDiff ? (this.setState({ packed: {}, mix: null, sent: null, sweet: null, t: 0, wi: null }), this.reveal()) : this.setState({ s: 'plan', ...this.promote(live) })), exit: () => this.setState({ s: 'plan', ...this.promote(live) }) },
      askDelPlan: () => this.setState({ sheet: 'del', del: 'plan' }), delOpen: live.sheet === 'del', delTitle: live.del === 'plan' ? 'Plan löschen?' : 'Entwurf löschen?', delText: live.del === 'plan' ? 'Dein Plan für ' + sp[0] + ' ' + dayT + ' verschwindet mit Mischung, Packliste und Fahrplan.' : 'Deine Angaben zu dieser Tour gehen verloren. Profil und Vorrat bleiben.', delGo: () => (live.del === 'plan' ? killPlan() : killDraft(live.del || 0)), delCta: live.del === 'plan' ? 'Plan löschen' : 'Entwurf löschen',
      infoOpen: live.sheet === 'gramm' || live.sheet === 'wasser', infoG: live.sheet === 'gramm', infoW: live.sheet === 'wasser', infoTitle: live.sheet === 'gramm' ? R.sum + ' g Kohlenhydrate' : '≈ ' + de(lit) + ' l Wasser', openG: () => this.setState({ sheet: 'gramm' }), openW: () => this.setState({ sheet: 'wasser' }), toAll: () => this.setState({ sheet: null, s: 'warum' }),
      infoGText: tiny ? 'So kurze Touren schaffst du aus deinen Speichern.' : 'Für „' + L.name + '“ und ' + hm(D) + ' h brauchst du ' + L.rate + ' g pro Stunde.' + (R.sum !== need ? ' Deine Produkte ergeben zusammen ' + R.sum + ' g.' : ''), infoWText: prof.sweat.sign ? 'Geschätzt, weil wir deine Schweißrate noch nicht genau kennen. Mit deinem eigenen Wert wird die Menge genauer.' : 'Deine Schweißrate ist dein eigener Wert. Geschätzt bleibt der Einfluss des Wetters.',
      sug: split(glS, frS), sugB: split(malto, frB), hasSug: R.sum > 0, sugRatio: ratio(glS, frS), mixLine: (nB > 1 ? 'Zwei gleiche ' + (lauf ? 'Softflasks' : 'Flaschen') + ', je ' : 'Eine ' + (lauf ? 'Softflask' : 'Flasche') + ', ') + ml + '\u00a0ml mit ' + R.bottle + '\u00a0g Kohlenhydraten.', mixRatio: food.length ? 'Mit deinen Snacks sind Glukose und Fruktose im Verhältnis ' + ratio(glS, frS) + '.' : 'Das Verhältnis ist ' + ratio(glS, frS) + '.',
      sugNote: gluH > 63 ? 'Das sind ' + Math.round(gluH) + ' g Glukose pro Stunde. Mehr als etwa 60 g davon schafft dein Darm kaum. Nimm etwas mit mehr Fruktose dazu, zum Beispiel Datteln.' : frS > R.sum * 0.48 ? 'Das ist viel Fruktose auf einmal und kann auf den Magen schlagen. Tausch etwas Obst gegen einen Riegel.' : L.rate <= 60 ? 'Bis etwa 60 g pro Stunde käme dein Darm auch mit einer Zuckerart aus. Mit beiden hast du Luft nach oben.' : 'Glukose und Fruktose nehmen verschiedene Wege durch den Darm. Nur zusammen schaffst du mehr als etwa 60 g pro Stunde.',
      sweet: { on: own2 && R.bottle > 0, locked: mixN > 0, f: frB, all: R.bottle, min: frMin, max: frMax, auto: frAuto, share: R.sum ? frS / R.sum : 0, set: (f) => this.setState({ sweet: clampN(Math.round(f), frMin, frMax) }) },
      mixInfo: { ml, nB, bottle: R.bottle, salt, food: food.length > 0 }, windMin: S.sport === 'rad' ? cost : 0, bot0, nB,
      ownWatt: S.own.watt != null, pickWatt: () => this.setState({ ...setOwn('watt', String(S.own.watt ?? def.watt)), sheet: 'watt' }),
      botOpts: [1, 2].map((i) => ({ name: i === 1 ? '1 ' + bn : '2 ' + bn + (lauf ? 's' : 'n'), on: nB === i, ink: nB === i ? W : N, pick: () => this.setState({ botN: i }) })), botX: (nB - 1) * 100 + '%', botHint: 'Du brauchst ≈\u00a0' + de(lit) + '\u00a0l. ' + (gap > 0 ? 'Davon füllst du ' + de(gap) + '\u00a0l unterwegs nach.' : nB > nAuto ? 'Eine würde auch reichen.' : nB > 1 ? 'Das passt in zwei.' : 'Das passt in eine.'),
      prodOpen: live.sheet === 'prod', pd: { ...icon(P1.kind), name: P1.name, sub: P1.g + ' g Kohlenhydrate ' + P1.per, ...Object.fromEntries(Object.entries(split(P1.g - P1.fr, P1.fr, P1.label || P1.own ? '' : '≈\u00a0')).map(([k, x]) => ['s' + k, x])), fr: P1.fr, n: P1.n, src: P1.own ? 'Dein eigener Wert' : P1.label ? 'Steht so auf der Packung' : P1.cat === 'Obst' ? 'Geschätzt, schwankt je nach Reife' : 'Geschätzt, auf der Packung fehlt die Angabe', frLess: setFr(-1), frMore: setFr(1), nLess: setN(-1), nMore: setN(1) },
      sportsOpen: live.sheet === 'sports', openSports: () => this.setState({ sheet: 'sports' }), canAdd: live.mine.length < 4, sportCols: 'repeat(' + (live.mine.length < 4 ? live.mine.length + 1 : 4) + ', minmax(0, 1fr))', mineText: live.mine.map((k) => this.SP[k][0]).join(', '),
      hasPlan, hasDraft: draftN > 0, open: !hasPlan && draftN > 0, empty: !hasPlan && !draftN, notEmpty: hasPlan || draftN > 0, heroR: !hasPlan && draftN ? '96px' : '24px', askDelDraft: () => this.setState({ sheet: 'del', del: 0 }),
      cardOn: hasPlan ? draftN > 0 : draftN > 1, cardTitle: hasPlan ? (draftN > 1 ? draftN + ' Entwürfe sind noch offen' : 'Entwurf noch offen') : draftN === 2 ? 'Noch ein Entwurf offen' : draftN - 1 + ' weitere Entwürfe offen', cardNote: hasPlan && draftN === 1 ? this.SP[allDrafts[0].sport][0] + ', Schritt ' + allDrafts[0].last + ' von 5' : 'Alle unter „Pläne“', cardBars: [1, 2, 3, 4, 5].map((i) => ({ bg: i <= ((allDrafts[hasPlan ? 0 : 1] || {}).last || 0) ? N : W })), cardGo: hasPlan && draftN === 1 ? openDraft(0) : go('plaene'),
      draftRows: scr === 'plaene' ? allDrafts.map((d, i) => ({ name: this.SP[d.sport][0], note: 'Schritt ' + d.last + ' von 5: ' + stepName[d.last], bars: [1, 2, 3, 4, 5].map((k) => ({ bg: k <= d.last ? N : W })), go: openDraft(i), del: () => this.setState({ sheet: 'del', del: i }), label: 'Entwurf ' + this.SP[d.sport][0] + ' löschen' })) : [],
      planRows: scr === 'plaene' && hasPlan ? [{ when: cap(dayN) + ' um ' + clk(h0), sum: R.sum, line: tourLine, go: openPlan(-1) }, ...live.plans.map((p, i) => { const v = this.peek(p.snap); return { when: v.whenCap, sum: v.sum, line: v.tourLine, go: openPlan(i) }; })] : [],
      showTabs: ['start', 'vorrat', 'plaene', 'profil', 'plan'].includes(scr),
      tabs: [['start', 'Start', 'M4 11l8-7 8 7v9h-6v-6h-4v6H4z'], ['vorrat', 'Vorrat', 'M3 4h18v5H3zM5 9v11h14V9M10 13h4'], ['plaene', 'Pläne', 'M4 4h16v16H4zM8 9h8M8 14h5'], ['profil', 'Profil', 'M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4 21c1-5 4-7 8-7s7 2 8 7']].map((v) => { const on = v[0] === tabOn; return { name: v[1], d: v[2], cur: on ? 'page' : 'false', ink: N, w: on ? 700 : 500, fill: on && v[0] === 'start' ? N : 'none', go: () => this.setState({ s: v[0], cat: 'Alle', q: '' }) }; }),
      tabX: Math.max(0, ['start', 'vorrat', 'plaene', 'profil'].indexOf(tabOn)) * 100 + '%', warumPad: 12,
      wiz: { n: stepN, title: { 1: 'Stimmt das noch?', 2: 'Was hast du vor?', 3: 'Wie wird das Wetter?', 4: sp[7], 5: 'Was darf mit?' }[stepN] || '', back: inEdit ? () => this.setState({ s: 'anpassen', ...(live.pre || {}), pre: null }) : go(stepN > 1 ? 's' + (stepN - 1) : 'start'), head: inEdit ? 'Plan anpassen' : 'Schritt ' + stepN + ' von 5', backText: inEdit ? 'Zurück, ohne zu ändern' : 'Einen Schritt zurück', bars: [1, 2, 3, 4, 5].map((i) => ({ bg: i <= stepN ? N : G })) },
      fresh: () => this.setState({ ...this.stash(live), s: 's1', sport: live.mine[0], day: 1, clock: '09:00', ort: null, lvl: 2, botN: null, sel: { bot: 'mix' }, pre: null, done: false, gpx: false, temp: null, adj: false, last: 1, edit: false, own: { ...live.own, km: null, hm: null, v: null, watt: null } }),
      data: [['kg', 'Gewicht', 'Für deine Wassermenge'], ['ftp', 'Leistung (FTP)', 'Für deine Watt je Stufe'], ['sweat', 'Schweißrate', 'Für deine Trinkmenge'], ['na', 'Salz im Schweiß', 'Für das Natrium im Mix'], ['tol', 'Verträglichkeit', 'Obergrenze pro Stunde']].map((d) => ({ name: d[1], why: d[2], v: prof[d[0]].sign + prof[d[0]].v, unit: prof[d[0]].unit, label: d[1] + ' ändern', open: () => this.setState({ sheet: d[0] }) })),
      editOpen: ['kg', 'ftp', 'sweat', 'na', 'tol', 'watt'].includes(S.sheet), editNum: ['kg', 'ftp', 'tol', 'watt'].includes(S.sheet), closeSheet: () => this.setState({ sheet: null }),
      edit: { title: { watt: 'Geplante Leistung', kg: 'Gewicht', ftp: 'Leistung (FTP)', tol: 'Verträglichkeit', sweat: 'Schweißrate', na: 'Salz im Schweiß' }[S.sheet] || '', help: { watt: 'Wir ordnen deine Watt über deine FTP der passenden Stufe zu.', kg: 'Bis etwa 2 % davon darfst du unterwegs an Wasser verlieren.', ftp: 'So viel Watt schaffst du ungefähr eine Stunde lang. Ohne Test bleibt der Wert geschätzt.', tol: 'So viele Kohlenhydrate pro Stunde verträgst du. Wenn du es nicht weißt, lass 90 stehen.' }[S.sheet] || '', v: (prof[S.sheet] || prof.kg).v, unit: (prof[S.sheet] || prof.kg).unit, set: (prof[S.sheet] || prof.kg).set, ...Object.fromEntries([['less', -1], ['more', 1]].map(([k, d]) => [k, () => { const s = S.sheet === 'kg' ? 1 : 5; this.setState(setOwn(S.sheet, String(Math.max(s, Math.round(num(S.sheet)) + d * s)))); }])) },
      prof, rad: sp[5] === 'rad', lauf, berg,
      sportsAll: SPT, sports: SPT.filter((x) => x.has),
      asks: [['sweat', 'Wie stark schwitzt du?', S.own.sweat != null ? 'Dein eigener Wert' : '≈ ' + def.sweat + ' l pro Stunde', [['Wenig', 0], ['Mittel', 1], ['Viel', 2], ['Messwert', 3]], S.own.sweat != null ? 3 : S.sw, (v) => v === 3 ? { own: { ...S.own, sweat: S.own.sweat ?? def.sweat } } : { sw: v, own: { ...S.own, sweat: null } }], ['na', 'Wie viel Salz verlierst du?', S.own.na != null ? 'Aus deinem Test' : 'Der Mittelwert reicht für die meisten', [['Mittelwert', 0], ['Testwert', 1]], S.own.na != null ? 1 : 0, (v) => ({ own: { ...S.own, na: v ? S.own.na ?? '800' : null } })]].filter((a) => a[0] === S.sheet).map((a) => { const n = a[3].length; return { name: a[1], note: a[2], show: S.own[a[0]] != null, label: a[0] === 'na' ? 'Natrium im Schweiß' : 'Schweißrate', v: prof[a[0]].v, unit: prof[a[0]].unit, set: prof[a[0]].set, thumbW: 100 / n + '%', thumbX: a[4] * 100 + '%', opts: a[3].map((o) => { const on = o[1] === a[4]; return { name: o[0], on, ink: on ? W : N, pick: () => this.setState(a[5](o[1])) }; }) }; }),
      gpxOn: S.gpx, gpxOff: !S.gpx, routeAll: RT.all, wind: { head: RT.d[0], side: RT.d[1], tail: RT.d[2] }, tourNote: S.gpx ? 'Deine Route steht fest. Änderst du die Zeit, passt sich das Tempo an.' : 'Änderst du die Zeit, passt sich die Distanz an.',
      timeOpen: S.time, openTime: () => this.setState({ time: true }), closeTime: () => this.setState({ time: false }), startText: cap(dayN) + ', ' + clk(h0) + ' Uhr', timeCta: cap(dayN) + ' um ' + clk(h0) + ' starten',
      days: dates.map((d, n) => { const on = n === S.day; return { wd: n === 0 ? 'Heute' : WD[d.getDay()].slice(0, 2), d: d.getDate(), on, label: WD[d.getDay()] + ', ' + d.getDate() + '.', bg: on ? N : P, ink: on ? W : N, pick: () => this.setState({ day: n, temp: null, adj: false }) }; }),
      wheels: [wheel('Stunde', Array.from({ length: 24 }, (_, n) => n), hh, (v) => two(v) + ':' + two(mm)), wheel('Minute', [0, 15, 30, 45], Math.max(0, [0, 15, 30, 45].indexOf(mm)), (v) => two(hh) + ':' + two(v))],
      when: dayT + ' um ' + clk(h0), whenCap: cap(dayN) + ' um ' + clk(h0), ort: S.ort ?? 'Kiel', setOrt: (e) => this.setState({ ort: e.target.value }), ortNote: S.ort != null ? 'Von dir eingetragen' : S.gpx ? 'Startpunkt deiner Route' : 'Dein Standort', span: (S.ort ?? 'Kiel') + ', ' + dayN + ' ' + clk(h0) + ' bis ' + clk(h0 + D / 60),
      hours: hrs.map((i, k) => ({ x: tx0(i), y: ty0(tv[k]), ly: ty0(tv[k]) - 12, t: Math.round(tv[k]) + '°', h: clk(h0 + i) })), tline: 'M0 ' + ty0(tv[0]) + 'L' + hrs.map((i, k) => tx0(i) + ' ' + ty0(tv[k])).join('L') + 'L390 ' + ty0(tv[tv.length - 1]), tarea: 'M0 ' + ty0(tv[0]) + 'L' + hrs.map((i, k) => tx0(i) + ' ' + ty0(tv[k])).join('L') + 'L390 ' + ty0(tv[tv.length - 1]) + 'V124H0Z', sunny: T >= 20, cloudy: T < 20, adj: S.adj, auto: !S.adj, adjText: S.adj ? 'Zurücksetzen' : 'Anpassen', toggleAdj: () => this.setState(S.adj ? { adj: false, temp: null } : { adj: true, temp: T }), wxNote: S.adj ? 'Von dir angepasst' : 'Aus der Vorhersage', feel: T < 12 ? 'Kühl' : T < 20 ? 'Mild' : T < 27 ? 'Warm' : 'Heiß', drink: T < 12 ? 'Du schwitzt wenig' : T < 20 ? 'Du schwitzt normal' : T < 27 ? 'Du schwitzt mehr' : 'Du schwitzt viel',
      winds: [['Gegenwind', N], ['Seitenwind', W], ['Rückenwind', Y]].map((x, i) => ({ name: x[0], c: x[1], pct: Math.round(part[i] * 100) + '%', km: (S.gpx ? '' : '≈ ') + (i === 1 ? Math.round(km) - Math.round(part[0] * km) - Math.round(part[2] * km) : Math.round(part[i] * km)) + ' km' })), windNote: (S.gpx ? '' : 'Geschätzt für eine Rundtour. ') + (S.sport !== 'rad' ? 'Der Rückenwind gleicht den Gegenwind nicht ganz aus.' : 'Kostet dich etwa ' + cost + ' min, trotz Rückenwind.'),
      addOpen: !!S.add, addForm: S.add || blank(), openAdd: () => this.setState({ add: blank(S.q.trim()) }), closeAdd: () => this.setState({ add: null }), addName: S.q.trim() ? '„' + S.q.trim() + '“ hinzufügen' : 'Produkt hinzufügen', setAddName: (e) => this.setState({ add: { ...S.add, name: e.target.value } }), setAddZ: (e) => this.setState({ add: { ...S.add, z: e.target.value.replace(/[^\d]/g, '').slice(0, 3) } }), addGuess: S.add && +S.add.g ? (() => { const f = addFr(S.add); return 'Ergibt ≈\u00a0' + (+S.add.g - f) + '\u00a0g Glukose und ≈\u00a0' + f + '\u00a0g Fruktose.'; })() : 'Daraus schätzen wir Glukose und Fruktose.', setAddG: (e) => this.setState({ add: { ...S.add, g: e.target.value.replace(/[^\d]/g, '').slice(0, 3) } }), addLess: () => this.setState({ add: { ...S.add, n: Math.max(1, S.add.n - 1) } }), addMore: () => this.setState({ add: { ...S.add, n: Math.min(20, S.add.n + 1) } }),
      addX: Math.max(0, ['Riegel', 'Gels', 'Obst', 'Snacks'].indexOf((S.add || {}).cat)) * 100 + '%',
      addCats: ['Riegel', 'Gels', 'Obst', 'Snacks'].map((c) => { const on = !!S.add && S.add.cat === c; return { name: c, on, bg: on ? N : 'transparent', ink: on ? W : N, pick: () => this.setState({ add: { ...S.add, cat: c } }) }; }), addBad: !S.add || !S.add.name.trim() || !+S.add.g, addBg: !S.add || !S.add.name.trim() || !+S.add.g ? '#5C5A54' : N,
      saveAdd: () => { const a = S.add, nm = a.name.trim(); this.setState({ extra: [{ id: 'x' + (S.extra.length + 1), cat: a.cat, kind: { Riegel: 'riegel', Gels: 'gel', Obst: 'frucht', Snacks: 'tuete' }[a.cat], name: nm, short: nm.length > 9 ? nm.slice(0, 8) + '.' : nm, g: +a.g, fr: addFr(a), per: 'pro Stück', n: a.n }, ...S.extra], add: null, q: '', cat: 'Alle' }); },
      empties: inv.filter((p) => !p.n).map((p) => ({ name: p.name, ...icon(p.kind), note: p.g + ' g ' + p.per, back: () => this.setState(refill(p.id, 1)) })), hasEmpty: inv.some((p) => !p.n), stockCount: inv.length + ' Produkte und 4 Flaschen',
      openWatt: () => this.setState({ sheet: 'watt' }), levelNote: S.sport === 'rad' ? (S.own.watt == null ? '≈\u00a0' + prof.watt.v + '\u00a0Watt, geschätzt aus deiner FTP' : prof.watt.v + '\u00a0Watt, dein Wert') : 'Nimm, was zu den meisten Kilometern passt.', hero: { i: S.lvl, kind: S.sport },
      dur: hm(D), durMin: D, durDe: de(D / 60, D % 60 ? 1 : 0), durLess: setDur(-15), durMore: setDur(15),
      gpx: () => this.setState({ gpx: !S.gpx, own: { ...S.own, km: null, hm: null, v: null } }), routeLine: short1(km) + ' km, ' + climb + ' Höhenmeter',
      line, area: line + ' V201 H0 Z', tr: calm ? 'none' : 'flex-grow .45s var(--spring), background-color .18s, color .18s, scale .3s var(--spring)',
      levels: Lv.map((l, i) => ({ ...l, kind: S.sport, figW: i === S.lvl ? 116 : 88, on: i === S.lvl, grow: i === S.lvl ? 1.75 : 1, size: i === S.lvl ? '28px' : '20px', bg: i === S.lvl ? Y : P, pick: () => this.setState({ lvl: i, own: { ...S.own, watt: null } }) })),
      q: S.q, setQ: (e) => this.setState({ q: e.target.value }), groups, cat: S.cat, nohit: !groups.length,
      cats: ['Alle', 'Riegel', 'Gels', 'Obst', 'Snacks'].map((c) => ({ name: c, on: c === S.cat, ink: c === S.cat ? W : N, pick: () => this.setState({ cat: c }) })), catX: ['Alle', 'Riegel', 'Gels', 'Obst', 'Snacks'].indexOf(S.cat) * 100 + '%',
      stockWarn: stockEmpty || short, stockEmpty, calcBg: stockEmpty ? '#8A8F9F' : Y, stockHead: stockEmpty ? 'Noch nichts ausgewählt' : (pickN ? pickN + (pickN === 1 ? ' Produkt' : ' Produkte') : '') + (pickN && hasBot ? ' und ' : '') + ({ mix: 'dein Mix', pulver: 'Fertigpulver', wasser: 'Wasser' }[bot0] || ''), stockNote: stockEmpty ? 'Tippe an, was in den Plan darf.' : short ? 'Das reicht noch nicht ganz. Nimm mehr dazu.' : 'Reicht für deine Tour.',
      calc: () => this.calc(),
      ride: (() => {
        const fx = -50 + S.p * 490, cl = (v) => Math.max(1, Math.min(389, v)), ang = Math.atan2(this.y(cl(fx + 14)) - this.y(cl(fx - 14)), 28) * 40, gb = { rad: 96, lauf: 89, berg: 88, ski: 92 }[S.sport], pick = all.length > 7 ? [0, 1, 2, 3, 4, 5, 6].map((i) => all[Math.round(i * (all.length - 1) / 6)]) : all;
        let x = -20; const xs = pick.map((e) => (x = Math.max(x + 46, 26 + e.m / D * 300))), over = Math.max(0, x - 364);
        return { w: Math.max(0, fx), at: 'translate(' + fx.toFixed(1) + ' ' + this.y(cl(fx)).toFixed(1) + ') rotate(' + ang.toFixed(1) + ') scale(.95) translate(-60 ' + -gb + ')', fig: { ...this.figure(berg ? 0 : S.lvl, S.sport, S.p * 44), ground: 'M0 0' }, g: Math.round(R.sum * (1 - Math.pow(1 - S.p, 2))),
          text: ['Kohlenhydrate berechnen', 'Wasser dazurechnen', 'Vorrat durchsehen', 'Snacks verteilen'][Math.min(3, Math.floor(S.p * 4))],
          stops: pick.map((e, i) => { const px = xs[i] - over, f = e.b ? (lauf ? 'softflask' : 'flasche') : foods.find((q) => q.name === e.name).kind; return { ...icon(f), at: 'translate(' + (px - 17).toFixed(1) + ' ' + (this.y(cl(px)) - 62).toFixed(1) + ') scale(.55)', pop: fx > px + 6 ? 1 : 0 }; }) };
      })(),
      barInk: ['start', 'rechnen', 'packen', 'danach'].includes(scr) || (scr === 'warum' && live.barDark) ? W : N, setBarDark: (barDark) => this.setState({ barDark }),
      tourLine, verb: sp[6], saltNote: D > 120 ? 'Weil du länger als zwei Stunden unterwegs bist, gehört auch Natrium hinein.' : 'Natrium ist erst ab etwa zwei Stunden wichtig.', done: hasPlan, heroTitle: hasPlan ? 'Dein Plan ist fertig' : draftN ? 'Deine Tour ist noch nicht fertig geplant' : 'Wohin geht es als Nächstes?', heroTop: hasPlan || draftN ? cap(dayN) + ' um ' + clk(h0) + ', ' + T + ' °C' : 'Keine Tour geplant', heroCta: hasPlan ? 'Plan öffnen' : draftN ? 'Weiterplanen' : 'Tour planen', heroGo: hasPlan ? () => this.setState({ s: 'plan', from: 'start' }) : go('s' + live.last), heroNew: !hasPlan && !draftN, draftLine: 'Schritt ' + live.last + ' von 5: ' + stepName[live.last] + '. ' + hm(D) + ' h, ' + short1(km) + ' km',
      editPlan: () => this.setState({ ...this.stash(live), ...this.load(live.snap, live), done: true, edit: true, s: 'anpassen' }), wizClose: () => this.setState({ s: 'start' }), wizCloseText: 'Schließen, der Entwurf bleibt gespeichert',
      stale: isStale && (scr === 'profil' || (scr === 'danach' && live.fbs === 2)), recalc: () => this.calc({ ...this.stash(live), ...this.load(live.snap, live), done: true, edit: true }),
      planBack: S.from === 'plaene' ? 'Pläne' : 'Start', planExit: () => this.setState({ s: S.from }),
      past: [['Sonntag', '2:45 h, 68 km', 165], ['7. Juni', '2:00 h, 21 km gelaufen', 100], ['30. Mai', '4:00 h, 96 km', 240], ['23. Mai', '1:30 h, 40 km', 60]].map((o) => ({ day: o[0], tour: o[1], g: o[2] })),
      parts: tasks.map((x) => ({ name: x[1], note: x[3], on: x[2], dot: x[2] ? Y : 'transparent', ring: x[2] ? Y : W, tick: x[2] ? N : 'transparent', tap: x[4], label: x[1] + (x[2] ? ' wieder öffnen' : ' abhaken'), go: go(x[0]) })), taskHead: doneN === tasks.length ? 'Alles bereit' : 'Vor dem Start', taskNote: doneN + ' von ' + tasks.length + ' erledigt', openTasks: doneN === tasks.length ? 'Alles bereit, gute Tour!' : tasks.length - doneN === 1 ? 'Noch 1 Punkt vor dem Start offen' : 'Noch ' + (tasks.length - doneN) + ' Punkte vor dem Start offen',
      planWord: tiny ? '' : 'Kohlenhydrate', waterWord: 'Wasser', planLine: tiny ? 'Für ' + D + '\u00a0min reichen deine Speicher. Iss vorher normal und nimm Wasser mit.' : ', das sind ' + (Math.abs(need - R.sum) > 6 ? '≈\u00a0' + Math.round(R.sum / D * 60) : L.rate) + '\u00a0g pro Stunde. ' + (short ? 'Dein Ziel wären ' + need + '\u00a0g, dafür reicht der Vorrat nicht.' : cap(dayN) + ' um ' + clk(h0) + ', ' + hm(D) + '\u00a0h unterwegs.'), waterLine: gap > 0 ? ' bei ' + T + '\u00a0°C, ' + (hasBot ? de(gap) + '\u00a0l davon unterwegs nachfüllen' : 'alles unterwegs holen') : ' bei ' + T + '\u00a0°C, geschätzt', sumNote: 'Deine Produkte ergeben zusammen ' + R.sum + '\u00a0g, näher kommt dein Vorrat nicht heran.', sumDiff: R.sum !== need,
      mixDone, mixOpen: !mixDone, packDone: !left, sendOpen: S.sheet === 'send', openSend: () => this.setState({ sheet: 'send' }), sentOk, sending: S.sent === 'busy', sentDone: () => this.setState({ sheet: null, s: 'plan' }), notSent: !sentOk, sendCta: S.sent === 'busy' ? 'Wird gesendet' : 'An ' + dev + ' senden', toGarmin: () => { if (S.sent === 'busy') return; this.setState({ sent: 'busy' }); this.to = setTimeout(() => this.setState({ sent: 'garmin' }), calm ? 0 : 1300); }, toPhone: () => this.setState({ sent: 'handy' }), sentText: S.sent === 'handy' ? 'Dein Handy erinnert dich' : 'Liegt auf deine' + (S.sport === 'rad' ? 'm Garmin Edge' : 'r Garmin Uhr'),
      dev, alarm: { n: all.length, name: (ev[0] || all[0] || {}).name || '', g: (ev[0] || all[0] || {}).g || 0, clock: hm((ev[0] || all[0] || { m: 0 }).m) },
      askOpen: S.sheet === 'ask', openAsk: () => this.setState({ sheet: 'ask' }), talk: S.talk.map((i) => (typeof i === 'number' ? { q: QA[i][0], a: QA[i][1] } : { q: i, a: 'In diesem Entwurf sind nur die drei Beispielfragen hinterlegt.' })), quick: QA.map((x, i) => ({ q: x[0], go: () => this.setState({ talk: [...S.talk, i] }) })).filter((_, i) => !S.talk.includes(i)), qa: S.qa, setQa: (e) => this.setState({ qa: e.target.value }), sendQa: () => S.qa.trim() && this.setState({ talk: [...S.talk, S.qa.trim()], qa: '' }),
      sum: R.sum, need, rate: L.rate, lvlName: L.name, litres: de(lit), temp: T, sweat: de(sweat), lost: de(lost), spare: de(spare), kg: String(S.own.kg ?? def.kg), limit: de(limit),
      limitNote: spare <= r1(limit) ? 'Mit ' + de(spare) + ' l bleibst du darunter.' : 'Mit ' + de(spare) + ' l liegst du darüber, trink also mehr.', drinkW: lost ? lit / lost * 100 + '%' : '50%', barLabel: de(lit) + ' l trinken, ' + de(spare) + ' l Reserve',
      rateBars: Lv.map((l, i) => ({ name: l.name, g: l.rate + ' g', w: l.rate / 90 * 100 + '%', bg: i === S.lvl ? N : W, fw: i === S.lvl ? 700 : 400 })), rateNote: 'Bei ' + hm(D) + ' h empfehlen Studien ' + (lo ? lo + ' bis ' : 'bis zu ') + Math.round(hi) + ' g pro Stunde. Je härter du unterwegs bist, desto weiter oben liegt dein Wert.' + (boost ? ' Nach deiner letzten Rückmeldung sind 5 g mehr dabei.' : ''),
      hasMix, conc: de(R.bottle / ml * 100), ml,
      accText: ['Hoch', 'Gut', 'Mittel'][guess], acc: [0, 1, 2].map((i) => ({ bg: i < 3 - guess + (guess === 2 ? 1 : 0) ? N : G })), accNote: guess === 2 ? 'Zwei Werte sind geschätzt: deine Intensität nach Gefühl und deine Schweißrate. Menschen schwitzen sehr unterschiedlich, deshalb lohnt sich hier eine Messung am meisten.' : guess ? (prof.sweat.sign ? 'Deine Schweißrate' : 'Deine Intensität') + ' ist noch geschätzt. Alles andere rechnet mit deinen eigenen Zahlen.' : 'Der Plan rechnet mit deinen eigenen Zahlen.',
t, clock: hm(t), tx: X(t), ty: this.y(X(t)), needle: 'M' + X(t) + ' ' + this.y(X(t)) + 'V200', eaten: Math.round(got), nowText, setT: (e) => this.setState({ t: +e.target.value }),
      rowH: Math.max(36, Math.min(44, Math.floor(234 / Math.max(1, all.length)))) + 'px', events: all.map((e) => ({ m: e.m, clock: hm(e.m), name: e.name, amount: e.b && !hasMix ? 'Wasser' : e.g + ' g', weight: e === focus ? 700 : 400, color: e.m < t ? '#5C5A54' : N, jump: () => this.setState({ t: e.m }) })),
      items, trayCols: 'repeat(' + Math.max(1, n) + ', minmax(0, 1fr))', traySize: n > 4 ? '13px' : '15px', packTitle: left ? (lauf ? 'Weste packen' : berg ? 'Rucksack packen' : 'Taschen packen') : 'Alles dabei', packSub: left ? 'Noch ' + left + ' von ' + n + ', tippe zum Einpacken' : gap > 0 ? 'Denk ans Nachfüllen: ' + de(gap) + ' l fehlen noch' : R.sum + ' g Kohlenhydrate sind startklar',
      bottle: R.bottle, steps, lv: { malto0: own2 ? lvY[0] : lvY[1], fruc0: lvY[1], salt0: lvY[2] }, mixStep: mixN, mixOrder: own2 ? ['malto', 'fruc', 'salt', 'water'] : ['malto', 'water'],
      gapTitle: gap > 0 ? 'Plane ' + de(gap) + '\u00a0l zum Nachfüllen ein' : 'Passt in deine ' + (lauf ? 'Softflask' : 'Flasche') + (nB > 1 ? (lauf ? 's' : 'n') : ''), gapText: 'Du brauchst ≈\u00a0' + de(lit) + '\u00a0l, ' + (nB > 1 ? 'beide fassen ' : 'sie fasst ') + de(fit, fit % 0.5 ? 2 : 1) + '\u00a0l.',
      wiT: S.wi ?? T, setWi: (e) => this.setState({ wi: +e.target.value }), wiText: wiL === lit ? 'Damit rechnet dein Plan. Schieb, um zu vergleichen.' : 'Dann bräuchtest du ≈\u00a0' + de(wiL) + '\u00a0l statt ' + de(lit) + '\u00a0l. Dein Plan bleibt, wie er ist.', toSweat: () => this.setState({ s: 'profil', sheet: 'sweat', wi: null }),
      setTemp: (e) => this.setState({ temp: +e.target.value, adj: true }),
      fbRow: live.fbM == null ? 'Wie lief es am Sonntag?' : 'Danke für deine Rückmeldung', fbRowNote: live.fbM == null ? 'Zwei Fragen, dann wird dein nächster Plan genauer' : 'Neue Pläne rechnen schon damit',
      fbAsk: live.fbs < 2, fbEnd: live.fbs === 2, fb0: live.fbs === 0, fb1: live.fbs === 1, fbStep: 'Frage ' + (live.fbs + 1) + ' von 2', fbBack: () => (live.fbs ? this.setState({ fbs: live.fbs - 1 }) : this.setState({ s: 'start' })), fbOpen: () => this.setState({ s: 'danach', fbs: live.fbM == null ? 0 : 2 }),
      fbTitle: ['Haben Essen und Trinken gereicht?', 'Wie ging es deinem Magen?', live.fbA || live.fbM ? 'Das ändert sich ab jetzt' : 'Das hat gepasst'][live.fbs],
      fbOut: live.fbs < 2 ? [] : [['Schweißrate', prof.sweat.sign + prof.sweat.v, 'l/h', live.fbA % 2 ? 'Bisher ' + de((live.fbBase || {}).sweat || 0) + '. Neue Pläne enthalten mehr Wasser.' : 'Zum fünften Mal bestätigt. Das ist jetzt dein eigener Wert, keine Schätzung mehr.'], ['Verträglichkeit', live.fbM ? prof.tol.v : '60', 'g/h', live.fbM ? 'Am Sonntag waren es 60. Neue Pläne bleiben darunter, bis dein Magen sich daran gewöhnt hat.' : 'So viel hast du am Sonntag gut vertragen.'], ...(live.fbA > 1 ? [['Kohlenhydrate', live.fbM ? 'gleich' : '+\u00a05', live.fbM ? '' : 'g/h', live.fbM ? 'Mehr Energie wäre gut, aber erst soll dein Magen mitkommen.' : 'Neue Pläne enthalten etwas mehr Energie.']] : [])].map((r) => ({ name: r[0], v: r[1], unit: r[2], note: r[3] })),
      staleCta: 'Plan für ' + (live.snap ? dayN : '') + ' neu berechnen',
      answers: (live.fbs === 1 ? [['Gut', 'Ich habe nichts gemerkt'], ['Etwas flau', 'Es ging, war aber unangenehm'], ['Schlecht', 'Mir war übel oder ich hatte Krämpfe']] : [['Ja', 'Beides hat gut gepasst'], ['Wasser war knapp', 'Am Ende hatte ich Durst'], ['Energie war knapp', 'Mir ging die Kraft aus'], ['Beides war knapp', 'Durst und keine Kraft mehr']]).map((a, i) => { const on = (live.fbs === 1 ? live.fbM : live.fbA) === i; return { name: a[0], desc: a[1], on, bg: on ? N : W, ink: on ? W : N, pick: () => this.setState(live.fbs === 1 ? this.learn(live.fbA, i, live) : { fbA: i, fbs: 1 }) }; })
    };
  }
}
