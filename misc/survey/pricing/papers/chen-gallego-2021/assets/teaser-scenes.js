// =====================================================================
// teaser-scenes.js — Chen & Gallego, Nonparametric Pricing Analytics
// with Customer Covariates (Operations Research 2021, arXiv:1805.01136).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–3 are schematics (labelled 模式図). Scene 4 summarises the
// regret orders of Theorems 1–2 and Slivkins (2014) as stated in Sec. 1.
// Scene 5 is the title card.
// Colours: orange = parametric (linear) misspecification, Lipschitz-only rate;
//          blue   = adaptive binning (ABE), narrowed price sets, T^{(2+d)/(4+d)}.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '近所の顧客は似た需要を持つが、<span class="A">共変量について線形のモデル</span>ではその構造を表せない。', en: '' },
    { ja: 'ABE は共変量の空間を<span class="B">データが集まるたびに細かい箱に分け</span>、箱ごとに価格を学ぶ。', en: '' },
    { ja: '子の箱の候補価格は、<span class="B">親の箱で最良だった価格のまわりの狭い区間</span>に置く。', en: '' },
    { ja: 'regret の上界と下界はともに <span class="B">T<sup>(2+d)/(4+d)</sup></span> のオーダーで、リプシッツだけの <span class="A">T<sup>(2+d)/(3+d)</sup></span> を改善する。', en: '' },
    { ja: '需要の形を仮定しない共変量つきの価格の学習で、最適な regret のオーダーを確定した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 610;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sup(s, sz) { return '<tspan baseline-shift="super" font-size="' + (sz || 15) + '">' + s + '</tspan>'; }

  // optimal price as a smooth bump over 2-D location (two neighbourhoods)
  function pstar(u, v) {
    var a = Math.exp(-((u - 0.3) * (u - 0.3) + (v - 0.7) * (v - 0.7)) / 0.03);
    var b = Math.exp(-((u - 0.72) * (u - 0.72) + (v - 0.3) * (v - 0.3)) / 0.04);
    return 0.35 + 0.5 * Math.max(a, b);
  }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: neighbourhood structure vs linear model =====
    var g1 = S.g[0];
    var X0 = 90, Y0 = 110, W = 320;
    el('rect', { x: X0, y: Y0, width: W, height: W, fill: '#fff', stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, X0, Y0 + W + 26, '経度', { 'font-size': 14, fill: C.muted });
    T(g1, X0 - 10, Y0 - 10, '緯度', { 'font-size': 14, fill: C.muted });
    var rng = H.rng(11);
    S.s1Dots = [];
    for (var k = 0; k < 90; k++) {
      var u = rng(), v = rng();
      var ps = pstar(u, v);
      var c = el('circle', { cx: (X0 + u * W).toFixed(1), cy: (Y0 + (1 - v) * W).toFixed(1), r: 5, fill: H.mix('#E7EEFC', '#1D4ED8', (ps - 0.35) / 0.5), stroke: C.hair, opacity: 0 }, g1);
      S.s1Dots.push({ c: c, k: k });
    }
    // linear iso-lines
    S.s1Lines = el('g', { opacity: 0 }, g1);
    for (var j = 0; j < 6; j++) {
      var off = -120 + j * 60;
      el('line', { x1: X0 + 40 + off, y1: Y0 + W, x2: X0 + 200 + off + 120, y2: Y0, stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, S.s1Lines);
    }
    el('rect', { x: X0, y: Y0, width: W, height: W, fill: 'none', stroke: C.ink, 'stroke-width': 1.5 }, g1);
    var cp = el('clipPath', { id: 'cg-clip1' }, svg);
    el('rect', { x: X0, y: Y0, width: W, height: W }, cp);
    S.s1Lines.setAttribute('clip-path', 'url(#cg-clip1)');
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX - 120, 150, '色の濃さ = 個別の最適価格 ' + m('p') + '*(' + m('x') + ')', { 'font-size': 15, fill: C.b, 'font-weight': 650 });
    T(p1, PX - 120, 178, '近所の顧客は似た価格になる', { 'font-size': 15, fill: C.ink });
    var p1b = at(4.0, el('g', {}, g1));
    T(p1b, PX - 120, 236, '線形モデル：需要 = ' + m('a') + ' − ' + m('b') + '·価格 + ' + m('c') + '·(緯度, 経度)', { 'font-size': 14.5, fill: C.a, 'font-weight': 650 });
    T(p1b, PX - 120, 262, '破線の上の顧客はすべて同じ需要になる', { 'font-size': 14.5, fill: C.a });
    T(p1b, PX - 120, 314, '形を誤ると学ぶべきものを学べない', { 'font-size': 15, fill: C.ink, 'font-weight': 650 });
    T(p1b, PX - 120, 340, '→ 需要の形を仮定しない（非パラメトリック）', { 'font-size': 14.5, fill: C.muted });
    T(g1, 940, 520, '模式図（論文 1 節の例）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: adaptive binning =====
    var g2 = S.g[1];
    el('rect', { x: X0, y: Y0, width: W, height: W, fill: '#fff', stroke: C.ink, 'stroke-width': 1.5 }, g2);
    S.s2Dots = [];
    var rng2 = H.rng(5);
    for (var q = 0; q < 70; q++) {
      var uu = rng2(), vv = rng2();
      S.s2Dots.push({ c: el('circle', { cx: (X0 + uu * W).toFixed(1), cy: (Y0 + (1 - vv) * W).toFixed(1), r: 3.5, fill: C.muted, opacity: 0 }, g2), q: q });
    }
    S.s2L1 = el('g', { opacity: 0 }, g2);
    el('line', { x1: X0 + W / 2, y1: Y0, x2: X0 + W / 2, y2: Y0 + W, stroke: C.b, 'stroke-width': 2.6 }, S.s2L1);
    el('line', { x1: X0, y1: Y0 + W / 2, x2: X0 + W, y2: Y0 + W / 2, stroke: C.b, 'stroke-width': 2.6 }, S.s2L1);
    S.s2L2 = el('g', { opacity: 0 }, g2);
    el('line', { x1: X0 + W / 4, y1: Y0 + W / 2, x2: X0 + W / 4, y2: Y0 + W, stroke: C.b, 'stroke-width': 2 }, S.s2L2);
    el('line', { x1: X0, y1: Y0 + 3 * W / 4, x2: X0 + W / 2, y2: Y0 + 3 * W / 4, stroke: C.b, 'stroke-width': 2 }, S.s2L2);
    S.s2L3 = el('g', { opacity: 0 }, g2);
    el('line', { x1: X0 + 3 * W / 4, y1: Y0, x2: X0 + 3 * W / 4, y2: Y0 + W / 2, stroke: C.b, 'stroke-width': 2 }, S.s2L3);
    el('line', { x1: X0 + W / 2, y1: Y0 + W / 4, x2: X0 + W, y2: Y0 + W / 4, stroke: C.b, 'stroke-width': 2 }, S.s2L3);
    S.s2Lvl = el('text', { x: X0, y: Y0 + W + 28, 'font-size': 15, 'font-weight': 700, fill: C.b }, g2);
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX - 120, 150, 'Adaptive Binning and Exploration', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    T(p2, PX - 120, 190, '・顧客が入る箱の候補価格を順に試す', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX - 120, 218, '・箱で ' + sub2('n', 'k') + ' 人を観測したら', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX - 120, 242, '　各次元を半分にして 2' + sup('d', 11) + ' 個の子に分ける', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX - 120, 282, '大きな箱は粗く推定してすぐ分け、', { 'font-size': 14.5, fill: C.muted });
    T(p2, PX - 120, 306, '小さな箱では多くのデータを集める', { 'font-size': 14.5, fill: C.muted });
    T(p2, PX - 120, 346, '最も深い箱の辺の長さ ≈ ' + m('T') + sup('−1/(d+4)', 11), { 'font-size': 14.5, 'font-weight': 650, fill: C.b });
    T(g2, 940, 520, '模式図（論文 3 節）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: narrowing price sets =====
    var g3 = S.g[2];
    var LX = 90, RX = 530;
    var rows = [
      { y: 170, lo: 0.0, hi: 1.0, lab: '根の箱（深さ 0）', best: 0.625 },
      { y: 280, lo: 0.425, hi: 0.825, lab: '子の箱（深さ 1）', best: 0.675 },
      { y: 390, lo: 0.575, hi: 0.775, lab: '孫の箱（深さ 2）', best: 0.65 }
    ];
    S.s3Rows = [];
    rows.forEach(function (r, i) {
      var g = el('g', { opacity: 0 }, g3);
      T(g, LX, r.y - 30, r.lab, { 'font-size': 14.5, 'font-weight': 650, fill: C.ink });
      el('line', { x1: LX, y1: r.y, x2: RX, y2: r.y, stroke: C.ink, 'stroke-width': 1.4 }, g);
      el('rect', { x: LX + r.lo * (RX - LX), y: r.y - 14, width: (r.hi - r.lo) * (RX - LX), height: 28, rx: 6, fill: i ? C.bsoft : C.panel, stroke: i ? C.b : C.hair, 'stroke-width': 1.4 }, g);
      for (var n = 0; n < 9; n++) {
        var pv = r.lo + (r.hi - r.lo) * n / 8;
        el('circle', { cx: LX + pv * (RX - LX), cy: r.y, r: 5, fill: '#fff', stroke: C.b, 'stroke-width': 1.4 }, g);
      }
      var best = el('circle', { cx: LX + r.best * (RX - LX), cy: r.y, r: 8, fill: C.b, opacity: 0 }, g);
      T(g, LX, r.y + 26, '0', { 'font-size': 12, fill: C.muted, 'text-anchor': 'middle' });
      T(g, RX, r.y + 26, '1', { 'font-size': 12, fill: C.muted, 'text-anchor': 'middle' });
      S.s3Rows.push({ g: g, best: best, i: i });
    });
    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 150, '候補価格の絞り込み', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    T(p3, PX, 188, '親の箱で平均収益が最大の価格を', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 212, '中心に、幅 Δ' + '<tspan baseline-shift="sub" font-size="11">k+1</tspan> の区間を置く', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 252, 'Δ' + '<tspan baseline-shift="sub" font-size="11">k</tspan> = 2' + sup('−k', 11) + ' log ' + m('T') + '、候補は約 log ' + m('T') + ' 個', { 'font-size': 14.5, 'font-weight': 650, fill: C.b });
    T(p3, PX, 300, '局所的な凹性（Assumption 3）で', { 'font-size': 14.5, fill: C.muted });
    T(p3, PX, 324, '小さな箱のまとめた最適価格が', { 'font-size': 14.5, fill: C.muted });
    T(p3, PX, 348, '個々の顧客の価格の目安になる', { 'font-size': 14.5, fill: C.muted });
    T(g3, 940, 520, '模式図（論文 3.3〜3.5 節）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: regret orders =====
    var g4 = S.g[3];
    var cards = [
      { y: 110, t: 'パラメトリック（線形など）', v: '√T や log T', s: '形が合っていれば速いが、誤ると学べない', col: C.muted, bg: C.panel },
      { y: 210, t: 'リプシッツ連続だけ（Slivkins, 2014）', v: 'T' + sup('(2+d)/(3+d)', 15), s: '一般の文脈つきバンディット', col: C.a, bg: '#FCEBDF' },
      { y: 310, t: 'ABE の上界（Theorem 1）', v: 'log(T)' + sup('2', 15) + ' T' + sup('(2+d)/(4+d)', 15), s: '局所的な凹性を使って改善', col: C.b, bg: C.bsoft },
      { y: 410, t: '下界（Theorem 2）', v: 'T' + sup('(2+d)/(4+d)', 15), s: 'どの方策もこれより小さくできない', col: C.b, bg: C.bsoft }
    ];
    S.s4 = [];
    cards.forEach(function (cd, i) {
      var g = el('g', { opacity: 0 }, g4);
      el('rect', { x: 90, y: cd.y, width: 780, height: 80, rx: 12, fill: cd.bg, stroke: cd.col, 'stroke-width': 1.8 }, g);
      T(g, 112, cd.y + 32, cd.t, { 'font-size': 15, 'font-weight': 700, fill: cd.col });
      T(g, 112, cd.y + 60, cd.s, { 'font-size': 13.5, fill: C.ink });
      T(g, 850, cd.y + 52, cd.v, { 'font-size': 26, 'font-weight': 700, fill: cd.col, 'text-anchor': 'end' });
      S.s4.push({ g: g, i: i });
    });
    T(g4, 940, 522, 'オーダーは論文 1 節・Theorem 1・2（d は共変量の次元）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: title card =====
    var g5 = S.g[4];
    var card = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 76, t: '方策', v: 'ABE', s: '適応的な分割と価格の絞り込み', col: C.b, bg: C.bsoft },
      { x: 356, t: '上界', v: 'Õ(T' + sup('(2+d)/(4+d)', 14) + ')', s: 'Theorem 1', col: C.b, bg: C.bsoft },
      { x: 636, t: '下界', v: 'Ω(T' + sup('(2+d)/(4+d)', 14) + ')', s: 'Theorem 2', col: C.ink, bg: C.panel }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card);
      T(card, b.x + 126, 144, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 184, b.v, { 'font-size': 25, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 212, b.s, { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card);
    T(card, 76, 304, 'Operations Research 2021 · arXiv:1805.01136', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card, 76, 348, 'Nonparametric Pricing Analytics with Customer Covariates', { 'font-size': 26, 'font-weight': 700, fill: C.ink });
    T(card, 76, 392, 'Ningyuan Chen (University of Toronto) · Guillermo Gallego (HKUST)', { 'font-size': 15, fill: C.muted });
    T(card, 76, 430, 'https://doi.org/10.1287/opre.2020.2016', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

    return S;
  }
  function sub2(b, s) { return m(b) + '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }

  function render(S, t) {
    for (var i = 0; i < 5; i++) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      var op = seg(t, a, a + 0.45) * (1 - seg(t, b - 0.35, b));
      S.g[i].setAttribute('opacity', op.toFixed(3));
      S.g[i].setAttribute('visibility', op > 0.005 ? 'visible' : 'hidden');
    }
    items.forEach(function (it) {
      it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.5).toFixed(3));
    });

    // Scene 1
    S.s1Dots.forEach(function (d) { d.c.setAttribute('opacity', seg(t, 0.4 + d.k * 0.025, 0.8 + d.k * 0.025).toFixed(3)); });
    S.s1Lines.setAttribute('opacity', seg(t, 4.0, 4.8).toFixed(3));

    // Scene 2
    S.s2Dots.forEach(function (d) { d.c.setAttribute('opacity', seg(t, 8.4 + d.q * 0.05, 8.7 + d.q * 0.05).toFixed(3)); });
    var l1 = seg(t, 10.0, 10.6), l2 = seg(t, 12.0, 12.6), l3 = seg(t, 13.6, 14.2);
    S.s2L1.setAttribute('opacity', l1.toFixed(3));
    S.s2L2.setAttribute('opacity', l2.toFixed(3));
    S.s2L3.setAttribute('opacity', l3.toFixed(3));
    S.s2Lvl.textContent = t < 10.3 ? '箱 1 個（根）' : (t < 12.3 ? '箱 4 個' : (t < 13.9 ? '箱 7 個' : '箱 10 個'));

    // Scene 3
    S.s3Rows.forEach(function (r) {
      var t0 = 16.6 + r.i * 1.9;
      r.g.setAttribute('opacity', seg(t, t0, t0 + 0.5).toFixed(3));
      r.best.setAttribute('opacity', seg(t, t0 + 1.0, t0 + 1.4).toFixed(3));
    });

    // Scene 4
    S.s4.forEach(function (c) { c.g.setAttribute('opacity', seg(t, 24.5 + c.i * 1.4, 25.0 + c.i * 1.4).toFixed(3)); });
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 30.5
  });
})();
