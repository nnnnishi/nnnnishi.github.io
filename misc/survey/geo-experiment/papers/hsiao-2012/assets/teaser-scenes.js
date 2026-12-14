// ---- shared helpers for the geo-experiment explainer teasers (Japanese-only pages) ----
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
  // a row of slot cells (one resource's timeline). returns array of rects; fill set in render or here
  // o: {x, y, n, w, h, label, states:[0 free | 1 booked | 2 highlight-a | 3 highlight-b], gap}
  function slots(g, o) {
    var cells = [], gap = o.gap == null ? 3 : o.gap;
    if (o.label) T(g, o.x - 12, o.y + o.h / 2 + 6, o.label, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
    for (var k = 0; k < o.n; k++) {
      var s = o.states ? o.states[k] : 0;
      cells.push(el('rect', { x: o.x + k * o.w, y: o.y, width: o.w - gap, height: o.h, rx: 4,
        fill: s === 1 ? C.gray : s === 2 ? C.a : s === 3 ? C.b : '#fff', stroke: s ? 'none' : C.hair, 'stroke-width': 1.4 }, g));
    }
    return cells;
  }
  function fillOf(s) { return s === 1 ? C.gray : s === 2 ? C.a : s === 3 ? C.b : s === 4 ? '#FCEBDF' : s === 5 ? C.bsoft : '#fff'; }
  return { T: T, panel: panel, pairs: pairs, renderBars: renderBars, title: title, note: note, fades: fades, tree: tree, slots: slots, fillOf: fillOf };
})();
// =====================================================================
// teaser-scenes.js — Hsiao, Ching & Wan, A Panel Data Approach for Program Evaluation (J. Applied Econometrics 2012).
// Unofficial explainer. Scenes 1 and 2 are schematics (labelled 模式図; the curves are random draws, not data).
// Scene 3 uses the paper's AICc coefficients for the CEPA analysis; scene 4 uses the paper's mean growth rates.
// Colours: orange = predicted counterfactual (no policy); blue = observed Hong Kong after the policy.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '処置を受けたのは香港だけである。政策がなかった場合の香港の成長率は観測できない。', en: '' },
    { ja: 'どの国の成長率も少数の共通因子で動くなら、他国の成長率がその因子の代わりになる。', en: '' },
    { ja: '介入前の香港を少数の国で回帰する。係数に<span class="B">非負や和1の制約を置かない</span>。', en: '' },
    { ja: '回帰の予測を<span class="A">反実仮想</span>とすると、CEPA の後の成長率は約 4 ポイント押し上げられていた。', en: '' },
    { ja: '制約のない回帰で反実仮想を作る方法は、合成コントロールと並ぶもう1つの系統になった。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 660;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: one treated unit, many untreated =====
    var g1 = S.g[0];
    var X0 = 80, X1 = 600, Y0 = 420, TI = 40, N = 60;
    function px(t) { return X0 + t / N * (X1 - X0); }
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: X0, x2: X0, y1: Y0, y2: 110, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: px(TI), x2: px(TI), y1: Y0, y2: 110, stroke: C.muted, 'stroke-dasharray': '4 4' }, g1);
    T(g1, px(TI) + 6, 124, '政策の開始', { 'font-size': 14, fill: C.muted });
    T(g1, X0, 96, '実質 GDP 成長率（模式図）', { 'font-size': 15, fill: C.muted });
    T(g1, X1, Y0 + 24, '時点', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var R = H.rng(11), f = [], v = 0;
    for (var t = 0; t <= N; t++) { v = 0.8 * v + (R() - 0.5) * 1.2; f.push(v); }
    S.oth1 = el('g', {}, g1);
    for (var j = 0; j < 8; j++) {
      var b = 0.6 + R() * 0.8, a = (R() - 0.5) * 3, d = '';
      for (t = 0; t <= N; t++) d += (t ? 'L' : 'M') + px(t).toFixed(1) + ' ' + (270 - 34 * (a + b * f[t] + (R() - 0.5) * 0.6)).toFixed(1);
      el('path', { d: d, fill: 'none', stroke: C.gray, 'stroke-width': 1.6 }, S.oth1);
    }
    var dh = '';
    for (t = 0; t <= TI; t++) dh += (t ? 'L' : 'M') + px(t).toFixed(1) + ' ' + (260 - 40 * (1.1 * f[t] + (R() - 0.5) * 0.4)).toFixed(1);
    el('path', { d: dh, fill: 'none', stroke: C.ink, 'stroke-width': 3.5 }, g1);
    T(g1, px(TI) - 6, 300 - 40 * 1.1 * f[TI] + 40, '香港', { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'end' });
    S.q1 = T(g1, px(50), 250, '？', { 'font-size': 44, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 170, '処置単位は1つだけ', C.ink, [['介入後の香港について', 15], ['政策がなかった場合の', 15], ['成長率は観測できない', 15, C.a, 600], null, ['灰色は他の国・地域', 15, C.muted]]);
    TZ.note(g1, '模式図（線は乱数で描いたもの）');

    // ===== scene 2: factor structure =====
    var g2 = S.g[1];
    el('rect', { x: 70, y: 230, width: 150, height: 64, rx: 12, fill: C.panel }, g2);
    T(g2, 145, 270, '共通因子 f', { 'font-size': 18, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    var names = ['日本', '韓国', 'アメリカ', '台湾', '…', '香港'];
    S.ar2 = [];
    names.forEach(function (nm, i) {
      var y = 120 + i * 60, hk = (i === names.length - 1);
      var ln = el('line', { x1: 220, y1: 262, x2: 400, y2: y - 6, stroke: hk ? C.ink : C.gray, 'stroke-width': hk ? 2.5 : 2 }, g2);
      var box = el('g', {}, g2);
      el('rect', { x: 404, y: y - 28, width: 130, height: 40, rx: 8, fill: '#fff', stroke: hk ? C.ink : C.hair, 'stroke-width': 1.5 }, box);
      T(box, 469, y - 2, nm, { 'font-size': 16, 'font-weight': hk ? 650 : 400, fill: C.ink, 'text-anchor': 'middle' });
      S.ar2.push({ ln: ln, box: box, t0: 9.0 + i * 0.35 });
    });
    S.br2 = el('g', {}, g2);
    el('path', { d: 'M 545 96 Q 600 210 545 380', fill: 'none', stroke: C.b, 'stroke-width': 2.5 }, S.br2);
    el('path', { d: 'M 545 380 L 552 368 M 545 380 L 558 377', fill: 'none', stroke: C.b, 'stroke-width': 2.5 }, S.br2);
    S.p2 = TZ.panel(g2, PX, 160, '因子を推定しなくてよい', C.b, [['y = b′f + α + ε', 17, C.ink, 600], null, ['他国の成長率の線形結合で', 15], ['f を消せる', 15], null, ['香港を他国の成長率で予測する', 15, C.b, 600]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: coefficients =====
    var g3 = S.g[2];
    var W = [['オーストリア', 1.0116], ['韓国', 0.3447], ['ノルウェー', 0.3222], ['イタリア', 0.3177], ['メキシコ', 0.3129], ['シンガポール', 0.1845]];
    T(g3, 70, 92, '香港の成長率 ≈ 切片 + 6か国の成長率の和（係数つき）', { 'font-size': 19, 'font-weight': 650, fill: C.b });
    S.w3 = W.map(function (w, i) {
      var y = 130 + i * 52, g = el('g', {}, g3);
      T(g, 200, y + 22, w[0], { 'font-size': 17, fill: C.ink, 'text-anchor': 'end' });
      var r = el('rect', { x: 216, y: y, width: 0, height: 30, rx: 4, fill: C.b }, g);
      var lb = T(g, 224 + w[1] * 340, y + 22, w[1].toFixed(4), { 'font-size': 16, 'font-weight': 650, fill: C.b });
      return { r: r, lb: lb, w: w[1] * 340, t0: 17.0 + i * 0.4 };
    });
    S.p3 = TZ.panel(g3, PX, 150, '係数の和は約 2.49', C.b, [['非負・和1の制約なし', 16, C.ink, 600], ['切片も入れる', 15], null, ['国の数は AICc で選ぶ', 15], ['介入前 44 四半期で R² = 0.931', 15, C.muted]]);
    TZ.note(g3, 'CEPA の分析の AICc による係数（論文の表）');

    // ===== scene 4: results =====
    var g4 = S.g[3];
    T(g4, 70, 92, '介入後の平均の成長率（%）', { 'font-size': 19, 'font-weight': 650, fill: C.ink });
    S.bars4 = TZ.pairs(g4, { x0: 200, x1: 590, v0: 0, v1: 8, y0: 150, rowH: 120, t0: 25.0, dt: 1.2, ticks: [0, 2, 4, 6, 8],
      rows: [{ label: 'CEPA の後', a: 3.23, b: 7.26, la: '反実仮想 3.23', lb: '実際 7.26' },
             { label: '返還の後', a: 5.76, b: 1.8, la: '反実仮想 5.76', lb: '実際 1.80' }] });
    S.p4 = TZ.panel(g4, PX, 150, '2つの統合の効果', C.b, [['CEPA：+4.03 ポイント', 16, C.b, 650], ['t 値 2.51', 15], null, ['1997 年の返還：', 16, C.ink, 600], ['ばらつきが大きく', 15], ['t 値は約 0.5 で有意でない', 15]]);
    TZ.note(g4, '論文の表（AICc で選んだ対照による）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['反実仮想', '対照の国で制約なしに回帰'], ['CEPA の効果', '成長率 約 +4 ポイント']],
      venue: 'JOURNAL OF APPLIED ECONOMETRICS 2012', title: ['A Panel Data Approach', 'for Program Evaluation'], tsize: 30,
      sub: 'プログラム評価のためのパネルデータ・アプローチ', authors: ['Cheng Hsiao, H. Steve Ching, Shui Ki Wan'], url: 'doi.org/10.1002/jae.1230'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.oth1.setAttribute('opacity', seg(t, 0.8, 2.2));
    S.q1.setAttribute('opacity', seg(t, 2.6, 3.4));
    S.p1.setAttribute('opacity', seg(t, 3.6, 4.4));
    S.ar2.forEach(function (a) {
      a.ln.setAttribute('opacity', seg(t, a.t0, a.t0 + 0.5));
      a.box.setAttribute('opacity', seg(t, a.t0, a.t0 + 0.5));
    });
    S.br2.setAttribute('opacity', seg(t, 11.6, 12.3));
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));
    S.w3.forEach(function (b) {
      b.r.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.7))));
      b.lb.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.p3.setAttribute('opacity', seg(t, 19.8, 20.6));
    TZ.renderBars(S.bars4, t);
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
