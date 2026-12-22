// ---- shared helpers for the appointment-slot explainer teasers (Japanese-only pages) ----
window.TZ = (function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, attrs) { return H.t2(g, x, y, s, '', attrs || {}); }
  // explanation column: title + lines [[text, size?, fill?, weight?], ...]
  function panel(g, x, y, title, color, lines) {
    var p = el('g', {}, g), yy = y;
    if (title) { T(p, x, yy, title, { 'font-size': 18, 'font-weight': 650, fill: color || C.ink }); yy += 44; }
    lines.forEach(function (l) {
      if (l === null) { yy += 22; return; }
      if (typeof l === 'string') l = [l];
      T(p, x, yy, l[0], { 'font-size': l[1] || 16, fill: l[2] || C.ink, 'font-weight': l[3] || 400 });
      yy += (l[1] || 16) + 10;
    });
    return p;
  }
  // paired horizontal bars (orange vs blue) on a common linear axis
  // o: {x0, x1, v0, v1, y0, rowH, rows:[{label, a, b, la, lb}], t0, dt, ticks:[..], fmt}
  function pairs(g, o) {
    var sc = function (v) { return o.x0 + (v - o.v0) / (o.v1 - o.v0) * (o.x1 - o.x0); };
    var yEnd = o.y0 + o.rows.length * o.rowH;
    (o.ticks || []).forEach(function (v) {
      el('line', { x1: sc(v), x2: sc(v), y1: o.y0 - 8, y2: yEnd, stroke: C.hair, 'stroke-width': 1 }, g);
      el('text', { x: sc(v), y: yEnd + 22, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.fmt ? o.fmt(v) : String(v);
    });
    el('line', { x1: o.x0, x2: o.x0, y1: o.y0 - 8, y2: yEnd, stroke: C.ink, 'stroke-width': 1.5 }, g);
    var items = [];
    o.rows.forEach(function (r, i) {
      var y = o.y0 + i * o.rowH, bh = (o.rowH - 14) / 2;
      T(g, o.x0 - 12, y + bh + 6, r.label, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      [['a', C.a, 0], ['b', C.b, 1]].forEach(function (k) {
        if (r[k[0]] == null) return;
        var rect = el('rect', { x: o.x0, y: y + k[2] * (bh + 2), width: 0, height: bh, fill: k[1] }, g);
        var lab = el('text', { x: sc(r[k[0]]) + 6, y: y + k[2] * (bh + 2) + bh - 3, 'font-size': 14, 'font-weight': 600, fill: k[1] }, g);
        lab.textContent = r['l' + k[0]] || String(r[k[0]]);
        items.push({ rect: rect, lab: lab, w: sc(r[k[0]]) - o.x0, t0: o.t0 + i * (o.dt || 0.5) + k[2] * 0.25 });
      });
    });
    return items;
  }
  function renderBars(items, t) {
    items.forEach(function (b) {
      b.rect.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.7))));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
  }
  // title card: o = {cards:[[label, value]...], venue, title:[l1,l2], sub, authors:[..lines], url}
  function title(g, o) {
    var n = o.cards.length, w = 300, gap = 60, x = 480 - (n * w + (n - 1) * gap) / 2;
    o.cards.forEach(function (c, i) {
      var cx = x + i * (w + gap);
      el('rect', { x: cx, y: 40, width: w, height: 70, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 68, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 96, c[1], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 170, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 220 + i * 40, 'font-size': o.tsize || 32, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 220 + o.title.length * 40;
    T(g, 480, y + 2, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 50 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 60 + o.authors.length * 26 + 20, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
    T(g, 480, 512, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
  }
  function note(g, s) { return T(g, 940, 520, s, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }); }
  function fades(gs, B, t) {
    gs.forEach(function (g, i) {
      var a = B[i], b = B[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
  }
  // a small binary tree drawn from a nested spec: {l:'B', y:[..], n:[..]} or {leaf:'1'}
  // returns {g, nodes:[{el, depth}], edges:[...]} ; dx halves per level
  function tree(g, spec, x, y, dx, dy, color) {
    var out = { nodes: [], edges: [] };
    (function rec(s, x, y, dx, d) {
      if (s.leaf != null) {
        var r = el('rect', { x: x - 20, y: y - 16, width: 40, height: 32, rx: 6, fill: '#fff', stroke: color, 'stroke-width': 1.8 }, g);
        var tx = el('text', { x: x, y: y + 6, 'font-size': 16, 'text-anchor': 'middle', fill: C.ink }, g); tx.textContent = s.leaf;
        out.nodes.push({ el: r, tx: tx, d: d, leaf: true });
        return;
      }
      [[s.yes, -1, '1'], [s.no, 1, '0']].forEach(function (c) {
        var e = el('line', { x1: x, y1: y + 18, x2: x + c[1] * dx, y2: y + dy - 18, stroke: color, 'stroke-width': 1.8 }, g);
        var lb = el('text', { x: x + c[1] * dx / 2 + c[1] * 10, y: y + dy / 2 + 4, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g); lb.textContent = c[2];
        out.edges.push({ el: e, lb: lb, d: d });
        rec(c[0], x + c[1] * dx, y + dy, dx / 2, d + 1);
      });
      var ci = el('circle', { cx: x, cy: y, r: 20, fill: color }, g);
      var tx = el('text', { x: x, y: y + 6, 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: '#fff' }, g); tx.textContent = s.l;
      out.nodes.push({ el: ci, tx: tx, d: d });
    })(spec, x, y, dx, 0);
    return out;
  }
  return { T: T, panel: panel, pairs: pairs, renderBars: renderBars, title: title, note: note, fades: fades, tree: tree };
})();
// =====================================================================
// teaser-scenes.js — Feng, Niazadeh, Saberi, Near-Optimal Bayesian Online Assortment of Reusable Resources
// (Operations Research 2024; arXiv 2512.06997v1). Unofficial explainer.
// Scenes 1-3 are schematics with explainer-chosen toy numbers (labelled 模式図): 3 products x 4 units,
// and a smooth made-up path of "units in use" around its mean.
// Scene 4 draws the guarantees computed from the paper's formulas: 1 - eps*(c) with eps* from Eq. (1)
// (Algorithm 2) and the hybrid max(1/2, 1 - eps*(c)) (Theorems 3-4).
// Colours: orange = naive simulation of the LP (in-expectation feasibility); blue = this paper's discarding.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '客のタイプは既知の分布から引かれる。客は見せた品揃えから 1 つを借り、借りた品は確率的な期間のあと戻る。', en: '' },
    { ja: '期待値 LP の解をそのまま真似ると、在庫の制約は<span class="A">平均でしか守れず</span>、在庫を超える時刻が出る。', en: '' },
    { ja: '<span class="B">各品を確率 γ で捨てる</span>と、貸出中の数の期待値は (1−γ)c に下がり、在庫切れの確率は c について指数的に小さくなる。', en: '' },
    { ja: '保証は在庫が小さいうちは 1/2 で、最小の初期在庫 c_min が大きくなると 1 に近づく。', en: '' },
    { ja: '客のタイプの分布が分かる再利用資源の品揃えで、在庫が大きいほど最適に近づく方策を示した研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 660;

  // ---- scene 1 data: [time, product, unit, return time, assortment shown, chosen] ----
  var PRODUCTS = ['品 A', '品 B', '品 C'];
  var EVENTS = [
    [0.9, 0, 0, 6.4, '{A, B}', 'A'],
    [2.2, 1, 0, 7.9, '{A, B, C}', 'B'],
    [3.5, 0, 1, 7.9, '{A, C}', 'A'],
    [4.8, 2, 0, 7.9, '{B, C}', 'C']
  ];

  // ---- scenes 2-3: a made-up smooth path of units in use, as a fraction of c ----
  function noise(u) { return (Math.sin(0.9 * u) + 0.6 * Math.sin(2.3 * u + 1) + 0.4 * Math.sin(5.1 * u + 2)) / 2; }
  var CX0 = 90, CX1 = 590, CY0 = 400, CY1 = 110; // value 0 -> CY0, value 1.3 -> CY1
  function cy(v) { return CY0 - v / 1.3 * (CY0 - CY1); }
  var NP = 120;
  function pathFor(mean) {
    var d = '';
    for (var k = 0; k <= NP; k++) {
      var x = CX0 + k / NP * (CX1 - CX0), v = mean + 0.16 * noise(k / NP * 14);
      d += (k ? ' L' : 'M') + x.toFixed(1) + ',' + cy(v).toFixed(1);
    }
    return d;
  }
  function overCount(mean) {
    var n = 0;
    for (var k = 0; k <= NP; k++) if (mean + 0.16 * noise(k / NP * 14) > 1) n++;
    return n;
  }
  function chart(g, label) {
    el('line', { x1: CX0, x2: CX0, y1: CY1 - 10, y2: CY0, stroke: C.ink, 'stroke-width': 1.4 }, g);
    el('line', { x1: CX0, x2: CX1 + 10, y1: CY0, y2: CY0, stroke: C.ink, 'stroke-width': 1.4 }, g);
    T(g, CX1 + 14, CY0 + 5, '時刻', { 'font-size': 14, fill: C.muted });
    T(g, CX0, CY1 - 24, label, { 'font-size': 15, fill: C.muted });
    el('line', { x1: CX0, x2: CX1, y1: cy(1), y2: cy(1), stroke: C.ink, 'stroke-width': 2 }, g);
    T(g, CX0 - 10, cy(1) + 5, 'c', { 'font-size': 16, 'font-weight': 650, fill: C.ink, 'text-anchor': 'end' });
    T(g, CX0 - 10, CY0 + 5, '0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
  }

  // ---- scene 4: guarantees from Eq. (1) ----
  function ratio2(c) {
    var best = 0;
    for (var k = 0; k <= 2000; k++) {
      var g = k / 2000, v = (1 - g) * (1 - Math.exp(-g * g * c / (2 - g)));
      if (v > best) best = v;
    }
    return best;
  }
  var GX0 = 120, GX1 = 580, GY0 = 400, GY1 = 110;
  function gx(c) { return GX0 + c / 100 * (GX1 - GX0); }
  function gy(v) { return GY0 - v * (GY0 - GY1); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 70, '3 種類の品、各 4 単位の在庫', { 'font-size': 15, fill: C.muted });
    S.units = [];
    PRODUCTS.forEach(function (name, p) {
      var y = 110 + p * 80;
      T(g1, 150, y + 34, name, { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
      S.units.push([0, 1, 2, 3].map(function (u) {
        return el('rect', { x: 170 + u * 64, y: y + 8, width: 52, height: 40, rx: 6, fill: '#fff', stroke: C.ink, 'stroke-width': 1.5 }, g1);
      }));
    });
    S.who = el('text', { x: 70, y: 380, 'font-size': 16, fill: C.ink }, g1);
    S.show = el('text', { x: 70, y: 410, 'font-size': 16, fill: C.ink }, g1);
    S.pick = el('text', { x: 70, y: 440, 'font-size': 16, fill: C.muted }, g1);
    T(g1, 70, 470, '灰色：貸出中（期間が終わると白に戻る）', { 'font-size': 14, fill: C.muted });
    S.p1 = TZ.panel(g1, PX, 120, '再利用資源の品揃え', C.ink, [['客のタイプ z ~ F_t を見て', 15], ['在庫のある品から', 15], ['品揃えを決める', 15], null, ['料金・選び方・利用期間は', 15, C.muted], ['タイプごとに違ってよい', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    chart(g2, '品 i の貸出中の単位数');
    S.path2 = el('path', { d: pathFor(1.0), fill: 'none', stroke: C.a, 'stroke-width': 3 }, g2);
    S.len2 = S.path2.getTotalLength ? S.path2.getTotalLength() : 1500;
    S.path2.setAttribute('stroke-dasharray', S.len2);
    T(g2, CX1 - 4, cy(1.3) + 18, '期待値は c 以下', { 'font-size': 15, fill: C.a, 'text-anchor': 'end' });
    S.cnt2 = el('text', { x: CX0 + 10, y: CY0 - 16, 'font-size': 15, 'font-weight': 600, fill: C.a }, g2);
    S.p2 = TZ.panel(g2, PX, 140, '真似るだけでは', C.a, [['LP は貸出中の数の', 15], ['期待値だけを在庫以下にする', 15], null, ['実際の経路では', 15, C.muted], ['在庫を超える時刻がある', 15, C.muted]]);
    TZ.note(g2, '模式図（経路は解説者が作った例）');

    // ===== scene 3 =====
    var g3 = S.g[2];
    chart(g3, '品 i の貸出中の単位数');
    S.mean3 = el('line', { x1: CX0, x2: CX1, y1: cy(1), y2: cy(1), stroke: C.b, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }, g3);
    S.meanl3 = el('text', { x: CX1 - 4, y: cy(1) + 22, 'font-size': 15, fill: C.b, 'text-anchor': 'end' }, g3);
    S.path3 = el('path', { d: pathFor(1.0), fill: 'none', stroke: C.b, 'stroke-width': 3 }, g3);
    S.g3t = el('text', { x: CX0 + 10, y: CY0 - 16, 'font-size': 15, 'font-weight': 600, fill: C.b }, g3);
    S.p3 = TZ.panel(g3, PX, 120, '品ごとに少し捨てる', C.b, [['Ŝ の各品を確率 γ で外す', 15], ['部分品揃えの抽出で', 15], ['残った品が選ばれる確率を', 15], ['LP の解と同じに戻す', 15], null, ['失う収益は約 γ の割合', 15, C.muted]]);
    TZ.note(g3, '模式図（経路は解説者が作った例）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 76, '期待値 LP に対する競争比の保証', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    [0, 0.25, 0.5, 0.75, 1].forEach(function (v) {
      el('line', { x1: GX0, x2: GX1, y1: gy(v), y2: gy(v), stroke: C.hair }, g4);
      el('text', { x: GX0 - 10, y: gy(v) + 5, 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }, g4).textContent = String(v);
    });
    [1, 25, 50, 75, 100].forEach(function (c) {
      el('text', { x: gx(c), y: GY0 + 22, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g4).textContent = String(c);
    });
    T(g4, (GX0 + GX1) / 2, GY0 + 48, '最小の初期在庫 c_min', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    el('line', { x1: GX0, x2: GX0, y1: GY1, y2: GY0, stroke: C.ink, 'stroke-width': 1.4 }, g4);
    el('line', { x1: GX0, x2: GX1, y1: GY0, y2: GY0, stroke: C.ink, 'stroke-width': 1.4 }, g4);
    var d2 = '', dh = '';
    S.r = {};
    for (var c = 1; c <= 100; c += 1) {
      var r = ratio2(c); S.r[c] = r;
      d2 += (c > 1 ? ' L' : 'M') + gx(c).toFixed(1) + ',' + gy(r).toFixed(1);
      dh += (c > 1 ? ' L' : 'M') + gx(c).toFixed(1) + ',' + gy(Math.max(0.5, r)).toFixed(1);
    }
    S.alg2 = el('path', { d: d2, fill: 'none', stroke: C.b, 'stroke-width': 1.6, 'stroke-dasharray': '3 4' }, g4);
    S.hyb = el('path', { d: dh, fill: 'none', stroke: C.b, 'stroke-width': 3.4 }, g4);
    S.lenh = S.hyb.getTotalLength ? S.hyb.getTotalLength() : 1000;
    S.hyb.setAttribute('stroke-dasharray', S.lenh);
    S.alg2l = T(g4, gx(8), gy(0.14), 'Algorithm 2：1 − ε*(c)', { 'font-size': 14, fill: C.b });
    S.marks = [20, 50, 100].map(function (c, i) {
      var v = S.r[c];
      var m = el('g', {}, g4);
      el('circle', { cx: gx(c), cy: gy(v), r: 5, fill: C.b }, m);
      el('text', { x: gx(c) - 6, y: gy(v) - 12, 'font-size': 14, 'font-weight': 600, fill: C.b, 'text-anchor': c === 100 ? 'end' : 'middle' }, m).textContent = v.toFixed(2);
      return { g: m, t0: 28.6 + i * 0.7 };
    });
    S.p4 = TZ.panel(g4, PX, 140, '混合の方策', C.b, [['max(1/2, 1 − ε*(c_min))', 15], ['ε*(c) = O(√(log c / c))', 15], null, ['c_min が小さいとき：1/2', 15, C.muted], ['大きいとき：1 に近づく', 15, C.muted]]);
    TZ.note(g4, '論文の式 (1) から解説者が計算して作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['競争比（期待値 LP に対して）', '1 − min{1/2, ε*(c_min)}'], ['実験（貸出あり）', 'IB より平均 11.47% 高い']],
      venue: 'OPERATIONS RESEARCH 2024', title: ['Near-Optimal Bayesian Online Assortment', 'of Reusable Resources'], tsize: 29,
      sub: '再利用資源のベイズ型オンライン品揃えで最適に近い競争比',
      authors: ['Yiding Feng, Rad Niazadeh, Amin Saberi'], url: 'doi.org/10.1287/opre.2020.0687'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1: units in use and the latest arrival
    S.units.forEach(function (row) { row.forEach(function (r) { r.setAttribute('fill', '#fff'); }); });
    var last = null;
    EVENTS.forEach(function (e) {
      if (t >= e[0] && t < e[3]) S.units[e[1]][e[2]].setAttribute('fill', C.gray);
      if (t >= e[0]) last = e;
    });
    var k = last ? EVENTS.indexOf(last) + 1 : 0;
    S.who.textContent = last ? '客 ' + k + ' が来た（タイプ z_' + k + ' ~ F_' + k + '）' : '客を待っている';
    S.show.textContent = last ? '見せた品揃え：' + last[4] : '';
    S.pick.textContent = last ? '選ばれた品：' + last[5] + '（確率的な期間だけ貸出）' : '';
    S.p1.setAttribute('opacity', seg(t, 1.5, 2.3));
    // scene 2: draw the orange path, then count the times above c
    S.path2.setAttribute('stroke-dashoffset', S.len2 * (1 - seg(t, 8.6, 12.0)));
    var n2 = overCount(1.0);
    S.cnt2.textContent = t >= 12.2 ? '在庫 c を超えた時刻：' + n2 + ' / ' + (NP + 1) : '';
    S.p2.setAttribute('opacity', seg(t, 10.0, 10.8));
    // scene 3: gamma sweeps 0 -> 0.25
    var gam = 0.25 * seg(t, 17.0, 21.0);
    var mean = 1 - gam;
    S.path3.setAttribute('d', pathFor(mean));
    S.mean3.setAttribute('y1', cy(mean)); S.mean3.setAttribute('y2', cy(mean));
    S.meanl3.setAttribute('y', cy(mean) + 22);
    S.meanl3.textContent = '期待値 (1 − γ)c';
    S.g3t.textContent = 'γ = ' + gam.toFixed(2) + '　在庫 c を超えた時刻：' + overCount(mean) + ' / ' + (NP + 1);
    S.p3.setAttribute('opacity', seg(t, 18.0, 18.8));
    // scene 4: hybrid curve and marks
    S.hyb.setAttribute('stroke-dashoffset', S.lenh * (1 - seg(t, 25.0, 28.2)));
    S.alg2.setAttribute('opacity', seg(t, 24.6, 25.4));
    S.alg2l.setAttribute('opacity', seg(t, 24.6, 25.4));
    S.marks.forEach(function (m) { m.g.setAttribute('opacity', seg(t, m.t0, m.t0 + 0.5)); });
    S.p4.setAttribute('opacity', seg(t, 26.0, 26.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
