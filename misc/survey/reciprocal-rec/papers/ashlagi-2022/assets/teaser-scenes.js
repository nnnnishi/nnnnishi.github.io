// ---- shared helpers for the reciprocal-rec explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — I. Ashlagi, A. K. Krishnaswamy, R. Makhijani, D. Saban, K. Shiragur, Assortment Planning for
// Two-Sided Sequential Matching Markets (Operations Research 2022; arXiv 1907.04485). Unofficial explainer.
// Scenes 1-3 are schematics drawn by the explainer (labelled 模式図): the customers, suppliers, menus and buckets are
// toy examples. Scene 4 uses the numbers of Table 1 of arXiv v3 ((lambda_v, lambda_o) = (1, 1) rows; the 0.36-0.47
// and 0.33 in the side panel are the range of the Mean column and the smallest Min over all 24 settings).
// Colours: orange = collisions (many customers choosing the same supplier); blue = the paper's algorithm and its matches.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '顧客は見せられたメニューから 1 人を選ぶか、誰も選ばない。供給者は自分を選んだ顧客から 1 人を選ぶか、誰も選ばない。互いに選んだ組だけがマッチになる。', en: '' },
    { ja: '同じ供給者を多くの顧客に見せると、選択が集まっても受けられるのは 1 人だけになる（<span class="A">衝突</span>）。最適なメニューを求める問題は強 NP 困難である。', en: '' },
    { ja: '<span class="B">論文のアルゴリズム</span>は似た供給者をバケットにまとめ、線形計画で表示の数を決め、同じバケットの供給者を均等に見せる。', en: '' },
    { ja: '供給者 100 人のシミュレーションで、アルゴリズムは緩い上界の 1/3 以上のマッチ数を得た。', en: '' },
    { ja: '二面市場で推薦の候補をどう組むかを、強 NP 困難性と定数倍の近似保証の両面から扱った研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  var CX = 150, SX = 500, CY = [170, 250, 330, 410], SY = [190, 290, 390];

  function node(g, x, y, label, col, fill) {
    var gg = el('g', {}, g);
    el('circle', { cx: x, cy: y, r: 22, fill: fill || '#fff', stroke: col || C.ink, 'stroke-width': 1.8 }, gg);
    T(gg, x, y + 6, label, { 'font-size': 16, 'font-weight': 650, 'text-anchor': 'middle', fill: col || C.ink });
    return gg;
  }
  function link(g, i, j, attrs) {
    var a = { x1: CX + 22, y1: CY[i], x2: SX - 22, y2: SY[j], stroke: C.gray, 'stroke-width': 1.4 };
    for (var k in attrs) a[k] = attrs[k];
    return el('line', a, g);
  }
  function heads(g) {
    T(g, CX, 120, '顧客', { 'font-size': 16, 'font-weight': 600, fill: C.muted, 'text-anchor': 'middle' });
    T(g, SX, 120, '供給者', { 'font-size': 16, 'font-weight': 600, fill: C.muted, 'text-anchor': 'middle' });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: two-stage choice =====
    var g1 = S.g[0];
    heads(g1);
    var menus = [[0, 1], [0, 2], [1], [0, 2]];
    S.menu1 = el('g', {}, g1);
    menus.forEach(function (m, i) { m.forEach(function (j) { link(S.menu1, i, j, {}); }); });
    S.pick1 = el('g', {}, g1);
    [[0, 1], [1, 0], [3, 2]].forEach(function (p) { link(S.pick1, p[0], p[1], { stroke: C.ink, 'stroke-width': 3 }); });
    T(S.pick1, CX + 40, CY[2] + 32, '誰も選ばない', { 'font-size': 14, fill: C.muted });
    S.match1 = el('g', {}, g1);
    [[0, 1], [1, 0]].forEach(function (p) { link(S.match1, p[0], p[1], { stroke: C.b, 'stroke-width': 5 }); });
    T(S.match1, SX + 32, SY[2] + 6, '誰も選ばない', { 'font-size': 14, fill: C.muted });
    ['1', '2', '3', '4'].forEach(function (s, i) { node(g1, CX, CY[i], s); });
    ['A', 'B', 'C'].forEach(function (s, j) { node(g1, SX, SY[j], s); });
    S.p1 = TZ.panel(g1, PX, 150, '2 段階の選択', C.ink, [['1. 顧客はメニューから', 15], ['   MNL で 1 人を選ぶ', 15], null, ['2. 供給者は自分を選んだ', 15], ['   顧客から 1 人を選ぶ', 15], null, ['互いに選んだ組がマッチ', 15, C.b, 650]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: collision =====
    var g2 = S.g[1];
    heads(g2);
    S.menu2 = el('g', {}, g2);
    [0, 1, 2, 3].forEach(function (i) { link(S.menu2, i, 0, {}); });
    link(S.menu2, 2, 1, {});
    S.pick2 = el('g', {}, g2);
    [0, 1, 3].forEach(function (i) { link(S.pick2, i, 0, { stroke: C.a, 'stroke-width': 3 }); });
    link(S.pick2, 2, 1, { stroke: C.ink, 'stroke-width': 3 });
    S.match2 = el('g', {}, g2);
    link(S.match2, 1, 0, { stroke: C.b, 'stroke-width': 5 });
    ['1', '2', '3', '4'].forEach(function (s, i) { node(g2, CX, CY[i], s); });
    node(g2, SX, SY[0], 'A', C.a, '#FCEBDF');
    node(g2, SX, SY[1], 'B');
    node(g2, SX, SY[2], 'C', C.gray);
    T(g2, SX + 32, SY[0] - 28, '人気の供給者', { 'font-size': 14, fill: C.a });
    S.lost2 = el('g', {}, g2);
    [0, 3].forEach(function (i) {
      T(S.lost2, CX - 44, CY[i] + 7, '×', { 'font-size': 22, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    });
    T(S.lost2, CX - 60, CY[3] + 46, '断られた顧客はマッチしない', { 'font-size': 14, fill: C.a });
    S.p2 = TZ.panel(g2, PX, 150, '衝突', C.a, [['選択が同じ供給者に集まると', 15], ['受けられるのは 1 人だけ', 15], null, ['依頼が多いほど供給者は', 15, C.muted], ['顧客の誰かを選びやすい', 15, C.muted], null, ['最適なメニューを求めるのは', 15, C.a, 650], ['強 NP 困難', 15, C.a, 650]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: bucketing, LP, balanced menus =====
    var g3 = S.g[2];
    var GX = 130, GY = 150, CW = 100, RH = 80;
    var cols = ['[1/8, 1/4)', '[1/4, 1/2)', '[1/2, 1)'], rows = ['[4, 8)', '[2, 4)', '[1, 2)'];
    S.hl3 = el('rect', { x: GX + CW, y: GY + RH, width: CW, height: RH, fill: C.bsoft, stroke: C.b, 'stroke-width': 2.5 }, g3);
    for (var r = 0; r <= 3; r++) el('line', { x1: GX, y1: GY + r * RH, x2: GX + 3 * CW, y2: GY + r * RH, stroke: C.hair, 'stroke-width': 1.4 }, g3);
    for (var c = 0; c <= 3; c++) el('line', { x1: GX + c * CW, y1: GY, x2: GX + c * CW, y2: GY + 3 * RH, stroke: C.hair, 'stroke-width': 1.4 }, g3);
    cols.forEach(function (s, i) { T(g3, GX + i * CW + CW / 2, GY + 3 * RH + 22, s, { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }); });
    rows.forEach(function (s, i) { T(g3, GX - 10, GY + i * RH + RH / 2 + 5, s, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }); });
    T(g3, GX + 1.5 * CW, GY + 3 * RH + 48, '公開スコア v（2 倍ごとに区切る）', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    T(g3, GX - 60, GY - 18, '外部の選択肢 q（2 倍ごと）', { 'font-size': 15, fill: C.ink });
    var R = H.rng(7);
    S.dots3 = [];
    for (var k = 0; k < 26; k++) {
      var cx = GX + 10 + R() * (3 * CW - 20), cy = GY + 10 + R() * (3 * RH - 20);
      S.dots3.push(el('circle', { cx: cx, cy: cy, r: 5, fill: C.ink }, g3));
    }
    // exposure counts in the highlighted bucket: balanced
    S.bal3 = el('g', {}, g3);
    var BX = 480, BY = 380, cnt = [5, 5, 4, 5];
    T(S.bal3, BX, 160, '色を付けたバケットの', { 'font-size': 14, fill: C.b });
    T(S.bal3, BX, 180, '供給者ごとの表示回数', { 'font-size': 14, fill: C.b });
    S.bars3 = cnt.map(function (n, i) {
      T(S.bal3, BX + 18 + i * 44, BY + 22, String(i + 1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      return { r: el('rect', { x: BX + 4 + i * 44, y: BY, width: 28, height: 0, fill: C.b }, S.bal3), h: n * 26 };
    });
    el('line', { x1: BX - 6, y1: BY, x2: BX + 180, y2: BY, stroke: C.ink, 'stroke-width': 1.4 }, S.bal3);
    el('line', { x1: BX - 6, y1: BY - 6 * 26, x2: BX + 180, y2: BY - 6 * 26, stroke: C.muted, 'stroke-width': 1.2, 'stroke-dasharray': '5 4' }, S.bal3);
    T(S.bal3, BX + 2, BY - 6 * 26 - 10, '上限 2 + q/(2w)', { 'font-size': 14, fill: C.muted });
    S.st3 = [
      [['1. v と q で似た供給者を', 15], ['   バケットにまとめる', 15]],
      [['2. 線形計画で、各顧客に', 15], ['   どのバケットから何人', 15], ['   見せるかを決めて丸める', 15]],
      [['3. 同じバケットの供給者を', 15], ['   均等に見せる', 15]]
    ].map(function (lines, i) {
      return TZ.panel(g3, PX, [190, 270, 370][i], '', C.ink, lines);
    });
    T(g3, PX, 150, '論文のアルゴリズム', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    TZ.note(g3, '模式図（低価値の供給者の場合）');

    // ===== scene 4: simulation (Table 1, (lambda_v, lambda_o) = (1, 1)) =====
    var g4 = S.g[3];
    T(g4, 70, 70, 'シミュレーション：供給者 100 人、(λv, λo) = (1, 1)、25 市場の平均', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var data = [[50, 10.63, 23.50, '0.45'], [75, 13.73, 30.88, '0.44'], [100, 16.04, 36.74, '0.44'], [125, 17.22, 41.40, '0.42'], [150, 18.48, 45.98, '0.40'], [200, 20.49, 52.36, '0.39']];
    var X0 = 170, SCL = 8, Y0 = 104, RW = 52;
    S.bars4 = [];
    data.forEach(function (d, i) {
      var y = Y0 + i * RW;
      T(g4, X0 - 14, y + 26, 'm = ' + d[0], { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      [[d[2], C.gray, 0, d[2].toFixed(2), C.muted], [d[1], C.b, 1, d[1].toFixed(2) + '（比 ' + d[3] + '）', C.b]].forEach(function (b) {
        var yy = y + 4 + b[2] * 21;
        var rect = el('rect', { x: X0, y: yy, width: 0, height: 18, fill: b[1] }, g4);
        var lab = el('text', { x: X0 + b[0] * SCL + 8, y: yy + 15, 'font-size': 14, 'font-weight': 600, fill: b[4] }, g4);
        lab.textContent = b[3];
        S.bars4.push({ rect: rect, lab: lab, w: b[0] * SCL, t0: 24.6 + i * 0.5 + b[2] * 0.25 });
      });
    });
    el('line', { x1: X0, y1: Y0 - 4, x2: X0, y2: Y0 + data.length * RW, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    var lg = el('g', {}, g4);
    el('rect', { x: X0, y: 432, width: 16, height: 14, fill: C.gray }, lg);
    T(lg, X0 + 24, 444, '上界（補題 5.1 の線形緩和）', { 'font-size': 14, fill: C.muted });
    el('rect', { x: X0 + 250, y: 432, width: 16, height: 14, fill: C.b }, lg);
    T(lg, X0 + 274, 444, 'アルゴリズム', { 'font-size': 14, fill: C.b });
    S.p4 = TZ.panel(g4, PX, 150, '上界の 1/3 以上', C.b, [['24 通りの設定で、比の', 15], ['平均は 0.36〜0.47、', 15], ['最小は 0.33', 15], null, ['上界は顧客の外部の選択肢を', 15, C.muted], ['考えないので緩い', 15, C.muted]]);
    TZ.note(g4, '論文の Table 1 の数値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['計算量', '強 NP 困難'], ['近似の保証', '最適の定数倍']],
      venue: 'OPERATIONS RESEARCH 2022 · ARXIV 2019', title: ['Assortment Planning for Two-Sided', 'Sequential Matching Markets'], tsize: 30,
      sub: '二面の逐次マッチング市場での品揃え計画',
      authors: ['Itai Ashlagi, Anilesh K. Krishnaswamy, Rahul Makhijani,', 'Daniela Saban, Kirankumar Shiragur'], url: 'arxiv.org/abs/1907.04485'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.menu1.setAttribute('opacity', seg(t, 0.8, 1.6));
    S.pick1.setAttribute('opacity', seg(t, 2.4, 3.2));
    S.match1.setAttribute('opacity', seg(t, 4.0, 4.8));
    S.p1.setAttribute('opacity', seg(t, 5.0, 5.8));
    S.menu2.setAttribute('opacity', seg(t, 8.8, 9.6));
    S.pick2.setAttribute('opacity', seg(t, 10.0, 10.8));
    S.match2.setAttribute('opacity', seg(t, 11.6, 12.2));
    S.lost2.setAttribute('opacity', seg(t, 12.4, 13.0));
    S.p2.setAttribute('opacity', seg(t, 13.2, 14.0));
    S.hl3.setAttribute('opacity', seg(t, 18.0, 18.6));
    S.dots3.forEach(function (d, i) { d.setAttribute('opacity', seg(t, 16.6 + i * 0.03, 17.2 + i * 0.03)); });
    S.st3.forEach(function (s, i) { s.setAttribute('opacity', seg(t, 17.2 + i * 1.6, 17.8 + i * 1.6)); });
    S.bal3.setAttribute('opacity', seg(t, 20.2, 20.8));
    S.bars3.forEach(function (b, i) {
      var k = seg(t, 20.6 + i * 0.3, 21.2 + i * 0.3);
      b.r.setAttribute('height', b.h * k);
      b.r.setAttribute('y', 380 - b.h * k);
    });
    S.bars4.forEach(function (b) {
      b.rect.setAttribute('width', b.w * H.ease(seg(t, b.t0, b.t0 + 0.7)));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
