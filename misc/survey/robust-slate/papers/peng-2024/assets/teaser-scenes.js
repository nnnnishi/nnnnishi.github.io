// =====================================================================
// teaser-scenes.js — Peng et al., Reconciling the Accuracy-Diversity Trade-off in Recommendations (WWW 2024).
// Unofficial explainer. Scenes 1-3 are schematics for (p1, p2) = (0.8, 0.2), q = 0.5, n = 10; their values are
// computed by the explainer from the paper's definitions of acc and util_1. Scene 4 plots values of Table 2 (alpha = 0).
// Colours: orange = accuracy-maximising list; blue = utility-maximising list.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, a) { return H.t2(g, x, y, s, '', a || {}); }
  function note(g, s) { T(g, 940, 522, s, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }); }
  function panel(g, y, title, color, lines) {
    var p = el('g', {}, g), yy = y;
    T(p, 690, yy, title, { 'font-size': 19, 'font-weight': 650, fill: color }); yy += 40;
    lines.forEach(function (l) {
      if (l === null) { yy += 16; return; }
      T(p, 690, yy, l[0], { 'font-size': 16, fill: l[1] || C.ink, 'font-weight': l[2] || 400 }); yy += 28;
    });
    return p;
  }

  var CAPTIONS = [
    { ja: '<span class="A">精度</span>を最大にすると、求められる確率が高い種類だけのリストになる。', en: '' },
    { ja: '利用者がもう一方の種類を求めているときは、10 件の中に好きなものが1件もない。', en: '' },
    { ja: '<span class="B">好きなものが1件以上ある確率</span>を最大にすると、2つの種類が混ざる。', en: '' },
    { ja: '計算実験でも、使う件数 k がリストの件数 n よりずっと少なければ、割合は半々に近かった。', en: '' },
    { ja: '使える件数の限りを効用に入れると、多様性を目的に加えなくてもリストは多様になる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var N = 10, CW = 112, CH = 92, X0 = 70, Y0 = 130;

  function cell(i) { return { x: X0 + (i % 5) * CW, y: Y0 + Math.floor(i / 5) * CH }; }
  function list(g, col, nA) {
    var out = [];
    for (var i = 0; i < N; i++) {
      var p = cell(i), one = i < nA;
      out.push(el('rect', { x: p.x + 1, y: p.y + 1, width: CW - 14, height: CH - 16, rx: 9, fill: one ? col : '#FFFFFF', stroke: col, 'stroke-width': 2.4 }, g));
    }
    return out;
  }
  function legend(g, col, y) {
    el('rect', { x: X0, y: y - 14, width: 18, height: 18, rx: 4, fill: col, stroke: col, 'stroke-width': 2 }, g);
    T(g, X0 + 28, y + 1, 'タイプ 1（求める確率 0.8）', { 'font-size': 15, fill: C.muted });
    el('rect', { x: X0 + 270, y: y - 14, width: 18, height: 18, rx: 4, fill: '#fff', stroke: col, 'stroke-width': 2 }, g);
    T(g, X0 + 298, y + 1, 'タイプ 2（求める確率 0.2）', { 'font-size': 15, fill: C.muted });
  }

  var NS = [10, 20, 50, 100];
  var SER = [
    { k: 1, v: [0.6, 0.55, 0.52, 0.5], col: '#1D4ED8', lab: 'k = 1' },
    { k: 5, v: [1.0, 0.6, 0.52, 0.49], col: '#5B6676', lab: 'k = 5' },
    { k: 10, v: [1.0, 1.0, 0.54, 0.49], col: '#C2410C', lab: 'k = 10' }
  ];
  var CX = function (i) { return 150 + i * 145; }, CY = function (v) { return 420 - (v - 0.4) / 0.6 * 300; };

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // scene 1: accuracy
    var g = S.g[0];
    T(g, X0, 100, '推薦する 10 件', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.c1 = list(g, C.a, 10); legend(g, C.a, 350);
    S.p1 = panel(g, 150, '精度を最大にする', C.a, [['好まれる確率が高い順に'], ['選ぶと、すべてタイプ 1'], null, ['タイプ 1：0.8 × 0.5 = 0.4'], ['タイプ 2：0.2 × 0.5 = 0.1']]);
    note(g, '模式図');

    // scene 2: the miss
    g = S.g[1];
    T(g, X0, 100, '利用者がタイプ 2 を求めているとき', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.c2 = list(g, C.a, 10);
    S.x2 = [];
    for (var i = 0; i < N; i++) {
      var p = cell(i), cx = p.x + (CW - 12) / 2, cy = p.y + (CH - 14) / 2, x = el('g', { stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
      el('line', { x1: cx - 14, y1: cy - 14, x2: cx + 14, y2: cy + 14 }, x); el('line', { x1: cx - 14, y1: cy + 14, x2: cx + 14, y2: cy - 14 }, x);
      S.x2.push(x);
    }
    legend(g, C.a, 350);
    S.p2 = panel(g, 150, '1件以上が好まれる確率', C.a, [['0.799 にとどまり、'], ['0.8 を超えられない'], null, ['タイプ 1 をいくら増やしても、'], ['タイプ 2 を求める 2 割の'], ['場合には応えられない']]);
    note(g, '模式図。値は解説者が論文の式で計算');

    // scene 3: utility
    g = S.g[2];
    T(g, X0, 100, '推薦する 10 件', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.c3 = list(g, C.b, 10); legend(g, C.b, 350);
    S.p3 = panel(g, 150, '効用を最大にする', C.b, [['タイプ 1 が 6 件、'], ['タイプ 2 が 4 件'], null, ['好きなものが1件以上ある'], ['確率は 0.975 に上がる', C.b, 650], null, ['件数を増やすと、割合は'], ['半々に近づく（定理 1）']]);
    note(g, '模式図。値は解説者が論文の式で計算');

    // scene 4: Table 2, alpha = 0
    g = S.g[3];
    T(g, 70, 62, '最適なリストに占めるタイプ 1 の割合（論文の Table 2、α = 0）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    [0.4, 0.6, 0.8, 1.0].forEach(function (v) {
      el('line', { x1: 110, x2: 625, y1: CY(v), y2: CY(v), stroke: C.hair, 'stroke-width': 1 }, g);
      T(g, 98, CY(v) + 5, v.toFixed(1), { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    });
    el('line', { x1: 110, x2: 625, y1: CY(0.5), y2: CY(0.5), stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }, g);
    T(g, 118, CY(0.5) + 22, '半々', { 'font-size': 15, fill: C.ink });
    NS.forEach(function (n, i) { T(g, CX(i), 450, 'n = ' + n, { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }); });
    S.l4 = SER.map(function (s) {
      var gg = el('g', {}, g), pts = [];
      for (var i = 0; i < 3; i++) pts.push(el('line', { x1: CX(i), y1: CY(s.v[i]), x2: CX(i + 1), y2: CY(s.v[i + 1]), stroke: s.col, 'stroke-width': 3 }, gg));
      s.v.forEach(function (v, i) { el('circle', { cx: CX(i), cy: CY(v), r: 6.5, fill: s.col, stroke: '#fff', 'stroke-width': 2 }, gg); });
      return gg;
    });
    T(S.l4[0], CX(0) - 4, CY(0.6) + 28, 'k = 1', { 'font-size': 16, 'font-weight': 650, fill: SER[0].col, 'text-anchor': 'middle' });
    T(S.l4[1], CX(0) + 70, CY(0.68), 'k = 5', { 'font-size': 16, 'font-weight': 650, fill: SER[1].col, 'text-anchor': 'end' });
    T(S.l4[2], CX(1) + 16, CY(1.0) + 5, 'k = 10', { 'font-size': 16, 'font-weight': 650, fill: SER[2].col });
    S.p4 = panel(g, 150, '使う件数 k を変えると', C.ink, [['k が n に近いと、'], ['タイプ 1 だけになる', C.a, 600], null, ['k が n よりずっと小さいと、'], ['ほぼ半々になる', C.b, 600], null, ['求める確率は 0.7 と 0.3', C.muted]]);
    note(g, '論文の Table 2 の値から作図');

    // scene 5: title card
    g = S.g[4];
    [['精度を最大にする', '1つのタイプだけ', C.a, '#FCEBDF'], ['効用を最大にする', '全タイプの等分に近づく', C.b, C.bsoft]].forEach(function (c, i) {
      var x = 150 + i * 360;
      el('rect', { x: x, y: 44, width: 300, height: 76, rx: 12, fill: c[3] }, g);
      T(g, x + 150, 73, c[0], { 'font-size': 15, fill: c[2], 'text-anchor': 'middle' });
      T(g, x + 150, 103, c[1], { 'font-size': 19, 'font-weight': 650, fill: c[2], 'text-anchor': 'middle' });
    });
    T(g, 480, 148, '（どのアイテムも好まれやすさが同じ場合。右は件数 n → ∞ の極限）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g, 480, 200, 'WWW 2024', { 'font-size': 16, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 });
    T(g, 480, 248, 'Reconciling the Accuracy-Diversity', { 'font-size': 32, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g, 480, 288, 'Trade-off in Recommendations', { 'font-size': 32, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g, 480, 330, '推薦の精度と多様性のトレードオフを解きほぐす', { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    T(g, 480, 378, 'Kenny Peng, Manish Raghavan, Emma Pierson,', { 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' });
    T(g, 480, 404, 'Jon Kleinberg, Nikhil Garg', { 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' });
    T(g, 480, 446, 'doi.org/10.1145/3589334.3645625', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g, 480, 506, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) { g.setAttribute('opacity', seg(t, BOUNDS[i], BOUNDS[i] + 0.6) * (1 - seg(t, BOUNDS[i + 1] - 0.5, BOUNDS[i + 1]))); });
    S.c1.forEach(function (r, i) { r.setAttribute('opacity', seg(t, 0.8 + i * 0.22, 1.2 + i * 0.22)); });
    S.p1.setAttribute('opacity', seg(t, 3.4, 4.2));
    S.c2.forEach(function (r) { r.setAttribute('opacity', 1 - 0.55 * seg(t, 9.2, 10.4)); });
    S.x2.forEach(function (x, i) { x.setAttribute('opacity', seg(t, 9.4 + i * 0.12, 9.8 + i * 0.12)); });
    S.p2.setAttribute('opacity', seg(t, 11, 11.8));
    S.c3.forEach(function (r, i) { r.setAttribute('fill', i < 6 ? C.b : H.mix(C.b, '#FFFFFF', seg(t, 17.2 + (9 - i) * 0.45, 17.8 + (9 - i) * 0.45))); });
    S.p3.setAttribute('opacity', seg(t, 19.4, 20.2));
    S.l4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.8 + i * 1.1, 25.6 + i * 1.1)); });
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
