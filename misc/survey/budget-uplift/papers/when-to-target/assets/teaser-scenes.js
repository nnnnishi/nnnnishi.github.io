// =====================================================================
// teaser-scenes.js — Ko, Uetake, Yata, Okada (Research Square 2026), unofficial explainer. Player: teaser-engine.js.
// Scenes 1 and 3 are schematics by the explainer. Scene 2 uses Table 3 (8-week retention, experiment 1).
// Scene 4 uses Table 5 (offline evaluation). Colours: orange = coupon to everyone on day 2;
// blue = dynamic policy learned under the budget constraint.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '初めて買った客に、2・10・30 日後のどこかで 1 回だけクーポンを配れる。いま配ると、あとでは配れない。', en: '' },
    { ja: '配る時期を無作為に変えた実験では、平均の効果は 2 日後が最も大きかった。ただし、効果は人によって違う。', en: '' },
    { ja: '<span class="B">提案する規則</span>は、待った場合との効果の差と費用の差の比が、しきい値 λ を超えた人に配る。λ は予算に合わせて決める。', en: '' },
    { ja: 'オフライン評価では、費用 1 円あたりの再購入の増分が、<span class="A">全員に 2 日後</span>より<span class="B">予算つきの動的な方策</span>で大きかった。', en: '' },
    { ja: '誰に配るかだけでなく、いつ配るかも、期間をまたぐ予算のもとで学習する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 25, 33, 40];
  var DAYS = ['2 日後', '10 日後', '30 日後'];

  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function T(g, x, y, s, size, fill, anchor, weight) {
    return t2(g, x, y, s, '', { 'font-size': size, fill: fill || C.ink, 'text-anchor': anchor || 'start', 'font-weight': weight || 400 });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: one coupon, three possible days =====
    var g1 = S.g[0], X = [330, 540, 780];
    el('line', { x1: 110, x2: 880, y1: 230, y2: 230, stroke: C.ink, 'stroke-width': 2 }, g1);
    el('circle', { cx: 130, cy: 230, r: 11, fill: C.ink }, g1);
    T(g1, 130, 270, '初回購入', 18, C.ink, 'middle', 600);
    S.d1 = X.map(function (x, k) {
      var g = el('g', {}, g1);
      el('circle', { cx: x, cy: 230, r: 9, fill: '#fff', stroke: C.ink, 'stroke-width': 2 }, g);
      T(g, x, 270, DAYS[k], 18, C.ink, 'middle', 600);
      el('rect', { x: x - 58, y: 150, width: 116, height: 46, rx: 8, fill: '#fff', stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, g);
      T(g, x, 179, '1,000 ポイント', 15, C.b, 'middle', 600);
      return g;
    });
    S.pick1 = el('g', {}, g1);
    el('rect', { x: X[1] - 58, y: 150, width: 116, height: 46, rx: 8, fill: C.b }, S.pick1);
    T(S.pick1, X[1], 179, '1,000 ポイント', 15, '#fff', 'middle', 600);
    S.x1 = el('g', {}, g1);
    [X[0], X[2]].forEach(function (x) { el('rect', { x: x - 62, y: 146, width: 124, height: 54, fill: '#fff', opacity: 0.8 }, S.x1); });
    S.n1 = el('g', {}, g1);
    T(S.n1, 480, 350, '早すぎると、放っておいても買う人に費用を使う', 19, C.ink, 'middle');
    T(S.n1, 480, 386, '遅すぎると、もう離れてしまっている', 19, C.ink, 'middle');
    T(g1, 940, 520, '模式図', 14, C.muted, 'end');

    // ===== scene 2: average effects, Table 3 =====
    var g2 = S.g[1], Y0 = 400, SC = 110;
    T(g2, 480, 66, 'クーポンが 8 週間の再購入率に与えた平均効果（ポイント）', 18, C.ink, 'middle', 600);
    el('line', { x1: 200, x2: 760, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    S.b2 = [2.3, 1.5, -0.2].map(function (v, k) {
      var x = 250 + k * 180, o = { v: v };
      o.r = el('rect', { x: x, y: Y0, width: 100, height: 0, fill: C.b }, g2);
      o.l = T(g2, x + 50, v > 0 ? Y0 - v * SC - 14 : Y0 - 14, (v > 0 ? '+' : '−') + Math.abs(v).toFixed(1), 24, C.ink, 'middle', 650);
      T(g2, x + 50, Y0 + 54, DAYS[k], 18, C.ink, 'middle', 600);
      return o;
    });
    T(g2, 940, 520, '論文 Table 3（実験 1）の数値から作図', 14, C.muted, 'end');

    // ===== scene 3: ratio against the threshold =====
    var g3 = S.g[2], LX = 130;
    T(g3, 60, 70, 'いま配る場合と配らない場合の、' + m('ΔY') + ' ÷ ' + m('ΔC') + ' を客ごとに比べる', 18, C.ink, 'start', 600);
    el('line', { x1: LX, x2: 830, y1: 400, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    S.b3 = [250, 205, 175, 130, 100, 70, 40].map(function (h, k) {
      var r = el('rect', { x: LX + 25 + k * 98, y: 400 - h, width: 62, height: h, rx: 3, fill: C.gray }, g3);
      return { r: r, h: h };
    });
    T(g3, 480, 432, '客（比の大きい順）', 16, C.muted, 'middle');
    S.lam = el('g', {}, g3);
    el('line', { x1: LX, x2: 830, y1: 0, y2: 0, stroke: C.ink, 'stroke-width': 2.5, 'stroke-dasharray': '8 6' }, S.lam);
    T(S.lam, 842, 6, m('λ'), 26, C.ink);
    S.n3 = T(g3, 480, 478, '予算が厳しいほど λ を上げ、配る人を減らして、あとの時期に回す', 18, C.b, 'middle', 600);
    T(g3, 940, 520, '模式図', 14, C.muted, 'end');

    // ===== scene 4: Table 5 =====
    var g4 = S.g[3];
    T(g4, 60, 66, '費用 1 円あたりの再購入率の増分（%）', 18, C.ink, 'start', 600);
    S.b4 = [
      ['全員に 2 日後', 0.0380, C.a, '増分 1.86%'], ['動的 BOWL・予算なし', 0.0456, C.gray, '増分 2.14%'],
      ['動的 BOWL・予算 30 円', 0.0496, C.b, '増分 1.66%'], ['動的 BOWL・予算 20 円', 0.0580, C.b, '増分 1.23%']
    ].map(function (r, k) {
      var y = 130 + k * 78, o = { w: r[1] * 7400 };
      T(g4, 270, y + 7, r[0], 18, C.ink, 'end');
      o.r = el('rect', { x: 286, y: y - 20, width: 0, height: 40, rx: 4, fill: r[2] }, g4);
      o.l = T(g4, 286 + o.w + 12, y + 7, r[1].toFixed(4) + '（' + r[3] + '）', 17, C.ink);
      return o;
    });
    el('line', { x1: 286, x2: 286, y1: 96, y2: 398, stroke: C.ink }, g4);
    S.n4 = T(g4, 480, 460, '本番の A/B テストでは、予算の有無による差はほとんどなかった（Table 11）', 17, C.muted, 'middle');
    T(g4, 940, 520, '論文 Table 5 の数値から作図', 14, C.muted, 'end');

    // ===== scene 5: title card =====
    var g5 = S.g[4];
    T(g5, 480, 140, 'RESEARCH SQUARE · 2026', 15, C.b, 'middle', 600);
    T(g5, 480, 200, 'When to Target Customers?', 36, C.ink, 'middle', 650);
    T(g5, 480, 242, 'Retention Management using Constrained', 24, C.ink, 'middle', 600);
    T(g5, 480, 274, 'Dynamic Off-Policy Policy Learning', 24, C.ink, 'middle', 600);
    T(g5, 480, 322, '予算制約のもとで、クーポンを誰にいつ配るかを学習する', 18, C.muted, 'middle');
    T(g5, 480, 368, 'Ryuya Ko, Kosuke Uetake, Kohei Yata, Ryosuke Okada', 17, C.ink, 'middle');
    T(g5, 480, 412, 'doi.org/10.21203/rs.3.rs-10807536/v1', 15, C.muted, 'middle');
    T(g5, 480, 470, '非公式の解説（著者によるものではありません）', 14, C.muted, 'middle');
    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
    // scene 1: the three days appear, one is used, the others are no longer available
    S.d1.forEach(function (g, k) { g.setAttribute('opacity', seg(t, 0.8 + k * 0.6, 1.3 + k * 0.6)); });
    S.pick1.setAttribute('opacity', seg(t, 3.4, 3.9));
    S.x1.setAttribute('opacity', seg(t, 4.0, 4.6));
    S.n1.setAttribute('opacity', seg(t, 4.8, 5.5));
    // scene 2: bars grow in order
    S.b2.forEach(function (o, k) {
      var s = seg(t, 9 + k, 9.8 + k), h = Math.abs(o.v) * 110 * s;
      o.r.setAttribute('height', h);
      o.r.setAttribute('y', o.v > 0 ? 400 - h : 400);
      o.l.setAttribute('opacity', seg(t, 9.6 + k, 10 + k));
    });
    // scene 3: the threshold rises from 55 to 150
    var y = 55 + 95 * seg(t, 19.5, 22);
    S.lam.setAttribute('transform', 'translate(0,' + (400 - y) + ')');
    S.b3.forEach(function (o) { o.r.setAttribute('fill', H.mix(C.gray, C.b, seg(o.h, y - 4, y + 4))); });
    S.n3.setAttribute('opacity', seg(t, 21.6, 22.4));
    // scene 4: bars grow in order
    S.b4.forEach(function (o, k) {
      o.r.setAttribute('width', o.w * seg(t, 25.8 + k * 0.7, 26.6 + k * 0.7));
      o.l.setAttribute('opacity', seg(t, 26.4 + k * 0.7, 26.8 + k * 0.7));
    });
    S.n4.setAttribute('opacity', seg(t, 29.4, 30.1));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
