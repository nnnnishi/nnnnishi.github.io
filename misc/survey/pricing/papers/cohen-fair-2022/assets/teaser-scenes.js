// =====================================================================
// teaser-scenes.js — Cohen, Elmachtoub & Lei, Price Discrimination with Fairness Constraints
// (Management Science 2022; author manuscript on NSF PAR), unofficial explainer. Player: teaser-engine.js.
// Scenes 1–2 and 4 are schematics (labelled 模式図). Scenes 1 and 3 use the linear-demand example of
// the paper's Figure 1 (b0 = 1, b1 = 4.5, c = 0.6, d0 = 0.35, d1 = 0.65, so p_i* = (b_i + c)/2);
// the price path in scene 3 was recomputed by the explainer (switch near alpha = 0.22, as in the paper).
// Scene 5 shows the signs of W'(0) in Theorem 2 and Propositions 2–5.
// Colours: orange = welfare-reducing outcomes / impossibility; blue = welfare-improving fairness.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '評価額の分布が違う 2 つのグループに、売り手は別々の価格をつける。', en: '' },
    { ja: 'グループ間の公平性の尺度は、価格・需要・余剰・買わない客の評価額の 4 つ。', en: '' },
    { ja: '差を制約なしの (1 − α) 倍以下に抑える。価格の公平性は<span class="A">強すぎると一方に売らなくなる</span>。', en: '' },
    { ja: '評価額の平均が違えば、<span class="A">4 つを同時に完全には満たせない</span>。', en: '' },
    { ja: '<span class="B">少しの価格の公平性</span>は厚生を上げ、<span class="A">需要と余剰の公平性</span>は厚生を下げる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 640;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(s, i) { return m(s) + '<tspan font-size="12" dy="4">' + i + '</tspan><tspan dy="-4">\u200b</tspan>'; }

  // valuation axis shared by scenes 1 and 3: v in [0, 5] -> x in [90, 540]
  var VX0 = 90, VX1 = 540;
  function vx(v) { return VX0 + v / 5 * (VX1 - VX0); }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== scene 1: two groups, uniform valuations, optimal prices =====
    var g1 = S.g[0];
    function axis(g, y) {
      el('line', { x1: VX0, y1: y, x2: VX1, y2: y, stroke: C.ink, 'stroke-width': 1.5 }, g);
      [0, 1, 2, 3, 4, 5].forEach(function (v) { T(g, vx(v), y + 20, String(v), { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' }); });
    }
    axis(g1, 250); axis(g1, 430);
    el('rect', { x: vx(0), y: 150, width: vx(1) - vx(0), height: 100, fill: C.panel, stroke: C.ink, 'stroke-width': 1.2 }, g1);
    el('rect', { x: vx(0), y: 380, width: vx(4.5) - vx(0), height: 50, fill: C.panel, stroke: C.ink, 'stroke-width': 1.2 }, g1);
    T(g1, VX0, 112, 'グループ 0：評価額 ～ U(0, 1)、人数の割合 0.35', { 'font-size': 15, fill: C.ink });
    T(g1, VX0, 316, 'グループ 1：評価額 ～ U(0, 4.5)、人数の割合 0.65', { 'font-size': 15, fill: C.ink });
    var pr1 = at(2.0, el('g', {}, g1));
    [[0.8, 250, 150], [2.55, 430, 380]].forEach(function (q) {
      el('line', { x1: vx(q[0]), y1: q[1] + 4, x2: vx(q[0]), y2: q[2] - 14, stroke: C.b, 'stroke-width': 3 }, pr1);
      T(pr1, vx(q[0]) + 6, q[2] - 18, '価格 ' + q[0], { 'font-size': 15, 'font-weight': 650, fill: C.b });
    });
    var p1 = at(3.6, el('g', {}, g1));
    T(p1, PX, 190, '制約なしの最適価格', { 'font-size': 16, fill: C.ink });
    T(p1, PX, 226, sub('p', 'i') + '* = (' + sub('b', 'i') + ' + ' + m('c') + ') / 2', { 'font-size': 20, fill: C.b });
    T(p1, PX, 262, '原価 ' + m('c') + ' = 0.6', { 'font-size': 15, fill: C.muted });
    T(p1, PX, 330, '価格の差は売り手の偏見ではなく', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 354, '評価額の分布の違いから生じる', { 'font-size': 15, fill: C.ink });
    T(g1, 940, 520, '論文 Figure 1 の数値例の設定', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 2: four measures =====
    var g2 = S.g[1];
    var cards = [
      ['価格', '|' + sub('p', '0') + ' − ' + sub('p', '1') + '|'],
      ['需要（購入率）', '|' + sub('F̄', '0') + ' − ' + sub('F̄', '1') + '|'],
      ['消費者余剰', '|' + sub('S', '0') + ' − ' + sub('S', '1') + '|'],
      ['買わない客の評価額', '|' + sub('N', '0') + ' − ' + sub('N', '1') + '|']
    ];
    cards.forEach(function (c, i) {
      var x = 60 + i * 215;
      var g = at(8.8 + i * 0.7, el('g', {}, g2));
      el('rect', { x: x, y: 170, width: 195, height: 130, rx: 14, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g);
      T(g, x + 97, 212, c[0], { 'font-size': 17, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
      T(g, x + 97, 262, c[1], { 'font-size': 20, fill: C.ink, 'text-anchor': 'middle' });
    });
    var p2 = at(12.0, el('g', {}, g2));
    T(p2, 480, 370, 'どれも 2 つのグループの差で測り、小さいほど公平', { 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' });
    T(p2, 480, 404, '買わない客の評価額：締め出された客がどれだけ払う気だったか', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g2, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 3: alpha constraint, price path and exclusion =====
    var g3 = S.g[2];
    axis(g3, 330);
    T(g3, VX1, 372, '価格', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    el('rect', { x: vx(0), y: 300, width: vx(1) - vx(0), height: 30, fill: C.panel }, g3);
    T(g3, vx(0.5), 292, 'グループ 0 の評価額', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    S.p0 = el('circle', { cx: vx(0.8), cy: 225, r: 10, fill: C.b }, g3);
    S.p1 = el('circle', { cx: vx(2.55), cy: 265, r: 10, fill: C.ink }, g3);
    S.p0l = T(g3, 0, 0, 'グループ 0 の価格', { 'font-size': 14, fill: C.b, 'text-anchor': 'end' });
    S.p1l = T(g3, 0, 0, 'グループ 1 の価格', { 'font-size': 14, fill: C.ink, 'text-anchor': 'start' });
    S.gapLine = el('line', { x1: vx(0.8), y1: 225, x2: vx(2.55), y2: 265, stroke: C.muted, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, g3);
    S.alphaTxt = T(g3, VX0, 170, '', { 'font-size': 22, 'font-weight': 700, fill: C.ink });
    S.excl = at(21.0, el('g', {}, g3));
    T(S.excl, VX0, 420, 'グループ 0 に売らなくなる：利益・余剰・厚生がすべて α = 0 より低い', { 'font-size': 15, fill: C.a });
    var p3 = at(16.8, el('g', {}, g3));
    T(p3, PX, 170, '|' + sub('M', '0') + ' − ' + sub('M', '1') + '| ≤ (1 − α)·（制約なしの差）', { 'font-size': 16, fill: C.ink });
    T(p3, PX, 210, 'α = 0：制約なし', { 'font-size': 15, fill: C.muted });
    T(p3, PX, 234, 'α = 1：完全に公平', { 'font-size': 15, fill: C.muted });
    T(p3, PX, 290, 'α ≲ 0.22：余剰と厚生が増える', { 'font-size': 16, fill: C.b });
    T(p3, PX, 320, 'α ≳ 0.22：全員が損をする', { 'font-size': 16, fill: C.a });
    T(g3, 940, 520, '価格の動きは解説者が論文の例で計算した', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 4: impossibility =====
    var g4 = S.g[3];
    var names = ['価格', '需要', '余剰', '買わない客の評価額'];
    S.chk = [];
    names.forEach(function (n, i) {
      var y = 150 + i * 70;
      el('rect', { x: 90, y: y, width: 330, height: 52, rx: 10, fill: C.panel }, g4);
      T(g4, 110, y + 33, n + 'の差 ＝ 0', { 'font-size': 17, fill: C.ink });
      var mk = el('g', { opacity: 0 }, g4);
      T(mk, 395, y + 35, '✓', { 'font-size': 24, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
      var x = el('g', { opacity: 0 }, g4);
      T(x, 395, y + 35, '✕', { 'font-size': 24, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
      S.chk.push({ ok: mk, ng: x, i: i });
    });
    var p4 = at(27.6, el('g', {}, g4));
    T(p4, PX - 120, 180, m('E') + '[' + sub('V', '0') + '] ≠ ' + m('E') + '[' + sub('V', '1') + '] なら', { 'font-size': 18, fill: C.ink });
    T(p4, PX - 120, 220, '4 つを同時に完全には満たせない', { 'font-size': 20, 'font-weight': 700, fill: C.a });
    T(p4, PX - 120, 252, '（Theorem 1）', { 'font-size': 15, fill: C.muted });
    T(p4, PX - 120, 310, '一様分布どうしでは、同時に満たせるのは', { 'font-size': 15, fill: C.ink });
    T(p4, PX - 120, 336, '価格と買わない客の評価額の組だけ', { 'font-size': 15, fill: C.ink });
    T(p4, PX - 120, 362, '（Proposition 1）', { 'font-size': 15, fill: C.muted });
    T(g4, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 5: sign of W'(0) =====
    var g5 = S.g[4];
    var rows = [['価格', '↑（少しなら）', C.b, '強すぎると全員が損'], ['買わない客の評価額', '↑', C.b, '余剰と厚生が単調に増える'], ['需要', '↓', C.a, '利益・余剰・厚生が減る'], ['余剰', '↓', C.a, 'どの α でも厚生が下がる']];
    T(g5, 90, 140, '公平性の尺度', { 'font-size': 14, fill: C.muted });
    T(g5, 400, 140, '社会厚生', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g5, 560, 140, '補足', { 'font-size': 14, fill: C.muted });
    rows.forEach(function (r, i) {
      var y = 160 + i * 72;
      var g = at(33.0 + i * 0.6, el('g', {}, g5));
      el('rect', { x: 80, y: y, width: 820, height: 56, rx: 10, fill: r[2] === C.b ? C.bsoft : '#FCEBDF' }, g);
      T(g, 100, y + 35, r[0], { 'font-size': 18, 'font-weight': 650, fill: C.ink });
      T(g, 400, y + 36, r[1], { 'font-size': 22, 'font-weight': 700, fill: r[2], 'text-anchor': 'middle' });
      T(g, 560, y + 35, r[3], { 'font-size': 16, fill: C.ink });
    });
    T(g5, 940, 520, '線形の需要（Theorem 2、Proposition 2〜5）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
    items.forEach(function (it) { it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.6)); });
    // scene 3: alpha sweeps 0 -> 1 between 17.5 s and 22.5 s
    var al = 1.0 * seg(t, 17.5, 22.5), SW = 0.215, p0, p1;
    if (al < SW) { p0 = 0.8 + (0.910 - 0.8) * al / SW; p1 = 2.55 - (2.55 - 2.284) * al / SW; }
    else { p0 = 2.55; p1 = 2.55; }
    S.p0.setAttribute('cx', vx(p0)); S.p1.setAttribute('cx', vx(p1));
    S.p0.setAttribute('fill', al < SW ? C.b : C.a);
    S.gapLine.setAttribute('x1', vx(p0)); S.gapLine.setAttribute('x2', vx(p1));
    S.p0l.querySelectorAll('text').forEach(function (n) { n.setAttribute('x', vx(p0) - 16); n.setAttribute('y', 230); });
    S.p1l.querySelectorAll('text').forEach(function (n) { n.setAttribute('x', vx(p1) + 16); n.setAttribute('y', 270); });
    S.alphaTxt.querySelectorAll('text').forEach(function (n) { n.textContent = 'α = ' + al.toFixed(2); n.setAttribute('fill', al < SW ? C.b : C.a); });
    S.excl.setAttribute('opacity', al < SW ? 0 : seg(t, 19.0, 19.6));
    // scene 4: try to satisfy each measure; at most a pair at once
    S.chk.forEach(function (c) {
      var k = seg(t, 25.0 + c.i * 0.5, 25.4 + c.i * 0.5);
      var fail = c.i === 1 || c.i === 2;
      c.ok.setAttribute('opacity', fail ? 0 : k);
      c.ng.setAttribute('opacity', fail ? k : 0);
    });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 21.0 });
})();
