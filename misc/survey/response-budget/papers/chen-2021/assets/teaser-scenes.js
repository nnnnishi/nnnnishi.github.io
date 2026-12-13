// =====================================================================
// teaser-scenes.js — H. Chen, M. Zhang, L. Han, A. Lim,
// Hierarchical Marketing Mix Models with Sign Constraints
// (Journal of Applied Statistics 2021; arXiv:2008.12802), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: The multi-stage ad hoc procedure (模式図, Sections 1 and 5).
// Scene 2: Its unconstrained regression gives a negative ad coefficient (Example 1, eq. in Section 5.1).
// Scene 3: HMC with the reflecting leapfrog at the bound 0 (模式図, Section 4.3).
// Scene 4: RMSE of HMC, L-BFGS-B and SQP in Cases 1-8 (Tables 3 and 4).
// Scene 5: Takeaways + title card.
// Colours: orange = ad hoc procedure / sign violations / optimisers; blue = proposed model with HMC.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '実務の MMM は<span class="A">減衰率を先に決め、制約なしで回帰し、負の係数を後から直す</span>多段階の手順で作られる。', en: '' },
    { ja: '制約なしの回帰では<span class="A">広告の係数が負になる</span>ことがある。論文の8つの模擬例では、どれも符号制約を守れなかった。', en: '' },
    { ja: '提案法は<span class="B">すべてのパラメータを同時に推定し、0 の壁で跳ね返る HMC で符号制約を守る</span>。', en: '' },
    { ja: '8つの模擬例の RMSE は<span class="B">HMC が 0.007〜0.082</span>、L-BFGS-B と SQP は 0.213〜0.672 だった。', en: '' },
    { ja: '持ち越し・反応の形・地域差・符号制約を、1つのモデルでまとめて推定できる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  var ASOFT = '#FCEBDF';

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: multi-stage ad hoc procedure (schematic) =====
    var g1 = S.g[0];
    t2(g1, 60, 70, '多段階の手順（論文の比較相手）', '', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    var steps = [
      { h: '① 減衰率 α を候補から選ぶ', d: '専門家が候補を挙げ、残差との相関で選ぶ' },
      { h: '② 制約なしの回帰', d: '反応の形と尺度は推定しない' },
      { h: '③ 負の係数を手直し', d: '経験則で入力や推定値を直す' }
    ];
    S.s1 = steps.map(function (s, i) {
      var y = 110 + i * 130;
      var g = el('g', {}, g1);
      el('rect', { x: 60, y: y, width: 520, height: 92, rx: 12, fill: ASOFT, stroke: C.a, 'stroke-width': 1.8 }, g);
      t2(g, 84, y + 38, s.h, '', { 'font-size': 19, 'font-weight': 700, fill: C.a });
      t2(g, 84, y + 70, s.d, '', { 'font-size': 15.5, fill: C.ink });
      if (i < 2) {
        el('line', { x1: 320, y1: y + 92, x2: 320, y2: y + 124, stroke: C.a, 'stroke-width': 2.2 }, g);
        el('polygon', { points: '313,' + (y + 116) + ' 320,' + (y + 128) + ' 327,' + (y + 116), fill: C.a }, g);
      }
      return g;
    });
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 150, '段階ごとに別々に決める', '', { 'font-size': 19, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 192, '減衰率は変数ごとに', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 220, '独立に選ぶ。', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 272, '自動化しにくく、', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 300, '専門家の経験に頼る。', '', { 'font-size': 16, fill: C.ink });
    t2(g1, 940, 518, '模式図（論文の第1節・第5節の説明にもとづく）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: negative coefficient from the unconstrained regression =====
    var g2 = S.g[1];
    t2(g2, 60, 70, '例1：多段階の手順の推定式（論文 第5.1節）', '', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    S.s2eq = t2(g2, 60, 122, 'ŷ = 0.15 <tspan ' + H.MI + '>x</tspan>₁ <tspan fill="' + C.a + '" font-weight="700">− 0.09 <tspan ' + H.MI + '>x</tspan>₂</tspan> + 1.20 <tspan ' + H.MI + '>z</tspan>₁ + 1.57', '', { 'font-size': 24, fill: C.ink });
    var ZY = 320, SC2 = 900; // px per unit coefficient
    el('line', { x1: 80, y1: ZY, x2: 580, y2: ZY, stroke: C.ink, 'stroke-width': 2 }, g2);
    t2(g2, 70, ZY + 5, '0', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
    el('rect', { x: 80, y: ZY, width: 500, height: 130, fill: ASOFT, opacity: 0.55 }, g2);
    t2(g2, 92, ZY + 118, '係数 < 0：符号制約に反する', '', { 'font-size': 14.5, fill: C.a });
    S.s2b1 = el('rect', { x: 180, width: 90, rx: 6, fill: C.gray }, g2);
    S.s2b2 = el('rect', { x: 380, width: 90, rx: 6, fill: C.a }, g2);
    S.s2l1 = t2(g2, 225, ZY - 0.15 * SC2 - 12, '0.15', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    S.s2l2 = t2(g2, 425, ZY + 0.09 * SC2 + 26, '−0.09', '', { 'font-size': 17, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    t2(g2, 225, ZY + 28, '広告 x₁', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    t2(g2, 425, ZY - 14, '広告 x₂', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.SC2 = SC2; S.ZY = ZY;
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 170, '広告が売上を減らす？', '', { 'font-size': 19, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 212, '例2でも x₂ の係数は', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 240, '−0.11 だった。', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 292, '8つの模擬例すべてと', '', { 'font-size': 16, fill: C.a });
    t2(p2, PX, 320, '実データ1で、符号制約に', '', { 'font-size': 16, fill: C.a });
    t2(p2, PX, 348, '反する推定が出た。', '', { 'font-size': 16, fill: C.a });
    t2(g2, 940, 518, '数値は論文の式（第5.1節）から', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: reflecting HMC trajectory (schematic) =====
    var g3 = S.g[2];
    t2(g3, 60, 70, 'HMC：0 の壁で跳ね返る leapfrog', '', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    var X0 = 80, X1 = 580, Y0 = 330, YS = 140; // theta = 0 at Y0, 1 unit = YS px
    el('rect', { x: X0, y: Y0, width: X1 - X0, height: 180, fill: ASOFT, opacity: 0.6 }, g3);
    el('line', { x1: X0, y1: 110, x2: X0, y2: 510, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: C.ink, 'stroke-width': 2.4 }, g3);
    t2(g3, X0 - 10, Y0 + 5, '0', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
    t2(g3, X0 - 10, 128, '<tspan ' + H.MI + '>θ</tspan>', '', { 'font-size': 20, fill: C.ink, 'text-anchor': 'end' });
    t2(g3, X1 + 10, Y0 + 40, '<tspan ' + H.MI + '>θ</tspan> < 0', '', { 'font-size': 16, fill: C.a });
    var N = 160, free = [], refl = [];
    for (var i = 0; i <= N; i++) {
      var u = i / N;
      var th = 1.05 * Math.cos(2 * Math.PI * 0.95 * u) - 0.2 + 0.25 * u;
      var x = X0 + 10 + u * (X1 - X0 - 20);
      free.push([x, Y0 - th * YS]);
      refl.push([x, Y0 - Math.abs(th) * YS]);
    }
    S.s3pts = refl; S.s3N = N;
    var fd = '';
    free.forEach(function (p, i) { fd += (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1); });
    S.s3free = el('path', { d: fd, fill: 'none', stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '7 6', opacity: 0.8 }, g3);
    S.s3path = el('path', { d: '', fill: 'none', stroke: C.b, 'stroke-width': 4 }, g3);
    S.s3dot = el('circle', { r: 8, fill: C.b }, g3);
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 150, 'すべてを同時に推定', '', { 'font-size': 19, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 192, 'α・k・λ・β・地域ごとの', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 220, '係数を一度に標本化する。', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 272, '符号制約は事前分布に入れ、', '', { 'font-size': 16, fill: C.b });
    t2(p3, PX, 300, '軌道が 0 を越えたら', '', { 'font-size': 16, fill: C.b });
    t2(p3, PX, 328, '位置と運動量を折り返す。', '', { 'font-size': 16, fill: C.b });
    t2(p3, PX, 380, '破線：壁がなければ θ < 0 の', '', { 'font-size': 15, fill: C.a });
    t2(p3, PX, 406, '範囲に出て、候補は棄却される。', '', { 'font-size': 15, fill: C.a });
    t2(g3, 940, 518, '模式図（論文 第4.3節にもとづく）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: RMSE, Cases 1-8 =====
    var g4 = S.g[3];
    t2(g4, 60, 70, '推定の RMSE（模擬データ、小さいほど良い）', '', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    var R = [
      [0.064, 0.477, 0.536], [0.082, 0.435, 0.213], [0.049, 0.394, 0.417], [0.055, 0.344, 0.534],
      [0.014, 0.538, 0.672], [0.013, 0.398, 0.656], [0.010, 0.489, 0.649], [0.007, 0.452, 0.387]
    ];
    var BY = 430, BH = 300 / 0.7; // y of axis; px per unit RMSE
    el('line', { x1: 70, y1: BY, x2: 630, y2: BY, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    [0.2, 0.4, 0.6].forEach(function (v) {
      el('line', { x1: 70, y1: BY - v * BH, x2: 630, y2: BY - v * BH, stroke: C.hair, 'stroke-dasharray': '3 4' }, g4);
      t2(g4, 62, BY - v * BH + 5, v.toFixed(1), '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    });
    t2(g4, 62, BY + 5, '0', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var fills = [C.b, C.a, ASOFT], strokes = [C.b, C.a, C.a];
    S.s4 = R.map(function (r, i) {
      var gx = 84 + i * 68;
      var bars = r.map(function (v, j) {
        return { el: el('rect', { x: gx + j * 18, y: BY, width: 16, height: 0, fill: fills[j], stroke: strokes[j], 'stroke-width': 1.2 }, g4), h: v * BH };
      });
      t2(g4, gx + 26, BY + 24, '例' + (i + 1), '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      return bars;
    });
    t2(g4, 84 + 1.5 * 68 + 26, BY + 50, '基本モデル', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    t2(g4, 84 + 5.5 * 68 + 26, BY + 50, '階層モデル（g = 2）', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    el('line', { x1: 84 + 4 * 68 - 9, y1: 130, x2: 84 + 4 * 68 - 9, y2: BY + 56, stroke: C.gray, 'stroke-dasharray': '4 4' }, g4);
    var p4 = S.p4 = el('g', {}, g4);
    var leg = [
      { f: C.b, s: C.b, l: 'HMC', v: '0.007〜0.082', c: C.b },
      { f: C.a, s: C.a, l: 'L-BFGS-B', v: '0.344〜0.538', c: C.a },
      { f: ASOFT, s: C.a, l: 'SQP', v: '0.213〜0.672', c: C.a }
    ];
    leg.forEach(function (L, i) {
      var y = 140 + i * 78;
      el('rect', { x: PX, y: y - 16, width: 20, height: 20, fill: L.f, stroke: L.s, 'stroke-width': 1.2 }, p4);
      t2(p4, PX + 32, y, L.l, '', { 'font-size': 17, 'font-weight': 700, fill: L.c });
      t2(p4, PX + 32, y + 28, L.v, '', { 'font-size': 16, fill: C.ink });
    });
    t2(p4, PX, 390, 'HMC はどの例でも', '', { 'font-size': 15.5, fill: C.ink });
    t2(p4, PX, 416, '最も小さい。', '', { 'font-size': 15.5, fill: C.ink });
    t2(g4, 940, 518, '論文 Table 3・4 から作図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: takeaways + title card =====
    var g5 = S.g[4];
    var badges = [
      { k: '同時に推定', d: '持ち越し・形・尺度・係数' },
      { k: '符号制約', d: '推定の後の手直しが要らない' },
      { k: '階層', d: '地域ごとの係数のばらつき' }
    ];
    S.s5b = badges.map(function (b, i) {
      var g = el('g', {}, g5);
      var x = 60 + i * 290;
      el('rect', { x: x, y: 70, width: 270, height: 110, rx: 14, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, g);
      t2(g, x + 135, 114, b.k, '', { 'font-size': 22, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
      t2(g, x + 135, 150, b.d, '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      return g;
    });
    S.s5mid = el('g', {}, g5);
    t2(S.s5mid, 480, 236, '実データ1の周辺 R²：多段階の手順 41.5% → 提案法 47.8%（論文 Table 6）', '', { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
    S.s5card = el('g', {}, g5);
    el('rect', { x: 60, y: 280, width: 840, height: 190, rx: 16, fill: C.ink }, S.s5card);
    t2(S.s5card, 480, 344, 'Hierarchical Marketing Mix Models', '', { 'font-size': 27, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
    t2(S.s5card, 480, 380, 'with Sign Constraints', '', { 'font-size': 27, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
    t2(S.s5card, 480, 418, 'H. Chen, M. Zhang, L. Han, A. Lim', '', { 'font-size': 16, fill: '#CBD5E1', 'text-anchor': 'middle' });
    t2(S.s5card, 480, 448, 'J. Applied Statistics 2021 · arXiv:2008.12802', '', { 'font-size': 15, fill: '#94A3B8', 'text-anchor': 'middle' });
    return S;
  }

  function render(S, t) {
    var a = [0, 1, 2, 3, 4].map(function (i) {
      var s = BOUNDS[i], e = BOUNDS[i + 1];
      return seg(t, s, s + 0.5) * (1 - seg(t, e - 0.4, e));
    });
    a.forEach(function (v, i) {
      S.g[i].setAttribute('opacity', v.toFixed(3));
      S.g[i].style.display = v > 0.002 ? '' : 'none';
    });
    if (a[0] > 0.002) {
      S.s1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.4 + i * 1.2, 1.0 + i * 1.2).toFixed(3)); });
      S.p1.setAttribute('opacity', seg(t, 3.8, 4.6).toFixed(3));
    }
    if (a[1] > 0.002) {
      var k1 = seg(t, 9.0, 10.0), k2 = seg(t, 10.2, 11.4);
      var h1 = 0.15 * S.SC2 * k1, h2 = 0.09 * S.SC2 * k2;
      S.s2b1.setAttribute('y', (S.ZY - h1).toFixed(1)); S.s2b1.setAttribute('height', h1.toFixed(1));
      S.s2b2.setAttribute('y', S.ZY); S.s2b2.setAttribute('height', h2.toFixed(1));
      S.s2l1.setAttribute('opacity', seg(t, 9.8, 10.3).toFixed(3));
      S.s2l2.setAttribute('opacity', seg(t, 11.2, 11.7).toFixed(3));
      S.s2eq.setAttribute('opacity', seg(t, 8.3, 8.9).toFixed(3));
      S.p2.setAttribute('opacity', seg(t, 12.0, 12.8).toFixed(3));
    }
    if (a[2] > 0.002) {
      var k = seg(t, 16.6, 22.6);
      var n = Math.max(1, Math.round(k * S.s3N));
      var d = '';
      for (var i = 0; i <= n; i++) d += (i ? 'L' : 'M') + S.s3pts[i][0].toFixed(1) + ',' + S.s3pts[i][1].toFixed(1);
      S.s3path.setAttribute('d', d);
      S.s3dot.setAttribute('cx', S.s3pts[n][0].toFixed(1));
      S.s3dot.setAttribute('cy', S.s3pts[n][1].toFixed(1));
      S.s3free.setAttribute('opacity', (0.8 * seg(t, 16.2, 16.8)).toFixed(3));
      S.p3.setAttribute('opacity', seg(t, 17.5, 18.3).toFixed(3));
    }
    if (a[3] > 0.002) {
      S.s4.forEach(function (bars, i) {
        var kk = seg(t, 24.4 + i * 0.45, 25.3 + i * 0.45);
        bars.forEach(function (b) {
          var h = b.h * kk;
          b.el.setAttribute('y', (430 - h).toFixed(1));
          b.el.setAttribute('height', h.toFixed(1));
        });
      });
      S.p4.setAttribute('opacity', seg(t, 25.0, 25.8).toFixed(3));
    }
    if (a[4] > 0.002) {
      S.s5b.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 33.4 + i * 0.5, 34.0 + i * 0.5).toFixed(3)); });
      S.s5mid.setAttribute('opacity', seg(t, 35.0, 35.6).toFixed(3));
      S.s5card.setAttribute('opacity', seg(t, 35.8, 36.6).toFixed(3));
    }
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 31
  });
})();
