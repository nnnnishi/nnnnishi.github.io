// =====================================================================
// teaser-scenes.js — Xu & Wang, Logarithmic Regret in Feature-based
// Dynamic Pricing (NeurIPS 2021, arXiv:2102.10221).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–3 are schematics (labelled 模式図). Scene 4 shows the fitted
// log-log slopes reported in Sec. 6 (0.699, 0.912, 0.724). Scene 5
// summarises Theorems 3, 10 and 12 with the title card.
// Colours: orange = previous bounds (T^{2/3}, eigenvalue dependence),
//                   unknown-variance lower bound, EMLP failure case;
//          blue   = likelihood surrogate, EMLP / ONSP, O(d log T).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '特徴量が届き、評価額は特徴量の線形関数と雑音の和。売り手には<span class="A">買ったかどうかしか見えない</span>。', en: '' },
    { ja: '価格の損失は<span class="B">負の対数尤度の差</span>で上から抑えられる。尤度の最小化をそのまま価格の学習に使える。', en: '' },
    { ja: '確率的な特徴量には倍々のエポックで最尤推定する <span class="B">EMLP</span>、敵対的な特徴量には毎回 Newton 法で更新する <span class="B">ONSP</span>。', en: '' },
    { ja: '合成データで EMLP と ONSP は対数の増え方を示した。敵対的な並びでは <span class="A">EMLP の傾きが 0.912</span> とほぼ線形になった。', en: '' },
    { ja: 'どちらの設定でも <span class="B">O(d log T)</span>。雑音の分散だけが未知なら <span class="A">Ω(√T)</span> が避けられない。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 600;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(b, s) { return m(b) + '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }
  function sup(s, sz) { return '<tspan baseline-shift="super" font-size="' + (sz || 16) + '">' + s + '</tspan>'; }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: rounds with feature, valuation, price, binary feedback =====
    var g1 = S.g[0];
    T(g1, 80, 112, '回ごとのやり取り', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    var rounds = [
      { w: 0.72, v: 0.55 }, { w: 0.40, v: 0.58 }, { w: 0.66, v: 0.50 },
      { w: 0.52, v: 0.61 }, { w: 0.80, v: 0.62 }
    ];
    var by0 = 410, bh = 240;
    S.s1 = [];
    rounds.forEach(function (r, i) {
      var x = 100 + i * 92;
      el('line', { x1: x + 20, y1: by0, x2: x + 20, y2: by0 - bh, stroke: C.hair, 'stroke-width': 1.5 }, g1);
      var wDot = el('circle', { cx: x + 20, cy: by0 - r.w * bh, r: 7, fill: C.muted, opacity: 0 }, g1);
      var vBar = el('line', { x1: x - 2, y1: by0 - r.v * bh, x2: x + 42, y2: by0 - r.v * bh, stroke: C.b, 'stroke-width': 4, opacity: 0 }, g1);
      var ok = r.v <= r.w;
      var fb = T(g1, x + 20, by0 + 34, ok ? '売れた' : '売れず', { 'font-size': 14, 'font-weight': 700, fill: ok ? C.b : C.a, 'text-anchor': 'middle' });
      fb.setAttribute('opacity', 0);
      T(g1, x + 20, by0 + 56, sub('x', String(i + 1)), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      S.s1.push({ wDot: wDot, vBar: vBar, fb: fb, i: i });
    });
    var leg = at(1.2, el('g', {}, g1));
    el('circle', { cx: 92, cy: 142, r: 6, fill: C.muted }, leg);
    T(leg, 104, 147, '評価額 ' + sub('w', 't') + '（見えない）', { 'font-size': 14, fill: C.muted });
    el('line', { x1: 290, y1: 142, x2: 318, y2: 142, stroke: C.b, 'stroke-width': 4 }, leg);
    T(leg, 326, 147, '価格 ' + sub('v', 't'), { 'font-size': 14, fill: C.b });

    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 150, '特徴量つき動的価格', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 192, sub('w', 't') + ' = ' + sub('x', 't') + '<tspan baseline-shift="super" font-size="11">⊤</tspan>' + m('θ') + '* + ' + sub('N', 't'), { 'font-size': 17, fill: C.ink });
    T(p1, PX, 226, '観測は 1(' + sub('v', 't') + ' ≤ ' + sub('w', 't') + ') だけ', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(p1, PX, 262, '雑音の分布 ' + m('F') + ' は既知（対数凹）', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 310, '従来の上界', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    T(p1, PX, 340, '・i.i.d.：最小固有値に依存（RMLP）', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 368, '・敵対的：Õ(T' + sup('2/3', 12) + ')（EXP-4 への帰着）', { 'font-size': 14.5, fill: C.ink });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: surrogate loss =====
    var g2 = S.g[1];
    var ox = 96, oy = 420, w2 = 430, h2 = 270;
    el('line', { x1: ox, y1: oy, x2: ox + w2, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: ox, y1: oy, x2: ox, y2: oy - h2, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, ox + w2, oy + 30, '係数の推定値 ' + m('θ'), { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    var cx = ox + w2 / 2;
    el('line', { x1: cx, y1: oy, x2: cx, y2: oy - h2, stroke: C.hair, 'stroke-width': 1.2, 'stroke-dasharray': '4 4' }, g2);
    T(g2, cx, oy + 30, m('θ') + '*', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    function bowl(k) {
      var d = '';
      for (var i = 0; i <= 40; i++) {
        var u = -1 + i / 20;
        var y = oy - 8 - k * u * u * (h2 - 30);
        d += (i ? 'L' : 'M') + (cx + u * (w2 / 2 - 10)).toFixed(1) + ',' + y.toFixed(1);
      }
      return d;
    }
    S.s2Like = el('path', { d: bowl(0.92), fill: 'none', stroke: C.b, 'stroke-width': 3, opacity: 0 }, g2);
    S.s2Reg = el('path', { d: bowl(0.45), fill: 'none', stroke: C.a, 'stroke-width': 3, opacity: 0 }, g2);
    var lg2 = at(9.6, el('g', {}, g2));
    T(lg2, ox + 16, 160, '尤度の差 × 定数', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(lg2, ox + 16, 186, '価格の損失', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 150, '代わりの損失（Lemma 8）', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    T(p2, PX, 196, 'Reg' + '<tspan baseline-shift="sub" font-size="11">t</tspan>(' + m('θ') + ') ≤ (2' + m('C') + '/' + sub('C', 'down') + ')', { 'font-size': 16, fill: C.ink });
    T(p2, PX, 224, '　× (' + sub('L', 't') + '(' + m('θ') + ') − ' + sub('L', 't') + '(' + m('θ') + '*))', { 'font-size': 16, fill: C.ink });
    T(p2, PX, 270, '・損失は 2 次で抑えられる（Lemma 5）', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 298, '・尤度は強凸かつ exp-concave', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 322, '　（Lemma 7）', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 368, '尤度を小さくすれば', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(p2, PX, 394, '価格の損失も小さくなる', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(g2, 940, 520, '模式図（曲線の形は説明用）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: EMLP epochs vs ONSP per-round updates =====
    var g3 = S.g[2];
    T(g3, 80, 128, 'EMLP（確率的な特徴量）', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    var lens = [1, 2, 4, 8, 16];
    var unit = 26, x3 = 80;
    S.s3Ep = [];
    lens.forEach(function (L, i) {
      var r = el('rect', { x: x3, y: 146, width: L * unit - 4, height: 46, rx: 5, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5, opacity: 0 }, g3);
      var tx = T(g3, x3 + (L * unit - 4) / 2, 175, String(L), { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
      tx.setAttribute('opacity', 0);
      var tri = el('polygon', { points: (x3 + L * unit - 4) + ',198 ' + (x3 + L * unit - 10) + ',210 ' + (x3 + L * unit + 2) + ',210', fill: C.b, opacity: 0 }, g3);
      S.s3Ep.push({ r: r, tx: tx, tri: tri, i: i });
      x3 += L * unit;
    });
    T(g3, 80, 236, '▲ エポックの終わりに最尤推定、次のエポックは係数を固定', { 'font-size': 14, fill: C.ink });

    T(g3, 80, 300, 'ONSP（敵対的な特徴量）', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    S.s3On = [];
    for (var k = 0; k < 28; k++) {
      var rr = el('rect', { x: 80 + k * 28.4, y: 318, width: 24, height: 34, rx: 4, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.2, opacity: 0 }, g3);
      S.s3On.push(rr);
    }
    T(g3, 80, 380, '毎回、尤度の勾配で Newton 法を 1 歩進めて射影する', { 'font-size': 14, fill: C.ink });
    var p3 = at(19.5, el('g', {}, g3));
    T(p3, 80, 430, 'どちらも価格は推定値のもとでの貪欲な価格 ' + m('J') + '(' + m('x') + '<tspan baseline-shift="super" font-size="11">⊤</tspan>' + m('θ̂') + ')。', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    T(p3, 80, 458, 'EMLP の上界は特徴量の共分散の最小固有値によらない（アフィン変換で不変）。', { 'font-size': 14.5, fill: C.muted });
    T(g3, 940, 520, '模式図（Algorithm 1・2）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: fitted slopes from Sec. 6 =====
    var g4 = S.g[3];
    T(g4, 80, 122, '合成データ（d = 2、雑音 N(0, 0.25²)、5 回平均）', { 'font-size': 16.5, 'font-weight': 700, fill: C.ink });
    var bx0 = 300, bw = 420;
    el('line', { x1: bx0, y1: 150, x2: bx0, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    [0, 0.5, 1].forEach(function (v) {
      var x = bx0 + v * bw;
      el('line', { x1: x, y1: 420, x2: x, y2: 428, stroke: C.ink, 'stroke-width': 1.2 }, g4);
      T(g4, x, 448, String(v), { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    });
    T(g4, bx0 + bw, 476, 'regret の両対数の傾き（1 で線形）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var rows = [
      { lab: '確率的 · EXP-4', v: 0.699, col: C.a, y: 170 },
      { lab: '敵対的 · EXP-4', v: 0.724, col: C.a, y: 230 },
      { lab: '敵対的 · EMLP', v: 0.912, col: C.a, y: 290 }
    ];
    S.s4Bars = [];
    rows.forEach(function (r, i) {
      T(g4, bx0 - 14, r.y + 25, r.lab, { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: bx0, y: r.y, width: 0, height: 38, rx: 4, fill: r.col }, g4);
      var val = T(g4, bx0 + r.v * bw + 10, r.y + 25, r.v.toFixed(3), { 'font-size': 15, 'font-weight': 700, fill: r.col });
      val.setAttribute('opacity', 0);
      S.s4Bars.push({ rect: rect, val: val, v: r.v, i: i });
    });
    var nlog = at(27.0, el('g', {}, g4));
    T(nlog, bx0 - 14, 375, '確率的 · EMLP / ONSP', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'end' });
    T(nlog, bx0 + 14, 368, 'regret / log t が横ばい', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(nlog, bx0 + 14, 392, '（敵対的 · ONSP も同様）', { 'font-size': 14, fill: C.b });
    T(g4, 940, 520, '出典：論文 6 節と Figure 1 の凡例の値', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: takeaway + title card =====
    var g5 = S.g[4];
    var card = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 76, t: 'EMLP（i.i.d. 特徴量）', v: '2' + m('C') + '<tspan baseline-shift="sub" font-size="12">s</tspan> ' + m('d') + ' log ' + m('T'), s: 'Theorem 3', col: C.b, bg: C.bsoft },
      { x: 356, t: 'ONSP（敵対的特徴量）', v: 'O(' + m('d') + ' log ' + m('T') + ')', s: 'Theorem 10', col: C.b, bg: C.bsoft },
      { x: 636, t: 'σ だけ未知（正規雑音）', v: 'Ω(√' + m('T') + ')', s: 'Theorem 12', col: C.a, bg: '#FCEBDF' }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card);
      T(card, b.x + 126, 144, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 184, b.v, { 'font-size': 25, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 212, b.s, { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card);
    T(card, 76, 304, 'NeurIPS 2021 · arXiv:2102.10221', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card, 76, 346, 'Logarithmic Regret in Feature-based Dynamic Pricing', { 'font-size': 26, 'font-weight': 700, fill: C.ink });
    T(card, 76, 390, 'Jianyu Xu · Yu-Xiang Wang（UC Santa Barbara）', { 'font-size': 15, fill: C.muted });
    T(card, 76, 426, 'https://arxiv.org/abs/2102.10221', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

    return S;
  }

  function render(S, t) {
    for (var i = 0; i < 5; i++) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      var op = seg(t, a, a + 0.45) * (1 - seg(t, b - 0.35, b));
      S.g[i].setAttribute('opacity', op.toFixed(3));
      S.g[i].setAttribute('visibility', op > 0.005 ? 'visible' : 'hidden');
    }
    items.forEach(function (it) { it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.5).toFixed(3)); });

    // Scene 1
    S.s1.forEach(function (r) {
      var t0 = 1.6 + r.i * 1.0;
      r.wDot.setAttribute('opacity', (0.85 * seg(t, t0, t0 + 0.4)).toFixed(3));
      r.vBar.setAttribute('opacity', seg(t, t0 + 0.3, t0 + 0.7).toFixed(3));
      r.fb.setAttribute('opacity', seg(t, t0 + 0.6, t0 + 1.0).toFixed(3));
    });

    // Scene 2
    S.s2Like.setAttribute('opacity', seg(t, 9.2, 10.0).toFixed(3));
    S.s2Reg.setAttribute('opacity', seg(t, 10.2, 11.0).toFixed(3));

    // Scene 3
    S.s3Ep.forEach(function (e) {
      var t0 = 16.6 + e.i * 0.6;
      var o = seg(t, t0, t0 + 0.4).toFixed(3);
      e.r.setAttribute('opacity', o); e.tx.setAttribute('opacity', o);
      e.tri.setAttribute('opacity', seg(t, t0 + 0.4, t0 + 0.7).toFixed(3));
    });
    S.s3On.forEach(function (r, k) {
      r.setAttribute('opacity', seg(t, 18.2 + k * 0.06, 18.5 + k * 0.06).toFixed(3));
    });

    // Scene 4
    var bw = 420;
    S.s4Bars.forEach(function (b) {
      var k = seg(t, 24.6 + b.i * 0.6, 25.6 + b.i * 0.6);
      b.rect.setAttribute('width', (b.v * bw * k).toFixed(1));
      b.val.setAttribute('opacity', seg(t, 25.4 + b.i * 0.6, 25.8 + b.i * 0.6).toFixed(3));
    });
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 38
  });
})();
