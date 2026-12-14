// =====================================================================
// teaser-scenes.js — A. N. Elmachtoub, H. Kim, J. Y. Tan, Learning Fair Demand Models (arXiv:2606.06830),
// unofficial explainer. Player: ../../../assets/teaser-engine.js.
// Scene 1: the two-stage pricing pipeline; fairness can enter estimation (FEO) or optimisation (EFO) (Sec 2.4).
// Scene 2: equal-loss fairness has two optimal solutions moving surplus in opposite directions (Prop 1, Cor 1)
//          (模式図: directions only, no values).
// Scene 3: which stage is better for consumers: parity price -> FEO, parity demand -> EFO (Cor 2),
//          Rawlsian -> identical (Prop 4).
// Scene 4: case study (TBE vaccine, 1,151 obs.): consumer surplus and profit, % of alpha = 0 (Tables 7, 10).
// Scene 5: takeaway badges + title card.
// Colours: orange = FEO (fairness in estimation); blue = EFO (fairness in optimisation).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '公平性は<span class="A">需要の推定の段階（FEO）</span>にも、<span class="B">価格の最適化の段階（EFO）</span>にも入れられる。', en: '' },
    { ja: '予測誤差を集団間でそろえる制約では<span class="A">最適解が2つあり、消費者余剰を逆向きに動かす</span>。', en: '' },
    { ja: 'パリティ型では価格なら FEO、需要なら EFO が消費者に有利になりうる。ロールズ型では両者が一致する。', en: '' },
    { ja: 'ワクチンのデータでは、ロールズ型の需要の公平性で<span class="A">FEO は余剰を大きく増やすが利益も大きく失った</span>。', en: '' },
    { ja: 'どこに公平性を入れるかは、利益と消費者余剰のどちらを守るかで決まる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 650;
  function op(node, v) { node.setAttribute('opacity', v.toFixed(3)); }

  // scene 4 data: [label, FEO S, FEO R, EFO S, EFO R]
  var CASES = [
    { name: 'パリティ型・価格（α = 0.4）', fs: 111.39, fr: 99.35, es: 100.0, er: 100.0 },
    { name: 'ロールズ型・需要（α = 1.0）', fs: 213.22, fr: 56.55, es: 104.34, er: 99.09 }
  ];
  var S4 = { x0: 250, unit: 1.6 };   // px per percentage point

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1 =====
    var g1 = S.g[0];
    t2(g1, 60, 82, 'データ駆動の価格づけの二段階', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    function pipe(g, y, fairAt, col, soft, name) {
      var xs = [60, 190, 390, 520], ws = [100, 170, 100, 70], labs = ['データ', '需要の推定', '最適化', '価格'];
      if (fairAt === 1) labs[1] = '推定 ＋ 公平性'; else labs[2] = '最適化 ＋ 公平性';
      if (fairAt === 2) { ws = [100, 140, 160, 70]; xs = [60, 190, 360, 550]; }
      t2(g, 60, y - 14, name, '', { 'font-size': 16, 'font-weight': 700, fill: col });
      labs.forEach(function (l, i) {
        var f = i === fairAt;
        el('rect', { x: xs[i], y: y, width: ws[i], height: 46, rx: 9, fill: f ? soft : '#F8FAFC', stroke: f ? col : '#CBD2DC', 'stroke-width': f ? 2 : 1.3 }, g);
        t2(g, xs[i] + ws[i] / 2, y + 29, l, '', { 'font-size': 15, 'font-weight': f ? 700 : 500, fill: f ? col : C.ink, 'text-anchor': 'middle' });
        if (i < 3) el('line', { x1: xs[i] + ws[i] + 4, y1: y + 23, x2: xs[i + 1] - 4, y2: y + 23, stroke: C.muted, 'stroke-width': 1.8 }, g);
      });
    }
    S.s1a = el('g', {}, g1); pipe(S.s1a, 170, 1, C.a, '#FCEBDF', 'FEO：推定の段階で公平性を課す');
    S.s1b = el('g', {}, g1); pipe(S.s1b, 320, 2, C.b, C.bsoft, 'EFO：最適化の段階で公平性を課す');
    S.s1q = el('g', {}, g1);
    el('rect', { x: 60, y: 420, width: 560, height: 60, rx: 12, fill: '#F2F4F7', stroke: '#CBD2DC' }, S.s1q);
    t2(S.s1q, 340, 456, '利益・消費者余剰・社会厚生はどちらが高い？', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 150, '2つの集団 g = 0, 1', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 182, '線形の需要 a_g + b_g p', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 236, '公平性の対象', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 268, '予測誤差・価格・需要', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 322, '2つの見方', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 354, 'パリティ型：差を縮める', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 380, 'ロールズ型：最も不利な側', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 404, 'を守る（上限・下限）', '', { 'font-size': 15.5, fill: C.ink });
    t2(g1, 940, 518, '論文 2 節', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2 =====
    var g2 = S.g[1];
    t2(g2, 60, 82, '予測誤差の公平性（Proposition 1・Corollary 1）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: 90, y1: 440, x2: 560, y2: 440, stroke: C.ink, 'stroke-width': 1.4 }, g2);
    el('line', { x1: 90, y1: 440, x2: 90, y2: 130, stroke: C.ink, 'stroke-width': 1.4 }, g2);
    t2(g2, 560, 466, '公平性の水準 α', '', { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'end' });
    t2(g2, 100, 128, '消費者余剰', '', { 'font-size': 14.5, fill: C.muted });
    S.s2up = el('path', { d: '', fill: 'none', stroke: C.ink, 'stroke-width': 3 }, g2);
    S.s2dn = el('path', { d: '', fill: 'none', stroke: C.a, 'stroke-width': 3 }, g2);
    S.s2avg = el('path', { d: '', fill: 'none', stroke: C.muted, 'stroke-width': 2.4, 'stroke-dasharray': '7 5' }, g2);
    S.s2lab = el('g', {}, g2);
    t2(S.s2lab, 560, 188, '解 b⁻(α)：増える', '', { 'font-size': 15, 'font-weight': 700, fill: C.ink, 'text-anchor': 'end' });
    t2(S.s2lab, 560, 424, '解 b⁺(α)：減る', '', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'end' });
    t2(S.s2lab, 330, 318, '半々で選ぶと期待値は下がる', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.muted, 'text-anchor': 'middle' });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 150, '二乗誤差は2次式', '', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 182, '誤差をそろえる解が2つある', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 236, 'ソルバーは1つしか返さない', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    t2(p2, PX, 268, 'Gurobi や Pyomo は特に設定', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 294, 'しなければ最適解を1つだけ', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 320, '返す。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 372, '下流の指標を見ずに推定量', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 398, 'を選ぶと悪い結果になりうる。', '', { 'font-size': 15.5, fill: C.ink });
    t2(g2, 940, 518, '模式図（向きだけを示す。値は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3 =====
    var g3 = S.g[2];
    t2(g3, 60, 82, '消費者余剰が高いのはどちらか（少しだけ公平性を課すとき）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var cells = [
      { y: 120, k: 'パリティ型・価格', v: 'FEO', col: C.a, soft: '#FCEBDF', note: '市場規模と学習データの価格が釣り合うとき（Corollary 2）' },
      { y: 220, k: 'パリティ型・需要', v: 'EFO', col: C.b, soft: C.bsoft, note: '同じ条件で向きが逆になる（Corollary 2）' },
      { y: 320, k: 'ロールズ型（価格・需要）', v: '同じ価格', col: C.ink, soft: '#F2F4F7', note: 'FEO と EFO は一致する（Proposition 4）' }
    ];
    S.s3c = cells.map(function (c) {
      var g = el('g', {}, g3);
      el('rect', { x: 60, y: c.y, width: 560, height: 80, rx: 12, fill: '#FFFFFF', stroke: '#CBD2DC', 'stroke-width': 1.3 }, g);
      t2(g, 82, c.y + 34, c.k, '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
      t2(g, 82, c.y + 62, c.note, '', { 'font-size': 14, fill: C.muted });
      el('rect', { x: 470, y: c.y + 14, width: 130, height: 40, rx: 20, fill: c.soft, stroke: c.col, 'stroke-width': 1.8 }, g);
      t2(g, 535, c.y + 40, c.v, '', { 'font-size': 17, 'font-weight': 700, fill: c.col, 'text-anchor': 'middle' });
      return g;
    });
    S.s3n = el('g', {}, g3);
    t2(S.s3n, 60, 450, '一般には (τ_p − τ_b)(τ_a − τ_b) の符号で決まる（Proposition 2）。', '', { 'font-size': 15, fill: C.ink });
    t2(S.s3n, 60, 476, 'τ_p：学習データの価格の釣り合い、τ_a：市場規模の比、τ_b：推定した感応度の比', '', { 'font-size': 14, fill: C.muted });
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 150, 'なぜ逆になるか', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    t2(p3, PX, 186, '価格の公平性は、高い価格の', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 212, '集団の価格を下げる。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 254, '需要の公平性は、需要の大き', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 280, 'い側の需要を減らすために', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 306, '価格を上げる。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 358, '利益は FEO のほうが高い', '', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    t2(p3, PX, 390, 'こともある。公平性の制約が', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 416, '推定の正則化として働く', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 442, '（Proposition 3）。', '', { 'font-size': 15.5, fill: C.ink });
    t2(g3, 940, 518, '論文 3 節', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4 =====
    var g4 = S.g[3];
    t2(g4, 60, 82, 'TBE ワクチンの調査データ（1,151 人）、公平性なしを 100% とした値', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: S4.x0, y1: 110, x2: S4.x0, y2: 470, stroke: C.ink, 'stroke-width': 1.4 }, g4);
    var x100 = S4.x0 + 100 * S4.unit;
    el('line', { x1: x100, y1: 110, x2: x100, y2: 470, stroke: C.muted, 'stroke-width': 1.2, 'stroke-dasharray': '5 4' }, g4);
    t2(g4, x100, 492, '100%', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    t2(g4, S4.x0, 492, '0', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.s4 = [];
    CASES.forEach(function (c, ci) {
      var y0 = 124 + ci * 178;
      t2(g4, 60, y0 + 16, c.name, '', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink });
      [['FEO 余剰', c.fs, C.a, 1], ['FEO 利益', c.fr, C.a, 0.45], ['EFO 余剰', c.es, C.b, 1], ['EFO 利益', c.er, C.b, 0.45]].forEach(function (b, k) {
        var y = y0 + 32 + k * 32;
        t2(g4, S4.x0 - 10, y + 17, b[0], '', { 'font-size': 14, fill: b[2], 'text-anchor': 'end' });
        var r = el('rect', { x: S4.x0, y: y, width: 0, height: 24, rx: 3, fill: b[2], 'fill-opacity': b[3] }, g4);
        var l = t2(g4, S4.x0 + b[1] * S4.unit + 8, y + 17, b[1].toFixed(2) + '%', '', { 'font-size': 14, 'font-weight': 700, fill: b[2] });
        S.s4.push({ r: r, l: l, v: b[1], t: 24.6 + ci * 1.6 + k * 0.25 });
      });
    });
    var p4 = S.p4 = el('g', {}, g4);
    el('rect', { x: 680, y: 130, width: 250, height: 150, rx: 12, fill: '#F2F4F7', stroke: '#CBD2DC', 'stroke-width': 1.4 }, p4);
    t2(p4, 696, 162, 'パリティ型・需要では', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(p4, 696, 190, 'α ≤ 0.8 で EFO が利益・', '', { 'font-size': 14.5, fill: C.ink });
    t2(p4, 696, 214, '余剰・厚生のすべてで', '', { 'font-size': 14.5, fill: C.ink });
    t2(p4, 696, 238, 'FEO を上回った', '', { 'font-size': 14.5, fill: C.ink });
    t2(p4, 696, 264, '（Table 8）', '', { 'font-size': 13.5, fill: C.muted });
    t2(g4, 940, 518, '論文 Table 7・8・10 から作図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5 =====
    var g5 = S.g[4];
    var badges = [
      { y: 60, title: '誤差をそろえる公平性は解が一つに定まらない', desc: '2つの解は消費者余剰を逆向きに動かす。下流の結果を見て推定量を選ぶ必要がある（Proposition 1）。' },
      { y: 144, title: 'パリティ型は条件しだい、ロールズ型は一致', desc: '(τ_p − τ_b)(τ_a − τ_b) の符号で有利な段階が決まる。ロールズ型では FEO と EFO が同じ価格になる。' },
      { y: 228, title: '公平性で利益と余剰が両方増えることもある', desc: '推定価格が高すぎる集団に上限をかけると、真の最適価格に近づく（Proposition 4）。' }
    ];
    S.s5b = badges.map(function (b) {
      var bg = el('g', {}, g5);
      el('rect', { x: 60, y: b.y, width: 840, height: 70, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, bg);
      t2(bg, 82, b.y + 29, b.title, '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
      t2(bg, 82, b.y + 55, b.desc, '', { 'font-size': 14.5, fill: C.ink });
      return bg;
    });
    S.s5card = el('g', {}, g5);
    el('rect', { x: 60, y: 326, width: 840, height: 166, rx: 14, fill: '#16202E' }, S.s5card);
    t2(S.s5card, 88, 362, 'arXiv · 2026 · 2606.06830', '', { 'font-size': 14, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 412, 'Learning Fair Demand Models', '', { 'font-size': 24, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 452, 'Adam N. Elmachtoub, Hyemi Kim, Jonathan Y. Tan（Columbia University）', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 478, 'https://arxiv.org/abs/2606.06830', '', { 'font-size': 14, fill: '#94A3B8' });

    return S;
  }

  // scene 2 schematic curves (directions only)
  function curve(sign, upto) {
    var d = '', n = Math.max(1, Math.round(60 * upto));
    for (var i = 0; i <= n; i++) {
      var u = i / 60, x = 90 + u * 470;
      var y = sign > 0 ? 300 - 90 * Math.sqrt(u) : sign < 0 ? 300 + 90 * Math.sqrt(u) : 300 + 40 * Math.sin(Math.PI * u * 0.9);
      d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    }
    return d;
  }

  function render(S, t) {
    var a1 = seg(t, 0.0, 0.5) * (1 - seg(t, 7.6, 8.0));
    var a2 = seg(t, 8.0, 8.5) * (1 - seg(t, 15.6, 16.0));
    var a3 = seg(t, 16.0, 16.5) * (1 - seg(t, 23.6, 24.0));
    var a4 = seg(t, 24.0, 24.5) * (1 - seg(t, 32.6, 33.0));
    var a5 = seg(t, 33.0, 33.5) * (1 - seg(t, 39.6, 40.0));
    [a1, a2, a3, a4, a5].forEach(function (v, i) {
      S.g[i].setAttribute('opacity', v.toFixed(3));
      S.g[i].style.display = v > 0.002 ? '' : 'none';
    });

    if (a1 > 0.002) {
      op(S.s1a, seg(t, 0.5, 1.2));
      op(S.s1b, seg(t, 1.8, 2.5));
      op(S.p1, seg(t, 3.0, 3.8));
      op(S.s1q, seg(t, 4.6, 5.4));
    }

    if (a2 > 0.002) {
      var k = seg(t, 8.6, 11.6);
      S.s2up.setAttribute('d', curve(1, k));
      S.s2dn.setAttribute('d', curve(-1, k));
      S.s2avg.setAttribute('d', curve(0, seg(t, 11.8, 13.0)));
      op(S.s2lab, seg(t, 11.0, 11.8));
      op(S.p2, seg(t, 12.6, 13.4));
    }

    if (a3 > 0.002) {
      S.s3c.forEach(function (c, i) { op(c, seg(t, 16.5 + i * 1.0, 17.1 + i * 1.0)); });
      op(S.s3n, seg(t, 19.6, 20.2));
      op(S.p3, seg(t, 20.4, 21.2));
    }

    if (a4 > 0.002) {
      S.s4.forEach(function (b) {
        var f = seg(t, b.t, b.t + 0.8);
        b.r.setAttribute('width', (b.v * S4.unit * f).toFixed(1));
        op(b.l, f);
      });
      op(S.p4, seg(t, 29.4, 30.2));
    }

    if (a5 > 0.002) {
      S.s5b.forEach(function (bg, i) { op(bg, seg(t, 33.4 + i * 0.6, 34.0 + i * 0.6)); });
      op(S.s5card, seg(t, 35.4, 36.2));
    }
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 31.5
  });
})();
